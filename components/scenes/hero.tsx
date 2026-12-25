import { Box, FlowDot, Sticky, Zig } from "@/components/sketch";
import { Traffic } from "@/components/traffic";
import { site } from "@/content/site";
import { trafficLevel } from "@/lib/traffic";

type NodeId = keyof typeof site.hero.nodes;

/*
  Where each box sits on the wide drawing, as a share of the drawing's own width and height,
  and when it appears on load. The drawing is a size container (@container), so box sizes
  and type use cqw units and the whole drawing scales as one piece.
*/
const wide: Record<NodeId, { place: string; appear: string; boil: string }> = {
  you: { place: "left-[0.94%] top-[40%]", appear: "[animation-delay:0.8s]", boil: "" },
  edge: { place: "left-[21.7%] top-[40%]", appear: "[animation-delay:0.9s]", boil: "[animation-delay:-0.3s]" },
  gateway: { place: "left-[42.45%] top-[40%]", appear: "[animation-delay:1.0s]", boil: "[animation-delay:-0.6s]" },
  auth: { place: "left-[65.09%] top-[5.71%]", appear: "[animation-delay:1.15s]", boil: "[animation-delay:-0.2s]" },
  orders: { place: "left-[65.09%] top-[40%]", appear: "[animation-delay:1.15s]", boil: "[animation-delay:-0.5s]" },
  search: { place: "left-[65.09%] top-[74.29%]", appear: "[animation-delay:1.15s]", boil: "[animation-delay:-0.7s]" },
  cache: { place: "left-[84.91%] top-[5.71%]", appear: "[animation-delay:1.3s]", boil: "[animation-delay:-0.4s]" },
  queue: { place: "left-[84.91%] top-[40%]", appear: "[animation-delay:1.3s]", boil: "[animation-delay:-0.1s]" },
  postgres: { place: "left-[84.91%] top-[74.29%]", appear: "[animation-delay:1.3s]", boil: "[animation-delay:-0.8s]" },
};

/** The travelling dot visits these boxes, in this order. */
const route: readonly NodeId[] = ["you", "edge", "gateway", "orders"];

const arrows = [
  "left-[15.47%] top-[49.71%] w-[5.47%] [animation-delay:0.85s]",
  "left-[36.23%] top-[49.71%] w-[5.47%] [animation-delay:0.95s]",
  "left-[56.98%] top-[49.71%] w-[7.36%] [animation-delay:1.1s]",
  "left-[79.62%] top-[15.43%] w-[4.53%] [animation-delay:1.25s]",
  "left-[79.62%] top-[49.71%] w-[4.53%] [animation-delay:1.25s]",
  "left-[79.62%] top-[84%] w-[4.53%] [animation-delay:1.25s]",
];

/* Dots on the main line. The number is the traffic level a dot first shows at. */
const mainDots = [
  { level: 1, timing: "" },
  { level: 2, timing: "[animation-delay:-1.1s]" },
  { level: 3, timing: "[animation-delay:-2.2s]" },
  { level: 4, timing: "[animation-delay:-0.55s]" },
  { level: 5, timing: "[animation-delay:-1.65s]" },
  { level: 6, timing: "[animation-delay:-2.75s]" },
];

const sideDots = [
  { level: 4, track: "top-[15.43%]", timing: "[--flow-time:0.9s]" },
  { level: 6, track: "top-[15.43%]", timing: "[--flow-time:0.9s] [animation-delay:-0.45s]" },
  { level: 4, track: "top-[84%]", timing: "[--flow-time:0.9s] [animation-delay:-0.3s]" },
  { level: 5, track: "top-[84%]", timing: "[--flow-time:0.9s] [animation-delay:-0.75s]" },
];

const fallingDots = [
  { level: 1, timing: "" },
  { level: 3, timing: "[animation-delay:-1.3s]" },
  { level: 5, timing: "[animation-delay:-0.65s]" },
  { level: 6, timing: "[animation-delay:-1.95s]" },
];

function NodeText({ id, small }: { id: NodeId; small: string }) {
  const node = site.hero.nodes[id];
  return (
    <>
      {node.label}
      <small className={`text-mute font-body font-semibold ${small}`}>{node.note}</small>
    </>
  );
}

