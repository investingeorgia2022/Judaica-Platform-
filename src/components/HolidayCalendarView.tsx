import { useMemo } from 'react';
import { Bot, Calendar, Clock, Globe2, Info, Sparkles } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type {
  Currency,
  HolidayKey,
  MarketItem,
  MediaAsset,
  ObservanceRegion,
} from '../types';
import {
  getHolidayMatchingProducts,
  getUpcomingHolidays,
} from '../services/holidayService';
import { formatMoneyFromUSD } from '../utils/currency';
import { ItemVisualFrame } from './ArtworkRenderer';

interface HolidayCalendarViewProps {
  t: TranslationDict;
  currency: Currency;
  observanceRegion: ObservanceRegion;
  onChangeObservanceRegion: (region: ObservanceRegion) => void;
  items: MarketItem[];
  mediaAssets: MediaAsset[];
  onInspectItem: (item: MarketItem) => void;
  onGenerateHolidayPromo: (holidayKey: HolidayKey) => void;
}

export function HolidayCalendarView({
  t,
  currency,
  observanceRegion,
  onChangeObservanceRegion,
  items,
  mediaAssets,
  onInspectItem,
  onGenerateHolidayPromo,
}: HolidayCalendarViewProps) {
  const upcomingHolidays = useMemo(
    () => getUpcomingHolidays(new Date(), observanceRegion),
    [observanceRegion]
  );

  return (
    <section className="space-y-6">
      {/* Header + Israel / Diaspora Toggle */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            <Calendar className="h-4 w-4" />
            <span>5787–5788</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {t.calendarTitle}
          </h1>
          <p className="text-sm text-slate-600">{t.calendarSubtitle}</p>
        </div>

        <div className="flex items-center gap-1 rounded-2xl border border-slate-200 bg-slate-100 p-1 self-start sm:self-center">
          <button
            type="button"
            onClick={() => onChangeObservanceRegion('israel')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              observanceRegion === 'israel'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Globe2 className="h-3.5 w-3.5" />
            <span>{t.observanceIsrael}</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeObservanceRegion('diaspora')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              observanceRegion === 'diaspora'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Globe2 className="h-3.5 w-3.5" />
            <span>{t.observanceDiaspora}</span>
          </button>
        </div>
      </div>

      {/* Zmanim Sunset-to-Nightfall Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <div className="space-y-0.5">
          <p className="font-medium">{t.calendarZmanimNotice}</p>
          <p className="text-amber-800">{t.holidaySunsetBoundaryLabel}</p>
        </div>
      </div>

      {/* Holiday Planning Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {upcomingHolidays.map((entry) => {
          const { holiday, daysUntil, isInProgress, effectiveStartISO, effectiveEndISO, orderByAdvisory } =
            entry;
          const matchingItems = getHolidayMatchingProducts(holiday, items).slice(0, 3);
          const name = t.holidayNames[holiday.key] || holiday.key;
          const focus = t.holidayFocusDescriptions[holiday.key] || '';
          const regionalNote =
            observanceRegion === 'israel' && holiday.jerusalemNoteKey
              ? t.holidayNotes[holiday.jerusalemNoteKey]
              : observanceRegion === 'diaspora' && holiday.diasporaExtraDayNoteKey
                ? t.holidayNotes[holiday.diasporaExtraDayNoteKey]
                : undefined;

          return (
            <article
              key={holiday.id}
              className="flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
            >
              <div>
                {/* Dark Obsidian Holiday Banner Strip */}
                <div
                  className={`bg-gradient-to-r ${holiday.accentTheme} px-5 py-4 text-white`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{holiday.hebrewDateLabel}</span>
                      </div>
                      <h2 className="mt-1 font-display text-xl font-bold">{name}</h2>
                    </div>

                    <div className="rounded-xl border border-amber-300/30 bg-slate-950/60 px-3 py-1.5 text-end">
                      {isInProgress ? (
                        <span className="text-xs font-bold text-emerald-300">
                          {t.holidayInProgressLabel}
                        </span>
                      ) : (
                        <div className="font-mono-code text-sm font-bold text-amber-300 tabular-nums" dir="ltr">
                          {daysUntil} {t.daysUntilLabel}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-200 font-mono-code" dir="ltr">
                    <span>Sunset {effectiveStartISO.slice(0, 10)}</span>
                    <span>→</span>
                    <span>Nightfall {effectiveEndISO.slice(0, 10)}</span>
                  </div>
                </div>

                <div className="space-y-4 p-5">
                  <p className="text-sm leading-relaxed text-slate-700">{focus}</p>

                  {regionalNote && (
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2 text-xs text-indigo-950">
                      {regionalNote}
                    </div>
                  )}

                  {/* Order-By Lead Time Reminder */}
                  <div
                    className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium ${
                      orderByAdvisory === 'urgent'
                        ? 'border-rose-200 bg-rose-50 text-rose-900'
                        : orderByAdvisory === 'soon'
                          ? 'border-amber-200 bg-amber-50 text-amber-900'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    <span>{t.holidayOrderByLabel}</span>
                  </div>

                  {/* Matching Products */}
                  {matchingItems.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {t.holidayMatchingProducts}
                      </div>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {matchingItems.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => onInspectItem(item)}
                            className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 text-start transition-colors hover:border-indigo-300 hover:bg-white"
                          >
                            <ItemVisualFrame
                              item={item}
                              mediaAssets={mediaAssets}
                              className="h-20 w-full"
                            />
                            <div className="p-2">
                              <div className="line-clamp-1 text-xs font-semibold text-slate-900">
                                {item.title}
                              </div>
                              <div className="mt-0.5 text-xs font-bold text-indigo-700 tabular-nums" dir="ltr">
                                {formatMoneyFromUSD(item.priceUSD, currency)}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3">
                {holiday.recommendedCouponCode ? (
                  <span className="font-mono-code text-xs font-semibold text-slate-600" dir="ltr">
                    {t.promoCodeLabel}: {holiday.recommendedCouponCode}
                  </span>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={() => onGenerateHolidayPromo(holiday.key)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
                >
                  <Bot className="h-3.5 w-3.5" />
                  <span>{t.holidayGeneratePromoBtn}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
