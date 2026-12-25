import { site } from "@/content/site";

export default function Home() {
  return (
    <main className="mx-auto max-w-[1440px] px-6 py-24">
      <h1 className="font-hand text-6xl font-bold md:text-8xl">
        {site.hero.lineOne} <span className="underline decoration-green decoration-wavy">{site.hero.lineTwo}</span>
      </h1>
      <p className="mt-6 text-lg">Scaffold only. The scenes are built next.</p>
    </main>
  );
}
