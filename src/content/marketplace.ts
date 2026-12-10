// Marketplace shelves. Everything on them is a partner the team adds from
// Admin > Marketplace (see the MarketplacePartner model): partner apps with a
// referral link, member discounts, and Late Founders' own offers sold on a
// Stripe Payment Link.

export const SHELVES = [
  { key: "tools", label: "Tools & apps", blurb: "Software we use and recommend, often with a member discount." },
  { key: "services", label: "Services", blurb: "People and companies we trust to help you build." },
  { key: "late-founders", label: "From Late Founders", blurb: "Extra programs and support from the Late Founders team." },
] as const;

export type ShelfKey = (typeof SHELVES)[number]["key"];

// Every word of the query must appear somewhere in the text.
export const matches = (text: string, query: string) =>
  query.toLowerCase().split(/\s+/).filter(Boolean).every((w) => text.includes(w));

// Stripe Payment Links get the member's email and Portal id attached.
export const isPaymentLink = (url: string) => /^https:\/\/(buy\.stripe\.com|checkout\.stripe\.com)\//.test(url);
