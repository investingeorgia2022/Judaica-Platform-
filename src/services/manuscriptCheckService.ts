import type { ManuscriptAnomaly, ManuscriptCheckResult } from '../types';
import { sha256Hex } from '../utils/crypto';

export async function runManuscriptPreCheck(params: {
  presetKind: 'clean_mezuzah' | 'touch_flag_scan' | 'uploaded';
  fileName: string;
  itemId?: string;
  itemTitle?: string;
  mediaAssetId?: string;
}): Promise<ManuscriptCheckResult> {
  const endpoint = import.meta.env.VITE_MANUSCRIPT_CHECK_URL as string | undefined;
  const now = new Date().toISOString();
  const id = `MSC-${Date.now().toString().slice(-6)}`;

  if (endpoint && params.presetKind === 'uploaded' && params.mediaAssetId) {
    try {
      const response = await fetch(`${endpoint.replace(/\/$/, '')}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemId: params.itemId,
          fileName: params.fileName,
          mediaAssetId: params.mediaAssetId,
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as Partial<ManuscriptCheckResult>;
        const digest = await sha256Hex(
          `${id}|${params.fileName}|${data.readabilityScore ?? 97}|${now}`
        );
        return {
          id,
          itemId: params.itemId,
          itemTitle: params.itemTitle,
          fileName: params.fileName,
          mediaAssetId: params.mediaAssetId,
          presetKind: 'uploaded',
          mode: 'fastapi_cv_live',
          linesSegmented: data.linesSegmented ?? 22,
          readabilityScore: data.readabilityScore ?? 96.4,
          statusBadge: data.anomalies && data.anomalies.length > 0 ? 'flags_for_magiah' : 'clean_precheck',
          anomalies: data.anomalies ?? [],
          reportDigest: `0x${digest.slice(0, 12)}...${digest.slice(-6)}`,
          timestamp: now,
        };
      }
    } catch {
      // Fall back cleanly to offline demo simulation
    }
  }

  // Deterministic offline simulation
  const anomalies: ManuscriptAnomaly[] =
    params.presetKind === 'clean_mezuzah'
      ? [
          {
            id: 'anom-c1',
            category: 'crown_tagin_check',
            lineNumber: 4,
            xPercent: 64,
            yPercent: 21,
            widthPercent: 11,
            heightPercent: 7,
            confidence: 92.4,
            note: 'Sha’atnez Gatz tagin crowns distinct; confirm hairline ink height under Magiah loupe.',
          },
        ]
      : params.presetKind === 'touch_flag_scan'
        ? [
            {
              id: 'anom-t1',
              category: 'letter_touch_dveikus',
              lineNumber: 7,
              xPercent: 32,
              yPercent: 36,
              widthPercent: 14,
              heightPercent: 8,
              confidence: 88.6,
              note: 'Possible Letter Touch (Dveikus) between Hei leg and adjacent Vav on Line 7.',
            },
            {
              id: 'anom-t2',
              category: 'hairline_break',
              lineNumber: 12,
              xPercent: 58,
              yPercent: 57,
              widthPercent: 13,
              heightPercent: 8,
              confidence: 84.1,
              note: 'Hairline Break / Spacing Check flagged on Nun roof; requires human Magiah physical check.',
            },
            {
              id: 'anom-t3',
              category: 'faded_ink_zone',
              lineNumber: 18,
              xPercent: 45,
              yPercent: 81,
              widthPercent: 16,
              heightPercent: 7,
              confidence: 79.5,
              note: 'Slightly lighter ink density cluster near Line 18 crease fold.',
            },
          ]
        : [
            {
              id: 'anom-u1',
              category: 'letter_touch_dveikus',
              lineNumber: 6,
              xPercent: 39,
              yPercent: 31,
              widthPercent: 14,
              heightPercent: 8,
              confidence: 86.2,
              note: 'Uploaded klaf optical check: inspect inter-letter clearance on Line 6.',
            },
            {
              id: 'anom-u2',
              category: 'crown_tagin_check',
              lineNumber: 14,
              xPercent: 62,
              yPercent: 63,
              widthPercent: 12,
              heightPercent: 7,
              confidence: 90.8,
              note: 'Tagin crown geometry highlighted for Magiah physical confirmation.',
            },
          ];

  const readabilityScore =
    params.presetKind === 'clean_mezuzah'
      ? 98.4
      : params.presetKind === 'touch_flag_scan'
        ? 81.7
        : 91.2;

  const statusBadge =
    params.presetKind === 'clean_mezuzah' ? 'clean_precheck' : 'flags_for_magiah';

  const digest = await sha256Hex(
    `${id}|${params.fileName}|${params.presetKind}|${anomalies.length}|${now}`
  );

  return {
    id,
    itemId: params.itemId,
    itemTitle: params.itemTitle,
    fileName: params.fileName,
    mediaAssetId: params.mediaAssetId,
    presetKind: params.presetKind,
    mode: 'demo_local',
    linesSegmented: 22,
    readabilityScore,
    statusBadge,
    anomalies,
    reportDigest: `0x${digest.slice(0, 12)}...${digest.slice(-6)}`,
    timestamp: now,
  };
}
