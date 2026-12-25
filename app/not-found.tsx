import Link from "next/link";
import { Header } from "@/components/header";
import { site } from "@/content/site";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="board" className="mx-auto w-full max-w-[1440px] px-5 py-20 md:px-10 xl:px-14">
        <h1 className="font-hand text-h origin-top-left -rotate-[1.5deg] font-bold tracking-[-0.02em]">
          <span className="intro-write">{site.ui.notFoundTitle}</span>
        </h1>
        <p className="text-lede mt-8">{site.ui.notFoundBody}</p>
        <Link
          href="/"
          className="font-hand text-blue text-label mt-6 inline-flex min-h-11 items-center font-bold underline decoration-2 underline-offset-4"
        >
          {site.ui.backHome}
        </Link>
      </main>
    </>
  );
}
