import { FlowDot, fxProps } from "@/components/sketch";
import { site } from "@/content/site";

const cylinder = "M10 40 C10 10 170 10 170 40 C170 70 10 70 10 40 V190 C10 220 170 220 170 190 V40";

const rows = [
  { timing: "[--flow-time:1.4s]" },
  { timing: "[--flow-time:1.1s] [animation-delay:-0.5s]" },
  { timing: "[--flow-time:1.7s] [animation-delay:-0.9s]" },
];

type Timing = { start?: number; span?: number };

/** Two databases and the rows moving between them. start and span place it on the scene's scroll. */
export function OrdersDiagram({ start = 0.28, span = 0.4 }: Timing) {
  const at = (step: number) => Number((start + step * span).toFixed(3));
  const { orders } = site;

  return (
    <div role="img" aria-label={orders.diagramAlt} className="flex items-start gap-3 md:gap-5">
      <div className="shrink-0">
        <svg viewBox="0 0 180 230" data-stop="" className="text-ink w-[clamp(5.25rem,12.5vw,11.25rem)]">
          <path className="stroke" pathLength={1} stroke="currentColor" strokeWidth={4} d={cylinder} {...fxProps({ fx: "draw", at: at(0), dur: 0.2 })} />
        </svg>
        <p className="font-hand text-step mt-2 text-center font-bold" {...fxProps({ fx: "fade", at: at(0.2) })}>
          {orders.oldLabel}
        </p>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-[clamp(1.75rem,4.2vw,3.75rem)] pt-[clamp(1.9rem,4.7vw,4.2rem)]">
        {rows.map((row, index) => (
          <div key={row.timing} className="relative mr-3">
            <div className="arrow w-full" {...fxProps({ fx: "grow", at: at(0.5 + index * 0.08), dur: 0.12 })} />
            <div {...fxProps({ fx: "fade", at: at(0.72), dur: 0.08 })}>
              <FlowDot className="bg-blue" time={row.timing} />
            </div>
          </div>
        ))}
      </div>

      <div className="shrink-0">
        <svg viewBox="0 0 180 230" data-stop="" className="text-green w-[clamp(5.25rem,12.5vw,11.25rem)]">
          <path className="stroke" pathLength={1} stroke="currentColor" strokeWidth={4} d={cylinder} {...fxProps({ fx: "draw", at: at(0.25), dur: 0.2 })} />
        </svg>
        <p className="font-hand text-step text-green-ink mt-2 text-center font-bold" {...fxProps({ fx: "fade", at: at(0.45) })}>
          {orders.newLabel}
        </p>
      </div>
    </div>
  );
}
