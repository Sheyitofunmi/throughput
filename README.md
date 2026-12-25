# Throughput

A portfolio for a backend engineer, drawn on a whiteboard. The board draws itself as you scroll,
one blue dot (your request) travels through every scene, and your cursor is a marker you can
draw with.

Live demo: https://throughput-phi.vercel.app

Free for personal use while the footer credit stays. See [the licence](#licence).

![The hero: a hand-drawn system diagram with sticky notes](docs/preview-hero.jpg)

| | |
| --- | --- |
| ![Project scene: 41,000,000 rows](docs/preview-orders.jpg) | ![The bad night, drawn in chalk](docs/preview-night.jpg) |
| ![Toolbox magnets on a green chalkboard](docs/preview-toolbox.jpg) | ![Kind words pinned to a cork board](docs/preview-kind-words.jpg) |
| ![A project page](docs/preview-project.jpg) | <img src="docs/preview-mobile-hero.jpg" alt="The hero on a phone" width="170"> <img src="docs/preview-mobile-menu.jpg" alt="The full-screen menu on a phone" width="170"> <img src="docs/preview-mobile-night.jpg" alt="The bad night on a phone" width="170"> |

## What you get

- Ten scenes on one page: hero, three projects, the bad night, toolbox, how I work, kind words,
  writing and contact.
- A page for each project: the story, the diagram and the numbers.
- With a mouse, your cursor is a marker. It leaves ink that fades. Hold and drag on an empty
  part of the board to really draw, pick another colour from the tray, wipe it with the eraser.
- Hand-drawn hover and focus: zigzags under links, a marker loop around keyboard focus, sticky
  notes that peel a corner, boxes that fill with hatching, a highlighter swipe on buttons.
- A traffic slider in the hero. The contact scene remembers the highest number you reached.
- Toolbox magnets you can drag. They stay where you leave them.
- Search with Ctrl K or Cmd K. On a phone the same dialog opens as a full-screen menu.
- Composed layouts at 360, 768, 1024 and 1440.
- Works with a keyboard and a screen reader and with reduced motion. With JavaScript off the
  whole board is still there to read.
- No accounts, no keys, no database.

## Run it

You need Node 20.9 or newer and pnpm.

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. That is all. There are no environment variables to set.

`NEXT_PUBLIC_SITE_URL` is optional. On Vercel the site finds its own address. Set the variable
only when you add your own domain, so the share image and links point at it.

Other commands:

```bash
pnpm check   # lint and typecheck
pnpm build   # production build
pnpm start   # serve the production build
```

## Make it yours

**Words and numbers.** Everything you read on the site is in [`content/site.ts`](content/site.ts):
name, projects, stories, sticky notes, magnets, quotes, links. Components hold no copy. The
quotes in "kind words" are placeholders on purpose. Put real ones in, with permission.

**Colours, type sizes, shadows.** All of them are tokens at the top of
[`app/globals.css`](app/globals.css). Change `--color-blue` and every blue marker stroke changes.

**Fonts.** Loaded in [`app/layout.tsx`](app/layout.tsx) from `app/fonts`. Swap the files and the
two `localFont` calls.

**Logo and favicon.** The logo in the header is live text: change `logo` in the content file.
The favicon and the files in `public/` are outlines. Rebuild them with
`python3 scripts/make-logo.py` (it needs `pip install fonttools brotli`).

**Scenes.** [`app/page.tsx`](app/page.tsx) lists the scenes from top to bottom. Remove a line to
remove a scene, or move a line to reorder.

**The drawing in the hero.** Box labels are in the content file under `hero.nodes`. Where each box
sits is at the top of [`components/scenes/hero.tsx`](components/scenes/hero.tsx).

## Structure

```
app/
  globals.css          every design token, and the hero's load animation
  layout.tsx           fonts, metadata, skip link
  page.tsx             the board: ten scenes in order
  work/[slug]/page.tsx one page per project
  fonts/               the font files and their licences
components/
  sketch.tsx           the hand-drawn pieces: sticky, box, circle, tick, headline
  scene.tsx            the wrapper every scene uses
  board-motion.tsx     scroll drawing and the travelling dot
  marker-ink.tsx       the marker cursor's ink layer
  marker-tray.tsx      the markers and eraser in the footer
  focus-loop.tsx       the marker loop around keyboard focus
  scenes/              hero, work (three projects), night, more, contact
  diagrams/            orders, token bucket, search race
  traffic.tsx          the slider and the remembered peak
  magnets.tsx          the draggable toolbox
  command-menu.tsx     Ctrl/Cmd K search and the phone menu
content/site.ts        all the words and numbers
lib/                   search list, traffic maths, which marker is in your hand
public/cursors/        the marker cursor, one file per colour
```

## How the signature works

There are three parts, and each one is small.

**1. The hero draws itself with CSS.** The classes `intro-draw`, `intro-write`, `intro-grow`,
`intro-drop` and `intro-fade` in `globals.css` each describe only the hidden start of a piece. An
`animation-delay` on each piece sets the order. Because it is plain CSS, the hero never waits
for JavaScript.

**2. Every other scene follows your scroll.** A piece says what it does with three props:

```tsx
<Sticky tone="yellow" fx="stick" at={0.66}>Dual-write first.</Sticky>
<path className="stroke" pathLength={1} {...fxProps({ fx: "draw", at: 0.3, dur: 0.2 })} />
```

`fx` is the move (`draw`, `write`, `fade`, `stick`, `grow`, `wipe`). `at` is when it starts and
`dur` how long it takes, both as a share of the scene's scroll from 0 to 1.
[`board-motion.tsx`](components/board-motion.tsx) builds one GSAP timeline for each `data-scene`
and ties it to the scroll position with ScrollTrigger `scrub`. Scroll back up and the drawing
un-draws.

Lines are drawn with the stroke trick: each path has `pathLength="1"`, so one dash rule (the
`.stroke` class) fits every path, and the timeline moves `stroke-dashoffset` down to 0.

**3. One dot travels through everything.** Any element with `data-stop` is a place the dot
visits, in page order. `board-motion.tsx` measures them, gives each one a scroll position, and
moves the dot between the two nearest stops as you scroll. Add `data-stop=""` to an element and
the dot will pass through it.

The motion code loads after the page is usable and sets the scenes up one at a time in idle
moments.

### The marker, hover and focus

- **Marker.** [`marker-ink.tsx`](components/marker-ink.tsx) is one canvas the size of the window
  that never takes a click. It only runs with a mouse or pen. The cursor images are in
  `public/cursors` and are set in `globals.css`, with the normal cursor as the fallback. Text keeps
  its own cursor, so it can still be selected and copied.
- **Zigzag.** Put `<Zig />` inside a link that has `relative`. `draw="hover"` scribbles in on hover
  and focus, `draw="always"` is always there, `draw="load"` draws once for words that are not links.
- **Focus loop.** [`focus-loop.tsx`](components/focus-loop.tsx) draws one loop around whatever has
  keyboard focus. The plain focus ring is still in `globals.css` for dialogs and for when
  JavaScript is off.
- **Sticky notes, boxes, buttons.** The classes `sticky-note`, `hatch` and `swipe` in `globals.css`.

### Reduced motion and no JavaScript

With `prefers-reduced-motion: reduce`, nothing draws, boils or flows, and the dot is hidden. The
finished board is simply there. The same is true with JavaScript off, because the HTML is the
finished drawing and the motion only hides and reveals it.

Pieces fade with opacity, never `visibility`, so a screen reader can read a scene before it has
been scrolled into view. Tabbing into a scene finishes its drawing at once.

## Checks

Measured on the production build with Lighthouse 12, mobile settings, on a local server:

| Page | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Home | 91 to 94 over three runs | 100 | 100 | 100 |
| Project pages | 95 | 100 | 100 | 100 |

On the deployed demo, PageSpeed Insights gave 100 in all four on mobile (one run, before the
marker and hover work was added). Run it again after you deploy your own.

## Licence

Free for personal websites while the footer credit "Design and code by Seyi Ajewole" stays.
A one-time paid licence ($9 per website) lets you remove the credit or use the code for a
client or a business. Reselling it as a template is never allowed.

The full terms are in [LICENSE.md](LICENSE.md). Fonts and packages are listed in
[CREDITS.md](CREDITS.md). GSAP has its own licence, which this one does not cover.

Paid licence: the link will be added here at launch.

Elena Marsh is not a real person. Every project, number and quote is a placeholder.
