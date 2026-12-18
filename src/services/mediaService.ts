import type { MediaAsset, MediaPurpose, StorageProvider } from '../types';
import { processMediaFile } from '../utils/imageProcessor';
import {
  deleteIndexedDbBlob,
  getIndexedDbBlob,
  getIndexedDbUsageStats,
  putIndexedDbBlob,
} from '../utils/indexedDbMedia';

export function getActiveStorageProvider(): StorageProvider {
  const configured = (import.meta.env.VITE_STORAGE_PROVIDER as string | undefined)?.toLowerCase();
  if (configured === 'supabase' && import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY) {
    return 'supabase';
  }
  if (configured === 'firebase' && import.meta.env.VITE_FIREBASE_STORAGE_BUCKET) {
    return 'firebase';
  }
  return 'local';
}

export function getBucketForPurpose(purpose: MediaPurpose): {
  visibility: 'public' | 'private';
  bucket: string;
} {
  const isPrivate =
    purpose === 'certificate_scan' ||
    purpose === 'dispute_evidence' ||
    purpose === 'manuscript_scan';

  if (isPrivate) {
    return {
      visibility: 'private',
      bucket: (import.meta.env.VITE_SUPABASE_PRIVATE_BUCKET as string) || 'kedushavault-private',
    };
  }
  return {
    visibility: 'public',
    bucket: (import.meta.env.VITE_SUPABASE_PUBLIC_BUCKET as string) || 'kedushavault-public',
  };
}

export function buildStoragePath(params: {
  ownerUid: string;
  storeId: string;
  purpose: MediaPurpose;
  assetId: string;
  ext: string;
  entityId?: string;
}): string {
  const { ownerUid, storeId, purpose, assetId, ext, entityId } = params;
  if (purpose === 'store_logo') return `${ownerUid}/stores/${storeId}/logo/${assetId}.${ext}`;
  if (purpose === 'store_banner') return `${ownerUid}/stores/${storeId}/banner/${assetId}.${ext}`;
  if (purpose === 'campaign_cover') {
    return `${ownerUid}/stores/${storeId}/campaigns/${entityId || 'draft'}/${assetId}.${ext}`;
  }
  if (purpose === 'certificate_scan') {
    return `${ownerUid}/certificates/${entityId || 'ocr'}/${assetId}.${ext}`;
  }
  if (purpose === 'dispute_evidence') {
    return `${ownerUid}/disputes/${entityId || 'case'}/${assetId}.${ext}`;
  }
  return `${ownerUid}/stores/${storeId}/items/${entityId || 'catalog'}/${assetId}.${ext}`;
}

