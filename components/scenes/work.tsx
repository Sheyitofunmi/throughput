import { BucketDiagram } from "@/components/diagrams/bucket";
import { OrdersDiagram } from "@/components/diagrams/orders";
import { RaceDiagram } from "@/components/diagrams/race";
import { Scene, StoryLink } from "@/components/scene";
import { Circled, Headline, Label, Sticky, Tick, fxProps } from "@/components/sketch";
import { projectLabel, site, type Project } from "@/content/site";

function ProjectLabel({ project }: { project: Project }) {
  return <Label fx="fade" at={0}>{projectLabel(project)}</Label>;
}

/** Project 01: two databases and 41 million rows flowing between them. */
export function Orders() {
  const project = site.projects.orders;
  const { orders } = site;

  return (
    <Scene id="work" labelledBy="orders-title" className="lg:pb-40">
      <ProjectLabel project={project} />
      <Headline id="orders-title" size="text-giant" className="mt-3" at={0.03} dur={0.2}>
        {project.headline}
      </Headline>

      <div className="mt-8 grid items-start gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-20">
        <div className="relative">
          <p className="text-lede max-w-[40rem]" {...fxProps({ fx: "fade", at: 0.2 })}>
            {project.summary}
          </p>
          <StoryLink project={project} className="mt-3" fx="fade" at={0.24} />
          <div className="mt-10 lg:mt-14 lg:ml-16">
            <OrdersDiagram />
          </div>
          <Sticky
            tone={project.lesson.tone}
            fx="stick"
            at={0.66}
            className="mx-auto mt-6 w-52 rotate-4 lg:absolute lg:top-[calc(100%+0.5rem)] lg:left-[38%] lg:mt-0 lg:w-[12rem] xl:top-[calc(100%-1.5rem)]"
          >
            {project.lesson.text}
          </Sticky>
        </div>

        <div className="flex flex-col gap-10 lg:gap-24 lg:pt-4">
          <ul className="font-hand text-step flex flex-col gap-4 font-bold">
            {orders.steps.map((step, index) => (
              <li key={step} className="flex items-center gap-3.5" {...fxProps({ fx: "fade", at: 0.56 + index * 0.07 })}>
                <Tick className="text-green" fx="draw" at={0.6 + index * 0.07} dur={0.06} />
                {step}
              </li>
            ))}
          </ul>
          <p className="font-hand text-stat flex flex-wrap items-center gap-x-5 gap-y-6 font-bold" {...fxProps({ fx: "fade", at: 0.86 })}>
            {orders.result.label}
            <Circled ring="text-green" className="whitespace-nowrap" fx="draw" at={0.9} dur={0.1}>
              {orders.result.value}
            </Circled>
          </p>
        </div>
      </div>
    </Scene>
  );
}

/** Project 02: the token bucket in front of every public endpoint. */
export function Gateway() {
  const project = site.projects.gateway;
  const { result } = site.gateway;

  return (
    <Scene id="gateway" labelledBy="gateway-title">
      <ProjectLabel project={project} />
      <Headline id="gateway-title" className="mt-3" at={0.03}>
        {project.headline}
      </Headline>

      <div className="mt-8 grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="text-lede max-w-[37.5rem]" {...fxProps({ fx: "fade", at: 0.2 })}>
            {project.summary}
          </p>
          <StoryLink project={project} className="mt-3" fx="fade" at={0.24} />
        </div>
        <p className="font-hand text-stat py-4 font-bold whitespace-nowrap lg:justify-self-end lg:pr-10" {...fxProps({ fx: "fade", at: 0.3 })}>
          {result.before}{" "}
          <Circled ring="text-orange" fx="draw" at={0.36} dur={0.1}>
            {result.value}
          </Circled>{" "}
          {result.after}
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-5xl lg:mt-14">
        <BucketDiagram start={0.34} span={0.5} />
      </div>
    </Scene>
  );
}

/** Project 03: before and after, drawn to scale, with two dots racing. */
export function Search() {
  const project = site.projects.search;
  const [how, scale] = site.search.stickies;

  return (
    <Scene id="search" labelledBy="search-title">
      <ProjectLabel project={project} />
      <Headline id="search-title" className="mt-3" at={0.03}>
        {project.headline}
      </Headline>
      <StoryLink project={project} className="mt-6" fx="fade" at={0.2} />

      <div className="mt-8 lg:mt-12">
        <RaceDiagram start={0.22} span={0.5} />
      </div>

      <div className="mt-10 flex flex-wrap justify-center gap-8 lg:mt-4 lg:justify-end lg:gap-10 lg:pr-24">
        <Sticky tone={how.tone} fx="stick" at={0.7} className="w-52 -rotate-3 md:w-60">
          {how.text}
        </Sticky>
        <Sticky tone={scale.tone} fx="stick" at={0.78} className="mt-6 w-52 rotate-4 md:w-60">
          {scale.text}
        </Sticky>
      </div>
    </Scene>
  );
}
