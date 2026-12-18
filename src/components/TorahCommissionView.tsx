import { useState } from 'react';
import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  Cpu,
  FileText,
  Luggage,
  Plus,
  Printer,
  ScrollText,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type {
  Currency,
  LifecycleArtifact,
  MediaAsset,
  TorahBookId,
  TorahCommissionContract,
  TorahParchmentMaterial,
  TorahQuillType,
  TorahScriptStyle,
} from '../types';
import {
  buildCommissionContract,
  createOneYearLifecycleFollowUp,
  getThirtyDayCheckSeverity,
} from '../services/torahCommissionService';
import { canAssignInspector } from '../services/trustService';
import { formatMoneyFromUSD } from '../utils/currency';
import { MediaUploadManager } from './MediaUploadManager';
import { ResolvedAssetImage } from './ArtworkRenderer';

interface TorahCommissionViewProps {
  t: TranslationDict;
  currency: Currency;
  contracts: TorahCommissionContract[];
  mediaAssets: MediaAsset[];
  onAddAssets: (assets: MediaAsset[]) => void;
  onUpdateAsset: (id: string, patch: Partial<MediaAsset>) => void;
  onRemoveAsset: (id: string) => void;
  onCreateContract: (contract: TorahCommissionContract) => void;
  onUpdateContract: (contract: TorahCommissionContract) => void;
  onSyncLifecycleArtifact: (artifact: LifecycleArtifact) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function TorahCommissionView({
  t,
  currency,
  contracts,
  mediaAssets,
  onAddAssets,
  onUpdateAsset,
  onRemoveAsset,
  onCreateContract,
  onUpdateContract,
  onSyncLifecycleArtifact,
  onNotify,
}: TorahCommissionViewProps) {
  const [selectedContractId, setSelectedContractId] = useState<string>(contracts[0]?.id || '');
  const [showNewForm, setShowNewForm] = useState(false);
  const [showPrintContract, setShowPrintContract] = useState(false);

  // New journal entry state
  const [colNum, setColNum] = useState<number>(126);
  const [colBook, setColBook] = useState<TorahBookId>('vayikra');
  const [colParasha, setColParasha] = useState('Shemini — Mid-Sheet Check');
  const [colNotes, setColNotes] = useState('');
  const [colAssetIds, setColAssetIds] = useState<string[]>([]);

  // New contract builder fields
  const [buyerName, setBuyerName] = useState('David & Tamar Beridze');
  const [familyOrg, setFamilyOrg] = useState('Batumi Community Sanctuary');
  const [scriptStyle, setScriptStyle] = useState<TorahScriptStyle>('Sefaradi');
  const [heightCm, setHeightCm] = useState<number>(56);
  const [material, setMaterial] = useState<TorahParchmentMaterial>('Klaf Shlil');
  const [quillType, setQuillType] = useState<TorahQuillType>('Feather / Kulmus');
  const [totalPriceUSD, setTotalPriceUSD] = useState<number>(40000);
  const [deadline, setDeadline] = useState('2028-02-01');

  const active =
    contracts.find((c) => c.id === selectedContractId) ?? contracts[0];

  if (!active) return null;

  const totalColumnsDone = active.tranches
    .filter((tr) => tr.bookId !== 'final_inspection')
    .reduce((acc, tr) => acc + tr.completedColumns, 0);

  function handlePassComputerCheck(trancheId: string) {
    const updated: TorahCommissionContract = {
      ...active,
      tranches: active.tranches.map((tr) =>
        tr.id === trancheId
          ? {
              ...tr,
              computerCheckPassed: true,
              completedColumns: tr.totalColumns,
              sheetCompletedAt: tr.sheetCompletedAt || new Date().toISOString().slice(0, 10),
              status: tr.status === 'pending' ? 'awaiting_inspection' : tr.status,
            }
          : tr
      ),
    };
    onUpdateContract(updated);
    onNotify(t.toastSaved, 'success');
  }

  function handleMagiahSignOff(trancheId: string) {
    const coi = canAssignInspector(active.soferId, active.magiahId);
    if (!coi.allowed) {
      onNotify(coi.reason || 'Conflict of Interest Block', 'error');
      return;
    }
    const target = active.tranches.find((tr) => tr.id === trancheId);
    if (!target || !target.computerCheckPassed) {
      onNotify('Computer check must pass before Human Magiah release sign-off.', 'warning');
      return;
    }
    const updated: TorahCommissionContract = {
      ...active,
      tranches: active.tranches.map((tr) =>
        tr.id === trancheId
          ? {
              ...tr,
              magiahSignOffName: active.magiahName,
              magiahSignedAt: new Date().toISOString().slice(0, 10),
              status: 'released',
            }
          : tr
      ),
    };
    onUpdateContract(updated);
    onNotify(t.toastFundsReleased, 'success');
  }

  function handleAddJournalEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!colNotes.trim() && colAssetIds.length === 0) return;
    const updated: TorahCommissionContract = {
      ...active,
      journalEntries: [
        {
          id: `jrn-${Date.now()}`,
          columnNumber: Math.min(245, Math.max(1, colNum)),
          bookId: colBook,
          parashaRef: colParasha.trim() || 'Weekly Sheet',
          mediaAssetIds: colAssetIds,
          notes: colNotes.trim() || 'Column ink & spacing verified prior to next sheet.',
          createdAt: new Date().toISOString(),
        },
        ...active.journalEntries,
      ],
    };
    onUpdateContract(updated);
    setColNum((n) => Math.min(245, n + 1));
    setColNotes('');
    setColAssetIds([]);
    onNotify(t.toastSaved, 'success');
  }

  function handleSyncFollowUp() {
    if (active.followUpSyncedToLifecycle) {
      onNotify('1-year reminder is already synced into Module U.', 'info');
      return;
    }
    const reminder = createOneYearLifecycleFollowUp(active);
    onSyncLifecycleArtifact(reminder);
    onUpdateContract({ ...active, followUpSyncedToLifecycle: true });
    onNotify(`${t.toastSaved} (${reminder.nextRecommendedCheckDate})`, 'success');
  }

  function handleCreateContractSubmit(e: React.FormEvent) {
    e.preventDefault();
    const created = buildCommissionContract({
      buyerName,
      synagogueOrFamily: familyOrg,
      soferName: 'Rabbi Mordechai Cohen (Sofer STaM)',
      soferId: 'sofer-101',
      magiahName: 'Rabbi Elazar Klein (Independent Magiah)',
      magiahId: 'magiah-201',
      scriptStyle,
      heightCm,
      material,
      inkNote: 'Traditional oak-gall black STaM ink (Dyo)',
      quillType,
      mikvehNote: 'Daily mikveh immersion prior to writing Azkarot',
      totalPriceUSD,
      deliveryDeadline: deadline,
    });
    onCreateContract(created);
    setSelectedContractId(created.id);
    setShowNewForm(false);
    onNotify(t.toastSaved, 'success');
  }

  return (
    <section className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-slate-950 p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
              <ScrollText className="h-4 w-4" />
              <span>Module V · Private Shtar Hazmana</span>
            </div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.commTitle}</h1>
            <p className="text-sm text-slate-300">{t.commSubtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowPrintContract((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Printer className="h-4 w-4" />
              <span>{t.commPrintContractBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowNewForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              <Plus className="h-4 w-4" />
              <span>New Shtar Hazmana</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mandatory Template Contract Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-950">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <p>{t.commContractDisclaimer}</p>
      </div>

      {/* Contract Selector */}
      {contracts.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {contracts.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedContractId(c.id)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                c.id === active.id
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              {c.id} · {c.synagogueOrFamily}
            </button>
          ))}
        </div>
      )}

      {/* New Contract Form */}
      {showNewForm && (
        <form
          onSubmit={handleCreateContractSubmit}
          className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm"
        >
          <h2 className="text-sm font-bold text-slate-950">Draft New Sefer Torah Commission</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder="Buyer / Donor Name"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              value={familyOrg}
              onChange={(e) => setFamilyOrg(e.target.value)}
              placeholder="Synagogue / Family Title"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <select
              value={scriptStyle}
              onChange={(e) => setScriptStyle(e.target.value as TorahScriptStyle)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            >
              <option value="Sefaradi">Sefaradi (Vellish)</option>
              <option value="Beit Yosef">Beit Yosef (Ashkenazi)</option>
              <option value="Ari">Ktav Ari (Chassidic)</option>
              <option value="Vellish">Vellish Custom</option>
            </select>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <select
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            >
              <option value={56}>56 cm (~9 kg + Tik ~8.5 kg)</option>
              <option value={50}>50 cm Lighter Travel Option (~7.6 kg)</option>
              <option value={45}>45 cm Compact Scroll (~6.4 kg)</option>
            </select>
            <select
              value={material}
              onChange={(e) => setMaterial(e.target.value as TorahParchmentMaterial)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            >
              <option value="Klaf Shlil">Klaf Shlil</option>
              <option value="Klaf Hand-Processed">Klaf Hand-Processed</option>
              <option value="Klaf Machine">Klaf Machine</option>
              <option value="Gevil">Gevil</option>
            </select>
            <select
              value={quillType}
              onChange={(e) => setQuillType(e.target.value as TorahQuillType)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            >
              <option value="Feather / Kulmus">Feather / Kulmus</option>
              <option value="Reed / Kaneh">Reed / Kaneh</option>
              <option value="Ceramic">Ceramic</option>
              <option value="Stainless Steel">Stainless Steel</option>
            </select>
            <input
              type="number"
              min={18000}
              step={500}
              value={totalPriceUSD}
              onChange={(e) => setTotalPriceUSD(Number(e.target.value))}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs tabular-nums"
              dir="ltr"
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span>Deadline:</span>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowNewForm(false)}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Create Contract (Demo)
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Printable Contract Sheet Preview */}
      {showPrintContract && (
        <div className="print-only-sheet rounded-3xl border-2 border-slate-300 bg-white p-6 space-y-4 text-xs shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <p className="font-mono-code font-bold text-rose-700">
                {t.commContractDisclaimer}
              </p>
              <h2 className="mt-1 text-lg font-bold text-slate-950">
                Shtar Hazmana — {active.id} ({active.synagogueOrFamily})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2 font-semibold text-white"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{t.certPrintBtn}</span>
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div><strong>Commissioning Party:</strong> {active.buyerName}</div>
            <div><strong>Sofer STaM:</strong> {active.soferName}</div>
            <div><strong>Independent Magiah:</strong> {active.magiahName}</div>
            <div><strong>Script:</strong> {active.scriptStyle}</div>
            <div><strong>Height & Weight:</strong> {active.heightCm} cm (~{active.estimatedScrollWeightKg} kg scroll{active.estimatedTikWeightKg ? ` + ~${active.estimatedTikWeightKg} kg Tik` : ''})</div>
            <div><strong>Material & Quill:</strong> {active.material} · {active.quillType}</div>
            <div><strong>Mikveh Practice:</strong> {active.mikvehNote}</div>
            <div><strong>Delivery Policy:</strong> {active.shippingPolicy}</div>
            <div><strong>Total Contract:</strong> {formatMoneyFromUSD(active.totalPriceUSD, currency)} (Due {active.deliveryDeadline})</div>
          </div>
        </div>
      )}

      {/* Spec Sheet Summary Card + Logistics */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-950">
              <FileText className="h-4 w-4 text-indigo-600" />
              <span>{t.commSpecTitle}</span>
            </h2>
            <span className="font-mono-code text-xs font-bold text-indigo-700" dir="ltr">
              {active.id}
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <div>
              <dt className="text-slate-500">Script / Tradition</dt>
              <dd className="font-semibold text-slate-950">{active.scriptStyle}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Height & Weight</dt>
              <dd className="font-semibold text-slate-950 tabular-nums" dir="ltr">
                {active.heightCm} cm (~{active.estimatedScrollWeightKg} kg
                {active.estimatedTikWeightKg ? ` + Tik ${active.estimatedTikWeightKg} kg` : ''})
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Material</dt>
              <dd className="font-semibold text-slate-950">{active.material}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Quill / Kulmus</dt>
              <dd className="font-semibold text-slate-950">{active.quillType}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-slate-500">Ink & Mikveh Discipline</dt>
              <dd className="font-medium text-slate-800">
                {active.inkNote} · {active.mikvehNote}
              </dd>
            </div>
          </dl>

          {/* Progress & Weight Guidance Note */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>245-Column Completion</span>
              <span className="tabular-nums" dir="ltr">
                {totalColumnsDone} / 245 ({Math.round((totalColumnsDone / 245) * 100)}%)
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all"
                style={{ width: `${Math.min(100, (totalColumnsDone / 245) * 100)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500">
              Standard Sephardic 56 cm scroll ~9 kg (+ ~8.5 kg hard Tik). Lighter 50 cm options available for elderly congregations.
            </p>
          </div>

          {/* Hand-Carry Logistics & 1-Year Sync */}
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 space-y-2.5 text-xs">
            <div className="flex items-center gap-2 font-bold text-indigo-950">
              <Luggage className="h-4 w-4 text-indigo-700" />
              <span>{t.commHandCarryBadge}</span>
            </div>
            <p className="text-indigo-900">
              Sefer Torah must travel in-cabin with an accredited courier — never checked cargo.
              Customs commercial invoice & origin packet verified.
            </p>
            <button
              type="button"
              onClick={handleSyncFollowUp}
              disabled={active.followUpSyncedToLifecycle}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-slate-800 disabled:opacity-60"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              <span>
                {active.followUpSyncedToLifecycle
                  ? '1-Year Follow-Up Synced ✓'
                  : t.commSyncLifecycleBtn}
              </span>
            </button>
          </div>
        </div>

        {/* Book-by-Book Escrow & 30-Day Inspection Tracker */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 lg:col-span-7">
          <h2 className="text-sm font-bold text-slate-950">{t.commTranchesTitle}</h2>
          <div className="space-y-3">
            {active.tranches.map((tr) => {
              const sev = getThirtyDayCheckSeverity(tr);
              return (
                <div
                  key={tr.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50 p-4 space-y-2.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-slate-950">{tr.label}</div>
                      <div className="text-slate-500">
                        {tr.columnRange} · {tr.completedColumns}/{tr.totalColumns}
                        {tr.sheetCompletedAt ? ` · Sheet finished ${tr.sheetCompletedAt}` : ''}
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="font-bold text-slate-950 tabular-nums" dir="ltr">
                        {formatMoneyFromUSD(tr.amountUSD, currency)}
                      </div>
                      <span
                        className={`font-semibold uppercase text-[10px] ${
                          tr.status === 'released'
                            ? 'text-emerald-700'
                            : tr.status === 'awaiting_inspection'
                              ? 'text-amber-700'
                              : 'text-slate-500'
                        }`}
                      >
                        {tr.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  {/* 30-Day Unchecked Rule Warning */}
                  {sev.level !== 'none' && (
                    <div
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 font-semibold ${
                        sev.level === 'action_required'
                          ? 'border-rose-300 bg-rose-50 text-rose-900'
                          : 'border-amber-300 bg-amber-50 text-amber-900'
                      }`}
                    >
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>
                        {sev.level === 'action_required'
                          ? t.commThirtyDayAction
                          : t.commThirtyDayWarning}{' '}
                        ({sev.daysElapsed} days elapsed since sheet completion)
                      </span>
                    </div>
                  )}

                  {/* Computer Check + Magiah Sign-Off Gate */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {tr.computerCheckPassed ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Computer Scan Passed</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handlePassComputerCheck(tr.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 font-semibold text-indigo-700 hover:bg-indigo-50"
                      >
                        <Cpu className="h-3.5 w-3.5" />
                        <span>{t.commComputerCheckBtn}</span>
                      </button>
                    )}

                    {tr.magiahSignOffName ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-900 border border-indigo-200">
                        <UserCheck className="h-3.5 w-3.5" />
                        <span>
                          Magiah Signed: {tr.magiahSignOffName} ({tr.magiahSignedAt})
                        </span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleMagiahSignOff(tr.id)}
                        disabled={!tr.computerCheckPassed}
                        className="inline-flex items-center gap-1 rounded-xl bg-slate-950 px-3 py-1.5 font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
                      >
                        <UserCheck className="h-3.5 w-3.5 text-amber-400" />
                        <span>{t.commMagiahSignBtn}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 245-Column Weekly Photo Journal */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-5">
        <h2 className="text-base font-bold text-slate-950">{t.commJournalTitle}</h2>

        <form
          onSubmit={handleAddJournalEntry}
          className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3"
        >
          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Column # (1–245)
              </label>
              <input
                type="number"
                min={1}
                max={245}
                value={colNum}
                onChange={(e) => setColNum(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono-code tabular-nums"
                dir="ltr"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">Book</label>
              <select
                value={colBook}
                onChange={(e) => setColBook(e.target.value as TorahBookId)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option value="bereshit">Bereshit</option>
                <option value="shemot">Shemot</option>
                <option value="vayikra">Vayikra</option>
                <option value="bamidbar">Bamidbar</option>
                <option value="devarim">Devarim</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                Parasha / Milestone Reference
              </label>
              <input
                type="text"
                value={colParasha}
                onChange={(e) => setColParasha(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          <textarea
            rows={2}
            value={colNotes}
            onChange={(e) => setColNotes(e.target.value)}
            placeholder="Sofer progress note on ruling, parchment batch, tagin..."
            className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs"
          />

          <MediaUploadManager
            t={t}
            purpose="journal_column"
            storeId={active.soferId}
            entityId={`${active.id}-col-${colNum}`}
            maxItems={3}
            assets={mediaAssets}
            assetIds={colAssetIds}
            onChangeAssetIds={setColAssetIds}
            onAddAssets={onAddAssets}
            onUpdateAsset={onUpdateAsset}
            onRemoveAsset={onRemoveAsset}
            onNotify={onNotify}
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              + Post Column Update
            </button>
          </div>
        </form>

        <div className="grid gap-4 md:grid-cols-3">
          {active.journalEntries.map((entry) => {
            const entryPhotos = mediaAssets.filter((a) => entry.mediaAssetIds.includes(a.id));
            return (
              <div
                key={entry.id}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-code font-bold text-indigo-700" dir="ltr">
                    Col #{entry.columnNumber} · {entry.bookId.toUpperCase()}
                  </span>
                  <span className="font-mono-code text-[11px] text-slate-500" dir="ltr">
                    {entry.createdAt.slice(0, 10)}
                  </span>
                </div>
                <div className="font-semibold text-slate-900">{entry.parashaRef}</div>
                {entryPhotos.length > 0 && (
                  <div className="h-32 overflow-hidden rounded-xl border border-slate-200">
                    <ResolvedAssetImage asset={entryPhotos[0]} alt={entry.parashaRef} />
                  </div>
                )}
                <p className="text-slate-600 leading-relaxed">{entry.notes}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
