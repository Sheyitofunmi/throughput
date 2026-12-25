"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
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

const subscribeNever = () => () => {};
const shortcutOnThisDevice = () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K");
const shortcutOnServer = () => "Ctrl K";

/*
  The one small real feature: Ctrl/Cmd K opens a search over the sections, projects and writing.
  On small screens the same dialog is the menu. It is a native <dialog>, so focus is trapped,
  Esc closes it and focus returns to the button that opened it, all without extra code.
*/
export function CommandMenu({ items, labels }: { items: readonly SearchItem[]; labels: Labels }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const listId = useId();
  const shortcut = useSyncExternalStore(subscribeNever, shortcutOnThisDevice, shortcutOnServer);
  const results = useMemo(() => filterItems(items, query), [items, query]);
  const current = results[Math.min(active, results.length - 1)];

  const open = () => {
    setQuery("");
    setActive(0);
    dialog.current?.showModal();
    input.current?.focus();
  };

  const go = (item: SearchItem) => {
    dialog.current?.close();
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
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onInputKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (results.length === 0) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next = (Math.min(active, results.length - 1) + step + results.length) % results.length;
      setActive(next);
      document.getElementById(`${listId}-${results[next].id}`)?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" && current) {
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
        className="font-hand hover:text-blue hidden min-h-11 cursor-pointer items-center gap-3 font-bold lg:flex"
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
        className="bg-board text-ink shadow-lifted backdrop:bg-ink/50 mx-auto mt-[8vh] mb-auto max-h-[84vh] w-[min(92vw,38rem)] -rotate-[0.6deg] flex-col overflow-hidden rounded-2xl border-[3px] border-ink p-0 open:flex"
      >
        <div className="flex items-center gap-3 border-b-[3px] border-ink px-5 py-4">
          <input
            ref={input}
            type="text"
            inputMode="search"
            enterKeyHint="go"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={results.length > 0 ? listId : undefined}
            aria-activedescendant={current ? `${listId}-${current.id}` : undefined}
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
            className="font-hand placeholder:text-mute min-h-11 w-full bg-transparent text-xl font-bold"
          />
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="font-hand hover:text-blue min-h-11 cursor-pointer px-2 font-bold"
          >
            {labels.close}
          </button>
        </div>

        <ul
          id={listId}
          role="listbox"
          aria-label={labels.title}
          hidden={results.length === 0}
          className="overflow-y-auto p-2"
        >
          {results.map((item) => {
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
          })}
        </ul>
        {results.length === 0 ? (
          <p role="status" className="font-hand px-5 pb-6 text-xl font-medium">
            {labels.empty}
          </p>
        ) : null}
        <p className="text-mute border-t-2 border-pen px-5 py-3 text-sm">{labels.hint}</p>
      </dialog>
    </>
  );
}
