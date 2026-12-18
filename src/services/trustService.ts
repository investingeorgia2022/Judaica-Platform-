import type { EscrowDeal, MarketItem, StolenScrollAlert } from '../types';

export interface ConflictCheckResult {
  allowed: boolean;
  reason?: string;
}

/**
 * Programmatic Conflict-of-Interest Lock (Module W):
 * Strictly prevents assigning the same user/store ID as both seller/Sofer
 * and independent Escrow Magiah inspector.
 */
export function canAssignInspector(sellerId: string, inspectorId: string): ConflictCheckResult {
  const cleanSeller = sellerId.trim().toLowerCase();
  const cleanInspector = inspectorId.trim().toLowerCase();
  if (!cleanSeller || !cleanInspector) {
    return { allowed: false, reason: 'Seller ID and Inspector ID are both required.' };
  }
  if (cleanSeller === cleanInspector) {
    return {
      allowed: false,
      reason: `Conflict-of-Interest Lock: Seller/Sofer (${sellerId}) cannot act as independent Escrow Magiah (${inspectorId}).`,
    };
  }
  return { allowed: true };
}

export function checkHashAgainstStolenRegistry(
  candidateHashOrTitle: string,
  alerts: StolenScrollAlert[]
): StolenScrollAlert | null {
  const needle = candidateHashOrTitle.trim().toLowerCase();
  if (!needle) return null;
  return (
    alerts.find(
      (alert) =>
        alert.status === 'active_alert' &&
        (alert.sha256Fingerprint.toLowerCase() === needle ||
          alert.sha256Fingerprint.toLowerCase().includes(needle) ||
          (needle.length >= 12 && needle.includes(alert.sha256Fingerprint.toLowerCase().slice(0, 12))))
    ) ?? null
  );
}

export function findCatalogStolenCollisions(
  items: MarketItem[],
  alerts: StolenScrollAlert[]
): Array<{ item: MarketItem; alert: StolenScrollAlert }> {
  const collisions: Array<{ item: MarketItem; alert: StolenScrollAlert }> = [];
  for (const item of items) {
    const match = checkHashAgainstStolenRegistry(item.hash, alerts);
    if (match) collisions.push({ item, alert: match });
  }
  return collisions;
}

/**
 * Masks phone numbers, WhatsApp links, Telegram handles, and email addresses
 * in chat previews until escrow is funded / released.
 */
export function maskContactInfoInChat(rawText: string, escrowFundedOrActive: boolean): {
  displayText: string;
  maskedCount: number;
} {
  if (!escrowFundedOrActive) {
    let count = 0;
    const masked = rawText
      // Mask WhatsApp / Telegram links
      .replace(/https?:\/\/(?:wa\.me|t\.me|api\.whatsapp\.com)\S+/gi, () => {
        count += 1;
        return '[Link Masked Until Escrow]';
      })
      .replace(/\b(?:wa\.me|t\.me)\/\S+/gi, () => {
        count += 1;
        return '[Link Masked Until Escrow]';
      })
      // Mask email addresses
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, () => {
        count += 1;
        return '[Email Masked Until Escrow]';
      })
      // Mask phone numbers (+995, +972, +1, digits with separators)
      .replace(/(?:\+?\d[\d\s\-()]{6,}\d)/g, () => {
        count += 1;
        return '[Phone Masked]';
      });
    return { displayText: masked, maskedCount: count };
  }

  return { displayText: rawText, maskedCount: 0 };
}

export function isDealSafeForProtectedChatRelease(deal?: EscrowDeal): boolean {
  if (!deal) return false;
  return deal.status === 'completed';
}
