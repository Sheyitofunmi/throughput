"use client";

import { useEffect, useRef } from "react";
import { getInk, onWipe } from "@/lib/ink";

type Point = { x: number; y: number };
type Stroke = { colour: string; points: Point[] };
type TrailPoint = Point & { at: number; colour: string; gap: boolean };

/** How long a trail stays on the board, in milliseconds. */
const LIFE = 900;
/** Old drawings are dropped past this many, so the page never slows down. */
const MAX_STROKES = 300;
/** Pressing on these starts their own job (a click, a drag, a text selection), not a drawing. */
const NOT_FOR_DRAWING =
  "a, button, input, label, select, textarea, dialog, p, h1, h2, h3, li, blockquote, figcaption, dt, dd, output, [data-no-ink]";

/*
  The marker. With a mouse or a pen, the cursor leaves ink that fades after a moment.
  Hold the button down on an empty part of the board and drag, and the line stays until the
  eraser in the tray wipes it. On the dark scenes the ink is chalk.

  It is one canvas the size of the window, fixed in place, that never takes a click.
  Points are kept in page coordinates, so drawings scroll with the board.
  Phones and tablets get none of this: there is no cursor to draw with.
*/
export function MarkerInk() {
  const layer = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = layer.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !window.matchMedia("(pointer: fine)").matches) return;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tokens = getComputedStyle(document.documentElement);
    const token = (name: string) => tokens.getPropertyValue(`--color-${name}`).trim();
    let strokes: Stroke[] = [];
    let trail: TrailPoint[] = [];
    let drawing: Stroke | null = null;
    let frame = 0;
    let gap = true;

    /** Chalk on the dark scenes, the marker in your hand everywhere else. */
    const colourAt = (target: EventTarget | null) =>
      target instanceof Element && target.closest('[data-tone="dark"]') ? token("chalk") : token(getInk());

    const paint = () => {
      frame = 0;
      const now = performance.now();
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      context.save();
      context.translate(-window.scrollX, -window.scrollY);

      context.globalAlpha = 0.92;
      context.lineWidth = 5;
      for (const stroke of strokes) {
        const [first, ...rest] = stroke.points;
        context.strokeStyle = stroke.colour;
        context.beginPath();
        context.moveTo(first.x, first.y);
        rest.forEach((point) => context.lineTo(point.x, point.y));
        if (rest.length === 0) context.lineTo(first.x + 0.1, first.y);
        context.stroke();
      }

      trail = trail.filter((point) => now - point.at < LIFE);
      context.lineWidth = 4;
      for (let index = 1; index < trail.length; index += 1) {
        const from = trail[index - 1];
        const to = trail[index];
        if (to.gap) continue;
        context.globalAlpha = 0.55 * (1 - (now - to.at) / LIFE);
        context.strokeStyle = to.colour;
        context.beginPath();
        context.moveTo(from.x, from.y);
        context.lineTo(to.x, to.y);
        context.stroke();
      }

      context.restore();
      if (trail.length > 0) frame = requestAnimationFrame(paint);
    };

    const queue = () => {
      if (frame === 0) frame = requestAnimationFrame(paint);
    };

    const resize = () => {
      const density = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(window.innerWidth * density);
      canvas.height = Math.round(window.innerHeight * density);
      context.setTransform(density, 0, 0, density, 0, 0);
      context.lineCap = "round";
      context.lineJoin = "round";
      queue();
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const point = { x: event.pageX, y: event.pageY };
      if (drawing) {
        drawing.points.push(point);
      } else if (!calm.matches) {
        trail.push({ ...point, at: performance.now(), colour: colourAt(event.target), gap });
        gap = false;
      }
      queue();
    };

    const down = (event: PointerEvent) => {
      if (event.pointerType === "touch" || event.button !== 0) return;
      const target = event.target;
      if (!(target instanceof Element) || !target.closest("main, footer") || target.closest(NOT_FOR_DRAWING)) return;
      event.preventDefault();
      document.documentElement.dataset.drawing = "";
      drawing = { colour: colourAt(target), points: [{ x: event.pageX, y: event.pageY }] };
      strokes = [...strokes.slice(-MAX_STROKES + 1), drawing];
      trail = [];
      queue();
    };

    const up = () => {
      drawing = null;
      gap = true;
      delete document.documentElement.dataset.drawing;
    };

    const leave = () => {
      gap = true;
    };

    const stopWiping = onWipe(() => {
      strokes = [];
      trail = [];
      queue();
    });

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    document.documentElement.addEventListener("pointerleave", leave);

    return () => {
      stopWiping();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      document.documentElement.removeEventListener("pointerleave", leave);
      if (frame !== 0) cancelAnimationFrame(frame);
      delete document.documentElement.dataset.drawing;
    };
  }, []);

  return <canvas ref={layer} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 size-full" />;
}
