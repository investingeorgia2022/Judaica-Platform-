import { useEffect, useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  DoorOpen,
  Plus,
  Printer,
  QrCode,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type {
  Currency,
  GemachLoan,
  LifecycleArtifact,
  LifecycleArtifactKind,
} from '../types';
import {
  createGemachLoanRequest,
  createLifecycleArtifact,
  getLifecycleStatus,
  markArtifactCheckedToday,
} from '../services/lifecycleService';
import { formatMoneyFromUSD } from '../utils/currency';

interface KedushaLifecycleViewProps {
  t: TranslationDict;
  currency: Currency;
  artifacts: LifecycleArtifact[];
  gemachLoans: GemachLoan[];
  onAddArtifact: (artifact: LifecycleArtifact) => void;
  onUpdateArtifact: (artifact: LifecycleArtifact) => void;
  onAddGemachLoan: (loan: GemachLoan) => void;
  onReturnGemachLoan: (loanId: string) => void;
  onVerifyInRegistry: (registryId: string) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function KedushaLifecycleView({
  t,
  currency,
  artifacts,
  gemachLoans,
  onAddArtifact,
  onUpdateArtifact,
  onAddGemachLoan,
  onReturnGemachLoan,
  onVerifyInRegistry,
  onNotify,
}: KedushaLifecycleViewProps) {
  const [kindFilter, setKindFilter] = useState<'all' | LifecycleArtifactKind>('all');
  const [qrTarget, setQrTarget] = useState<LifecycleArtifact | null>(null);
  const [showAddArtifact, setShowAddArtifact] = useState(false);
  const [showGemachForm, setShowGemachForm] = useState(false);

  useEffect(() => {
    if (!qrTarget && !showAddArtifact && !showGemachForm) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQrTarget(null);
        setShowAddArtifact(false);
        setShowGemachForm(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [qrTarget, showAddArtifact, showGemachForm]);

  const [newLabel, setNewLabel] = useState('');
  const [newKind, setNewKind] = useState<LifecycleArtifactKind>('mezuzah');
  const [newLocation, setNewLocation] = useState('');
  const [newPlacementGuide, setNewPlacementGuide] = useState(
    'Right doorpost entering room, top third tilted inward.'
  );
  const [newRegistryId, setNewRegistryId] = useState('KV-101');
  const [newLastChecked, setNewLastChecked] = useState('2026-01-15');

  const [loanType, setLoanType] = useState<'mezuzah' | 'tefillin'>('mezuzah');
  const [loanBorrower, setLoanBorrower] = useState('Davit M.');
  const [loanCity, setLoanCity] = useState('Tbilisi');
  const [loanReturnDate, setLoanReturnDate] = useState('2027-01-20');

  const filteredArtifacts = artifacts.filter(
    (a) => kindFilter === 'all' || a.kind === kindFilter
  );

  function handleCreateArtifact(e: React.FormEvent) {
    e.preventDefault();
    if (!newLabel.trim() || !newLocation.trim()) return;
    const created = createLifecycleArtifact({
      label: newLabel,
      kind: newKind,
      locationNote: newLocation,
      placementGuide: newPlacementGuide,
      linkedRegistryId: newRegistryId,
      ownerName: 'Davit M.',
      lastCheckedDate: newLastChecked,
    });
    onAddArtifact(created);
    setNewLabel('');
    setNewLocation('');
    setShowAddArtifact(false);
    onNotify(t.toastSaved, 'success');
  }

  function handleRequestGemach(e: React.FormEvent) {
    e.preventDefault();
    const loan = createGemachLoanRequest({
      loanerType: loanType,
      borrowerName: loanBorrower,
      city: loanCity,
      expectedReturnDate: loanReturnDate,
    });
    onAddGemachLoan(loan);
    setShowGemachForm(false);
    onNotify(t.toastSaved, 'success');
  }

  function renderQrPatternCells(seed: string) {
    // Deterministic 11x11 visual tag grid for QR/NFC card preview
    const cells: boolean[] = [];
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
    }
    for (let r = 0; r < 11; r++) {
      for (let c = 0; c < 11; c++) {
        const corner =
          (r < 3 && c < 3) || (r < 3 && c > 7) || (r > 7 && c < 3);
        const bit = ((hash >>> ((r * 11 + c) % 24)) ^ (r * 3 + c)) & 1;
        cells.push(corner || bit === 1);
      }
    }
    return cells;
  }

  return (
    <section className="space-y-6">
      {/* Banner */}
      <div className="rounded-3xl bg-slate-950 p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
              <DoorOpen className="h-4 w-4" />
              <span>Module U · Post-Purchase Retention</span>
            </div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{t.lifeTitle}</h1>
            <p className="text-sm text-slate-300">{t.lifeSubtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowAddArtifact((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              <Plus className="h-4 w-4" />
              <span>{t.lifeAddArtifactBtn}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Halachic Reference Citation */}
      <div className="flex items-start gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs leading-relaxed text-indigo-950">
        <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700" />
        <p>{t.lifeHalachicCitation}</p>
      </div>

      {/* Add Doorway / Artifact Form */}
      {showAddArtifact && (
        <form
          onSubmit={handleCreateArtifact}
          className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm"
        >
          <h2 className="text-sm font-bold text-slate-950">{t.lifeAddArtifactBtn}</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="e.g. Home Office Mezuzah"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <select
              value={newKind}
              onChange={(e) => setNewKind(e.target.value as LifecycleArtifactKind)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            >
              <option value="mezuzah">Mezuzah</option>
              <option value="tefillin">Tefillin</option>
              <option value="megillah">Megillah</option>
              <option value="sefer_torah">Sefer Torah</option>
            </select>
            <input
              type="text"
              required
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              placeholder="Doorway / Sanctuary room note"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={newRegistryId}
              onChange={(e) => setNewRegistryId(e.target.value)}
              placeholder="Registry ID (e.g. KV-101)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono-code"
              dir="ltr"
            />
            <input
              type="date"
              value={newLastChecked}
              onChange={(e) => setNewLastChecked(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={newPlacementGuide}
              onChange={(e) => setNewPlacementGuide(e.target.value)}
              placeholder="Placement / tilt guide"
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddArtifact(false)}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {t.save}
            </button>
          </div>
        </form>
      )}

      {/* Artifact Kind Filter */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['all', t.all],
            ['mezuzah', t.catMezuzah],
            ['tefillin', t.catTefillin],
            ['megillah', t.catMegillah],
            ['sefer_torah', t.catSeferTorah],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setKindFilter(id)}
            className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              kindFilter === id
                ? 'border-slate-950 bg-slate-950 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Door & Artifact Map Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredArtifacts.map((art) => {
          const check = getLifecycleStatus(art.nextRecommendedCheckDate);
          const statusStyle =
            check.status === 'overdue'
              ? 'border-rose-300 bg-rose-50 text-rose-800'
              : check.status === 'due_soon'
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800';
          const statusText =
            check.status === 'overdue'
              ? t.lifeStatusOverdue
              : check.status === 'due_soon'
                ? t.lifeStatusDueSoon
                : t.lifeStatusUpToDate;

          return (
            <article
              key={art.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono-code text-[11px] font-semibold text-indigo-700" dir="ltr">
                    {art.id} · {art.kind.toUpperCase()}
                  </span>
                  <h3 className="text-base font-semibold text-slate-950">{art.label}</h3>
                  <p className="text-xs text-slate-600">{art.locationNote}</p>
                </div>
                <span className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold shrink-0 ${statusStyle}`}>
                  {statusText}
                </span>
              </div>

              <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                {art.placementGuide}
              </p>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5">
                  <span className="text-slate-500">Last Checked</span>
                  <div className="font-mono-code mt-0.5 font-semibold text-slate-900 tabular-nums" dir="ltr">
                    {art.lastCheckedDate}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5">
                  <span className="text-slate-500">Next Check Due</span>
                  <div className="font-mono-code mt-0.5 font-semibold text-slate-900 tabular-nums" dir="ltr">
                    {art.nextRecommendedCheckDate}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateArtifact(markArtifactCheckedToday(art));
                    onNotify(t.toastSaved, 'success');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{t.lifeMarkCheckedBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQrTarget(art)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <QrCode className="h-3.5 w-3.5 text-indigo-600" />
                  <span>{t.lifeQrCardBtn}</span>
                </button>
                {art.linkedRegistryId && (
                  <button
                    type="button"
                    onClick={() => onVerifyInRegistry(art.linkedRegistryId!)}
                    className="ms-auto inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span dir="ltr">{art.linkedRegistryId}</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Gemach Temporary Replacement Loans */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-950">
              <RefreshCw className="h-4 w-4 text-indigo-600" />
              <span>{t.lifeGemachTitle}</span>
            </h2>
            <p className="text-xs text-slate-500">
              Borrow a temporary kosher Mezuzah or Tefillin set while yours is away with a Sofer/Magiah.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowGemachForm((v) => !v)}
            className="rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            {t.lifeGemachRequestBtn}
          </button>
        </div>

        {showGemachForm && (
          <form
            onSubmit={handleRequestGemach}
            className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-5"
          >
            <select
              value={loanType}
              onChange={(e) => setLoanType(e.target.value as 'mezuzah' | 'tefillin')}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            >
              <option value="mezuzah">Loaner Mezuzah ($45 dep)</option>
              <option value="tefillin">Loaner Tefillin ($150 dep)</option>
            </select>
            <input
              type="text"
              required
              value={loanBorrower}
              onChange={(e) => setLoanBorrower(e.target.value)}
              placeholder="Borrower Name"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              value={loanCity}
              onChange={(e) => setLoanCity(e.target.value)}
              placeholder="City"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <input
              type="date"
              required
              value={loanReturnDate}
              onChange={(e) => setLoanReturnDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Confirm Loan (Demo)
            </button>
          </form>
        )}

        <div className="space-y-2.5">
          {gemachLoans.map((loan) => (
            <div
              key={loan.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 text-xs"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono-code font-bold text-slate-900" dir="ltr">
                    {loan.id}
                  </span>
                  <span className="font-semibold text-indigo-700 uppercase">
                    {loan.loanerType}
                  </span>
                  <span className="text-slate-600">
                    {loan.borrowerName} · {loan.city}
                  </span>
                </div>
                <p className="text-slate-500">
                  {loan.notes} · Refundable Demo Deposit:{' '}
                  <strong className="tabular-nums" dir="ltr">
                    {formatMoneyFromUSD(loan.depositUSD, currency)}
                  </strong>
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono-code text-slate-600 tabular-nums" dir="ltr">
                  <CalendarClock className="me-1 inline h-3.5 w-3.5" />
                  Due {loan.expectedReturnDate}
                </span>
                {loan.status === 'returned' ? (
                  <span className="rounded-lg bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-800">
                    Returned {loan.returnedDate}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onReturnGemachLoan(loan.id);
                      onNotify(t.toastSaved, 'success');
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    {t.lifeGemachReturnBtn}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Printable QR / NFC Deep-Link Card Modal */}
      {qrTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setQrTarget(null)}
        >
          <div
            className="print-only-sheet w-full max-w-md rounded-3xl border border-amber-400/40 bg-slate-950 p-6 text-white shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="no-print flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-300">{t.lifeQrCardBtn}</span>
              <button
                type="button"
                onClick={() => setQrTarget(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white p-5 text-slate-950 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                    KedushaVault Tag · {qrTarget.id}
                  </p>
                  <h3 className="mt-1 text-base font-bold text-slate-950">{qrTarget.label}</h3>
                  <p className="text-xs text-slate-600">{qrTarget.locationNote}</p>
                </div>

                <svg viewBox="0 0 110 110" className="h-24 w-24 shrink-0 rounded-lg border border-slate-200 p-1">
                  {renderQrPatternCells(`${qrTarget.id}:${qrTarget.linkedRegistryId || ''}`).map(
                    (filled, idx) => {
                      const row = Math.floor(idx / 11);
                      const col = idx % 11;
                      return (
                        <rect
                          key={`qr-${qrTarget.id}-${row}-${col}`}
                          x={col * 10}
                          y={row * 10}
                          width="9"
                          height="9"
                          rx="1.5"
                          fill={filled ? '#0f172a' : 'transparent'}
                        />
                      );
                    }
                  )}
                </svg>
              </div>

              <div className="rounded-xl bg-slate-100 p-2.5 font-mono-code text-[11px] break-all text-slate-800" dir="ltr">
                https://kedushavault.app/registry/{qrTarget.linkedRegistryId || qrTarget.id}
              </div>
              <p className="text-[10px] text-slate-500">
                Illustrative QR Matrix · NFC/QR Deep-Link Sticker Ready · Next Check:{' '}
                {qrTarget.nextRecommendedCheckDate}
              </p>
            </div>

            <div className="no-print flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>{t.certPrintBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
