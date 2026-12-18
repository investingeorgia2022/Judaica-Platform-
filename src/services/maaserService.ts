import type {
  Currency,
  Language,
  MaaserRecipient,
  MaaserTransfer,
  MaaserTransferMethod,
} from '../types';
import { sha256Hex } from '../utils/crypto';
import { formatMoneyFromUSD } from '../utils/currency';

export interface MaaserBalanceSummary {
  netProfitBasisUSD: number;
  ratePercent: number;
  calculatedObligationUSD: number;
  alreadyAllocatedUSD: number;
  remainingOwedUSD: number;
  isSettled: boolean;
}

export function computeMaaserBalance(params: {
  netProfitBasisUSD: number;
  ratePercent: number;
  transfers: MaaserTransfer[];
}): MaaserBalanceSummary {
  const basis = Math.max(0, params.netProfitBasisUSD);
  const obligation = Math.round(((basis * params.ratePercent) / 100) * 100) / 100;
  const allocated = params.transfers.reduce((acc, tx) => acc + tx.amountUSD, 0);
  const remaining = Math.max(0, Math.round((obligation - allocated) * 100) / 100);
  return {
    netProfitBasisUSD: basis,
    ratePercent: params.ratePercent,
    calculatedObligationUSD: obligation,
    alreadyAllocatedUSD: allocated,
    remainingOwedUSD: remaining,
    isSettled: remaining <= 0.01 && obligation > 0,
  };
}

export async function createMaaserTransferRecord(params: {
  recipient: MaaserRecipient;
  amountUSD: number;
  method: MaaserTransferMethod;
  anonymous: boolean;
  blessingNote?: string;
}): Promise<MaaserTransfer> {
  const now = new Date().toISOString();
  const id = `msr-${Date.now()}`;
  const digest = await sha256Hex(
    `${id}|${params.recipient.id}|${params.amountUSD}|${params.method}|${now}`
  );
  return {
    id,
    recipientId: params.recipient.id,
    recipientName: params.recipient.displayName,
    recipientCategory: params.recipient.category,
    amountUSD: Math.max(1, Math.round(params.amountUSD * 100) / 100),
    method: params.method,
    anonymous: params.anonymous,
    blessingNote: params.blessingNote?.trim() || undefined,
    receiptDigest: `0x${digest.slice(0, 6)}...${digest.slice(-4)}`,
    linkedCampaignId: params.recipient.linkedCampaignId,
    linkedAppealId: params.recipient.linkedAppealId,
    createdAt: now,
  };
}

export function buildSimulatedTransferNotification(params: {
  language: Language;
  currency: Currency;
  recipientName: string;
  amountUSD: number;
  methodLabel: string;
  anonymous: boolean;
  blessingNote?: string;
  receiptDigest: string;
}): string {
  const formattedAmt = formatMoneyFromUSD(params.amountUSD, params.currency);
  const senderText =
    params.language === 'he'
      ? params.anonymous
        ? 'תורם בעילום שם'
        : 'תורם דרך KedushaVault'
      : params.language === 'ka'
        ? params.anonymous
          ? 'ანონიმური შემომწირველი'
          : 'KedushaVault მომხმარებელი'
        : params.anonymous
          ? 'Anonymous Donor'
          : 'KedushaVault Member';

  if (params.language === 'he') {
    return [
      `🌿 הודעת העברת מעשר / צדקה (סימולציה):`,
      `אל: ${params.recipientName}`,
      `מאת: ${senderText}`,
      `סכום: ${formattedAmt} · אמצעי: ${params.methodLabel}`,
      params.blessingNote ? `ברכה: "${params.blessingNote}"` : null,
      `אסמכתא: ${params.receiptDigest}`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (params.language === 'ka') {
    return [
      `🌿 მაასერის / ცედაკას გადარიცხვის შეტყობინება (სიმულაცია):`,
      `მიმღები: ${params.recipientName}`,
      `გამგზავნი: ${senderText}`,
      `თანხა: ${formattedAmt} · მეთოდი: ${params.methodLabel}`,
      params.blessingNote ? `კურთხევა: "${params.blessingNote}"` : null,
      `ქვითარი: ${params.receiptDigest}`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `🌿 Maaser / Tzedakah Transfer Notice (Simulated):`,
    `To: ${params.recipientName}`,
    `From: ${senderText}`,
    `Amount: ${formattedAmt} · Method: ${params.methodLabel}`,
    params.blessingNote ? `Blessing: "${params.blessingNote}"` : null,
    `Receipt Digest: ${params.receiptDigest}`,
  ]
    .filter(Boolean)
    .join('\n');
}
