import Link from "next/link";
import type { ReactNode } from "react";
import { site, type Project } from "@/content/site";
import { Zig, fxProps, type Fx } from "@/components/sketch";

const grounds = {
  board: "bg-board text-ink",
  /* The dark ground of the bad night is wiped in by a layer inside the scene. */
  night: "bg-board text-chalk",
  chalkboard: "bg-chalkboard text-chalk",
  cork: "bg-cork text-ink",
};

const tones = { board: undefined, night: "dark", chalkboard: "dark", cork: "cork" } as const;

type SceneProps = {
  id?: string;
  ground?: keyof typeof grounds;
  /** Id of the headline that names this scene for screen readers. */
  labelledBy: string;
  className?: string;
  children: ReactNode;
};

/*
  One scene of the board. data-scene is what the scroll drawing looks for: every piece inside
  that carries fx/at/dur is drawn as this scene moves through the window.
*/
export function Scene({ id, ground = "board", labelledBy, className = "", children }: SceneProps) {
  return (
    <section
      id={id}
      data-scene=""
      data-tone={tones[ground]}
      aria-labelledby={labelledBy}
      className={`relative scroll-mt-0 overflow-hidden ${grounds[ground]}`}
    >
      {ground === "night" ? (
        <div aria-hidden="true" className="bg-night absolute inset-0" {...fxProps({ fx: "wipe", at: 0, dur: 0.24 })} />
      ) : null}
      <div className={`relative mx-auto w-full max-w-[1440px] px-5 py-14 md:px-10 md:py-16 lg:min-h-[47.5rem] xl:px-14 ${className}`}>
        {children}
      </div>
    </section>
  );
}

/** "read the full story", with a small marker arrow. */
export function StoryLink({ project, className = "", ...fx }: Fx & { project: Project; className?: string }) {
  return (
    <Link
      href={`/work/${project.slug}`}
      aria-label={`${site.ui.readStory}: ${project.label}`}
      className={`font-hand text-label text-blue inline-flex min-h-11 items-center gap-4 font-bold ${className}`}
      {...fxProps(fx)}
    >
      <span className="relative py-1">
        {site.ui.readStory}
        <Zig draw="always" className="text-blue -bottom-0.5" />
      </span>
      <span aria-hidden="true" className="arrow w-8" />
    </Link>
  );
}
