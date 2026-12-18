import { useEffect, useState } from 'react';
import { Eye, Gift, ShieldCheck, Sparkles, X } from 'lucide-react';
import type {
  Currency,
  CustomFieldDefinition,
  FabricColor,
  JudaicaCustomSpec,
  Language,
  MarketItem,
  MediaAsset,
  PersonalizationFontStyle,
  ThreadColor,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { formatMoneyFromUSD } from '../utils/currency';
import { computeCustomizationFeeUSD } from '../services/judaicaService';
import { ItemVisualFrame, ResolvedAssetImage } from './ArtworkRenderer';
import { DynamicFieldRenderer } from './DynamicFieldRenderer';

interface PersonalizationStudioProps {
  item: MarketItem | null;
  onClose: () => void;
  t: TranslationDict;
  language: Language;
  currency: Currency;
  mediaAssets: MediaAsset[];
  storeSchemaFields?: CustomFieldDefinition[];
  onAddToBag: (item: MarketItem, customSpec?: JudaicaCustomSpec) => void;
  onBuyNowEscrow: (item: MarketItem, customSpec?: JudaicaCustomSpec) => void;
  onInspectArVr?: (item: MarketItem) => void;
}

const FABRIC_SWATCHES: { id: FabricColor; bg: string }[] = [
  { id: 'navy', bg: '#1e3a8a' },
  { id: 'burgundy', bg: '#6b1d2f' },
  { id: 'ivory', bg: '#f5f0e1' },
  { id: 'emerald', bg: '#064e3b' },
  { id: 'obsidian', bg: '#0f172a' },
];

const THREAD_SWATCHES: { id: ThreadColor; color: string }[] = [
  { id: 'gold', color: '#fbbf24' },
  { id: 'silver', color: '#e2e8f0' },
  { id: 'white', color: '#ffffff' },
  { id: 'royal_blue', color: '#60a5fa' },
];

export function PersonalizationStudio({
  item,
  onClose,
  t,
  language,
  currency,
  mediaAssets,
  storeSchemaFields = [],
  onAddToBag,
  onBuyNowEscrow,
  onInspectArVr,
}: PersonalizationStudioProps) {
  const allowed = item?.judaicaMeta?.customizationAllowed || 'none';
  const defaultMode: 'embroidery' | 'engraving' =
    allowed === 'engraving' ? 'engraving' : 'embroidery';

  const [mode, setMode] = useState<'embroidery' | 'engraving'>(defaultMode);
  const [fabricColor, setFabricColor] = useState<FabricColor>('navy');
  const [threadColor, setThreadColor] = useState<ThreadColor>('gold');
  const [dedicationText, setDedicationText] = useState('');
  const [fontStyle, setFontStyle] = useState<PersonalizationFontStyle>('classic_hebrew');
  const [customHeightCm, setCustomHeightCm] = useState<string>('');
  const [customDiameterCm, setCustomDiameterCm] = useState<string>('');
  const [customWidthCm, setCustomWidthCm] = useState<string>('');
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftCardMessage, setGiftCardMessage] = useState('');
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  useEffect(() => {
    if (!item) return;
    const nextAllowed = item.judaicaMeta?.customizationAllowed || 'none';
    setMode(nextAllowed === 'engraving' ? 'engraving' : 'embroidery');
    setDedicationText('');
    setGiftWrap(false);
    setGiftCardMessage('');
    setCustomHeightCm('');
    setCustomDiameterCm('');
    setCustomWidthCm('');
    setActivePhotoIdx(0);
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  const itemAssets = mediaAssets.filter((a) => item.mediaAssetIds.includes(a.id));
  const activeAsset = itemAssets[activePhotoIdx];

  const hasCustomContent =
    allowed !== 'none' &&
    (dedicationText.trim().length > 0 ||
      Boolean(customHeightCm) ||
      Boolean(customDiameterCm) ||
      Boolean(customWidthCm));

  const feeCalc = computeCustomizationFeeUSD({
    item,
    mode: allowed === 'none' ? null : mode,
    hasText: hasCustomContent,
    giftWrap,
  });

  const lineTotalUSD = item.priceUSD + feeCalc.totalExtraUSD;

  function buildCustomSpec(): JudaicaCustomSpec | undefined {
    if (!hasCustomContent && !giftWrap) return undefined;
    return {
      mode,
      dedicationText: dedicationText.trim(),
      fontStyle,
      fabricColor: mode === 'embroidery' ? fabricColor : undefined,
      threadColor: mode === 'embroidery' ? threadColor : undefined,
      customHeightCm: customHeightCm ? Number(customHeightCm) : undefined,
      customDiameterCm: customDiameterCm ? Number(customDiameterCm) : undefined,
      customWidthCm: customWidthCm ? Number(customWidthCm) : undefined,
      giftWrap,
      giftCardMessage: giftWrap ? giftCardMessage.trim() : undefined,
      additionalFeeUSD: feeCalc.totalExtraUSD,
      estimatedLeadDays: item?.judaicaMeta?.leadTimeLabel || '5–10 days',
    };
  }

  const activeFabricHex =
    FABRIC_SWATCHES.find((f) => f.id === fabricColor)?.bg || '#1e3a8a';
  const activeThreadHex =
    THREAD_SWATCHES.find((th) => th.id === threadColor)?.color || '#fbbf24';

  const fabricLabels: Record<FabricColor, string> = {
    navy: t.fabricNavy,
    burgundy: t.fabricBurgundy,
    ivory: t.fabricIvory,
    emerald: t.fabricEmerald,
    obsidian: t.fabricObsidian,
  };

  const threadLabels: Record<ThreadColor, string> = {
    gold: t.threadGold,
    silver: t.threadSilver,
    white: t.threadWhite,
    royal_blue: t.threadRoyalBlue,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-indigo-700">{t.studioTitle}</p>
            <h2 className="truncate text-lg font-semibold text-slate-950">{item.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 gap-6 overflow-y-auto p-6 lg:grid-cols-12">
          {/* Left Column: Gallery + Live SVG Plaque Preview */}
          <div className="space-y-4 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
              {itemAssets.length > 0 && activeAsset ? (
                <div className="h-52 w-full">
                  <ResolvedAssetImage asset={activeAsset} alt={item.title} />
                </div>
              ) : (
                <ItemVisualFrame item={item} mediaAssets={mediaAssets} className="h-52 w-full" />
              )}
            </div>
            {onInspectArVr && (
              <button
                type="button"
                onClick={() => onInspectArVr(item)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-950 py-2 text-xs font-semibold text-amber-300 hover:bg-slate-900"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{t.inspectBtn}</span>
              </button>
            )}

            {itemAssets.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {itemAssets.map((asset, idx) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 ${
                      idx === activePhotoIdx ? 'border-indigo-600' : 'border-transparent'
                    }`}
                  >
                    <ResolvedAssetImage asset={asset} alt={item.title} />
                  </button>
                ))}
              </div>
            )}

            {/* Live Dynamic SVG Plaque Preview */}
            {allowed !== 'none' && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>{t.livePreviewLabel}</span>
                  <span>
                    {mode === 'embroidery' ? t.studioEmbroideryMode : t.studioEngravingMode}
                  </span>
                </div>
                <svg viewBox="0 0 320 130" className="w-full rounded-xl shadow-inner">
                  <rect
                    width="320"
                    height="130"
                    rx="12"
                    fill={mode === 'embroidery' ? activeFabricHex : '#cbd5e1'}
                  />
                  <rect
                    x="10"
                    y="10"
                    width="300"
                    height="110"
                    rx="8"
                    fill="none"
                    stroke={mode === 'embroidery' ? activeThreadHex : '#475569'}
                    strokeWidth="1.5"
                    strokeDasharray={mode === 'embroidery' ? '4 2' : undefined}
                  />
                  <text
                    x="160"
                    y="62"
                    textAnchor="middle"
                    fill={
                      mode === 'embroidery'
                        ? activeThreadHex
                        : '#0f172a'
                    }
                    fontSize="16"
                    fontWeight="600"
                    fontFamily={
                      fontStyle === 'modern_sans'
                        ? 'Plus Jakarta Sans, Heebo, sans-serif'
                        : 'Cormorant Garamond, Heebo, serif'
                    }
                  >
                    {dedicationText.trim() || 'לע״נ · KedushaVault'}
                  </text>
                  <text
                    x="160"
                    y="92"
                    textAnchor="middle"
                    fill={
                      mode === 'embroidery'
                        ? fabricColor === 'ivory'
                          ? '#475569'
                          : '#cbd5e1'
                        : '#334155'
                    }
                    fontSize="10"
                  >
                    {customHeightCm || customWidthCm || customDiameterCm
                      ? `${customHeightCm || '-'} × ${customWidthCm || customDiameterCm || '-'} cm`
                      : item.dimensions}
                  </text>
                </svg>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-amber-600" />
                <span>{t.certifiedJudaicaBadge}</span>
              </div>
              <p>{item.certifierName}</p>
              {item.judaicaMeta?.hallmarkOrGrade && (
                <p className="text-slate-500">{item.judaicaMeta.hallmarkOrGrade}</p>
              )}
              <p className="pt-1 leading-relaxed">{item.description}</p>
            </div>

            {storeSchemaFields.length > 0 && item.customFieldValues && (
              <DynamicFieldRenderer
                t={t}
                language={language}
                currency={currency}
                fields={storeSchemaFields}
                values={item.customFieldValues}
                mode="display"
                includePrivate={false}
                mediaAssets={mediaAssets}
              />
            )}
          </div>

          {/* Right Column: Personalization Controls & Pricing */}
          <div className="space-y-4 lg:col-span-7">
            {allowed !== 'none' && (
              <>
                {allowed === 'both' && (
                  <div className="inline-flex rounded-xl bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => setMode('embroidery')}
                      className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
                        mode === 'embroidery' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      {t.studioEmbroideryMode}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('engraving')}
                      className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
                        mode === 'engraving' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      {t.studioEngravingMode}
                    </button>
                  </div>
                )}

                {mode === 'embroidery' && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t.studioFabricColor}
                      </label>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {FABRIC_SWATCHES.map((swatch) => (
                          <button
                            key={swatch.id}
                            type="button"
                            onClick={() => setFabricColor(swatch.id)}
                            title={fabricLabels[swatch.id]}
                            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs ${
                              fabricColor === swatch.id
                                ? 'border-indigo-600 bg-indigo-50 font-semibold text-indigo-900'
                                : 'border-slate-200 bg-white text-slate-700'
                            }`}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-slate-300"
                              style={{ backgroundColor: swatch.bg }}
                            />
                            <span>{fabricLabels[swatch.id]}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        {t.studioThreadColor}
                      </label>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {THREAD_SWATCHES.map((swatch) => (
                          <button
                            key={swatch.id}
                            type="button"
                            onClick={() => setThreadColor(swatch.id)}
                            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs ${
                              threadColor === swatch.id
                                ? 'border-indigo-600 bg-indigo-50 font-semibold text-indigo-900'
                                : 'border-slate-200 bg-white text-slate-700'
                            }`}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-slate-300"
                              style={{ backgroundColor: swatch.color }}
                            />
                            <span>{threadLabels[swatch.id]}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.studioDedicationText}
                  </label>
                  <input
                    type="text"
                    value={dedicationText}
                    onChange={(e) => setDedicationText(e.target.value)}
                    placeholder={t.studioDedicationPlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.studioFontStyle}
                  </label>
                  <div className="mt-1.5 grid grid-cols-3 gap-2">
                    {(
                      [
                        ['classic_hebrew', t.fontClassicHebrew],
                        ['traditional_script', t.fontTraditionalScript],
                        ['modern_sans', t.fontModernSans],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setFontStyle(id)}
                        className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                          fontStyle === id
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {mode === 'embroidery' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {t.studioCustomDimensions}
                    </label>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      <input
                        type="number"
                        min={1}
                        value={customHeightCm}
                        onChange={(e) => setCustomHeightCm(e.target.value)}
                        placeholder={t.heightCmLabel}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none"
                      />
                      <input
                        type="number"
                        min={1}
                        value={customDiameterCm}
                        onChange={(e) => setCustomDiameterCm(e.target.value)}
                        placeholder={t.diameterCmLabel}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none"
                      />
                      <input
                        type="number"
                        min={1}
                        value={customWidthCm}
                        onChange={(e) => setCustomWidthCm(e.target.value)}
                        placeholder={t.widthCmLabel}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Gift Wrap */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
              <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-semibold text-slate-800">
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <Gift className="h-4 w-4 text-amber-600" />
                  <span>{t.giftWrapLabel}</span>
                </span>
                <span className="font-mono-code tabular-nums" dir="ltr">
                  +{formatMoneyFromUSD(item.judaicaMeta?.giftWrapFeeUSD ?? 12, currency)}
                </span>
              </label>

              {giftWrap && (
                <input
                  type="text"
                  value={giftCardMessage}
                  onChange={(e) => setGiftCardMessage(e.target.value)}
                  placeholder={t.giftCardPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              )}
            </div>

            {/* Pricing Breakdown */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>{t.basePriceLabel}</span>
                <span className="tabular-nums" dir="ltr">
                  {formatMoneyFromUSD(item.priceUSD, currency)}
                </span>
              </div>
              {feeCalc.customizationFeeUSD > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>{t.customizationFeeLabel}</span>
                  <span className="tabular-nums" dir="ltr">
                    +{formatMoneyFromUSD(feeCalc.customizationFeeUSD, currency)}
                  </span>
                </div>
              )}
              {feeCalc.giftWrapFeeUSD > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>{t.giftWrapFeeLabel}</span>
                  <span className="tabular-nums" dir="ltr">
                    +{formatMoneyFromUSD(feeCalc.giftWrapFeeUSD, currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-950">
                <span>{t.lineTotalLabel}</span>
                <span className="tabular-nums" dir="ltr">
                  {formatMoneyFromUSD(lineTotalUSD, currency)}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {t.leadTimeLabel}: {item.judaicaMeta?.leadTimeLabel || '2–4 days'} · {t.demoLabel}
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  onAddToBag(item, buildCustomSpec());
                  onClose();
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                <Sparkles className="h-4 w-4" />
                <span>{t.addCustomizedToBagBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onBuyNowEscrow(item, buildCustomSpec());
                  onClose();
                }}
                className="flex-1 rounded-xl border border-slate-300 bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                {t.buyCustomizedEscrowBtn}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
