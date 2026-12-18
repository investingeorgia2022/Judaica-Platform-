import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  Globe2,
  Landmark,
  Plane,
  Printer,
  Receipt,
  ShieldAlert,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type {
  Currency,
  CustomsCorridor,
  TaxReceiptDraft,
  TaxReceiptJurisdiction,
} from '../types';
import {
  computeIsraelSec46TaxCreditUSD,
  createTaxReceiptDraft,
  evaluateIsraelSec46Credit,
  getCustomsCorridorGuidance,
  IL_SEC46_2026_MAX_ILS,
  IL_SEC46_2026_MIN_ILS,
  isAnonymousOrBlankDonor,
  type Sec46DonorType,
} from '../services/complianceService';
import { formatMoneyFromUSD } from '../utils/currency';

interface ComplianceCenterViewProps {
  t: TranslationDict;
  currency: Currency;
  receipts: TaxReceiptDraft[];
  onCreateReceipt: (receipt: TaxReceiptDraft) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

const CORRIDOR_OPTIONS: CustomsCorridor[] = [
  'il_to_ge',
  'il_to_eu',
  'il_to_us',
  'ge_to_il',
  'us_eu_to_il',
];

export function ComplianceCenterView({
  t,
  currency,
  receipts,
  onCreateReceipt,
  onNotify,
}: ComplianceCenterViewProps) {
  const [subTab, setSubTab] = useState<'tax' | 'customs'>('tax');

  // Tax form state (Module X1)
  const [jurisdiction, setJurisdiction] = useState<TaxReceiptJurisdiction>('il_sec46_2026');
  const [orgName, setOrgName] = useState('Kehillat Kedusha Tzedakah Fund (Amuta #580-112-409 Demo)');
  const [orgReg, setOrgReg] = useState('Amuta 580112409');
  const [donorName, setDonorName] = useState('');
  const [donorId, setDonorId] = useState('');
  const [donorType, setDonorType] = useState<Sec46DonorType>('individual');
  const [amountUSD, setAmountUSD] = useState('360');
  const [paymentMethod, setPaymentMethod] =
    useState<TaxReceiptDraft['paymentMethod']>('transfer');
  const [postDatedDue, setPostDatedDue] = useState('2027-01-15');
  const [postDatedRef, setPostDatedRef] = useState('');
  const [noGoodsServices, setNoGoodsServices] = useState(true);
  const [nonCashDesc, setNonCashDesc] = useState('');
  const [selectedReceiptId, setSelectedReceiptId] = useState<string>(receipts[0]?.id || '');

  // Customs & Invoice state (Module X2)
  const [corridor, setCorridor] = useState<CustomsCorridor>('il_to_ge');
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [invExporter, setInvExporter] = useState('Sofer Yerushalayim Vault Atelier · Jerusalem, IL');
  const [invImporter, setInvImporter] = useState('Tbilisi Great Synagogue · Leselidze St, Tbilisi, GE');
  const [invItemDesc, setInvItemDesc] = useState('Handwritten Kosher Megillat Esther on Shlil Parchment + Silver Case');
  const [invHsNote, setInvHsNote] = useState('HS 4901 / 9705 (Broker Verify)');
  const [invDeclaredUSD, setInvDeclaredUSD] = useState('2450');

  const activeReceipt =
    receipts.find((r) => r.id === selectedReceiptId) || receipts[0] || null;
  const parsedAmount = Math.max(0, Number(amountUSD) || 0);
  const sec46Evaluation = evaluateIsraelSec46Credit(parsedAmount, donorType);
  const estimatedCredit =
    jurisdiction === 'il_sec46_2026' ? computeIsraelSec46TaxCreditUSD(parsedAmount, donorType) : 0;

  const corridorInfo = getCustomsCorridorGuidance(corridor);

  const handleJurisdictionSwitch = (next: TaxReceiptJurisdiction) => {
    setJurisdiction(next);
    if (next === 'il_sec46_2026') {
      setOrgName('Kehillat Kedusha Tzedakah Fund (Amuta #580-112-409 Demo)');
      setOrgReg('Amuta 580112409');
    } else {
      setOrgName('Tbilisi & Jerusalem Torah Heritage Inc. (Demo)');
      setOrgReg('EIN 84-2910482');
    }
  };

  const handleSubmitReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0) {
      onNotify('Enter a positive contribution amount in USD.', 'warning');
      return;
    }
    if (jurisdiction === 'il_sec46_2026') {
      if (isAnonymousOrBlankDonor(donorName, donorId)) {
        onNotify(
          'Israel Section 46 (2026) prohibits anonymous or blank-ID drafts. Enter full donor name and Teudat Zehut / Company #. ',
          'error'
        );
        return;
      }
      if (!sec46Evaluation.eligible) {
        onNotify(
          sec46Evaluation.reason === 'below_min'
            ? `Amount (₪${sec46Evaluation.amountILS.toLocaleString()}) is below the 2026 Sec. 46 minimum of ₪${IL_SEC46_2026_MIN_ILS}.`
            : `Amount (₪${sec46Evaluation.amountILS.toLocaleString()}) exceeds the 2026 Sec. 46 statutory ceiling of ₪${IL_SEC46_2026_MAX_ILS.toLocaleString()}.`,
          'error'
        );
        return;
      }
    } else if (!donorName.trim() || !donorId.trim()) {
      onNotify('Enter donor name and reference number.', 'warning');
      return;
    }

