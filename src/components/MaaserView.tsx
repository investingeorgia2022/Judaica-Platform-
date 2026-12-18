import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  HeartHandshake,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import type {
  ActiveTab,
  BusinessTransaction,
  CharityAppeal,
  Currency,
  EscrowDeal,
  Language,
  MaaserRecipient,
  MaaserRecipientCategory,
  MaaserTransfer,
  MaaserTransferMethod,
  MarketItem,
  TorahCampaign,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { computeCombinedNetProfitAllRoles } from '../services/businessAnalyticsService';
import { computeMaaserBalance } from '../services/maaserService';
import { formatMoneyFromUSD } from '../utils/currency';
import { exportRowsToCsv } from '../utils/csvExport';
import { MaaserTransferModal } from './MaaserTransferModal';

interface MaaserViewProps {
  t: TranslationDict;
  language: Language;
  currency: Currency;
  ratePercent: number;
  onChangeRatePercent: (rate: number) => void;
  manualTransactions: BusinessTransaction[];
  deals: EscrowDeal[];
  items: MarketItem[];
  torahCampaigns: TorahCampaign[];
  charityAppeals: CharityAppeal[];
  platformFeePercent: number;
  recipients: MaaserRecipient[];
  transfers: MaaserTransfer[];
  onAddRecipient: (recipient: MaaserRecipient) => void;
  onRemoveRecipient: (id: string) => void;
  onCommitTransfer: (transfer: MaaserTransfer) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function MaaserView({
  t,
  language,
  currency,
  ratePercent,
  onChangeRatePercent,
  manualTransactions,
  deals,
  items,
  torahCampaigns,
  charityAppeals,
  platformFeePercent,
  recipients,
  transfers,
  onAddRecipient,
  onRemoveRecipient,
  onCommitTransfer,
  onNavigateTab,
  onNotify,
}: MaaserViewProps) {
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [presetRecipientId, setPresetRecipientId] = useState<string | null>(null);
  const [addRecOpen, setAddRecOpen] = useState(false);

  // Add recipient form
  const [recName, setRecName] = useState('');
  const [recCategory, setRecCategory] = useState<MaaserRecipientCategory>('verified_charity_kollel');
  const [recLocation, setRecLocation] = useState('Jerusalem');
  const [recContact, setRecContact] = useState('');
  const [recMethod, setRecMethod] = useState<MaaserTransferMethod>('bit');
  const [recDetails, setRecDetails] = useState('');
  const [recLinkedCampaignId, setRecLinkedCampaignId] = useState('');
  const [recLinkedAppealId, setRecLinkedAppealId] = useState('');

  const combined = computeCombinedNetProfitAllRoles({
    manualTransactions,
    deals,
    items,
    torahCampaigns,
    platformFeePercent,
  });

  const balance = computeMaaserBalance({
    netProfitBasisUSD: combined.totalNetProfitUSD,
    ratePercent,
    transfers,
  });

  function handleSaveRecipient(e: React.FormEvent) {
    e.preventDefault();
    if (!recName.trim()) return;
    onAddRecipient({
      id: `rec-${Date.now()}`,
      displayName: recName.trim(),
      category: recCategory,
      location: recLocation.trim() || 'Israel / Diaspora',
      contact: recContact.trim() || 'Direct',
      preferredMethod: recMethod,
      transferDetails: recDetails.trim() || 'Saved Recipient Details',
      verified: recCategory === 'torah_campaign' || recCategory === 'charity_appeal',
      linkedCampaignId: recCategory === 'torah_campaign' ? recLinkedCampaignId || undefined : undefined,
      linkedAppealId: recCategory === 'charity_appeal' ? recLinkedAppealId || undefined : undefined,
      createdAt: new Date().toISOString(),
    });
    setRecName('');
    setRecContact('');
    setRecDetails('');
    setAddRecOpen(false);
    onNotify(t.toastSaved, 'success');
  }

  function handleExportCsv() {
    exportRowsToCsv(
      `kedushavault-maaser-ledger-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Date', 'Recipient', 'Category', 'Amount USD', 'Method', 'Anonymous', 'Blessing Note', 'Digest'],
      transfers.map((tx) => [
        tx.createdAt.slice(0, 10),
        tx.recipientName,
        tx.recipientCategory,
        tx.amountUSD,
        tx.method,
        tx.anonymous ? 'Yes' : 'No',
        tx.blessingNote || '',
        tx.receiptDigest,
      ])
    );
    onNotify(`${t.storeExportCsvBtn} (${transfers.length})`, 'success');
  }

  return (
    <section className="space-y-6">
      {/* Mobile Hub Switcher */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-200/70 p-1 md:hidden no-scrollbar">
        {(
          [
            ['dashboard', t.hubBuyerTab],
            ['store', t.hubStoreTab],
            ['business', t.hubBusinessTab],
            ['maaser', t.hubMaaserTab],
            ['bot', t.hubBotTab],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => onNavigateTab(id)}
            className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
              id === 'maaser' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Obsidian & Gold Maaser Calculation Vault */}
      <div className="rounded-3xl border border-amber-400/35 bg-slate-950 p-6 text-white sm:p-8 space-y-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
              <HeartHandshake className="h-4 w-4" />
              <span>Module Q · {t.maaserSimulatedNotice}</span>
            </div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.maaserTitle}</h1>
            <p className="text-sm text-slate-300">{t.maaserSubtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPresetRecipientId(recipients[0]?.id || null);
                setTransferModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{t.maaserTransferBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t.storeExportCsvBtn}</span>
            </button>
          </div>
        </div>

        {/* Rate Selector */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-slate-300">{t.maaserRateLabel}:</span>
          <div className="inline-flex rounded-xl bg-white/10 p-1">
            {[10, 20].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onChangeRatePercent(r)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                  ratePercent === r ? 'bg-amber-400 text-slate-950' : 'text-slate-200'
                }`}
              >
                {r === 10 ? t.maaserRate10 : t.maaserRate20}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">{t.maaserRateCustom} (%):</span>
            <input
              type="number"
              min={1}
              max={50}
              value={ratePercent}
              onChange={(e) =>
                onChangeRatePercent(Math.max(1, Math.min(50, Number(e.target.value) || 10)))
              }
              className="w-16 rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-xs font-bold text-white tabular-nums"
              dir="ltr"
            />
          </div>
        </div>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs text-slate-400">{t.maaserNetBasisLabel}</p>
            <p className="mt-1 text-xl font-bold text-white tabular-nums" dir="ltr">
              {formatMoneyFromUSD(balance.netProfitBasisUSD, currency)}
            </p>
            <p className="mt-1 text-[11px] text-slate-400 tabular-nums" dir="ltr">
              Sofer {formatMoneyFromUSD(combined.byRole.sofer, currency)} · Store{' '}
              {formatMoneyFromUSD(combined.byRole.store, currency)} · Reseller{' '}
              {formatMoneyFromUSD(combined.byRole.reseller, currency)}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs text-slate-400">
              {t.maaserObligationLabel} ({ratePercent}%)
            </p>
            <p className="mt-1 text-xl font-bold text-amber-300 tabular-nums" dir="ltr">
              {formatMoneyFromUSD(balance.calculatedObligationUSD, currency)}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs text-slate-400">{t.maaserAllocatedLabel}</p>
            <p className="mt-1 text-xl font-bold text-emerald-300 tabular-nums" dir="ltr">
              {formatMoneyFromUSD(balance.alreadyAllocatedUSD, currency)}
            </p>
          </div>
          <div
            className={`rounded-2xl border p-4 ${
              balance.isSettled
                ? 'border-emerald-400/40 bg-emerald-500/15'
                : 'border-amber-400/40 bg-amber-500/15'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-slate-200">{t.maaserOwedLabel}</p>
              {balance.isSettled && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {t.maaserSettledBadge}
                </span>
              )}
            </div>
            <p className="mt-1 text-xl font-bold text-white tabular-nums" dir="ltr">
              {formatMoneyFromUSD(balance.remainingOwedUSD, currency)}
            </p>
          </div>
        </div>

        <p className="text-[11px] leading-relaxed text-amber-200/90 border-t border-white/10 pt-4">
          {t.maaserHalachicDisclaimer}
        </p>
      </div>

      {/* Main Split: Recipients Directory + Ledger */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Saved Recipients Directory */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-950">{t.maaserRecipientsTitle}</h2>
            <button
              type="button"
              onClick={() => setAddRecOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>{t.maaserAddRecipientBtn}</span>
            </button>
          </div>

          {addRecOpen && (
            <form
              onSubmit={handleSaveRecipient}
              className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3"
            >
              <input
                type="text"
                required
                value={recName}
                onChange={(e) => setRecName(e.target.value)}
                placeholder="Recipient / Organization Name *"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={recCategory}
                  onChange={(e) => setRecCategory(e.target.value as MaaserRecipientCategory)}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                >
                  {(
                    [
                      'verified_charity_kollel',
                      'individual_family',
                      'platform_user',
                      'torah_campaign',
                      'charity_appeal',
                    ] as const
                  ).map((cat) => (
                    <option key={cat} value={cat}>
                      {t.maaserRecipientCategories[cat] || cat}
                    </option>
                  ))}
                </select>
                <select
                  value={recMethod}
                  onChange={(e) => setRecMethod(e.target.value as MaaserTransferMethod)}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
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

              {recCategory === 'torah_campaign' && (
                <select
                  value={recLinkedCampaignId}
                  onChange={(e) => setRecLinkedCampaignId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <option value="">Link Sefer Torah Campaign (optional)</option>
                  {torahCampaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id} — {c.title}
                    </option>
                  ))}
                </select>
              )}

              {recCategory === 'charity_appeal' && (
                <select
                  value={recLinkedAppealId}
                  onChange={(e) => setRecLinkedAppealId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <option value="">Link Community Tzedakah Appeal (optional)</option>
                  {charityAppeals.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.id} — {a.privacyMasked && a.maskedDisplayTitle ? a.maskedDisplayTitle : a.title}
                    </option>
                  ))}
                </select>
              )}

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={recLocation}
                  onChange={(e) => setRecLocation(e.target.value)}
                  placeholder="City / Location"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={recContact}
                  onChange={(e) => setRecContact(e.target.value)}
                  placeholder="Phone / Email / Telegram"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                value={recDetails}
                onChange={(e) => setRecDetails(e.target.value)}
                placeholder="Bit / PayBox / IBAN details"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{t.save}</span>
              </button>
            </form>
          )}

          <div className="space-y-2.5">
            {recipients.map((rec) => (
              <div
                key={rec.id}
                className="rounded-2xl border border-slate-200/80 bg-slate-50 p-3.5 space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="font-semibold text-slate-950 truncate">{rec.displayName}</p>
                      {rec.verified && <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
                    </div>
                    <p className="text-[11px] text-indigo-700">
                      {t.maaserRecipientCategories[rec.category] || rec.category} · {rec.location}
                    </p>
                    <p className="text-[11px] text-slate-500">{rec.transferDetails}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setPresetRecipientId(rec.id);
                        setTransferModalOpen(true);
                      }}
                      className="rounded-lg bg-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-800"
                    >
                      {t.maaserTransferBtn}
                    </button>
                    {!rec.linkedCampaignId && !rec.linkedAppealId && (
                      <button
                        type="button"
                        onClick={() => onRemoveRecipient(rec.id)}
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                        title={t.delete}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Immutable Maaser Transfer Ledger */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-950">{t.maaserLedgerTitle}</h2>
            <span className="text-xs font-semibold text-slate-500 tabular-nums" dir="ltr">
              {transfers.length} records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2 pe-3 font-semibold">Date</th>
                  <th className="py-2 px-3 font-semibold">Recipient</th>
                  <th className="py-2 px-3 font-semibold">Method</th>
                  <th className="py-2 px-3 font-semibold">Amount</th>
                  <th className="py-2 ps-3 font-semibold">Digest</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transfers.map((tx) => (
                  <tr key={tx.id}>
                    <td className="font-mono-code py-2.5 pe-3 text-slate-500" dir="ltr">
                      {tx.createdAt.slice(0, 10)}
                    </td>
                    <td className="py-2.5 px-3">
                      <p className="font-semibold text-slate-900">
                        {tx.recipientName}
                        {tx.anonymous && (
                          <span className="ms-1.5 text-[11px] font-normal text-slate-500">
                            (Anonymous)
                          </span>
                        )}
                      </p>
                      {tx.blessingNote && (
                        <p className="text-[11px] text-slate-500">"{tx.blessingNote}"</p>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {t.maaserMethods[tx.method] || tx.method}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700 tabular-nums" dir="ltr">
                      {formatMoneyFromUSD(tx.amountUSD, currency)}
                    </td>
                    <td className="font-mono-code py-2.5 ps-3 text-[11px] text-slate-500" dir="ltr">
                      {tx.receiptDigest}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <MaaserTransferModal
        open={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        t={t}
        language={language}
        currency={currency}
        recipients={recipients}
        initialRecipientId={presetRecipientId}
        remainingOwedUSD={balance.remainingOwedUSD}
        onCommitTransfer={onCommitTransfer}
        onNotify={onNotify}
      />
    </section>
  );
}
