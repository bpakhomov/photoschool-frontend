import type { Application, ApplicationFilters, ApplicationInput, ApplicationStatus, ApiBranch } from '../types/application';
import { branchByName } from '../utils/constants';
import { request } from './client';

function toApiBody(input: ApplicationInput) {
  return {
    branch_id: input.branchId,
    age_group: input.ageGroup,
    child_name: input.childName,
    child_age: input.childAge,
    parent_name: input.parentName,
    parent_phone: input.parentPhone,
    trial_date: input.trialDate || null,
    comment: input.comment,
    status: input.status,
  };
}

export function mapApplication(raw: any): Application {
  const info = branchByName(raw.branch_name || '');
  return {
    id: raw.id,
    branchId: raw.branch_id,
    branchName: raw.branch_name || '',
    branchKey: info?.key,
    branchShort: info?.short,
    ageGroup: raw.age_group || '',
    childName: raw.child_name || '',
    childAge: raw.child_age,
    parentName: raw.parent_name || '',
    parentPhone: raw.parent_phone || '',
    trialDate: raw.trial_date || null,
    comment: raw.comment || '',
    status: raw.status as ApplicationStatus,
    createdById: raw.created_by_id ?? null,
    updatedById: raw.updated_by_id ?? null,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  };
}

export const applicationsApi = {
  async list(_filters: ApplicationFilters = {}): Promise<Application[]> {
    const data = await request<any>('/api/applications?limit=500&offset=0');
    const items = Array.isArray(data) ? data : (data.items || []);
    return items.map(mapApplication);
  },

  async get(id: number): Promise<Application> {
    const data = await request<any>(`/api/applications/${id}`);
    return mapApplication(data);
  },

  async create(input: ApplicationInput): Promise<Application> {
    const data = await request<any>('/api/applications', { method: 'POST', body: toApiBody(input) });
    return mapApplication(data);
  },

  async update(id: number, input: ApplicationInput): Promise<Application> {
    const data = await request<any>(`/api/applications/${id}`, { method: 'PUT', body: toApiBody(input) });
    return mapApplication(data);
  },

  async remove(id: number): Promise<void> {
    await request(`/api/applications/${id}`, { method: 'DELETE' });
  },

  async listBranches(): Promise<ApiBranch[]> {
    const data = await request<any[]>('/api/branches');
    return data.map(b => ({
      id: b.id,
      name: b.name,
      address: b.address,
      phone: b.phone,
      isActive: b.is_active !== false,
    }));
  },
};