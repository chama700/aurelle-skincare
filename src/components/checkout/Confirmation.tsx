"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { readOrder, type OrderRecord } from "@/lib/store";
import { useIsClient } from "@/lib/hooks";
import { getProduct } from "@/lib/products";
import { formatPrice } from "@/lib/commerce";
import { ProductVisual } from "../product/ProductVisual";
import { ButtonLink } from "../ui/Button";
import { CheckIcon } from "../ui/Icons";
import { EASE, SplitText } from "../ui/Motion";

function deliveryWindow(order: OrderRecord) {
  const created = new Date(order.createdAt);
  const [min, max] = order.method.days;
  const add = (n: number) => {
    const d = new Date(created);
    let added = 0;
    while (added < n) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) added++;
    }
    return d;
  };
  const fmt = (d: Date) => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  if (max === 0) return `Today, ${fmt(created)}`;
  return `${fmt(add(min))} – ${fmt(add(max))}`;
}

export function Confirmation() {
  const params = useSearchParams();
  const id = params.get("order") ?? "";
  const isClient = useIsClient();
  const order: OrderRecord | null | undefined = isClient ? readOrder(id) : undefined;

  if (order === undefined) return <div className="min-h-[80vh]" aria-busy="true" />;

  if (!order) {
    return (
      <section className="container-luxe pb-28 pt-[calc(112px+5rem)]">
        <p className="eyebrow text-taupe">Order lookup</p>
        <h1 className="display mt-5 text-[clamp(2.8rem,6vw,5.5rem)]">We couldn&rsquo;t find that order.</h1>
        <p className="mt-6 max-w-lg text-umber">
          Demo orders are stored in this browser only. If you placed it on another device, or cleared your browsing data, it won&rsquo;t appear here.
        </p>
        <ButtonLink href="/shop" arrow className="mt-10">
          Continue shopping
        </ButtonLink>
      </section>
    );
  }

  const s = order.shipping;

  return (
    <section className="container-luxe pb-28 pt-[calc(112px+4rem)] sm:pb-40 sm:pt-[calc(112px+6rem)]">
      <div className="grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <motion.span
            className="flex h-16 w-16 items-center justify-center rounded-full border border-ink/25"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.3 }}
          >
            <CheckIcon size={26} />
          </motion.span>
          <p className="eyebrow mt-10 text-taupe">Order {order.id}</p>
          <SplitText
            as="h1"
            immediate
            delay={0.35}
            text={`Thank you,\n_${s.firstName}_`}
            className="display mt-5 text-[clamp(3.2rem,7vw,6.5rem)]"
          />
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.8 }}>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-umber">
              Your ritual is being prepared by hand in our Grasse atelier. A confirmation has been sent to{" "}
              <span className="text-ink">{order.email}</span>.
            </p>
            <p className="mt-4 max-w-md text-sm text-taupe">This is a demonstration order — no payment was taken and nothing will be shipped.</p>

            <dl className="mt-12 grid gap-8 border-t border-line pt-8 sm:grid-cols-2">
              <div>
                <dt className="eyebrow text-taupe">Estimated delivery</dt>
                <dd className="mt-2 font-serif text-xl leading-snug">{deliveryWindow(order)}</dd>
                <dd className="mt-1 text-sm text-taupe">{order.method.label}</dd>
              </div>
              <div>
                <dt className="eyebrow text-taupe">Shipping to</dt>
                <dd className="mt-2 text-sm leading-relaxed">
                  {s.firstName} {s.lastName}
                  <br />
                  {s.address}
                  {s.apartment ? `, ${s.apartment}` : ""}
                  <br />
                  {s.postalCode} {s.city}, {s.country}
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-taupe">Payment</dt>
                <dd className="mt-2 text-sm">
                  {order.payment.method} · {order.payment.detail}
                </dd>
                <dd className="mt-1 text-xs text-taupe">Demonstration — no payment was taken</dd>
              </div>
              {order.giftNote && (
                <div>
                  <dt className="eyebrow text-taupe">Gift note</dt>
                  <dd className="mt-2 font-serif text-lg">&ldquo;{order.giftNote}&rdquo;</dd>
                </div>
              )}
            </dl>
            <div className="mt-12 flex flex-wrap gap-3">
              <ButtonLink href="/shop" arrow>
                Continue shopping
              </ButtonLink>
              <ButtonLink href="/" variant="outline">
                Return home
              </ButtonLink>
            </div>
          </motion.div>
        </div>

        <motion.aside
          className="lg:col-span-5 lg:col-start-8"
          aria-label="Order details"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.6 }}
        >
          <div className="bg-porcelain p-6 sm:p-8">
            <h2 className="font-serif text-3xl">Your order</h2>
            <ul className="mt-8 space-y-5">
              {order.lines.map((l) => {
                const p = getProduct(l.slug);
                return (
                  <li key={`${l.slug}-${l.variant}`} className="flex items-center gap-4">
                    {p && (
                      <span className="relative h-20 w-16 shrink-0" style={{ background: p.visual.tone }}>
                        <ProductVisual spec={p.visual} className="absolute inset-0 h-full w-full" />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <Link href={`/products/${l.slug}`} className="block font-serif text-lg leading-tight hover:text-umber">
                        {l.name}
                      </Link>
                      <span className="block text-xs text-taupe">
                        {l.variant} · Qty {l.qty} · {l.sku}
                      </span>
                    </span>
                    <span className="price text-right text-sm">
                      {formatPrice(l.total)}
                      {l.compareAt && <s className="block text-xs text-taupe">{formatPrice(l.compareAt * l.qty)}</s>}
                    </span>
                  </li>
                );
              })}
              <li className="flex items-center gap-4 text-sm text-taupe">
                <span className="flex h-20 w-16 shrink-0 items-center justify-center bg-sand font-serif text-lg text-umber">+2</span>
                <span className="flex-1">Two complimentary deluxe samples</span>
                <span>Gift</span>
              </li>
            </ul>
            <dl className="mt-8 space-y-3 border-t border-line pt-6 text-sm">
              <div className="flex justify-between">
                <dt className="text-taupe">Subtotal</dt>
                <dd className="price">{formatPrice(order.listSubtotal)}</dd>
              </div>
              {order.saleSavings > 0 && (
                <div className="flex justify-between text-success">
                  <dt>Offer savings</dt>
                  <dd className="price">−{formatPrice(order.saleSavings)}</dd>
                </div>
              )}
              {order.promotions.map((p) => (
                <div key={p.label} className="flex justify-between gap-4 text-success">
                  <dt>{p.label}</dt>
                  <dd className="price shrink-0">−{formatPrice(p.amount)}</dd>
                </div>
              ))}
              {order.coupon && order.coupon.amount > 0 && (
                <div className="flex justify-between text-success">
                  <dt>Code {order.coupon.code}</dt>
                  <dd className="price">−{formatPrice(order.coupon.amount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-taupe">
                  Shipping · {order.method.label}
                  {order.coupon?.freeShipping && <span className="block text-xs">{order.coupon.code} applied</span>}
                </dt>
                <dd className="price">{order.shippingCost === 0 ? "Complimentary" : formatPrice(order.shippingCost)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-4 font-serif text-3xl">
                <dt>Total</dt>
                <dd className="price">{formatPrice(order.total)}</dd>
              </div>
              {order.totalSavings > 0 && <p className="price text-right text-xs text-success">You saved {formatPrice(order.totalSavings)}</p>}
            </dl>
          </div>
        </motion.aside>
      </div>
    </section>
  );
}
