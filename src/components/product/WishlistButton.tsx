"use client";

import { motion } from "motion/react";
import { useStore } from "@/lib/store";
import { HeartIcon } from "../ui/Icons";

export function WishlistButton({
  slug,
  name,
  className = "",
  size = 18,
  withLabel = false,
}: {
  slug: string;
  name: string;
  className?: string;
  size?: number;
  withLabel?: boolean;
}) {
  const { toggleWishlist, isWishlisted, hydrated } = useStore();
  const active = hydrated && isWishlisted(slug);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(slug);
      }}
      aria-pressed={active}
      aria-label={active ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      className={`inline-flex items-center justify-center gap-2 ${className}`}
    >
      <motion.span
        key={active ? "on" : "off"}
        initial={{ scale: active ? 0.6 : 1 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 15 }}
        className="inline-flex"
      >
        <HeartIcon size={size} filled={active} />
      </motion.span>
      {withLabel && <span className="eyebrow">{active ? "Saved" : "Save to wishlist"}</span>}
    </button>
  );
}
