import { useEffect } from 'react';
import { Award, CheckCircle2, Clock, Copy, Printer, Share2, X } from 'lucide-react';
import type { Currency, TorahCampaign, TorahDonorEntry } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { formatMoneyFromUSD } from '../utils/currency';

interface DedicationCertificateModalProps {
  t: TranslationDict;
  currency: Currency;
  campaign: TorahCampaign;
  entry: TorahDonorEntry | null;
  onClose: () => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function DedicationCertificateModal({
  t,
  currency,
  campaign,
  entry,
  onClose,
  onNotify,
}: DedicationCertificateModalProps) {
  useEffect(() => {
    if (!entry) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entry, onClose]);

  if (!entry) return null;

  const verifyUrl = `https://kedushavault.app/registry/${entry.certificateId}`;
  const shareText = `📜 ${campaign.title}\n🏅 ${entry.certificateId} · ${entry.honoreeName}\n🔐 ${entry.certificateHash.slice(0, 14)}...\n🔗 ${verifyUrl}`;

  function handleCopyLink() {
    navigator.clipboard?.writeText(verifyUrl);
    onNotify(t.toastCopied, 'success');
  }

  function handleCopyShare() {
    navigator.clipboard?.writeText(shareText);
    onNotify(t.toastCopied, 'success');
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="print-only-sheet max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-amber-400/50 bg-slate-950 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print flex items-center justify-between border-b border-amber-400/20 px-6 py-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <Award className="h-4 w-4" />
            <span>{t.torahCertModalTitle}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Certificate Header with Embossed Torah Crown SVG Seal */}
          <div className="flex items-start justify-between gap-4 border-b border-amber-400/25 pb-6">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold tracking-wider text-amber-300">
                {campaign.organizerName} · {campaign.id}
              </p>
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                {campaign.title}
              </h2>
              <p className="text-sm text-amber-100">
                {t.torahDedicationKinds[entry.dedicationKind] || entry.dedicationKind}
              </p>
              <p className="font-display text-xl font-semibold text-white">{entry.honoreeName}</p>
            </div>

            <svg viewBox="0 0 92 92" className="h-22 w-22 shrink-0" aria-hidden="true">
              <circle cx="46" cy="46" r="42" fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="3 2" />
              <circle cx="46" cy="46" r="34" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="1.5" />
              <path d="M31 44 L36 30 L46 37 L56 30 L61 44 Z" fill="#fbbf24" />
              <rect x="31" y="45" width="30" height="4" rx="1.5" fill="#fde68a" />
              <text x="46" y="61" textAnchor="middle" fill="#fbbf24" fontSize="7.5" fontWeight="700">
                SEFER TORAH
              </text>
              <text x="46" y="71" textAnchor="middle" fill="#e2e8f0" fontSize="6.5">
                {entry.certificateId}
              </text>
            </svg>
          </div>

          {/* Dedicated Items Breakdown */}
          <div className="space-y-2">
            {entry.lines.map((line) => (
              <div
                key={line.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold text-amber-200">
                    {line.quantity}× {t.torahTierLabels[line.tierKind] || line.tierKind}
                  </span>
                  {line.note && <p className="text-slate-300 mt-0.5">{line.note}</p>}
                </div>
                <span className="font-mono-code font-bold text-white tabular-nums" dir="ltr">
                  {formatMoneyFromUSD(line.lineTotalUSD, currency)}
                </span>
              </div>
            ))}
          </div>

          {/* Donor + Status Metadata */}
          <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs sm:grid-cols-3">
            <div>
              <dt className="text-slate-400">{t.torahDonorNameLabel}</dt>
              <dd className="mt-1 font-semibold text-white">{entry.donorName}</dd>
            </div>
            <div>
              <dt className="text-slate-400">Certificate ID</dt>
              <dd className="font-mono-code mt-1 font-semibold text-amber-300" dir="ltr">
                {entry.certificateId}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Total (Demo)</dt>
              <dd className="mt-1 font-bold text-white tabular-nums" dir="ltr">
                {formatMoneyFromUSD(entry.totalUSD, currency)}
              </dd>
            </div>
            <div className="col-span-2 sm:col-span-3">
              <dt className="text-slate-400">SHA-256 Dedication Digest</dt>
              <dd className="font-mono-code mt-1 break-all text-[11px] text-amber-200" dir="ltr">
                {entry.certificateHash}
              </dd>
            </div>
          </dl>

          {/* Sofer Confirmation Banner */}
          <div
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${
              entry.confirmationStatus === 'confirmed'
                ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                : 'border border-amber-500/40 bg-amber-500/15 text-amber-200'
            }`}
          >
            {entry.confirmationStatus === 'confirmed' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <Clock className="h-4 w-4 shrink-0" />
            )}
            <span>
              {entry.confirmationStatus === 'confirmed'
                ? t.torahCertSoferConfirmed
                : t.torahCertSoferPending}
            </span>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-400">{t.torahDisclaimer}</p>

          {/* Actions */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Link</span>
              </button>
              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-white/10"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Telegram / WhatsApp Text</span>
              </button>
            </div>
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
  );
}
