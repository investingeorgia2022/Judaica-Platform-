import type {
  CharityAppeal,
  CharityAppealCategory,
  CharityDonationEntry,
} from '../types';
import { sha256Hex } from '../utils/crypto';

export async function recordCharityDonation(params: {
  appeal: CharityAppeal;
  donorName: string;
  amountUSD: number;
  anonymous: boolean;
  paidViaMaaser: boolean;
  blessingNote?: string;
}): Promise<{
  updatedAppeal: CharityAppeal;
  donation: CharityDonationEntry;
}> {
  const now = new Date().toISOString();
  const id = `apl-d-${Date.now()}`;
  const cleanAmount = Math.max(1, Math.round(params.amountUSD * 100) / 100);
  const digest = await sha256Hex(
    `${id}|${params.appeal.id}|${cleanAmount}|${params.paidViaMaaser}|${now}`
  );

  const donation: CharityDonationEntry = {
    id,
    appealId: params.appeal.id,
    donorDisplay: params.anonymous ? 'Anonymous Donor' : params.donorName.trim() || 'Community Friend',
    amountUSD: cleanAmount,
    anonymous: params.anonymous,
    paidViaMaaser: params.paidViaMaaser,
    blessingNote: params.blessingNote?.trim() || undefined,
    receiptDigest: `0x${digest.slice(0, 6)}...${digest.slice(-4)}`,
    createdAt: now,
  };

  const updatedAppeal: CharityAppeal = {
    ...params.appeal,
    raisedUSD: params.appeal.raisedUSD + cleanAmount,
    donations: [donation, ...params.appeal.donations],
  };

  return { updatedAppeal, donation };
}

export function createNewCharityAppeal(params: {
  category: CharityAppealCategory;
  title: string;
  maskedDisplayTitle?: string;
  summary: string;
  location: string;
  organizerName: string;
  contactInfo: string;
  rabbiReference?: string;
  privacyMasked: boolean;
  urgency: 'standard' | 'urgent';
  goalUSD: number;
  coverAssetId?: string;
}): CharityAppeal {
  return {
    id: `APL-${Math.floor(105 + Math.random() * 890)}`,
    category: params.category,
    title: params.title.trim(),
    maskedDisplayTitle: params.privacyMasked
      ? params.maskedDisplayTitle?.trim() || `Verified Community Appeal (${params.location})`
      : undefined,
    summary: params.summary.trim(),
    location: params.location.trim() || 'Israel / Diaspora',
    organizerName: params.organizerName.trim(),
    contactInfo: params.contactInfo.trim(),
    rabbiReference: params.rabbiReference?.trim() || undefined,
    verificationTier: 'community_submitted',
    privacyMasked: params.privacyMasked,
    urgency: params.urgency,
    goalUSD: Math.max(100, params.goalUSD || 1800),
    raisedUSD: 0,
    coverAssetId: params.coverAssetId,
    donations: [],
    createdAt: new Date().toISOString(),
  };
}
