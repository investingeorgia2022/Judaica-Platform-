import { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  HeartHandshake,
  Plus,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { TORAH_5_BOOKS } from '../data/seedData';
import type {
  Currency,
  Language,
  MediaAsset,
  TorahBookId,
  TorahCampaign,
  TorahDedicationKind,
  TorahDedicationLine,
  TorahDonorEntry,
  TorahTierKind,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  TORAH_WRITING_STAGE_ORDER,
  computeCampaignProgress,
  createTorahDedicationEntry,
} from '../services/torahCampaignService';
import { formatMoneyFromUSD } from '../utils/currency';
import { ResolvedAssetImage } from './ArtworkRenderer';
import { DedicationCertificateModal } from './DedicationCertificateModal';

interface SeferTorahCampaignViewProps {
  t: TranslationDict;
  language: Language;
  currency: Currency;
  campaigns: TorahCampaign[];
  mediaAssets: MediaAsset[];
  maaserOwedUSD?: number;
  onSubmitDedication: (
    campaignId: string,
    updatedCampaign: TorahCampaign,
    donorEntry: TorahDonorEntry,
    paidViaMaaser: boolean
  ) => void;
  onOpenJudaicaCategory: (category: string) => void;
  onOpenTorahEvents: () => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function SeferTorahCampaignView({
  t,
  language,
  currency,
  campaigns,
  mediaAssets,
  maaserOwedUSD = 0,
  onSubmitDedication,
  onOpenJudaicaCategory,
  onOpenTorahEvents,
  onNotify,
}: SeferTorahCampaignViewProps) {
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(campaigns[0]?.id || '');
  const [selectedBookId, setSelectedBookId] = useState<TorahBookId>('bereshit');
  const [selectedTierKind, setSelectedTierKind] = useState<TorahTierKind>('letter');
  const [qty, setQty] = useState<number>(1);
  const [customAmountUSD, setCustomAmountUSD] = useState<number>(180);
  const [selectedParashaId, setSelectedParashaId] = useState<string>('');
  const [lineNote, setLineNote] = useState<string>('');
  const [cartLines, setCartLines] = useState<TorahDedicationLine[]>([]);

  const [dedicationKind, setDedicationKind] = useState<TorahDedicationKind>('hatzlacha');
  const [honoreeName, setHonoreeName] = useState<string>('');
  const [donorName, setDonorName] = useState<string>('');
  const [contactInfo, setContactInfo] = useState<string>('');
  const [displayOnWall, setDisplayOnWall] = useState<boolean>(true);
  const [notifyCeremony, setNotifyCeremony] = useState<boolean>(true);
  const [payViaMaaser, setPayViaMaaser] = useState<boolean>(false);

  const [certEntry, setCertEntry] = useState<TorahDonorEntry | null>(null);

  const campaign = campaigns.find((c) => c.id === selectedCampaignId) ?? campaigns[0];
  if (!campaign) return null;

  const progress = computeCampaignProgress(campaign);
  const currentStageIdx = TORAH_WRITING_STAGE_ORDER.indexOf(campaign.stage);
  const coverAsset = campaign.coverAssetId
    ? mediaAssets.find((a) => a.id === campaign.coverAssetId)
    : undefined;

  const activeBook = TORAH_5_BOOKS.find((b) => b.id === selectedBookId) ?? TORAH_5_BOOKS[0];
  const bookParshiyot = campaign.parashaSlots.filter((p) => p.bookId === selectedBookId);

  const activeTier =
    campaign.tiers.find((tier) => tier.kind === selectedTierKind && tier.enabled) ??
    campaign.tiers[0];

  const cartTotalUSD = cartLines.reduce((acc, l) => acc + l.lineTotalUSD, 0);

  function handleSelectParashaSlot(parashaId: string, label: string, status: string) {
    if (status === 'dedicated') {
      onNotify(`${label} — already dedicated`, 'info');
      return;
    }
    setSelectedTierKind('parasha');
    setSelectedParashaId(parashaId);
    setQty(1);
    setLineNote(label);
    onNotify(`${label} pre-filled in Dedication Cart`, 'info');
  }

  function handleAddLine() {
    if (selectedTierKind === 'custom') {
      const amount = Math.max(5, Math.round(Number(customAmountUSD) || 0));
      const newLine: TorahDedicationLine = {
        id: `tdl-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        tierKind: 'custom',
        quantity: 1,
        unitPriceUSD: amount,
        note: lineNote.trim() || 'Community Sefer Torah Donation',
        lineTotalUSD: amount,
      };
      setCartLines((prev) => [...prev, newLine]);
      setLineNote('');
      return;
    }

    const cleanQty = Math.max(1, Math.round(Number(qty) || 1));
    const unitPriceUSD = activeTier?.priceUSD || 18;
    const newLine: TorahDedicationLine = {
      id: `tdl-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      tierKind: selectedTierKind,
      quantity: cleanQty,
      unitPriceUSD,
      bookId:
        selectedTierKind === 'book' || selectedTierKind === 'parasha'
          ? selectedBookId
          : undefined,
      parashaId: selectedTierKind === 'parasha' && selectedParashaId ? selectedParashaId : undefined,
      note: lineNote.trim() || undefined,
      lineTotalUSD: unitPriceUSD * cleanQty,
    };

    setCartLines((prev) => [...prev, newLine]);
    setLineNote('');
    setSelectedParashaId('');
  }

  async function handleSubmitSponsorship(e: React.FormEvent) {
    e.preventDefault();
    let linesToCommit = [...cartLines];
    if (linesToCommit.length === 0) {
      // Convenience fallback: allow single-click sponsor using currently selected tier
      if (selectedTierKind === 'custom') {
        const amount = Math.max(5, Math.round(Number(customAmountUSD) || 18));
        linesToCommit = [
          {
            id: `tdl-${Date.now()}`,
            tierKind: 'custom',
            quantity: 1,
            unitPriceUSD: amount,
            note: lineNote.trim() || 'Community Sefer Torah Sponsorship',
            lineTotalUSD: amount,
          },
        ];
      } else {
        const unitPriceUSD = activeTier?.priceUSD || 18;
        const cleanQty = Math.max(1, Math.round(Number(qty) || 1));
        linesToCommit = [
          {
            id: `tdl-${Date.now()}`,
            tierKind: selectedTierKind,
            quantity: cleanQty,
            unitPriceUSD,
            bookId:
              selectedTierKind === 'book' || selectedTierKind === 'parasha'
                ? selectedBookId
                : undefined,
            parashaId:
              selectedTierKind === 'parasha' && selectedParashaId ? selectedParashaId : undefined,
            note: lineNote.trim() || undefined,
            lineTotalUSD: unitPriceUSD * cleanQty,
          },
        ];
      }
    }

    const res = await createTorahDedicationEntry({
      campaign,
      lines: linesToCommit,
      donorName,
      honoreeName,
      dedicationKind,
      contactInfo,
      displayOnDonorWall: displayOnWall,
      notifyFinalLetterCeremony: notifyCeremony,
      paidViaMaaser: payViaMaaser,
    });

    onSubmitDedication(campaign.id, res.updatedCampaign, res.donorEntry, payViaMaaser);
    setCartLines([]);
    setLineNote('');
    setHonoreeName('');
    setCertEntry(res.donorEntry);
  }

  const effectiveTotalUSD =
    cartLines.length > 0
      ? cartTotalUSD
      : selectedTierKind === 'custom'
        ? Math.max(5, Math.round(Number(customAmountUSD) || 0))
        : (activeTier?.priceUSD || 18) * Math.max(1, Math.round(Number(qty) || 1));

  return (
    <section className="space-y-6">
      {/* Campaign Switcher (when multiple campaigns exist) */}
      {campaigns.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {campaigns.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedCampaignId(c.id);
                setCartLines([]);
              }}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                c.id === campaign.id
                  ? 'border-amber-500 bg-slate-950 text-amber-200'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {c.title}
            </button>
          ))}
        </div>
      )}

      {/* Obsidian & Gold Hero Vault */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-400/30 bg-slate-950 p-6 text-white sm:p-8">
        {coverAsset && (
          <div className="pointer-events-none absolute inset-0 opacity-20">
            <ResolvedAssetImage asset={coverAsset} alt={campaign.title} className="h-full w-full object-cover" />
          </div>
        )}
        <div className="relative z-10 space-y-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
                <ShieldCheck className="h-4 w-4" />
                <span>{t.torahEscrowShield} · {campaign.organizerName}</span>
              </div>
              <h1 className="font-display text-2xl font-bold sm:text-4xl">{campaign.title}</h1>
              <p className="text-sm text-slate-300 leading-relaxed">{campaign.subtitle}</p>
            </div>

            <div className="rounded-2xl border border-amber-400/30 bg-white/5 p-4 backdrop-blur-sm min-w-[260px]">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-[11px] text-slate-400">{t.torahRaisedLabel}</p>
                  <p className="text-2xl font-bold text-amber-300 tabular-nums" dir="ltr">
                    {formatMoneyFromUSD(campaign.raisedUSD, currency)}
                  </p>
                </div>
                <div className="text-end">
                  <p className="text-[11px] text-slate-400">{t.torahTargetLabel}</p>
                  <p className="text-sm font-semibold text-white tabular-nums" dir="ltr">
                    {formatMoneyFromUSD(campaign.targetUSD, currency)}
                  </p>
                </div>
              </div>

              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-indigo-500 transition-all"
                  style={{ width: `${Math.max(3, progress.percentFunded)}%` }}
                />
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="rounded-xl bg-white/5 py-1.5 px-2">
                  <p className="text-slate-400">{t.torahSponsorsLabel}</p>
                  <p className="font-bold text-white tabular-nums" dir="ltr">
                    {progress.sponsorsCount}
                  </p>
                </div>
                <div className="rounded-xl bg-white/5 py-1.5 px-2">
                  <p className="text-slate-400">{t.torahLettersStat}</p>
                  <p className="font-bold text-amber-200 tabular-nums" dir="ltr">
                    {progress.lettersEquivalentSponsored.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl bg-white/5 py-1.5 px-2">
                  <p className="text-slate-400">{t.torahParshiyotStat}</p>
                  <p className="font-bold text-emerald-300 tabular-nums" dir="ltr">
                    {progress.dedicatedParshiyotCount}/54
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 6-Stage Writing Milestone Stepper */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {TORAH_WRITING_STAGE_ORDER.map((stageKey, idx) => {
              const reached = idx <= currentStageIdx;
              const isCurrent = idx === currentStageIdx;
              return (
                <div
                  key={stageKey}
                  className={`rounded-xl border px-3 py-2 text-[11px] ${
                    isCurrent
                      ? 'border-amber-400 bg-amber-400/15 text-amber-100 font-semibold'
                      : reached
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                        : 'border-white/10 bg-white/5 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-code font-bold" dir="ltr">
                      {idx + 1}.
                    </span>
                    <span className="truncate">{t.torahStages[stageKey] || stageKey}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Masoretic Reference Bar + Halachic Disclaimer */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-[11px] text-slate-300">
            <span className="tabular-nums">
              {campaign.totalLettersReference.toLocaleString()} {t.torahLettersStat} ·{' '}
              {campaign.totalParshiyotReference} {t.torahParshiyotStat} ·{' '}
              {campaign.totalColumnsReference} {t.torahColumnsStat} ({campaign.traditionNote})
            </span>
            <span className="text-amber-200">{t.torahDisclaimer}</span>
          </div>
        </div>
      </div>

      {/* Main Split: Torah 5-Book Structure Map & Multi-Line Dedication Cart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive 5-Book & 54-Parshiyot Map */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-950">
              <BookOpen className="h-4 w-4 text-indigo-600" />
              <span>{t.torahStructureMapTitle}</span>
            </h2>
            <span className="text-[11px] text-slate-500">
              {progress.dedicatedParshiyotCount} dedicated · {progress.reservedParshiyotCount} reserved
            </span>
          </div>

          {/* 5 Books Selector */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {TORAH_5_BOOKS.map((book) => {
              const selected = book.id === selectedBookId;
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => setSelectedBookId(book.id)}
                  className={`rounded-2xl border p-3 text-start transition-colors ${
                    selected
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-950'
                      : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-white'
                  }`}
                >
                  <p className="text-xs font-bold">{book.hebrewName}</p>
                  <p className="truncate text-[11px] font-medium text-slate-600">
                    {book.englishName.split(' ')[0]}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500 tabular-nums" dir="ltr">
                    {book.lettersCount.toLocaleString()} · {book.columnsCount} cols
                  </p>
                </button>
              );
            })}
          </div>

          {/* Selected Book Stats */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-slate-950">
              {activeBook.englishName} ({activeBook.hebrewName})
            </span>
            <span className="tabular-nums" dir="ltr">
              {activeBook.lettersCount.toLocaleString()} {t.torahLettersStat} ·{' '}
              {activeBook.parshiyotCount} {t.torahParshiyotStat} ·{' '}
              {activeBook.columnsCount} {t.torahColumnsStat}
            </span>
          </div>

          {/* Parshiyot Grid */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {bookParshiyot.map((slot) => {
              const isDedicated = slot.status === 'dedicated';
              const isReserved = slot.status === 'reserved';
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() =>
                    handleSelectParashaSlot(
                      slot.id,
                      `${slot.englishName} (${slot.hebrewName})`,
                      slot.status
                    )
                  }
                  className={`rounded-xl border p-2.5 text-start text-xs transition-colors ${
                    isDedicated
                      ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                      : isReserved
                        ? 'border-amber-300 bg-amber-50/70 text-amber-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-semibold truncate">{slot.englishName}</span>
                    <span className="text-[11px] font-medium text-slate-600">{slot.hebrewName}</span>
                  </div>
                  <p className="mt-1 truncate text-[10px] text-slate-500">
                    {isDedicated
                      ? `✓ ${slot.dedicatedBy || 'Dedicated'}`
                      : isReserved
                        ? `⏳ ${slot.dedicatedBy || 'Reserved'}`
                        : `Click to dedicate (${formatMoneyFromUSD(1800, currency)})`}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Multi-Line Dedication Cart & Checkout */}
        <form
          onSubmit={(e) => void handleSubmitSponsorship(e)}
          className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5 lg:col-span-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-950">
              <ScrollText className="h-4 w-4 text-amber-600" />
              <span>{t.torahCartTitle}</span>
            </h2>
            <span className="text-xs font-bold text-indigo-700 tabular-nums" dir="ltr">
              {formatMoneyFromUSD(effectiveTotalUSD, currency)}
            </span>
          </div>

          {/* Tiers Selection */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {campaign.tiers
              .filter((tier) => tier.enabled)
              .map((tier) => {
                const selected = tier.kind === selectedTierKind;
                return (
                  <button
                    key={tier.kind}
                    type="button"
                    onClick={() => {
                      setSelectedTierKind(tier.kind);
                      setQty(1);
                    }}
                    className={`rounded-xl border p-2.5 text-start transition-colors ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-950'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold truncate">
                        {t.torahTierLabels[tier.kind] || tier.kind}
                      </span>
                      {tier.vipBadge && (
                        <Sparkles className="h-3 w-3 shrink-0 text-amber-500" />
                      )}
                    </div>
                    <p className="mt-1 text-xs font-bold text-slate-950 tabular-nums" dir="ltr">
                      {tier.kind === 'custom'
                        ? t.maaserRateCustom
                        : formatMoneyFromUSD(tier.priceUSD, currency)}
                    </p>
                  </button>
                );
              })}
          </div>

          {/* Tier Qty & Line Input */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            {selectedTierKind === 'letter' && (
              <div className="flex flex-wrap items-center gap-1.5">
                {[1, 2, 5, 10, 26].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setQty(preset)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold tabular-nums ${
                      qty === preset
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                    dir="ltr"
                  >
                    {preset}×
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {selectedTierKind === 'custom' ? (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700">Amount (USD)</label>
                  <input
                    type="number"
                    min={5}
                    value={customAmountUSD}
                    onChange={(e) => setCustomAmountUSD(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs tabular-nums"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs tabular-nums"
                  />
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-700">
                  Hebrew Initials / Parasha / Verse Note
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={lineNote}
                    onChange={(e) => setLineNote(e.target.value)}
                    placeholder="e.g. אות א׳ / Shema Verse / Parashat Noach"
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddLine}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-950 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{t.torahAddLineBtn}</span>
                  </button>
                </div>
              </div>
            </div>

            {selectedTierKind === 'custom' && (
              <p className="text-[11px] text-slate-500">
                Illustrative equivalent: ~{Math.floor(Math.max(0, customAmountUSD) / 18)} letters or{' '}
                ~{Math.floor(Math.max(0, customAmountUSD) / 54)} words.
              </p>
            )}
          </div>

          {/* Multi-Line Cart List */}
          {cartLines.length > 0 && (
            <div className="space-y-2">
              {cartLines.map((line) => (
                <div
                  key={line.id}
                  className="flex items-center justify-between rounded-xl border border-indigo-200/70 bg-indigo-50/40 px-3.5 py-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-900">
                      {line.quantity}× {t.torahTierLabels[line.tierKind] || line.tierKind}
                    </span>
                    {line.note && <span className="ms-2 text-slate-600">· {line.note}</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-950 tabular-nums" dir="ltr">
                      {formatMoneyFromUSD(line.lineTotalUSD, currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setCartLines((prev) => prev.filter((item) => item.id !== line.id))
                      }
                      className="rounded p-1 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Dedication Metadata Form */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">
                {t.torahDedicationTypeLabel}
              </label>
              <select
                value={dedicationKind}
                onChange={(e) => setDedicationKind(e.target.value as TorahDedicationKind)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                {(['lilui_nishmat', 'refuah_shlema', 'hatzlacha', 'kavod', 'anonymous'] as const).map(
                  (kind) => (
                    <option key={kind} value={kind}>
                      {t.torahDedicationKinds[kind] || kind}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">
                {t.torahHonoreeLabel}
              </label>
              <input
                type="text"
                required={dedicationKind !== 'anonymous'}
                value={honoreeName}
                onChange={(e) => setHonoreeName(e.target.value)}
                placeholder="e.g. Moshe ben Avraham"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">
                {t.torahDonorNameLabel}
              </label>
              <input
                type="text"
                disabled={dedicationKind === 'anonymous'}
                value={dedicationKind === 'anonymous' ? 'Anonymous' : donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="Davit M."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700">
                {t.torahContactLabel}
              </label>
              <input
                type="text"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="+995 / +972 / email"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="space-y-2 text-xs text-slate-700">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={displayOnWall}
                onChange={(e) => setDisplayOnWall(e.target.checked)}
                disabled={dedicationKind === 'anonymous'}
              />
              <span>{t.torahPublicWallCheckbox}</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={notifyCeremony}
                onChange={(e) => setNotifyCeremony(e.target.checked)}
              />
              <span>{t.torahFinalCeremonyCheckbox}</span>
            </label>
            {maaserOwedUSD > 0 && (
              <label className="flex cursor-pointer items-center gap-2 font-semibold text-emerald-800">
                <input
                  type="checkbox"
                  checked={payViaMaaser}
                  onChange={(e) => setPayViaMaaser(e.target.checked)}
                />
                <span>
                  {t.appealsPayFromMaaser} ({formatMoneyFromUSD(maaserOwedUSD, currency)})
                </span>
              </label>
            )}
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Award className="h-4 w-4 text-amber-300" />
            <span>
              {t.torahSubmitDemoBtn} ({formatMoneyFromUSD(effectiveTotalUSD, currency)})
            </span>
          </button>
        </form>
      </div>

      {/* Public Donor Wall */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-950">
            <HeartHandshake className="h-4 w-4 text-amber-600" />
            <span>{t.torahDonorWallTitle}</span>
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">{campaign.donorWall.length}</span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {campaign.donorWall
            .filter((d) => d.displayOnDonorWall)
            .map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setCertEntry(entry)}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50 p-4 text-start transition-colors hover:border-amber-400 hover:bg-amber-50/20"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code text-[11px] font-bold text-indigo-700" dir="ltr">
                      {entry.certificateId}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                        entry.confirmationStatus === 'confirmed'
                          ? 'text-emerald-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {entry.confirmationStatus === 'confirmed' && (
                        <CheckCircle2 className="h-3 w-3" />
                      )}
                      <span>
                        {entry.confirmationStatus === 'confirmed'
                          ? t.torahCertSoferConfirmed
                          : t.torahCertSoferPending}
                      </span>
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-950">{entry.honoreeName}</p>
                  <p className="text-xs text-slate-600">
                    {entry.donorName} · {t.torahDedicationKinds[entry.dedicationKind] || entry.dedicationKind}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-xs">
                  <span className="text-slate-500">
                    {entry.lines.map((l) => `${l.quantity}× ${t.torahTierLabels[l.tierKind]}`).join(', ')}
                  </span>
                  <span className="font-bold text-slate-950 tabular-nums shrink-0" dir="ltr">
                    {formatMoneyFromUSD(entry.totalUSD, currency)}
                  </span>
                </div>
              </button>
            ))}
        </div>
      </div>

      {/* Cross-Sell Obsidian/Gold Strip: Judaica Vestments + Ceremony Services */}
      <div className="rounded-3xl border border-amber-400/40 bg-slate-950 p-6 text-white">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-amber-300">{t.torahCrossSellTitle}</p>
            <p className="text-sm text-slate-300">{t.torahCrossSellHint}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['TorahMantle', 'TorahHardCase', 'TorahCrown', 'TorahYad'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onOpenJudaicaCategory(cat)}
                className="rounded-xl border border-amber-400/35 bg-white/5 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-400/15"
              >
                {t.judaicaCategories[cat]}
              </button>
            ))}
            <button
              type="button"
              onClick={onOpenTorahEvents}
              className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              {t.torahBookCeremonyCta}
            </button>
          </div>
        </div>
      </div>

      <DedicationCertificateModal
        t={t}
        currency={currency}
        campaign={campaign}
        entry={certEntry}
        onClose={() => setCertEntry(null)}
        onNotify={onNotify}
      />
    </section>
  );
}
