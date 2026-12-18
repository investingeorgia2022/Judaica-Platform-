import type {
  DisputeCase,
  DisputeReasonCategory,
  EscrowDeal,
  HalachicDisputeStage,
} from '../types';
import { formatShortHash, sha256Hex } from '../utils/crypto';

export const DISPUTE_STAGES: HalachicDisputeStage[] = [
  'filing',
  'evidence_review',
  'peshara_mediation',
  'beis_din_panel',
  'resolved',
];

export function createDisputeCase(params: {
  deal: EscrowDeal;
  reasonCategory: DisputeReasonCategory;
  claimSummary: string;
  preferredTrack: 'peshara' | 'din_torah_panel';
  evidenceIds?: string[];
  evidenceAssetIds?: string[];
}): DisputeCase {
  const now = new Date().toISOString();
  const id = `DISP-${Math.floor(4100 + Math.random() * 5800)}`;
  return {
    id,
    dealId: params.deal.id,
    stage: 'evidence_review',
    reasonCategory: params.reasonCategory,
    claimSummary: params.claimSummary.trim(),
    preferredTrack: params.preferredTrack,
    evidenceIds: params.evidenceIds ?? [],
    evidenceAssetIds: params.evidenceAssetIds ?? [],
    assignedPanelLabel:
      params.preferredTrack === 'peshara'
        ? 'Rabbinic & Craft Peshara Mediation Desk (Ref: PSR-IL-GEO)'
        : 'Beis Din Commerce & STaM External Panel (Ref: BD-STAM-2026)',
    createdAt: now,
    updatedAt: now,
  };
}

export function updateDisputeCase(
  dispute: DisputeCase,
  patch: Partial<DisputeCase>
): DisputeCase {
  return {
    ...dispute,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
}

export async function resolveDisputeWithHash(params: {
  dispute: DisputeCase;
  outcome: 'release_to_seller' | 'refund_to_buyer' | 'partial_split';
  resolutionNotes: string;
}): Promise<DisputeCase> {
  const now = new Date().toISOString();
  const payload = [
    params.dispute.id,
    params.dispute.dealId,
    params.outcome,
    params.resolutionNotes.trim(),
    params.dispute.evidenceIds.join(','),
    (params.dispute.evidenceAssetIds || []).join(','),
    now,
  ].join('|');

  const fullHash = await sha256Hex(payload);
  return {
    ...params.dispute,
    stage: 'resolved',
    resolutionOutcome: params.outcome,
    resolutionNotes: params.resolutionNotes.trim(),
    resolutionHash: formatShortHash(fullHash),
    updatedAt: now,
  };
}
