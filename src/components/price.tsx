import { formatPrice } from "@/lib/money";
import { discountPercent } from "@/lib/pricing";

export function Price({ pricePaise, mrpPaise, large }: { pricePaise: number; mrpPaise: number | null; large?: boolean }) {
  const off = discountPercent(mrpPaise, pricePaise);
  return (
    <p className="flex flex-wrap items-baseline gap-2">
      <span className={`font-bold ${large ? "text-3xl" : "text-lg"}`}>{formatPrice(pricePaise)}</span>
      {off > 0 && mrpPaise && (
        <>
          <span className="text-sm text-slate-400 line-through">MRP {formatPrice(mrpPaise)}</span>
          <span className="text-sm font-semibold text-orange-600">{off}% off</span>
        </>
      )}
    </p>
  );
}
