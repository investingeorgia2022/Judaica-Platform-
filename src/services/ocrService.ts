import { SEED_HOLIDAYS } from '../data/seedData';
import type { MarketItem, MediaAsset, OcrVerificationResult } from '../types';
import { formatShortHash, sha256Hex } from '../utils/crypto';

export type OcrStage = 'capture' | 'vault' | 'extract' | 'crosscheck' | 'anomaly';

export interface RunOcrParams {
  preset?: 'authentic_kv101' | 'mismatch_sample';
  uploadedAsset?: MediaAsset;
  fileName?: string;
  items: MarketItem[];
  onStage?: (stage: OcrStage) => void;
}

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function runCertificateOcrVerification(
  params: RunOcrParams
): Promise<OcrVerificationResult> {
  const { preset, uploadedAsset, fileName, items, onStage } = params;

  onStage?.('capture');
  await delay(180);

  onStage?.('vault');
  await delay(200);

  onStage?.('extract');
  await delay(220);

  // Optional live Vision AI adapter seam (configured via VITE_OCR_API_URL)
  const liveOcrUrl = import.meta.env.VITE_OCR_API_URL as string | undefined;
  if (liveOcrUrl && uploadedAsset && !preset) {
    try {
      const response = await fetch(liveOcrUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assetId: uploadedAsset.id,
          storagePath: uploadedAsset.storagePath,
          mimeType: uploadedAsset.mimeType,
          sha256: uploadedAsset.sha256,
        }),
      });
      if (response.ok) {
        onStage?.('crosscheck');
        await delay(150);
        onStage?.('anomaly');
        const payload = (await response.json()) as Partial<OcrVerificationResult>;
        if (payload.extractedCertId) {
          const digest =
            payload.verificationDigest ||
            (await sha256Hex(
              `${payload.extractedCertId}|${payload.extractedHash || ''}|live_vision_api|${Date.now()}`
            ));
          return {
            id: `OCR-${Math.floor(1000 + Math.random() * 8999)}`,
            fileName: fileName || uploadedAsset.caption || uploadedAsset.storagePath,
            mediaAssetId: uploadedAsset.id,
            extractedCertId: payload.extractedCertId,
            extractedSoferName: payload.extractedSoferName || 'Verified via Vision AI',
            extractedScriptStyle: payload.extractedScriptStyle || 'AriZal / Beit Yosef',
            extractedDate: payload.extractedDate || new Date().toISOString().slice(0, 10),
            extractedHash: payload.extractedHash || uploadedAsset.sha256.slice(0, 16),
            confidenceScore: payload.confidenceScore ?? 95.0,
            registryMatch: payload.registryMatch || 'unregistered',
            anomalies: payload.anomalies || [],
            mode: 'live_vision_api',
            timestamp: new Date().toISOString(),
            verificationDigest: digest,
          };
        }
      }
    } catch {
      // Fall back gracefully to deterministic local OCR/AI check
    }
  }

  onStage?.('crosscheck');
  await delay(220);

  const kv101 = items.find((i) => i.id === 'KV-101') ?? items[0];

  if (preset === 'authentic_kv101' && kv101) {
    onStage?.('anomaly');
    await delay(180);
    const timestamp = new Date().toISOString();
    const digest = await sha256Hex(
      `authentic|${kv101.id}|${kv101.hash}|${kv101.inspectionDate}|${timestamp}`
    );
    return {
      id: `OCR-${Math.floor(1000 + Math.random() * 8999)}`,
      fileName: 'kv101-kashrut-certificate-sample.png',
      mediaAssetId: uploadedAsset?.id,
      extractedCertId: kv101.id,
      extractedSoferName: kv101.certifierName,
      extractedScriptStyle: kv101.scriptStyle || 'Beit Yosef',
      extractedDate: kv101.inspectionDate,
      extractedHash: kv101.shortHash,
      confidenceScore: 98.4,
      registryMatch: 'matched',
      anomalies: [],
      mode: 'demo_local',
      timestamp,
      verificationDigest: digest,
    };
  }

  if (preset === 'mismatch_sample') {
    onStage?.('anomaly');
    await delay(180);
    const timestamp = new Date().toISOString();
    const suspectHash = '0xdead...beef';
    const digest = await sha256Hex(`mismatch|KV-101|${suspectHash}|2021-04-12|${timestamp}`);
    return {
      id: `OCR-${Math.floor(1000 + Math.random() * 8999)}`,
      fileName: 'suspect-altered-certificate.png',
      mediaAssetId: uploadedAsset?.id,
      extractedCertId: 'KV-101',
      extractedSoferName: 'Unverified Seal / Smudged Stamp',
      extractedScriptStyle: 'Beit Yosef (Uncertain Tagin)',
      extractedDate: '2021-04-12',
      extractedHash: suspectHash,
      confidenceScore: 41.2,
      registryMatch: 'mismatch',
      anomalies: [
        'Embedded certificate hash (0xdead...beef) does not match Registry SHA-256 digest.',
        'Inspection date (2021-04-12) exceeds recommended 12-month STaM review interval.',
        'Certifier watermark contrast discrepancy detected in lower-right seal region.',
      ],
      mode: 'demo_local',
      timestamp,
      verificationDigest: digest,
    };
  }

  // Uploaded file deterministic scan: match ID if filename/caption mentions any known item ID
  const sourceLabel = (
    fileName ||
    uploadedAsset?.caption ||
    uploadedAsset?.storagePath ||
    'uploaded-certificate.png'
  ).trim();
  const upperLabel = sourceLabel.toUpperCase();
  const matchedItem = items.find(
    (item) =>
      upperLabel.includes(item.id.toUpperCase()) ||
      (item.sku && upperLabel.includes(item.sku.toUpperCase()))
  );

  onStage?.('anomaly');
  await delay(180);

  const timestamp = new Date().toISOString();
  const extractedCertId = matchedItem
    ? matchedItem.id
    : `EXT-${(uploadedAsset?.sha256 || String(Date.now())).slice(0, 6).toUpperCase()}`;
  const extractedHash = matchedItem
    ? matchedItem.shortHash
    : formatShortHash(uploadedAsset?.sha256 || (await sha256Hex(sourceLabel)));
  const extractedDate = matchedItem
    ? matchedItem.inspectionDate
    : SEED_HOLIDAYS[0]
      ? new Date().toISOString().slice(0, 10)
      : '2026-11-20';
  const anomalies = matchedItem
    ? []
    : [
        'Uploaded certificate ID is not yet linked to a KedushaVault Registry listing. Attach or register before listing.',
      ];

  const digest = await sha256Hex(
    `${sourceLabel}|${extractedCertId}|${extractedHash}|${uploadedAsset?.sha256 || 'manual'}|${timestamp}`
  );

  return {
    id: `OCR-${Math.floor(1000 + Math.random() * 8999)}`,
    fileName: sourceLabel,
    mediaAssetId: uploadedAsset?.id,
    extractedCertId,
    extractedSoferName: matchedItem
      ? matchedItem.certifierName
      : 'Detected External Certifier (Simulated OCR)',
    extractedScriptStyle: matchedItem
      ? matchedItem.scriptStyle || matchedItem.judaicaMeta?.hallmarkOrGrade || 'Standard Craft'
      : 'AriZal / Beit Yosef (Detected)',
    extractedDate,
    extractedHash,
    confidenceScore: matchedItem ? 96.2 : 84.5,
    registryMatch: matchedItem ? 'matched' : 'unregistered',
    anomalies,
    mode: 'demo_local',
    timestamp,
    verificationDigest: digest,
  };
}
