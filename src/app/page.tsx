import type { Metadata } from "next";
import { HeroFace } from "@/components/home/HeroFace";
import { EverydayRitual, SkinDiary, SkinGoals, TrustBar } from "@/components/home/HomeModern";
import { Bestsellers } from "@/components/home/Bestsellers";
import { RoutineBuilder } from "@/components/home/RoutineBuilder";
import { PromoSection } from "@/components/home/PromoSection";
import { NewArrivals } from "@/components/home/NewArrivals";
import { Testimonials } from "@/components/home/Testimonials";
import { Newsletter } from "@/components/home/Newsletter";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "AURELLE",
  url: SITE_URL,
  logo: `${SITE_URL}/icon.svg`,
  address: {
    "@type": "PostalAddress",
    streetAddress: "14 Boulevard Victor Hugo",
    addressLocality: "Grasse",
    postalCode: "06130",
    addressCountry: "FR",
  },
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      <HeroFace />
      <TrustBar />
      <SkinGoals />
      <Bestsellers />
      <EverydayRitual />
      <PromoSection />
      <NewArrivals />
      <RoutineBuilder />
      <Testimonials />
      <SkinDiary />
      <Newsletter />
    </>
  );
}
