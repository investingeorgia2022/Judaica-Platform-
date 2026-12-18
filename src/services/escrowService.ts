import type {
  Currency,
  CustomProofStatus,
  EscrowBundleItem,
  EscrowDeal,
  EscrowStatus,
  InsuranceQuote,
  MarketItem,
} from '../types';

export function createEscrowDealFromItem(params: {
  item: MarketItem;
  buyerName: string;
  currency: Currency;
  discountUSD?: number;
  couponCode?: string;
  customBundleItem?: EscrowBundleItem;
  insuranceQuote?: InsuranceQuote;
}): EscrowDeal {
  const now = new Date().toISOString();
  const id = `ESC-${Math.floor(8842 + Math.random() * 1150)}`;
  const unitPlusCustom = params.customBundleItem
    ? params.customBundleItem.unitPriceUSD + (params.customBundleItem.customSpec?.additionalFeeUSD || 0)
    : params.item.priceUSD;
  const discount = Math.min(unitPlusCustom, params.discountUSD || 0);
  const finalAmount = Math.max(0, unitPlusCustom - discount);
  const hasCustomSpec = Boolean(params.customBundleItem?.customSpec);

  return {
    id,
    department: params.item.department,
    itemId: params.item.id,
    storeId: params.item.storeId,
    itemTitle: params.item.title,
    bundleItems: params.customBundleItem ? [params.customBundleItem] : undefined,
    buyerName: params.buyerName.trim() || 'VIP Buyer',
    sellerName: params.item.seller,
    amountUSD: finalAmount,
    discountUSD: discount > 0 ? discount : undefined,
    couponCode: params.couponCode,
    currencyAtPurchase: params.currency,
    status: 'inEscrow',
    customProofStatus: hasCustomSpec ? 'pending_proof' : 'not_required',
    hash: params.item.shortHash,
    insuranceQuote: params.insuranceQuote ?? {
      tier: finalAmount >= 1000 ? 'enhanced' : 'standard',
      region: 'israel_georgia',
      declaredValueUSD: finalAmount,
      premiumUSD: Math.max(8, Math.round(finalAmount * 0.015)),
      deductibleUSD: finalAmount >= 1000 ? 0 : 15,
      maxCoverageUSD: Math.max(500, finalAmount),
      carrierLabel: 'Simulated Insured Vault Courier',
      policyNumber: `INS-KV-${id.replace('ESC-', '')}`,
      isSimulated: true,
      estimatedDays: '3–6 business days',
    },
    createdAt: now,
    updatedAt: now,
    auditLog: [
      {
        timestamp: now,
        status: 'inEscrow',
        note: params.couponCode
          ? `Escrow created with promo ${params.couponCode} (-$${discount} USD). Funds locked.`
          : 'Escrow created in local simulated vault. Funds locked awaiting fulfillment.',
        actor: params.buyerName.trim() || 'VIP Buyer',
      },
    ],
  };
}

