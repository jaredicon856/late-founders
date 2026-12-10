import { requireAdmin } from "@/lib/auth";
import { partnerCards } from "@/lib/partnerCards";
import PartnerAdmin from "./PartnerAdmin";

export const dynamic = "force-dynamic";

export default async function AdminMarketplace() {
  await requireAdmin();
  const partners = await partnerCards({ admin: true });
  return (
    <>
      <h1 className="title">Marketplace</h1>
      <div className="accent" />
      <p className="muted">
        Partner tools, member discounts and your own offers. Members see them under Marketplace.{" "}
        <a className="link" href="/marketplace">See the members&apos; page</a>
      </p>
      <PartnerAdmin partners={partners} />
    </>
  );
}
