"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { categories, products } from "@/lib/products";
import { collections } from "@/lib/collections";
import { ChevronDown, CloseIcon, InstagramIcon, PinterestIcon, TiktokIcon } from "../ui/Icons";
import { EASE } from "../ui/Motion";
import { useFocusTrap } from "./useFocusTrap";

const LINKS = [
  { href: "/offers", label: "Offers" },
  { href: "/collections", label: "Collections" },
  { href: "/ingredients", label: "Ingredients" },
  { href: "/about", label: "Our Story" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/contact", label: "Contact" },
];

export function MobileMenu() {
  const { menuOpen, setMenuOpen, setSearchOpen } = useStore();
  const pathname = usePathname();
  const [shopOpen, setShopOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(panel, menuOpen, () => setMenuOpen(false));

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname, setMenuOpen]);

  const close = () => setMenuOpen(false);

  return (
    <AnimatePresence>
      {menuOpen && (
        <motion.div className="fixed inset-0 z-[70] lg:hidden" initial="hidden" animate="show" exit="hidden">
          <motion.div
            className="absolute inset-0 bg-ink/40"
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
            transition={{ duration: 0.5 }}
            onClick={close}
          />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            data-lenis-prevent
            className="absolute inset-y-0 left-0 flex w-full max-w-md flex-col overflow-y-auto bg-ivory"
            variants={{ hidden: { x: "-100%" }, show: { x: "0%" } }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-line px-5">
              <span className="font-serif text-xl tracking-[0.4em]">AURELLE</span>
              <button type="button" onClick={close} aria-label="Close menu" className="-mr-2 flex h-11 w-11 items-center justify-center">
                <CloseIcon size={22} />
              </button>
            </div>

            <motion.nav
              aria-label="Mobile"
              className="flex-1 px-5 py-8"
              variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.2 } } }}
            >
              <motion.div variants={item}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between py-3 font-serif text-4xl"
                  aria-expanded={shopOpen}
                  onClick={() => setShopOpen((v) => !v)}
                >
                  Shop
                  <ChevronDown size={22} className={`transition-transform duration-500 ${shopOpen ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence initial={false}>
                  {shopOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-2 gap-x-6 gap-y-3 pb-6 pt-2">
                        <Link href="/shop" className="text-[0.95rem]" onClick={close}>
                          All products
                        </Link>
                        {categories.map((c) => (
                          <Link key={c.slug} href={`/shop?category=${c.slug}`} className="text-[0.95rem] text-umber" onClick={close}>
                            {c.name} <span className="price text-xs text-taupe">{products.filter((p) => p.category === c.slug).length}</span>
                          </Link>
                        ))}
                      </div>
                      <p className="eyebrow mb-3 text-taupe">Collections</p>
                      <div className="grid gap-3 pb-6">
                        {collections.map((c) => (
                          <Link key={c.slug} href={`/collections/${c.slug}`} className="text-[0.95rem] text-umber" onClick={close}>
                            {c.name}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
              {LINKS.map((l) => (
                <motion.div key={l.href} variants={item}>
                  <Link href={l.href} onClick={close} className="block py-3 font-serif text-4xl">
                    {l.label}
                  </Link>
                </motion.div>
              ))}
              <motion.div variants={item}>
                <button
                  type="button"
                  className="mt-4 eyebrow link-underline-static pb-1"
                  onClick={() => {
                    close();
                    setSearchOpen(true);
                  }}
                >
                  Search the collection
                </button>
              </motion.div>
            </motion.nav>

            <div className="border-t border-line px-5 py-6">
              <p className="text-sm text-taupe">Client care: Mon–Fri, 9am–6pm CET</p>
              <a href="mailto:care@aurelle.example" className="mt-1 block text-sm">
                care@aurelle.example
              </a>
              <div className="mt-5 flex gap-4 text-umber">
                <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><InstagramIcon /></a>
                <a href="https://pinterest.com" target="_blank" rel="noreferrer" aria-label="Pinterest"><PinterestIcon /></a>
                <a href="https://tiktok.com" target="_blank" rel="noreferrer" aria-label="TikTok"><TiktokIcon /></a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const item = {
  hidden: { opacity: 0, x: -16 },
  show: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE } },
};
