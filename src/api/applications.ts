import type {
  Application,
  ApplicationFilters,
  ApplicationInput,
  ApplicationStatus,
  ApiBranch,
} from '../types/application';
import { branchesApi } from './branches';
import { request } from './client';

function toApiBody(input: ApplicationInput, includeAllowDuplicate = false) {
  return {
    branch_id: input.branchId,
    age_group_id: input.ageGroupId,
    child_name: input.childName,
    child_age: input.childAge,
    parent_name: input.parentName,
    parent_phone: input.parentPhone,
    trial_date: input.trialDate || null,
    comment: input.comment,
    status: input.status,
    ...(includeAllowDuplicate ? { allow_duplicate: Boolean(input.allowDuplicate) } : {}),
  };
}

export function mapApplication(raw: any): Application {
  return {
    id: raw.id,
    branchId: raw.branch_id,
    branchName: raw.branch_name || '',
    branchCode: raw.branch_code || '',
    ageGroupId: raw.age_group_id ?? null,
    ageGroupName: raw.age_group_name || '',
    ageGroupCode: raw.age_group_code || '',
    ageGroup: raw.age_group || '',
    childName: raw.child_name || '',
    childAge: raw.child_age,
    parentName: raw.parent_name || '',
    parentPhone: raw.parent_phone || '',
    trialDate: raw.trial_date || null,
    comment: raw.comment || '',
    status: raw.status as ApplicationStatus,
    sheetExportedAt: raw.sheet_exported_at ?? null,
    isExportedToSheets: Boolean(raw.is_exported_to_sheets),
    createdById: raw.created_by_id ?? null,
    createdByLogin: raw.created_by_login ?? null,
    createdByName: raw.created_by_name ?? null,
    updatedById: raw.updated_by_id ?? null,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  };
}

export const applicationsApi = {
  async list(filters: ApplicationFilters = {}): Promise<Application[]> {
    const params = new URLSearchParams({ limit: '500', offset: '0' });
    if (filters.branchId) params.set('branch', String(filters.branchId));
    if (filters.ageGroupId) params.set('age_group', String(filters.ageGroupId));
    if (filters.trialFrom) params.set('trial_from', filters.trialFrom);
    if (filters.trialTo) params.set('trial_to', filters.trialTo);
    if (filters.createdFrom) params.set('created_from', filters.createdFrom);
    if (filters.createdTo) params.set('created_to', filters.createdTo);
    if (filters.status) params.set('status', filters.status);
    const data = await request<any>(`/api/applications?${params.toString()}`);
    const items = Array.isArray(data) ? data : (data.items || []);
    return items.map(mapApplication);
  },

  async get(id: number): Promise<Application> {
    const data = await request<any>(`/api/applications/${id}`);
    return mapApplication(data);
  },

  async create(input: ApplicationInput): Promise<Application> {
    const data = await request<any>('/api/applications', { method: 'POST', body: toApiBody(input, true) });
    return mapApplication(data);
  },

  async update(id: number, input: ApplicationInput): Promise<Application> {
    const data = await request<any>(`/api/applications/${id}`, { method: 'PUT', body: toApiBody(input) });
    return mapApplication(data);
  },

  async remove(id: number): Promise<void> {
    await request(`/api/applications/${id}`, { method: 'DELETE' });
  },

  async exportToSheets(id: number): Promise<Application> {
    const data = await request<any>(`/api/applications/${id}/export-sheets`, { method: 'POST' });
    return mapApplication(data);
  },

  async listBranches(): Promise<ApiBranch[]> {
    return branchesApi.list();
  },
};
