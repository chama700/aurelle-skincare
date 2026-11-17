import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <>
      <PageHero
        eyebrow="Secure checkout"
        title={"Almost _yours_"}
        crumbs={[{ href: "/", label: "Home" }, { href: "/cart", label: "Bag" }, { label: "Checkout" }]}
      />
      <CheckoutView />
    </>
  );
}
