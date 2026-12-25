import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BoardMotion } from "@/components/board-motion";
import { BucketDiagram } from "@/components/diagrams/bucket";
import { OrdersDiagram } from "@/components/diagrams/orders";
import { RaceDiagram } from "@/components/diagrams/race";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Headline, Label, Sticky, Zig, fxProps, toneClass } from "@/components/sketch";
import { getProject, projectLabel, site, type ProjectSlug } from "@/content/site";

type PageProps = { params: Promise<{ slug: string }> };

const diagrams: Record<ProjectSlug, (timing: { start?: number; span?: number }) => React.ReactNode> = {
  orders: OrdersDiagram,
  gateway: BucketDiagram,
  search: RaceDiagram,
};

const statTilts = ["-rotate-3", "rotate-2", "-rotate-1"];
const statTones = ["yellow", "pink", "sky"] as const;

export const dynamicParams = false;

export function generateStaticParams() {
  return site.projectOrder.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return { title: projectLabel(project), description: project.short };
}

/* One page per project: the full story, the diagram and the numbers. */
export default async function ProjectPage({ params }: PageProps) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  const Diagram = diagrams[project.slug];
  const order = site.projectOrder;
  const next = site.projects[order[(order.indexOf(project.slug) + 1) % order.length]];

  return (
    <>
      <Header />
      <main id="board" className="overflow-x-clip">
        <article>
          <div className="mx-auto w-full max-w-[1440px] px-5 pt-8 pb-14 md:px-10 md:pt-12 xl:px-14">
            <Link
              href="/#work"
              className="font-hand text-mute hover:text-blue text-label intro-fade inline-flex min-h-11 items-center gap-4 font-bold"
            >
              <span aria-hidden="true" className="arrow w-8 origin-center rotate-180" />
              <span className="relative py-1">
                {site.ui.backHome}
                <Zig className="text-blue -bottom-0.5" />
              </span>
            </Link>
            <Label className="text-blue intro-fade mt-8">{projectLabel(project)}</Label>
            <Headline as="h1" intro size={project.slug === "orders" ? "text-giant" : "text-h"} className="mt-3">
              {project.headline}
            </Headline>
            <p className="text-lede intro-fade mt-8 max-w-[40rem] [animation-delay:0.8s]">{project.summary}</p>

            <dl className="mt-12 flex flex-wrap gap-5 md:gap-10">
              {project.stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className={`shadow-note intro-drop flex min-w-28 flex-col-reverse p-4 md:min-w-44 md:p-5 ${toneClass(statTones[index % statTones.length])} ${statTilts[index % statTilts.length]} ${["[animation-delay:1s]", "[animation-delay:1.15s]", "[animation-delay:1.3s]"][index % 3]}`}
                >
                  <dt className="mt-1 font-semibold">{stat.label}</dt>
                  <dd className="font-hand text-stat font-bold whitespace-nowrap">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <section data-scene="" aria-label={project.label} className="relative">
            <div className="mx-auto grid w-full max-w-[1440px] items-start gap-14 px-5 py-10 md:px-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20 xl:px-14">
              <div className="flex flex-col gap-10">
                {project.story.map((part, index) => (
                  <div key={part.heading}>
                    <h2 className="font-hand text-item font-bold" {...fxProps({ fx: "write", at: index * 0.16, dur: 0.1 })}>
                      {part.heading}
                    </h2>
                    <p className="mt-3 max-w-[36rem] text-lg leading-[1.55]" {...fxProps({ fx: "fade", at: 0.06 + index * 0.16 })}>
                      {part.body}
                    </p>
                  </div>
                ))}
              </div>
              <div className="lg:sticky lg:top-10">
                <Diagram start={0.3} span={0.5} />
                <Sticky tone={project.lesson.tone} fx="stick" at={0.86} className="mt-10 ml-auto w-56 rotate-3">
                  {project.lesson.text}
                </Sticky>
              </div>
            </div>
          </section>

          <div className="mx-auto w-full max-w-[1440px] px-5 pt-10 md:px-10 xl:px-14">
            <p className="font-hand text-mute text-label font-bold">{site.ui.nextProject}</p>
            <Link
              href={`/work/${next.slug}`}
              className="font-hand text-h hover:text-blue mt-2 inline-block font-bold tracking-[-0.02em] underline decoration-green decoration-wavy decoration-[3px] underline-offset-8 md:decoration-[5px] md:underline-offset-[14px]"
            >
              {next.headline}
            </Link>
          </div>
        </article>
      </main>
      <Footer className="mt-20" />
      <BoardMotion />
    </>
  );
}
