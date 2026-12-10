import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// A partner's logo (stored as a small PNG). The URL carries ?v=<updated time>,
// so a new logo shows at once and an old one can be cached for a day.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await db.marketplacePartner.findUnique({ where: { id }, select: { logo: true, logoType: true } });
  if (!p?.logo) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return new NextResponse(new Uint8Array(p.logo), {
    headers: { "content-type": p.logoType || "image/png", "cache-control": "public, max-age=86400", "x-content-type-options": "nosniff" },
  });
}
