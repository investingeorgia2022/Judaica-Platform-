import { useEffect, useState } from 'react';
import { Archive, ArrowDown, ArrowUp, Lock, Plus, RotateCcw, Sliders, X } from 'lucide-react';
import type {
  BusinessRole,
  CustomFieldType,
  CustomRoleSchema,
  Language,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { LOCKED_CORE_SYSTEM_FIELDS } from '../data/seedData';
import {
  addCustomField,
  addCustomProductType,
  archiveOrRestoreCustomField,
  archiveOrToggleProductType,
  moveCustomField,
  resolveTrilingualLabel,
} from '../services/schemaBuilderService';

interface SchemaBuilderModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationDict;
  language: Language;
  initialRole?: BusinessRole;
  schemasByRole: Record<BusinessRole, CustomRoleSchema>;
  onUpdateRoleSchema: (role: BusinessRole, updated: CustomRoleSchema) => void;
  onNotify: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function SchemaBuilderModal({
  open,
  onClose,
  t,
  language,
  initialRole = 'store',
  schemasByRole,
  onUpdateRoleSchema,
  onNotify,
}: SchemaBuilderModalProps) {
  const [role, setRole] = useState<BusinessRole>(initialRole);
  const [section, setSection] = useState<'fields' | 'types' | 'locked'>('fields');

  // New Product Type Form
  const [typeKa, setTypeKa] = useState('');
  const [typeEn, setTypeEn] = useState('');
  const [typeHe, setTypeHe] = useState('');

  // New Custom Field Form
  const [fieldType, setFieldType] = useState<CustomFieldType>('text');
  const [fieldKa, setFieldKa] = useState('');
  const [fieldEn, setFieldEn] = useState('');
  const [fieldHe, setFieldHe] = useState('');
  const [fieldPlaceholder, setFieldPlaceholder] = useState('');
  const [fieldOptionsCsv, setFieldOptionsCsv] = useState('Jerusalem, Tbilisi, Ashdod');
  const [fieldVisibility, setFieldVisibility] = useState<'private' | 'public'>('public');
  const [fieldRequired, setFieldRequired] = useState(false);
  const [showCol, setShowCol] = useState(true);
  const [showFilter, setShowFilter] = useState(false);

  useEffect(() => {
    setRole(initialRole);
  }, [initialRole]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const currentSchema = schemasByRole[role];

  function handleAddType(e: React.FormEvent) {
    e.preventDefault();
    if (!typeKa.trim()) return;
    const next = addCustomProductType(currentSchema, {
      ka: typeKa,
      en: typeEn,
      he: typeHe,
    });
    onUpdateRoleSchema(role, next);
    setTypeKa('');
    setTypeEn('');
    setTypeHe('');
    onNotify(t.toastSaved, 'success');
  }

  function handleAddField(e: React.FormEvent) {
    e.preventDefault();
    if (!fieldKa.trim()) return;
    const next = addCustomField(currentSchema, {
      type: fieldType,
      labels: { ka: fieldKa, en: fieldEn, he: fieldHe },
      placeholder: fieldPlaceholder,
      options:
        fieldType === 'select'
          ? fieldOptionsCsv.split(',').map((s) => s.trim()).filter(Boolean)
          : undefined,
      required: fieldRequired,
      visibility: fieldVisibility,
      showAsTableColumn: showCol,
      showAsFilter: showFilter,
    });
    onUpdateRoleSchema(role, next);
    setFieldKa('');
    setFieldEn('');
    setFieldHe('');
    setFieldPlaceholder('');
    onNotify(t.toastSaved, 'success');
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-950 px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <Sliders className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="text-base font-semibold">{t.schemaBuilderTitle}</h2>
              <p className="text-[11px] text-slate-300">{t.schemaTypeFallbackHint}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-5">
          {/* Role Switcher & Builder Sub-Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              {(['sofer', 'store', 'reseller'] as BusinessRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                    role === r ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {r === 'sofer' ? t.erpRoleSofer : r === 'store' ? t.erpRoleStore : t.erpRoleReseller}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              {(
                [
                  ['fields', t.schemaFieldsTab],
                  ['types', t.schemaTypesTab],
                  ['locked', t.schemaLockedTab],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSection(id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    section === id ? 'bg-indigo-600 text-white' : 'text-slate-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* 1. CUSTOM FIELDS */}
          {section === 'fields' && (
            <div className="space-y-5">
              <form
                onSubmit={handleAddField}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3"
              >
                <p className="text-xs font-semibold text-slate-900">{t.schemaAddFieldBtn}</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700">Field Type</label>
                    <select
                      value={fieldType}
                      onChange={(e) => setFieldType(e.target.value as CustomFieldType)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                    >
                      <option value="text">Text</option>
                      <option value="textarea">Textarea</option>
                      <option value="number">Number</option>
                      <option value="currency">Currency (USD/ILS/GEL)</option>
                      <option value="select">Select Dropdown</option>
                      <option value="date">Date</option>
                      <option value="checkbox">Checkbox</option>
                      <option value="file">File / Photo (Media Vault)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700">KA Label *</label>
                    <input
                      type="text"
                      required
                      value={fieldKa}
                      onChange={(e) => setFieldKa(e.target.value)}
                      placeholder="მაგ: კლაფის სერია"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700">EN Label</label>
                    <input
                      type="text"
                      value={fieldEn}
                      onChange={(e) => setFieldEn(e.target.value)}
                      placeholder="Optional (fallback KA)"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700">HE Label</label>
                    <input
                      type="text"
                      dir="rtl"
                      value={fieldHe}
                      onChange={(e) => setFieldHe(e.target.value)}
                      placeholder="אופציונלי"
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700">Visibility</label>
                    <select
                      value={fieldVisibility}
                      onChange={(e) => setFieldVisibility(e.target.value as 'private' | 'public')}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                    >
                      <option value="public">{t.schemaVisibilityPublic}</option>
                      <option value="private">{t.schemaVisibilityPrivate}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700">Placeholder</label>
                    <input
                      type="text"
                      value={fieldPlaceholder}
                      onChange={(e) => setFieldPlaceholder(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                    />
                  </div>
                  {fieldType === 'select' && (
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700">Options (CSV)</label>
                      <input
                        type="text"
                        value={fieldOptionsCsv}
                        onChange={(e) => setFieldOptionsCsv(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={fieldRequired}
                        onChange={(e) => setFieldRequired(e.target.checked)}
                      />
                      <span>Required</span>
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={showCol}
                        onChange={(e) => setShowCol(e.target.checked)}
                      />
                      <span>Table Column</span>
                    </label>
                    <label className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={showFilter}
                        onChange={(e) => setShowFilter(e.target.checked)}
                      />
                      <span>Search Filter</span>
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{t.schemaAddFieldBtn}</span>
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                {currentSchema.fields
                  .slice()
                  .sort((a, b) => a.order - b.order)
                  .map((field) => (
                    <div
                      key={field.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 text-xs ${
                        field.archived
                          ? 'border-slate-200 bg-slate-50/70 opacity-65'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-950">
                            {resolveTrilingualLabel(field.labels, language)}
                          </span>
                          <span className="font-mono-code text-[11px] text-indigo-700" dir="ltr">
                            {field.type} · {field.key}
                          </span>
                          {field.archived && (
                            <span className="text-[11px] font-semibold text-amber-700">
                              · {t.schemaArchivedBadge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {field.visibility === 'public'
                            ? t.schemaVisibilityPublic
                            : t.schemaVisibilityPrivate}
                          {field.showAsTableColumn ? ' · Table Column' : ''}
                          {field.required ? ' · Required' : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateRoleSchema(role, moveCustomField(currentSchema, field.id, 'up'))}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                          title="Move Up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateRoleSchema(role, moveCustomField(currentSchema, field.id, 'down'))}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                          title="Move Down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateRoleSchema(
                              role,
                              archiveOrRestoreCustomField(currentSchema, field.id, !field.archived)
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {field.archived ? (
                            <>
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>Restore</span>
                            </>
                          ) : (
                            <>
                              <Archive className="h-3.5 w-3.5 text-amber-700" />
                              <span>{t.schemaArchiveBtn}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* 2. PRODUCT TYPES */}
          {section === 'types' && (
            <div className="space-y-4">
              <form
                onSubmit={handleAddType}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4"
              >
                <input
                  type="text"
                  required
                  value={typeKa}
                  onChange={(e) => setTypeKa(e.target.value)}
                  placeholder="KA Type Label *"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={typeEn}
                  onChange={(e) => setTypeEn(e.target.value)}
                  placeholder="EN Label (optional)"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  dir="rtl"
                  value={typeHe}
                  onChange={(e) => setTypeHe(e.target.value)}
                  placeholder="תווית בעברית (אופציונלי)"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {t.schemaAddTypeBtn}
                </button>
              </form>

              <div className="space-y-2">
                {currentSchema.productTypes.map((pt) => (
                  <div
                    key={pt.id}
                    className={`flex items-center justify-between rounded-2xl border p-3.5 text-xs ${
                      pt.archived ? 'border-slate-200 bg-slate-50 opacity-65' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-slate-950">
                        {resolveTrilingualLabel(pt.labels, language)}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        KA: {pt.labels.ka} · EN: {pt.labels.en || pt.labels.ka} · HE: {pt.labels.he || pt.labels.ka}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateRoleSchema(
                            role,
                            archiveOrToggleProductType(currentSchema, pt.id, { enabled: !pt.enabled })
                          )
                        }
                        className={`rounded-lg px-2.5 py-1 font-semibold ${
                          pt.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {pt.enabled ? 'Active' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateRoleSchema(
                            role,
                            archiveOrToggleProductType(currentSchema, pt.id, { archived: !pt.archived })
                          )
                        }
                        className="rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {pt.archived ? 'Restore' : t.schemaArchiveBtn}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. LOCKED CORE SYSTEM FIELDS */}
          {section === 'locked' && (
            <div className="space-y-3">
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
                {t.schemaLockedNotice}
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {LOCKED_CORE_SYSTEM_FIELDS.map((sys) => (
                  <div
                    key={sys.key}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {language === 'en' ? sys.en : language === 'he' ? sys.he : sys.ka}
                      </p>
                      <p className="font-mono-code text-[11px] text-slate-500" dir="ltr">
                        core.{sys.key}
                      </p>
                    </div>
                    <Lock className="h-4 w-4 text-slate-400" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
