import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Lock,
  Globe,
  Star,
  Trash2,
  Eye,
  X,
} from 'lucide-react';
import type { MediaAsset, MediaPurpose } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { formatBytes, isAllowedMimeForPurpose, MAX_RAW_UPLOAD_BYTES } from '../utils/imageProcessor';
import { deleteMediaAsset, getActiveStorageProvider, uploadMediaAsset } from '../services/mediaService';
import { ResolvedAssetImage } from './ArtworkRenderer';

interface MediaUploadManagerProps {
  t: TranslationDict;
  purpose: MediaPurpose;
  storeId: string;
  entityId?: string;
  maxItems?: number;
  assets: MediaAsset[];
  assetIds: string[];
  onChangeAssetIds: (nextIds: string[]) => void;
  onAddAssets: (newAssets: MediaAsset[]) => void;
  onUpdateAsset: (assetId: string, patch: Partial<MediaAsset>) => void;
  onRemoveAsset: (assetId: string) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function MediaUploadManager({
  t,
  purpose,
  storeId,
  entityId,
  maxItems = 6,
  assets,
  assetIds,
  onChangeAssetIds,
  onAddAssets,
  onUpdateAsset,
  onRemoveAsset,
  onNotify,
}: MediaUploadManagerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [lightboxAsset, setLightboxAsset] = useState<MediaAsset | null>(null);

  useEffect(() => {
    if (!lightboxAsset) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxAsset(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxAsset]);

  const activeProvider = getActiveStorageProvider();
  const isPrivate =
    purpose === 'certificate_scan' ||
    purpose === 'dispute_evidence' ||
    purpose === 'manuscript_scan';

  const currentAssets = assetIds
    .map((id) => assets.find((a) => a.id === id))
    .filter((a): a is MediaAsset => Boolean(a));

  const acceptAttr = isPrivate
    ? 'image/jpeg,image/png,image/webp,application/pdf'
    : 'image/jpeg,image/png,image/webp';

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);

    if (currentAssets.length >= maxItems) {
      onNotify(t.mediaErrorMaxCount, 'warning');
      return;
    }

    const availableSlots = maxItems - currentAssets.length;
    const selected = files.slice(0, availableSlots);
    if (files.length > availableSlots) {
      onNotify(t.mediaErrorMaxCount, 'warning');
    }

    const createdAssets: MediaAsset[] = [];
    setUploadingCount(selected.length);

    for (let i = 0; i < selected.length; i++) {
      const file = selected[i];
      if (!isAllowedMimeForPurpose(file.type, purpose)) {
        onNotify(t.mediaErrorMime, 'error');
        continue;
      }
      if (file.size > MAX_RAW_UPLOAD_BYTES) {
        onNotify(t.mediaErrorSize, 'error');
        continue;
      }
      try {
        const asset = await uploadMediaAsset({
          file,
          purpose,
          storeId,
          entityId,
          isPrimary: currentAssets.length === 0 && createdAssets.length === 0,
        });
        createdAssets.push(asset);
      } catch {
        onNotify(t.mediaErrorMime, 'error');
      }
    }

    setUploadingCount(0);

    if (createdAssets.length > 0) {
      onAddAssets(createdAssets);
      onChangeAssetIds([...assetIds, ...createdAssets.map((a) => a.id)]);
      onNotify(t.toastMediaUploaded, 'success');
    }

    if (inputRef.current) {
      inputRef.current.value = '';
    }
  }

  async function handleDelete(asset: MediaAsset) {
    await deleteMediaAsset(asset);
    onRemoveAsset(asset.id);
    const nextIds = assetIds.filter((id) => id !== asset.id);
    if (asset.isPrimary && nextIds.length > 0) {
      onUpdateAsset(nextIds[0], { isPrimary: true });
    }
    onChangeAssetIds(nextIds);
    onNotify(t.toastMediaRemoved, 'info');
  }

  function handleSetPrimary(targetId: string) {
    for (const a of currentAssets) {
      onUpdateAsset(a.id, { isPrimary: a.id === targetId });
    }
  }

