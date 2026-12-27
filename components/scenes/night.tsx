import { Scene } from "@/components/scene";
import { Label, fxProps } from "@/components/sketch";
import { site } from "@/content/site";

/** The one dark scene. The lights go out with a wipe, then everything is written in chalk. */
export function Night() {
  const { night } = site;

  return (
    <Scene id="night" ground="night" labelledBy="night-title">
      <Label className="text-sticky" fx="fade" at={0.2}>
        {night.label}
      </Label>

      <div className="mt-2 grid items-start gap-6 lg:grid-cols-[auto_minmax(0,30rem)] lg:justify-between lg:gap-12">
        <h2 id="night-title" className="font-hand text-clock font-bold tracking-[-0.02em]">
          <span className="block whitespace-nowrap" {...fxProps({ fx: "write", at: 0.22, dur: 0.2 })}>
            {night.time}
          </span>
        </h2>

        <figure className="relative mx-auto w-full max-w-[30rem] lg:mt-10">
          <figcaption className="font-hand text-note pl-6 font-medium" {...fxProps({ fx: "fade", at: 0.36 })}>
            {night.graphLabel}
          </figcaption>
          <svg viewBox="0 0 480 300" role="img" aria-label={night.graphAlt} className="w-full">
            <path className="stroke text-chalk" pathLength={1} stroke="currentColor" strokeWidth={3} d="M20 10 V270 H470" {...fxProps({ fx: "draw", at: 0.34, dur: 0.12 })} />
            <path
              className="stroke text-sticky"
              pathLength={1}
              stroke="currentColor"
              strokeWidth={5}
              d="M20 240 C80 236 140 244 200 238 S260 236 290 230 L320 60 L345 180 L370 40 L400 150 L430 236 L470 240"
              {...fxProps({ fx: "draw", at: 0.44, dur: 0.3 })}
            />
            <circle data-stop="" cx={24} cy={240} r={2} fill="none" />
            <circle data-stop="" cx={370} cy={40} r={2} fill="none" />
            <circle data-stop="" cx={468} cy={240} r={2} fill="none" />
          </svg>
          <p className="font-hand text-rose text-step absolute top-6 right-0 rotate-5 font-bold" {...fxProps({ fx: "fade", at: 0.66 })}>
            {night.graphNote}
          </p>
        </figure>
      </div>

      <ol className="font-hand text-line mt-8 flex flex-col gap-3.5 font-medium lg:mt-2">
        {night.lines.map((line, index) => (
          <li key={line.time} {...fxProps({ fx: "write", at: 0.5 + index * 0.12, dur: 0.12 })}>
            <b className="text-sticky mr-3 font-bold">{line.time}</b>
            {line.text}
          </li>
        ))}
      </ol>
      <p className="text-chalk-dim mt-10 max-w-[40rem] text-lg leading-[1.45] md:text-xl" {...fxProps({ fx: "fade", at: 0.88 })}>
        {night.body}
      </p>
    </Scene>
  );
}
