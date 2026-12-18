import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileSearch,
  Link2,
  PlusCircle,
  ScanLine,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { MarketItem, MediaAsset, OcrVerificationResult } from '../types';
import { runCertificateOcrVerification, type OcrStage } from '../services/ocrService';
import { MediaUploadManager } from './MediaUploadManager';

interface CertificateOcrModalProps {
  t: TranslationDict;
  isOpen: boolean;
  onClose: () => void;
  storeId: string;
  items: MarketItem[];
  mediaAssets: MediaAsset[];
  onAddAssets: (newAssets: MediaAsset[]) => void;
  onUpdateAsset: (assetId: string, patch: Partial<MediaAsset>) => void;
  onRemoveAsset: (assetId: string) => void;
  onSaveReport: (report: OcrVerificationResult) => void;
  onAttachToRegistry: (report: OcrVerificationResult) => void;
  onPrefillListing?: (report: OcrVerificationResult) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

const STAGES: OcrStage[] = ['capture', 'vault', 'extract', 'crosscheck', 'anomaly'];

export function CertificateOcrModal({
  t,
  isOpen,
  onClose,
  storeId,
  items,
  mediaAssets,
  onAddAssets,
  onUpdateAsset,
  onRemoveAsset,
  onSaveReport,
  onAttachToRegistry,
  onPrefillListing,
  onNotify,
}: CertificateOcrModalProps) {
  const [scanAssetIds, setScanAssetIds] = useState<string[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [activeStage, setActiveStage] = useState<OcrStage | null>(null);
  const [result, setResult] = useState<OcrVerificationResult | null>(null);
  const [savedReportIds, setSavedReportIds] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const uploadedAsset = mediaAssets.find((a) => scanAssetIds.includes(a.id));

  const stageLabel = (stage: OcrStage): string => {
    switch (stage) {
      case 'capture':
        return t.ocrStageCapture;
      case 'vault':
        return t.ocrStageVault;
      case 'extract':
        return t.ocrStageExtract;
      case 'crosscheck':
        return t.ocrStageCrossCheck;
      case 'anomaly':
        return t.ocrStageAnomaly;
    }
  };

  async function executeScan(preset?: 'authentic_kv101' | 'mismatch_sample') {
    setIsScanning(true);
    setResult(null);
    setActiveStage('capture');

    const res = await runCertificateOcrVerification({
      preset,
      uploadedAsset: preset ? undefined : uploadedAsset,
      fileName: preset ? undefined : uploadedAsset?.caption || uploadedAsset?.storagePath,
      items,
      onStage: (st) => setActiveStage(st),
    });

    setResult(res);
    setIsScanning(false);
    setActiveStage(null);
  }

  const isSaved = result ? savedReportIds.includes(result.id) : false;

  const matchedItemExists =
    result && items.some((i) => i.id.toLowerCase() === result.extractedCertId.toLowerCase());

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-950 px-6 py-5 text-white">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <ScanLine className="h-4 w-4" />
              <span>AI + OCR</span>
            </div>
            <h2 className="text-lg font-bold tracking-tight">{t.ocrModalTitle}</h2>
            <p className="text-xs text-slate-300">{t.ocrModalSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Mode notice */}
          <div className="flex items-start gap-2.5 rounded-2xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-950">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <span>{t.ocrLocalModeNotice}</span>
          </div>

          {/* Preset Quick Test Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isScanning}
              onClick={() => void executeScan('authentic_kv101')}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>{t.ocrPresetAuthenticBtn}</span>
            </button>
            <button
              type="button"
              disabled={isScanning}
              onClick={() => void executeScan('mismatch_sample')}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-900 transition-colors hover:bg-rose-100 disabled:opacity-50"
            >
              <ShieldAlert className="h-4 w-4 text-rose-600" />
              <span>{t.ocrPresetMismatchBtn}</span>
            </button>
          </div>

          {/* Single Private Vault Uploader */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
              {t.ocrUploadLabel}
            </p>
            <MediaUploadManager
              t={t}
              purpose="certificate_scan"
              storeId={storeId}
              maxItems={1}
              assets={mediaAssets}
              assetIds={scanAssetIds}
              onChangeAssetIds={setScanAssetIds}
              onAddAssets={onAddAssets}
              onUpdateAsset={onUpdateAsset}
              onRemoveAsset={onRemoveAsset}
              onNotify={onNotify}
            />
            {uploadedAsset && (
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  disabled={isScanning}
                  onClick={() => void executeScan()}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  <FileSearch className="h-4 w-4" />
                  <span>{t.ocrRunScanBtn}</span>
                </button>
              </div>
            )}
          </div>

          {/* 5-Stage Scanning Progress */}
          {isScanning && (
            <div className="rounded-2xl border border-slate-200 bg-slate-950 p-4 text-white">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                {STAGES.map((st, idx) => {
                  const activeIndex = activeStage ? STAGES.indexOf(activeStage) : -1;
                  const done = idx < activeIndex;
                  const current = idx === activeIndex;
                  return (
                    <div
                      key={st}
                      className={`rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                        current
                          ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                          : done
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                            : 'border-slate-800 bg-slate-900 text-slate-500'
                      }`}
                    >
                      <div className="mb-1 text-[10px] font-mono-code opacity-75" dir="ltr">
                        0{idx + 1}
                      </div>
                      <div className="font-medium leading-snug">{stageLabel(st)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Extracted Result Card */}
          {result && !isScanning && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                <div className="flex items-center gap-2.5">
                  {result.registryMatch === 'matched' ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-rose-600" />
                  )}
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {result.registryMatch === 'matched'
                        ? t.ocrMatchMatched
                        : result.registryMatch === 'mismatch'
                          ? t.ocrMatchMismatch
                          : t.ocrMatchUnregistered}
                    </div>
                    <div className="text-xs text-slate-500" dir="ltr">
                      {result.fileName} · {result.mode}
                    </div>
                  </div>
                </div>

                <div className="text-end">
                  <div className="text-[11px] font-medium text-slate-500">
                    {t.ocrConfidenceLabel}
                  </div>
                  <div
                    className={`text-lg font-bold tabular-nums ${
                      result.confidenceScore >= 85
                        ? 'text-emerald-700'
                        : result.confidenceScore >= 65
                          ? 'text-amber-700'
                          : 'text-rose-700'
                    }`}
                    dir="ltr"
                  >
                    {result.confidenceScore.toFixed(1)}%
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="text-[11px] font-medium text-slate-500">{t.ocrFieldCertId}</div>
                  <div className="mt-0.5 font-mono-code text-sm font-bold text-slate-900" dir="ltr">
                    {result.extractedCertId}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="text-[11px] font-medium text-slate-500">{t.ocrFieldSofer}</div>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900">
                    {result.extractedSoferName}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="text-[11px] font-medium text-slate-500">{t.ocrFieldScript}</div>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900">
                    {result.extractedScriptStyle}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="text-[11px] font-medium text-slate-500">{t.ocrFieldDate}</div>
                  <div className="mt-0.5 font-mono-code text-sm font-semibold text-slate-900" dir="ltr">
                    {result.extractedDate}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 sm:col-span-2">
                  <div className="text-[11px] font-medium text-slate-500">{t.ocrFieldHash}</div>
                  <div className="mt-0.5 font-mono-code text-xs text-slate-800" dir="ltr">
                    {result.extractedHash} · Digest: {result.verificationDigest.slice(0, 18)}...
                  </div>
                </div>
              </div>

              {result.anomalies.length > 0 && (
                <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 text-xs text-rose-900">
                  <ul className="list-disc space-y-1 ps-4">
                    {result.anomalies.map((anom) => (
                      <li key={`anom-${anom}`}>{anom}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-3">
                {matchedItemExists && (
                  <button
                    type="button"
                    onClick={() => {
                      onAttachToRegistry(result);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <Link2 className="h-3.5 w-3.5" />
                    <span>{t.ocrAttachRegistryBtn}</span>
                  </button>
                )}

                {onPrefillListing && (
                  <button
                    type="button"
                    onClick={() => {
                      onPrefillListing(result);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span>{t.ocrPrefillListingBtn}</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={isSaved}
                  onClick={() => {
                    onSaveReport(result);
                    setSavedReportIds((prev) => [...prev, result.id]);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{isSaved ? t.toastSaved : t.ocrSaveDossierBtn}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
