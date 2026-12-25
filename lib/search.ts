import { site } from "@/content/site";

export type SearchKind = keyof typeof site.ui.kinds;

export type SearchItem = {
  id: string;
  kind: SearchKind;
  title: string;
  hint: string;
  href: string;
  /** Lower-case text the search looks through. */
  words: string;
};

/** Everything Ctrl/Cmd K can find: the sections, the projects and the writing. Built from the content file. */
export function searchItems(): SearchItem[] {
  const sections: SearchItem[] = [
    ...site.nav.map((link) => ({ title: link.label, href: link.href, hint: "" })),
    { title: site.toolbox.label, href: "/#toolbox", hint: site.toolbox.magnets.map((m) => m.name).join(", ") },
    { title: site.process.label, href: "/#process", hint: site.process.steps.join(", ") },
    { title: site.kindWords.label, href: "/#kind-words", hint: "" },
    { title: site.writing.label, href: "/#writing", hint: "" },
  ].map((item, index) => ({
    ...item,
    id: `section-${index}`,
    kind: "section" as const,
    words: `${item.title} ${item.hint}`.toLowerCase(),
  }));

  const projects: SearchItem[] = site.projectOrder.map((slug) => {
    const project = site.projects[slug];
    const story = project.story.map((part) => part.body).join(" ");
    return {
      id: `project-${slug}`,
      kind: "project",
      title: `${project.number} / ${project.label}`,
      hint: project.short,
      href: `/work/${slug}`,
      words: `${project.label} ${project.headline} ${project.summary} ${project.short} ${story}`.toLowerCase(),
    };
  });

  const writing: SearchItem[] = site.writing.items.map((item, index) => ({
    id: `writing-${index}`,
    kind: "writing",
    title: item.title,
    hint: item.meta,
    href: item.href,
    words: `${item.title} ${item.meta}`.toLowerCase(),
  }));

  return [...sections, ...projects, ...writing];
}

/** Every word of the query has to appear somewhere in the item. Projects come first when both match. */
export function filterItems(items: readonly SearchItem[], query: string): SearchItem[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [...items];
  const rank: Record<SearchKind, number> = { project: 0, writing: 1, section: 2 };
  return items
    .filter((item) => terms.every((term) => item.words.includes(term)))
    .sort((a, b) => rank[a.kind] - rank[b.kind]);
}
