/*
  Everything you read on the site lives in this file. Components never hold copy.
  Change the words and numbers here and the whole board follows.

  Elena Marsh and every number below are invented. Swap in your own.
*/

export type StickyTone = "yellow" | "pink" | "peach" | "sky" | "mint";

export type ProjectSlug = "orders" | "gateway" | "search";

export type Project = {
  slug: ProjectSlug;
  number: string;
  label: string;
  /** The big marker line on the home page scene and the project page. */
  headline: string;
  summary: string;
  /** One line for search results and the share card. */
  short: string;
  stats: readonly { value: string; label: string }[];
  story: readonly { heading: string; body: string }[];
  lesson: { text: string; tone: StickyTone };
};

const projects = {
  orders: {
    slug: "orders",
    number: "01",
    label: "orders",
    headline: "41,000,000 rows",
    summary:
      "moved to a new schema while the shop stayed open. Nobody outside the team noticed, which was the whole point.",
    short: "41 million rows moved to a new schema with no downtime.",
    stats: [
      { value: "41M", label: "rows moved" },
      { value: "9 min", label: "to cut over" },
      { value: "0 min", label: "of downtime" },
    ],
    story: [
      {
        heading: "What was wrong",
        body: "The orders table had grown for seven years. One wide table held prices, addresses and status history together, and every new feature made it slower to change. A maintenance window was out: the shop takes orders around the clock.",
      },
      {
        heading: "What I did",
        body: "I built the new schema next to the old one and made the app write to both. A backfill job copied the old rows in small batches at night, slow enough that nobody felt it. A second job compared every row on both sides and logged each difference until the log stayed empty for a week.",
      },
      {
        heading: "The cut-over",
        body: "Reads moved first, one service at a time, behind a flag I could flip back. The last flip took nine minutes. The old table stayed read-only for a month, in case I was wrong. I was not, but I slept better.",
      },
    ],
    lesson: { text: "Dual-write first. Never trust a big-bang migration.", tone: "yellow" },
  },
  gateway: {
    slug: "gateway",
    number: "02",
    label: "gateway",
    headline: "12,000 knocks a second.",
    summary:
      "A rate limiter on every public endpoint. Each caller gets a bucket of tokens, and an empty bucket means wait.",
    short: "A token-bucket rate limiter that adds 0.3 ms to a request.",
    stats: [
      { value: "12,000", label: "requests a second" },
      { value: "0.3 ms", label: "added per request" },
      { value: "40", label: "lines of Lua" },
    ],
    story: [
      {
        heading: "What was wrong",
        body: "One customer's retry loop could slow the API down for everyone else. The old limit was a fixed number per minute, so a burst at the start of each minute still got through.",
      },
      {
        heading: "What I did",
        body: "Each caller got a token bucket kept in Redis. A request takes one token. Tokens refill at a steady rate, and an empty bucket answers 429 with the number of seconds to wait. The check and the update run as one small Lua script, so two requests can never spend the same token.",
      },
      {
        heading: "What it costs",
        body: "The limiter sits in front of every public endpoint, so it had to be close to free. It adds 0.3 ms at the median. If Redis is unreachable it lets traffic through and pages me, because a limiter that takes the site down is worse than no limiter.",
      },
    ],
    lesson: { text: "Tell callers how long to wait. They will retry anyway.", tone: "peach" },
  },
  search: {
    slug: "search",
    number: "03",
    label: "search",
    headline: "Answers before you finish typing.",
    summary:
      "Product search went from 820 ms to 140 ms. No new search engine, only the database used properly.",
    short: "Product search from 820 ms down to 140 ms.",
    stats: [
      { value: "820 ms", label: "before" },
      { value: "140 ms", label: "after" },
      { value: "1", label: "new index" },
    ],
    story: [
      {
        heading: "What was wrong",
        body: "Search ran on the main database with a pattern match that read every product row. It was fine at ten thousand products and painful at two million. People typed, waited, and typed again, which doubled the load.",
      },
      {
        heading: "What I did",
        body: "Three plain changes. Search moved to a read replica so it stopped competing with checkout. A trigram index made partial words cheap to match. A short cache held the most common searches, because half of all searches are the same two hundred words.",
      },
      {
        heading: "How I know",
        body: "I measured the slowest five percent of searches, not the average, before and after each change. The index did most of the work. The cache made the common case feel instant.",
      },
    ],
    lesson: { text: "Read replica, a cache, and one trigram index.", tone: "yellow" },
  },
} as const satisfies Record<ProjectSlug, Project>;

