/*
  Which marker is in the visitor's hand, and the eraser.
  The tray in the footer sets it, the ink layer reads it, and the cursor follows it through
  the data-ink attribute on <html> (see the cursor rules in app/globals.css).
*/

export const inks = ["ink", "blue", "green", "orange"] as const;
export type Ink = (typeof inks)[number];

let current: Ink = "blue";
const watchers = new Set<() => void>();
const wipers = new Set<() => void>();

export function getInk(): Ink {
  return current;
}

export function getInkOnServer(): Ink {
  return "blue";
}

export function setInk(next: Ink): void {
  current = next;
  document.documentElement.dataset.ink = next;
  watchers.forEach((notify) => notify());
}

export function subscribeInk(notify: () => void): () => void {
  watchers.add(notify);
  return () => watchers.delete(notify);
}

/** The eraser: every drawing on the board goes. */
export function wipeBoard(): void {
  wipers.forEach((wipe) => wipe());
}

export function onWipe(wipe: () => void): () => void {
  wipers.add(wipe);
  return () => wipers.delete(wipe);
}

/** True for a mouse or a pen. Phones and tablets have no cursor, so they get no ink. */
export function subscribeFinePointer(notify: () => void): () => void {
  const query = window.matchMedia("(pointer: fine)");
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

export function hasFinePointer(): boolean {
  return window.matchMedia("(pointer: fine)").matches;
}
