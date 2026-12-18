import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  BriefcaseMedical,
  CalendarClock,
  ExternalLink,
  Languages,
  MapPin,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type {
  ActiveTab,
  Currency,
  IndependentSpecialist,
  Language,
  SoferPassport,
  SpecialistRole,
} from '../types';
import { canAssignInspector } from '../services/trustService';
import { formatMoneyFromUSD } from '../utils/currency';
import { matchesTransliteratedQuery } from '../utils/searchUtils';
import { VoiceSearchButton } from './VoiceSearchButton';

interface SpecialistsViewProps {
  t: TranslationDict;
  currency: Currency;
  language: Language;
  specialists: IndependentSpecialist[];
  passports: SoferPassport[];
  onNavigateTab: (tab: ActiveTab) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

const ROLE_LABELS: Record<SpecialistRole, string> = {
  magiah: 'Independent Magiah (Proofreader)',
  torah_restorer: 'Sefer Torah Restorer',
  silversmith: '925 Silversmith & Rimonim',
  tzitzit_inspector: 'Tzitzit & Techelet Tier',
  antique_appraiser: 'Antique Judaica Appraiser',
};

export function SpecialistsView({
  t,
  currency,
  language,
  specialists,
  passports,
  onNavigateTab,
  onNotify,
}: SpecialistsViewProps) {
  const [roleFilter, setRoleFilter] = useState<SpecialistRole | 'all'>('all');
  const [query, setQuery] = useState('');
  const [sellerContextId, setSellerContextId] = useState('store-1');
  const [bookedIds, setBookedIds] = useState<string[]>([]);

  const filtered = useMemo(() => {
    return specialists.filter((s) => {
      if (roleFilter !== 'all' && s.role !== roleFilter) return false;
      return matchesTransliteratedQuery(query, [
        s.fullName,
        s.city,
        s.credentialsSummary,
        ROLE_LABELS[s.role],
        s.languages.join(' '),
      ]);
    });
  }, [specialists, roleFilter, query]);

  const handleRequestBooking = (spec: IndependentSpecialist) => {
    const coi = canAssignInspector(sellerContextId, spec.entityId);
    if (!coi.allowed) {
      onNotify(coi.reason || 'Conflict-of-interest lock triggered.', 'error');
      return;
    }
    setBookedIds((prev) => [...prev, spec.id]);
    onNotify(
      `Independent booking request logged for ${spec.fullName} (COI verified clear).`,
      'success'
    );
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-amber-400">
              <BriefcaseMedical className="h-5 w-5" />
            </span>
            <h1 className="font-display text-xl font-bold text-slate-950 sm:text-2xl">
              {t.specTitle}
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-600">{t.specSubtitle}</p>
        </div>

        {/* Search + Role Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex items-center">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.transliteratedSearchHint}
              className="w-60 rounded-xl border border-slate-200 bg-slate-50 py-2 pe-10 ps-3 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <div className="absolute end-1.5">
              <VoiceSearchButton
                language={language}
                title={t.voiceSearchTitle}
                onResultText={setQuery}
              />
            </div>
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as SpecialistRole | 'all')}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="all">{t.all}</option>
            {(Object.keys(ROLE_LABELS) as SpecialistRole[]).map((role) => (
              <option key={role} value={role}>
                {ROLE_LABELS[role]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Conflict-of-Interest Pre-Check Simulator Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs">
        <div className="flex items-center gap-2 text-indigo-950">
          <ShieldCheck className="h-4 w-4 text-indigo-700 shrink-0" />
          <span>
            <strong>Independent Audit Guard:</strong> Bookings check against Seller/Sofer ID to prevent self-inspection conflict of interest (Module W).
          </span>
        </div>
        <div className="flex items-center gap-2">
          <label className="font-semibold text-indigo-950">{t.specSellerContextLabel}</label>
          <input
            type="text"
            value={sellerContextId}
            onChange={(e) => setSellerContextId(e.target.value)}
            className="w-32 rounded-lg border border-indigo-200 bg-white px-2.5 py-1 font-mono text-xs"
            dir="ltr"
          />
        </div>
      </div>

      {/* Specialists Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((spec) => {
          const passport = spec.passportId
            ? passports.find((p) => p.id === spec.passportId)
            : undefined;
          const coi = canAssignInspector(sellerContextId, spec.entityId);
          const alreadyBooked = bookedIds.includes(spec.id);

          return (
            <article
              key={spec.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-800">
                      {ROLE_LABELS[spec.role]}
                    </span>
                    <h2 className="mt-2 font-display text-lg font-bold text-slate-950">
                      {spec.fullName}
                    </h2>
                  </div>
                  {spec.verifiedDemo && (
                    <BadgeCheck className="h-5 w-5 shrink-0 text-emerald-600" />
                  )}
                </div>

                <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    <span>{spec.city}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Languages className="h-3.5 w-3.5 text-slate-400" />
                    <span>{spec.languages.join(' · ')}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <CalendarClock className="h-3.5 w-3.5 text-slate-400" />
                    <span>{spec.turnAroundDays}</span>
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-700">
                  {spec.credentialsSummary}
                </p>

                {passport && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('trust')}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-950 hover:bg-amber-100"
                  >
                    <span>
                      {t.specLinkedPassport} <span dir="ltr">{passport.id}</span>
                    </span>
                    <ExternalLink className="h-3 w-3" />
                  </button>
                )}

                {!coi.allowed && (
                  <div className="mt-3 flex items-start gap-1.5 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-[11px] text-rose-900">
                    <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-700" />
                    <span>{coi.reason}</span>
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <div>
                  <div className="text-[11px] text-slate-500">{t.specBaseFeeLabel}</div>
                  <div className="text-sm font-bold text-slate-950 tabular-nums">
                    {formatMoneyFromUSD(spec.baseFeeUSD, currency)}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!coi.allowed || alreadyBooked}
                  onClick={() => handleRequestBooking(spec)}
                  className="rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:bg-slate-300 disabled:text-slate-600"
                >
                  {alreadyBooked ? t.specBookingRequested : t.specRequestBookingBtn}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
