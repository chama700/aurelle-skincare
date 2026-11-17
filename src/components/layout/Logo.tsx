import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="AURELLE — home" className={`inline-block font-serif leading-none ${className}`}>
      <span className="text-[1.35rem] font-normal tracking-[0.34em] [margin-right:-0.34em] sm:text-[1.65rem] sm:tracking-[0.42em] sm:[margin-right:-0.42em]">AURELLE</span>
    </Link>
  );
}
