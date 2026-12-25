import type { ReactNode } from "react";
import type { StickyTone } from "@/content/site";

/*
  The small hand-drawn pieces every scene is built from.

  How scroll drawing works: a piece gets fx (what it does), at (when it starts, 0 to 1 of the
  scene's scroll) and dur (how long, same unit). components/board-motion.tsx reads these and
  builds one scrubbed timeline per scene. Without JavaScript, or with reduced motion, nothing
  reads them and the finished drawing simply shows.
*/

export type Fx = {
  fx?: "draw" | "write" | "fade" | "stick" | "grow" | "wipe";
  at?: number;
  dur?: number;
};

export function fxProps({ fx, at, dur }: Fx) {
  if (!fx) return {};
  return { "data-fx": fx, "data-at": at ?? 0, "data-dur": dur ?? 0.14 };
}

const stickyTones: Record<StickyTone, string> = {
  yellow: "bg-sticky",
  pink: "bg-sticky-pink",
  peach: "bg-sticky-peach",
  sky: "bg-sticky-sky",
  mint: "bg-sticky-mint",
};

export function toneClass(tone: StickyTone) {
  return stickyTones[tone];
}

type StickyProps = Fx & { tone: StickyTone; className?: string; children: ReactNode };

/** A sticky note. Give it a rotate-* class so no two sit at the same angle. */
export function Sticky({ tone, className = "", children, ...fx }: StickyProps) {
  return (
    <p
      className={`sticky-note font-hand text-note text-ink shadow-note p-3 font-medium md:p-4 ${stickyTones[tone]} ${className}`}
      {...fxProps(fx)}
    >
      {children}
    </p>
  );
}

type BoxProps = { className?: string; children: ReactNode; stop?: boolean };

/** A hand-drawn box that never sits quite still. */
export function Box({ className = "", children, stop }: BoxProps) {
  return (
    <div
      className={`hatch rounded-sketch animate-boil font-hand relative flex flex-col items-center justify-center border-[3px] border-current text-center leading-[1.05] font-bold ${className}`}
    >
      {/* The travelling dot rests on the top edge, so it never covers the words. */}
      {stop ? <span data-stop="" aria-hidden="true" className="absolute -top-0.5 left-[14%] size-px" /> : null}
      {children}
    </div>
  );
}

type LoopProps = Fx & { className?: string; children: ReactNode; ring?: string; intro?: string };

/** Circles its children with one marker loop, the way you circle the important number. */
export function Circled({ className = "", ring = "text-blue", intro = "", children, ...fx }: LoopProps) {
  return (
    <span className={`relative inline-block ${className}`}>
      {children}
      <svg
        viewBox="0 0 200 104"
        preserveAspectRatio="none"
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-x-[14%] -inset-y-[40%] h-[180%] w-[128%] overflow-visible ${ring}`}
      >
        <path
          className={`stroke ${intro}`}
          pathLength={1}
          stroke="currentColor"
          strokeWidth={4}
          d="M100 8 C165 4 194 30 190 54 C186 84 136 98 92 96 C40 94 6 78 8 50 C10 22 48 6 110 10"
          {...fxProps(fx)}
        />
      </svg>
    </span>
  );
}

const zigzag = "M2 6 L12 2 L22 6 L32 2 L42 6 L52 2 L62 6 L72 2 L82 6 L92 2 L102 6 L112 2 L118 5";

type ZigProps = { className?: string; draw?: "hover" | "always" | "load"; delay?: string };

/*
  A zigzag marker line under a link. Put it inside the link and give the link "relative".
  draw="hover": scribbles in on hover and keyboard focus. "always": always there, scribbles
  again on hover. "load": draws once when the page loads, for words that are not links.
*/
export function Zig({ className = "text-blue", draw = "hover", delay = "" }: ZigProps) {
  return (
    <svg
      viewBox="0 0 120 8"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`zig ${draw === "hover" ? "zig-hover" : draw === "always" ? "zig-always" : ""} ${className}`}
    >
      <path
        className={`stroke ${draw === "load" ? `intro-draw ${delay}` : ""}`}
        pathLength={1}
        stroke="currentColor"
        strokeWidth={3}
        d={zigzag}
      />
    </svg>
  );
}

/** A marker tick that draws itself. */
export function Tick({ className = "", ...fx }: Fx & { className?: string }) {
  return (
    <svg viewBox="0 0 30 30" aria-hidden="true" className={`size-[1.1em] shrink-0 ${className}`}>
      <path
        className="stroke"
        pathLength={1}
        stroke="currentColor"
        strokeWidth={4}
        d="M4 16 L12 24 L26 5"
        {...fxProps(fx)}
      />
    </svg>
  );
}

/** A dot running along its track. Put it inside a relative element that is as long as the run. */
export function FlowDot({ className = "", time = "", down = false }: { className?: string; time?: string; down?: boolean }) {
  return (
    <span className={`${down ? "flow-down" : "flow"} ${time}`} aria-hidden="true">
      <span
        className={`absolute block size-3.5 rounded-[50%_45%_55%_50%] ${down ? "-top-1.5 left-1/2 -translate-x-1/2" : "top-1/2 -left-1.5 -translate-y-1/2"} ${className}`}
      />
    </span>
  );
}

/** The small marker label above every scene headline. */
export function Label({ className = "text-blue", children, ...fx }: Fx & { className?: string; children: ReactNode }) {
  return (
    <p className={`font-hand text-label font-bold ${className}`} {...fxProps(fx)}>
      {children}
    </p>
  );
}

/** A scene headline. It writes itself on from left to right. */
export function Headline({
  size = "text-h",
  className = "",
  children,
  as: Tag = "h2",
  intro = false,
  id,
  ...fx
}: Fx & { size?: string; className?: string; children: ReactNode; as?: "h1" | "h2"; intro?: boolean; id?: string }) {
  // intro: the headline is at the top of a page, so it writes on at load instead of on scroll.
  const write = intro ? {} : fxProps({ fx: "write", at: 0, dur: 0.2, ...fx });
  return (
    <Tag
      id={id}
      className={`font-hand origin-top-left -rotate-[1.5deg] font-bold tracking-[-0.02em] text-balance ${size} ${className}`}
    >
      <span className={intro ? "intro-write" : "block"} {...write}>
        {children}
      </span>
    </Tag>
  );
}
