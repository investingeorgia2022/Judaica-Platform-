import type {
  AppNotification,
  EscrowDeal,
  LifecycleArtifact,
  ObservanceRegion,
  TorahCommissionContract,
} from '../types';
import { getUpcomingHolidays } from './holidayService';
import { getLifecycleStatus } from './lifecycleService';
import { getThirtyDayCheckSeverity } from './torahCommissionService';

export function computeLiveNotifications(params: {
  deals: EscrowDeal[];
  lifecycleArtifacts: LifecycleArtifact[];
  torahCommissions: TorahCommissionContract[];
  observanceRegion: ObservanceRegion;
  maaserRemainingOwedUSD: number;
}): AppNotification[] {
  const alerts: AppNotification[] = [];
  const nowIso = new Date().toISOString();

  // 1. Escrow actions & custom proof approvals
  for (const deal of params.deals) {
    if (deal.status === 'disputed') {
      alerts.push({
        id: `ntf-disp-${deal.id}`,
        severity: 'urgent',
        sourceModule: 'Module B/I',
        title: `Escrow Dispute Active: ${deal.id}`,
        detail: `${deal.itemTitle} — awaiting mediation / resolution.`,
        targetTab: 'escrow',
        timestamp: deal.updatedAt,
      });
    } else if (deal.customProofStatus === 'pending_proof') {
      alerts.push({
        id: `ntf-proof-${deal.id}`,
        severity: 'warning',
        sourceModule: 'Module L/B',
        title: `Custom Proof Approval Pending: ${deal.id}`,
        detail: `${deal.itemTitle} is awaiting embroidery/engraving proof sign-off.`,
        targetTab: 'escrow',
        timestamp: deal.updatedAt,
      });
    } else if (deal.status === 'inspection') {
      const needsTreasurer =
        deal.gabbaiMultiSig?.required &&
        (!deal.gabbaiMultiSig.gabbaiApprovedBy || !deal.gabbaiMultiSig.treasurerApprovedBy);
      alerts.push({
        id: `ntf-insp-${deal.id}`,
        severity: needsTreasurer ? 'warning' : 'info',
        sourceModule: needsTreasurer ? 'Module Z' : 'Module B',
        title: needsTreasurer
          ? `Multi-Sig Officer Sign-Off Needed: ${deal.id}`
          : `Buyer Inspection Window Open: ${deal.id}`,
        detail: deal.itemTitle,
        targetTab: needsTreasurer ? 'gabbai' : 'escrow',
        timestamp: deal.updatedAt,
      });
    }
  }

  // 2. Module U Halachic Inspection due/overdue checks
  for (const art of params.lifecycleArtifacts) {
    const check = getLifecycleStatus(art.nextRecommendedCheckDate);
    if (check.status === 'overdue' || check.status === 'due_soon') {
      alerts.push({
        id: `ntf-life-${art.id}`,
        severity: check.status === 'overdue' ? 'urgent' : 'warning',
        sourceModule: 'Module U',
        title:
          check.status === 'overdue'
            ? `Halachic Check Overdue: ${art.label}`
            : `Inspection Due Soon: ${art.label}`,
        detail: `Recommended date: ${art.nextRecommendedCheckDate} (${art.locationNote})`,
        targetTab: 'lifecycle',
        timestamp: nowIso,
      });
    }
  }

  // 3. Module V 30-day unchecked-scroll warning
  for (const contract of params.torahCommissions) {
    for (const tranche of contract.tranches) {
      const sev = getThirtyDayCheckSeverity(tranche);
      if (sev.level !== 'none') {
        alerts.push({
          id: `ntf-comm-${contract.id}-${tranche.id}`,
          severity: sev.level === 'action_required' ? 'urgent' : 'warning',
          sourceModule: 'Module V',
          title: `30-Day Unchecked Rule (${sev.daysElapsed}d): ${contract.id}`,
          detail: `${tranche.label} awaiting independent Human Magiah sign-off.`,
          targetTab: 'commission',
          timestamp: nowIso,
        });
      }
    }
  }

  // 4. Module M upcoming holiday order-by reminder
  const nextHolidays = getUpcomingHolidays(new Date(), params.observanceRegion);
  if (nextHolidays[0] && nextHolidays[0].daysUntil <= 45 && nextHolidays[0].daysUntil >= 0) {
    const next = nextHolidays[0];
    const orderByDate = new Date(
      Math.max(Date.now(), new Date(next.effectiveStartISO).getTime() - 7 * 86400_000)
    )
      .toISOString()
      .slice(0, 10);
    alerts.push({
      id: `ntf-hol-${next.holiday.id}`,
      severity: 'info',
      sourceModule: 'Module M',
      title: `Upcoming Holiday Deadline (${next.daysUntil}d): ${next.holiday.hebrewDateLabel}`,
      detail: `Order matching STaM & Judaica by ${orderByDate} (${params.observanceRegion}).`,
      targetTab: 'calendar',
      timestamp: nowIso,
    });
  }

  // 5. Module Q Maaser balance alert
  if (params.maaserRemainingOwedUSD >= 10) {
    alerts.push({
      id: 'ntf-maaser-bal',
      severity: 'success',
      sourceModule: 'Module Q',
      title: `Maaser Kesafim Allocation Available ($${params.maaserRemainingOwedUSD.toFixed(0)} USD)`,
      detail: 'Allocate pending 10% obligation to verified Kollel, Sefer Torah, or Tzedakah appeals.',
      targetTab: 'maaser',
      timestamp: nowIso,
    });
  }

  const order = { urgent: 0, warning: 1, info: 2, success: 3 };
  return alerts.sort((a, b) => order[a.severity] - order[b.severity]);
}
