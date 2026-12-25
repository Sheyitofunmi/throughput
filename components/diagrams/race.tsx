import { fxProps } from "@/components/sketch";
import { site } from "@/content/site";

type Timing = { start?: number; span?: number };

/*
  Two lines drawn to scale from the numbers in the content file, and a dot racing along each.
  The drawing is an SVG without a viewBox, so its percentages are real widths: change the
  milliseconds in content/site.ts and the lines and the dots' speed follow.
*/
export function RaceDiagram({ start = 0.25, span = 0.5 }: Timing) {
  const at = (step: number) => Number((start + step * span).toFixed(3));
  const { before, after, raceAlt } = site.search;
  const longest = Math.max(before.ms, after.ms);
  const lanes = [
    { ...before, line: "text-ink", dot: "fill-blue", text: "text-ink", step: 0 },
    { ...after, line: "text-green", dot: "fill-green", text: "text-green-ink", step: 0.45 },
  ].map((lane) => ({
    ...lane,
    end: `${((lane.ms / longest) * 100).toFixed(2)}%`,
    // Five times slower than real life, so the difference can be watched.
    seconds: `${((lane.ms * 5) / 1000).toFixed(2)}s`,
    short: lane.ms / longest < 0.5,
  }));

  return (
    <div
      role="img"
      aria-label={raceAlt}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-x-10 md:gap-y-16"
    >
      {lanes.map((lane) => (
        <div key={lane.label} className="contents">
          <p className={`font-hand text-step col-span-2 font-bold md:col-span-1 ${lane.text}`} {...fxProps({ fx: "fade", at: at(lane.step) })}>
            {lane.label}
          </p>
          <svg className={`h-14 w-full overflow-visible ${lane.line}`}>
            <line className="stroke" pathLength={1} x1="2" y1="50%" x2={lane.end} y2="50%" stroke="currentColor" strokeWidth={4} {...fxProps({ fx: "draw", at: at(lane.step + 0.05), dur: lane.short ? 0.08 : 0.3 })} />
            <g {...fxProps({ fx: "fade", at: at(lane.step + (lane.short ? 0.14 : 0.36)), dur: 0.06 })}>
              <circle cy="50%" r={7} className={`motion-reduce:hidden ${lane.dot}`}>
                <animate attributeName="cx" from="0%" to={lane.end} dur={lane.seconds} repeatCount="indefinite" />
              </circle>
              {lane.short ? (
                <text x={lane.end} dx={22} y="50%" dominantBaseline="central" className="font-hand text-stat fill-green-ink font-bold">
                  {lane.value}
                </text>
              ) : null}
            </g>
          </svg>
          <p className={`font-hand text-item font-bold whitespace-nowrap ${lane.short ? "invisible" : ""}`} aria-hidden={lane.short} {...fxProps(lane.short ? {} : { fx: "fade", at: at(lane.step + 0.36) })}>
            {lane.value}
          </p>
        </div>
      ))}
    </div>
  );
}
