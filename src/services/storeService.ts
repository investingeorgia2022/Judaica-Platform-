import { DEMO_BASELINE_METRICS } from '../data/seedData';
import type {
  Department,
  EscrowDeal,
  InventoryStatus,
  JudaicaMaterial,
  JudaicaTradition,
  MarketItem,
  StoreCoupon,
  StoreProfile,
} from '../types';
import { formatShortHash, sha256Hex } from '../utils/crypto';
import { getGroupForJudaicaCategory } from './judaicaService';

export interface CouponValidationResult {
  valid: boolean;
  coupon?: StoreCoupon;
  discountUSD: number;
  errorType?: 'invalid' | 'min_order';
}

export function validateAndComputeCoupon(
  coupons: StoreCoupon[],
  rawCode: string,
  subtotalUSD: number
): CouponValidationResult {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, discountUSD: 0, errorType: 'invalid' };
  }
  const coupon = coupons.find(
    (c) =>
      c.code.toUpperCase() === normalized &&
      c.active &&
      c.usedCount < c.maxUses &&
      new Date(c.expiresAt).getTime() >= Date.now() - 86400000
  );
  if (!coupon) {
    return { valid: false, discountUSD: 0, errorType: 'invalid' };
  }
  if (subtotalUSD < coupon.minOrderUSD) {
    return { valid: false, coupon, discountUSD: 0, errorType: 'min_order' };
  }
  const discountUSD =
    coupon.type === 'percent'
      ? Math.round((subtotalUSD * coupon.value) / 100)
      : Math.min(subtotalUSD, coupon.value);

  return {
    valid: true,
    coupon,
    discountUSD,
  };
}

export interface CreateOrUpdateItemInput {
  id?: string;
  department: Department;
  title: string;
  category: string;
  priceUSD: number;
  stockQty: number;
  dimensions: string;
  description: string;
  certifierName: string;
  scriptStyle?: string;
  material?: JudaicaMaterial;
  tradition?: JudaicaTradition;
  madeToOrder?: boolean;
  leadTimeLabel?: string;
  customizationAllowed?: 'none' | 'embroidery' | 'engraving' | 'both';
  embroideryBaseFeeUSD?: number;
  engravingBaseFeeUSD?: number;
  status: InventoryStatus;
  mediaAssetIds: string[];
  customTypeId?: string;
  customFieldValues?: Record<string, unknown>;
}

export async function createMarketItemFromStore(
  input: CreateOrUpdateItemInput,
  store: StoreProfile
): Promise<MarketItem> {
  const prefix = input.department === 'stam' ? 'KV' : 'JD';
  const id = input.id || `${prefix}-${Math.floor(300 + Math.random() * 699)}`;
  const nowIso = new Date().toISOString();
  const digest = await sha256Hex(
    `${id}:${input.title}:${input.department}:${input.priceUSD}:${store.id}:${nowIso}`
  );
  const fullHash = `0x${digest}`;
  const shortHash = formatShortHash(digest);

  const isStam = input.department === 'stam';
  const group = getGroupForJudaicaCategory(input.category);

  return {
    id,
    sku: `${isStam ? 'STAM' : 'JDC'}-${id}`,
    department: input.department,
    storeId: store.id,
    title: input.title.trim(),
    seller: store.name,
    sellerVerified: store.verified,
    category: input.category,
    scriptStyle: isStam ? input.scriptStyle || 'Beit Yosef' : undefined,
    dimensions: input.dimensions.trim() || 'Standard',
    priceUSD: Math.max(1, Number(input.priceUSD) || 0),
    stockQty: Math.max(0, Number(input.stockQty) || 0),
    mediaAssetIds: [...input.mediaAssetIds],
    hash: fullHash,
    shortHash,
    certified: true,
    certifierName: input.certifierName.trim() || store.credentialLabel,
    certificateKind: isStam ? 'stam_kashrut' : 'judaica_artisan_hallmark',
    inspectionDate: nowIso.slice(0, 10),
    description: input.description.trim(),
    status: input.status,
    customTypeId: input.customTypeId || undefined,
    customFieldValues: input.customFieldValues,
    judaicaMeta: isStam
      ? undefined
      : {
          group,
          material: input.material || 'sterling_925',
          hallmarkOrGrade: `${input.material || 'sterling_925'} (Store Verified Demo)`,
          tradition: input.tradition || 'modern_universal',
          madeToOrder: Boolean(input.madeToOrder),
          leadTimeLabel: input.leadTimeLabel || (input.madeToOrder ? '14–21 days' : '2–4 days'),
          customizationAllowed: input.customizationAllowed || 'none',
          embroideryBaseFeeUSD: input.embroideryBaseFeeUSD ?? 45,
          engravingBaseFeeUSD: input.engravingBaseFeeUSD ?? 30,
          giftWrapFeeUSD: 14,
          artworkVariant: 'judaica_generic',
        },
    provenance: [
      {
        id: `prov-${Date.now()}`,
        timestamp: nowIso,
        actor: store.name,
        action: isStam
          ? 'STaM Listing & Hash Sealed'
          : 'Judaica Artisan Listing & Provenance Logged',
        notes: `Published via Store Dashboard with ${input.mediaAssetIds.length} verified media asset(s).`,
        hash: shortHash,
      },
    ],
  };
}

