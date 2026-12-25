import { MarkerTray } from "@/components/marker-tray";
import { site } from "@/content/site";

export function Footer({ className = "" }: { className?: string }) {
  return (
    <footer className={`bg-board mx-auto w-full max-w-[1440px] px-5 md:px-10 xl:px-14 ${className}`}>
      <MarkerTray labels={site.ui.tray} />
      <div aria-hidden="true" className="bg-tray h-3.5" />
      <div className="text-mute flex flex-col gap-1 py-5 text-sm md:flex-row md:items-center md:justify-between">
        <p>{site.contact.footnote}</p>
        {/* Removing this credit needs the paid licence. See LICENSE.md. */}
        <p>
          <a href={site.credit.href} className="hover:text-blue inline-block py-2 underline underline-offset-4">
            {site.credit.label}
          </a>
        </p>
      </div>
    </footer>
  );
}
