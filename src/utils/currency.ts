import type { Currency } from '../types';

export interface CurrencyConfig {
  code: Currency;
  symbol: string;
  fallbackRateFromUSD: number;
  decimals: number;
}

/**
 * Configurable prototype fallback rates.
 * Explicitly marked as fallback demo rates (not live FX quotes).
 */
export const CURRENCY_CONFIG: Record<Currency, CurrencyConfig> = {
  USD: {
    code: 'USD',
    symbol: '$',
    fallbackRateFromUSD: 1,
    decimals: 0,
  },
  ILS: {
    code: 'ILS',
    symbol: '₪',
    fallbackRateFromUSD: 3.65,
    decimals: 0,
  },
  GEL: {
    code: 'GEL',
    symbol: '₾',
    fallbackRateFromUSD: 2.75,
    decimals: 0,
  },
};

let activeRates: Record<Currency, number> = {
  USD: CURRENCY_CONFIG.USD.fallbackRateFromUSD,
  ILS: CURRENCY_CONFIG.ILS.fallbackRateFromUSD,
  GEL: CURRENCY_CONFIG.GEL.fallbackRateFromUSD,
};

let usingLiveRates = false;

export async function fetchLiveRates(): Promise<{
  rates: Record<Currency, number>;
  isLive: boolean;
}> {
  const endpoint = import.meta.env.VITE_FX_API_URL as string | undefined;
  if (!endpoint) {
    usingLiveRates = false;
    return { rates: { ...activeRates }, isLive: false };
  }

  try {
    const res = await fetch(endpoint);
    if (!res.ok) throw new Error('FX endpoint failed');
    const data = (await res.json()) as { rates?: Partial<Record<Currency, number>> };
    if (data?.rates?.ILS && data?.rates?.GEL) {
      activeRates = {
        USD: 1,
        ILS: Number(data.rates.ILS) || CURRENCY_CONFIG.ILS.fallbackRateFromUSD,
        GEL: Number(data.rates.GEL) || CURRENCY_CONFIG.GEL.fallbackRateFromUSD,
      };
      usingLiveRates = true;
    }
  } catch {
    usingLiveRates = false;
  }

  return { rates: { ...activeRates }, isLive: usingLiveRates };
}

export function isLiveFxEnabled(): boolean {
  return usingLiveRates;
}

export function convertFromUSD(amountUSD: number, currency: Currency): number {
  const rate = activeRates[currency] ?? CURRENCY_CONFIG[currency].fallbackRateFromUSD;
  return amountUSD * rate;
}

export function formatMoneyFromUSD(
  amountUSD: number,
  currency: Currency,
  options?: { showDecimals?: boolean }
): string {
  const cfg = CURRENCY_CONFIG[currency];
  const converted = convertFromUSD(amountUSD, currency);
  const decimals = options?.showDecimals ? 2 : cfg.decimals;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(converted);

  return `${cfg.symbol}${formatted}`;
}

export function getCurrencyRateLabel(currency: Currency): string {
  const rate = activeRates[currency] ?? CURRENCY_CONFIG[currency].fallbackRateFromUSD;
  return `1 USD = ${rate.toFixed(2)} ${currency}`;
}
