import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Lock,
  Plus,
  Printer,
  Scroll,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type {
  ActiveTab,
  Currency,
  EscrowDeal,
  GabbaiAssetRecord,
  LifecycleArtifact,
  SynagoguePlaque,
} from '../types';
import { getLifecycleStatus } from '../services/lifecycleService';
import { formatMoneyFromUSD } from '../utils/currency';

interface GabbaiPortalViewProps {
  t: TranslationDict;
  currency: Currency;
  gabbaiAssets: GabbaiAssetRecord[];
  plaques: SynagoguePlaque[];
  deals: EscrowDeal[];
  lifecycleArtifacts: LifecycleArtifact[];
  onAddGabbaiAsset: (asset: GabbaiAssetRecord) => void;
  onAddPlaque: (plaque: SynagoguePlaque) => void;
  onSignMultiSig: (
    dealId: string,
    role: 'gabbai' | 'treasurer',
    signerName: string
  ) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function GabbaiPortalView({
  t,
  currency,
  gabbaiAssets,
  plaques,
  deals,
  lifecycleArtifacts,
  onAddGabbaiAsset,
  onAddPlaque,
  onSignMultiSig,
  onNavigateTab,
  onNotify,
}: GabbaiPortalViewProps) {
  const [gabbaiSigner, setGabbaiSigner] = useState('Gabbai Yosef Sephiashvili');
  const [treasurerSigner, setTreasurerSigner] = useState('Treasurer Reuven Krikheli');

  // New Asset Form
  const [showAssetForm, setShowAssetForm] = useState(false);
  const [assetTitle, setAssetTitle] = useState('');
  const [assetCategory, setAssetCategory] = useState('Sefer Torah');
  const [assetLocation, setAssetLocation] = useState('Aron HaKodesh Slot #2');
  const [assetValueUSD, setAssetValueUSD] = useState('4500');
  const [assetRegId, setAssetRegId] = useState('');

  // New Plaque Form
  const [showPlaqueForm, setShowPlaqueForm] = useState(false);
  const [plaqueKind, setPlaqueKind] = useState<SynagoguePlaque['plaqueKind']>('yahrzeit');
  const [plaqueHonoree, setPlaqueHonoree] = useState('');
  const [plaqueDate, setPlaqueDate] = useState('');
  const [plaqueDonor, setPlaqueDonor] = useState('');

  const multiSigDeals = deals.filter(
    (d) =>
      d.gabbaiMultiSig?.required ||
      (d.amountUSD >= 1000 && d.status !== 'completed' && d.status !== 'refunded')
  );

  const totalInsuredUSD = gabbaiAssets.reduce((sum, a) => sum + a.insuredValueUSD, 0);

  const handleSignClick = (deal: EscrowDeal, role: 'gabbai' | 'treasurer') => {
    const candidate = (role === 'gabbai' ? gabbaiSigner : treasurerSigner).trim();
    if (!candidate) {
      onNotify('Officer signer name is required.', 'warning');
      return;
    }
    const existingOther =
      role === 'gabbai'
        ? deal.gabbaiMultiSig?.treasurerApprovedBy
        : deal.gabbaiMultiSig?.gabbaiApprovedBy;

    if (existingOther && existingOther.trim().toLowerCase() === candidate.toLowerCase()) {
      onNotify(
        'Two distinct Synagogue officers (Gabbai and Treasurer) must co-sign separately.',
        'error'
      );
      return;
    }

    onSignMultiSig(deal.id, role, candidate);
    onNotify(
      `${role === 'gabbai' ? 'Gabbai' : 'Treasurer'} co-signature logged for ${deal.id}.`,
      'success'
    );
  };

  const handleCreateAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetTitle.trim()) return;
    const record: GabbaiAssetRecord = {
      id: `GAB-${Date.now().toString().slice(-3)}`,
      synagogueName: 'Tbilisi Great Synagogue',
      title: assetTitle.trim(),
      category: assetCategory,
      inventoryLocation: assetLocation.trim() || 'Sanctuary Vault',
      linkedRegistryId: assetRegId.trim() || undefined,
      insuredValueUSD: Math.max(100, Number(assetValueUSD) || 0),
      conditionNote: 'Logged via Gabbai Portal communal register.',
    };
    onAddGabbaiAsset(record);
    setAssetTitle('');
    setAssetRegId('');
    setShowAssetForm(false);
    onNotify(`Added communal asset ${record.id}`, 'success');
  };

  const handleCreatePlaque = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plaqueHonoree.trim() || !plaqueDonor.trim()) return;
    const plaque: SynagoguePlaque = {
      id: `PLQ-${Date.now().toString().slice(-3)}`,
      plaqueKind,
      honoreeName: plaqueHonoree.trim(),
      hebrewDateOrParasha: plaqueDate.trim() || 'Upcoming Shabbat',
      donorFamily: plaqueDonor.trim(),
      status: 'pending_engraving',
    };
    onAddPlaque(plaque);
    setPlaqueHonoree('');
    setPlaqueDate('');
    setPlaqueDonor('');
    setShowPlaqueForm(false);
    onNotify(`Plaque "${plaque.honoreeName}" added to sanctuary board.`, 'success');
  };

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="no-print flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-amber-400">
              <Building2 className="h-5 w-5" />
            </span>
            <h1 className="font-display text-xl font-bold text-slate-950 sm:text-2xl">
              {t.gabTitle}
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-600">{t.gabSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
            <span className="text-slate-500">Insured Sanctuary Assets: </span>
            <strong className="text-slate-950 tabular-nums">
              {formatMoneyFromUSD(totalInsuredUSD, currency)}
            </strong>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{t.certPrintBtn}</span>
          </button>
        </div>
      </div>

      {/* Multi-Signature Synagogue Escrow Co-Approval */}
      <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-indigo-600" />
              <h2 className="font-display text-lg font-bold text-slate-950">
                {t.gabMultiSigTitle}
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-600">{t.gabMultiSigLockNotice}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('escrow')}
            className="no-print inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
          >
            <span>Open Full Escrow Vault</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Distinct Officer Identity Bar */}
        <div className="no-print mt-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              Active Synagogue Gabbai Signer
            </label>
            <input
              type="text"
              value={gabbaiSigner}
              onChange={(e) => setGabbaiSigner(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-700">
              Active Synagogue Treasurer Signer
            </label>
            <input
              type="text"
              value={treasurerSigner}
              onChange={(e) => setTreasurerSigner(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5"
            />
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {multiSigDeals.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 p-4 text-xs text-slate-500">
              No high-value communal escrow deals awaiting co-signature right now.
            </p>
          ) : (
            multiSigDeals.map((deal) => {
              const ms = deal.gabbaiMultiSig;
              const gabbaiDone = Boolean(ms?.gabbaiApprovedBy);
              const treasurerDone = Boolean(ms?.treasurerApprovedBy);
              const bothApproved = gabbaiDone && treasurerDone;

              return (
                <div
                  key={deal.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 md:flex-row md:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-950 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-400">
                        {deal.id}
                      </span>
                      <span className="text-sm font-bold text-slate-950 tabular-nums">
                        {formatMoneyFromUSD(deal.amountUSD, currency)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          bothApproved
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {bothApproved ? (
                          <>
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span>2/2 Signatures Cleared</span>
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5" />
                            <span>{Number(gabbaiDone) + Number(treasurerDone)}/2 Signed</span>
                          </>
                        )}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-slate-900">{deal.itemTitle}</p>
                    <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-slate-600">
                      <span>
                        Gabbai:{' '}
                        <strong className={gabbaiDone ? 'text-emerald-700' : 'text-slate-500'}>
                          {ms?.gabbaiApprovedBy || 'Pending'}
                        </strong>
                      </span>
                      <span>
                        Treasurer:{' '}
                        <strong className={treasurerDone ? 'text-emerald-700' : 'text-slate-500'}>
                          {ms?.treasurerApprovedBy || 'Pending'}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="no-print flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={gabbaiDone}
                      onClick={() => handleSignClick(deal, 'gabbai')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:bg-emerald-700 disabled:opacity-75"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{gabbaiDone ? 'Gabbai Signed' : t.gabSignGabbaiBtn}</span>
                    </button>
                    <button
                      type="button"
                      disabled={treasurerDone}
                      onClick={() => handleSignClick(deal, 'treasurer')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:bg-emerald-700 disabled:opacity-75"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{treasurerDone ? 'Treasurer Signed' : t.gabSignTreasurerBtn}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Aron HaKodesh Asset Inventory & Yahrzeit / Aliyah Plaque Board */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Aron HaKodesh Assets */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scroll className="h-5 w-5 text-amber-600" />
              <h2 className="font-display text-lg font-bold text-slate-950">
                Aron HaKodesh & Sanctuary Inventory
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAssetForm((s) => !s)}
              className="no-print inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Asset</span>
            </button>
          </div>

          {showAssetForm && (
            <form
              onSubmit={handleCreateAsset}
              className="no-print grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs sm:grid-cols-2"
            >
              <input
                type="text"
                placeholder="Sanctuary Asset Title"
                value={assetTitle}
                onChange={(e) => setAssetTitle(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 sm:col-span-2"
              />
              <input
                type="text"
                placeholder="Aron Slot / Safe Location"
                value={assetLocation}
                onChange={(e) => setAssetLocation(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
              />
              <input
                type="number"
                placeholder="Insured Value USD"
                value={assetValueUSD}
                onChange={(e) => setAssetValueUSD(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 tabular-nums"
              />
              <input
                type="text"
                placeholder="Category (e.g. Sefer Torah)"
                value={assetCategory}
                onChange={(e) => setAssetCategory(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
              />
              <input
                type="text"
                placeholder="Linked Registry ID (optional)"
                value={assetRegId}
                onChange={(e) => setAssetRegId(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
              />
              <button
                type="submit"
                className="rounded-lg bg-slate-950 px-3 py-1.5 font-semibold text-white sm:col-span-2"
              >
                Save Sanctuary Asset
              </button>
            </form>
          )}

          <div className="space-y-3">
            {gabbaiAssets.map((asset) => {
              const linkedLife = asset.linkedLifecycleId
                ? lifecycleArtifacts.find((l) => l.id === asset.linkedLifecycleId)
                : undefined;
              const checkStatus = linkedLife
                ? getLifecycleStatus(linkedLife.nextRecommendedCheckDate)
                : null;

              return (
                <div
                  key={asset.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-indigo-700">
                          {asset.id}
                        </span>
                        <span className="font-bold text-slate-950">{asset.title}</span>
                      </div>
                      <p className="mt-0.5 text-slate-600">
                        {asset.inventoryLocation} · {asset.category}
                      </p>
                    </div>
                    <span className="font-bold text-slate-950 tabular-nums">
                      {formatMoneyFromUSD(asset.insuredValueUSD, currency)}
                    </span>
                  </div>
                  <p className="mt-2 text-slate-600">{asset.conditionNote}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {asset.linkedRegistryId && (
                      <button
                        type="button"
                        onClick={() => onNavigateTab('registry')}
                        className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-700 ring-1 ring-slate-200 hover:bg-indigo-50"
                      >
                        Registry: {asset.linkedRegistryId}
                      </button>
                    )}
                    {checkStatus && (
                      <button
                        type="button"
                        onClick={() => onNavigateTab('lifecycle')}
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          checkStatus.status === 'up_to_date'
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        Halachic Check: {linkedLife?.nextRecommendedCheckDate}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Yahrzeit & Aliyah Dedication Plaques */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              <h2 className="font-display text-lg font-bold text-slate-950">
                Yahrzeit & Aliyah Plaques
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowPlaqueForm((s) => !s)}
              className="no-print inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Plaque</span>
            </button>
          </div>

          {showPlaqueForm && (
            <form
              onSubmit={handleCreatePlaque}
              className="no-print space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
            >
              <select
                value={plaqueKind}
                onChange={(e) => setPlaqueKind(e.target.value as SynagoguePlaque['plaqueKind'])}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
              >
                <option value="yahrzeit">Yahrzeit Memorial</option>
                <option value="aliyah">Aliyah / Honor</option>
                <option value="dedication">Building / Parochet Dedication</option>
              </select>
              <input
                type="text"
                placeholder="Honoree Name (e.g. L'ilui Nishmat...)"
                value={plaqueHonoree}
                onChange={(e) => setPlaqueHonoree(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
              />
              <input
                type="text"
                placeholder="Hebrew Date / Parasha (e.g. 18 Tevet)"
                value={plaqueDate}
                onChange={(e) => setPlaqueDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
              />
              <input
                type="text"
                placeholder="Donor Family"
                value={plaqueDonor}
                onChange={(e) => setPlaqueDonor(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-slate-950 px-3 py-1.5 font-semibold text-white"
              >
                Add to Sanctuary Board
              </button>
            </form>
          )}

          <div className="space-y-2.5">
            {plaques.map((plaque) => (
              <div
                key={plaque.id}
                className="rounded-xl border border-amber-200/80 bg-gradient-to-br from-slate-950 to-slate-900 p-3.5 text-xs text-white"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold uppercase tracking-wider text-amber-400">
                    {plaque.plaqueKind}
                  </span>
                  <span className="text-slate-300">{plaque.hebrewDateOrParasha}</span>
                </div>
                <div className="mt-1 font-display text-sm font-bold text-white">
                  {plaque.honoreeName}
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-300">
                  <span>By {plaque.donorFamily}</span>
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px]">
                    {plaque.status === 'active' ? 'Mounted' : 'Pending Engraving'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