    const draft = createTaxReceiptDraft({
      jurisdiction,
      organizationName: orgName,
      organizationRegOrEin: orgReg,
      donorName,
      donorIdOrCompanyNumber: donorId,
      donorType,
      amountUSD: parsedAmount,
      paymentMethod,
      postDatedCheckDue: postDatedDue,
      postDatedCheckBankRef: postDatedRef || 'CHK-44102',
      noGoodsServicesProvided: noGoodsServices,
      nonCashDescription: paymentMethod === 'non_cash' ? nonCashDesc : undefined,
    });
    onCreateReceipt(draft);
    setSelectedReceiptId(draft.id);
    setDonorName('');
    setDonorId('');
    onNotify(`Draft Receipt Preview created: ${draft.receiptNumber}`, 'success');
  };

  const toggleDoc = (doc: string) => {
    const key = `${corridor}:${doc}`;
    setCheckedDocs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="no-print mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-amber-400">
              <Landmark className="h-5 w-5" />
            </span>
            <h1 className="font-display text-xl font-bold text-slate-950 sm:text-2xl">
              {t.compTitle}
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-600">{t.compSubtitle}</p>
        </div>

        {/* Sub-tab Switcher */}
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 self-start">
          <button
            type="button"
            onClick={() => setSubTab('tax')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              subTab === 'tax'
                ? 'bg-slate-950 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Receipt className="h-4 w-4 text-amber-400" />
            <span>{t.compTaxTab}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('customs')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              subTab === 'customs'
                ? 'bg-slate-950 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Plane className="h-4 w-4 text-indigo-400" />
            <span>{t.compCustomsTab}</span>
          </button>
        </div>
      </div>

      {/* ==================== TAB 1: TAX RECEIPT ADAPTER ==================== */}
      {subTab === 'tax' && (
        <div className="space-y-6">
          {/* Mandatory Demo Disclaimer Banner */}
          <div className="no-print flex items-start gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-amber-950">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div className="text-xs sm:text-sm">
              <p className="font-bold uppercase tracking-wide text-amber-900">
                Demo Preview — NOT an Official Tax Receipt
              </p>
              <p className="mt-0.5 text-amber-900/90">{t.compTaxDisclaimer}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Form Builder */}
            <form
              onSubmit={handleSubmitReceipt}
              className="no-print space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-950">
                  {t.compIssuePreviewBtn}
                </h2>
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => handleJurisdictionSwitch('il_sec46_2026')}
                    className={`rounded-md px-2.5 py-1 font-semibold ${
                      jurisdiction === 'il_sec46_2026'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600'
                    }`}
                  >
                    IL Sec. 46 (2026)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleJurisdictionSwitch('us_501c3')}
                    className={`rounded-md px-2.5 py-1 font-semibold ${
                      jurisdiction === 'us_501c3'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600'
                    }`}
                  >
                    US 501(c)(3)
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {jurisdiction === 'il_sec46_2026'
                    ? 'Amuta / Organization Name'
                    : '501(c)(3) Organization Name'}
                </label>
                <input
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {jurisdiction === 'il_sec46_2026' ? 'Amuta Registration #' : 'Federal EIN'}
                  </label>
                  <input
                    type="text"
                    value={orgReg}
                    onChange={(e) => setOrgReg(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Amount (USD)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={amountUSD}
                    onChange={(e) => setAmountUSD(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Donor Full Name
                  </label>
                  <input
                    type="text"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="e.g. Davit M."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {jurisdiction === 'il_sec46_2026'
                      ? 'Teudat Zehut / Company ID'
                      : 'Donor Tax Ref / Address'}
                  </label>
                  <input
                    type="text"
                    value={donorId}
                    onChange={(e) => setDonorId(e.target.value)}
                    placeholder={jurisdiction === 'il_sec46_2026' ? '034512891' : 'NY-Donor-01'}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as TaxReceiptDraft['paymentMethod'])
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="transfer">Bank Transfer / Bit / PayBox</option>
                  <option value="card">Credit / Debit Card</option>
                  <option value="check_postdated">Post-Dated Check (שיק דחוי)</option>
                  <option value="non_cash">Non-Cash Ritual Artifact Contribution</option>
                </select>
              </div>

              {paymentMethod === 'check_postdated' && (
                <div className="grid grid-cols-1 gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-indigo-950">
                      Check Due Date
                    </label>
                    <input
                      type="date"
                      value={postDatedDue}
                      onChange={(e) => setPostDatedDue(e.target.value)}
                      className="w-full rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-indigo-950">
                      Bank & Check # Ref
                    </label>
                    <input
                      type="text"
                      value={postDatedRef}
                      onChange={(e) => setPostDatedRef(e.target.value)}
                      placeholder="Leumi #88219"
                      className="w-full rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'non_cash' && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Non-Cash Contribution Description (no valuation assumed)
                  </label>
                  <input
                    type="text"
                    value={nonCashDesc}
                    onChange={(e) => setNonCashDesc(e.target.value)}
                    placeholder="e.g. Velvet Parochet textile Set"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
              )}

              <label className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={noGoodsServices}
                  onChange={(e) => setNoGoodsServices(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300"
                />
                <span>
                  No goods or services were provided in exchange for this contribution (IRS / ITA substantiation toggle).
                </span>
              </label>

              {jurisdiction === 'il_sec46_2026' && (
                <div className="space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-emerald-950">{t.compDonorTypeLabel}</span>
                    <div className="inline-flex rounded-lg border border-emerald-300 bg-white p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setDonorType('individual')}
                        className={`rounded-md px-2 py-0.5 font-semibold ${
                          donorType === 'individual'
                            ? 'bg-emerald-700 text-white'
                            : 'text-emerald-900'
                        }`}
                      >
                        {t.compDonorIndividualLabel}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDonorType('corporate')}
                        className={`rounded-md px-2 py-0.5 font-semibold ${
                          donorType === 'corporate'
                            ? 'bg-emerald-700 text-white'
                            : 'text-emerald-900'
                        }`}
                      >
                        {t.compDonorCorporateLabel}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-emerald-900">
                      ILS Equivalent (1 USD = {sec46Evaluation.ilsRate.toFixed(2)} ₪)
                    </span>
                    <span className="font-bold text-emerald-950 tabular-nums" dir="ltr">
                      ₪{sec46Evaluation.amountILS.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-emerald-950">
                      {t.compSec46CreditLabel} ({Math.round(sec46Evaluation.creditRate * 100)}%)
                    </span>
                    <span className="font-bold text-emerald-800 tabular-nums" dir="ltr">
                      {formatMoneyFromUSD(estimatedCredit, currency, { showDecimals: true })} (₪
                      {sec46Evaluation.estimatedCreditILS.toLocaleString()})
                    </span>
                  </div>

                  {!sec46Evaluation.eligible ? (
                    <p className="rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-800">
                      {sec46Evaluation.reason === 'below_min'
                        ? `Ineligible under 2026 Sec. 46: minimum cumulative threshold is ₪${IL_SEC46_2026_MIN_ILS} (~$${Math.ceil(IL_SEC46_2026_MIN_ILS / sec46Evaluation.ilsRate)} USD).`
                        : `Exceeds 2026 Sec. 46 statutory ceiling of ₪${IL_SEC46_2026_MAX_ILS.toLocaleString()}.`}
                    </p>
                  ) : (
                    <p className="text-[11px] text-emerald-900/90">
                      Statutory bounds met (₪{IL_SEC46_2026_MIN_ILS} – ₪
                      {IL_SEC46_2026_MAX_ILS.toLocaleString()}). {sec46Evaluation.incomeCapAdvisory}
                    </p>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
              >
                {t.compIssuePreviewBtn}
              </button>
            </form>

            {/* Saved Drafts & Printable Sheet */}
            <div className="space-y-4 lg:col-span-7">
              {/* Saved Receipt Selector */}
              <div className="no-print flex flex-wrap gap-2">
                {receipts.map((rec) => {
                  const active = activeReceipt?.id === rec.id;
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => setSelectedReceiptId(rec.id)}
                      className={`rounded-xl border px-3 py-2 text-start text-xs transition-colors ${
                        active
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-bold tabular-nums">{rec.receiptNumber}</div>
                      <div className="text-[11px] text-slate-500">
                        {rec.donorName} · {formatMoneyFromUSD(rec.amountUSD, currency)}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Printable Preview Document */}
              {activeReceipt && (
                <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold uppercase text-amber-900">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Demo Preview — NOT an Official Tax Receipt
                      </span>
                      <h3 className="mt-2 font-display text-lg font-bold text-slate-950">
                        {activeReceipt.organizationName}
                      </h3>
                      <p className="text-xs text-slate-500">{activeReceipt.organizationRegOrEin}</p>
                    </div>
                    <div className="text-end">
                      <div className="text-xs font-semibold text-slate-500">{t.compDraftReceiptNum}</div>
                      <div className="font-mono text-sm font-bold text-slate-950 tabular-nums" dir="ltr">
                        {activeReceipt.receiptNumber}
                      </div>
                      <div className="text-xs text-slate-500 tabular-nums" dir="ltr">
                        {activeReceipt.donationDate}
                      </div>
                    </div>
                  </div>

                  <dl className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <dt className="text-slate-500">{t.compJurisdictionLabel}</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">
                        {activeReceipt.jurisdiction === 'il_sec46_2026'
                          ? 'Israel 2026 Terumot Yisrael (Section 46 Draft)'
                          : 'United States IRS 501(c)(3) Draft'}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <dt className="text-slate-500">{t.compDonorTaxIdLabel}</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">
                        {activeReceipt.donorName} (<span dir="ltr">{activeReceipt.donorIdOrCompanyNumber}</span>)
                      </dd>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <dt className="text-slate-500">{t.compContributionAmountLabel}</dt>
                      <dd className="mt-0.5 text-base font-bold text-slate-950 tabular-nums" dir="ltr">
                        {formatMoneyFromUSD(activeReceipt.amountUSD, currency)} (${activeReceipt.amountUSD} USD)
                      </dd>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <dt className="text-slate-500">{t.compItaRefLabel}</dt>
                      <dd className="mt-0.5 font-mono text-[11px] font-semibold text-indigo-800" dir="ltr">
                        {activeReceipt.taxAuthorityAllocationPlaceholder}
                      </dd>
                    </div>
                  </dl>

                  {activeReceipt.paymentMethod === 'check_postdated' && (
                    <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-950">
                      Post-Dated Check Due: <strong>{activeReceipt.postDatedCheckDue}</strong> · Ref:{' '}
                      <strong>{activeReceipt.postDatedCheckBankRef}</strong>
                    </div>
                  )}

                  {activeReceipt.jurisdiction === 'il_sec46_2026' && (
                    <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
                      <span>{t.compSec46CreditLabel}</span>
                      <strong className="tabular-nums">
                        {formatMoneyFromUSD(activeReceipt.estimatedCreditUSD, currency, {
                          showDecimals: true,
                        })}
                      </strong>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                    <p className="text-[11px] text-slate-500">
                      {activeReceipt.noGoodsServicesProvided
                        ? 'Substantiation: No goods or services were provided in exchange for this donation.'
                        : 'Partial benefit exchange noted — consult registered charity accountant.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="no-print inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>{t.certPrintBtn}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: CUSTOMS & COMMERCIAL INVOICE ==================== */}
      {subTab === 'customs' && (
        <div className="space-y-6">
          {/* Broker Notice */}
          <div className="no-print flex items-start gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 p-4 text-xs text-indigo-950 sm:text-sm">
            <Globe2 className="mt-0.5 h-5 w-5 shrink-0 text-indigo-700" />
            <p>{t.compCustomsDisclaimer}</p>
          </div>

          {/* Route Selector */}
          <div className="no-print flex flex-wrap gap-2">
            {CORRIDOR_OPTIONS.map((opt) => {
              const info = getCustomsCorridorGuidance(opt);
              const active = corridor === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setCorridor(opt)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-slate-950 bg-slate-950 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {info.routeLabel}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Corridor Checklist & HS Notes */}
            <div className="no-print space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
              <div>
                <h2 className="text-base font-bold text-slate-950">{corridorInfo.routeLabel}</h2>
                <p className="mt-1 text-xs font-medium text-indigo-700">
                  {corridorInfo.recommendedCourierMode}
                </p>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                <div className="font-bold">VAT / Duty Guidance</div>
                <p className="mt-1">{corridorInfo.vatDutyNote}</p>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Required Export & Broker Checklist
                </h3>
                <div className="space-y-2">
                  {corridorInfo.requiredDocs.map((doc) => {
                    const key = `${corridor}:${doc}`;
                    const done = !!checkedDocs[key];
                    return (
                      <label
                        key={doc}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs transition-colors ${
                          done
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                            : 'border-slate-200 bg-slate-50 text-slate-800'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={() => toggleDoc(doc)}
                          className="mt-0.5 rounded border-slate-300"
                        />
                        <span>{doc}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  HS Tariff Review Notes
                </h3>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {corridorInfo.suggestedHsReviewNotes.map((note) => (
                    <li key={note} className="flex items-start gap-1.5">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Printable Commercial Invoice Preview */}
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="h-5 w-5 text-indigo-600" />
                  <h3 className="font-display text-lg font-bold text-slate-950">
                    Commercial Invoice Draft — {corridorInfo.routeLabel}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>{t.compPrintInvoiceBtn}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Shipper / Exporter
                  </label>
                  <input
                    type="text"
                    value={invExporter}
                    onChange={(e) => setInvExporter(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Consignee / Importer
                  </label>
                  <input
                    type="text"
                    value={invImporter}
                    onChange={(e) => setInvImporter(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-semibold text-slate-600">
                    Ritual Item Description
                  </label>
                  <input
                    type="text"
                    value={invItemDesc}
                    onChange={(e) => setInvItemDesc(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Suggested HS / Tariff Note (Verify w/ Broker)
                  </label>
                  <input
                    type="text"
                    value={invHsNote}
                    onChange={(e) => setInvHsNote(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Declared Value (USD)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={invDeclaredUSD}
                    onChange={(e) => setInvDeclaredUSD(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold tabular-nums"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Declared Customs Valuation ({currency})</span>
                  <span className="text-base font-bold text-slate-950 tabular-nums">
                    {formatMoneyFromUSD(Math.max(0, Number(invDeclaredUSD) || 0), currency)}
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-slate-500">
                  Draft Commercial Invoice generated inside KedushaVault Compliance Center. Final customs tariff code, religious exemption eligibility, and VAT liability must be confirmed with a licensed customs broker.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
