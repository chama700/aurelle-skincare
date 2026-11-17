import type { StockState } from "@/lib/products";

export function StockLine({ state, className = "" }: { state: StockState; className?: string }) {
  const dot = state.kind === "out" ? "bg-error" : state.kind === "low" ? "bg-champagne-deep" : "bg-success";
  return (
    <p className={`flex items-center gap-2.5 text-sm ${state.kind === "out" ? "text-error" : "text-umber"} ${className}`}>
      <span className="relative flex h-2 w-2">
        {state.kind !== "out" && <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-40 ${dot}`} />}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${dot}`} />
      </span>
      {state.label}
    </p>
  );
}
