// Loads Marketplace partners as cards (never the logo bytes). Members get only
// live partners and never the raw link: their button goes through
// /api/marketplace/partner/[id], which counts the click.

import { db } from "./db";
import type { PartnerCard } from "./partners";

export async function partnerCards(opts: { admin: boolean }): Promise<PartnerCard[]> {
  const rows = await db.marketplacePartner.findMany({
    where: opts.admin ? {} : { published: true },
    orderBy: { createdAt: "asc" },
    select: { id: true, title: true, category: true, blurb: true, badge: true, price: true, priceNote: true, included: true, ctaLabel: true, link: true, code: true, logoType: true, published: true, clicks: true, updatedAt: true },
  });
  return rows.map(({ included, logoType, updatedAt, ...p }) => ({
    ...p,
    link: opts.admin ? p.link : "",
    included: included.split("\n").filter(Boolean),
    hasLogo: !!logoType,
    logoVersion: updatedAt.getTime(),
  }));
}