export interface StoreFinancialSummary {
  grossVolumeUSD: number;
  stamGrossUSD: number;
  judaicaGrossUSD: number;
  serviceGrossUSD: number;
  heldInEscrowUSD: number;
  availableNetPayoutUSD: number;
  platformFeesUSD: number;
  pendingCustomProofsCount: number;
  ledgerRows: {
    dealId: string;
    date: string;
    itemTitle: string;
    department: string;
    grossUSD: number;
    discountUSD: number;
    feeUSD: number;
    netUSD: number;
    status: EscrowDeal['status'];
  }[];
}

export function computeStoreFinancials(
  deals: EscrowDeal[],
  platformFeePercent: number
): StoreFinancialSummary {
  const feeRate = Math.max(0, Math.min(25, platformFeePercent)) / 100;

  let completedLiveGross = 0;
  let stamLive = 0;
  let judaicaLive = 0;
  let serviceLive = 0;
  let heldInEscrowUSD = 0;
  let completedNetPayout = 0;
  let platformFeesUSD = 0;
  let pendingCustomProofsCount = 0;

  const ledgerRows = deals.map((deal) => {
    const gross = deal.amountUSD + (deal.discountUSD || 0);
    const discount = deal.discountUSD || 0;
    const fee = Math.round(deal.amountUSD * feeRate * 100) / 100;
    const net = Math.round((deal.amountUSD - fee) * 100) / 100;

    if (deal.customProofStatus === 'pending_proof') {
      pendingCustomProofsCount += 1;
    }

    if (deal.status === 'completed') {
      completedLiveGross += deal.amountUSD;
      completedNetPayout += net;
      platformFeesUSD += fee;
      if (deal.department === 'stam') stamLive += deal.amountUSD;
      else if (deal.department === 'service') serviceLive += deal.amountUSD;
      else judaicaLive += deal.amountUSD;
    } else if (
      deal.status === 'inEscrow' ||
      deal.status === 'shipped' ||
      deal.status === 'inspection' ||
      deal.status === 'disputed'
    ) {
      heldInEscrowUSD += deal.amountUSD;
    }

    return {
      dealId: deal.id,
      date: deal.createdAt.slice(0, 10),
      itemTitle: deal.itemTitle,
      department: deal.department,
      grossUSD: gross,
      discountUSD: discount,
      feeUSD: fee,
      netUSD: deal.status === 'refunded' ? 0 : net,
      status: deal.status,
    };
  });

  const baselineFee = Math.round(DEMO_BASELINE_METRICS.sellerHistoricalVolumeUSD * feeRate);
  const grossVolumeUSD = DEMO_BASELINE_METRICS.sellerHistoricalVolumeUSD + completedLiveGross;
  const stamGrossUSD = DEMO_BASELINE_METRICS.sellerStamShareUSD + stamLive;
  const judaicaGrossUSD = DEMO_BASELINE_METRICS.sellerJudaicaShareUSD + judaicaLive;
  const availableNetPayoutUSD =
    DEMO_BASELINE_METRICS.sellerHistoricalVolumeUSD - baselineFee + completedNetPayout;

  return {
    grossVolumeUSD,
    stamGrossUSD,
    judaicaGrossUSD,
    serviceGrossUSD: serviceLive,
    heldInEscrowUSD,
    availableNetPayoutUSD,
    platformFeesUSD: baselineFee + platformFeesUSD,
    pendingCustomProofsCount,
    ledgerRows,
  };
}
