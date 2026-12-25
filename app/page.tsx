import { BoardMotion } from "@/components/board-motion";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Contact } from "@/components/scenes/contact";
import { Hero } from "@/components/scenes/hero";
import { KindWords, Process, Toolbox, Writing } from "@/components/scenes/more";
import { Night } from "@/components/scenes/night";
import { Gateway, Orders, Search } from "@/components/scenes/work";

/* The board, top to bottom. Reorder or remove a scene here. The words live in content/site.ts. */
export default function Home() {
  return (
    <>
      <Header />
      <main id="board">
        <Hero />
        <Orders />
        <Night />
        <Gateway />
        <Search />
        <Toolbox />
        <Process />
        <KindWords />
        <Writing />
        <Contact />
      </main>
      <Footer />
      <BoardMotion />
    </>
  );
}
