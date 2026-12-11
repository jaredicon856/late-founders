import { describe, expect, it } from "vitest";
import { SHELVES, isPaymentLink, matches } from "@/content/marketplace";
import { cleanPartner, initials, svgHasText } from "@/lib/partners";
import { shrinkLogo } from "@/lib/partnerLogo";

describe("Marketplace partners", () => {
  const ok = { title: " Notion ", category: "tools", blurb: "Notes and plans.", link: "https://notion.so/?ref=lf", included: "- One\n\n• Two \n", ctaLabel: "" };

  it("cleans a partner and fills in the button text", () => {
    const { data, error } = cleanPartner(ok);
    expect(error).toBeUndefined();
    expect(data).toMatchObject({ title: "Notion", ctaLabel: "Learn more", included: "One\nTwo", badge: "", price: "" });
  });

  it("accepts every Late Founders shelf and nothing else", () => {
    for (const s of SHELVES) expect(cleanPartner({ ...ok, category: s.key }).error).toBeUndefined();
    expect(cleanPartner({ ...ok, category: "apps" }).error).toMatch(/shelf/);
  });

  it("refuses a missing name or description and links that aren't https", () => {
    expect(cleanPartner({ ...ok, title: "" }).error).toMatch(/name/);
    expect(cleanPartner({ ...ok, blurb: "" }).error).toMatch(/description/);
    expect(cleanPartner({ ...ok, link: "http://notion.so" }).error).toMatch(/https/);
    expect(cleanPartner({ ...ok, link: "javascript:alert(1)" }).error).toMatch(/https/);
    expect(cleanPartner({ ...ok, blurb: "x".repeat(601) }).error).toMatch(/too long/);
    expect(cleanPartner({ ...ok, code: "x".repeat(41) }).error).toMatch(/discount code is too long/);
    expect(cleanPartner({ ...ok, code: " LATEFOUNDERS " }).data?.code).toBe("LATEFOUNDERS");
  });

  it("makes initials, spots Stripe links and matches every search word", () => {
    expect(initials("Late Founders Coaching")).toBe("LF");
    expect(initials("")).toBe("?");
    expect(isPaymentLink("https://buy.stripe.com/abc")).toBe(true);
    expect(isPaymentLink("https://example.com/buy.stripe.com/x")).toBe(false);
    expect(matches("notion notes and plans tools", "notes tools")).toBe(true);
    expect(matches("notion notes", "notes zebra")).toBe(false);
  });

  it("spots SVG logos with lettering, which would come out blank", () => {
    expect(svgHasText('<svg><text x="1">QA</text></svg>')).toBe(true);
    expect(svgHasText('<svg><g><tspan>A</tspan></g></svg>')).toBe(true);
    expect(svgHasText('<svg><path d="M0 0h10v10z"/><rect width="4"/></svg>')).toBe(false);
  });

  it("turns an SVG logo into a small PNG and rejects junk", async () => {
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="1000"><script>alert(1)</script><rect width="2000" height="1000" fill="#6dfed7"/></svg>');
    const out = await shrinkLogo(svg);
    expect(out?.mimeType).toBe("image/png");
    const sharp = (await import("sharp")).default;
    const meta = await sharp(out!.bytes).metadata();
    expect(Math.max(meta.width!, meta.height!)).toBe(320);
    expect(await shrinkLogo(new TextEncoder().encode("not an image"))).toBeNull();
  });
});
