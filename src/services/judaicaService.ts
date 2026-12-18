import type {
  JudaicaCartItem,
  JudaicaCategory,
  JudaicaCustomSpec,
  JudaicaGroup,
  MarketItem,
} from '../types';

export const JUDAICA_TAXONOMY: Record<JudaicaGroup, JudaicaCategory[]> = {
  torah_synagogue: [
    'TorahMantle',
    'TorahHardCase',
    'TorahCrown',
    'TorahFinials',
    'TorahBreastplate',
    'TorahYad',
    'TorahGartel',
    'Parochet',
    'BimahCover',
  ],
  cases_covers: ['MegillahCase', 'MezuzahCase', 'TallitTefillinBag'],
  shabbat_havdalah: ['KiddushCup', 'Candlesticks', 'HavdalahSet', 'ChallahSet', 'NetilatCup'],
  holidays: ['Hanukkiah', 'SederPlate', 'EtrogBox', 'Shofar'],
  everyday_gifts: ['TallitTzitzit', 'Kippah', 'SiddurCover', 'TzedakahBox', 'WallArtGift'],
};

export function getGroupForJudaicaCategory(category: string): JudaicaGroup {
  for (const [group, cats] of Object.entries(JUDAICA_TAXONOMY) as [
    JudaicaGroup,
    JudaicaCategory[],
  ][]) {
    if (cats.includes(category as JudaicaCategory)) {
      return group;
    }
  }
  return 'everyday_gifts';
}

export function calculateCustomizedLineTotal(
  item: MarketItem,
  quantity: number,
  customSpec?: JudaicaCustomSpec
): number {
  const extraPerUnit = customSpec ? customSpec.additionalFeeUSD : 0;
  return Math.max(0, (item.priceUSD + extraPerUnit) * Math.max(1, quantity));
}

export function buildCartLineItem(
  item: MarketItem,
  quantity: number,
  customSpec?: JudaicaCustomSpec
): JudaicaCartItem {
  const cleanQty = Math.max(1, quantity);
  return {
    cartLineId: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    itemId: item.id,
    storeId: item.storeId,
    title: item.title,
    unitPriceUSD: item.priceUSD,
    quantity: cleanQty,
    customSpec,
    lineTotalUSD: calculateCustomizedLineTotal(item, cleanQty, customSpec),
  };
}

export function computeCustomizationFeeUSD(params: {
  item: MarketItem;
  mode: 'embroidery' | 'engraving' | null;
  hasText: boolean;
  giftWrap: boolean;
}): { customizationFeeUSD: number; giftWrapFeeUSD: number; totalExtraUSD: number } {
  const meta = params.item.judaicaMeta;
  let customizationFeeUSD = 0;
  if (params.mode === 'embroidery' && params.hasText) {
    customizationFeeUSD = meta?.embroideryBaseFeeUSD ?? 45;
  } else if (params.mode === 'engraving' && params.hasText) {
    customizationFeeUSD = meta?.engravingBaseFeeUSD ?? 30;
  }
  const giftWrapFeeUSD = params.giftWrap ? (meta?.giftWrapFeeUSD ?? 12) : 0;
  return {
    customizationFeeUSD,
    giftWrapFeeUSD,
    totalExtraUSD: customizationFeeUSD + giftWrapFeeUSD,
  };
}
