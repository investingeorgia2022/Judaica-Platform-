import type {
  BusinessChannel,
  BusinessRole,
  BusinessTransaction,
  EscrowDeal,
  MarketItem,
  ResellerInventoryLot,
  StoreCoupon,
  TorahCampaign,
} from '../types';

export interface RolePnlSummary {
  role: BusinessRole;
  grossRevenueUSD: number;
  directCostsUSD: number;
  feesDiscountsUSD: number;
  realizedNetProfitUSD: number;
  marginPercent: number;
  transactions: BusinessTransaction[];
  channelBreakdown: { channel: BusinessChannel; revenueUSD: number; percent: number }[];
  trendPoints: { label: string; revenueUSD: number; netUSD: number }[];
}

export function syncOrdersToLedger(params: {
  deals: EscrowDeal[];
  items: MarketItem[];
  torahCampaigns: TorahCampaign[];
  platformFeePercent: number;
  excludeNonProfitTorahFund?: boolean;
}): BusinessTransaction[] {
  const dealTxs: BusinessTransaction[] = params.deals
    .filter((d) => d.status !== 'refunded')
    .map((deal) => {
      const matchedItem = params.items.find((i) => i.id === deal.itemId);
      const costBasis = matchedItem?.costBasisUSD ?? Math.round(deal.amountUSD * 0.62);
      const feeUSD = Math.round((deal.amountUSD * params.platformFeePercent) / 100);
      const discountUSD = deal.discountUSD || 0;
      const netProfitUSD = Math.max(0, deal.amountUSD - costBasis - feeUSD);

      return {
        id: `sync-${deal.id}`,
        role: 'store' as BusinessRole,
        kind: 'sale',
        title: `${deal.itemTitle} (${deal.id})`,
        department: deal.department === 'service' ? 'service' : deal.department,
        channel: deal.couponCode ? 'storefront' : 'marketplace',
        grossUSD: deal.amountUSD + discountUSD,
        directCostUSD: costBasis,
        feeOrDiscountUSD: feeUSD + discountUSD,
        netProfitUSD,
        couponCode: deal.couponCode,
        dateISO: deal.createdAt.slice(0, 10),
        notes: `Live synced Escrow order (${deal.status})`,
      };
    });

  const torahTxs: BusinessTransaction[] = params.excludeNonProfitTorahFund
    ? []
    : params.torahCampaigns.flatMap((c) =>
        c.donorWall
          .filter((d) => d.confirmationStatus === 'confirmed')
          .map((donor) => ({
            id: `sync-torah-${donor.id}`,
            role: 'store' as BusinessRole,
            kind: 'sale' as const,
            title: `${c.title} · ${donor.certificateId}`,
            department: 'torah_fund' as const,
            channel: 'storefront' as const,
            grossUSD: donor.totalUSD,
            directCostUSD: Math.round(donor.totalUSD * 0.45),
            feeOrDiscountUSD: 0,
            netProfitUSD: Math.round(donor.totalUSD * 0.55),
            dateISO: donor.createdAt.slice(0, 10),
            notes: 'Confirmed Sefer Torah sponsorship net margin',
          }))
      );

  return [...dealTxs, ...torahTxs];
}

