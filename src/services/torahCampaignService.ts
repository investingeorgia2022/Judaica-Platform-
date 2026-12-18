import type {
  TorahCampaign,
  TorahDedicationKind,
  TorahDedicationLine,
  TorahDonorEntry,
  TorahSponsorshipTier,
  TorahWritingStage,
} from '../types';
import { TORAH_5_BOOKS, buildSeedParashaSlots } from '../data/seedData';
import { sha256Hex } from '../utils/crypto';

export const TORAH_WRITING_STAGE_ORDER: TorahWritingStage[] = [
  'parchment_prep',
  'writing_bereshit_shemot',
  'writing_vayikra_bamidbar',
  'writing_devarim',
  'proofreading',
  'final_letters_ceremony',
];

export function computeCampaignProgress(campaign: TorahCampaign): {
  percentFunded: number;
  sponsorsCount: number;
  lettersEquivalentSponsored: number;
  wordsEquivalentSponsored: number;
  versesEquivalentSponsored: number;
  dedicatedParshiyotCount: number;
  reservedParshiyotCount: number;
} {
  const percentFunded =
    campaign.targetUSD > 0 ? Math.min(100, (campaign.raisedUSD / campaign.targetUSD) * 100) : 0;
  const letterTier = campaign.tiers.find((t) => t.kind === 'letter')?.priceUSD || 18;
  const wordTier = campaign.tiers.find((t) => t.kind === 'word')?.priceUSD || 54;
  const verseTier = campaign.tiers.find((t) => t.kind === 'verse')?.priceUSD || 180;

  return {
    percentFunded,
    sponsorsCount: campaign.donorWall.length,
    lettersEquivalentSponsored: Math.floor(campaign.raisedUSD / Math.max(1, letterTier)),
    wordsEquivalentSponsored: Math.floor(campaign.raisedUSD / Math.max(1, wordTier)),
    versesEquivalentSponsored: Math.floor(campaign.raisedUSD / Math.max(1, verseTier)),
    dedicatedParshiyotCount: campaign.parashaSlots.filter((p) => p.status === 'dedicated').length,
    reservedParshiyotCount: campaign.parashaSlots.filter((p) => p.status === 'reserved').length,
  };
}

export function nextTorahCertificateId(donorWall: TorahDonorEntry[]): string {
  const maxSuffix = donorWall.reduce((maxVal, entry) => {
    const match = /^TORAH-KV-(\d+)$/i.exec(entry.certificateId.trim());
    if (!match) return maxVal;
    const num = Number(match[1]);
    return Number.isFinite(num) && num > maxVal ? num : maxVal;
  }, 1000);
  return `TORAH-KV-${maxSuffix + 1}`;
}

export async function createTorahDedicationEntry(params: {
  campaign: TorahCampaign;
  lines: TorahDedicationLine[];
  donorName: string;
  honoreeName: string;
  dedicationKind: TorahDedicationKind;
  contactInfo?: string;
  displayOnDonorWall: boolean;
  notifyFinalLetterCeremony: boolean;
  paidViaMaaser?: boolean;
}): Promise<{
  updatedCampaign: TorahCampaign;
  donorEntry: TorahDonorEntry;
}> {
  const totalUSD = params.lines.reduce((acc, l) => acc + l.lineTotalUSD, 0);
  const certificateId = nextTorahCertificateId(params.campaign.donorWall);
  const createdAt = new Date().toISOString();
  const digest = await sha256Hex(
    `${certificateId}|${params.campaign.id}|${params.donorName}|${totalUSD}|${createdAt}`
  );

  const donorEntry: TorahDonorEntry = {
    id: `td-${Date.now()}`,
    campaignId: params.campaign.id,
    certificateId,
    certificateHash: `0x${digest}`,
    donorName:
      params.dedicationKind === 'anonymous'
        ? 'Anonymous Donor'
        : params.donorName.trim() || 'Community Sponsor',
    honoreeName: params.honoreeName.trim() || 'In Honor of the Community',
    dedicationKind: params.dedicationKind,
    contactInfo: params.contactInfo?.trim() || undefined,
    displayOnDonorWall: params.displayOnDonorWall && params.dedicationKind !== 'anonymous',
    notifyFinalLetterCeremony: params.notifyFinalLetterCeremony,
    lines: params.lines,
    totalUSD,
    confirmationStatus: 'pending_sofer_confirmation',
    paidViaMaaser: params.paidViaMaaser,
    createdAt,
  };

  const reservedParashaIds = new Set(
    params.lines.filter((l) => l.parashaId).map((l) => l.parashaId!)
  );
  const bookDedications = new Set(
    params.lines.filter((l) => l.tierKind === 'book' && l.bookId).map((l) => l.bookId!)
  );

  const updatedParashiyot = params.campaign.parashaSlots.map((slot) => {
    if (reservedParashaIds.has(slot.id) || bookDedications.has(slot.bookId)) {
      if (slot.status === 'available') {
        return {
          ...slot,
          status: 'reserved' as const,
          dedicatedBy: donorEntry.displayOnDonorWall
            ? donorEntry.donorName
            : 'Pending Sofer Confirmation',
        };
      }
    }
    return slot;
  });

  const updatedCampaign: TorahCampaign = {
    ...params.campaign,
    raisedUSD: params.campaign.raisedUSD + totalUSD,
    parashaSlots: updatedParashiyot,
    donorWall: [donorEntry, ...params.campaign.donorWall],
    updatedAt: createdAt,
  };

  return { updatedCampaign, donorEntry };
}

