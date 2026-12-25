"use client";

import { useEffect, useRef } from "react";

type Point = { x: number; y: number; at: number };
type Band = { top: number; bottom: number };

/*
  What each kind of piece does. FROM is how it looks before its moment, TO is the finished drawing.
  Pieces fade with opacity, never with visibility, so a screen reader can read the whole board
  before any of it has been scrolled into view.
*/
const FROM = {
  draw: { strokeDashoffset: 1.1 },
  write: { clipPath: "inset(-20% 100% -20% 0%)" },
  fade: { opacity: 0, y: 14 },
  stick: { opacity: 0, y: -70, rotation: 16, scale: 0.7 },
  grow: { scaleX: 0 },
  wipe: { clipPath: "circle(0% at 84% 8%)" },
} as const;

const TO = {
  draw: { strokeDashoffset: 0 },
  write: { clipPath: "inset(-20% 0% -20% 0%)" },
  fade: { opacity: 1, y: 0 },
  stick: { opacity: 1, y: 0, rotation: 0, scale: 1, ease: "back.out(2.2)" },
  grow: { scaleX: 1 },
  wipe: { clipPath: "circle(150% at 84% 8%)" },
} as const;

type FxName = keyof typeof FROM;
const isFx = (name: string | undefined): name is FxName => name !== undefined && name in FROM;

const ease = (t: number) => t * t * (3 - 2 * t);

/** Runs work when the browser has a free moment, so setting up never blocks a tap or a scroll. */
const whenIdle = (work: () => void) => {
  if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(work, { timeout: 500 });
  else window.setTimeout(work, 50);
};

