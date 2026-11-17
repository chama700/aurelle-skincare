import Link from "next/link";
import { FooterLetter } from "./FooterLetter";
import { InstagramIcon, PinterestIcon, TiktokIcon } from "../ui/Icons";
import { categories } from "@/lib/products";

const columns = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "All products" },
      ...categories.slice(1, 6).map((c) => ({ href: `/shop?category=${c.slug}`, label: c.name })),
      { href: "/collections/gifts-and-sets", label: "Gifts & Sets" },
    ],
  },
  {
    title: "The House",
    links: [
      { href: "/about", label: "Our Story" },
      { href: "/ingredients", label: "Ingredients" },
      { href: "/collections", label: "Collections" },
      { href: "/wishlist", label: "Wishlist" },
    ],
  },
  {
    title: "Client Care",
    links: [
      { href: "/contact", label: "Contact us" },
      { href: "/faq", label: "FAQ" },
      { href: "/faq#orders-shipping", label: "Shipping" },
      { href: "/faq#returns-exchanges", label: "Returns" },
      { href: "/privacy", label: "Privacy Policy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-ivory">
      <div className="container-luxe pt-20 sm:pt-28">
        <div className="grid gap-16 lg:grid-cols-12">
          <FooterLetter />

          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
            {columns.map((col) => (
              <div key={col.title}>
                <p className="eyebrow text-ivory/50">{col.title}</p>
                <ul className="mt-6 space-y-3">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="link-underline text-[0.95rem] text-ivory/85 hover:text-ivory">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="col-span-2 sm:col-span-3">
              <p className="eyebrow text-ivory/50">Atelier</p>
              <address className="mt-4 text-[0.95rem] leading-relaxed text-ivory/85">
                14 Boulevard Victor Hugo, 06130 Grasse, France
                <br />
                <a href="mailto:care@aurelle.example" className="link-underline">
                  care@aurelle.example
                </a>{" "}
                · Mon–Fri, 9am–6pm CET
              </address>
            </div>
          </nav>
        </div>

        <div className="mt-20 flex flex-col gap-6 border-t border-ivory/15 py-8 text-xs text-ivory/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {2026} AURELLE Skincare. Formulated in Grasse, France. Demo storefront — no real orders are processed.</p>
          <div className="flex items-center gap-5">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="AURELLE on Instagram" className="hover:text-ivory">
              <InstagramIcon size={18} />
            </a>
            <a href="https://pinterest.com" target="_blank" rel="noreferrer" aria-label="AURELLE on Pinterest" className="hover:text-ivory">
              <PinterestIcon size={18} />
            </a>
            <a href="https://tiktok.com" target="_blank" rel="noreferrer" aria-label="AURELLE on TikTok" className="hover:text-ivory">
              <TiktokIcon size={18} />
            </a>
            <span className="ml-3 hidden tracking-[0.18em] sm:inline">VISA · MASTERCARD · AMEX · APPLE PAY</span>
          </div>
        </div>
      </div>

      <div aria-hidden className="pointer-events-none select-none overflow-hidden">
        <p className="translate-y-[18%] text-center font-serif text-[15.5vw] font-light leading-[0.8] tracking-[0.06em] pl-[0.06em] text-ivory/[0.06]">
          AURELLE
        </p>
      </div>
    </footer>
  );
}
