import type { MarketItem } from '../types';

export function searchRegistryRecord(
  items: MarketItem[],
  query: string,
  filterKind: 'all' | 'stam_kashrut' | 'judaica_artisan_hallmark'
): MarketItem | null {
  const clean = query.trim().toLowerCase();
  const scoped =
    filterKind === 'all' ? items : items.filter((item) => item.certificateKind === filterKind);

  if (!clean) {
    return scoped[0] ?? null;
  }

  return (
    scoped.find((item) => {
      const idMatch = item.id.toLowerCase() === clean || item.id.toLowerCase().includes(clean);
      const hashMatch =
        item.hash.toLowerCase().includes(clean) || item.shortHash.toLowerCase().includes(clean);
      const titleMatch = item.title.toLowerCase().includes(clean);
      const skuMatch = item.sku?.toLowerCase().includes(clean);
      return idMatch || hashMatch || titleMatch || Boolean(skuMatch);
    }) ?? null
  );
}
