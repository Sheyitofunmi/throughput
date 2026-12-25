/*
  The traffic slider and what it leaves behind.
  The highest number a visitor reaches is kept in localStorage for the day, and the contact
  scene reads it back ("Peak traffic you sent me today: 8,400 a second").
*/

const KEY = "throughput:peak";
const CHANGED = "throughput:peak-changed";

/** Slider position (0 to 100) to requests a second, in steps of 100. */
export function toRequests(position: number, max: number): number {
  return Math.max(100, Math.round(((position / 100) * max) / 100) * 100);
}

/** How many of the flowing dots show: 1 at the quiet end, 6 at full load. */
export function trafficLevel(position: number): number {
  return 1 + Math.min(5, Math.floor((position / 100) * 6));
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

const today = () => new Date().toDateString();

export function readPeak(): number | null {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
    if (typeof stored !== "object" || stored === null) return null;
    const { day, peak } = stored as { day?: unknown; peak?: unknown };
    return day === today() && typeof peak === "number" && peak > 0 ? peak : null;
  } catch {
    return null;
  }
}

export function recordPeak(requests: number): void {
  try {
    if (requests <= (readPeak() ?? 0)) return;
    window.localStorage.setItem(KEY, JSON.stringify({ day: today(), peak: requests }));
    window.dispatchEvent(new Event(CHANGED));
  } catch {
    // Private mode or storage switched off: the slider still works, the note just stays generic.
  }
}

export function subscribePeak(onChange: () => void): () => void {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}
