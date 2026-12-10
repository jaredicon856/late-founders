import { requireUser } from "@/lib/auth";
import { partnerCards } from "@/lib/partnerCards";
import MarketplaceBrowser from "./MarketplaceBrowser";

export const dynamic = "force-dynamic";

// Partner tools, member discounts and Late Founders' own offers, grouped into
// shelves with a search box. The team adds them from Admin > Marketplace.
export default async function Marketplace() {
  const user = await requireUser();
  const partners = await partnerCards({ admin: user.isAdmin });
  return (
    <>
      <div className="eyebrow">Member offers</div>
      <h1 className="title">Marketplace</h1>
      <div className="accent" />
      <p className="lede">Tools, services and discounts the Late Founders team has picked for members.</p>
      <MarketplaceBrowser partners={partners} isAdmin={user.isAdmin} />
    </>
  );
}
