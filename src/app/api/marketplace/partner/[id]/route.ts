import { NextResponse } from "next/server";
import { isPaymentLink } from "@/content/marketplace";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";

// A partner's button: counts the click, then opens the partner's link. A
// Stripe link gets the member's email filled in and their Portal id attached,
// like the built-in products, so the team can match the sale.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(new URL("/login?next=%2Fmarketplace", req.url));
  const { id } = await params;
  const p = await db.marketplacePartner.findUnique({ where: { id }, select: { link: true, published: true } });
  if (!p || (!p.published && !user.isAdmin) || !p.link.startsWith("https://")) return NextResponse.redirect(new URL("/marketplace", req.url));
  if (!user.isAdmin) await db.marketplacePartner.update({ where: { id }, data: { clicks: { increment: 1 } } });
  const url = new URL(p.link);
  if (isPaymentLink(p.link)) {
    url.searchParams.set("prefilled_email", user.email);
    url.searchParams.set("client_reference_id", user.id);
  }
  return NextResponse.redirect(url, { headers: { "cache-control": "no-store" } });
}
