"use client";

import { useMemo, useState } from "react";
import PartnerItem from "@/components/PartnerItem";
import { SHELVES, matches, type ShelfKey } from "@/content/marketplace";
import type { PartnerCard } from "@/lib/partners";

// Search box and shelf pills over the Marketplace. Everything is on the page
// already; this only hides what doesn't match.
export default function MarketplaceBrowser({ partners, isAdmin }: { partners: PartnerCard[]; isAdmin: boolean }) {
  const [query, setQuery] = useState("");
  const [shelf, setShelf] = useState<"all" | ShelfKey>("all");

  const found = useMemo(() => partners.filter((p) => matches(partnerText(p), query)), [partners, query]);
  const count = (key: ShelfKey) => found.filter((p) => p.category === key).length;
  const shelves = SHELVES.filter((s) => (shelf === "all" || shelf === s.key) && count(s.key) > 0);

  if (partners.length === 0) {
    return (
      <div className="card">
        <p className="muted" style={{ margin: 0 }}>
          Member offers and partner tools are on the way. The team is adding them now.
          {isAdmin && <> Add the first one from <a className="link" href="/admin/marketplace">Admin › Marketplace</a>.</>}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="mk-bar">
        <div className="mk-shelves" role="tablist" aria-label="Filter by type">
          <button type="button" role="tab" aria-selected={shelf === "all"} className={`pill${shelf === "all" ? " active" : ""}`} onClick={() => setShelf("all")}>
            All
          </button>
          {SHELVES.filter((s) => partners.some((p) => p.category === s.key)).map((s) => (
            <button key={s.key} type="button" role="tab" aria-selected={shelf === s.key} className={`pill${shelf === s.key ? " active" : ""}`} onClick={() => setShelf(s.key)}>
              {s.label} <span className="mk-count">{count(s.key)}</span>
            </button>
          ))}
        </div>
        <label className="mk-search">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input type="search" placeholder="Search the Marketplace" aria-label="Search the Marketplace" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      {shelves.length === 0 && (
        <div className="card">
          <p style={{ margin: 0 }}>
            Nothing matches &ldquo;{query}&rdquo;{shelf !== "all" && " on this shelf"}.{" "}
            <button type="button" className="btn-ghost" onClick={() => { setQuery(""); setShelf("all"); }}>Show everything</button>
          </p>
        </div>
      )}

      {shelves.map((s) => (
        <section key={s.key} className="mk-shelf">
          <div className="mk-shelf-head">
            <h2>{s.label}</h2>
            <span className="muted small">{s.blurb}</span>
          </div>
          <div className="mk-grid">
            {found.filter((p) => p.category === s.key).map((p) => <PartnerItem key={p.id} p={p} isAdmin={isAdmin} />)}
          </div>
        </section>
      ))}
    </>
  );
}

function partnerText(p: PartnerCard) {
  const shelf = SHELVES.find((s) => s.key === p.category)?.label ?? "";
  return [p.title, p.blurb, p.badge, p.price, p.priceNote, p.code, shelf, ...p.included].filter(Boolean).join(" ").toLowerCase();
}
