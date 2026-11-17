"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { Logo } from "./Logo";
import { BagIcon, ChevronLeft, ChevronRight, HeartIcon, MenuIcon, SearchIcon } from "../ui/Icons";
import { useNow } from "@/lib/hooks";
import { formatPrice } from "@/lib/commerce";
import { PROMO_CONFIG, getCampaign, liveCampaigns } from "@/lib/promotions";
import { Countdown } from "../promo/Countdown";
import { MegaMenu } from "./MegaMenu";
import { EASE } from "../ui/Motion";

const NAV = [
  { href: "/offers", label: "Offers" },
  { href: "/collections", label: "Collections" },
  { href: "/ingredients", label: "Ingredients" },
  { href: "/about", label: "Our Story" },
];

type Message = { text: string; href?: string; campaignId?: string };

function useMessages(): Message[] {
  const now = useNow();
  const fromCampaigns: Message[] = liveCampaigns(now)
    .filter((c) => c.kind === "sale" || c.kind === "multibuy")
    .map((c) => ({ text: `${c.name} — ${c.headline}`, href: c.href, campaignId: c.countdown ? c.id : undefined }));
  return [
    ...fromCampaigns,
    { text: `Complimentary standard shipping over ${formatPrice(PROMO_CONFIG.freeShippingThreshold)}`, href: "/faq" },
    { text: "New here? WELCOME10 takes 10% off your first order", href: "/shop" },
  ];
}

function Announcement() {
  const messages = useMessages();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => setI((v) => v + 1), 5200);
    return () => window.clearInterval(t);
  }, [paused]);
  const idx = i % messages.length;
  const m = messages[idx];
  const campaign = m.campaignId ? getCampaign(m.campaignId) : undefined;
  const go = (d: number) => setI((v) => (v + d + messages.length) % messages.length);

  return (
    <div
      className="relative flex h-9 items-center justify-center overflow-hidden bg-ink px-12 text-ivory"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="region"
      aria-label="Announcements"
    >
      <button type="button" onClick={() => go(-1)} aria-label="Previous announcement" className="absolute left-2 flex h-9 w-9 items-center justify-center opacity-50 hover:opacity-100 sm:left-6">
        <ChevronLeft size={13} />
      </button>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={idx}
          className="flex min-w-0 items-center gap-3"
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          {m.href ? (
            <Link href={m.href} className="eyebrow truncate !text-[0.6rem] hover:text-champagne sm:!text-[0.625rem]">
              {m.text}
            </Link>
          ) : (
            <p className="eyebrow truncate !text-[0.6rem] sm:!text-[0.625rem]">{m.text}</p>
          )}
          {campaign && <Countdown campaign={campaign} variant="inline" className="hidden shrink-0 text-[0.68rem] text-champagne md:inline-flex" />}
        </motion.div>
      </AnimatePresence>
      <button type="button" onClick={() => go(1)} aria-label="Next announcement" className="absolute right-2 flex h-9 w-9 items-center justify-center opacity-50 hover:opacity-100 sm:right-6">
        <ChevronRight size={13} />
      </button>
    </div>
  );
}