export function computeRolePnlSummary(params: {
  role: BusinessRole;
  manualTransactions: BusinessTransaction[];
  deals: EscrowDeal[];
  items: MarketItem[];
  torahCampaigns: TorahCampaign[];
  platformFeePercent: number;
  excludeNonProfitTorahFund?: boolean;
}): RolePnlSummary {
  const liveSynced =
    params.role === 'store'
      ? syncOrdersToLedger({
          deals: params.deals,
          items: params.items,
          torahCampaigns: params.torahCampaigns,
          platformFeePercent: params.platformFeePercent,
          excludeNonProfitTorahFund: params.excludeNonProfitTorahFund,
        })
      : [];

  const roleTxs = [
    ...params.manualTransactions.filter(
      (t) =>
        t.role === params.role &&
        (!params.excludeNonProfitTorahFund || t.department !== 'torah_fund')
    ),
    ...liveSynced,
  ].sort((a, b) => b.dateISO.localeCompare(a.dateISO));

  const grossRevenueUSD = roleTxs.reduce((acc, t) => acc + t.grossUSD, 0);
  const directCostsUSD = roleTxs.reduce((acc, t) => acc + t.directCostUSD, 0);
  const feesDiscountsUSD = roleTxs.reduce((acc, t) => acc + t.feeOrDiscountUSD, 0);
  const realizedNetProfitUSD = roleTxs.reduce((acc, t) => acc + t.netProfitUSD, 0);
  const marginPercent =
    grossRevenueUSD > 0 ? Math.round((realizedNetProfitUSD / grossRevenueUSD) * 1000) / 10 : 0;

  const channels: BusinessChannel[] = ['marketplace', 'storefront', 'direct_offline', 'ai_bot'];
  const channelBreakdown = channels.map((ch) => {
    const rev = roleTxs
      .filter((t) => t.channel === ch && t.grossUSD > 0)
      .reduce((acc, t) => acc + t.grossUSD, 0);
    return {
      channel: ch,
      revenueUSD: rev,
      percent: grossRevenueUSD > 0 ? Math.round((rev / grossRevenueUSD) * 100) : 0,
    };
  });

  // 6-period trend curve reflecting live numbers cleanly on latest bucket
  const baseScale = params.role === 'sofer' ? 680 : params.role === 'store' ? 1450 : 520;
  const trendPoints = [
    { label: 'M-5', revenueUSD: Math.round(baseScale * 0.85), netUSD: Math.round(baseScale * 0.36) },
    { label: 'M-4', revenueUSD: Math.round(baseScale * 1.02), netUSD: Math.round(baseScale * 0.44) },
    { label: 'M-3', revenueUSD: Math.round(baseScale * 0.94), netUSD: Math.round(baseScale * 0.4) },
    { label: 'M-2', revenueUSD: Math.round(baseScale * 1.18), netUSD: Math.round(baseScale * 0.51) },
    { label: 'M-1', revenueUSD: Math.round(baseScale * 1.12), netUSD: Math.round(baseScale * 0.49) },
    {
      label: 'Live',
      revenueUSD: grossRevenueUSD,
      netUSD: Math.max(0, realizedNetProfitUSD),
    },
  ];

  return {
    role: params.role,
    grossRevenueUSD,
    directCostsUSD,
    feesDiscountsUSD,
    realizedNetProfitUSD,
    marginPercent,
    transactions: roleTxs,
    channelBreakdown,
    trendPoints,
  };
}

export function computeCombinedNetProfitAllRoles(params: {
  manualTransactions: BusinessTransaction[];
  deals: EscrowDeal[];
  items: MarketItem[];
  torahCampaigns: TorahCampaign[];
  platformFeePercent: number;
}): {
  totalNetProfitUSD: number;
  byRole: Record<BusinessRole, number>;
  nonProfitTorahFundUSD: number;
} {
  const roles: BusinessRole[] = ['sofer', 'store', 'reseller'];
  const byRole: Record<BusinessRole, number> = { sofer: 0, store: 0, reseller: 0 };
  for (const r of roles) {
    byRole[r] = computeRolePnlSummary({
      ...params,
      role: r,
      excludeNonProfitTorahFund: true,
    }).realizedNetProfitUSD;
  }
  const nonProfitTorahFundUSD = params.torahCampaigns.reduce(
    (sum, camp) =>
      sum +
      camp.donorWall
        .filter((d) => d.confirmationStatus === 'confirmed')
        .reduce((acc, d) => acc + d.totalUSD, 0),
    0
  );
  return {
    totalNetProfitUSD: Math.max(0, byRole.sofer + byRole.store + byRole.reseller),
    byRole,
    nonProfitTorahFundUSD,
  };
}

