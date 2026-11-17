import type { Metadata } from "next";
import { Suspense } from "react";
import { Confirmation } from "@/components/checkout/Confirmation";

export const metadata: Metadata = {
  title: "Order Confirmed",
  robots: { index: false },
};

export default function ConfirmationPage() {
  return (
    <Suspense fallback={<div className="min-h-[80vh]" aria-busy="true" />}>
      <Confirmation />
    </Suspense>
  );
}
