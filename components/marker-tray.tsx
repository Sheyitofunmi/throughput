"use client";

import { useSyncExternalStore } from "react";
import {
  getInk,
  getInkOnServer,
  hasFinePointer,
  inks,
  setInk,
  subscribeFinePointer,
  subscribeInk,
  wipeBoard,
  type Ink,
} from "@/lib/ink";

type Labels = { hint: string; eraser: string } & Record<Ink, string>;

const caps: Record<Ink, string> = { ink: "bg-ink", blue: "bg-blue", green: "bg-green", orange: "bg-orange" };
const noFinePointer = () => false;

function Eraser() {
  return (
    <span className="from-eraser to-felt block h-[2.875rem] w-20 -rotate-5 rounded-lg bg-linear-to-b from-70% to-70% md:w-[7.75rem]" />
  );
}

function Marker({ ink }: { ink: Ink }) {
  return (
    <span className="bg-pen relative block h-[1.125rem] w-full overflow-hidden rounded-full">
      <span className={`absolute inset-y-0 left-0 w-[30%] ${caps[ink]}`} />
    </span>
  );
}

/*
  The marker tray under the board: an eraser and the four markers the site was drawn with.
  With a mouse they work: pick a marker to change your ink, press the eraser to wipe the board.
  On a phone there is nothing to draw with, so the tray is only a drawing.
*/
export function MarkerTray({ labels }: { labels: Labels }) {
  const ink = useSyncExternalStore(subscribeInk, getInk, getInkOnServer);
  const live = useSyncExternalStore(subscribeFinePointer, hasFinePointer, noFinePointer);
  const tool =
    "flex h-11 cursor-pointer items-end transition-[translate] duration-200 ease-drop hover:-translate-y-1.5 motion-reduce:transition-none";

  if (!live) {
    return (
      <div aria-hidden="true" className="flex items-end justify-end gap-2 md:gap-2.5">
        <Eraser />
        {inks.map((name) => (
          <span key={name} className="flex h-11 w-12 items-end md:w-[4.5rem]">
            <Marker ink={name} />
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-end justify-between gap-6">
      <p className="font-hand text-mute text-note hidden pb-2 font-medium md:block">{labels.hint}</p>
      <div className="ml-auto flex items-end gap-2 md:gap-2.5">
        <button type="button" aria-label={labels.eraser} onClick={wipeBoard} className={tool}>
          <Eraser />
        </button>
        {inks.map((name) => (
          <button
            key={name}
            type="button"
            aria-label={labels[name]}
            aria-pressed={ink === name}
            onClick={() => setInk(name)}
            className={`${tool} w-12 aria-pressed:-translate-y-3.5 md:w-[4.5rem]`}
          >
            <Marker ink={name} />
          </button>
        ))}
      </div>
    </div>
  );
}