export function computeResellerAnalytics(lots: ResellerInventoryLot[]) {
  const activeStock = lots.filter((l) => l.status === 'active_stock');
  const soldLots = lots.filter((l) => l.status === 'sold');

  const capitalTiedUpUSD = activeStock.reduce(
    (acc, l) =>
      acc +
      (l.ownershipType === 'owned' ? l.acquisitionCostUSD + l.restorationCheckCostUSD : l.restorationCheckCostUSD),
    0
  );

  const spreads = soldLots.map((l) => {
    const sold = l.soldPriceUSD ?? l.listedPriceUSD;
    const cost = l.acquisitionCostUSD + l.restorationCheckCostUSD;
    const spreadUSD = sold - cost;
    const marginPct = sold > 0 ? (spreadUSD / sold) * 100 : 0;
    const days =
      l.soldDateISO && l.acquiredDateISO
        ? Math.max(
            1,
            Math.round(
              (new Date(l.soldDateISO).getTime() - new Date(l.acquiredDateISO).getTime()) /
                (1000 * 60 * 60 * 24)
            )
          )
        : 18;
    return { spreadUSD, marginPct, days };
  });

  const avgMarginPct =
    spreads.length > 0
      ? Math.round((spreads.reduce((a, b) => a + b.marginPct, 0) / spreads.length) * 10) / 10
      : 0;
  const avgDaysToSell =
    spreads.length > 0
      ? Math.round(spreads.reduce((a, b) => a + b.days, 0) / spreads.length)
      : 0;

  return {
    activeCount: activeStock.length,
    soldCount: soldLots.length,
    capitalTiedUpUSD,
    avgMarginPct,
    avgDaysToSell,
  };
}

export function computeStoreMerchandisingInsights(
  items: MarketItem[],
  coupons: StoreCoupon[],
  transactions: BusinessTransaction[]
) {
  const lowStockItems = items.filter((i) => i.stockQty <= 2 && i.status !== 'sold');
  const slowMovingItems = items.filter((i) => i.stockQty >= 6);

  const skuLeaderboard = items
    .map((item) => {
      const cost = item.costBasisUSD ?? Math.round(item.priceUSD * 0.6);
      const marginUSD = item.priceUSD - cost;
      const marginPct = item.priceUSD > 0 ? Math.round((marginUSD / item.priceUSD) * 100) : 0;
      return { id: item.id, title: item.title, department: item.department, marginUSD, marginPct };
    })
    .sort((a, b) => b.marginPct - a.marginPct)
    .slice(0, 5);

  const couponRoi = coupons.map((c) => {
    const matchedTxs = transactions.filter(
      (t) => t.couponCode?.toUpperCase() === c.code.toUpperCase()
    );
    const revenueUSD =
      matchedTxs.reduce((a, b) => a + b.grossUSD, 0) + c.usedCount * Math.max(120, c.minOrderUSD);
    const discountEstimatedUSD =
      c.type === 'fixed_usd' ? c.usedCount * c.value : Math.round((revenueUSD * c.value) / 100);
    return {
      code: c.code,
      uses: c.usedCount,
      revenueUSD,
      discountEstimatedUSD,
      roiMultiple:
        discountEstimatedUSD > 0
          ? Math.round((revenueUSD / discountEstimatedUSD) * 10) / 10
          : 0,
    };
  });

  return { lowStockItems, slowMovingItems, skuLeaderboard, couponRoi };
}

export function exportMonthlyReport(summary: RolePnlSummary) {
  return {
    generatedAt: new Date().toISOString(),
    role: summary.role,
    grossRevenueUSD: summary.grossRevenueUSD,
    directCostsUSD: summary.directCostsUSD,
    feesDiscountsUSD: summary.feesDiscountsUSD,
    realizedNetProfitUSD: summary.realizedNetProfitUSD,
    marginPercent: summary.marginPercent,
    rowsCount: summary.transactions.length,
  };
}