function CountBadge({ n }: { n: number }) {
  return (
    <AnimatePresence>
      {n > 0 && (
        <motion.span
          key={n}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.4, opacity: 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 26 }}
          className="absolute -right-1.5 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[0.6rem] font-medium leading-none text-ivory"
        >
          {n}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

export function Header() {
  const pathname = usePathname();
  const { itemCount, wishlist, setCartOpen, setSearchOpen, setMenuOpen, hydrated } = useStore();
  const [megaOpen, setMegaOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  const closeTimer = useRef<number | null>(null);

  const overHero = pathname === "/" && !scrolled && !megaOpen;

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    if (megaOpen) return;
    setHidden(y > 300 && y > prev + 2);
    if (y < prev - 2) setHidden(false);
  });

  // Close the mega menu whenever the route changes
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMegaOpen(false);
  }

  useEffect(() => {
    if (!megaOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMegaOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [megaOpen]);

  // Let sticky page toolbars follow the header as it hides and returns
  useEffect(() => {
    document.documentElement.dataset.header = hidden ? "hidden" : "shown";
  }, [hidden]);

  const openMega = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };
  const scheduleClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 160);
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.7, ease: EASE }}
        onMouseLeave={scheduleClose}
      >
        <Announcement />
        <div
          className={`relative transition-colors duration-700 ease-[var(--ease-luxe)] ${
            overHero ? "bg-transparent" : "bg-ivory/92 backdrop-blur-md"
          }`}
        >
          <div
            className={`absolute inset-x-0 bottom-0 h-px transition-opacity duration-700 ${
              overHero ? "opacity-0" : "bg-line opacity-100"
            }`}
          />
          <div className="container-luxe grid h-[var(--header-h)] grid-cols-[1fr_auto_1fr] items-center">
            {/* Left */}
            <nav aria-label="Primary" className="flex items-center gap-1">
              <button
                type="button"
                className="-ml-2 flex h-11 w-11 items-center justify-center lg:hidden"
                aria-label="Open menu"
                onClick={() => setMenuOpen(true)}
              >
                <MenuIcon size={22} />
              </button>
              <ul className="hidden items-center gap-6 lg:flex xl:gap-8">
                <li onMouseEnter={openMega}>
                  <Link
                    href="/shop"
                    className={`eyebrow link-underline py-2 ${isActive("/shop") || megaOpen ? "!bg-[length:100%_1px]" : ""}`}
                    aria-haspopup="true"
                    aria-expanded={megaOpen}
                    onFocus={openMega}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        setMegaOpen(true);
                        requestAnimationFrame(() =>
                          document.querySelector<HTMLAnchorElement>("#mega-menu a")?.focus(),
                        );
                      }
                    }}
                  >
                    Shop
                  </Link>
                </li>
                {NAV.map((n) => (
                  <li key={n.href} onMouseEnter={scheduleClose} className={n.href === "/about" ? "hidden xl:block" : ""}>
                    <Link
                      href={n.href}
                      className={`eyebrow link-underline py-2 ${isActive(n.href) ? "!bg-[length:100%_1px]" : ""} ${n.href === "/offers" ? "text-champagne-deep" : ""}`}
                    >
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Center */}
            <div onMouseEnter={scheduleClose}>
              <Logo />
            </div>

            {/* Right */}
            <div className="flex items-center justify-end gap-1 sm:gap-2" onMouseEnter={scheduleClose}>
              <Link href="/contact" className="eyebrow link-underline mr-4 hidden py-2 xl:inline-block">
                Contact
              </Link>
              <button
                type="button"
                aria-label="Search"
                onClick={() => setSearchOpen(true)}
                className="flex h-11 w-11 items-center justify-center transition-opacity hover:opacity-60"
              >
                <SearchIcon />
              </button>
              <Link
                href="/wishlist"
                aria-label={`Wishlist, ${wishlist.length} items`}
                className="relative hidden h-11 w-11 items-center justify-center transition-opacity hover:opacity-60 sm:flex"
              >
                <span className="relative">
                  <HeartIcon />
                  {hydrated && <CountBadge n={wishlist.length} />}
                </span>
              </Link>
              <button
                type="button"
                aria-label={`Open bag, ${itemCount} items`}
                onClick={() => setCartOpen(true)}
                className="relative -mr-2 flex h-11 w-11 items-center justify-center transition-opacity hover:opacity-60"
              >
                <span className="relative">
                  <BagIcon />
                  {hydrated && <CountBadge n={itemCount} />}
                </span>
              </button>
            </div>
          </div>

          <AnimatePresence>
            {megaOpen && <MegaMenu onNavigate={() => setMegaOpen(false)} onEnter={openMega} />}
          </AnimatePresence>
        </div>
      </motion.header>

      {/* Dim page while mega menu is open */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            className="fixed inset-0 z-40 hidden bg-ink/20 lg:block"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            onMouseEnter={scheduleClose}
            aria-hidden
          />
        )}
      </AnimatePresence>
    </>
  );
}
