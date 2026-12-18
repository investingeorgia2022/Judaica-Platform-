import type { MediaAsset, MediaPurpose, StorageProvider } from '../types';
import { processMediaFile } from '../utils/imageProcessor';
import {
  deleteIndexedDbBlob,
  getIndexedDbBlob,
  getIndexedDbUsageStats,
  putIndexedDbBlob,
} from '../utils/indexedDbMedia';

export interface StorageAuthSession {
  uid: string;
  accessToken: string;
}

type StorageAuthSessionProvider = () => Promise<StorageAuthSession | null> | StorageAuthSession | null;

let registeredAuthSessionProvider: StorageAuthSessionProvider | null = null;

/**
 * Registers an authenticated session provider (Supabase JWT + auth.uid() or Firebase ID token + uid)
 * for production cloud storage adapters. Local IndexedDB demo mode does not require a session.
 */
export function setStorageAuthSessionProvider(provider: StorageAuthSessionProvider | null): void {
  registeredAuthSessionProvider = provider;
}

export async function resolveStorageAuthSession(
  explicitSession?: StorageAuthSession | null
): Promise<StorageAuthSession | null> {
  if (explicitSession?.uid && explicitSession?.accessToken) {
    return explicitSession;
  }
  if (registeredAuthSessionProvider) {
    const provided = await registeredAuthSessionProvider();
    if (provided?.uid && provided?.accessToken) {
      return provided;
    }
  }
  return null;
}

