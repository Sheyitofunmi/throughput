"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { formatNumber, readPeak, recordPeak, subscribePeak, toRequests, trafficLevel } from "@/lib/traffic";

type TrafficProps = { label: string; unit: string; start: number; max: number; limit: number };

/*
  The "add traffic" slider. Moving it shows more dots on the drawing ([data-traffic-dot] carries
  the level a dot first appears at), shows the gateway's 429 note past the limit
  ([data-traffic-limit]) and remembers the visitor's peak for the contact scene.
*/
export function Traffic({ label, unit, start, max, limit }: TrafficProps) {
  const id = useId();
  const [position, setPosition] = useState<number>(start);
  const requests = toRequests(position, max);
  const level = trafficLevel(position);
  const overLimit = requests >= limit;

  useEffect(() => {
    document.querySelectorAll<HTMLElement>("[data-traffic-dot]").forEach((dot) => {
      dot.hidden = Number(dot.dataset.trafficDot) > level;
    });
    document.querySelectorAll<HTMLElement>("[data-traffic-limit]").forEach((note) => {
      note.hidden = !overLimit;
    });
  }, [level, overLimit]);

  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row md:items-center md:gap-7">
      <div>
        <label htmlFor={id} className="font-hand text-label block font-bold">
          {label}
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          value={position}
          aria-valuetext={`${formatNumber(requests)} ${unit}`}
          onChange={(event) => {
            const next = Number(event.target.value);
            setPosition(next);
            recordPeak(toRequests(next, max));
          }}
          className="accent-blue h-11 w-full cursor-pointer md:w-70"
        />
      </div>
      <output
        htmlFor={id}
        className={`font-hand text-stat origin-left -rotate-2 font-bold whitespace-nowrap ${overLimit ? "text-rust" : "text-blue"}`}
      >
        {formatNumber(requests)} <span className="text-label">{unit}</span>
      </output>
    </div>
  );
}

const noPeak = () => null;

/** The sticky on the contact scene that remembers how far the visitor pushed the slider. */
export function PeakNote({ withPeak, withoutPeak }: { withPeak: string; withoutPeak: string }) {
  const peak = useSyncExternalStore(subscribePeak, readPeak, noPeak);
  return <>{peak === null ? withoutPeak : withPeak.replace("{peak}", formatNumber(peak))}</>;
}
