import Link from "next/link";
import { CommandMenu } from "@/components/command-menu";
import { site } from "@/content/site";
import { searchItems } from "@/lib/search";

/** The logo: a handwritten "em." inside a blue marker loop that draws itself on load. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`relative flex h-[52px] w-[60px] items-center justify-center ${className}`}>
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

export function Header() {
  return (
    <header className="relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 pt-3 md:px-12 md:pt-6">
      {/* These links mostly point at the page you are already on, so they are not prefetched. */}
      <Link
        href="/"
        prefetch={false}
        aria-label={`${site.name}, ${site.ui.home}`}
        className="hover:text-blue flex items-center gap-3 font-semibold"
      >
        <Logo />
        {site.name}
      </Link>
      <nav aria-label={site.ui.nav} className="flex items-center gap-9 font-semibold">
        {site.nav.map((link) => (
          <Link key={link.href} href={link.href} prefetch={false} className="hover:text-blue hidden py-3.5 lg:block">
            {link.label}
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
        />
      </nav>
    </header>
  );
}
