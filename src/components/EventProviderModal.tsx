import { useEffect, useState } from 'react';
import { Calendar, Lock, MapPin, ShieldCheck, Star, Users, X } from 'lucide-react';
import type { Currency, TorahEventProvider } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { formatMoneyFromUSD } from '../utils/currency';

interface EventProviderModalProps {
  provider: TorahEventProvider | null;
  onClose: () => void;
  t: TranslationDict;
  currency: Currency;
  onBookEscrow: (params: {
    provider: TorahEventProvider;
    packageId: string;
    ceremonyDate: string;
    venueNote: string;
    guestCount: number;
    buyerName: string;
  }) => void;
}

export function EventProviderModal({
  provider,
  onClose,
  t,
  currency,
  onBookEscrow,
}: EventProviderModalProps) {
  const [selectedPackageId, setSelectedPackageId] = useState<string>('');
  const [ceremonyDate, setCeremonyDate] = useState<string>('');
  const [venueNote, setVenueNote] = useState<string>('');
  const [guestCount, setGuestCount] = useState<number>(120);
  const [buyerName, setBuyerName] = useState<string>('Davit M.');

  useEffect(() => {
    if (!provider) return;
    setSelectedPackageId(provider.packages[1]?.id || provider.packages[0]?.id || '');
    setCeremonyDate(provider.availableDates[0] || '2027-01-15');
    setVenueNote('');
  }, [provider]);

  useEffect(() => {
    if (!provider) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [provider, onClose]);

  if (!provider) return null;

  const selectedPkg =
    provider.packages.find((p) => p.id === selectedPackageId) ?? provider.packages[0];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!provider || !selectedPkg) return;
    onBookEscrow({
      provider,
      packageId: selectedPkg.id,
      ceremonyDate,
      venueNote,
      guestCount,
      buyerName,
    });
    onClose();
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
          <div>
            <p className="text-[11px] font-semibold text-amber-300">
              {t.eventsCategories[provider.category] || provider.category}
            </p>
            <h2 className="text-base font-semibold">{provider.businessName}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <p className="text-xs text-slate-600 leading-relaxed">{provider.description}</p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
            <span className="inline-flex items-center gap-1 font-semibold">
              <Star className="h-3.5 w-3.5 text-amber-500" />
              <span dir="ltr">
                {provider.ratingDemo.toFixed(1)} ({provider.reviewsCountDemo} demo reviews)
              </span>
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-indigo-600" />
              <span>{provider.serviceCities.join(', ')}</span>
            </span>
            {provider.escrowEligible && (
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{t.escrowProtectedLabel}</span>
              </span>
            )}
          </div>

          {/* Package Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-900">
              {t.eventsPackagesTitle}
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {provider.packages.map((pkg) => {
                const selected = pkg.id === selectedPkg?.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setSelectedPackageId(pkg.id)}
                    className={`rounded-2xl border p-3.5 text-start transition-colors ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-white'
                    }`}
                  >
                    <p className="text-xs font-bold">{pkg.tierName}</p>
                    <p className="mt-1 text-base font-bold text-slate-950 tabular-nums" dir="ltr">
                      {formatMoneyFromUSD(pkg.priceUSD, currency)}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-600">{pkg.summary}</p>
                    <p className="mt-1 text-[10px] font-semibold text-indigo-700">
                      {pkg.durationHours}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date Chips & Details */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                <span>{t.eventsSelectDateLabel}</span>
              </label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {provider.availableDates.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setCeremonyDate(d)}
                    className={`font-mono-code rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                      ceremonyDate === d
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                    dir="ltr"
                  >
                    {d}
                  </button>
                ))}
              </div>
              <input
                type="date"
                required
                value={ceremonyDate}
                onChange={(e) => setCeremonyDate(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {t.buyerNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Users className="h-3.5 w-3.5 text-slate-500" />
                  <span>{t.eventsGuestsLabel}</span>
                </label>
                <input
                  type="number"
                  min={15}
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs tabular-nums"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {t.eventsVenuePlaceholder}
            </label>
            <input
              type="text"
              value={venueNote}
              onChange={(e) => setVenueNote(e.target.value)}
              placeholder="Synagogue address, starting street & preferred hour"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 text-[11px] text-indigo-950">
            {t.eventsEscrowNote}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Lock className="h-3.5 w-3.5 text-amber-300" />
              <span>
                {t.eventsBookEscrowBtn} (
                {selectedPkg ? formatMoneyFromUSD(selectedPkg.priceUSD, currency) : ''})
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
