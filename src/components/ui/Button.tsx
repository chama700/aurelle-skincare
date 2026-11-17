import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowRight } from "./Icons";

type Variant = "solid" | "outline" | "light" | "ghost";

const variants: Record<Variant, string> = {
  solid: "bg-ink text-ivory border-ink before:bg-umber",
  outline: "bg-transparent text-ink border-ink/70 before:bg-ink hover:text-ivory",
  light: "bg-ivory text-ink border-ivory before:bg-ink hover:text-ivory hover:border-ink",
  ghost: "bg-transparent text-ivory border-ivory/70 before:bg-ivory hover:text-ink",
};

const base =
  "group/btn relative isolate inline-flex items-center justify-center gap-3 overflow-hidden border px-8 h-13 eyebrow !tracking-[0.2em] transition-[color,border-color] duration-500 ease-[var(--ease-luxe)] " +
  "before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:transition-transform before:duration-500 before:ease-[var(--ease-luxe)] hover:before:scale-y-100 " +
  "disabled:opacity-50 disabled:pointer-events-none";

interface CommonProps {
  variant?: Variant;
  arrow?: boolean;
  children: ReactNode;
  className?: string;
}

function Inner({ children, arrow }: { children: ReactNode; arrow?: boolean }) {
  return (
    <>
      <span className="relative">{children}</span>
      {arrow && (
        <ArrowRight
          size={16}
          className="relative transition-transform duration-500 ease-[var(--ease-luxe)] group-hover/btn:translate-x-1"
        />
      )}
    </>
  );
}

export function ButtonLink({
  variant = "solid",
  arrow,
  children,
  className = "",
  ...rest
}: CommonProps & ComponentProps<typeof Link>) {
  return (
    <Link {...rest} className={`${base} ${variants[variant]} ${className}`}>
      <Inner arrow={arrow}>{children}</Inner>
    </Link>
  );
}

export function Button({
  variant = "solid",
  arrow,
  children,
  className = "",
  type = "button",
  ...rest
}: CommonProps & ComponentProps<"button">) {
  return (
    <button type={type} {...rest} className={`${base} ${variants[variant]} ${className}`}>
      <Inner arrow={arrow}>{children}</Inner>
    </button>
  );
}

export function TextLink({
  children,
  className = "",
  ...rest
}: { children: ReactNode; className?: string } & ComponentProps<typeof Link>) {
  return (
    <Link {...rest} className={`group/tl inline-flex items-center gap-2 eyebrow ${className}`}>
      <span className="link-underline-static pb-1">{children}</span>
      <ArrowRight size={14} className="transition-transform duration-500 ease-[var(--ease-luxe)] group-hover/tl:translate-x-1" />
    </Link>
  );
}
