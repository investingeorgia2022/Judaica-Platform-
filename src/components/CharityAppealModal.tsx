import { useEffect, useState } from 'react';
import { Award, CheckCircle2, HeartHandshake, Printer, X } from 'lucide-react';
import type { CharityAppeal, CharityDonationEntry, Currency } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { recordCharityDonation } from '../services/charityAppealService';
import { formatMoneyFromUSD } from '../utils/currency';

interface CharityAppealModalProps {
  appeal: CharityAppeal | null;
  onClose: () => void;
  t: TranslationDict;
  currency: Currency;
  maaserOwedUSD: number;
  onCompleteDonation: (
    appealId: string,
    updatedAppeal: CharityAppeal,
    donation: CharityDonationEntry,
    paidViaMaaser: boolean
  ) => void;
}

export function CharityAppealModal({
  appeal,
  onClose,
  t,
  currency,
  maaserOwedUSD,
  onCompleteDonation,
}: CharityAppealModalProps) {
  const [amountUSD, setAmountUSD] = useState<number>(54);
  const [donorName, setDonorName] = useState<string>('');
  const [blessingNote, setBlessingNote] = useState<string>('');
  const [anonymous, setAnonymous] = useState<boolean>(false);
  const [payViaMaaser, setPayViaMaaser] = useState<boolean>(maaserOwedUSD > 0);
  const [receipt, setReceipt] = useState<CharityDonationEntry | null>(null);

  useEffect(() => {
    if (!appeal) return;
    setAmountUSD(54);
    setBlessingNote('');
    setReceipt(null);
    setPayViaMaaser(maaserOwedUSD > 0);
  }, [appeal, maaserOwedUSD]);

  useEffect(() => {
    if (!appeal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [appeal, onClose]);

  if (!appeal) return null;

  const displayTitle =
    appeal.privacyMasked && appeal.maskedDisplayTitle ? appeal.maskedDisplayTitle : appeal.title;

  async function handleDonate(e: React.FormEvent) {
    e.preventDefault();
    if (!appeal) return;
    const res = await recordCharityDonation({
      appeal,
      donorName,
      amountUSD,
      anonymous,
      paidViaMaaser: payViaMaaser,
      blessingNote,
    });
    onCompleteDonation(appeal.id, res.updatedAppeal, res.donation, payViaMaaser);
    setReceipt(res.donation);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="print-only-sheet max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print flex items-center justify-between border-b border-slate-100 bg-slate-950 px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <HeartHandshake className="h-5 w-5 text-amber-400" />
            <h2 className="text-base font-semibold">{t.appealsDonateBtn}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1">
            <p className="text-[11px] font-semibold text-indigo-700">
              {t.appealCategories[appeal.category] || appeal.category} · {appeal.location}
            </p>
            <h3 className="text-sm font-semibold text-slate-950">{displayTitle}</h3>
          </div>

          {receipt ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-amber-400/50 bg-slate-950 p-5 text-white space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                  <Award className="h-4 w-4" />
                  <span>{t.appealsReceiptTitle}</span>
                </div>
                <p className="font-display text-2xl font-bold tabular-nums" dir="ltr">
                  {formatMoneyFromUSD(receipt.amountUSD, currency)}
                </p>
                <p className="text-xs text-slate-300">
                  {receipt.donorDisplay} → {displayTitle}
                </p>
                {receipt.paidViaMaaser && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Logged in Module Q Maaser Ledger</span>
                  </p>
                )}
                {receipt.blessingNote && (
                  <p className="text-xs italic text-amber-200">"{receipt.blessingNote}"</p>
                )}
                <div className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-[11px]">
                  <span className="text-slate-400">SHA-256 Ref: </span>
                  <span className="font-mono-code text-amber-200" dir="ltr">
                    {receipt.receiptDigest}
                  </span>
                </div>
              </div>

              <div className="no-print flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>{t.certPrintBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  {t.close}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleDonate(e)} className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">Donation Amount</label>
                  <span className="text-xs font-bold text-indigo-700 tabular-nums" dir="ltr">
                    {formatMoneyFromUSD(amountUSD, currency)}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[18, 36, 54, 100, 180].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAmountUSD(val)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold tabular-nums ${
                        amountUSD === val
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-800'
                      }`}
                      dir="ltr"
                    >
                      {formatMoneyFromUSD(val, currency)}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={1}
                  required
                  value={amountUSD}
                  onChange={(e) => setAmountUSD(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold tabular-nums"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.torahDonorNameLabel}
                  </label>
                  <input
                    type="text"
                    disabled={anonymous}
                    value={anonymous ? 'Anonymous' : donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="Davit M."
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.maaserBlessingLabel}
                  </label>
                  <input
                    type="text"
                    value={blessingNote}
                    onChange={(e) => setBlessingNote(e.target.value)}
                    placeholder="Refuah Shlema / Binyan Adei Ad"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-700">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={anonymous}
                    onChange={(e) => setAnonymous(e.target.checked)}
                  />
                  <span>{t.maaserAnonymousLabel}</span>
                </label>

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
              </div>

              <p className="text-[11px] text-slate-500">{t.maaserSimulatedNotice}</p>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {t.appealsDonateBtn} ({formatMoneyFromUSD(amountUSD, currency)})
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
