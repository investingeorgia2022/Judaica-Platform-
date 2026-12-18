import type { MediaPurpose } from '../types';
import { sha256Blob } from './crypto';

export interface ProcessedImageResult {
  blob: Blob;
  mimeType: string;
  originalSizeBytes: number;
  compressedSizeBytes: number;
  width?: number;
  height?: number;
  sha256: string;
}

export const MAX_RAW_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export function isAllowedMimeForPurpose(mimeType: string, purpose: MediaPurpose): boolean {
  const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (imageTypes.includes(mimeType)) return true;
  if (
    (purpose === 'certificate_scan' || purpose === 'dispute_evidence' || purpose === 'manuscript_scan') &&
    mimeType === 'application/pdf'
  ) {
    return true;
  }
  return false;
}

export function getMaxEdgeForPurpose(purpose: MediaPurpose): number {
  if (purpose === 'store_logo') return 512;
  if (purpose === 'certificate_scan' || purpose === 'dispute_evidence' || purpose === 'manuscript_scan') {
    return 1920;
  }
  return 1600;
}

export async function processMediaFile(
  file: File,
  purpose: MediaPurpose
): Promise<ProcessedImageResult> {
  if (!isAllowedMimeForPurpose(file.type, purpose)) {
    throw new Error('INVALID_MIME');
  }
  if (file.size > MAX_RAW_UPLOAD_BYTES) {
    throw new Error('FILE_TOO_LARGE');
  }

  // PDF files are passed directly without canvas re-encoding
  if (file.type === 'application/pdf') {
    const sha256 = await sha256Blob(file);
    return {
      blob: file,
      mimeType: 'application/pdf',
      originalSizeBytes: file.size,
      compressedSizeBytes: file.size,
      sha256,
    };
  }

  const maxEdge = getMaxEdgeForPurpose(purpose);
  const img = await loadImageFromFile(file);
  const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const targetWidth = Math.max(1, Math.round((img.naturalWidth || maxEdge) * scale));
  const targetHeight = Math.max(1, Math.round((img.naturalHeight || maxEdge) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('CANVAS_UNAVAILABLE');
  }

  // Re-encoding strips EXIF metadata automatically
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  let compressedBlob = await canvasToBlob(canvas, 'image/webp', 0.82);
  let outputMime = 'image/webp';
  if (!compressedBlob || compressedBlob.size === 0) {
    compressedBlob = await canvasToBlob(canvas, 'image/jpeg', 0.84);
    outputMime = 'image/jpeg';
  }
  if (!compressedBlob) {
    throw new Error('COMPRESSION_FAILED');
  }

  const sha256 = await sha256Blob(compressedBlob);
  return {
    blob: compressedBlob,
    mimeType: outputMime,
    originalSizeBytes: file.size,
    compressedSizeBytes: compressedBlob.size,
    width: targetWidth,
    height: targetHeight,
    sha256,
  };
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('IMAGE_DECODE_FAILED'));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
