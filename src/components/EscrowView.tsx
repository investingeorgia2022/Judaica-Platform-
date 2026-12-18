import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  KeyRound,
  Lock,
  Microscope,
  Package,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import type {
  ActiveTab,
  Currency,
  DisputeCase,
  EscrowDeal,
  EscrowStatus,
  IndependentSpecialist,
  StolenScrollAlert,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { SEED_SPECIALISTS } from '../data/seedData';
import { doesDealRequireMultiSig } from '../services/escrowService';
import { canAssignInspector, checkHashAgainstStolenRegistry } from '../services/trustService';
import { formatMoneyFromUSD } from '../utils/currency';

interface EscrowViewProps {
  t: TranslationDict;
  currency: Currency;
  deals: EscrowDeal[];
  disputes: DisputeCase[];
  stolenAlerts?: StolenScrollAlert[];
  specialists?: IndependentSpecialist[];
  onApproveProof: (dealId: string) => void;
  onMarkShipped: (dealId: string, trackingCode: string) => void;
  onConfirmDelivery: (dealId: string) => void;
  onReleaseFunds: (dealId: string) => void;
  onOpenDispute: (dealId: string, reason: string) => void;
  onOpenDisputeProtocol: (deal: EscrowDeal) => void;
  onResolveDispute: (dealId: string, outcome: 'release_to_seller' | 'refund_to_buyer') => void;
  onAssignInspector?: (dealId: string, inspectorId: string, inspectorLabel: string) => void;
  onOpenManuscriptModal?: () => void;
  onNavigateTab?: (tab: ActiveTab) => void;
}

export function EscrowView({
  t,
  currency,
  deals,
  disputes,
  stolenAlerts = [],
  specialists = SEED_SPECIALISTS,
  onApproveProof,
  onMarkShipped,
  onConfirmDelivery,
  onReleaseFunds,
  onOpenDispute,
  onOpenDisputeProtocol,
  onResolveDispute,
  onAssignInspector,
  onOpenManuscriptModal,
  onNavigateTab,
}: EscrowViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed' | 'disputed'>('all');
  const [deptFilter, setDeptFilter] = useState<'all' | 'stam' | 'judaica' | 'service'>('all');
  const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>({});
  const [disputeDrafts, setDisputeDrafts] = useState<Record<string, string>>({});
  const [disputeOpenDealId, setDisputeOpenDealId] = useState<string | null>(null);
  const [confirmReleaseDealId, setConfirmReleaseDealId] = useState<string | null>(null);
  const [expandedAuditIds, setExpandedAuditIds] = useState<Record<string, boolean>>({});
  const [inspectorSelections, setInspectorSelections] = useState<Record<string, string>>({});

  const filteredDeals = deals.filter((deal) => {
    if (deptFilter !== 'all' && deal.department !== deptFilter) return false;
    if (statusFilter === 'active') {
      return deal.status === 'inEscrow' || deal.status === 'shipped' || deal.status === 'inspection';
    }
    if (statusFilter === 'completed') {
      return deal.status === 'completed' || deal.status === 'refunded';
    }
    if (statusFilter === 'disputed') {
      return deal.status === 'disputed';
    }
    return true;
  });

  const stepOrder: EscrowStatus[] = ['inEscrow', 'shipped', 'inspection', 'completed'];

  function getStepIndex(status: EscrowStatus): number {
    const idx = stepOrder.indexOf(status);
    return idx === -1 ? 0 : idx;
  }

  return (
    <section className="space-y-6">
      {/* Banner */}
      <div className="rounded-3xl bg-slate-950 p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="max-w-2xl space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <Lock className="h-4 w-4" />
              <span>{t.simulatedDataNotice}</span>
            </div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.escrowTitle}</h1>
            <p className="text-sm text-slate-300">{t.escrowSubtitle}</p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-end">
            <p className="text-xs text-slate-300">{t.escrowFilterActive}</p>
            <p className="text-xl font-bold text-amber-300 tabular-nums" dir="ltr">
              {
                deals.filter(
                  (d) => d.status === 'inEscrow' || d.status === 'shipped' || d.status === 'inspection'
                ).length
              }
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
          {(
            [
              ['all', t.escrowFilterAll],
              ['active', t.escrowFilterActive],
              ['completed', t.escrowFilterCompleted],
              ['disputed', t.escrowFilterDisputed],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setStatusFilter(id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === id ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value as typeof deptFilter)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
        >
          <option value="all">{t.escrowDeptAll}</option>
          <option value="stam">{t.storeDeptStam}</option>
          <option value="judaica">{t.storeDeptJudaica}</option>
          <option value="service">{t.navEvents}</option>
        </select>
      </div>

      {/* Deal Cards */}
      {filteredDeals.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">{t.noResultsTitle}</p>
          <p className="mt-1 text-sm text-slate-500">{t.noResultsHint}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredDeals.map((deal) => {
            const currentIdx = getStepIndex(deal.status);
            const isDisputed = deal.status === 'disputed';
            const isRefunded = deal.status === 'refunded';
            const auditExpanded = Boolean(expandedAuditIds[deal.id]);
            const linkedDispute = disputes.find(
              (disp) => disp.dealId === deal.id || disp.id === deal.disputeCaseId
            );
            const stolenMatch = checkHashAgainstStolenRegistry(deal.hash, stolenAlerts);
            const multiSig = deal.gabbaiMultiSig;
            const multiSigRequired = doesDealRequireMultiSig(deal);
            const multiSigLocked = Boolean(
              multiSigRequired && (!multiSig?.gabbaiApprovedBy || !multiSig?.treasurerApprovedBy)
            );
            const isActiveDeal =
              deal.status === 'inEscrow' || deal.status === 'shipped' || deal.status === 'inspection';
            const selectedInspectorId =
              inspectorSelections[deal.id] ??
              deal.assignedInspectorId ??
              specialists[0]?.entityId ??
              '';
            const selectedSpec = specialists.find((s) => s.entityId === selectedInspectorId);
            const selectedInspectorLabel =
              selectedSpec?.fullName ??
              (selectedInspectorId === deal.storeId
                ? `Seller / Self (${deal.storeId})`
                : selectedInspectorId);
            const inspectorCoi = selectedInspectorId
              ? canAssignInspector(deal.storeId, selectedInspectorId)
              : { allowed: false, reason: 'Select an independent inspector.' };

            const statusColor =
              deal.status === 'completed'
                ? 'text-emerald-700'
                : deal.status === 'disputed' || deal.status === 'refunded'
                  ? 'text-rose-700'
                  : 'text-amber-700';

            return (
              <article
                key={deal.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5"
              >
                {/* Card Top Header */}
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-start">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono-code font-semibold text-slate-900" dir="ltr">
                        {deal.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-indigo-700">
                        {deal.department === 'stam'
                          ? t.storeDeptStam
                          : deal.department === 'service'
                            ? t.navEvents
                            : t.storeDeptJudaica}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-semibold ${statusColor}`}>
                        {t.escrowStatuses[deal.status]}
                      </span>
                    </div>
                    <h2 className="text-base font-semibold text-slate-950">{deal.itemTitle}</h2>
                    <p className="text-xs text-slate-500">
                      {deal.buyerName} → {deal.sellerName} ·{' '}
                      <span className="font-mono-code" dir="ltr">
                        {deal.hash}
                      </span>
                    </p>
                  </div>

                  <div className="text-start sm:text-end">
                    <p className="text-lg font-bold text-slate-950 tabular-nums" dir="ltr">
                      {formatMoneyFromUSD(deal.amountUSD, currency)}
                    </p>
                    {deal.couponCode && (
                      <p className="font-mono-code text-xs text-emerald-700" dir="ltr">
                        {deal.couponCode} (-{formatMoneyFromUSD(deal.discountUSD || 0, currency)})
                      </p>
                    )}
                    {deal.insuranceQuote && (
                      <p className="mt-0.5 text-xs text-slate-500" dir="ltr">
                        {t.insurancePreviewLabel}: {deal.insuranceQuote.policyNumber}
                      </p>
                    )}
                  </div>
                </div>

                {/* Custom Proof Badge & Bundle Breakdown */}
                {(deal.customProofStatus !== 'not_required' || (deal.bundleItems && deal.bundleItems.length > 0)) && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-xs">
                    {deal.customProofStatus !== 'not_required' && (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-slate-800">
                          {t.proofStatuses[deal.customProofStatus]}
                        </span>
                        {deal.customProofStatus === 'pending_proof' && (
                          <button
                            type="button"
                            onClick={() => onApproveProof(deal.id)}
                            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                          >
                            {t.approveCustomProofBtn}
                          </button>
                        )}
                      </div>
                    )}

                    {deal.bundleItems && deal.bundleItems.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="font-semibold text-slate-700">{t.bundleItemsLabel}</p>
                        {deal.bundleItems.map((bi) => (
                          <div
                            key={`${bi.itemId}-${bi.customSpec?.mode || 'std'}-${bi.customSpec?.dedicationText || 'plain'}-${bi.qty}`}
                            className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-1.5 text-slate-600"
                          >
                            <span>
                              {bi.title} ×{bi.qty}
                              {bi.customSpec?.dedicationText
                                ? ` · "${bi.customSpec.dedicationText}"`
                                : ''}
                            </span>
                            <span className="font-mono-code tabular-nums" dir="ltr">
                              {formatMoneyFromUSD(
                                (bi.unitPriceUSD + (bi.customSpec?.additionalFeeUSD || 0)) * bi.qty,
                                currency
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Lifecycle Stepper */}
                {!isDisputed && !isRefunded ? (
                  <div className="grid grid-cols-4 gap-2">
                    {stepOrder.map((stepKey, idx) => {
                      const reached = idx <= currentIdx;
                      return (
                        <div key={stepKey} className="space-y-1.5">
                          <div
                            className={`h-1.5 rounded-full transition-colors ${
                              reached ? 'bg-indigo-600' : 'bg-slate-200'
                            }`}
                          />
                          <p
                            className={`text-[11px] font-medium ${
                              reached ? 'text-slate-900' : 'text-slate-400'
                            }`}
                          >
                            {t.escrowStatuses[stepKey]}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>
                      {t.escrowStatuses[deal.status]}
                      {deal.disputeReason ? ` — ${deal.disputeReason}` : ''}
                    </span>
                  </div>
                )}

                {/* Tracking info if shipped */}
                {deal.trackingCode && (
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Truck className="h-4 w-4 text-indigo-600" />
                    <span className="font-mono-code" dir="ltr">
                      Tracking: {deal.trackingCode}
                    </span>
                  </div>
                )}

                {/* Interactive State Controls */}
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                  {deal.status === 'inEscrow' && (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={trackingInputs[deal.id] || ''}
                        onChange={(e) =>
                          setTrackingInputs((prev) => ({ ...prev, [deal.id]: e.target.value }))
                        }
                        placeholder={t.trackingPlaceholder}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                        dir="ltr"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onMarkShipped(
                            deal.id,
                            trackingInputs[deal.id] || `IL-${Math.floor(100000 + Math.random() * 899999)}`
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        <Package className="h-3.5 w-3.5" />
                        <span>{t.markShippedBtn}</span>
                      </button>
                    </div>
                  )}

                  {deal.status === 'shipped' && (
                    <button
                      type="button"
                      onClick={() => onConfirmDelivery(deal.id)}
                      className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      {t.confirmDeliveryBtn}
                    </button>
                  )}

                  {stolenMatch && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-900">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                      <span>
                        Stolen/Duplicate Hash Match ({stolenMatch.id}): {stolenMatch.itemTitle} — Escalate to Trust Center before release.
                      </span>
                    </div>
                  )}

                  {multiSigRequired && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs text-indigo-950">
                      <div className="flex items-center gap-2">
                        <KeyRound className="h-4 w-4 text-indigo-700 shrink-0" />
                        <span>
                          <strong>{t.gabMultiSigTitle}:</strong> Gabbai ({multiSig?.gabbaiApprovedBy || 'Pending'}) · Treasurer ({multiSig?.treasurerApprovedBy || 'Pending'})
                        </span>
                      </div>
                      {multiSigLocked && onNavigateTab && (
                        <button
                          type="button"
                          onClick={() => onNavigateTab('gabbai')}
                          className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-700"
                        >
                          {t.gabCoSignBtn}
                        </button>
                      )}
                    </div>
                  )}

                  {(isActiveDeal || deal.assignedInspectorId) && (
                    <div className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                          <ShieldCheck className="h-4 w-4 text-indigo-600" />
                          <span>{t.escInspectorSectionTitle}</span>
                        </span>
                        {deal.assignedInspectorId && (
                          <span className="rounded-lg bg-emerald-100 px-2 py-0.5 font-mono-code text-[11px] font-semibold text-emerald-900" dir="ltr">
                            {t.escAssignedLabel} {deal.assignedInspectorId}
                          </span>
                        )}
                      </div>
                      {isActiveDeal && (
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={selectedInspectorId}
                            onChange={(e) =>
                              setInspectorSelections((prev) => ({
                                ...prev,
                                [deal.id]: e.target.value,
                              }))
                            }
                            className="min-w-[220px] flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
                          >
                            <option value={deal.storeId}>
                              {t.escSellerSelfLabel} ({deal.storeId}) — COI
                            </option>
                            {specialists.map((spec) => (
                              <option key={spec.id} value={spec.entityId}>
                                {spec.fullName} ({spec.entityId} · {spec.role})
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={!inspectorCoi.allowed || !onAssignInspector}
                            onClick={() => {
                              if (!inspectorCoi.allowed || !onAssignInspector) return;
                              onAssignInspector(deal.id, selectedInspectorId, selectedInspectorLabel);
                            }}
                            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                              inspectorCoi.allowed && onAssignInspector
                                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                                : 'cursor-not-allowed bg-slate-200 text-slate-500'
                            }`}
                          >
                            {t.escAssignInspectorBtn}
                          </button>
                        </div>
                      )}
                      {isActiveDeal && !inspectorCoi.allowed && inspectorCoi.reason && (
                        <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] text-rose-900">
                          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                          <span>{inspectorCoi.reason}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {deal.status === 'inspection' && (
                    <>
                      {multiSigLocked ? (
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-950">
                          <Lock className="h-3.5 w-3.5 text-amber-700" />
                          <span>{t.gabMultiSigLockNotice}</span>
                        </span>
                      ) : confirmReleaseDealId === deal.id ? (
                        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5">
                          <span className="text-xs font-medium text-emerald-900">
                            {t.confirmReleasePrompt}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmReleaseDealId(null);
                              onReleaseFunds(deal.id);
                            }}
                            className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            {t.confirmReleaseYes}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmReleaseDealId(null)}
                            className="rounded-lg px-2 py-1 text-xs text-slate-600 hover:bg-white"
                          >
                            {t.cancel}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmReleaseDealId(deal.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{t.releaseFundsBtn}</span>
                        </button>
                      )}
                    </>
                  )}

                  {deal.department === 'stam' && onOpenManuscriptModal && (
                    <button
                      type="button"
                      onClick={onOpenManuscriptModal}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                    >
                      <Microscope className="h-3.5 w-3.5" />
                      <span>{t.msCheckBtn}</span>
                    </button>
                  )}

                  {(deal.status === 'inEscrow' ||
                    deal.status === 'shipped' ||
                    deal.status === 'inspection') && (
                    <>
                      {disputeOpenDealId === deal.id ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={disputeDrafts[deal.id] || ''}
                            onChange={(e) =>
                              setDisputeDrafts((prev) => ({ ...prev, [deal.id]: e.target.value }))
                            }
                            placeholder={t.disputeReasonPlaceholder}
                            className="rounded-xl border border-rose-200 px-3 py-2 text-xs text-slate-900 focus:border-rose-500 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              onOpenDispute(deal.id, disputeDrafts[deal.id] || 'Inspection discrepancy');
                              setDisputeOpenDealId(null);
                            }}
                            className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                          >
                            {t.submitDisputeBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDisputeOpenDealId(null)}
                            className="rounded-xl px-2.5 py-2 text-xs text-slate-600 hover:bg-slate-100"
                          >
                            {t.cancel}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setDisputeOpenDealId(deal.id)}
                          className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                        >
                          {t.openDisputeBtn}
                        </button>
                      )}
                    </>
                  )}

                  {(deal.status === 'inEscrow' ||
                    deal.status === 'shipped' ||
                    deal.status === 'inspection' ||
                    deal.status === 'disputed') && (
                    <button
                      type="button"
                      onClick={() => onOpenDisputeProtocol(deal)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                    >
                      <Scale className="h-3.5 w-3.5 text-amber-700" />
                      <span>
                        {t.disputeProtocolBtn}
                        {linkedDispute ? ` (${linkedDispute.stage})` : ''}
                      </span>
                    </button>
                  )}

                  {deal.status === 'disputed' && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onResolveDispute(deal.id, 'release_to_seller')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>{t.resolveReleaseSellerBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onResolveDispute(deal.id, 'refund_to_buyer')}
                        className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        {t.resolveRefundBuyerBtn}
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedAuditIds((prev) => ({ ...prev, [deal.id]: !prev[deal.id] }))
                    }
                    className="ms-auto inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    <span>
                      {t.auditLogToggle} ({deal.auditLog.length})
                    </span>
                    {auditExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {/* Expandable Audit Log */}
                {auditExpanded && (
                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 space-y-2">
                    {deal.auditLog.map((entry) => (
                      <div
                        key={`${entry.timestamp}-${entry.status}-${entry.actor}`}
                        className="flex flex-col justify-between gap-1 border-b border-slate-200/70 pb-2 text-xs last:border-b-0 last:pb-0 sm:flex-row"
                      >
                        <div>
                          <span className="font-semibold text-slate-900">{entry.actor}</span>
                          <span className="mx-1.5 text-slate-400">·</span>
                          <span className="text-slate-700">{entry.note}</span>
                        </div>
                        <span className="font-mono-code text-[11px] text-slate-500 shrink-0" dir="ltr">
                          {entry.timestamp.slice(0, 16).replace('T', ' ')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
