import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Your Bag",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <>
      <PageHero eyebrow="Shopping bag" title={"Your _bag_"} crumbs={[{ href: "/", label: "Home" }, { label: "Bag" }]} />
      <CartView />
    </>
  );
}
