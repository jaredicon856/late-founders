"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { LOGO_TYPES, MAX_LOGO, cleanPartner, svgHasText } from "@/lib/partners";
import { shrinkLogo } from "@/lib/partnerLogo";

export type PartnerState = { ok?: string; error?: string; savedAt?: number };

// Adds a partner, or updates one when the form carries its id.
export async function savePartner(_: PartnerState, form: FormData): Promise<PartnerState> {
  await requireAdmin();
  const { data, error } = cleanPartner(Object.fromEntries(form.entries()));
  if (!data) return { error };
  const id = typeof form.get("id") === "string" ? String(form.get("id")) : "";

  let logo: { logo: Uint8Array<ArrayBuffer> | null; logoType: string } | undefined;
  const file = form.get("logo");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_LOGO) return { error: "That logo is over 2 MB. Use a smaller image." };
    if (!LOGO_TYPES.includes(file.type)) return { error: "The logo must be a PNG, JPG, WebP, GIF or SVG." };
    const raw = new Uint8Array(await file.arrayBuffer());
    if (file.type === "image/svg+xml" && svgHasText(new TextDecoder().decode(raw))) {
      return { error: "That SVG has lettering the site can't draw, so the logo would show up blank. Upload it as a PNG or JPG instead." };
    }
    const small = await shrinkLogo(raw);
    if (!small) return { error: "That logo couldn't be read. Try a PNG or JPG." };
    logo = { logo: Uint8Array.from(small.bytes), logoType: small.mimeType };
  } else if (form.get("removeLogo") === "on") {
    logo = { logo: null, logoType: "" };
  }

  if (id) {
    const found = await db.marketplacePartner.findUnique({ where: { id }, select: { id: true } });
    if (!found) return { error: "That partner was deleted." };
    await db.marketplacePartner.update({ where: { id }, data: { ...data, ...logo } });
  } else {
    await db.marketplacePartner.create({ data: { ...data, ...logo } });
  }
  revalidatePath("/marketplace");
  revalidatePath("/admin/marketplace");
  return { ok: id ? `Saved. “${data.title}” is updated on the Marketplace.` : `Added. “${data.title}” is on the Marketplace now.`, savedAt: Date.now() };
}

export async function togglePartner(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const p = await db.marketplacePartner.findUnique({ where: { id }, select: { published: true } });
  if (p) await db.marketplacePartner.update({ where: { id }, data: { published: !p.published } });
  revalidatePath("/marketplace");
  revalidatePath("/admin/marketplace");
}

export async function deletePartner(form: FormData) {
  await requireAdmin();
  await db.marketplacePartner.deleteMany({ where: { id: String(form.get("id") ?? "") } });
  revalidatePath("/marketplace");
  revalidatePath("/admin/marketplace");
}
