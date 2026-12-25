"use client";

import { useEffect, useRef } from "react";

/*
  Keyboard focus, hand-drawn: a marker loop draws itself around whatever has focus.
  It is blue on the board, yellow on the dark scenes and ink on the cork board.

  One loop serves the whole page. It only shows for keyboard focus (:focus-visible), follows
  the element while the page scrolls, and stays out of dialogs, which keep the plain ring.
  If this never runs, the plain ring in app/globals.css is still there.
*/
export function FocusLoop() {
  const loop = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = loop.current;
    const frame = svg?.parentElement;
    if (!svg || !frame) return;
    let target: Element | null = null;
    let settle = 0;

    const place = () => {
      if (!target) return;
      const box = target.getBoundingClientRect();
      const origin = frame.getBoundingClientRect();
      const padX = Math.max(12, Math.min(28, box.width * 0.1));
      const padY = Math.max(8, Math.min(18, box.height * 0.2));
      svg.style.left = `${box.left - origin.left - padX}px`;
      svg.style.top = `${box.top - origin.top - padY}px`;
      svg.style.width = `${box.width + padX * 2}px`;
      svg.style.height = `${box.height + padY * 2}px`;
    };

    const hide = () => {
      target = null;
      delete svg.dataset.on;
    };

    const focusIn = (event: FocusEvent) => {
      const element = event.target;
      if (!(element instanceof Element) || !element.matches(":focus-visible") || element.closest("dialog")) {
        hide();
        return;
      }
      target = element;
      svg.dataset.tone = element.closest("[data-tone]")?.getAttribute("data-tone") ?? "light";
      place();
      // Taking the attribute off and on again makes the loop draw itself afresh each time.
      delete svg.dataset.on;
      void svg.getBoundingClientRect();
      svg.dataset.on = "";
      // The scene around it may still be drawing itself in. Look once more when it has settled.
      window.clearTimeout(settle);
      settle = window.setTimeout(place, 450);
    };

    document.documentElement.dataset.focusLoop = "";
    document.addEventListener("focusin", focusIn);
    document.addEventListener("focusout", hide);
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);

    return () => {
      delete document.documentElement.dataset.focusLoop;
      document.removeEventListener("focusin", focusIn);
      document.removeEventListener("focusout", hide);
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
      window.clearTimeout(settle);
    };
  }, []);

  return (
    <svg ref={loop} viewBox="0 0 200 104" preserveAspectRatio="none" aria-hidden="true" className="focus-loop">
      <path
        className="stroke"
        pathLength={1}
        stroke="currentColor"
        strokeWidth={4}
        vectorEffect="non-scaling-stroke"
        d="M100 8 C165 4 194 30 190 54 C186 84 136 98 92 96 C40 94 6 78 8 50 C10 22 48 6 110 10"
      />
    </svg>
  );
}