export function createEscrowDealFromCart(params: {
  cartItems: {
    itemId: string;
    storeId: string;
    title: string;
    unitPriceUSD: number;
    quantity: number;
    customSpec?: EscrowBundleItem['customSpec'];
    lineTotalUSD: number;
  }[];
  buyerName: string;
  currency: Currency;
  subtotalUSD: number;
  discountUSD: number;
  couponCode?: string;
  insuranceQuote?: InsuranceQuote;
}): EscrowDeal {
  const now = new Date().toISOString();
  const id = `ESC-${Math.floor(8842 + Math.random() * 1150)}`;
  const finalAmount = Math.max(0, params.subtotalUSD - params.discountUSD);
  const hasCustom = params.cartItems.some((c) => Boolean(c.customSpec));
  const firstItem = params.cartItems[0];
  const bundleTitle =
    params.cartItems.length === 1
      ? `${firstItem.title}${firstItem.quantity > 1 ? ` ×${firstItem.quantity}` : ''}`
      : `${firstItem.title} + ${params.cartItems.length - 1} more Judaica items`;

  return {
    id,
    department: 'judaica',
    itemId: firstItem.itemId,
    storeId: firstItem.storeId,
    itemTitle: bundleTitle,
    bundleItems: params.cartItems.map((c) => ({
      itemId: c.itemId,
      title: c.title,
      qty: c.quantity,
      unitPriceUSD: c.unitPriceUSD,
      customSpec: c.customSpec,
    })),
    buyerName: params.buyerName.trim() || 'VIP Buyer',
    sellerName: 'Sofer Yerushalayim Gallery',
    amountUSD: finalAmount,
    discountUSD: params.discountUSD > 0 ? params.discountUSD : undefined,
    couponCode: params.couponCode,
    currencyAtPurchase: params.currency,
    status: 'inEscrow',
    customProofStatus: hasCustom ? 'pending_proof' : 'not_required',
    hash: `0x${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 6)}`,
    insuranceQuote: params.insuranceQuote ?? {
      tier: finalAmount >= 1000 ? 'enhanced' : 'standard',
      region: 'israel_georgia',
      declaredValueUSD: finalAmount,
      premiumUSD: Math.max(12, Math.round(finalAmount * 0.015)),
      deductibleUSD: finalAmount >= 1000 ? 0 : 15,
      maxCoverageUSD: Math.max(500, finalAmount),
      carrierLabel: 'Simulated Insured Judaica Parcel',
      policyNumber: `INS-KV-${id.replace('ESC-', '')}`,
      isSimulated: true,
      estimatedDays: '3–7 business days',
    },
    createdAt: now,
    updatedAt: now,
    auditLog: [
      {
        timestamp: now,
        status: 'inEscrow',
        note: `Judaica bundle checkout (${params.cartItems.length} line(s)) locked in simulated escrow.${
          params.couponCode ? ` Coupon ${params.couponCode} applied.` : ''
        }`,
        actor: params.buyerName.trim() || 'VIP Buyer',
      },
    ],
  };
}

export function transitionEscrowDealStatus(
  deal: EscrowDeal,
  nextStatus: EscrowStatus,
  actor: string,
  note: string,
  extras?: { trackingCode?: string; disputeReason?: string; insuranceQuote?: InsuranceQuote; disputeCaseId?: string }
): EscrowDeal {
  const now = new Date().toISOString();
  return {
    ...deal,
    status: nextStatus,
    trackingCode: extras?.trackingCode ?? deal.trackingCode,
    disputeReason: extras?.disputeReason ?? deal.disputeReason,
    insuranceQuote: extras?.insuranceQuote ?? deal.insuranceQuote,
    disputeCaseId: extras?.disputeCaseId ?? deal.disputeCaseId,
    updatedAt: now,
    auditLog: [
      ...deal.auditLog,
      {
        timestamp: now,
        status: nextStatus,
        note,
        actor,
      },
    ],
  };
}

export function advanceCustomProofStatus(
  deal: EscrowDeal,
  nextProofStatus: CustomProofStatus,
  actor: string
): EscrowDeal {
  const now = new Date().toISOString();
  return {
    ...deal,
    customProofStatus: nextProofStatus,
    updatedAt: now,
    auditLog: [
      ...deal.auditLog,
      {
        timestamp: now,
        status: deal.status,
        note: `Custom personalization workflow updated to: ${nextProofStatus}`,
        actor,
      },
    ],
  };
}

export function doesDealRequireMultiSig(deal: EscrowDeal): boolean {
  return Boolean(
    deal.gabbaiMultiSig?.required ||
      (deal.amountUSD >= 1000 && deal.status !== 'completed' && deal.status !== 'refunded')
  );
}

export function assignInspectorToDeal(
  deal: EscrowDeal,
  inspectorId: string,
  inspectorName: string,
  actor: string
): EscrowDeal {
  const now = new Date().toISOString();
  return {
    ...deal,
    assignedInspectorId: inspectorId,
    updatedAt: now,
    auditLog: [
      ...deal.auditLog,
      {
        timestamp: now,
        status: deal.status,
        note: `Independent inspector assigned (${inspectorName} · ${inspectorId}) after COI clearance.`,
        actor,
      },
    ],
  };
}
