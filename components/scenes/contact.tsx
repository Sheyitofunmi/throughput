import { Scene } from "@/components/scene";
import { Circled, Sticky, Zig, fxProps } from "@/components/sketch";
import { PeakNote } from "@/components/traffic";
import { site } from "@/content/site";

export function Contact() {
  const { contact } = site;

  return (
    <Scene id="contact" labelledBy="contact-title" className="lg:min-h-0">
      <h2
        id="contact-title"
        className="font-hand text-call origin-top-left -rotate-[1.5deg] pt-4 font-bold tracking-[-0.01em]"
      >
        <span className="block" {...fxProps({ fx: "write", at: 0, dur: 0.16 })}>
          {contact.lineOne}
        </span>
        <span className="block" {...fxProps({ fx: "write", at: 0.14, dur: 0.16 })}>
          {contact.lineTwo}
        </span>
      </h2>

      <div className="mt-14 flex flex-col gap-10 lg:mt-20 lg:flex-row lg:items-center lg:gap-16">
        <p className="pl-[6%] lg:pl-8" {...fxProps({ fx: "fade", at: 0.32 })}>
          <Circled ring="text-blue" fx="draw" at={0.4} dur={0.16}>
            <a
              href={`mailto:${site.email}`}
              data-stop=""
              className="font-hand text-blue text-[clamp(1.5rem,1rem+2vw,2.75rem)] font-bold"
            >
              {site.email}
            </a>
          </Circled>
        </p>
        <ul className="flex flex-wrap gap-x-10 gap-y-2 text-lg font-semibold md:text-xl" {...fxProps({ fx: "fade", at: 0.5 })}>
          {site.links.map((link) => (
            <li key={link.label}>
              <a href={link.href} className="hover:text-blue relative inline-block py-3">
                {link.label}
                <Zig draw="always" className="bottom-1.5 text-current" />
              </a>
            </li>
          ))}
        </ul>
        <Sticky tone="pink" fx="stick" at={0.56} className="mx-auto w-52 rotate-3 lg:mr-10 lg:ml-auto">
          <PeakNote withPeak={contact.peak} withoutPeak={contact.peakNone} />
        </Sticky>
      </div>

    </Scene>
  );
}
