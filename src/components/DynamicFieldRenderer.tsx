import { useState } from 'react';
import type {
  BusinessRole,
  Currency,
  CustomFieldDefinition,
  Language,
  MediaAsset,
} from '../types';
import type { TranslationDict } from '../i18n/translations';
import { resolveTrilingualLabel } from '../services/schemaBuilderService';
import { formatMoneyFromUSD } from '../utils/currency';
import { MediaUploadManager } from './MediaUploadManager';

interface DynamicFieldRendererProps {
  t: TranslationDict;
  language: Language;
  currency: Currency;
  fields: CustomFieldDefinition[];
  values: Record<string, unknown>;
  mode: 'edit' | 'display';
  includePrivate?: boolean;
  storeId?: string;
  entityId?: string;
  mediaAssets?: MediaAsset[];
  onChange?: (key: string, value: unknown) => void;
  onAddMediaAssets?: (assets: MediaAsset[]) => void;
  onUpdateMediaAsset?: (id: string, patch: Partial<MediaAsset>) => void;
  onRemoveMediaAsset?: (id: string) => void;
  onNotify?: (msg: string, variant?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function DynamicFieldRenderer({
  t,
  language,
  currency,
  fields,
  values,
  mode,
  includePrivate = true,
  storeId = 'store-1',
  entityId = 'custom-field-entity',
  mediaAssets = [],
  onChange,
  onAddMediaAssets,
  onUpdateMediaAsset,
  onRemoveMediaAsset,
  onNotify,
}: DynamicFieldRendererProps) {
  const [focusedField] = useState<string | null>(null);

  const visibleFields = fields
    .filter((f) => !f.archived && (includePrivate || f.visibility === 'public'))
    .sort((a, b) => a.order - b.order);

  if (visibleFields.length === 0) return null;

  if (mode === 'display') {
    const populated = visibleFields.filter((f) => {
      const val = values[f.key];
      return val !== undefined && val !== null && val !== '';
    });
    if (populated.length === 0) return null;

    return (
      <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
        <p className="text-xs font-semibold text-slate-800">{t.schemaCustomFieldsSection}</p>
        <dl className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
          {populated.map((field) => {
            const val = values[field.key];
            const label = resolveTrilingualLabel(field.labels, language);
            let renderedVal: string;
            if (field.type === 'currency') {
              renderedVal = formatMoneyFromUSD(Number(val) || 0, currency);
            } else if (field.type === 'checkbox') {
              renderedVal = val ? 'Yes' : 'No';
            } else if (field.type === 'file') {
              const ids = Array.isArray(val) ? (val as string[]) : [];
              renderedVal = `${ids.length} attachment(s)`;
            } else {
              renderedVal = String(val);
            }

            return (
              <div key={field.id}>
                <dt className="text-slate-500">
                  {label}
                  {field.visibility === 'private' && includePrivate && ' (Private)'}
                </dt>
                <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">{renderedVal}</dd>
              </div>
            );
          })}
        </dl>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-indigo-200/70 bg-indigo-50/40 p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-indigo-950">{t.schemaCustomFieldsSection}</p>
        {focusedField && <span className="text-[11px] text-slate-500">{focusedField}</span>}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {visibleFields.map((field) => {
          const label = resolveTrilingualLabel(field.labels, language);
          const rawVal = values[field.key];

          if (field.type === 'file') {
            const assetIds = Array.isArray(rawVal) ? (rawVal as string[]) : [];
            return (
              <div key={field.id} className="sm:col-span-2 space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  {label} {field.required && '*'}
                  <span className="ms-1.5 text-[11px] font-normal text-slate-500">
                    ({field.visibility === 'public' ? t.schemaVisibilityPublic : t.schemaVisibilityPrivate})
                  </span>
                </label>
                {onAddMediaAssets && onUpdateMediaAsset && onRemoveMediaAsset && onNotify ? (
                  <MediaUploadManager
                    t={t}
                    purpose="product_photo"
                    storeId={storeId}
                    entityId={`${entityId}-${field.key}`}
                    maxItems={3}
                    assets={mediaAssets}
                    assetIds={assetIds}
                    onChangeAssetIds={(ids) => onChange?.(field.key, ids)}
                    onAddAssets={onAddMediaAssets}
                    onUpdateAsset={onUpdateMediaAsset}
                    onRemoveAsset={onRemoveMediaAsset}
                    onNotify={onNotify}
                  />
                ) : (
                  <p className="text-xs text-slate-500">{assetIds.length} asset(s)</p>
                )}
              </div>
            );
          }

          if (field.type === 'checkbox') {
            return (
              <label
                key={field.id}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800"
              >
                <input
                  type="checkbox"
                  checked={Boolean(rawVal)}
                  onChange={(e) => onChange?.(field.key, e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                <span>{label}</span>
              </label>
            );
          }

          if (field.type === 'textarea') {
            return (
              <div key={field.id} className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  {label} {field.required && '*'}
                </label>
                <textarea
                  rows={2}
                  required={field.required}
                  value={typeof rawVal === 'string' ? rawVal : ''}
                  placeholder={field.placeholder}
                  onChange={(e) => onChange?.(field.key, e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                />
              </div>
            );
          }

          if (field.type === 'select') {
            return (
              <div key={field.id}>
                <label className="block text-xs font-semibold text-slate-700">
                  {label} {field.required && '*'}
                </label>
                <select
                  required={field.required}
                  value={typeof rawVal === 'string' ? rawVal : ''}
                  onChange={(e) => onChange?.(field.key, e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                >
                  <option value="">—</option>
                  {(field.options || []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            );
          }

          return (
            <div key={field.id}>
              <label className="block text-xs font-semibold text-slate-700">
                {label}
                {field.type === 'currency' && ' (USD)'}
                {field.required && ' *'}
              </label>
              <input
                type={
                  field.type === 'number' || field.type === 'currency'
                    ? 'number'
                    : field.type === 'date'
                      ? 'date'
                      : 'text'
                }
                required={field.required}
                value={rawVal !== undefined && rawVal !== null ? String(rawVal) : ''}
                placeholder={field.placeholder}
                onChange={(e) =>
                  onChange?.(
                    field.key,
                    field.type === 'number' || field.type === 'currency'
                      ? e.target.value === ''
                        ? ''
                        : Number(e.target.value)
                      : e.target.value
                  )
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 tabular-nums"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function formatDynamicColumnValue(
  field: CustomFieldDefinition,
  values: Record<string, unknown> | undefined,
  currency: Currency
): string {
  if (!values) return '—';
  const raw = values[field.key];
  if (raw === undefined || raw === null || raw === '') return '—';
  if (field.type === 'currency') return formatMoneyFromUSD(Number(raw) || 0, currency);
  if (field.type === 'checkbox') return raw ? '✓' : '—';
  if (field.type === 'file') {
    const arr = Array.isArray(raw) ? raw : [];
    return `${arr.length} file(s)`;
  }
  return String(raw);
}

export function roleSchemaLabel(role: BusinessRole, t: TranslationDict): string {
  if (role === 'sofer') return t.erpRoleSofer;
  if (role === 'reseller') return t.erpRoleReseller;
  return t.erpRoleStore;
}
