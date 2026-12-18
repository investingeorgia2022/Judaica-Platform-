import type {
  GemachLoan,
  LifecycleArtifact,
  LifecycleArtifactKind,
  LifecycleCheckStatus,
} from '../types';

export function computeNextRecommendedCheckDate(
  lastCheckedISO: string,
  intervalMonths: number
): string {
  const base = new Date(`${lastCheckedISO.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(base.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  base.setUTCMonth(base.getUTCMonth() + intervalMonths);
  return base.toISOString().slice(0, 10);
}

export function getLifecycleStatus(
  nextRecommendedCheckDate: string,
  referenceDate: Date = new Date()
): { status: LifecycleCheckStatus; daysRemaining: number } {
  const target = new Date(`${nextRecommendedCheckDate.slice(0, 10)}T12:00:00Z`);
  const diffDays = Math.ceil((target.getTime() - referenceDate.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return { status: 'overdue', daysRemaining: diffDays };
  }
  if (diffDays <= 60) {
    return { status: 'due_soon', daysRemaining: diffDays };
  }
  return { status: 'up_to_date', daysRemaining: diffDays };
}

export function getDefaultIntervalMonths(kind: LifecycleArtifactKind): number {
  switch (kind) {
    case 'mezuzah':
      return 42; // Twice every 7 years (3.5 yrs)
    case 'tefillin':
      return 36; // Twice in 7 yrs infrequent / periodic Elul check
    case 'megillah':
      return 24;
    case 'sefer_torah':
      return 12;
  }
}

export function markArtifactCheckedToday(artifact: LifecycleArtifact): LifecycleArtifact {
  const today = new Date().toISOString().slice(0, 10);
  return {
    ...artifact,
    lastCheckedDate: today,
    nextRecommendedCheckDate: computeNextRecommendedCheckDate(today, artifact.intervalMonths),
  };
}

export function createLifecycleArtifact(params: {
  label: string;
  kind: LifecycleArtifactKind;
  locationNote: string;
  placementGuide: string;
  linkedRegistryId?: string;
  ownerName: string;
  lastCheckedDate: string;
  notes?: string;
}): LifecycleArtifact {
  const intervalMonths = getDefaultIntervalMonths(params.kind);
  return {
    id: `LIFE-${Math.floor(200 + Math.random() * 799)}`,
    label: params.label.trim(),
    kind: params.kind,
    locationNote: params.locationNote.trim(),
    placementGuide:
      params.placementGuide.trim() ||
      'Install per Halachic placement guidelines; keep parchment dry and out of direct heat.',
    linkedRegistryId: params.linkedRegistryId?.trim() || undefined,
    ownerName: params.ownerName.trim() || 'Davit M.',
    lastCheckedDate: params.lastCheckedDate,
    nextRecommendedCheckDate: computeNextRecommendedCheckDate(
      params.lastCheckedDate,
      intervalMonths
    ),
    intervalMonths,
    notes: params.notes?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };
}

export function createGemachLoanRequest(params: {
  loanerType: 'mezuzah' | 'tefillin';
  borrowerName: string;
  city: string;
  expectedReturnDate: string;
  notes?: string;
}): GemachLoan {
  const startDate = new Date().toISOString().slice(0, 10);
  return {
    id: `GEM-${Math.floor(310 + Math.random() * 680)}`,
    loanerType: params.loanerType,
    borrowerName: params.borrowerName.trim() || 'Community Member',
    city: params.city.trim() || 'Tbilisi',
    depositUSD: params.loanerType === 'mezuzah' ? 45 : 150,
    startDate,
    expectedReturnDate: params.expectedReturnDate,
    status: 'active_loan',
    notes: params.notes?.trim() || 'Temporary kosher replacement loaner during STaM inspection.',
  };
}
