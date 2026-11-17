import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { WishlistView } from "@/components/product/WishlistView";

export const metadata: Metadata = {
  title: "Your Wishlist",
  description: "The AURELLE formulas you have saved.",
  robots: { index: false },
};

export default function WishlistPage() {
  return (
    <>
      <PageHero eyebrow="Saved for later" title={"Your _wishlist_"} crumbs={[{ href: "/", label: "Home" }, { label: "Wishlist" }]} />
      <WishlistView />
    </>
  );
}
