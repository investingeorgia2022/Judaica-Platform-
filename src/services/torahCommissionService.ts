import type {
  LifecycleArtifact,
  TorahCommissionContract,
  TorahCommissionTranche,
  TorahParchmentMaterial,
  TorahQuillType,
  TorahScriptStyle,
} from '../types';

export function getThirtyDayCheckSeverity(
  tranche: TorahCommissionTranche,
  now: Date = new Date()
): { daysElapsed: number; level: 'none' | 'warning' | 'action_required' } {
  if (!tranche.sheetCompletedAt || tranche.magiahSignOffName || tranche.status === 'released') {
    return { daysElapsed: 0, level: 'none' };
  }
  const completed = new Date(`${tranche.sheetCompletedAt.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(completed.getTime())) {
    return { daysElapsed: 0, level: 'none' };
  }
  const daysElapsed = Math.max(
    0,
    Math.floor((now.getTime() - completed.getTime()) / (1000 * 60 * 60 * 24))
  );
  if (daysElapsed >= 30) return { daysElapsed, level: 'action_required' };
  if (daysElapsed >= 23) return { daysElapsed, level: 'warning' };
  return { daysElapsed, level: 'none' };
}

export function buildCommissionContract(params: {
  buyerName: string;
  synagogueOrFamily: string;
  soferName: string;
  soferId: string;
  magiahName: string;
  magiahId: string;
  scriptStyle: TorahScriptStyle;
  heightCm: number;
  material: TorahParchmentMaterial;
  inkNote: string;
  quillType: TorahQuillType;
  mikvehNote: string;
  totalPriceUSD: number;
  deliveryDeadline: string;
}): TorahCommissionContract {
  const split = Math.round(params.totalPriceUSD / 6);
  const finalAmount = params.totalPriceUSD - split * 5;
  const scrollWeight = params.heightCm >= 54 ? 9.0 : params.heightCm >= 50 ? 7.6 : 6.4;
  const tikWeight = params.scriptStyle === 'Sefaradi' ? 8.5 : undefined;

  return {
    id: `SHTAR-${new Date().getUTCFullYear()}-${Math.floor(10 + Math.random() * 89)}`,
    buyerName: params.buyerName.trim() || 'Commissioning Family',
    synagogueOrFamily: params.synagogueOrFamily.trim() || 'Sanctuary Committee',
    soferName: params.soferName,
    soferId: params.soferId,
    magiahName: params.magiahName,
    magiahId: params.magiahId,
    scriptStyle: params.scriptStyle,
    heightCm: params.heightCm,
    estimatedScrollWeightKg: scrollWeight,
    estimatedTikWeightKg: tikWeight,
    material: params.material,
    inkNote: params.inkNote,
    quillType: params.quillType,
    mikvehNote: params.mikvehNote,
    totalPriceUSD: params.totalPriceUSD,
    deliveryDeadline: params.deliveryDeadline,
    shippingPolicy: 'Hand-Carry Courier Recommended',
    customsChecklistReady: true,
    followUpSyncedToLifecycle: false,
    tranches: [
      {
        id: 'trn-1',
        bookId: 'bereshit',
        label: 'Book I — Bereshit (Columns 1–60)',
        columnRange: 'Cols 1–60',
        amountUSD: split,
        completedColumns: 0,
        totalColumns: 60,
        computerCheckPassed: false,
        status: 'in_progress',
      },
      {
        id: 'trn-2',
        bookId: 'shemot',
        label: 'Book II — Shemot (Columns 61–111)',
        columnRange: 'Cols 61–111',
        amountUSD: split,
        completedColumns: 0,
        totalColumns: 51,
        computerCheckPassed: false,
        status: 'pending',
      },
      {
        id: 'trn-3',
        bookId: 'vayikra',
        label: 'Book III — Vayikra (Columns 112–147)',
        columnRange: 'Cols 112–147',
        amountUSD: split,
        completedColumns: 0,
        totalColumns: 36,
        computerCheckPassed: false,
        status: 'pending',
      },
      {
        id: 'trn-4',
        bookId: 'bamidbar',
        label: 'Book IV — Bamidbar (Columns 148–194)',
        columnRange: 'Cols 148–194',
        amountUSD: split,
        completedColumns: 0,
        totalColumns: 47,
        computerCheckPassed: false,
        status: 'pending',
      },
      {
        id: 'trn-5',
        bookId: 'devarim',
        label: 'Book V — Devarim (Columns 195–245)',
        columnRange: 'Cols 195–245',
        amountUSD: split,
        completedColumns: 0,
        totalColumns: 51,
        computerCheckPassed: false,
        status: 'pending',
      },
      {
        id: 'trn-6',
        bookId: 'final_inspection',
        label: 'Final Double Computer + Human Magiah Audit & Handover',
        columnRange: 'Full 245 Cols',
        amountUSD: finalAmount,
        completedColumns: 0,
        totalColumns: 1,
        computerCheckPassed: false,
        status: 'pending',
      },
    ],
    journalEntries: [],
    createdAt: new Date().toISOString(),
  };
}

export function createOneYearLifecycleFollowUp(
  contract: TorahCommissionContract
): LifecycleArtifact {
  const baselineDate = contract.deliveryDeadline || new Date().toISOString().slice(0, 10);
  const nextDate = new Date(`${baselineDate.slice(0, 10)}T12:00:00Z`);
  nextDate.setUTCFullYear(nextDate.getUTCFullYear() + 1);
  return {
    id: `LIFE-${Math.floor(500 + Math.random() * 490)}`,
    label: `1-Year Sefer Torah Follow-Up (${contract.synagogueOrFamily})`,
    kind: 'sefer_torah',
    locationNote: `${contract.synagogueOrFamily} — Main Aron HaKodesh`,
    placementGuide: `Commissioned under ${contract.id} (${contract.scriptStyle}, ${contract.heightCm}cm). Hand-carry delivery & 1-year ink settling inspection.`,
    linkedRegistryId: contract.id,
    ownerName: contract.buyerName,
    lastCheckedDate: baselineDate,
    nextRecommendedCheckDate: nextDate.toISOString().slice(0, 10),
    intervalMonths: 12,
    notes: `Auto-synced 1-year post-delivery re-inspection reminder from ${contract.id}.`,
    createdAt: new Date().toISOString(),
  };
}
