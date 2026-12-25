"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Circled, Zig, toneClass } from "@/components/sketch";
import type { StickyTone } from "@/content/site";
import { filterItems, type SearchItem } from "@/lib/search";

type Labels = {
  menu: string;
  search: string;
  title: string;
  placeholder: string;
  empty: string;
  hint: string;
  close: string;
  kinds: Record<SearchItem["kind"], string>;
};

export type MenuContent = {
  sections: readonly { label: string; href: string }[];
  projects: readonly { number: string; label: string; href: string; tone: StickyTone }[];
  email: string;
};

const subscribeNever = () => () => {};
const shortcutOnThisDevice = () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K");
const shortcutOnServer = () => "Ctrl K";

const wide = "(min-width: 1024px)";
const subscribeWide = (notify: () => void) => {
  const query = window.matchMedia(wide);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
const isWide = () => window.matchMedia(wide).matches;
const isWideOnServer = () => true;

/* Each menu word gets its own marker colour, tilt and moment to appear. */
const zigs = ["text-blue", "text-green", "text-orange"];
const appear = [
  "[animation-delay:0.05s]",
  "[animation-delay:0.12s]",
  "[animation-delay:0.19s]",
  "[animation-delay:0.26s]",
  "[animation-delay:0.33s]",
  "[animation-delay:0.4s]",
  "[animation-delay:0.47s]",
  "[animation-delay:0.54s]",
];
const tilts = ["-rotate-3", "rotate-2", "-rotate-2"];

/*
  The one small real feature: Ctrl/Cmd K opens a search over the sections, projects and writing.
  On a phone the same dialog is the menu: a full board with the sections written large, the
  projects on sticky notes and the email circled. Start typing and it becomes the search.

  It is a native <dialog>, so focus is trapped, Esc closes it and focus returns to the button
  that opened it, all without extra code.
*/
export function CommandMenu({
  items,
  labels,
  menu,
}: {
  items: readonly SearchItem[];
  labels: Labels;
  menu: MenuContent;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const listId = useId();
  const shortcut = useSyncExternalStore(subscribeNever, shortcutOnThisDevice, shortcutOnServer);
  const desktop = useSyncExternalStore(subscribeWide, isWide, isWideOnServer);
  const results = useMemo(() => filterItems(items, query), [items, query]);
  const current = results[Math.min(active, results.length - 1)];
  const showMenu = !desktop && query === "";
  const showList = !showMenu && results.length > 0;

  const open = () => {
    setQuery("");
    setActive(0);
    dialog.current?.showModal();
    // On a phone the keyboard should not jump up over the menu, so focus goes to "close".
    (isWide() ? input.current : closer.current)?.focus();
  };

  const close = () => dialog.current?.close();

  const go = (item: SearchItem) => {
    close();
    router.push(item.href);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      const element = dialog.current;
      if (!element) return;
      if (element.open) {
        element.close();
      } else {
        setQuery("");
        setActive(0);
        element.showModal();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onInputKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!showList) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next = (Math.min(active, results.length - 1) + step + results.length) % results.length;
      setActive(next);
      document.getElementById(`${listId}-${results[next].id}`)?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" && showList && current) {
      event.preventDefault();
      go(current);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        className="swipe font-hand hidden min-h-11 cursor-pointer items-center gap-3 px-1.5 font-bold lg:flex"
      >
        {labels.search}
        <kbd className="border-mute text-mute rounded-md border-2 px-2 py-0.5 font-body text-sm font-semibold">
          {shortcut}
        </kbd>
      </button>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        className="font-hand h-11 cursor-pointer rounded-full border-[3px] border-current px-4 font-bold lg:hidden"
      >
        {labels.menu}
      </button>

      <dialog
        ref={dialog}
        aria-label={labels.title}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="bg-board text-ink backdrop:bg-ink/50 m-0 h-dvh max-h-none w-screen max-w-none flex-col overflow-hidden overscroll-contain p-0 open:flex lg:shadow-lifted lg:mx-auto lg:mt-[8vh] lg:mb-auto lg:h-auto lg:max-h-[84vh] lg:w-[min(92vw,38rem)] lg:-rotate-[0.6deg] lg:rounded-2xl lg:border-[3px] lg:border-ink"
      >
        <div className="flex flex-row-reverse items-center gap-3 border-b-[3px] border-ink px-5 py-3 lg:py-4">
          <button
            ref={closer}
            type="button"
            onClick={close}
            className="swipe font-hand min-h-11 cursor-pointer px-2 font-bold"
          >
            {labels.close}
          </button>
          <input
            ref={input}
            type="text"
            inputMode="search"
            enterKeyHint="go"
            role="combobox"
            aria-expanded={showList}
            aria-controls={showList ? listId : undefined}
            aria-activedescendant={showList && current ? `${listId}-${current.id}` : undefined}
            aria-label={labels.title}
            autoComplete="off"
            spellCheck={false}
            placeholder={labels.placeholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKey}
            className="font-hand placeholder:text-mute min-h-11 w-full min-w-0 bg-transparent text-xl font-bold"
          />
        </div>

        {showMenu ? (
          <nav aria-label={labels.menu} className="flex-1 overflow-y-auto px-6 pt-6 pb-10">
            <ul className="flex flex-col items-start gap-2">
              {menu.sections.map((section, index) => (
                <li key={section.href} className={`intro-write ${appear[index % appear.length]}`}>
                  <Link
                    href={section.href}
                    onClick={close}
                    className="font-hand text-menu relative inline-block py-2 font-bold first-letter:lowercase"
                  >
                    {section.label}
                    <Zig draw="always" className={zigs[index % zigs.length]} />
                  </Link>
                </li>
              ))}
            </ul>

            <ul className="mt-9 grid grid-cols-3 gap-3">
              {menu.projects.map((project, index) => (
                <li key={project.href} className={`intro-drop ${appear[(index + 4) % appear.length]}`}>
                  <Link
                    href={project.href}
                    onClick={close}
                    className={`font-hand shadow-note block min-h-20 p-3 text-lg leading-tight font-bold ${toneClass(project.tone)} ${tilts[index % tilts.length]}`}
                  >
                    <span className="font-body block text-sm font-semibold">{project.number}</span>
                    {project.label}
                  </Link>
                </li>
              ))}
            </ul>

            <p className={`intro-fade mt-12 pl-5 ${appear[7]}`}>
              <Circled ring="text-blue">
                <a href={`mailto:${menu.email}`} className="font-hand text-blue text-xl font-bold">
                  {menu.email}
                </a>
              </Circled>
            </p>
          </nav>
        ) : null}

        <ul
          id={listId}
          role="listbox"
          aria-label={labels.title}
          hidden={!showList}
          className="flex-1 overflow-y-auto p-2 lg:flex-none"
        >
          {showList
            ? results.map((item) => {
                const selected = item.id === current?.id;
                return (
                  <li
                    key={item.id}
                    id={`${listId}-${item.id}`}
                    role="option"
                    aria-selected={selected}
                    onClick={() => go(item)}
                    onPointerMove={() => setActive(results.indexOf(item))}
                    className={`flex min-h-14 cursor-pointer items-baseline gap-3 rounded-lg px-3 py-2.5 ${selected ? "bg-sticky" : ""}`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="font-hand block text-xl leading-tight font-bold">{item.title}</span>
                      {item.hint ? <span className="text-mute block text-sm">{item.hint}</span> : null}
                    </span>
                    <span className="text-mute shrink-0 text-sm font-semibold">{labels.kinds[item.kind]}</span>
                  </li>
                );
              })
            : null}
        </ul>
        {!showMenu && results.length === 0 ? (
          <p role="status" className="font-hand flex-1 px-5 py-6 text-xl font-medium lg:flex-none">
            {labels.empty}
          </p>
        ) : null}
        <p className="text-mute hidden border-t-2 border-pen px-5 py-3 text-sm lg:block">{labels.hint}</p>
      </dialog>
    </>
  );
}
