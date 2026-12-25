import Link from "next/link";
import { Magnets } from "@/components/magnets";
import { Scene } from "@/components/scene";
import { Box, Headline, Label, Sticky, fxProps, toneClass } from "@/components/sketch";
import { site } from "@/content/site";

/** Toolbox: a green chalkboard with magnets you can move. */
export function Toolbox() {
  const { toolbox } = site;

  return (
    <Scene id="toolbox" ground="chalkboard" labelledBy="toolbox-title">
      <Label className="text-sticky" fx="fade" at={0}>
        {toolbox.label}
      </Label>
      <Headline id="toolbox-title" className="mt-3" at={0.03}>
        {toolbox.headline}
      </Headline>
      <p className="font-hand text-chalk-green text-label mt-6 font-medium" {...fxProps({ fx: "fade", at: 0.22 })}>
        {toolbox.hint}
      </p>
      <div className="mt-6" {...fxProps({ fx: "fade", at: 0.3, dur: 0.2 })}>
        <Magnets
          magnets={toolbox.magnets}
          labels={{ help: toolbox.help, tidy: toolbox.tidy, moved: toolbox.moved }}
        />
      </div>
    </Scene>
  );
}

/* Where each step and arrow sits in the loop from 1024 up. Below that they stack. */
const loop = [
  "lg:col-start-1 lg:row-start-1",
  "lg:col-start-3 lg:row-start-1",
  "lg:col-start-3 lg:row-start-3",
  "lg:col-start-1 lg:row-start-3",
];

/** How I work: four boxes in a loop, and "then again." in the middle. */
export function Process() {
  const work = site.process;
  const [first, second, third, fourth] = work.steps.map((step, index) => `${index + 1}. ${step}`);
  const step = (text: string, index: number) => (
    <div role="listitem" className={`w-full max-w-72 lg:max-w-none ${loop[index]}`} {...fxProps({ fx: "fade", at: 0.24 + index * 0.16 })}>
      <Box className="text-step min-h-[5.625rem] w-full px-5 py-3" stop>
        {text}
      </Box>
    </div>
  );
  const down = (at: number, className = "") => (
    <div aria-hidden="true" className={`flex justify-center py-1 ${className}`}>
      <div className="arrow-down h-10 lg:h-28" {...fxProps({ fx: "fade", at })} />
    </div>
  );

  return (
    <Scene id="process" labelledBy="process-title">
      <Label fx="fade" at={0}>
        {work.label}
      </Label>
      <Headline id="process-title" className="mt-3" at={0.03}>
        {work.headline}
      </Headline>

      <div
        role="list"
        className="mx-auto mt-12 flex max-w-4xl flex-col items-center gap-3 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)_17rem] lg:items-center lg:gap-x-5 lg:gap-y-2"
      >
        {step(first, 0)}
        <div aria-hidden="true" className="hidden lg:col-start-2 lg:row-start-1 lg:block lg:pr-3">
          <div className="arrow w-full" {...fxProps({ fx: "grow", at: 0.32 })} />
        </div>
        {down(0.32, "lg:hidden")}
        {step(second, 1)}
        {down(0.48, "lg:col-start-3 lg:row-start-2")}
        {step(third, 2)}
        <div aria-hidden="true" className="hidden lg:col-start-2 lg:row-start-3 lg:block lg:pl-3">
          <div className="arrow w-full origin-center rotate-180" {...fxProps({ fx: "fade", at: 0.64 })} />
        </div>
        {down(0.64, "lg:hidden")}
        {step(fourth, 3)}
        <div aria-hidden="true" className="hidden justify-center py-1 lg:col-start-1 lg:row-start-2 lg:flex">
          <div className="arrow-down h-28 origin-center rotate-180" {...fxProps({ fx: "fade", at: 0.8 })} />
        </div>
        <p
          role="listitem"
          className="font-hand text-rust text-item -rotate-4 pt-4 text-center font-bold lg:col-start-2 lg:row-start-2 lg:pt-0"
          {...fxProps({ fx: "write", at: 0.84, dur: 0.12 })}
        >
          {work.again}
        </p>
      </div>
    </Scene>
  );
}

const pinned = ["-rotate-3", "rotate-2 lg:mt-10", "-rotate-2"];

/** Kind words: three notes pinned to a cork board. */
export function KindWords() {
  const { kindWords } = site;

  return (
    <Scene id="kind-words" ground="cork" labelledBy="kind-words-title">
      <Label className="text-ink" fx="fade" at={0}>
        {kindWords.label}
      </Label>
      <Headline id="kind-words-title" className="mt-3" at={0.03}>
        {kindWords.headline}
      </Headline>

      <div className="mt-12 grid gap-10 md:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-12">
        {kindWords.quotes.map((quote, index) => (
          <figure
            key={quote.text}
            className={`shadow-card relative mx-auto w-full max-w-sm p-7 ${toneClass(quote.tone)} ${pinned[index % pinned.length]} ${index === 2 ? "md:col-span-2 lg:col-span-1" : ""}`}
            {...fxProps({ fx: "stick", at: 0.3 + index * 0.16, dur: 0.16 })}
          >
            <span aria-hidden="true" className="bg-ink absolute -top-2 left-1/2 size-4 -translate-x-1/2 rounded-full shadow-note" />
            <blockquote className="font-hand text-[clamp(1.25rem,1rem+0.7vw,1.625rem)] leading-tight font-medium">{quote.text}</blockquote>
            <figcaption className="mt-4 text-sm font-semibold">{quote.by}</figcaption>
          </figure>
        ))}
      </div>
    </Scene>
  );
}

/** Writing and talks: three titles and a note about the project pages. */
export function Writing() {
  const { writing } = site;

  return (
    <Scene id="writing" labelledBy="writing-title">
      <Label fx="fade" at={0}>
        {writing.label}
      </Label>
      <Headline id="writing-title" className="mt-3" at={0.03}>
        {writing.headline}
      </Headline>

      <div className="mt-12 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-24">
        <ul className="flex flex-col gap-6">
          {writing.items.map((item, index) => (
            <li key={item.title} {...fxProps({ fx: "write", at: 0.26 + index * 0.14, dur: 0.14 })}>
              <Link
                href={item.href}
                data-stop={index === 0 ? "" : undefined}
                className="group hover:text-blue flex flex-wrap items-baseline gap-x-5 gap-y-1 py-1"
              >
                <span className="font-hand text-item font-bold underline decoration-transparent decoration-wavy decoration-2 underline-offset-8 group-hover:decoration-green">
                  {item.title}
                </span>
                <span className="text-mute">{item.meta}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Sticky tone={writing.sticky.tone} fx="stick" at={0.7} className="mx-auto w-56 rotate-4 lg:mr-16">
          {writing.sticky.text}
        </Sticky>
      </div>
    </Scene>
  );
}
