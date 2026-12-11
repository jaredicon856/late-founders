"use client";

import { useActionState, useEffect, useState } from "react";
import { SHELVES } from "@/content/marketplace";
import type { PartnerCard } from "@/lib/partners";
import PartnerItem from "@/components/PartnerItem";
import { deletePartner, savePartner, togglePartner, type PartnerState } from "./actions";

type Fields = { title: string; category: string; blurb: string; badge: string; price: string; priceNote: string; included: string; ctaLabel: string; link: string; code: string };
const EMPTY: Fields = { title: "", category: "tools", blurb: "", badge: "", price: "", priceNote: "", included: "", ctaLabel: "Learn more", link: "", code: "" };

// Admin > Marketplace: add a partner, or edit, hide and delete the ones
// already there. The card on the right is exactly what members see.
export default function PartnerAdmin({ partners }: { partners: PartnerCard[] }) {
  const [state, action, pending] = useActionState<PartnerState, FormData>(savePartner, {});
  const [editing, setEditing] = useState<PartnerCard | null>(null);
  const [f, setF] = useState<Fields>(EMPTY);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [formKey, setFormKey] = useState(0);

  // "Edit" links on the cards point here as #edit-<id>.
  useEffect(() => {
    const open = () => {
      const id = location.hash.startsWith("#edit-") ? location.hash.slice(6) : "";
      const p = partners.find((x) => x.id === id);
      if (p) startEdit(p);
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [partners]);

  // After a save the form starts fresh.
  useEffect(() => {
    if (!state.savedAt) return;
    reset();
  }, [state.savedAt]);

  function reset() {
    setEditing(null);
    setF(EMPTY);
    setLogoUrl(null);
    setRemoveLogo(false);
    setFormKey((k) => k + 1);
    if (location.hash.startsWith("#edit-")) history.replaceState(null, "", location.pathname);
  }

  function startEdit(p: PartnerCard) {
    setEditing(p);
    setF({ title: p.title, category: p.category, blurb: p.blurb, badge: p.badge, price: p.price, priceNote: p.priceNote, included: p.included.join("\n"), ctaLabel: p.ctaLabel, link: p.link, code: p.code });
    setLogoUrl(null);
    setRemoveLogo(false);
    setFormKey((k) => k + 1);
    document.getElementById("partner-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const preview: PartnerCard = {
    ...f,
    id: editing?.id ?? "new",
    title: f.title || "Partner name",
    blurb: f.blurb || "What the partner does, in a sentence or two.",
    included: f.included.split("\n").map((l) => l.trim()).filter(Boolean),
    hasLogo: !removeLogo && !!editing?.hasLogo,
    logoVersion: editing?.logoVersion ?? 0,
    published: editing?.published ?? true,
    clicks: 0,
  };
  const stripe = /^https:\/\/(buy|checkout)\.stripe\.com\//.test(f.link);

  return (
    <section className="partner-admin" id="partner-form">
      <h2 style={{ marginTop: 0 }}>{editing ? `Edit ${editing.title}` : "Add a partner"}</h2>
      <p className="muted small">It goes on the shelf you pick as soon as you save. The card on the right is exactly what members will see.</p>

      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <form key={formKey} action={action} className="card" style={{ margin: 0 }}>
          {editing && <input type="hidden" name="id" value={editing.id} />}
          <div className="grid grid-2">
            <div className="field"><label htmlFor="p-title">Name</label><input className="input" id="p-title" name="title" required maxLength={80} value={f.title} onChange={set("title")} placeholder="Notion" /></div>
            <div className="field">
              <label htmlFor="p-cat">Shelf</label>
              <select className="select" id="p-cat" name="category" value={f.category} onChange={set("category")}>
                {SHELVES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </div>
          </div>
          <div className="field"><label htmlFor="p-blurb">Description</label><textarea className="textarea" id="p-blurb" name="blurb" required maxLength={600} value={f.blurb} onChange={set("blurb")} placeholder="The workspace we use for notes, plans and SOPs." /></div>
          <div className="field"><label htmlFor="p-badge">Badge (optional)</label><input className="input" id="p-badge" name="badge" maxLength={60} value={f.badge} onChange={set("badge")} placeholder="Members get 20% off" /></div>
          <div className="grid grid-2">
            <div className="field"><label htmlFor="p-price">Price (optional)</label><input className="input" id="p-price" name="price" maxLength={30} value={f.price} onChange={set("price")} placeholder="$59" /></div>
            <div className="field"><label htmlFor="p-note">Under the price (optional)</label><input className="input" id="p-note" name="priceNote" maxLength={40} value={f.priceNote} onChange={set("priceNote")} placeholder="per month" /></div>
          </div>
          <div className="field"><label htmlFor="p-inc">What&apos;s included (optional, one per line)</label><textarea className="textarea" id="p-inc" name="included" maxLength={1500} value={f.included} onChange={set("included")} placeholder={"Six months of the Plus plan free\nTemplates for SOPs and planning"} /></div>
          <div className="grid grid-2">
            <div className="field"><label htmlFor="p-cta">Button text</label><input className="input" id="p-cta" name="ctaLabel" maxLength={30} value={f.ctaLabel} onChange={set("ctaLabel")} placeholder="Learn more" /></div>
            <div className="field">
              <label htmlFor="p-link">Button link</label>
              <input className="input" id="p-link" name="link" type="url" required value={f.link} onChange={set("link")} placeholder="https://… affiliate link or Stripe link" />
            </div>
          </div>
          <p className="small muted" style={{ margin: "-10px 0 18px" }}>
            {stripe
              ? "Stripe link: the member's email is filled in at checkout, and the sale carries their account id."
              : "Paste the partner's affiliate link, or a Stripe Payment Link for something you sell yourself."}
          </p>
          <div className="field"><label htmlFor="p-code">Discount code (optional)</label><input className="input" id="p-code" name="code" maxLength={40} value={f.code} onChange={set("code")} placeholder="LATEFOUNDERS" /><span className="hint">Members see it on the card with a Copy button.</span></div>
          <div className="field">
            <label htmlFor="p-logo">Logo (optional)</label>
            <input
              className="input" id="p-logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
              onChange={(e) => { const file = e.target.files?.[0]; setLogoUrl(file ? URL.createObjectURL(file) : null); if (file) setRemoveLogo(false); }}
            />
            <span className="hint">Square works best. Without one, the card shows the partner&apos;s initials.</span>
          </div>
          {editing?.hasLogo && !logoUrl && (
            <label className="check-line" style={{ marginBottom: 12 }}>
              <input type="checkbox" name="removeLogo" checked={removeLogo} onChange={(e) => setRemoveLogo(e.target.checked)} />
              <span>Remove the current logo</span>
            </label>
          )}
          {state.error && <p className="err">{state.error}</p>}
          {state.ok && <p className="ok">{state.ok}</p>}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="btn-primary" disabled={pending}>{pending ? "Saving…" : editing ? "Save changes" : "Add to the Marketplace"}</button>
            {editing && <button type="button" className="btn-ghost" onClick={reset}>Cancel</button>}
          </div>
        </form>

        <div>
          <div className="small" style={{ fontWeight: 700, marginBottom: 6 }}>What members see on the {SHELVES.find((s) => s.key === f.category)?.label} shelf</div>
          <PartnerItem p={preview} isAdmin={false} logoSrc={logoUrl ?? undefined} preview />
        </div>
      </div>

      {partners.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <h3 style={{ marginTop: 0 }}>Partners you&apos;ve added</h3>
          {partners.map((p) => (
            <div key={p.id} className="partner-row">
              <span style={{ flex: 1, minWidth: 200 }}>
                <strong>{p.title}</strong>{" "}
                <span className="small muted">
                  · {SHELVES.find((s) => s.key === p.category)?.label} · {p.published ? "live" : "hidden"} · {p.clicks} {p.clicks === 1 ? "click" : "clicks"}
                </span>
              </span>
              <button type="button" className="btn-ghost small" onClick={() => startEdit(p)}>Edit</button>
              <form action={togglePartner}><input type="hidden" name="id" value={p.id} /><button className="btn-ghost small">{p.published ? "Hide" : "Show"}</button></form>
              <form action={deletePartner} onSubmit={(e) => { if (!confirm(`Delete ${p.title} from the Marketplace?`)) e.preventDefault(); }}>
                <input type="hidden" name="id" value={p.id} />
                <button className="btn-ghost small btn-danger">Delete</button>
              </form>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
