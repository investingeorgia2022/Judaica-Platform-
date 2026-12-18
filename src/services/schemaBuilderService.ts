import type {
  BusinessRole,
  CustomFieldDefinition,
  CustomFieldType,
  CustomProductTypeDefinition,
  CustomRoleSchema,
  Language,
  TrilingualLabel,
} from '../types';

export function resolveTrilingualLabel(labels: TrilingualLabel, lang: Language): string {
  if (lang === 'en') return labels.en?.trim() || labels.ka;
  if (lang === 'he') return labels.he?.trim() || labels.ka;
  return labels.ka;
}

export function getActiveFieldsForRole(
  schema: CustomRoleSchema,
  visibilityFilter?: 'public' | 'private'
): CustomFieldDefinition[] {
  return schema.fields
    .filter((f) => !f.archived && (!visibilityFilter || f.visibility === visibilityFilter))
    .sort((a, b) => a.order - b.order);
}

export function addCustomProductType(
  schema: CustomRoleSchema,
  labels: TrilingualLabel
): CustomRoleSchema {
  const cleanKa = labels.ka.trim();
  if (!cleanKa) return schema;
  const maxOrder = schema.productTypes.reduce((m, p) => Math.max(m, p.order), 0);
  const newType: CustomProductTypeDefinition = {
    id: `ptype-${schema.role}-${Date.now()}`,
    labels: {
      ka: cleanKa,
      en: labels.en?.trim() || undefined,
      he: labels.he?.trim() || undefined,
    },
    enabled: true,
    order: maxOrder + 1,
    archived: false,
  };
  return {
    ...schema,
    productTypes: [...schema.productTypes, newType],
    updatedAt: new Date().toISOString(),
  };
}

export function addCustomField(
  schema: CustomRoleSchema,
  input: {
    type: CustomFieldType;
    labels: TrilingualLabel;
    placeholder?: string;
    options?: string[];
    required: boolean;
    visibility: 'private' | 'public';
    showAsTableColumn: boolean;
    showAsFilter: boolean;
    productTypeId?: string;
  }
): CustomRoleSchema {
  const cleanKa = input.labels.ka.trim();
  if (!cleanKa) return schema;
  const maxOrder = schema.fields.reduce((m, f) => Math.max(m, f.order), 0);
  const slugBase = (input.labels.en || cleanKa)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  const key = `${slugBase || 'custom'}_${Date.now().toString(36).slice(-4)}`;

  const newField: CustomFieldDefinition = {
    id: `cf-${schema.role}-${Date.now()}`,
    key,
    productTypeId: input.productTypeId || undefined,
    type: input.type,
    labels: {
      ka: cleanKa,
      en: input.labels.en?.trim() || undefined,
      he: input.labels.he?.trim() || undefined,
    },
    placeholder: input.placeholder?.trim() || undefined,
    options: input.type === 'select' ? input.options?.filter(Boolean) || ['Option 1', 'Option 2'] : undefined,
    required: input.required,
    visibility: input.visibility,
    showAsTableColumn: input.showAsTableColumn,
    showAsFilter: input.showAsFilter,
    order: maxOrder + 1,
    archived: false,
  };

  return {
    ...schema,
    fields: [...schema.fields, newField],
    updatedAt: new Date().toISOString(),
  };
}

export function moveCustomField(
  schema: CustomRoleSchema,
  fieldId: string,
  direction: 'up' | 'down'
): CustomRoleSchema {
  const ordered = [...schema.fields].sort((a, b) => a.order - b.order);
  const idx = ordered.findIndex((f) => f.id === fieldId);
  if (idx === -1) return schema;
  const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= ordered.length) return schema;
  const copy = [...ordered];
  const [moved] = copy.splice(idx, 1);
  copy.splice(targetIdx, 0, moved);
  const renumbered = copy.map((f, i) => ({ ...f, order: i + 1 }));
  return {
    ...schema,
    fields: renumbered,
    updatedAt: new Date().toISOString(),
  };
}

export function archiveOrRestoreCustomField(
  schema: CustomRoleSchema,
  fieldId: string,
  archived: boolean
): CustomRoleSchema {
  return {
    ...schema,
    fields: schema.fields.map((f) =>
      f.id === fieldId && !f.lockedSystem ? { ...f, archived } : f
    ),
    updatedAt: new Date().toISOString(),
  };
}

export function archiveOrToggleProductType(
  schema: CustomRoleSchema,
  typeId: string,
  patch: Partial<Pick<CustomProductTypeDefinition, 'enabled' | 'archived'>>
): CustomRoleSchema {
  return {
    ...schema,
    productTypes: schema.productTypes.map((pt) => (pt.id === typeId ? { ...pt, ...patch } : pt)),
    updatedAt: new Date().toISOString(),
  };
}

export function getMergedSchemaFieldsAcrossRoles(
  schemas: Record<BusinessRole, CustomRoleSchema>,
  role?: BusinessRole
): CustomFieldDefinition[] {
  if (role) return getActiveFieldsForRole(schemas[role]);
  const all = [
    ...schemas.store.fields,
    ...schemas.sofer.fields,
    ...schemas.reseller.fields,
  ].filter((f) => !f.archived);
  return all;
}
