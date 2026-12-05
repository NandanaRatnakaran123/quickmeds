// Pure price calculations. All amounts are integer paise.

export function discountPercent(mrpPaise: number | null, pricePaise: number) {
  if (!mrpPaise || mrpPaise <= pricePaise) return 0;
  return Math.floor(((mrpPaise - pricePaise) / mrpPaise) * 100);
}

type Pack = { pricePaise: number; packUnits: number };

/** Percentage saved per unit by choosing the substitute. Zero when it is not cheaper. */
export function savingPercent(current: Pack, substitute: Pack) {
  const now = current.pricePaise / current.packUnits;
  const other = substitute.pricePaise / substitute.packUnits;
  return other < now ? Math.floor(((now - other) / now) * 100) : 0;
}