  function handleMove(index: number, delta: -1 | 1) {
    const nextIndex = index + delta;
    if (nextIndex < 0 || nextIndex >= assetIds.length) return;
    const copy = [...assetIds];
    const [item] = copy.splice(index, 1);
    copy.splice(nextIndex, 0, item);
    onChangeAssetIds(copy);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex items-center gap-1.5 font-medium">
          {isPrivate ? (
            <Lock className="h-3.5 w-3.5 text-amber-600" />
          ) : (
            <Globe className="h-3.5 w-3.5 text-indigo-600" />
          )}
          <span>{isPrivate ? t.mediaPrivateBadge : t.mediaPublicBadge}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {currentAssets.length}/{maxItems}
          </span>
        </div>
        <span className="text-slate-500">
          {activeProvider === 'local' ? t.mediaLocalStorageNotice : `Provider: ${activeProvider}`}
        </span>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-5 text-center transition-colors ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50/70'
            : 'border-slate-300 bg-slate-50/70 hover:border-indigo-400'
        }`}
      >
        <ImagePlus className="mb-2 h-6 w-6 text-indigo-600" />
        <p className="text-sm font-medium text-slate-800">{t.mediaDropzoneTitle}</p>
        <p className="mt-1 text-xs text-slate-500">{t.mediaDropzoneHint}</p>
        <input
          ref={inputRef}
          type="file"
          accept={acceptAttr}
          multiple={maxItems > 1}
          className="hidden"
          onChange={(e) => void handleFiles(e.target.files)}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={currentAssets.length >= maxItems || uploadingCount > 0}
          className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {uploadingCount > 0 ? `Processing (${uploadingCount})...` : t.mediaPickFilesBtn}
        </button>
      </div>

      {/* Uploaded Assets Grid */}
      {currentAssets.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {currentAssets.map((asset, idx) => (
            <div
              key={asset.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-2.5"
            >
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setLightboxAsset(asset)}
                  className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-900"
                  title="Preview"
                >
                  {asset.mimeType === 'application/pdf' ? (
                    <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-white">
                      PDF
                    </div>
                  ) : (
                    <ResolvedAssetImage asset={asset} alt={asset.caption || asset.id} />
                  )}
                  <span className="absolute bottom-1 end-1 rounded bg-slate-950/75 p-1 text-white">
                    <Eye className="h-3 w-3" />
                  </span>
                </button>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center justify-between gap-1 text-xs">
                    <span className="font-mono-code truncate text-slate-500" dir="ltr">
                      {formatBytes(asset.originalSizeBytes)} → {formatBytes(asset.compressedSizeBytes)}
                    </span>
                    {asset.isPrimary && (
                      <span className="font-semibold text-amber-700">{t.mediaPrimaryLabel}</span>
                    )}
                  </div>
                  <p className="font-mono-code truncate text-[11px] text-slate-400" dir="ltr">
                    SHA-256: {asset.sha256.slice(0, 12)}...
                  </p>
                  <input
                    type="text"
                    value={asset.caption || ''}
                    onChange={(e) => onUpdateAsset(asset.id, { caption: e.target.value })}
                    placeholder={t.mediaCaptionPlaceholder}
                    className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-xs">
                <div className="flex items-center gap-1">
                  {maxItems > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleMove(idx, -1)}
                        disabled={idx === 0}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                        title={t.mediaMoveEarlier}
                      >
                        <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(idx, 1)}
                        disabled={idx === currentAssets.length - 1}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                        title={t.mediaMoveLater}
                      >
                        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                      </button>
                    </>
                  )}
                  {!asset.isPrimary && maxItems > 1 && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(asset.id)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-amber-700 hover:bg-amber-50"
                    >
                      <Star className="h-3 w-3" />
                      <span>{t.mediaSetPrimaryBtn}</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => void handleDelete(asset)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t.delete}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightboxAsset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setLightboxAsset(null)}
        >
          <div
            className="relative max-h-[85vh] max-w-2xl overflow-hidden rounded-2xl bg-white p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxAsset(null)}
              className="absolute end-3 top-3 z-10 rounded-full bg-slate-950/75 p-1.5 text-white hover:bg-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="max-h-[75vh] overflow-auto">
              <ResolvedAssetImage
                asset={lightboxAsset}
                alt={lightboxAsset.caption || lightboxAsset.id}
                className="max-h-[72vh] w-full rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