export async function uploadMediaAsset(params: {
  file: File;
  purpose: MediaPurpose;
  storeId: string;
  entityId?: string;
  isPrimary?: boolean;
  caption?: string;
}): Promise<MediaAsset> {
  const processed = await processMediaFile(params.file, params.purpose);
  const provider = getActiveStorageProvider();
  const { visibility, bucket } = getBucketForPurpose(params.purpose);
  const assetId = `ast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const ext =
    processed.mimeType === 'application/pdf'
      ? 'pdf'
      : processed.mimeType === 'image/jpeg'
        ? 'jpg'
        : 'webp';

  const storagePath = buildStoragePath({
    ownerUid: 'demo-owner',
    storeId: params.storeId,
    purpose: params.purpose,
    assetId,
    ext,
    entityId: params.entityId,
  });

  if (provider === 'supabase') {
    const publicUrl = await uploadToSupabase({
      bucket,
      storagePath,
      blob: processed.blob,
      mimeType: processed.mimeType,
    });
    return {
      id: assetId,
      ownerStoreId: params.storeId,
      purpose: params.purpose,
      visibility,
      provider: 'supabase',
      bucket,
      storagePath,
      publicUrl,
      mimeType: processed.mimeType,
      originalSizeBytes: processed.originalSizeBytes,
      compressedSizeBytes: processed.compressedSizeBytes,
      width: processed.width,
      height: processed.height,
      sha256: processed.sha256,
      caption: params.caption || '',
      isPrimary: params.isPrimary ?? false,
      createdAt: new Date().toISOString(),
    };
  }

  if (provider === 'firebase') {
    const firebasePath =
      visibility === 'public'
        ? `/stores/demo-owner/${params.storeId}/public/${assetId}.${ext}`
        : `/private/demo-owner/${params.purpose}/${assetId}.${ext}`;
    const publicUrl = await uploadToFirebase({
      storagePath: firebasePath,
      blob: processed.blob,
      mimeType: processed.mimeType,
    });
    return {
      id: assetId,
      ownerStoreId: params.storeId,
      purpose: params.purpose,
      visibility,
      provider: 'firebase',
      bucket: (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string) || 'firebase-default',
      storagePath: firebasePath,
      publicUrl,
      mimeType: processed.mimeType,
      originalSizeBytes: processed.originalSizeBytes,
      compressedSizeBytes: processed.compressedSizeBytes,
      width: processed.width,
      height: processed.height,
      sha256: processed.sha256,
      caption: params.caption || '',
      isPrimary: params.isPrimary ?? false,
      createdAt: new Date().toISOString(),
    };
  }

  // Default: Local IndexedDB Demo Mode
  const localIndexedDbKey = `kv_blob_${assetId}`;
  await putIndexedDbBlob(localIndexedDbKey, processed.blob, processed.mimeType);

  return {
    id: assetId,
    ownerStoreId: params.storeId,
    purpose: params.purpose,
    visibility,
    provider: 'local',
    bucket: visibility === 'public' ? 'indexeddb-public-demo' : 'indexeddb-private-demo',
    storagePath,
    localIndexedDbKey,
    mimeType: processed.mimeType,
    originalSizeBytes: processed.originalSizeBytes,
    compressedSizeBytes: processed.compressedSizeBytes,
    width: processed.width,
    height: processed.height,
    sha256: processed.sha256,
    caption: params.caption || '',
    isPrimary: params.isPrimary ?? false,
    createdAt: new Date().toISOString(),
  };
}

export async function resolveMediaObjectUrl(asset: MediaAsset): Promise<string | null> {
  if (asset.provider === 'supabase') {
    if (asset.visibility === 'public' && asset.publicUrl) return asset.publicUrl;
    return getSignedUrlFromSupabase(asset.bucket, asset.storagePath);
  }
  if (asset.provider === 'firebase' && asset.publicUrl) {
    return asset.publicUrl;
  }
  if (asset.localIndexedDbKey) {
    const blob = await getIndexedDbBlob(asset.localIndexedDbKey);
    if (!blob) return null;
    return URL.createObjectURL(blob);
  }
  return null;
}

export async function deleteMediaAsset(asset: MediaAsset): Promise<void> {
  if (asset.provider === 'supabase') {
    await deleteFromSupabase(asset.bucket, asset.storagePath);
    return;
  }
  if (asset.provider === 'firebase') {
    await deleteFromFirebase(asset.storagePath);
    return;
  }
  if (asset.localIndexedDbKey) {
    await deleteIndexedDbBlob(asset.localIndexedDbKey);
  }
}

export async function getLocalStorageQuotaStats(): Promise<{ count: number; totalBytes: number }> {
  return getIndexedDbUsageStats();
}

/* ==================== Supabase & Firebase Pluggable REST Adapters ==================== */

export async function uploadToSupabase(params: {
  bucket: string;
  storagePath: string;
  blob: Blob;
  mimeType: string;
}): Promise<string> {
  const baseUrl = import.meta.env.VITE_SUPABASE_URL as string;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
  const res = await fetch(`${baseUrl}/storage/v1/object/${params.bucket}/${params.storagePath}`, {
    method: 'POST',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      'Content-Type': params.mimeType,
      'x-upsert': 'true',
    },
    body: params.blob,
  });
  if (!res.ok) {
    throw new Error('SUPABASE_UPLOAD_FAILED');
  }
  return `${baseUrl}/storage/v1/object/public/${params.bucket}/${params.storagePath}`;
}

export async function getSignedUrlFromSupabase(
  bucket: string,
  storagePath: string,
  expiresInSec = 300
): Promise<string | null> {
  const baseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (!baseUrl || !anonKey) return null;
  try {
    const res = await fetch(`${baseUrl}/storage/v1/object/sign/${bucket}/${storagePath}`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ expiresIn: expiresInSec }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { signedURL?: string };
    return data.signedURL ? `${baseUrl}/storage/v1${data.signedURL}` : null;
  } catch {
    return null;
  }
}

export async function deleteFromSupabase(bucket: string, storagePath: string): Promise<void> {
  const baseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (!baseUrl || !anonKey) return;
  await fetch(`${baseUrl}/storage/v1/object/${bucket}`, {
    method: 'DELETE',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prefixes: [storagePath] }),
  });
}

export async function uploadToFirebase(params: {
  storagePath: string;
  blob: Blob;
  mimeType: string;
}): Promise<string> {
  const bucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string;
  const encodedPath = encodeURIComponent(params.storagePath.replace(/^\//, ''));
  const res = await fetch(
    `https://firebasestorage.googleapis.com/v0/b/${bucket}/o?uploadType=media&name=${encodedPath}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': params.mimeType,
      },
      body: params.blob,
    }
  );
  if (!res.ok) {
    throw new Error('FIREBASE_UPLOAD_FAILED');
  }
  const data = (await res.json()) as { downloadTokens?: string };
  const tokenParam = data.downloadTokens ? `&token=${data.downloadTokens}` : '';
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodedPath}?alt=media${tokenParam}`;
}

export async function deleteFromFirebase(storagePath: string): Promise<void> {
  const bucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined;
  if (!bucket) return;
  const encodedPath = encodeURIComponent(storagePath.replace(/^\//, ''));
  await fetch(`https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodedPath}`, {
    method: 'DELETE',
  });
}