export function confirmTorahDonorAllocation(
  campaign: TorahCampaign,
  donorEntryId: string
): TorahCampaign {
  const target = campaign.donorWall.find((d) => d.id === donorEntryId);
  if (!target) return campaign;

  const reservedParashaIds = new Set(
    target.lines.filter((l) => l.parashaId).map((l) => l.parashaId!)
  );
  const bookIds = new Set(
    target.lines.filter((l) => l.tierKind === 'book' && l.bookId).map((l) => l.bookId!)
  );

  return {
    ...campaign,
    donorWall: campaign.donorWall.map((d) =>
      d.id === donorEntryId ? { ...d, confirmationStatus: 'confirmed' } : d
    ),
    parashaSlots: campaign.parashaSlots.map((slot) => {
      if (reservedParashaIds.has(slot.id) || bookIds.has(slot.bookId)) {
        return {
          ...slot,
          status: 'dedicated',
          dedicatedBy: target.displayOnDonorWall ? target.donorName : 'Anonymous Sponsor',
        };
      }
      return slot;
    }),
    updatedAt: new Date().toISOString(),
  };
}

export function advanceTorahCampaignStage(campaign: TorahCampaign): TorahCampaign {
  const idx = TORAH_WRITING_STAGE_ORDER.indexOf(campaign.stage);
  const nextIdx = Math.min(TORAH_WRITING_STAGE_ORDER.length - 1, idx + 1);
  const nextStage = TORAH_WRITING_STAGE_ORDER[nextIdx];
  return {
    ...campaign,
    stage: nextStage,
    status: nextStage === 'final_letters_ceremony' ? 'completed' : campaign.status,
    updatedAt: new Date().toISOString(),
  };
}

export function createNewTorahCampaign(params: {
  storeId: string;
  organizerName: string;
  title: string;
  subtitle: string;
  targetUSD: number;
  coverAssetId?: string;
  tiers?: TorahSponsorshipTier[];
}): TorahCampaign {
  const now = new Date().toISOString();
  const totalLetters = TORAH_5_BOOKS.reduce((a, b) => a + b.lettersCount, 0);
  const totalCols = TORAH_5_BOOKS.reduce((a, b) => a + b.columnsCount, 0);
  return {
    id: `TORAH-${new Date().getFullYear()}-${Math.floor(10 + Math.random() * 89)}`,
    storeId: params.storeId,
    organizerName: params.organizerName,
    title: params.title.trim(),
    subtitle: params.subtitle.trim() || 'Community Sefer Torah Dedication Campaign',
    traditionNote:
      'Traditional Masoretic reference (304,805 letters · 54 parshiyot · 245 columns). Configurable per campaign tradition.',
    coverAssetId: params.coverAssetId,
    escrowProtected: true,
    status: 'active',
    stage: 'parchment_prep',
    targetUSD: Math.max(1000, params.targetUSD || 54000),
    raisedUSD: 0,
    totalLettersReference: totalLetters,
    totalParshiyotReference: 54,
    totalColumnsReference: totalCols,
    tiers: params.tiers || [
      { kind: 'letter', priceUSD: 18, enabled: true },
      { kind: 'word', priceUSD: 54, enabled: true },
      { kind: 'verse', priceUSD: 180, enabled: true },
      { kind: 'column', priceUSD: 720, vipBadge: true, enabled: true },
      { kind: 'parasha', priceUSD: 1800, vipBadge: true, enabled: true },
      { kind: 'book', priceUSD: 7200, vipBadge: true, enabled: true },
      { kind: 'custom', priceUSD: 0, enabled: true },
    ],
    parashaSlots: buildSeedParashaSlots().map((p) => ({
      ...p,
      status: 'available',
      dedicatedBy: undefined,
    })),
    donorWall: [],
    createdAt: now,
    updatedAt: now,
  };
}
