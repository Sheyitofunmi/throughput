// Everything a buyer needs to change lives in this file. Components never hold copy.
export const site = {
  name: "Elena Marsh",
  role: "backend engineer",
  logo: "em.",
  email: "elena@example.com",
  links: [
    { label: "GitHub", href: "https://example.com" },
    { label: "CV, one page (PDF)", href: "https://example.com" },
  ],
  hero: {
    lineOne: "Let me draw you",
    lineTwo: "how it works.",
    requestsPerSecond: 4100,
  },
  // Removing this credit needs the paid licence. See LICENSE.md.
  credit: { label: "Design and code by Seyi Ajewole", href: "https://seyidev.com" },
} as const;

export type Site = typeof site;