/*
  The signature: the board draws itself as you scroll, and one blue dot (your request)
  travels through every scene.

  1. Each [data-scene] gets one timeline, scrubbed by its own scroll position. Pieces inside
     say what they do with data-fx, data-at and data-dur (see components/sketch.tsx).
  2. Every visible [data-stop] is a place the dot visits, in page order. Scroll position is
     mapped to a point between two stops, so the dot is always where the story is.

  GSAP is loaded after the page is interactive, and the scenes are set up one at a time in idle
  moments. Until then, and whenever the visitor prefers reduced motion, the finished board is
  simply there and the dot stays hidden.
*/
export function BoardMotion() {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let revert = () => {};

    const start = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      const traveller = dot.current;
      if (cancelled || !traveller) return;
      gsap.registerPlugin(ScrollTrigger);

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", (context) => {
        const firstScreen = window.innerHeight * 0.85;
        const undo: (() => void)[] = [];

        const buildScene = (scene: HTMLElement) => {
          const startsInView = scene.getBoundingClientRect().top + window.scrollY < firstScreen;
          const timeline = gsap.timeline({
            defaults: { ease: "none" },
            // A scene already on screen at the top of a page draws once. Every other scene follows the scroll.
            ...(startsInView
              ? { delay: 0.3 }
              : { scrollTrigger: { trigger: scene, start: "clamp(top 85%)", end: "clamp(bottom 92%)", scrub: 0.6 } }),
          });
          scene.querySelectorAll<HTMLElement | SVGElement>("[data-fx]").forEach((piece) => {
            const name = piece.dataset.fx;
            if (!isFx(name)) return;
            const at = Number(piece.dataset.at ?? 0);
            const duration = Number(piece.dataset.dur ?? 0.14);
            if (name === "stick") {
              // A sticky keeps the tilt its rotate-* class gave it: it drops in turned 16 degrees past that.
              const tilt = Number(gsap.getProperty(piece, "rotation")) || 0;
              timeline.fromTo(piece, { ...FROM.stick, rotation: tilt + 16 }, { ...TO.stick, rotation: tilt, duration }, at);
            } else {
              timeline.fromTo(piece, { ...FROM[name] }, { ...TO[name], duration }, at);
            }
            // Text that is about to be written is also see-through until its moment arrives.
            if (name === "write") timeline.fromTo(piece, { opacity: 0 }, { opacity: 1, duration: 0.004 }, at);
          });
          // Every timeline is exactly 1 long, so "at" always means a share of the scene's scroll.
          timeline.set({}, {}, 1);
          if (startsInView) timeline.timeScale(1 / 2.4);

          // Keyboard focus must never land on something that is not drawn yet:
          // tabbing into a scene finishes its drawing and leaves it finished.
          const finishOnFocus = (event: FocusEvent) => {
            if (!(event.target instanceof Element) || !event.target.matches(":focus-visible")) return;
            timeline.scrollTrigger?.kill(false, true);
            timeline.progress(1);
          };
          scene.addEventListener("focusin", finishOnFocus);
          undo.push(() => scene.removeEventListener("focusin", finishOnFocus));
        };

        // The travelling dot.
        const frame = traveller.offsetParent instanceof HTMLElement ? traveller.offsetParent : document.body;
        let stops: Point[] = [];
        let dark: Band[] = [];
        const toX = gsap.quickTo(traveller, "x", { duration: 0.45, ease: "power3" });
        const toY = gsap.quickTo(traveller, "y", { duration: 0.45, ease: "power3" });

        const place = (jump = false) => {
          if (stops.length === 0) return;
          const scroll = window.scrollY;
          let next = stops.findIndex((stop) => stop.at > scroll);
          if (next === -1) next = stops.length;
          const from = stops[Math.max(0, next - 1)];
          const to = stops[Math.min(stops.length - 1, next)];
          const share = to.at === from.at ? 1 : ease(gsap.utils.clamp(0, 1, (scroll - from.at) / (to.at - from.at)));
          const x = from.x + (to.x - from.x) * share;
          const y = from.y + (to.y - from.y) * share;
          if (jump) {
            gsap.set(traveller, { x, y });
            toX(x, x);
            toY(y, y);
          } else {
            toX(x);
            toY(y);
          }
          const tone = dark.some((band) => y > band.top && y < band.bottom) ? "dark" : "light";
          if (traveller.dataset.on !== tone) traveller.dataset.on = tone;
        };

        const measure = () => {
          const origin = frame.getBoundingClientRect();
          const height = window.innerHeight;
          const last = Math.max(1, document.documentElement.scrollHeight - height);
          const found = gsap.utils
            .toArray<Element>("[data-stop]")
            .map((element) => element.getBoundingClientRect())
            .filter((box) => box.width + box.height > 0)
            .map((box) => ({
              x: box.left + box.width / 2 - origin.left,
              y: box.top + box.height / 2 - origin.top,
              at: 0,
            }));
          // A stop is reached when it sits a little below the middle of the window.
          // Stops on one row (the boxes in the hero) are reached one after another.
          found.forEach((stop, index) => {
            const wanted = stop.y - height * 0.56;
            stop.at = index === 0 ? Math.max(0, wanted) : Math.max(wanted, found[index - 1].at + 110);
          });
          for (let index = found.length - 1; index >= 0; index -= 1) {
            const ceiling = index === found.length - 1 ? last : found[index + 1].at - 60;
            found[index].at = Math.min(found[index].at, ceiling);
          }
          stops = found;
          dark = gsap.utils.toArray<HTMLElement>('[data-tone="dark"]').map((element) => {
            const box = element.getBoundingClientRect();
            return { top: box.top - origin.top, bottom: box.bottom - origin.top };
          });
          place(true);
        };

        const finish = () => {
          // Hero stickies peel off as the hero leaves.
          const hero = document.querySelector<HTMLElement>("[data-hero]");
          if (hero) {
            gsap.fromTo(
              hero.querySelectorAll("[data-peel]"),
              { y: 0, rotation: 0, opacity: 1 },
              {
                y: -160,
                rotation: (index: number) => (index % 2 ? -28 : 24),
                opacity: 0,
                ease: "power1.in",
                stagger: 0.12,
                scrollTrigger: { trigger: hero, start: "top top", end: "bottom 45%", scrub: 0.6 },
              },
            );
          }
          ScrollTrigger.create({ start: 0, end: "max", onUpdate: () => place() });
          ScrollTrigger.addEventListener("refresh", measure);
          measure();
          gsap.fromTo(traveller, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 });
          void document.fonts.ready.then(() => {
            if (!cancelled) ScrollTrigger.refresh();
          });
        };

        // One scene per idle moment, top to bottom, then the dot.
        const waiting = gsap.utils.toArray<HTMLElement>("[data-scene]");
        const next = () => {
          if (cancelled) return;
          const scene = waiting.shift();
          context.add(() => (scene ? buildScene(scene) : finish()));
          if (scene) whenIdle(next);
        };
        next();

        return () => {
          ScrollTrigger.removeEventListener("refresh", measure);
          undo.forEach((remove) => remove());
        };
      });

      revert = () => media.revert();
    };

    // Nothing here is needed before the hero has finished drawing itself (about 2.5 s) or the
    // visitor does something, whichever comes first. Until then the main thread belongs to them.
    const wake = ["scroll", "pointerdown", "keydown", "touchstart"] as const;
    let begun = false;
    const begin = () => {
      if (begun) return;
      begun = true;
      wake.forEach((name) => window.removeEventListener(name, begin));
      window.clearTimeout(timer);
      whenIdle(() => void start());
    };
    const timer = window.setTimeout(begin, 2600);
    wake.forEach((name) => window.addEventListener(name, begin, { passive: true, once: true }));

    return () => {
      cancelled = true;
      begun = true;
      wake.forEach((name) => window.removeEventListener(name, begin));
      window.clearTimeout(timer);
      revert();
    };
  }, []);

  return (
    <div
      ref={dot}
      aria-hidden="true"
      className="bg-blue data-[on=dark]:bg-sticky pointer-events-none invisible absolute top-0 left-0 z-30 -mt-2.5 -ml-2.5 size-5 rounded-[50%_45%_55%_50%] shadow-note motion-reduce:hidden"
    />
  );
}
