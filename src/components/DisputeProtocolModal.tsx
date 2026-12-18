import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  FileCheck,
  Microscope,
  Printer,
  Scale,
  ShieldAlert,
  Split,
  X,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type {
  Currency,
  DisputeCase,
  DisputeReasonCategory,
  EscrowDeal,
  HalachicDisputeStage,
  ManuscriptCheckResult,
  MediaAsset,
  OcrVerificationResult,
} from '../types';
import {
  createDisputeCase,
  DISPUTE_STAGES,
  resolveDisputeWithHash,
  updateDisputeCase,
} from '../services/disputeService';
import { formatMoneyFromUSD } from '../utils/currency';
import { MediaUploadManager } from './MediaUploadManager';

interface DisputeProtocolModalProps {
  t: TranslationDict;
  currency: Currency;
  deal: EscrowDeal | null;
  existingDispute?: DisputeCase | null;
  ocrReports: OcrVerificationResult[];
  manuscriptChecks?: ManuscriptCheckResult[];
  mediaAssets: MediaAsset[];
  onAddAssets: (newAssets: MediaAsset[]) => void;
  onUpdateAsset: (assetId: string, patch: Partial<MediaAsset>) => void;
  onRemoveAsset: (assetId: string) => void;
  onCreateDispute: (dispute: DisputeCase, deal: EscrowDeal) => void;
  onUpdateDispute: (dispute: DisputeCase) => void;
  onResolveDispute: (
    dispute: DisputeCase,
    deal: EscrowDeal,
    outcome: 'release_to_seller' | 'refund_to_buyer' | 'partial_split'
  ) => void;
  onOpenManuscriptModal?: () => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
  onClose: () => void;
}

