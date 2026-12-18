import type { Currency, EscrowDeal, SplitPayoutConfig, VipAuctionLot } from '../types';

export interface SplitPayoutBreakdown {
  grossSaleUSD: number;
  magiahFeeUSD: number;
  consignmentUSD: number;
  platformFeeUSD: number;
  soferMakerPayoutUSD: number;
  autoMaaser10USD: number;
  netAfterMaaserUSD: number;
  deductionsCapped?: boolean;
}

export function computeSplitPayoutBreakdown(config: SplitPayoutConfig): SplitPayoutBreakdown {
  const gross = Math.max(0, Number.isFinite(config.grossSaleUSD) ? config.grossSaleUSD : 0);
  const rawMagiah = Math.max(0, Number.isFinite(config.magiahFeeUSD) ? config.magiahFeeUSD : 0);
  const rawConsignment =
    Math.round(
      ((gross * Math.max(0, Number.isFinite(config.consignmentPercent) ? config.consignmentPercent : 0)) /
        100) *
        100
    ) / 100;
  const rawPlatformFee =
    Math.round(
      ((gross *
        Math.max(0, Number.isFinite(config.platformFeePercent) ? config.platformFeePercent : 0)) /
        100) *
        100
    ) / 100;

  const magiah = Math.min(gross, Math.round(rawMagiah * 100) / 100);
  const remainingAfterMagiah = Math.max(0, Math.round((gross - magiah) * 100) / 100);
  const consignment = Math.min(remainingAfterMagiah, rawConsignment);
  const remainingAfterConsignment = Math.max(
    0,
    Math.round((remainingAfterMagiah - consignment) * 100) / 100
  );
  const platformFee = Math.min(remainingAfterConsignment, rawPlatformFee);

  const deductionsCapped =
    Math.round((rawMagiah + rawConsignment + rawPlatformFee) * 100) / 100 > gross;

  const soferMakerPayout = Math.max(
    0,
    Math.round((gross - magiah - consignment - platformFee) * 100) / 100
  );
  const autoMaaser10 = config.includeAutoMaaser10
    ? Math.round(soferMakerPayout * 0.1 * 100) / 100
    : 0;
  const netAfterMaaser = Math.max(
    0,
    Math.round((soferMakerPayout - autoMaaser10) * 100) / 100
  );

  return {
    grossSaleUSD: gross,
    magiahFeeUSD: magiah,
    consignmentUSD: consignment,
    platformFeeUSD: platformFee,
    soferMakerPayoutUSD: soferMakerPayout,
    autoMaaser10USD: autoMaaser10,
    netAfterMaaserUSD: netAfterMaaser,
    deductionsCapped,
  };
}

export function createEscrowFromAcceptedAuction(params: {
  lot: VipAuctionLot;
  agreedAmountUSD: number;
  buyerName: string;
  currency: Currency;
}): EscrowDeal {
  const now = new Date().toISOString();
  const id = `ESC-${Math.floor(8900 + Math.random() * 1090)}`;
  const highValue = params.agreedAmountUSD >= 1000;

  return {
    id,
    department: params.lot.itemId.startsWith('JD') ? 'judaica' : 'stam',
    itemId: params.lot.itemId,
    storeId: params.lot.sellerId || 'store-1',
    itemTitle: `${params.lot.title} (${params.lot.id})`,
    buyerName: params.buyerName.trim() || 'VIP Bidder',
    sellerName: params.lot.sellerName,
    amountUSD: params.agreedAmountUSD,
    currencyAtPurchase: params.currency,
    status: 'inEscrow',
    customProofStatus: 'not_required',
    hash: `0xauc${params.lot.id.toLowerCase().replace(/[^a-z0-9]/g, '')}99`,
    gabbaiMultiSig: highValue
      ? { required: true, thresholdUSD: 1000 }
      : undefined,
    createdAt: now,
    updatedAt: now,
    auditLog: [
      {
        timestamp: now,
        status: 'inEscrow',
        note: `VIP Auction / Offer accepted at $${params.agreedAmountUSD} USD (${params.lot.mode} mode). Funds locked in escrow.`,
        actor: params.buyerName.trim() || 'VIP Bidder',
      },
    ],
  };
}
