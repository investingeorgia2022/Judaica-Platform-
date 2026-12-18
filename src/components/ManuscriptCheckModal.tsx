import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  Layers,
  Microscope,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type {
  ManuscriptAnomaly,
  ManuscriptCheckResult,
  MarketItem,
  MediaAsset,
} from '../types';
import { runManuscriptPreCheck } from '../services/manuscriptCheckService';
import { MediaUploadManager } from './MediaUploadManager';
import { ResolvedAssetImage } from './ArtworkRenderer';

interface ManuscriptCheckModalProps {
  t: TranslationDict;
  isOpen: boolean;
  onClose: () => void;
  storeId: string;
  items: MarketItem[];
  targetItem?: MarketItem | null;
  mediaAssets: MediaAsset[];
  savedReports: ManuscriptCheckResult[];
  onAddAssets: (newAssets: MediaAsset[]) => void;
  onUpdateAsset: (assetId: string, patch: Partial<MediaAsset>) => void;
  onRemoveAsset: (assetId: string) => void;
  onSaveReport: (report: ManuscriptCheckResult) => void;
  onAttachToRegistry: (itemId: string, report: ManuscriptCheckResult) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function ManuscriptCheckModal({
  t,
  isOpen,
  onClose,
  storeId,
  items,
  targetItem,
  mediaAssets,
  savedReports,
  onAddAssets,
  onUpdateAsset,
  onRemoveAsset,
  onSaveReport,
  onAttachToRegistry,
  onNotify,
}: ManuscriptCheckModalProps) {
  const stamItems = items.filter((i) => i.department === 'stam');
  const [selectedItemId, setSelectedItemId] = useState<string>(
    targetItem?.id || stamItems[0]?.id || 'KV-101'
  );
  const [uploadedAssetIds, setUploadedAssetIds] = useState<string[]>([]);
  const [presetMode, setPresetMode] = useState<'clean_mezuzah' | 'touch_flag_scan' | 'uploaded'>(
    'touch_flag_scan'
  );
  const [showLineOverlay, setShowLineOverlay] = useState(true);
  const [activeAnomaly, setActiveAnomaly] = useState<ManuscriptAnomaly | null>(null);
  const [running, setRunning] = useState(false);
  const [currentResult, setCurrentResult] = useState<ManuscriptCheckResult | null>(null);

  useEffect(() => {
    if (targetItem) {
      setSelectedItemId(targetItem.id);
    }
  }, [targetItem]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedItem = items.find((i) => i.id === selectedItemId) ?? stamItems[0];
  const uploadedAsset = mediaAssets.find((a) => uploadedAssetIds.includes(a.id));
  const liveEndpointConfigured = Boolean(import.meta.env.VITE_MANUSCRIPT_CHECK_URL);

  async function executeScan(modeOverride?: 'clean_mezuzah' | 'touch_flag_scan' | 'uploaded') {
    const mode = modeOverride ?? presetMode;
    setPresetMode(mode);
    setRunning(true);
    try {
      const res = await runManuscriptPreCheck({
        presetKind: mode,
        fileName:
          mode === 'uploaded' && uploadedAsset
            ? uploadedAsset.caption || uploadedAsset.id
            : mode === 'clean_mezuzah'
              ? 'demo-mezuzah-15cm-clean.svg'
              : 'demo-mezuzah-dveikus-risk.svg',
        itemId: selectedItem?.id,
        itemTitle: selectedItem?.title,
        mediaAssetId: uploadedAsset?.id,
      });
      setCurrentResult(res);
      setActiveAnomaly(res.anomalies[0] ?? null);
      onSaveReport(res);
    } finally {
      setRunning(false);
    }
  }

  function handleExportJson() {
    if (!currentResult) return;
    const blob = new Blob([JSON.stringify(currentResult, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentResult.id}-manuscript-check.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(t.toastSaved, 'success');
  }

  function categoryBadgeColor(cat: ManuscriptAnomaly['category']): string {
    switch (cat) {
      case 'letter_touch_dveikus':
        return 'border-rose-400 bg-rose-500/80 text-white';
      case 'hairline_break':
        return 'border-amber-300 bg-amber-500/80 text-slate-950';
      case 'faded_ink_zone':
        return 'border-orange-300 bg-orange-500/80 text-white';
      case 'crown_tagin_check':
        return 'border-indigo-300 bg-indigo-500/80 text-white';
    }
  }

  function categoryHumanLabel(cat: ManuscriptAnomaly['category']): string {
    switch (cat) {
      case 'letter_touch_dveikus':
        return 'Possible Letter Touch (Dveikus)';
      case 'hairline_break':
        return 'Hairline Break / Spacing Check';
      case 'faded_ink_zone':
        return 'Faded Ink Zone';
      case 'crown_tagin_check':
        return 'Crown (Tagin) Check';
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-950 px-6 py-5 text-white">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-300">
              <Microscope className="h-4 w-4" />
              <span>Module T · mezuzah_checker FastAPI Seam</span>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-mono-code ${
                  liveEndpointConfigured
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-white/10 text-slate-300'
                }`}
                dir="ltr"
              >
                {liveEndpointConfigured ? 'VITE_MANUSCRIPT_CHECK_URL Active' : 'Offline CV Demo Mode'}
              </span>
            </div>
            <h2 className="mt-1 text-lg font-bold">{t.msTitle}</h2>
            <p className="text-xs text-slate-300">{t.msSubtitle}</p>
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
          {/* Mandatory Halachic Disclaimer Banner */}
          <div className="flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium leading-relaxed text-rose-950">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
            <p>{t.msDisclaimer}</p>
          </div>

          {/* Target Item + Preset / Upload Controls */}
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Registry Scroll Link (Optional)
                </label>
                <select
                  value={selectedItemId}
                  onChange={(e) => setSelectedItemId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
                >
                  {stamItems.map((it) => (
                    <option key={it.id} value={it.id}>
                      {it.id} · {it.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => void executeScan('clean_mezuzah')}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                    presetMode === 'clean_mezuzah'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {t.msPresetClean}
                </button>
                <button
                  type="button"
                  onClick={() => void executeScan('touch_flag_scan')}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                    presetMode === 'touch_flag_scan'
                      ? 'border-amber-500 bg-amber-50 text-amber-950'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {t.msPresetTouch}
                </button>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
                <div className="text-xs font-semibold text-slate-800">
                  Private Vault Parchment Upload (Optional)
                </div>
                <MediaUploadManager
                  t={t}
                  purpose="manuscript_scan"
                  storeId={storeId}
                  entityId={selectedItemId}
                  maxItems={2}
                  assets={mediaAssets}
                  assetIds={uploadedAssetIds}
                  onChangeAssetIds={(next) => {
                    setUploadedAssetIds(next);
                    if (next.length > 0) setPresetMode('uploaded');
                  }}
                  onAddAssets={onAddAssets}
                  onUpdateAsset={onUpdateAsset}
                  onRemoveAsset={onRemoveAsset}
                  onNotify={onNotify}
                />
                {uploadedAssetIds.length > 0 && (
                  <button
                    type="button"
                    disabled={running}
                    onClick={() => void executeScan('uploaded')}
                    className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {running ? '...' : `${t.msRunBtn} (${uploadedAsset?.caption || 'Upload'})`}
                  </button>
                )}
              </div>

              {!currentResult && (
                <button
                  type="button"
                  disabled={running}
                  onClick={() => void executeScan(presetMode)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 py-3 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Eye className="h-4 w-4 text-amber-400" />
                  <span>{t.msRunBtn}</span>
                </button>
              )}
            </div>

            {/* Interactive Klaf Inspection Canvas */}
            <div className="space-y-3 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowLineOverlay((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                    showLineOverlay
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>{t.msToggleLines}</span>
                </button>

                {currentResult && (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-semibold ${
                      currentResult.statusBadge === 'clean_precheck'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-50 text-amber-900 border border-amber-300'
                    }`}
                  >
                    {currentResult.statusBadge === 'clean_precheck' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
                    )}
                    <span>
                      {currentResult.statusBadge === 'clean_precheck'
                        ? t.msStatusClean
                        : t.msStatusFlagged}
                    </span>
                  </span>
                )}
              </div>

              {/* Optical Parchment Stage */}
              <div className="relative overflow-hidden rounded-2xl border border-amber-200 bg-amber-50/70 shadow-inner aspect-[4/3]">
                {presetMode === 'uploaded' && uploadedAsset ? (
                  <ResolvedAssetImage asset={uploadedAsset} alt="Uploaded Klaf Scan" />
                ) : (
                  <svg viewBox="0 0 400 300" className="h-full w-full">
                    <defs>
                      <linearGradient id="klafPaper" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#fdf8eb" />
                        <stop offset="100%" stopColor="#f3e7ca" />
                      </linearGradient>
                    </defs>
                    <rect width="400" height="300" fill="url(#klafPaper)" />
                    <rect
                      x="22"
                      y="16"
                      width="356"
                      height="268"
                      fill="none"
                      stroke="#c8b382"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                    />
                    {Array.from({ length: 22 }, (_, rowNum) => rowNum).map((rowNum) => {
                      const y = 27 + rowNum * 11.4;
                      return (
                        <g key={`klaf-row-${rowNum}`}>
                          <line
                            x1="34"
                            y1={y}
                            x2="366"
                            y2={y}
                            stroke="#d9c698"
                            strokeWidth="0.6"
                          />
                          <text
                            x="358"
                            y={y - 2}
                            textAnchor="end"
                            fill="#1c1917"
                            fontSize="8.2"
                            fontFamily="Heebo, serif"
                            opacity="0.88"
                          >
                            {rowNum === 0
                              ? 'שמע ישראל ה׳ אלקינו ה׳ אחד ברוך שם כבוד מלכותו לעולם ועד'
                              : rowNum % 3 === 0
                                ? 'ואהבת את ה׳ אלקיך בכל לבבך ובכל נפשך ובכל מאדך'
                                : rowNum % 2 === 0
                                  ? 'והיו הדברים האלה אשר אנכי מצוך היום על לבבך ושננתם לבניך'
                                  : 'וקשרתם לאות על ידך והיו לטטפת בין עיניך וכתבתם על מזזות'}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )}

                {/* Line Segmentation Overlay */}
                {showLineOverlay && (
                  <div className="pointer-events-none absolute inset-0">
                    {Array.from({ length: 22 }, (_, rowNum) => rowNum).map((rowNum) => (
                      <div
                        key={`seg-row-${rowNum}`}
                        style={{ top: `${7 + rowNum * 4.05}%` }}
                        className="absolute inset-x-4 border-t border-indigo-400/35"
                      />
                    ))}
                  </div>
                )}

                {/* Anomaly Pins Overlay */}
                {currentResult?.anomalies.map((anom, idx) => {
                  const isSelected = activeAnomaly?.id === anom.id;
                  return (
                    <button
                      key={anom.id}
                      type="button"
                      onClick={() => setActiveAnomaly(anom)}
                      style={{
                        left: `${anom.xPercent}%`,
                        top: `${anom.yPercent}%`,
                        width: `${anom.widthPercent}%`,
                        height: `${anom.heightPercent}%`,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 text-[10px] font-bold shadow-md transition-transform ${categoryBadgeColor(
                        anom.category
                      )} ${isSelected ? 'scale-110 ring-2 ring-slate-950' : 'opacity-90'}`}
                      title={categoryHumanLabel(anom.category)}
                    >
                      #{idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Active Anomaly Detail + Score Metrics */}
              {currentResult && (
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500">{t.msScoreLabel}</span>
                      <div className="mt-0.5 text-base font-bold text-slate-950 tabular-nums" dir="ltr">
                        {currentResult.readabilityScore.toFixed(1)}%
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500">{t.msLinesCountLabel}</span>
                      <div className="mt-0.5 text-base font-bold text-slate-950 tabular-nums" dir="ltr">
                        {currentResult.linesSegmented}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500">Report SHA-256</span>
                      <div className="font-mono-code mt-0.5 truncate text-[11px] font-semibold text-indigo-700" dir="ltr">
                        {currentResult.reportDigest}
                      </div>
                    </div>
                  </div>

                  {activeAnomaly && (
                    <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-slate-950">
                          {categoryHumanLabel(activeAnomaly.category)} · Line {activeAnomaly.lineNumber}
                        </strong>
                        <span className="font-mono-code font-semibold text-indigo-700 tabular-nums" dir="ltr">
                          {activeAnomaly.confidence.toFixed(1)}% conf.
                        </span>
                      </div>
                      <p className="mt-1 text-slate-600">{activeAnomaly.note}</p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{t.msExportJsonBtn}</span>
                    </button>
                    {selectedItem && (
                      <button
                        type="button"
                        onClick={() => onAttachToRegistry(selectedItem.id, currentResult)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-slate-800"
                      >
                        <FileCheck2 className="h-3.5 w-3.5" />
                        <span>
                          {t.msAttachRegistryBtn} ({selectedItem.id})
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {savedReports.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
                  <div className="mb-1.5 font-semibold text-slate-700">
                    Saved CV Pre-Check Reports ({savedReports.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {savedReports.slice(0, 4).map((rep) => (
                      <button
                        key={rep.id}
                        type="button"
                        onClick={() => {
                          setCurrentResult(rep);
                          setActiveAnomaly(rep.anomalies[0] ?? null);
                        }}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono-code text-[11px] text-slate-700 hover:border-indigo-400"
                        dir="ltr"
                      >
                        {rep.id} · {rep.readabilityScore.toFixed(0)}%
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