export function DisputeProtocolModal({
  t,
  currency,
  deal,
  existingDispute,
  ocrReports,
  manuscriptChecks = [],
  mediaAssets,
  onAddAssets,
  onUpdateAsset,
  onRemoveAsset,
  onCreateDispute,
  onUpdateDispute,
  onResolveDispute,
  onOpenManuscriptModal,
  onNotify,
  onClose,
}: DisputeProtocolModalProps) {
  const [reasonCategory, setReasonCategory] = useState<DisputeReasonCategory>(
    existingDispute?.reasonCategory ?? 'condition_damage'
  );
  const [preferredTrack, setPreferredTrack] = useState<'peshara' | 'din_torah_panel'>(
    existingDispute?.preferredTrack ?? 'peshara'
  );
  const [claimSummary, setClaimSummary] = useState(
    existingDispute?.claimSummary ?? deal?.disputeReason ?? ''
  );
  const [evidenceIds, setEvidenceIds] = useState<string[]>(
    existingDispute?.evidenceIds ?? ocrReports.slice(0, 2).map((r) => r.id)
  );
  const [evidenceAssetIds, setEvidenceAssetIds] = useState<string[]>(
    existingDispute?.evidenceAssetIds ?? []
  );
  const [mediationProposal, setMediationProposal] = useState(
    existingDispute?.mediationProposal ?? ''
  );
  const [panelLabel, setPanelLabel] = useState(
    existingDispute?.assignedPanelLabel ??
      'Rabbinic & Craft Peshara Mediation Desk (Ref: PSR-IL-GEO)'
  );
  const [panelNotes, setPanelNotes] = useState(existingDispute?.panelReviewNotes ?? '');
  const [resolutionNotes, setResolutionNotes] = useState(
    existingDispute?.resolutionNotes ?? ''
  );
  const [showPrintableDossier, setShowPrintableDossier] = useState(false);

  useEffect(() => {
    if (existingDispute) {
      setReasonCategory(existingDispute.reasonCategory);
      setPreferredTrack(existingDispute.preferredTrack);
      setClaimSummary(existingDispute.claimSummary);
      setEvidenceIds(existingDispute.evidenceIds);
      setEvidenceAssetIds(existingDispute.evidenceAssetIds ?? []);
      setMediationProposal(existingDispute.mediationProposal ?? '');
      setPanelLabel(existingDispute.assignedPanelLabel);
      setPanelNotes(existingDispute.panelReviewNotes ?? '');
      setResolutionNotes(existingDispute.resolutionNotes ?? '');
    } else if (deal) {
      setClaimSummary(deal.disputeReason || '');
      setEvidenceIds(ocrReports.slice(0, 2).map((r) => r.id));
      setEvidenceAssetIds([]);
    }
  }, [existingDispute, deal, ocrReports]);

  useEffect(() => {
    if (!deal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [deal, onClose]);

  if (!deal) return null;

  const activeStage: HalachicDisputeStage = existingDispute?.stage ?? 'filing';

  const stageTitle = (stage: HalachicDisputeStage): string => {
    switch (stage) {
      case 'filing':
        return t.disputeStageFiling;
      case 'evidence_review':
        return t.disputeStageEvidence;
      case 'peshara_mediation':
        return t.disputeStagePeshara;
      case 'beis_din_panel':
        return t.disputeStagePanel;
      case 'resolved':
        return t.disputeStageResolved;
    }
  };

  function handleFileDispute() {
    if (!deal) return;
    if (!claimSummary.trim()) {
      onNotify(t.disputeClaimSummaryLabel, 'warning');
      return;
    }
    const created = createDisputeCase({
      deal,
      reasonCategory,
      claimSummary,
      preferredTrack,
      evidenceIds,
      evidenceAssetIds,
    });
    onCreateDispute(created, deal);
  }

  function handleSyncEvidence(nextStage?: HalachicDisputeStage) {
    if (!existingDispute) return;
    const updated = updateDisputeCase(existingDispute, {
      evidenceIds,
      evidenceAssetIds,
      stage: nextStage ?? existingDispute.stage,
    });
    onUpdateDispute(updated);
  }

  function handleSaveMediation(acceptBuyer?: boolean, acceptSeller?: boolean, nextStage?: HalachicDisputeStage) {
    if (!existingDispute) return;
    const updated = updateDisputeCase(existingDispute, {
      mediationProposal,
      mediationAcceptedByBuyer: acceptBuyer ?? existingDispute.mediationAcceptedByBuyer,
      mediationAcceptedBySeller: acceptSeller ?? existingDispute.mediationAcceptedBySeller,
      stage: nextStage ?? existingDispute.stage,
    });
    onUpdateDispute(updated);
    onNotify(t.toastSaved, 'success');
  }

  async function handleArbitratorResolve(
    outcome: 'release_to_seller' | 'refund_to_buyer' | 'partial_split'
  ) {
    if (!existingDispute || !deal) return;
    const notes =
      resolutionNotes.trim() ||
      panelNotes.trim() ||
      `Resolved under ${existingDispute.preferredTrack} review (${outcome}).`;
    const withNotes = updateDisputeCase(existingDispute, {
      assignedPanelLabel: panelLabel,
      panelReviewNotes: panelNotes,
      evidenceIds,
      evidenceAssetIds,
    });
    const resolved = await resolveDisputeWithHash({
      dispute: withNotes,
      outcome,
      resolutionNotes: notes,
    });
    onResolveDispute(resolved, deal, outcome);
  }

  const uploadedEvidenceAssets = mediaAssets.filter((a) => evidenceAssetIds.includes(a.id));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-950 px-6 py-5 text-white">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <Scale className="h-4 w-4" />
              <span className="font-mono-code" dir="ltr">
                {deal.id} · {existingDispute ? existingDispute.id : 'NEW CASE'}
              </span>
            </div>
            <h2 className="mt-1 text-lg font-bold">{t.disputeModalTitle}</h2>
            <p className="text-xs text-slate-300">
              {deal.itemTitle} ·{' '}
              <span className="font-mono-code tabular-nums" dir="ltr">
                {formatMoneyFromUSD(deal.amountUSD, currency)}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPrintableDossier((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{t.disputePrintDossierBtn}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-300 hover:bg-slate-800 hover:text-white"
              aria-label={t.close}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="space-y-5 p-6">
          {/* Mandatory Explicit Halachic Disclaimer Banner */}
          <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>{t.disputeDisclaimer}</p>
          </div>

          {/* 5-Stage Horizontal Stepper */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {DISPUTE_STAGES.map((st, idx) => {
              const activeIdx = DISPUTE_STAGES.indexOf(activeStage);
              const isCurrent = st === activeStage;
              const isDone = idx < activeIdx || activeStage === 'resolved';
              const canJump = Boolean(existingDispute) && idx > 0 && existingDispute?.stage !== 'resolved';
              return (
                <button
                  key={st}
                  type="button"
                  disabled={!canJump}
                  onClick={() => {
                    if (existingDispute && st !== 'filing' && st !== 'resolved') {
                      handleSyncEvidence(st);
                    }
                  }}
                  className={`rounded-xl border px-3 py-2 text-start text-xs transition-colors ${
                    isCurrent
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : isDone
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  <div className="font-mono-code text-[10px] opacity-75" dir="ltr">0{idx + 1}</div>
                  <div className="font-semibold">{stageTitle(st)}</div>
                </button>
              );
            })}
          </div>

          {/* Printable Dossier Packet */}
          {showPrintableDossier && (
            <div className="rounded-2xl border border-slate-300 bg-slate-50 p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                <strong className="text-sm text-slate-900">
                  Beis Din / Mediation Evidence Packet · {deal.id}
                </strong>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-slate-800"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print / Save PDF</span>
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <span className="text-slate-500">Buyer:</span> <strong>{deal.buyerName}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Seller:</span> <strong>{deal.sellerName}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Registry Hash:</span>{' '}
                  <span className="font-mono-code" dir="ltr">
                    {deal.hash}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Insurance Ref:</span>{' '}
                  <span className="font-mono-code" dir="ltr">
                    {deal.insuranceQuote?.policyNumber || 'N/A'}
                  </span>
                </div>
              </div>
              <div>
                <span className="font-semibold text-slate-700">Claim Summary:</span>{' '}
                <span>{claimSummary || 'Pending submission'}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-700">
                  Photo Evidence SHA-256 Digests ({uploadedEvidenceAssets.length}):
                </span>
                <ul className="mt-1 list-disc ps-4 font-mono-code text-[11px]" dir="ltr">
                  {uploadedEvidenceAssets.map((a) => (
                    <li key={a.id}>
                      {a.caption || a.id} — {a.sha256}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Stage 1: Filing */}
          {activeStage === 'filing' && (
            <div className="space-y-4 rounded-2xl border border-slate-200 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {t.disputeCategoryLabel}
                  </label>
                  <select
                    value={reasonCategory}
                    onChange={(e) => setReasonCategory(e.target.value as DisputeReasonCategory)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="authenticity">{t.disputeCatAuthenticity}</option>
                    <option value="condition_damage">{t.disputeCatDamage}</option>
                    <option value="delayed_transit">{t.disputeCatDelay}</option>
                    <option value="description_mismatch">{t.disputeCatMismatch}</option>
                    <option value="custom_spec_mismatch">{t.disputeCatCustomSpec}</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {t.disputeTrackLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPreferredTrack('peshara')}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                        preferredTrack === 'peshara'
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      {t.disputeTrackPeshara}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreferredTrack('din_torah_panel')}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                        preferredTrack === 'din_torah_panel'
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                          : 'border-slate-200 text-slate-700'
                      }`}
                    >
                      {t.disputeTrackPanel}
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {t.disputeClaimSummaryLabel}
                </label>
                <textarea
                  rows={3}
                  value={claimSummary}
                  onChange={(e) => setClaimSummary(e.target.value)}
                  placeholder={t.disputeReasonPlaceholder}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleFileDispute}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  {t.submitDisputeBtn}
                </button>
              </div>
            </div>
          )}

          {/* Stage 2: Evidence Review */}
          {activeStage === 'evidence_review' && existingDispute && (
            <div className="space-y-4 rounded-2xl border border-slate-200 p-5">
              {/* Auto-attached dossier metadata */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
                <div className="font-bold text-slate-900">{t.disputeAttachedAuditLabel}</div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 text-slate-700">
                  <div>
                    Audit Entries: <strong>{deal.auditLog.length}</strong>
                  </div>
                  <div className="font-mono-code" dir="ltr">
                    Hash: {deal.hash}
                  </div>
                  <div className="font-mono-code" dir="ltr">
                    Tracking: {deal.trackingCode || 'Pending'}
                  </div>
                  <div className="font-mono-code" dir="ltr">
                    Policy: {deal.insuranceQuote?.policyNumber || 'Standard'}
                  </div>
                </div>
                {deal.bundleItems && deal.bundleItems.some((b) => b.customSpec) && (
                  <div className="border-t border-slate-200 pt-2 text-indigo-950">
                    <strong>Custom Spec Snapshot ({deal.customProofStatus}):</strong>{' '}
                    {deal.bundleItems
                      .filter((b) => b.customSpec)
                      .map((b) => `${b.title}: "${b.customSpec?.dedicationText || 'Custom'}"`)
                      .join(' · ')}
                  </div>
                )}
              </div>

              {/* Cite saved OCR Verification Reports */}
              {ocrReports.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    OCR Verification Reports
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {ocrReports.map((rep) => {
                      const checked = evidenceIds.includes(rep.id);
                      return (
                        <button
                          key={rep.id}
                          type="button"
                          onClick={() =>
                            setEvidenceIds((prev) =>
                              checked ? prev.filter((x) => x !== rep.id) : [...prev, rep.id]
                            )
                          }
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium ${
                            checked
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                              : 'border-slate-200 text-slate-700'
                          }`}
                        >
                          <FileCheck className="h-3.5 w-3.5" />
                          <span dir="ltr">
                            {rep.id} ({rep.extractedCertId} · {rep.registryMatch})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Cite saved Manuscript AI/CV Pre-Check Digests (Module T) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-semibold text-slate-700">
                    {t.msTitle} ({manuscriptChecks.length})
                  </div>
                  {onOpenManuscriptModal && (
                    <button
                      type="button"
                      onClick={onOpenManuscriptModal}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 hover:underline"
                    >
                      <Microscope className="h-3.5 w-3.5" />
                      <span>{t.msCheckBtn}</span>
                    </button>
                  )}
                </div>
                {manuscriptChecks.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {manuscriptChecks.map((chk) => {
                      const checked = evidenceIds.includes(chk.id);
                      return (
                        <button
                          key={chk.id}
                          type="button"
                          onClick={() =>
                            setEvidenceIds((prev) =>
                              checked ? prev.filter((x) => x !== chk.id) : [...prev, chk.id]
                            )
                          }
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium ${
                            checked
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                              : 'border-slate-200 text-slate-700'
                          }`}
                        >
                          <Microscope className="h-3.5 w-3.5" />
                          <span dir="ltr">
                            {chk.id} ({chk.readabilityScore}% · {chk.anomalies.length} flags)
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Photo Evidence Upload via MediaUploadManager (Private Vault Bucket) */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700">
                  {t.disputeEvidenceUploadLabel}
                </div>
                <MediaUploadManager
                  t={t}
                  purpose="dispute_evidence"
                  storeId={deal.storeId}
                  entityId={existingDispute.id}
                  maxItems={6}
                  assets={mediaAssets}
                  assetIds={evidenceAssetIds}
                  onChangeAssetIds={(next) => {
                    setEvidenceAssetIds(next);
                    onUpdateDispute(
                      updateDisputeCase(existingDispute, {
                        evidenceIds,
                        evidenceAssetIds: next,
                      })
                    );
                  }}
                  onAddAssets={onAddAssets}
                  onUpdateAsset={onUpdateAsset}
                  onRemoveAsset={onRemoveAsset}
                  onNotify={onNotify}
                />
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleSyncEvidence('peshara_mediation')}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {t.disputeStagePeshara} →
                </button>
                <button
                  type="button"
                  onClick={() => handleSyncEvidence('beis_din_panel')}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  {t.disputeStagePanel} →
                </button>
              </div>
            </div>
          )}

          {/* Stage 3: Peshara Mediation */}
          {activeStage === 'peshara_mediation' && existingDispute && (
            <div className="space-y-4 rounded-2xl border border-slate-200 p-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {t.disputePesharaProposalLabel}
                </label>
                <textarea
                  rows={3}
                  value={mediationProposal}
                  onChange={(e) => setMediationProposal(e.target.value)}
                  placeholder="e.g., Seller reimburses $120 return courier & re-embroiders matching custom dedication..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleSaveMediation(true, true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>{t.disputePesharaAcceptBtn}</span>
                </button>
                {existingDispute.mediationAcceptedByBuyer &&
                  existingDispute.mediationAcceptedBySeller && (
                    <span className="text-xs font-semibold text-emerald-700">
                      Buyer & Seller Consensus Logged
                    </span>
                  )}
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => handleSaveMediation(undefined, undefined, 'beis_din_panel')}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {t.disputeStagePanel} →
                </button>
              </div>
            </div>
          )}

          {/* Stage 4: Beis Din / Panel Review & Arbitrator Controls */}
          {activeStage === 'beis_din_panel' && existingDispute && (
            <div className="space-y-4 rounded-2xl border border-slate-200 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {t.disputePanelRefLabel}
                  </label>
                  <input
                    type="text"
                    value={panelLabel}
                    onChange={(e) => setPanelLabel(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {t.disputeResolutionNotesLabel}
                  </label>
                  <input
                    type="text"
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    placeholder="Written rationale for SHA-256 record..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {t.disputePanelNotesLabel}
                </label>
                <textarea
                  rows={2}
                  value={panelNotes}
                  onChange={(e) => setPanelNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => void handleArbitratorResolve('release_to_seller')}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  {t.resolveReleaseSellerBtn}
                </button>
                <button
                  type="button"
                  onClick={() => void handleArbitratorResolve('partial_split')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                >
                  <Split className="h-3.5 w-3.5" />
                  <span>{t.disputePartialSplitBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleArbitratorResolve('refund_to_buyer')}
                  className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  {t.resolveRefundBuyerBtn}
                </button>
              </div>
            </div>
          )}

          {/* Stage 5: Resolved Summary */}
          {activeStage === 'resolved' && existingDispute && (
            <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-sm text-emerald-950">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span>
                  {t.disputeStageResolved} · {existingDispute.resolutionOutcome}
                </span>
              </div>
              <p className="text-xs leading-relaxed">{existingDispute.resolutionNotes}</p>
              <div className="font-mono-code text-xs text-emerald-800" dir="ltr">
                SHA-256 Resolution Hash: {existingDispute.resolutionHash}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
