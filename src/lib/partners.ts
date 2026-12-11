// Marketplace partners the team adds from Admin > Marketplace. Validation is
// kept pure (cleanPartner) so it can be tested without a database.

import { SHELVES } from "@/content/marketplace";

export type PartnerInput = {
  title: string;
  category: string;
  blurb: string;
  badge: string;
  price: string;
  priceNote: string;
  included: string;
  ctaLabel: string;
  link: string;
  code: string;
};

// What the Marketplace page shows for a partner (no logo bytes).
export type PartnerCard = Omit<PartnerInput, "included"> & {
  id: string;
  included: string[];
  hasLogo: boolean;
  logoVersion: number;
  published: boolean;
  clicks: number;
};

export const MAX_LOGO = 2 * 1024 * 1024;

// The server has no fonts, so letters inside an SVG come out blank once it
// is turned into a PNG. Such logos are refused with a request for a PNG.
export const svgHasText = (svg: string) => /<(text|tspan|textPath)[\s>/]/i.test(svg);
export const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml", "image/gif"];

const LIMITS: Record<keyof PartnerInput, number> = {
  title: 80, category: 20, blurb: 600, badge: 60, price: 30, priceNote: 40, included: 1500, ctaLabel: 30, link: 1000, code: 40,
};

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export function cleanPartner(raw: Record<string, unknown>): { data?: PartnerInput; error?: string } {
  const d = Object.fromEntries(Object.keys(LIMITS).map((k) => [k, str(raw[k])])) as PartnerInput;
  if (!d.title) return { error: "Give the partner a name." };
  if (!d.blurb) return { error: "Add a short description." };
  if (!SHELVES.some((s) => s.key === d.category)) return { error: "Pick a shelf." };
  if (!/^https:\/\/[^\s]+\.[^\s]+/.test(d.link)) return { error: "The link must start with https:// (the affiliate link or a Stripe link)." };
  try { new URL(d.link); } catch { return { error: "That link doesn't look right. Copy it again from the partner or Stripe." }; }
  for (const [k, max] of Object.entries(LIMITS)) {
    if (d[k as keyof PartnerInput].length > max) return { error: `${LABEL[k as keyof PartnerInput]} is too long (${max} characters at most).` };
  }
  d.ctaLabel ||= "Learn more";
  d.included = d.included.split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean).join("\n");
  return { data: d };
}

const LABEL: Record<keyof PartnerInput, string> = {
  title: "The name", category: "The shelf", blurb: "The description", badge: "The badge", price: "The price",
  priceNote: "The price note", included: "What's included", ctaLabel: "The button text", link: "The link", code: "The discount code",
};

// Up to two letters for the default logo: "Acme Speakers" → "AS".
export function initials(title: string): string {
  const words = title.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? "?").slice(0, 2)).toUpperCase();
}
