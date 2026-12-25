import { site } from "@/content/site";

const markers = ["bg-ink", "bg-blue", "bg-green", "bg-orange"];

/** The marker tray under the board: an eraser and the four markers the site was drawn with. */
function Tray() {
  return (
    <div aria-hidden="true" className="flex items-end justify-end gap-2 md:gap-2.5">
      <span className="from-eraser to-felt block h-[2.875rem] w-20 -rotate-5 rounded-lg bg-linear-to-b from-70% to-70% md:w-[7.75rem]" />
      {markers.map((cap) => (
        <span key={cap} className="bg-pen relative block h-[1.125rem] w-12 overflow-hidden rounded-full md:w-[4.5rem]">
          <span className={`absolute inset-y-0 left-0 w-[30%] ${cap}`} />
        </span>
      ))}
    </div>
  );
}

export function Footer({ className = "" }: { className?: string }) {
  return (
    <footer className={`bg-board mx-auto w-full max-w-[1440px] px-5 md:px-10 xl:px-14 ${className}`}>
      <Tray />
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
