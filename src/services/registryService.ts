import type { MarketItem } from '../types';
import { matchesTransliteratedQuery } from '../utils/searchUtils';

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
      const skuMatch = item.sku?.toLowerCase().includes(clean);
      if (idMatch || hashMatch || Boolean(skuMatch)) return true;
      return matchesTransliteratedQuery(query, [
        item.title,
        item.category,
        item.certifierName,
        item.seller,
      ]);
    }) ?? null
  );
}

