import { useEffect, useState } from 'react';
import { AlertTriangle, Plus, ShieldCheck, X } from 'lucide-react';
import type { CharityAppeal, CharityAppealCategory, MediaAsset } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { createNewCharityAppeal } from '../services/charityAppealService';
import { MediaUploadManager } from './MediaUploadManager';

interface SubmitAppealModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDict;
  mediaAssets: MediaAsset[];
  onAddMediaAssets: (assets: MediaAsset[]) => void;
  onUpdateMediaAsset: (id: string, patch: Partial<MediaAsset>) => void;
  onRemoveMediaAsset: (id: string) => void;
  onCreateAppeal: (appeal: CharityAppeal) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function SubmitAppealModal({
  open,
  onClose,
  t,
  mediaAssets,
  onAddMediaAssets,
  onUpdateMediaAsset,
  onRemoveMediaAsset,
  onCreateAppeal,
  onNotify,
}: SubmitAppealModalProps) {
  const [category, setCategory] = useState<CharityAppealCategory>('families_in_need');
  const [title, setTitle] = useState('');
  const [maskedDisplayTitle, setMaskedDisplayTitle] = useState('');
  const [privacyMasked, setPrivacyMasked] = useState(true);
  const [urgency, setUrgency] = useState<'standard' | 'urgent'>('standard');
  const [goalUSD, setGoalUSD] = useState<number>(2500);
  const [location, setLocation] = useState('Jerusalem');
  const [organizerName, setOrganizerName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [rabbiReference, setRabbiReference] = useState('');
  const [summary, setSummary] = useState('');
  const [coverAssetIds, setCoverAssetIds] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !organizerName.trim()) return;
    const created = createNewCharityAppeal({
      category,
      title,
      maskedDisplayTitle,
      summary: summary.trim() || title.trim(),
      location,
      organizerName,
      contactInfo: contactInfo.trim() || 'Via Community Coordinator',
      rabbiReference,
      privacyMasked,
      urgency,
      goalUSD,
      coverAssetId: coverAssetIds[0],
    });
    onCreateAppeal(created);
    setTitle('');
    setMaskedDisplayTitle('');
    setSummary('');
    setCoverAssetIds([]);
    onClose();
    onNotify(t.toastSaved, 'success');
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-950 px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-amber-400" />
            <h2 className="text-base font-semibold">{t.appealsSubmitBtn}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
            <span>{t.appealsPrivacyWarning}</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CharityAppealCategory)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                {(
                  [
                    'hachnasat_kallah',
                    'refuah_shlema',
                    'families_in_need',
                    'widows_orphans',
                    'shabbat_food',
                    'torah_education',
                    'emergency_relief',
                    'general',
                  ] as const
                ).map((cat) => (
                  <option key={cat} value={cat}>
                    {t.appealCategories[cat] || cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Urgency</label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as 'standard' | 'urgent')}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                <option value="standard">Standard</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Appeal Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Shabbat & Holiday Food Aid for 10 Families"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/50 px-3.5 py-2.5 text-xs font-semibold text-indigo-950">
            <input
              type="checkbox"
              checked={privacyMasked}
              onChange={(e) => setPrivacyMasked(e.target.checked)}
            />
            <span>{t.appealsPrivacyBadge}</span>
          </label>

          {privacyMasked && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Public Masked Headline (hides legal names)
              </label>
              <input
                type="text"
                value={maskedDisplayTitle}
                onChange={(e) => setMaskedDisplayTitle(e.target.value)}
                placeholder="e.g. Verified Family — Ashdod (Privacy Protected)"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Goal (USD) *</label>
              <input
                type="number"
                min={100}
                required
                value={goalUSD}
                onChange={(e) => setGoalUSD(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">City / Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Organizer *</label>
              <input
                type="text"
                required
                value={organizerName}
                onChange={(e) => setOrganizerName(e.target.value)}
                placeholder="Synagogue / Gabbai"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Contact Info</label>
              <input
                type="text"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="+972 / +995 / Telegram"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Rabbi / Gabbai Reference (optional)
              </label>
              <input
                type="text"
                value={rabbiReference}
                onChange={(e) => setRabbiReference(e.target.value)}
                placeholder="Rabbi / Community Gabbai Name"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Description</label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Explain the charitable purpose respectfully without exposing sensitive IDs..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Optional Cover Photo (No sensitive medical/ID docs)
            </label>
            <MediaUploadManager
              t={t}
              purpose="appeal_cover"
              storeId="community"
              entityId="appeal-draft"
              maxItems={1}
              assets={mediaAssets}
              assetIds={coverAssetIds}
              onChangeAssetIds={setCoverAssetIds}
              onAddAssets={onAddMediaAssets}
              onUpdateAsset={onUpdateMediaAsset}
              onRemoveAsset={onRemoveMediaAsset}
              onNotify={onNotify}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t.appealsSubmitBtn}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
