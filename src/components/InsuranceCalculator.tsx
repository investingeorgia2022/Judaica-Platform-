import { useEffect, useMemo, useState } from 'react';
import { ShieldCheck, Truck } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { Currency, InsuranceQuote, InsuranceTier, ShippingRegion } from '../types';
import { calculateInsuranceQuote } from '../services/insuranceService';
import { formatMoneyFromUSD } from '../utils/currency';

interface InsuranceCalculatorProps {
  t: TranslationDict;
  currency: Currency;
  declaredValueUSD: number;
  defaultRegion?: ShippingRegion;
  defaultTier?: InsuranceTier;
  seedRef?: string;
  compact?: boolean;
  onQuoteChange?: (quote: InsuranceQuote) => void;
}

const REGIONS: ShippingRegion[] = [
  'domestic_il',
  'israel_georgia',
  'israel_us_eu',
  'international',
];

const TIERS: InsuranceTier[] = ['standard', 'enhanced', 'vault_door_to_door'];

export function InsuranceCalculator({
  t,
  currency,
  declaredValueUSD,
  defaultRegion = 'israel_georgia',
  defaultTier,
  seedRef,
  compact = false,
  onQuoteChange,
}: InsuranceCalculatorProps) {
  const [region, setRegion] = useState<ShippingRegion>(defaultRegion);
  const [tier, setTier] = useState<InsuranceTier>(
    defaultTier ?? (declaredValueUSD >= 1000 ? 'enhanced' : 'standard')
  );

  const quote = useMemo(
    () =>
      calculateInsuranceQuote({
        declaredValueUSD,
        region,
        tier,
        seedRef,
      }),
    [declaredValueUSD, region, tier, seedRef]
  );

  useEffect(() => {
    onQuoteChange?.(quote);
  }, [quote, onQuoteChange]);

  const regionLabel = (r: ShippingRegion): string => {
    switch (r) {
      case 'domestic_il':
        return t.insCorridorDomestic;
      case 'israel_georgia':
        return t.insCorridorIlGeo;
      case 'israel_us_eu':
        return t.insCorridorIlUsEu;
      case 'international':
        return t.insCorridorIntl;
    }
  };

  const tierLabel = (tierKey: InsuranceTier): string => {
    switch (tierKey) {
      case 'standard':
        return t.insTierStandard;
      case 'enhanced':
        return t.insTierEnhanced;
      case 'vault_door_to_door':
        return t.insTierVault;
    }
  };

  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-slate-50/80 ${
        compact ? 'space-y-3 p-3.5' : 'space-y-4 p-4'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-indigo-600" />
          <h4 className="text-xs font-bold uppercase tracking-wide text-slate-800">
            {t.insTitle}
          </h4>
        </div>
        <span className="text-[11px] font-medium text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-md">
          {t.insIllustrativeBadge}
        </span>
      </div>

      {/* Corridor + Tier Controls */}
      <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            {t.insCorridorLabel}
          </label>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value as ShippingRegion)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:outline-none"
          >
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {regionLabel(r)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            {t.insTierLabel}
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {TIERS.map((tierOpt) => (
              <button
                key={tierOpt}
                type="button"
                onClick={() => setTier(tierOpt)}
                className={`rounded-xl border px-2 py-2 text-[11px] font-semibold transition-colors ${
                  tier === tierOpt
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                }`}
              >
                {tierLabel(tierOpt)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Itemized Breakdown */}
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs sm:grid-cols-4">
        <div>
          <div className="text-[11px] text-slate-500">{t.insDeclaredValue}</div>
          <div className="mt-0.5 font-semibold text-slate-900 tabular-nums" dir="ltr">
            {formatMoneyFromUSD(quote.declaredValueUSD, currency)}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-slate-500">{t.insPremium}</div>
          <div className="mt-0.5 font-bold text-indigo-700 tabular-nums" dir="ltr">
            {formatMoneyFromUSD(quote.premiumUSD, currency)}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-slate-500">{t.insDeductible}</div>
          <div className="mt-0.5 font-semibold text-slate-900 tabular-nums" dir="ltr">
            {formatMoneyFromUSD(quote.deductibleUSD, currency)}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-slate-500">{t.insMaxCoverage}</div>
          <div className="mt-0.5 font-semibold text-emerald-700 tabular-nums" dir="ltr">
            {formatMoneyFromUSD(quote.maxCoverageUSD, currency)}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <Truck className="h-3.5 w-3.5 text-slate-500" />
          <span>
            {t.insEstimatedDays}: <strong className="text-slate-800">{quote.estimatedDays}</strong>
          </span>
        </span>
        <span className="font-mono-code text-slate-500" dir="ltr">
          {t.insPolicyRef}: {quote.policyNumber}
        </span>
      </div>
    </div>
  );
}