export function getActiveStorageProvider(): StorageProvider {
  const configured = (import.meta.env.VITE_STORAGE_PROVIDER as string | undefined)?.toLowerCase();
  if (
    configured === 'supabase' &&
    import.meta.env.VITE_SUPABASE_URL &&
    import.meta.env.VITE_SUPABASE_ANON_KEY
  ) {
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
    purpose === 'manuscript_scan' ||
    purpose === 'heirloom_media';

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
  if (purpose === 'manuscript_scan') {
    return `${ownerUid}/manuscript_scan/${entityId || 'check'}/${assetId}.${ext}`;
  }
  if (purpose === 'heirloom_media') {
    return `${ownerUid}/heirloom_media/${entityId || 'vault'}/${assetId}.${ext}`;
  }
  return `${ownerUid}/stores/${storeId}/items/${entityId || 'catalog'}/${assetId}.${ext}`;
}

function buildFirebaseStoragePath(params: {
  ownerUid: string;
  storeId: string;
  purpose: MediaPurpose;
  assetId: string;
  ext: string;
  visibility: 'public' | 'private';
}): string {
  const { ownerUid, storeId, purpose, assetId, ext, visibility } = params;
  if (visibility === 'public') {
    return `/stores/${ownerUid}/${storeId}/public/${assetId}.${ext}`;
  }
  const folder =
    purpose === 'certificate_scan'
      ? 'certificates'
      : purpose === 'dispute_evidence'
        ? 'disputes'
        : purpose === 'manuscript_scan'
          ? 'manuscript_scan'
          : 'heirloom_media';
  return `/private/${ownerUid}/${folder}/${assetId}.${ext}`;
}

export async function uploadMediaAsset(params: {
  file: File;
  purpose: MediaPurpose;
  storeId: string;
  entityId?: string;
  isPrimary?: boolean;
  caption?: string;
  authSession?: StorageAuthSession | null;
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

  if (provider === 'supabase') {
    const session = await resolveStorageAuthSession(params.authSession);
    if (!session) {
      throw new Error('SUPABASE_AUTH_SESSION_REQUIRED');
    }
    const storagePath = buildStoragePath({
      ownerUid: session.uid,
      storeId: params.storeId,
      purpose: params.purpose,
      assetId,
      ext,
      entityId: params.entityId,
    });
    const publicUrl = await uploadToSupabase({
      bucket,
      storagePath,
      blob: processed.blob,
      mimeType: processed.mimeType,
      accessToken: session.accessToken,
      visibility,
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
    const session = await resolveStorageAuthSession(params.authSession);
    if (!session) {
      throw new Error('FIREBASE_AUTH_SESSION_REQUIRED');
    }
    const firebasePath = buildFirebaseStoragePath({
      ownerUid: session.uid,
      storeId: params.storeId,
      purpose: params.purpose,
      assetId,
      ext,
      visibility,
    });
    const publicUrl = await uploadToFirebase({
      storagePath: firebasePath,
      blob: processed.blob,
      mimeType: processed.mimeType,
      idToken: session.accessToken,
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

  // Default: Local IndexedDB Demo Mode (no cloud auth required)
  const localStoragePath = buildStoragePath({
    ownerUid: 'local-indexeddb',
    storeId: params.storeId,
    purpose: params.purpose,
    assetId,
    ext,
    entityId: params.entityId,
  });
  const localIndexedDbKey = `kv_blob_${assetId}`;
  await putIndexedDbBlob(localIndexedDbKey, processed.blob, processed.mimeType);

  return {
    id: assetId,
    ownerStoreId: params.storeId,
    purpose: params.purpose,
    visibility,
    provider: 'local',
    bucket: visibility === 'public' ? 'indexeddb-public-demo' : 'indexeddb-private-demo',
    storagePath: localStoragePath,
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

export async function resolveMediaObjectUrl(
  asset: MediaAsset,
  authSession?: StorageAuthSession | null
): Promise<string | null> {
  if (asset.provider === 'supabase') {
    if (asset.visibility === 'public' && asset.publicUrl) return asset.publicUrl;
    const session = await resolveStorageAuthSession(authSession);
    if (!session) return null;
    return getSignedUrlFromSupabase(asset.bucket, asset.storagePath, session.accessToken);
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

export async function deleteMediaAsset(
  asset: MediaAsset,
  authSession?: StorageAuthSession | null
): Promise<void> {
  if (asset.provider === 'supabase') {
    const session = await resolveStorageAuthSession(authSession);
    if (!session) {
      throw new Error('SUPABASE_AUTH_SESSION_REQUIRED');
    }
    await deleteFromSupabase(asset.bucket, asset.storagePath, session.accessToken);
    return;
  }
  if (asset.provider === 'firebase') {
    const session = await resolveStorageAuthSession(authSession);
    if (!session) {
      throw new Error('FIREBASE_AUTH_SESSION_REQUIRED');
    }
    await deleteFromFirebase(asset.storagePath, session.accessToken);
    return;
  }
  if (asset.localIndexedDbKey) {
    await deleteIndexedDbBlob(asset.localIndexedDbKey);
  }
}

export async function getLocalStorageQuotaStats(): Promise<{ count: number; totalBytes: number }> {
  return getIndexedDbUsageStats();
}

/* ==================== Supabase & Firebase Pluggable Authenticated REST Adapters ==================== */

export async function uploadToSupabase(params: {
  bucket: string;
  storagePath: string;
  blob: Blob;
  mimeType: string;
  accessToken: string;
  visibility?: 'public' | 'private';
}): Promise<string | undefined> {
  const baseUrl = import.meta.env.VITE_SUPABASE_URL as string;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
  if (!params.accessToken) {
    throw new Error('SUPABASE_AUTH_TOKEN_REQUIRED');
  }
  const res = await fetch(`${baseUrl}/storage/v1/object/${params.bucket}/${params.storagePath}`, {
    method: 'POST',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${params.accessToken}`,
      'Content-Type': params.mimeType,
      'x-upsert': 'true',
    },
    body: params.blob,
  });
  if (!res.ok) {
    throw new Error('SUPABASE_UPLOAD_FAILED');
  }
  if (params.visibility === 'private') {
    return undefined;
  }
  return `${baseUrl}/storage/v1/object/public/${params.bucket}/${params.storagePath}`;
}

export async function getSignedUrlFromSupabase(
  bucket: string,
  storagePath: string,
  accessToken: string,
  expiresInSec = 300
): Promise<string | null> {
  const baseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (!baseUrl || !anonKey || !accessToken) return null;
  try {
    const res = await fetch(`${baseUrl}/storage/v1/object/sign/${bucket}/${storagePath}`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${accessToken}`,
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

export async function deleteFromSupabase(
  bucket: string,
  storagePath: string,
  accessToken: string
): Promise<void> {
  const baseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (!baseUrl || !anonKey || !accessToken) return;
  const res = await fetch(`${baseUrl}/storage/v1/object/${bucket}`, {
    method: 'DELETE',
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prefixes: [storagePath] }),
  });
  if (!res.ok) {
    throw new Error('SUPABASE_DELETE_FAILED');
  }
}

export async function uploadToFirebase(params: {
  storagePath: string;
  blob: Blob;
  mimeType: string;
  idToken: string;
}): Promise<string> {
  const bucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string;
  if (!params.idToken) {
    throw new Error('FIREBASE_ID_TOKEN_REQUIRED');
  }
  const encodedPath = encodeURIComponent(params.storagePath.replace(/^\//, ''));
  const res = await fetch(
    `https://firebasestorage.googleapis.com/v0/b/${bucket}/o?uploadType=media&name=${encodedPath}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.idToken}`,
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

export async function deleteFromFirebase(storagePath: string, idToken: string): Promise<void> {
  const bucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined;
  if (!bucket || !idToken) return;
  const encodedPath = encodeURIComponent(storagePath.replace(/^\//, ''));
  const res = await fetch(`https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodedPath}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });
  if (!res.ok) {
    throw new Error('FIREBASE_DELETE_FAILED');
  }
}