/*
  Set NEXT_PUBLIC_SITE_URL if you have your own domain (see .env.example).
  On Vercel it is not needed: the project's production address is picked up by itself.
*/
function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export const site = {
  name: "Elena Marsh",
  role: "backend engineer",
  logo: "em.",
  email: "elena@example.com",
  description: "Elena Marsh explains her systems on a whiteboard that draws itself as you scroll.",
  /** Where the site lives. Only used for the share image, sitemap and canonical links. */
  url: siteUrl(),

  nav: [
    { label: "Work", href: "/#work" },
    { label: "The bad night", href: "/#night" },
    { label: "Contact", href: "/#contact" },
  ],

  links: [
    { label: "GitHub", href: "https://example.com" },
    { label: "CV, one page (PDF)", href: "https://example.com" },
  ],

  ui: {
    skip: "Skip to the board",
    home: "home",
    nav: "Main",
    project: "project",
    menu: "menu",
    search: "search",
    searchTitle: "Search the board",
    searchPlaceholder: "Try orders, queue or 429",
    searchEmpty: "Nothing on the board matches that.",
    searchHint: "Arrow keys to move, Enter to open, Esc to close.",
    close: "close",
    kinds: { section: "section", project: "project", writing: "writing" },
    backHome: "back to the board",
    nextProject: "next project",
    readStory: "read the full story",
    tray: {
      hint: "pick a marker, then hold and drag on the board.",
      eraser: "Eraser: wipe the board",
      ink: "Black marker",
      blue: "Blue marker",
      green: "Green marker",
      orange: "Orange marker",
    },
    notFoundTitle: "Wiped off the board.",
    notFoundBody: "That page is not here any more, or it never was.",
  },

  hero: {
    /** The handwritten line above the headline. The middle part gets the green zigzag. */
    intro: { before: "Hi, I'm Elena. I build", marked: "the backend", after: ", the part you never see." },
    lineOne: "Let me draw you",
    lineTwo: "how it works.",
    stickies: [
      { text: "Search got faster: 820 ms down to 140 ms.", tone: "yellow" },
      { text: "On call since 2019. Still sleeping fine.", tone: "pink" },
      { text: "41 million rows moved. Shop stayed open.", tone: "yellow" },
    ],
    /** Read out by screen readers in place of the drawing. */
    diagramAlt:
      "A drawing of the system. A request goes from you to the edge cache, then to the gateway. The gateway sends it to auth, orders or search. Auth uses the cache, orders uses the queue, and search uses Postgres.",
    nodes: {
      you: { label: "You", note: "right now" },
      edge: { label: "Edge", note: "cache hit 94%" },
      gateway: { label: "Gateway", note: "rate limiter" },
      auth: { label: "Auth", note: "sessions" },
      orders: { label: "Orders", note: "41M rows" },
      search: { label: "Search", note: "140 ms" },
      cache: { label: "Cache", note: "Redis" },
      queue: { label: "Queue", note: "exactly once" },
      postgres: { label: "Postgres", note: "3 nodes" },
    },
    loopNote: "the bouncer",
    traffic: {
      label: "add traffic",
      unit: "requests a second",
      /** Slider position from 0 to 100 on first load. 34 shows 4,100. */
      start: 34,
      /** Requests a second with the slider at 100. Matches the gateway project. */
      max: 12000,
      /** From this many requests a second the gateway starts turning callers away. */
      limit: 10000,
      limitNote: "429: come back later",
    },
    scrollCue: "keep scrolling, I'll keep drawing",
  },

  projects,
  projectOrder: ["orders", "gateway", "search"] as const satisfies readonly ProjectSlug[],

  orders: {
    oldLabel: "old schema",
    newLabel: "new schema",
    diagramAlt: "Rows flowing from the old schema into the new schema.",
    steps: ["write to both", "backfill 41M rows", "compare every row", "cut over: 9 minutes"],
    result: { label: "downtime:", value: "0 min" },
  },

  night: {
    label: "the night it broke",
    time: "03:14",
    graphLabel: "queue depth",
    graphAlt: "Queue depth over time. It stays flat, then spikes three times, then falls back to flat.",
    graphNote: "retry storm",
    lines: [
      { time: "03:14", text: "paged." },
      { time: "03:21", text: "found it: retries were retrying retries." },
      { time: "03:40", text: "fixed. Postmortem written by breakfast." },
    ],
    body: "Everyone on call has one of these nights. This one made the queue what it is now. It has not dropped a message since.",
  },

  gateway: {
    inLabel: "requests",
    outLabel: "let through",
    rejectLabel: "429: come back later",
    diagramAlt:
      "Requests arrive at a bucket of tokens. Requests with a token are let through. The rest get a 429 and are told to come back later.",
    result: { before: "only", value: "0.3 ms", after: "added" },
  },

  search: {
    before: { label: "before", value: "820 ms", ms: 820 },
    after: { label: "after", value: "140 ms", ms: 140 },
    raceAlt: "Two lines drawn to scale. The line for before is almost six times longer than the line for after.",
    stickies: [
      { text: "Read replica, a cache, and one trigram index.", tone: "yellow" },
      { text: "The lines are drawn to scale. Watch the two dots race.", tone: "peach" },
    ],
  },

  toolbox: {
    label: "toolbox",
    headline: "What's stuck on my board.",
    hint: "magnets. drag them around, they stay where you leave them.",
    /** Read by screen readers and shown on keyboard focus. */
    help: "Drag a magnet, or pick one up with a tap and tap the board to put it down. With a keyboard, focus a magnet and use the arrow keys.",
    tidy: "tidy the board",
    moved: "moved",
    magnets: [
      { name: "Go", tone: "sky" },
      { name: "Postgres", tone: "yellow" },
      { name: "Redis", tone: "pink" },
      { name: "Kafka", tone: "mint" },
      { name: "Kubernetes", tone: "peach" },
      { name: "Terraform", tone: "sky" },
      { name: "Grafana", tone: "yellow" },
      { name: "Python", tone: "mint" },
    ],
  },

  process: {
    label: "how I work",
    headline: "Same four steps, every time.",
    steps: ["understand the failure", "make it boring", "measure it", "write it down"],
    again: "then again.",
  },

  kindWords: {
    label: "kind words",
    headline: "Left on the board by others.",
    /* Placeholders on purpose. Put real names here, with permission, before you publish. */
    quotes: [
      {
        text: "Elena is who you want on call at three in the morning.",
        by: "[NAME], CTO, [COMPANY]",
        tone: "yellow",
      },
      {
        text: "She moved our whole orders table and we found out from the changelog.",
        by: "[NAME], Head of Product, [COMPANY]",
        tone: "pink",
      },
      {
        text: "Her postmortems are the only ones people read to the end.",
        by: "[NAME], Staff Engineer, [COMPANY]",
        tone: "peach",
      },
    ],
  },

  writing: {
    label: "writing and talks",
    headline: "Things I wrote down.",
    items: [
      { title: "Retries that retry retries", meta: "post, 2026", href: "/#night" },
      {
        title: "Moving 41 million rows without a maintenance window",
        meta: "talk, 2026",
        href: "/work/orders",
      },
      { title: "A rate limiter in 40 lines of Lua", meta: "post, 2024", href: "/work/gateway" },
    ],
    sticky: {
      text: "Each project also gets its own page: the full story, the diagram, the numbers.",
      tone: "sky",
    },
  },

  contact: {
    lineOne: "Say hi before",
    lineTwo: "the next incident.",
    /** {peak} is replaced by the highest number the visitor reached on the traffic slider. */
    peak: "Peak traffic you sent me today: {peak} a second. Nice.",
    peakNone: "You never touched the traffic slider. Scroll back up and send me some.",
    footnote: "Drawn in the browser. No whiteboards were harmed.",
  },

  // Removing this credit needs the paid licence. See LICENSE.md.
  credit: { label: "Design and code by Seyi Ajewole", href: "https://seyidev.com" },
} as const;

export type Site = typeof site;

/** "project 01 / orders" */
export function projectLabel(project: Project): string {
  return `${site.ui.project} ${project.number} / ${project.label}`;
}

export function getProject(slug: string): Project | undefined {
  return site.projectOrder.includes(slug as ProjectSlug) ? site.projects[slug as ProjectSlug] : undefined;
}
