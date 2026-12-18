import { useState } from 'react';
import {
  Archive,
  ArrowRightLeft,
  ExternalLink,
  History,
  Mic,
  Plus,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type {
  ActiveTab,
  HeirloomRecord,
  HeirloomTransferEvent,
  MediaAsset,
} from '../types';
import { sha256Hex } from '../utils/crypto';
import { MediaUploadManager } from './MediaUploadManager';
import { ResolvedAssetImage } from './ArtworkRenderer';

interface HeirloomVaultViewProps {
  t: TranslationDict;
  heirlooms: HeirloomRecord[];
  mediaAssets: MediaAsset[];
  onAddHeirloom: (record: HeirloomRecord) => void;
  onUpdateHeirloom: (record: HeirloomRecord) => void;
  onRecordHeirloomTransfer: (
    heirloomId: string,
    transfer: HeirloomTransferEvent,
    linkedRegistryId?: string
  ) => void;
  onAddAssets: (assets: MediaAsset[]) => void;
  onUpdateAsset: (id: string, patch: Partial<MediaAsset>) => void;
  onRemoveAsset: (id: string) => void;
  onNavigateTab: (tab: ActiveTab) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function HeirloomVaultView({
  t,
  heirlooms,
  mediaAssets,
  onAddHeirloom,
  onUpdateHeirloom,
  onRecordHeirloomTransfer,
  onAddAssets,
  onUpdateAsset,
  onRemoveAsset,
  onNavigateTab,
  onNotify,
}: HeirloomVaultViewProps) {
  const [selectedId, setSelectedId] = useState<string>(heirlooms[0]?.id || '');
  const activeHeirloom = heirlooms.find((h) => h.id === selectedId) || heirlooms[0] || null;

  // New Heirloom form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Megillah & Silver Case');
  const [newRegistryId, setNewRegistryId] = useState('');
  const [newOrigin, setNewOrigin] = useState('');
  const [newStory, setNewStory] = useState('');
  const [newAudioNote, setNewAudioNote] = useState('');
  const [newCustodian, setNewCustodian] = useState('Davit M.');

  // Next-Gen Transfer Form
  const [heirName, setHeirName] = useState('');
  const [relationship, setRelationship] = useState('Father → Son');
  const [blessingNote, setBlessingNote] = useState('');
  const [transferBusy, setTransferBusy] = useState(false);

  const handleCreateHeirloom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newCustodian.trim()) return;
    const rec: HeirloomRecord = {
      id: `HRL-${Date.now().toString().slice(-3)}`,
      title: newTitle.trim(),
      linkedRegistryId: newRegistryId.trim() || undefined,
      category: newCategory.trim() || 'Family Heritage Artifact',
      originalOriginNote: newOrigin.trim() || 'Preserved in family private vault.',
      familyStory: newStory.trim() || 'Documented for next-generation continuity.',
      mediaAssetIds: [],
      audioVideoNoteRef: newAudioNote.trim() || undefined,
      currentCustodian: newCustodian.trim(),
      transfers: [],
      createdAt: new Date().toISOString(),
    };
    onAddHeirloom(rec);
    setSelectedId(rec.id);
    setNewTitle('');
    setNewOrigin('');
    setNewStory('');
    setNewAudioNote('');
    setShowCreateForm(false);
    onNotify(`Heirloom "${rec.title}" archived in vault.`, 'success');
  };

  const handleExecuteTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeHeirloom || !heirName.trim() || transferBusy) {
      onNotify('Enter recipient heir name.', 'warning');
      return;
    }
    setTransferBusy(true);
    try {
      const dateStr = new Date().toISOString().slice(0, 10);
      const rawHash = await sha256Hex(
        `HEIRLOOM:${activeHeirloom.id}:${activeHeirloom.currentCustodian}->${heirName.trim()}:${dateStr}:${blessingNote.trim()}`
      );
      const event: HeirloomTransferEvent = {
        id: `htr-${Date.now().toString().slice(-5)}`,
        fromOwner: activeHeirloom.currentCustodian,
        toHeirName: heirName.trim(),
        relationship: relationship.trim() || 'Family Lineage',
        blessingNote: blessingNote.trim() || 'L’dor V’dor — Passed down with sanctity and blessing.',
        transferDate: dateStr,
        handoverSha256: `0x${rawHash}`,
      };
      onRecordHeirloomTransfer(
        activeHeirloom.id,
        event,
        activeHeirloom.linkedRegistryId
      );
      setHeirName('');
      setBlessingNote('');
      onNotify(
        `Ownership transferred to ${event.toHeirName} with SHA-256 provenance digest.`,
        'success'
      );
    } finally {
      setTransferBusy(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="no-print flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-amber-400">
              <Archive className="h-5 w-5" />
            </span>
            <h1 className="font-display text-xl font-bold text-slate-950 sm:text-2xl">
              {t.heirTitle}
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-600">{t.heirSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
        >
          <Plus className="h-4 w-4 text-amber-400" />
          <span>{t.heirArchiveNewBtn}</span>
        </button>
      </div>

      {/* Create Heirloom Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateHeirloom}
          className="no-print grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-xs shadow-sm sm:grid-cols-2"
        >
          <input
            type="text"
            placeholder="Heirloom Title (e.g. Great-Grandfather’s Silver Kiddush Goblet)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 sm:col-span-2"
          />
          <input
            type="text"
            placeholder="Category"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2"
          />
          <input
            type="text"
            placeholder="Linked Registry ID (optional, e.g. KV-103)"
            value={newRegistryId}
            onChange={(e) => setNewRegistryId(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2"
          />
          <input
            type="text"
            placeholder="Current Custodian"
            value={newCustodian}
            onChange={(e) => setNewCustodian(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2"
          />
          <input
            type="text"
            placeholder="Audio/Video Dedication Ref (optional)"
            value={newAudioNote}
            onChange={(e) => setNewAudioNote(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2"
          />
          <input
            type="text"
            placeholder="Historical Origin Note"
            value={newOrigin}
            onChange={(e) => setNewOrigin(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 sm:col-span-2"
          />
          <textarea
            rows={3}
            placeholder="Family Story & Lineage Memory..."
            value={newStory}
            onChange={(e) => setNewStory(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 sm:col-span-2"
          />
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 sm:col-span-2"
          >
            {t.heirSaveBtn}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar List */}
        <div className="no-print space-y-3 lg:col-span-4">
          {heirlooms.map((item) => {
            const selected = activeHeirloom?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full rounded-2xl border p-4 text-start transition-colors ${
                  selected
                    ? 'border-indigo-500 bg-indigo-50/70 shadow-sm'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-bold text-indigo-700" dir="ltr">{item.id}</span>
                  <span className="text-slate-500">{item.transfers.length} handovers</span>
                </div>
                <div className="mt-1 font-display text-sm font-bold text-slate-950">
                  {item.title}
                </div>
                <div className="mt-1 text-xs text-slate-600">
                  {t.heirCustodianLabel} <strong>{item.currentCustodian}</strong>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Heirloom Detail & Printable Handover Certificate */}
        {activeHeirloom && (
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-950 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-400" dir="ltr">
                      {activeHeirloom.id}
                    </span>
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-950">
                      {t.heirCustodianLabel} {activeHeirloom.currentCustodian}
                    </span>
                    {activeHeirloom.linkedRegistryId && (
                      <button
                        type="button"
                        onClick={() => onNavigateTab('registry')}
                        className="no-print inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-800 hover:bg-indigo-100"
                      >
                        <span>Registry #{activeHeirloom.linkedRegistryId}</span>
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <h2 className="mt-2 font-display text-xl font-bold text-slate-950">
                    {activeHeirloom.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {activeHeirloom.originalOriginNote}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>{t.heirPrintTransferBtn}</span>
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-700">
                {activeHeirloom.familyStory}
              </p>

              {activeHeirloom.audioVideoNoteRef && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-950">
                  <Mic className="h-4 w-4 text-indigo-700 shrink-0" />
                  <span>
                    <strong>Voice / Video Dedication:</strong> {activeHeirloom.audioVideoNoteRef}
                  </span>
                </div>
              )}

              {/* Saved Heirloom Photos Preview */}
              {activeHeirloom.mediaAssetIds.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {activeHeirloom.mediaAssetIds.map((id) => {
                    const asset = mediaAssets.find((a) => a.id === id);
                    return (
                      <div
                        key={id}
                        className="aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <ResolvedAssetImage
                          asset={asset}
                          alt={activeHeirloom.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Media Upload Manager */}
              <div className="no-print mt-5 border-t border-slate-100 pt-4">
                <MediaUploadManager
                  t={t}
                  purpose="heirloom_media"
                  storeId="family-vault"
                  entityId={activeHeirloom.id}
                  maxItems={6}
                  assets={mediaAssets}
                  assetIds={activeHeirloom.mediaAssetIds}
                  onChangeAssetIds={(nextIds) =>
                    onUpdateHeirloom({ ...activeHeirloom, mediaAssetIds: nextIds })
                  }
                  onAddAssets={onAddAssets}
                  onUpdateAsset={onUpdateAsset}
                  onRemoveAsset={onRemoveAsset}
                  onNotify={onNotify}
                />
              </div>
            </div>

            {/* Transfer Timeline & Next-Gen Handover Form */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Lineage Chain */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 text-indigo-600" />
                  <h3 className="font-display text-base font-bold text-slate-950">
                    Generational Handover Ledger
                  </h3>
                </div>
                <div className="mt-4 space-y-3">
                  {activeHeirloom.transfers.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No handovers logged yet. Execute a SHA-256 Next-Generation Transfer on the right.
                    </p>
                  ) : (
                    activeHeirloom.transfers.map((tr) => (
                      <div
                        key={tr.id}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs"
                      >
                        <div className="flex items-center justify-between font-bold text-slate-950">
                          <span>
                            {tr.fromOwner} → {tr.toHeirName}
                          </span>
                          <span className="tabular-nums text-[11px] text-slate-500">
                            {tr.transferDate}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] font-medium text-indigo-700">
                          {tr.relationship}
                        </div>
                        <p className="mt-1 italic text-slate-700">“{tr.blessingNote}”</p>
                        <div className="mt-2 flex items-center gap-1 font-mono text-[10px] text-emerald-800 break-all" dir="ltr">
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{tr.handoverSha256}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Execute Next-Generation Ownership Transfer */}
              <form
                onSubmit={handleExecuteTransfer}
                className="no-print space-y-3 rounded-2xl border border-slate-200 bg-white p-5 text-xs shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <ArrowRightLeft className="h-4 w-4 text-amber-600" />
                  <h3 className="font-display text-base font-bold text-slate-950">
                    {t.heirTransferBtn}
                  </h3>
                </div>
                <p className="text-[11px] text-slate-500">
                  Computes a real Web Crypto SHA-256 handover digest and logs a provenance event in the Registry (when linked).
                </p>

                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    {t.heirRecipientNameLabel}
                  </label>
                  <input
                    type="text"
                    value={heirName}
                    onChange={(e) => setHeirName(e.target.value)}
                    placeholder="e.g. Yosef ben Davit"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    {t.heirRelationshipLabel}
                  </label>
                  <input
                    type="text"
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    placeholder="Father → Son"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    {t.heirBlessingLabel}
                  </label>
                  <textarea
                    rows={3}
                    value={blessingNote}
                    onChange={(e) => setBlessingNote(e.target.value)}
                    placeholder="Write a personal family blessing..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <button
                  type="submit"
                  disabled={transferBusy}
                  className="w-full rounded-xl bg-slate-950 px-4 py-2.5 font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                >
                  {transferBusy ? 'Hashing & Recording...' : t.heirTransferBtn}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
