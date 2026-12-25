import { site } from "@/content/site";

const markers = ["fill-ink", "fill-blue", "fill-green", "fill-orange"];

/** The marker tray under the board: an eraser and the four markers the site was drawn with. */
function Tray() {
  return (
    <svg viewBox="0 0 560 62" aria-hidden="true" className="ml-auto block w-[min(100%,35rem)]">
      <g transform="rotate(-5 62 30)">
        <rect x="0" y="6" width="124" height="32" rx="8" className="fill-eraser" />
        <rect x="0" y="38" width="124" height="14" rx="6" className="fill-felt" />
      </g>
      {markers.map((fill, index) => (
        <g key={fill} transform={`translate(${148 + index * 104} 42)`}>
          <rect width="92" height="18" rx="9" className="fill-pen" />
          <path d="M9 0 H24 V18 H9 A9 9 0 0 1 9 0 Z" className={fill} />
        </g>
      ))}
    </svg>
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
