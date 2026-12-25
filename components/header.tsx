import Link from "next/link";
import { CommandMenu } from "@/components/command-menu";
import { Zig } from "@/components/sketch";
import { site } from "@/content/site";
import { searchItems } from "@/lib/search";

/** The logo: a handwritten "em." inside a blue marker loop that draws itself on load. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`relative flex h-[52px] w-[60px] shrink-0 items-center justify-center ${className}`}>
      <svg viewBox="0 0 60 52" aria-hidden="true" className="text-blue absolute inset-0 size-full">
        <path
          className="stroke intro-draw"
          pathLength={1}
          stroke="currentColor"
          strokeWidth={3.5}
          d="M30 5 C48 3 57 15 55 27 C53 41 40 48 27 47 C13 46 4 37 5 24 C6 12 17 4 34 6"
        />
      </svg>
      <span className="font-hand text-2xl leading-none font-bold">{site.logo}</span>
    </span>
  );
}

/* Each menu word has its own marker colour under it. */
const underlines = ["text-blue", "text-green", "text-orange"];

export function Header() {
  const sections = searchItems().filter((item) => item.kind === "section");

  return (
    <header className="relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 pt-3 md:px-12 md:pt-6">
      {/* These links mostly point at the page you are already on, so they are not prefetched. */}
      <Link
        href="/"
        prefetch={false}
        aria-label={`${site.name}, ${site.role}, ${site.ui.home}`}
        className="hover:text-blue flex items-center gap-3 font-semibold"
      >
        <Logo />
        <span className="flex flex-col leading-tight md:flex-row md:items-center md:gap-3">
          {site.name}
          <span aria-hidden="true" className="bg-tray hidden h-[1.125rem] w-0.5 md:block" />
          <span className="text-mute text-sm font-normal md:text-base">{site.role}</span>
        </span>
      </Link>
      <nav aria-label={site.ui.nav} className="flex items-center gap-9 font-semibold">
        {site.nav.map((link, index) => (
          <Link
            key={link.href}
            href={link.href}
            prefetch={false}
            className="hover:text-blue relative hidden py-3.5 lg:block"
          >
            {link.label}
            <Zig draw="always" className={`bottom-2 ${underlines[index % underlines.length]}`} />
          </Link>
        ))}
        <CommandMenu
          items={searchItems()}
          labels={{
            menu: site.ui.menu,
            search: site.ui.search,
            title: site.ui.searchTitle,
            placeholder: site.ui.searchPlaceholder,
            empty: site.ui.searchEmpty,
            hint: site.ui.searchHint,
            close: site.ui.close,
            kinds: site.ui.kinds,
          }}
          menu={{
            sections: sections.map((item) => ({ label: item.title, href: item.href })),
            projects: site.projectOrder.map((slug) => {
              const project = site.projects[slug];
              return {
                number: project.number,
                label: project.label,
                href: `/work/${slug}`,
                tone: project.lesson.tone,
              };
            }),
            email: site.email,
          }}
        />
      </nav>
    </header>
  );
}
