import { useMemo, useState } from 'react';
import { ArrowRight, Calendar, ChevronDown, ChevronUp, Copy, Sparkles, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type {
  Department,
  MediaAsset,
  ObservanceRegion,
  StoreSeasonalBanner,
} from '../types';
import { getActiveSeasonalBanner } from '../services/holidayService';
import { ResolvedAssetImage } from './ArtworkRenderer';

interface SeasonalBannerProps {
  t: TranslationDict;
  banners: StoreSeasonalBanner[];
  mediaAssets: MediaAsset[];
  observanceRegion: ObservanceRegion;
  onNavigateTarget: (targetDept: Department | 'campaigns', targetCategory?: string) => void;
  onCopyCoupon: (code: string) => void;
  previewBannerId?: string | null;
}

export function SeasonalBanner({
  t,
  banners,
  mediaAssets,
  observanceRegion,
  onNavigateTarget,
  onCopyCoupon,
  previewBannerId,
}: SeasonalBannerProps) {
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [collapsed, setCollapsed] = useState(false);

  const active = useMemo(
    () =>
      getActiveSeasonalBanner({
        banners,
        region: observanceRegion,
        previewBannerId,
      }),
    [banners, observanceRegion, previewBannerId]
  );

  if (!active || dismissedIds.includes(active.banner.id)) {
    return null;
  }

  const { banner, holidayStatus } = active;
  const holidayTitle = t.holidayNames[holidayStatus.holiday.key] || holidayStatus.holiday.key;
  const customImageAsset = banner.customBannerAssetId
    ? mediaAssets.find((a) => a.id === banner.customBannerAssetId)
    : undefined;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-r ${holidayStatus.holiday.accentTheme} text-white shadow-sm`}
    >
      {customImageAsset && (
        <div className="pointer-events-none absolute inset-0 opacity-20">
          <ResolvedAssetImage
            asset={customImageAsset}
            alt={banner.headline}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <div className="relative flex flex-col gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{holidayTitle}</span>
            </span>
            <span aria-hidden="true" className="text-slate-500">
              ·
            </span>
            <span className="inline-flex items-center gap-1 text-slate-200">
              <Calendar className="h-3.5 w-3.5 text-amber-300" />
              <span>{holidayStatus.holiday.hebrewDateLabel}</span>
            </span>
            <span aria-hidden="true" className="text-slate-500">
              ·
            </span>
            <span className="font-mono-code font-semibold text-amber-200 tabular-nums" dir="ltr">
              {holidayStatus.isInProgress
                ? t.holidayInProgressLabel
                : `${holidayStatus.daysUntil} ${t.daysUntilLabel}`}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
              aria-label="Toggle banner"
            >
              {collapsed ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronUp className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setDismissedIds((prev) => [...prev, banner.id])}
              className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
              aria-label={t.close}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {!collapsed && (
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="space-y-0.5">
              <h3 className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
                {banner.headline}
              </h3>
              <p className="text-xs text-slate-200 sm:text-sm">{banner.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {banner.couponCode && (
                <button
                  type="button"
                  onClick={() => onCopyCoupon(banner.couponCode!)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/40 bg-slate-950/60 px-3 py-1.5 font-mono-code text-xs font-semibold text-amber-200 hover:bg-slate-900"
                  dir="ltr"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{banner.couponCode}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  onNavigateTarget(banner.targetDepartment, banner.targetCategory)
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-300"
              >
                <span>{banner.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
