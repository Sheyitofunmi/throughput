import { FlowDot, fxProps } from "@/components/sketch";
import { site } from "@/content/site";

const tokens = [
  { cx: 67, cy: 157 },
  { cx: 107, cy: 187 },
  { cx: 157, cy: 162 },
  { cx: 197, cy: 197 },
  { cx: 127, cy: 214 },
];

type Timing = { start?: number; span?: number };

/** The token bucket: requests come in, some are let through, the rest get a 429. */
export function BucketDiagram({ start = 0.3, span = 0.45 }: Timing) {
  const at = (step: number) => Number((start + step * span).toFixed(3));
  const { gateway } = site;

  return (
    <div role="img" aria-label={gateway.diagramAlt}>
      <div className="flex items-center gap-2 md:gap-6">
      <div className="min-w-0 flex-1">
        <p className="font-hand text-step mb-5 font-bold" {...fxProps({ fx: "fade", at: at(0) })}>
          {gateway.inLabel}
        </p>
        <div className="relative mr-3" data-stop="">
          <div className="arrow w-full" {...fxProps({ fx: "grow", at: at(0.05), dur: 0.15 })} />
          <div {...fxProps({ fx: "fade", at: at(0.2), dur: 0.08 })}>
            <FlowDot className="bg-blue" time="[--flow-time:1.2s]" />
          </div>
        </div>
      </div>

      <svg viewBox="0 0 260 250" data-stop="" className="w-[clamp(6.5rem,18vw,16.25rem)] shrink-0">
        <path className="stroke text-ink" pathLength={1} stroke="currentColor" strokeWidth={4} d="M20 20 L50 230 H210 L240 20" {...fxProps({ fx: "draw", at: at(0.2), dur: 0.2 })} />
        <path className="stroke text-blue" pathLength={1} stroke="currentColor" strokeWidth={4} d="M34 120 C80 108 170 132 226 118" {...fxProps({ fx: "draw", at: at(0.4), dur: 0.12 })} />
        {tokens.map((token, index) => (
          <circle key={token.cx} cx={token.cx} cy={token.cy} r={7} className="fill-blue" {...fxProps({ fx: "fade", at: at(0.48 + index * 0.04), dur: 0.05 })} />
        ))}
      </svg>

      <div className="min-w-0 flex-1">
        <p className="font-hand text-step text-green-ink mb-5 font-bold" {...fxProps({ fx: "fade", at: at(0.62) })}>
          {gateway.outLabel}
        </p>
        <div className="text-green mr-3" data-stop="">
          <div className="arrow w-full" {...fxProps({ fx: "grow", at: at(0.66), dur: 0.15 })} />
        </div>
        <div className="text-orange mt-9 mr-3 w-3/5 origin-left rotate-[28deg] md:mt-12">
          <div className="arrow w-full" {...fxProps({ fx: "grow", at: at(0.8), dur: 0.12 })} />
        </div>
      </div>
      </div>
      <p className="font-hand text-step text-rust mt-5 -rotate-3 text-right font-bold md:mt-7 md:pr-[2%]" {...fxProps({ fx: "fade", at: at(0.9) })}>
        {gateway.rejectLabel}
      </p>
    </div>
  );
}
