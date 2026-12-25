"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { toneClass } from "@/components/sketch";
import type { StickyTone } from "@/content/site";

type Magnet = { name: string; tone: StickyTone };
/** How far a magnet sits from its home spot, as a share of the board's width and height. */
type Offsets = Record<string, { x: number; y: number }>;
type Labels = { help: string; tidy: string; moved: string };

const KEY = "throughput:magnets";
const CHANGED = "throughput:magnets-changed";
const tilts = ["-rotate-6", "rotate-4", "-rotate-3", "rotate-6", "-rotate-5", "rotate-3", "-rotate-4", "rotate-5"];

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readStored(): string {
  try {
    return window.localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

function parse(raw: string): Offsets {
  try {
    const stored: unknown = JSON.parse(raw || "{}");
    if (typeof stored !== "object" || stored === null) return {};
    const offsets: Offsets = {};
    for (const [name, value] of Object.entries(stored)) {
      const { x, y } = (value ?? {}) as { x?: unknown; y?: unknown };
      if (typeof x === "number" && typeof y === "number") offsets[name] = { x, y };
    }
    return offsets;
  } catch {
    return {};
  }
}

function store(offsets: Offsets) {
  try {
    if (Object.keys(offsets).length === 0) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, JSON.stringify(offsets));
    window.dispatchEvent(new Event(CHANGED));
  } catch {
    // Storage switched off: magnets still move, they just go home on the next visit.
  }
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const pixels = (element: HTMLElement, name: "--dx" | "--dy") => parseFloat(element.style.getPropertyValue(name)) || 0;

/*
  The toolbox magnets. Three ways to move one, so nobody is left out:
  drag it, tap it and then tap the board, or focus it and use the arrow keys.
  Positions are saved in localStorage and scale with the board when the window changes size.
*/
export function Magnets({ magnets, labels }: { magnets: readonly Magnet[]; labels: Labels }) {
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<{ name: string; x: number; y: number; fromX: number; fromY: number; moved: boolean } | null>(null);
  const skipClick = useRef(false);
  const top = useRef(1);
  const helpId = useId();
  const raw = useSyncExternalStore(subscribe, readStored, () => "");
  const offsets = useMemo(() => parse(raw), [raw]);
  const [held, setHeld] = useState<string | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const element = board.current;
    if (!element) return;
    const place = () => {
      const { width, height } = element.getBoundingClientRect();
      element.querySelectorAll<HTMLElement>("[data-magnet]").forEach((magnet) => {
        const offset = offsets[magnet.dataset.magnet ?? ""];
        magnet.style.setProperty("--dx", `${(offset?.x ?? 0) * width}px`);
        magnet.style.setProperty("--dy", `${(offset?.y ?? 0) * height}px`);
      });
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(element);
    return () => observer.disconnect();
  }, [offsets]);

  /** Moves a magnet to (x, y) pixels from its home spot, kept inside the board. */
  const move = (magnet: HTMLElement, x: number, y: number, save: boolean) => {
    const element = board.current;
    if (!element) return;
    const edge = element.getBoundingClientRect();
    const box = magnet.getBoundingClientRect();
    const homeLeft = box.left - pixels(magnet, "--dx");
    const homeTop = box.top - pixels(magnet, "--dy");
    const nextX = clamp(x, edge.left - homeLeft, edge.right - box.width - homeLeft);
    const nextY = clamp(y, edge.top - homeTop, edge.bottom - box.height - homeTop);
    magnet.style.setProperty("--dx", `${nextX}px`);
    magnet.style.setProperty("--dy", `${nextY}px`);
    if (save) {
      const name = magnet.dataset.magnet ?? "";
      store({ ...offsets, [name]: { x: nextX / edge.width, y: nextY / edge.height } });
    }
  };

  const lift = (magnet: HTMLElement) => {
    top.current += 1;
    magnet.style.zIndex = String(top.current);
  };

  return (
    <div>
      <p id={helpId} className="sr-only">
        {labels.help}
      </p>
      <p role="status" className="sr-only">
        {status}
      </p>
      <div
        ref={board}
        data-no-ink=""
        onClick={(event) => {
          if (!held || (event.target as HTMLElement).closest("[data-magnet]")) return;
          const magnet = event.currentTarget.querySelector<HTMLElement>(`[data-magnet="${held}"]`);
          if (!magnet) return;
          const box = magnet.getBoundingClientRect();
          const x = pixels(magnet, "--dx") + event.clientX - (box.left + box.width / 2);
          const y = pixels(magnet, "--dy") + event.clientY - (box.top + box.height / 2);
          lift(magnet);
          move(magnet, x, y, true);
          setStatus(`${held} ${labels.moved}`);
          setHeld(null);
        }}
        className={`relative flex min-h-[24rem] flex-wrap content-start justify-center gap-x-8 gap-y-4 pt-6 pb-24 md:gap-x-16 lg:min-h-[26rem] ${held ? "cursor-copy" : ""}`}
      >
        {magnets.map((magnet, index) => (
          <button
            key={magnet.name}
            type="button"
            data-magnet={magnet.name}
            aria-describedby={helpId}
            aria-pressed={held === magnet.name}
            onClick={() => {
              if (skipClick.current) {
                skipClick.current = false;
                return;
              }
              setHeld(held === magnet.name ? null : magnet.name);
            }}
            onKeyDown={(event) => {
              const step = event.shiftKey ? 64 : 16;
              const by = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
              if (!by) return;
              event.preventDefault();
              const target = event.currentTarget;
              lift(target);
              move(target, pixels(target, "--dx") + by[0], pixels(target, "--dy") + by[1], true);
              setStatus(`${magnet.name} ${labels.moved}`);
            }}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              const target = event.currentTarget;
              target.setPointerCapture(event.pointerId);
              lift(target);
              drag.current = {
                name: magnet.name,
                x: event.clientX,
                y: event.clientY,
                fromX: pixels(target, "--dx"),
                fromY: pixels(target, "--dy"),
                moved: false,
              };
            }}
            onPointerMove={(event) => {
              const current = drag.current;
              if (!current || current.name !== magnet.name) return;
              const dx = event.clientX - current.x;
              const dy = event.clientY - current.y;
              if (!current.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
              current.moved = true;
              event.currentTarget.dataset.dragging = "";
              move(event.currentTarget, current.fromX + dx, current.fromY + dy, false);
            }}
            onPointerUp={(event) => {
              const current = drag.current;
              drag.current = null;
              delete event.currentTarget.dataset.dragging;
              if (!current?.moved) return;
              skipClick.current = true;
              const target = event.currentTarget;
              move(target, pixels(target, "--dx"), pixels(target, "--dy"), true);
              setStatus(`${magnet.name} ${labels.moved}`);
            }}
            onPointerCancel={(event) => {
              drag.current = null;
              delete event.currentTarget.dataset.dragging;
            }}
            className={`font-hand text-ink shadow-magnet data-dragging:shadow-lifted aria-pressed:shadow-lifted flex size-24 cursor-grab touch-none items-center justify-center rounded-full text-base font-bold select-none [--dx:0px] [--dy:0px] translate-x-(--dx) translate-y-(--dy) even:mt-16 aria-pressed:scale-110 data-dragging:cursor-grabbing md:size-28 md:text-[1.1875rem] md:even:mt-24 ${toneClass(magnet.tone)} ${tilts[index % tilts.length]}`}
          >
            {magnet.name}
          </button>
        ))}
      </div>
      {Object.keys(offsets).length > 0 ? (
        <button
          type="button"
          onClick={() => {
            store({});
            setHeld(null);
          }}
          className="font-hand text-chalk-green text-note min-h-11 cursor-pointer font-bold underline decoration-2 underline-offset-4"
        >
          {labels.tidy}
        </button>
      ) : null}
    </div>
  );
}
