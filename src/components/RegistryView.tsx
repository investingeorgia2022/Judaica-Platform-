import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Copy, Microscope, Printer, ScanLine, Search, ShieldCheck, X } from 'lucide-react';
import type {
  Currency,
  Language,
  ManuscriptCheckResult,
  MarketItem,
  OcrVerificationResult,
  TorahCampaign,
  TorahDonorEntry,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { searchRegistryRecord } from '../services/registryService';
import { formatMoneyFromUSD } from '../utils/currency';
import { DedicationCertificateModal } from './DedicationCertificateModal';
import { VoiceSearchButton } from './VoiceSearchButton';

interface RegistryViewProps {
  t: TranslationDict;
  language?: Language;
  currency: Currency;
  items: MarketItem[];
  torahCampaigns: TorahCampaign[];
  ocrReports: OcrVerificationResult[];
  manuscriptChecks?: ManuscriptCheckResult[];
  initialQuery?: string;
  onOpenOcrModal: () => void;
  onOpenManuscriptModal?: () => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function RegistryView({
  t,
  language = 'ka',
  currency,
  items,
  torahCampaigns,
  ocrReports,
  manuscriptChecks = [],
  initialQuery = '',
  onOpenOcrModal,
  onOpenManuscriptModal,
  onNotify,
}: RegistryViewProps) {
  const [query, setQuery] = useState(initialQuery || 'KV-101');
  const [kindFilter, setKindFilter] = useState<'all' | 'stam_kashrut' | 'judaica_artisan_hallmark'>('all');
  const [certModalItem, setCertModalItem] = useState<MarketItem | null>(null);
  const [torahCertPair, setTorahCertPair] = useState<{
    campaign: TorahCampaign;
    entry: TorahDonorEntry;
  } | null>(null);

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      setKindFilter('all');
    }
  }, [initialQuery]);

  useEffect(() => {
    if (!certModalItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCertModalItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [certModalItem]);

  const matchedItem = searchRegistryRecord(items, query, kindFilter);
  const normalizedQ = query.trim().toLowerCase();
  const matchedTorahPair =
    !matchedItem && normalizedQ && kindFilter === 'all'
      ? torahCampaigns
          .flatMap((campaign) =>
            campaign.donorWall.map((entry) => ({ campaign, entry }))
          )
          .find(
            ({ entry }) =>
              entry.certificateId.toLowerCase() === normalizedQ ||
              entry.certificateHash.toLowerCase().includes(normalizedQ)
          ) || null
      : null;

  function copyHash(hash: string) {
    navigator.clipboard?.writeText(hash);
    onNotify(t.toastCopied, 'success');
  }

  return (
    <section className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-slate-950 p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-amber-300">{t.registrySimulatedLedgerNote}</p>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.registryTitle}</h1>
            <p className="text-sm text-slate-300">{t.registrySubtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0 self-start lg:self-auto">
            <button
              type="button"
              onClick={onOpenOcrModal}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-400/20"
            >
              <ScanLine className="h-4 w-4" />
              <span>{t.registryOcrButton}</span>
            </button>
            {onOpenManuscriptModal && (
              <button
                type="button"
                onClick={onOpenManuscriptModal}
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/40 bg-indigo-500/20 px-4 py-2.5 text-xs font-semibold text-indigo-100 hover:bg-indigo-500/30"
              >
                <Microscope className="h-4 w-4" />
                <span>{t.msCheckBtn}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Search & Kind Separation Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-xl flex items-center">
          <Search className="pointer-events-none absolute start-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.registrySearchPlaceholder}
            className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 ps-10 pe-11 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
          <div className="absolute end-1.5">
            <VoiceSearchButton
              language={language}
              title={t.voiceSearchTitle}
              onResultText={setQuery}
            />
          </div>
        </div>

        <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
          {(
            [
              ['all', t.registryFilterAll],
              ['stam_kashrut', t.registryFilterStam],
              ['judaica_artisan_hallmark', t.registryFilterJudaica],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setKindFilter(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                kindFilter === id ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Sample Chips */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {['KV-101', 'KV-102', 'KV-103', 'JD-201', 'JD-203', 'TORAH-KV-1001'].map((sampleId) => (
          <button
            key={sampleId}
            type="button"
            onClick={() => {
              setKindFilter('all');
              setQuery(sampleId);
            }}
            className="font-mono-code rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-slate-700 hover:border-indigo-400 hover:text-indigo-700"
            dir="ltr"
          >
            {sampleId}
          </button>
        ))}
      </div>

      {/* Verification Output */}
      {matchedTorahPair ? (
        <div className="rounded-3xl border border-amber-300 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              <span>{t.registryVerifiedFound}</span>
              <span>· {t.navTorahCampaigns}</span>
            </div>
            <span className="font-mono-code text-xs font-semibold text-slate-500" dir="ltr">
              {matchedTorahPair.entry.certificateId}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <div>
              <p className="text-slate-500">{t.torahTitle}</p>
              <p className="mt-0.5 font-semibold text-slate-950">{matchedTorahPair.campaign.title}</p>
            </div>
            <div>
              <p className="text-slate-500">{t.torahHonoreeLabel}</p>
              <p className="mt-0.5 font-semibold text-slate-950">
                {matchedTorahPair.entry.honoreeName} ({matchedTorahPair.entry.donorName})
              </p>
            </div>
            <div>
              <p className="text-slate-500">{t.torahRaisedLabel}</p>
              <p className="mt-0.5 font-bold text-indigo-700 tabular-nums" dir="ltr">
                {formatMoneyFromUSD(matchedTorahPair.entry.totalUSD, currency)} ·{' '}
                {matchedTorahPair.entry.confirmationStatus === 'confirmed'
                  ? t.torahCertSoferConfirmed
                  : t.torahCertSoferPending}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <code className="font-mono-code break-all text-xs text-slate-600" dir="ltr">
              {matchedTorahPair.entry.certificateHash}
            </code>
            <button
              type="button"
              onClick={() => setTorahCertPair(matchedTorahPair)}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Award className="h-4 w-4 text-amber-400" />
              <span>{t.registryViewCertBtn}</span>
            </button>
          </div>
        </div>
      ) : !matchedItem ? (
        <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center">
          <p className="text-base font-semibold text-rose-700">{t.registryNotFound}</p>
          <p className="mt-1 text-sm text-slate-500">{t.noResultsHint}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Verified Summary Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-5 lg:col-span-5">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                <span>{t.registryVerifiedFound}</span>
                {matchedItem.ocrVerified && (
                  <span className="font-mono-code text-[11px] text-indigo-700" dir="ltr">· OCR ✓</span>
                )}
              </div>
              <span className="font-mono-code text-xs font-semibold text-slate-500" dir="ltr">
                {matchedItem.id}
              </span>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <p className="text-xs font-semibold text-indigo-700">
                {matchedItem.certificateKind === 'stam_kashrut'
                  ? t.registryKindStam
                  : t.registryKindJudaica}
              </p>
              <h2 className="text-lg font-semibold text-slate-950">{matchedItem.title}</h2>
              <p className="text-xs text-slate-600">
                {matchedItem.certifierName} · {matchedItem.inspectionDate}
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-700">SHA-256 Digest</p>
              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <code className="font-mono-code break-all text-[11px] text-slate-800" dir="ltr">
                  {matchedItem.hash}
                </code>
                <button
                  type="button"
                  onClick={() => copyHash(matchedItem.hash)}
                  className="shrink-0 rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-slate-900"
                  title={t.certCopyHash}
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setCertModalItem(matchedItem)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 py-3 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Award className="h-4 w-4 text-amber-400" />
              <span>{t.registryViewCertBtn}</span>
            </button>
          </div>

          {/* Provenance Timeline */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 lg:col-span-7">
            <h3 className="text-base font-semibold text-slate-950">{t.registryProvenanceTitle}</h3>
            <div className="space-y-3">
              {matchedItem.provenance.map((ev, idx) => (
                <div
                  key={ev.id}
                  className="flex gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-4"
                >
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white tabular-nums">
                    {idx + 1}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">{ev.action}</p>
                      <span className="font-mono-code text-[11px] text-slate-500" dir="ltr">
                        {ev.timestamp.slice(0, 10)} · {ev.hash}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-indigo-700">{ev.actor}</p>
                    <p className="text-xs text-slate-600">{ev.notes}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Saved OCR & Manuscript Pre-Check Verification Reports */}
      {(ocrReports.length > 0 || manuscriptChecks.length > 0) && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
          {ocrReports.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-950">{t.ocrHistoryTitle}</h3>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {ocrReports.slice(0, 6).map((rep) => (
                  <button
                    key={rep.id}
                    type="button"
                    onClick={() => setQuery(rep.extractedCertId)}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-start hover:border-indigo-300"
                  >
                    <div className="min-w-0">
                      <div className="font-mono-code text-xs font-bold text-slate-900" dir="ltr">
                        {rep.id} · {rep.extractedCertId}
                      </div>
                      <div className="truncate text-xs text-slate-600">
                        {rep.extractedSoferName} · {rep.registryMatch}
                      </div>
                    </div>
                    <span className="font-mono-code text-xs font-bold text-indigo-700 tabular-nums shrink-0" dir="ltr">
                      {rep.confidenceScore.toFixed(1)}%
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {manuscriptChecks.length > 0 && (
            <div className="space-y-3 border-t border-slate-100 pt-4">
              <h3 className="text-sm font-semibold text-slate-950">{t.msTitle}</h3>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {manuscriptChecks.slice(0, 6).map((chk) => (
                  <button
                    key={chk.id}
                    type="button"
                    onClick={() => chk.itemId && setQuery(chk.itemId)}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-3.5 text-start hover:border-indigo-400"
                  >
                    <div className="min-w-0">
                      <div className="font-mono-code text-xs font-bold text-slate-900" dir="ltr">
                        {chk.id} {chk.itemId ? `· ${chk.itemId}` : ''}
                      </div>
                      <div className="truncate text-xs text-slate-600">
                        {chk.fileName} · {chk.statusBadge === 'clean_precheck' ? t.msStatusClean : t.msStatusFlagged}
                      </div>
                    </div>
                    <span className="font-mono-code text-xs font-bold text-indigo-700 tabular-nums shrink-0" dir="ltr">
                      {chk.readabilityScore}%
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Printable Luxury Obsidian & Gold Certificate Modal */}
      {certModalItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setCertModalItem(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="print-only-sheet w-full max-w-2xl overflow-hidden rounded-3xl border border-amber-400/40 bg-slate-950 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-amber-400/20 px-6 py-4 flex items-center justify-between no-print">
              <span className="text-xs font-semibold text-amber-300">{t.certModalTitle}</span>
              <button
                type="button"
                onClick={() => setCertModalItem(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div className="flex items-start justify-between gap-4 border-b border-amber-400/25 pb-6">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-amber-300">
                    {certModalItem.certificateKind === 'stam_kashrut'
                      ? t.registryKindStam
                      : t.registryKindJudaica}
                  </p>
                  <h2 className="font-display mt-2 text-3xl font-bold text-white">
                    {certModalItem.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-300">
                    {certModalItem.seller} · {certModalItem.certifierName}
                  </p>
                </div>

                {/* Custom Embossed SVG Authenticity Seal */}
                <svg viewBox="0 0 84 84" className="h-20 w-20 shrink-0">
                  <circle cx="42" cy="42" r="38" fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="3 2" />
                  <circle cx="42" cy="42" r="30" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="1.5" />
                  <text x="42" y="39" textAnchor="middle" fill="#fbbf24" fontSize="9" fontWeight="700">
                    KEDUSHA
                  </text>
                  <text x="42" y="51" textAnchor="middle" fill="#fde68a" fontSize="8">
                    VERIFIED
                  </text>
                </svg>
              </div>

              <dl className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <dt className="text-slate-400">Record ID</dt>
                  <dd className="font-mono-code mt-1 text-sm font-semibold text-white" dir="ltr">
                    {certModalItem.id}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">{t.inspectionDateLabel}</dt>
                  <dd className="font-mono-code mt-1 text-sm font-semibold text-white" dir="ltr">
                    {certModalItem.inspectionDate}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-slate-400">SHA-256 Digest (Simulated Ledger)</dt>
                  <dd
                    className="font-mono-code mt-1 break-all rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-amber-200"
                    dir="ltr"
                  >
                    {certModalItem.hash}
                  </dd>
                </div>
              </dl>

              <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <ShieldCheck className="h-4 w-4 text-amber-400" />
                  <span>{t.simulatedDataNotice}</span>
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => copyHash(certModalItem.hash)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{t.certCopyHash}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>{t.certPrintBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {torahCertPair && (
        <DedicationCertificateModal
          t={t}
          currency={currency}
          campaign={torahCertPair.campaign}
          entry={torahCertPair.entry}
          onClose={() => setTorahCertPair(null)}
          onNotify={onNotify}
        />
      )}
    </section>
  );
}
