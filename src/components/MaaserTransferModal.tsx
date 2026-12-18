import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, HeartHandshake, X } from 'lucide-react';
import type {
  Currency,
  Language,
  MaaserRecipient,
  MaaserTransfer,
  MaaserTransferMethod,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import {
  buildSimulatedTransferNotification,
  createMaaserTransferRecord,
} from '../services/maaserService';
import { formatMoneyFromUSD } from '../utils/currency';

interface MaaserTransferModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDict;
  language: Language;
  currency: Currency;
  recipients: MaaserRecipient[];
  initialRecipientId?: string | null;
  remainingOwedUSD: number;
  onCommitTransfer: (transfer: MaaserTransfer) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function MaaserTransferModal({
  open,
  onClose,
  t,
  language,
  currency,
  recipients,
  initialRecipientId,
  remainingOwedUSD,
  onCommitTransfer,
  onNotify,
}: MaaserTransferModalProps) {
  const [recipientId, setRecipientId] = useState<string>(initialRecipientId || recipients[0]?.id || '');
  const [amountUSD, setAmountUSD] = useState<number>(Math.max(18, Math.round(remainingOwedUSD || 100)));
  const [method, setMethod] = useState<MaaserTransferMethod>('bit');
  const [anonymous, setAnonymous] = useState<boolean>(false);
  const [blessingNote, setBlessingNote] = useState<string>('');
  const [notificationPreview, setNotificationPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const chosen =
      (initialRecipientId && recipients.find((r) => r.id === initialRecipientId)) || recipients[0];
    if (chosen) {
      setRecipientId(chosen.id);
      setMethod(chosen.preferredMethod);
    }
    setAmountUSD(Math.max(18, Math.round(remainingOwedUSD || 100)));
    setNotificationPreview(null);
  }, [open, initialRecipientId, recipients, remainingOwedUSD]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const selectedRecipient = recipients.find((r) => r.id === recipientId) ?? recipients[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRecipient) return;

    const record = await createMaaserTransferRecord({
      recipient: selectedRecipient,
      amountUSD,
      method,
      anonymous,
      blessingNote,
    });

    onCommitTransfer(record);

    const preview = buildSimulatedTransferNotification({
      language,
      currency,
      recipientName: selectedRecipient.displayName,
      amountUSD: record.amountUSD,
      methodLabel: t.maaserMethods[method] || method,
      anonymous,
      blessingNote: record.blessingNote,
      receiptDigest: record.receiptDigest,
    });
    setNotificationPreview(preview);
  }

  function handleCopyPreview() {
    if (!notificationPreview) return;
    navigator.clipboard?.writeText(notificationPreview);
    onNotify(t.toastCopied, 'success');
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-950 px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <HeartHandshake className="h-5 w-5 text-amber-400" />
            <h2 className="text-base font-semibold">{t.maaserTransferBtn}</h2>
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
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[11px] text-amber-950">
            {t.maaserSimulatedNotice}
          </div>

          {notificationPreview ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
                <span>Maaser Allocation Recorded in Ledger</span>
              </div>

              <div className="rounded-2xl bg-slate-950 p-4 text-xs text-slate-100 whitespace-pre-wrap leading-relaxed">
                {notificationPreview}
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleCopyPreview}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Message (WhatsApp / Telegram / Email)</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  {t.close}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Recipient</label>
                <select
                  value={recipientId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setRecipientId(nextId);
                    const rec = recipients.find((r) => r.id === nextId);
                    if (rec) setMethod(rec.preferredMethod);
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  {recipients.map((rec) => (
                    <option key={rec.id} value={rec.id}>
                      {rec.displayName} ({t.maaserRecipientCategories[rec.category] || rec.category})
                    </option>
                  ))}
                </select>
                {selectedRecipient && (
                  <p className="mt-1 text-[11px] text-slate-500">
                    {selectedRecipient.transferDetails} · {selectedRecipient.contact}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">Amount (USD)</label>
                  <span className="text-[11px] text-slate-500 tabular-nums" dir="ltr">
                    {formatMoneyFromUSD(amountUSD, currency)}
                  </span>
                </div>

                {remainingOwedUSD > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {[
                      ['25%', Math.max(1, Math.round(remainingOwedUSD * 0.25))],
                      ['50%', Math.max(1, Math.round(remainingOwedUSD * 0.5))],
                      ['100%', Math.max(1, Math.round(remainingOwedUSD))],
                    ].map(([lbl, val]) => (
                      <button
                        key={String(lbl)}
                        type="button"
                        onClick={() => setAmountUSD(Number(val))}
                        className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-800 hover:bg-indigo-100 tabular-nums"
                      >
                        {lbl} ({formatMoneyFromUSD(Number(val), currency)})
                      </button>
                    ))}
                  </div>
                )}

                <input
                  type="number"
                  min={1}
                  required
                  value={amountUSD}
                  onChange={(e) => setAmountUSD(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Transfer Method</label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value as MaaserTransferMethod)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  {(['bit', 'paybox', 'bank_iban', 'internal_vault', 'cash_self_reported'] as const).map(
                    (m) => (
                      <option key={m} value={m}>
                        {t.maaserMethods[m] || m}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.maaserBlessingLabel}
                </label>
                <input
                  type="text"
                  value={blessingNote}
                  onChange={(e) => setBlessingNote(e.target.value)}
                  placeholder="L'Hatzlacha / Refuah Shlema..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={anonymous}
                  onChange={(e) => setAnonymous(e.target.checked)}
                />
                <span>{t.maaserAnonymousLabel}</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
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
                  {t.maaserRecordTransferBtn}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