export function Hero() {
  const { hero } = site;
  const startLevel = trafficLevel(hero.traffic.start);
  const [fast, onCall, moved] = hero.stickies;

  return (
    <section
      id="top"
      data-hero
      aria-label={site.name}
      className="bg-board relative flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden md:min-h-[calc(100svh-4.75rem)]"
    >

      <div className="relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-5 pb-8 md:px-10 xl:px-14">
        <p className="font-hand text-intro intro-write mt-8 origin-top-left -rotate-2 font-medium md:mt-12 lg:mt-14">
          {hero.intro.before}{" "}
          <b className="text-blue relative inline-block font-bold">
            {hero.intro.marked}
            <Zig draw="load" className="text-green -bottom-0.5" delay="[animation-delay:0.7s]" />
          </b>
          {hero.intro.after}
        </p>
        <h1 className="font-hand text-hero mt-5 origin-top-left -rotate-2 font-bold tracking-[-0.01em] md:mt-6">
          <span className="intro-write [animation-delay:0.3s]">{hero.lineOne}</span>
          <span className="intro-write [animation-delay:0.6s]">
            <span className="highlight intro-swipe decoration-green underline decoration-wavy decoration-[3px] underline-offset-8 [animation-delay:1.1s] md:decoration-[5px] md:underline-offset-[14px]">
              {hero.lineTwo}
            </span>
          </span>
        </h1>

        {/* Wide drawing: 1024 and up */}
        <div className="relative mt-2 hidden lg:block">
          <div data-peel="" className="absolute -top-[7.5rem] right-0 z-10 xl:-top-[11.5rem]">
            <Sticky tone={fast.tone} className="intro-drop w-[12rem] rotate-3 [animation-delay:1.45s]">
              {fast.text}
            </Sticky>
          </div>
          <div data-peel="" className="absolute top-[calc(100%+5.5rem)] right-2 z-10 xl:-top-[8.25rem] xl:right-[14.5rem]">
            <Sticky tone={onCall.tone} className="intro-drop w-[12rem] -rotate-4 [animation-delay:1.55s]">
              {onCall.text}
            </Sticky>
          </div>
          <div data-peel="" className="absolute top-[calc(100%+0.75rem)] left-1 z-10 xl:top-[12rem]">
            <Sticky tone={moved.tone} className="intro-drop w-[11.5rem] -rotate-4 [animation-delay:1.7s] xl:w-[12rem]">
              {moved.text}
            </Sticky>
          </div>

          <div className="@container ml-auto w-full xl:w-[78%]">
            <div role="img" aria-label={hero.diagramAlt} className="relative aspect-[1060/350] w-full">
              {arrows.map((arrow) => (
                <div key={arrow} className={`arrow intro-grow absolute z-1 ${arrow}`} />
              ))}
              <div className="absolute top-[45.14%] left-[56.79%] z-1 w-[12.08%] origin-left -rotate-50">
                <div className="arrow intro-grow [animation-delay:1.1s]" />
              </div>
              <div className="absolute top-[54.86%] left-[56.79%] z-1 w-[12.08%] origin-left rotate-50">
                <div className="arrow intro-grow [animation-delay:1.1s]" />
              </div>

              <div className="intro-fade absolute top-[49.71%] left-[14.62%] z-2 h-[3px] w-[70.28%] [animation-delay:1.45s]">
                {mainDots.map((dot) => (
                  <span key={dot.level} data-traffic-dot={dot.level} hidden={dot.level > startLevel}>
                    <FlowDot className="bg-blue" time={dot.timing} />
                  </span>
                ))}
              </div>
              {sideDots.map((dot) => (
                <div key={dot.timing} className={`absolute left-[79.25%] z-2 h-[3px] w-[5.66%] ${dot.track}`}>
                  <span data-traffic-dot={dot.level} hidden={dot.level > startLevel}>
                    <FlowDot className="bg-blue" time={dot.timing} />
                  </span>
                </div>
              ))}

              {(Object.keys(wide) as NodeId[]).map((id) => (
                <div
                  key={id}
                  className={`intro-fade absolute z-3 h-[20%] w-[14.15%] ${wide[id].place} ${wide[id].appear}`}
                >
                  <Box className={`bg-board size-full text-[2.075cqw] ${wide[id].boil}`} stop={route.includes(id)}>
                    <NodeText id={id} small="text-[1.132cqw]" />
                  </Box>
                </div>
              ))}

              <svg
                viewBox="0 0 206 126"
                aria-hidden="true"
                className="text-blue pointer-events-none absolute top-[32%] left-[39.81%] z-4 h-[36%] w-[19.43%] overflow-visible"
              >
                <path
                  className="stroke intro-draw [animation-delay:1.55s]"
                  pathLength={1}
                  stroke="currentColor"
                  strokeWidth={4}
                  d="M103 8 C170 4 200 40 196 66 C192 104 140 120 96 118 C40 116 6 96 8 60 C10 26 50 6 112 11"
                />
              </svg>
              <p className="font-hand text-blue intro-fade absolute top-[21.7%] left-[43%] -rotate-3 text-[1.887cqw] font-medium [animation-delay:1.9s]">
                {hero.loopNote}
              </p>
              <p
                data-traffic-limit
                hidden
                className="font-hand text-rust absolute top-[72%] left-[40.5%] rotate-3 text-[1.887cqw] font-bold"
              >
                {hero.traffic.limitNote}
              </p>
            </div>
          </div>
        </div>

        {/* Tall drawing: below 1024 */}
        <div className="relative mx-auto mt-8 w-full max-w-2xl lg:hidden">
          <div data-peel="" className="absolute top-0 right-0 z-10 hidden md:block">
            <Sticky tone={fast.tone} className="intro-drop w-44 rotate-3 [animation-delay:1.45s]">
              {fast.text}
            </Sticky>
          </div>
          <div data-peel="" className="absolute top-[27%] -left-1 z-10 md:top-[22%]">
            <Sticky tone={moved.tone} className="intro-drop w-[5.9rem] -rotate-5 p-2.5 [animation-delay:1.55s] sm:w-36 md:w-44">
              {moved.text}
            </Sticky>
          </div>
          <div data-peel="" className="absolute top-[66%] -right-1 z-10">
            <Sticky tone={onCall.tone} className="intro-drop w-[5.9rem] rotate-4 p-2.5 [animation-delay:1.7s] sm:w-36 md:w-44">
              {onCall.text}
            </Sticky>
          </div>

          <div role="img" aria-label={hero.diagramAlt} className="relative mx-auto flex w-[7.75rem] flex-col items-center sm:w-36">
            <div className="intro-fade absolute inset-x-0 top-7 bottom-7 z-2 [animation-delay:1.45s]">
              {fallingDots.map((dot) => (
                <span key={dot.level} data-traffic-dot={dot.level} hidden={dot.level > startLevel}>
                  <FlowDot down className="bg-blue" time={dot.timing} />
                </span>
              ))}
            </div>
            {route.map((id, index) => (
              <div key={id} className="contents">
                {index > 0 ? <div className="arrow-down intro-fade z-1 my-1.5 h-7 [animation-delay:0.95s]" /> : null}
                <div className={`intro-fade z-3 w-full ${wide[id].appear}`}>
                  <Box className={`bg-board h-14 w-full text-[1.1875rem] ${wide[id].boil}`} stop>
                    <NodeText id={id} small="text-xs" />
                  </Box>
                </div>
              </div>
            ))}
            <p className="font-hand text-blue intro-fade absolute top-[52%] left-[calc(100%+0.75rem)] -rotate-4 text-[1.0625rem] font-medium whitespace-nowrap [animation-delay:1.9s]">
              {hero.loopNote}
            </p>
            <p
              data-traffic-limit
              hidden
              className="font-hand text-rust absolute top-[63%] right-[calc(100%+0.5rem)] w-24 -rotate-3 text-right text-[0.9375rem] leading-tight font-bold"
            >
              {hero.traffic.limitNote}
            </p>
          </div>
        </div>

        <div className="intro-fade mt-8 [animation-delay:1.7s] lg:mt-4 lg:ml-[22%]">
          <Traffic
            label={hero.traffic.label}
            unit={hero.traffic.unit}
            start={hero.traffic.start}
            max={hero.traffic.max}
            limit={hero.traffic.limit}
          />
        </div>

        <p className="font-hand text-mute text-label intro-fade mt-auto flex items-center justify-center gap-4 pt-8 font-medium [animation-delay:2.05s]">
          {hero.scrollCue}
          <svg viewBox="0 0 30 56" aria-hidden="true" className="h-12 w-7 shrink-0">
            <path
              className="stroke intro-draw [animation-delay:2.15s]"
              pathLength={1}
              stroke="currentColor"
              strokeWidth={3}
              d="M15 4 C13 20 17 34 15 50 M5 40 L15 52 L25 40"
            />
          </svg>
        </p>
      </div>
    </section>
  );
}
