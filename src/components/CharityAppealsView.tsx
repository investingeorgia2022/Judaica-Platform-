import { useState } from 'react';
import {
  AlertCircle,
  EyeOff,
  HeartHandshake,
  MapPin,
  Plus,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import type {
  CharityAppeal,
  CharityAppealCategory,
  CharityDonationEntry,
  Currency,
  MediaAsset,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { formatMoneyFromUSD } from '../utils/currency';
import { ResolvedAssetImage } from './ArtworkRenderer';
import { CharityAppealModal } from './CharityAppealModal';
import { SubmitAppealModal } from './SubmitAppealModal';

interface CharityAppealsViewProps {
  t: TranslationDict;
  currency: Currency;
  appeals: CharityAppeal[];
  mediaAssets: MediaAsset[];
  maaserOwedUSD: number;
  onAddMediaAssets: (assets: MediaAsset[]) => void;
  onUpdateMediaAsset: (id: string, patch: Partial<MediaAsset>) => void;
  onRemoveMediaAsset: (id: string) => void;
  onDonateToAppeal: (
    appealId: string,
    updatedAppeal: CharityAppeal,
    donation: CharityDonationEntry,
    paidViaMaaser: boolean
  ) => void;
  onCreateAppeal: (appeal: CharityAppeal) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function CharityAppealsView({
  t,
  currency,
  appeals,
  mediaAssets,
  maaserOwedUSD,
  onAddMediaAssets,
  onUpdateMediaAsset,
  onRemoveMediaAsset,
  onDonateToAppeal,
  onCreateAppeal,
  onNotify,
}: CharityAppealsViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | CharityAppealCategory>('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [donateTarget, setDonateTarget] = useState<CharityAppeal | null>(null);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);

  const filtered = appeals.filter((a) => {
    if (selectedCategory !== 'all' && a.category !== selectedCategory) return false;
    if (verifiedOnly && a.verificationTier !== 'rabbi_gabbai_verified') return false;
    return true;
  });

  function handleShareAppeal(appeal: CharityAppeal) {
    const title =
      appeal.privacyMasked && appeal.maskedDisplayTitle ? appeal.maskedDisplayTitle : appeal.title;
    const msg = `💛 ${title} (${appeal.location})\nGoal: ${formatMoneyFromUSD(appeal.goalUSD, currency)} · Raised: ${formatMoneyFromUSD(appeal.raisedUSD, currency)}\n🔗 https://kedushavault.app/appeals/${appeal.id}`;
    navigator.clipboard?.writeText(msg);
    onNotify(t.toastCopied, 'success');
  }

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-slate-950 p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
              <HeartHandshake className="h-4 w-4" />
              <span>Module R · {t.simulatedDataNotice}</span>
            </div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.appealsTitle}</h1>
            <p className="text-sm text-slate-300">{t.appealsSubtitle}</p>
          </div>

          <button
            type="button"
            onClick={() => setSubmitModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-xs font-bold text-slate-950 hover:bg-amber-300 shrink-0 self-start lg:self-auto"
          >
            <Plus className="h-4 w-4" />
            <span>{t.appealsSubmitBtn}</span>
          </button>
        </div>
      </div>

      {/* Category & Verification Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
              selectedCategory === 'all'
                ? 'border-indigo-600 bg-indigo-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.all}
          </button>
          {(
            [
              'hachnasat_kallah',
              'refuah_shlema',
              'families_in_need',
              'widows_orphans',
              'shabbat_food',
              'torah_education',
              'emergency_relief',
            ] as const
          ).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                selectedCategory === cat
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {t.appealCategories[cat] || cat}
            </button>
          ))}
        </div>

        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
          />
          <span>{t.appealsVerifiedBadge}</span>
        </label>
      </div>

      {/* Appeals Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filtered.map((appeal) => {
          const displayTitle =
            appeal.privacyMasked && appeal.maskedDisplayTitle
              ? appeal.maskedDisplayTitle
              : appeal.title;
          const pct =
            appeal.goalUSD > 0 ? Math.min(100, Math.round((appeal.raisedUSD / appeal.goalUSD) * 100)) : 0;
          const coverAsset = appeal.coverAssetId
            ? mediaAssets.find((a) => a.id === appeal.coverAssetId)
            : undefined;

          return (
            <article
              key={appeal.id}
              className="flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
            >
              {coverAsset && (
                <div className="h-44 w-full overflow-hidden bg-slate-900">
                  <ResolvedAssetImage asset={coverAsset} alt={displayTitle} className="h-full w-full object-cover" />
                </div>
              )}

              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  {/* Status metadata row */}
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                    <span className="text-indigo-700">
                      {t.appealCategories[appeal.category] || appeal.category}
                    </span>
                    {appeal.urgency === 'urgent' && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-rose-700">
                        <AlertCircle className="h-3 w-3" /> {t.appealsUrgentBadge}
                      </span>
                    )}
                    {appeal.verificationTier === 'rabbi_gabbai_verified' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <ShieldCheck className="h-3.5 w-3.5" /> {t.appealsVerifiedBadge}
                      </span>
                    ) : (
                      <span className="text-amber-700">· {t.appealsCommunityBadge}</span>
                    )}
                    {appeal.privacyMasked && (
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <EyeOff className="h-3 w-3" /> {t.appealsPrivacyBadge}
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold text-slate-950 leading-snug">
                      {displayTitle}
                    </h2>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{appeal.summary}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {appeal.location}
                    </span>
                    <span>· {appeal.organizerName}</span>
                    {appeal.rabbiReference && <span>· {appeal.rabbiReference}</span>}
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div>
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="font-bold text-slate-950 tabular-nums" dir="ltr">
                        {formatMoneyFromUSD(appeal.raisedUSD, currency)}
                      </span>
                      <span className="text-slate-500 tabular-nums" dir="ltr">
                        {pct}% of {formatMoneyFromUSD(appeal.goalUSD, currency)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-amber-500"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDonateTarget(appeal)}
                      className="flex-1 rounded-xl bg-slate-950 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      {t.appealsDonateBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShareAppeal(appeal)}
                      className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
                      title="Share Appeal"
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <CharityAppealModal
        appeal={donateTarget}
        onClose={() => setDonateTarget(null)}
        t={t}
        currency={currency}
        maaserOwedUSD={maaserOwedUSD}
        onCompleteDonation={onDonateToAppeal}
      />

      <SubmitAppealModal
        open={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        t={t}
        mediaAssets={mediaAssets}
        onAddMediaAssets={onAddMediaAssets}
        onUpdateMediaAsset={onUpdateMediaAsset}
        onRemoveMediaAsset={onRemoveMediaAsset}
        onCreateAppeal={onCreateAppeal}
        onNotify={onNotify}
      />
    </section>
  );
}
