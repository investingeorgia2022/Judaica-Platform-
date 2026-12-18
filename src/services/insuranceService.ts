import type { InsuranceQuote, InsuranceTier, ShippingRegion } from '../types';

export interface CalculateInsuranceParams {
  declaredValueUSD: number;
  region: ShippingRegion;
  tier: InsuranceTier;
  seedRef?: string;
}

const REGION_CONFIG: Record<
  ShippingRegion,
  { baseRate: number; estimatedDays: string; label: string }
> = {
  domestic_il: {
    baseRate: 0.008,
    estimatedDays: '1–2 business days',
    label: 'Domestic Israel Insured',
  },
  israel_georgia: {
    baseRate: 0.015,
    estimatedDays: '3–6 business days',
    label: 'Israel ↔ Georgia Priority Air',
  },
  israel_us_eu: {
    baseRate: 0.018,
    estimatedDays: '4–8 business days',
    label: 'Israel ↔ US / EU Express',
  },
  international: {
    baseRate: 0.022,
    estimatedDays: '5–10 business days',
    label: 'Global Specialty Parcel',
  },
};

const TIER_CONFIG: Record<
  InsuranceTier,
  { multiplier: number; carrierSuffix: string; minPremium: number }
> = {
  standard: {
    multiplier: 1.0,
    carrierSuffix: 'Standard Insured Parcel (Demo)',
    minPremium: 8,
  },
  enhanced: {
    multiplier: 1.45,
    carrierSuffix: 'Enhanced Fine-Artifact · Climate Advisory (Demo)',
    minPremium: 16,
  },
  vault_door_to_door: {
    multiplier: 2.1,
    carrierSuffix: 'Vault Door-to-Door Signature Courier (Demo)',
    minPremium: 35,
  },
};

function makeDemoPolicyRef(seedRef: string | undefined, value: number, region: ShippingRegion): string {
  const raw = `${seedRef || 'KV'}:${Math.round(value)}:${region}`;
  let acc = 1041;
  for (let i = 0; i < raw.length; i++) {
    acc = (acc * 31 + raw.charCodeAt(i)) % 9000;
  }
  const num = 1000 + acc;
  return `INS-KV-${num}`;
}

export function calculateInsuranceQuote(params: CalculateInsuranceParams): InsuranceQuote {
  const declared = Math.max(10, Math.round(params.declaredValueUSD));
  const regionCfg = REGION_CONFIG[params.region] ?? REGION_CONFIG.israel_georgia;
  const tierCfg = TIER_CONFIG[params.tier] ?? TIER_CONFIG.standard;

  const rawPremium = declared * regionCfg.baseRate * tierCfg.multiplier;
  const premiumUSD = Math.max(tierCfg.minPremium, Math.round(rawPremium));

  let deductibleUSD = 0;
  if (params.tier === 'standard') {
    deductibleUSD = Math.max(15, Math.min(250, Math.round(declared * 0.02)));
  } else if (params.tier === 'enhanced') {
    deductibleUSD = declared >= 1000 ? 0 : 10;
  } else {
    deductibleUSD = 0;
  }

  const maxCoverageUSD =
    params.tier === 'standard' ? Math.min(declared, 5000) : declared;

  return {
    tier: params.tier,
    region: params.region,
    declaredValueUSD: declared,
    premiumUSD,
    deductibleUSD,
    maxCoverageUSD,
    carrierLabel: `${regionCfg.label} · ${tierCfg.carrierSuffix}`,
    policyNumber: makeDemoPolicyRef(params.seedRef, declared, params.region),
    isSimulated: true,
    estimatedDays: regionCfg.estimatedDays,
  };
}

/**
 * Clean integration seam for a licensed specialty cargo / parcel insurance API.
 * Falls back safely to deterministic illustrative demo calculations when no live API URL is configured.
 */
export async function fetchLiveInsuranceQuote(
  params: CalculateInsuranceParams
): Promise<InsuranceQuote> {
  const apiUrl = import.meta.env.VITE_INSURANCE_API_URL as string | undefined;
  if (apiUrl) {
    try {
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (res.ok) {
        const quote = (await res.json()) as InsuranceQuote;
        if (typeof quote.premiumUSD === 'number') {
          return quote;
        }
      }
    } catch {
      // Fallback safely to illustrative demo quote
    }
  }
  return calculateInsuranceQuote(params);
}
