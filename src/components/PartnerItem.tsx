"use client";

import { useState } from "react";
import { initials, type PartnerCard } from "@/lib/partners";

// One partner card on the Marketplace: logo (or initials), name, badge,
// description, what's included, price and the partner's button. The admin
// form shows the same card as a live preview.
export default function PartnerItem({ p, isAdmin, logoSrc, preview }: { p: PartnerCard; isAdmin: boolean; logoSrc?: string; preview?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(p.code); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };
  return (
    <article className="card mk-item" id={`partner-${p.id}`} style={p.published ? undefined : { opacity: 0.6 }}>
      <div className="mk-item-head">
        {logoSrc || p.hasLogo
          ? <img className="mk-icon mk-partner-logo" src={logoSrc ?? `/api/marketplace/logo/${p.id}?v=${p.logoVersion}`} alt="" width={320} height={320} />
          : <div className="mk-icon mk-initials" aria-hidden="true">{initials(p.title)}</div>}
        <div>
          <h3>{p.title}</h3>
          <div className="mk-badges">
            {p.badge && <span className="badge on">{p.badge}</span>}
            {!p.published && <span className="badge off">Hidden from members</span>}
          </div>
        </div>
      </div>
      <p className="mk-copy">{p.blurb}</p>
      {p.included.length > 0 && (
        <details className="mk-included">
          <summary>What&apos;s included</summary>
          <ul>{p.included.map((x) => <li key={x}>{x}</li>)}</ul>
        </details>
      )}
      {p.code && (
        <div className="mk-code">
          <span className="small muted">Code at checkout</span>
          <strong>{p.code}</strong>
          <button type="button" className="btn-ghost" onClick={copy} disabled={preview}>{copied ? "Copied" : "Copy"}</button>
        </div>
      )}
      <div className="mk-foot">
        <div className="mk-price">
          {p.price}
          {p.priceNote && <span> {p.priceNote}</span>}
        </div>
        {preview
          ? <span className="btn-primary">{p.ctaLabel || "Learn more"} →</span>
          : <a className="btn-primary" href={`/api/marketplace/partner/${p.id}`} target="_blank" rel="noreferrer">{p.ctaLabel} →</a>}
      </div>
      {isAdmin && !preview && (
        <p className="small muted" style={{ margin: "10px 0 0" }}>
          Team only: {p.clicks} {p.clicks === 1 ? "click" : "clicks"} by members · <a className="link" href={`/admin/marketplace#edit-${p.id}`}>Edit</a>
        </p>
      )}
    </article>
  );
}
