import type { ApiBranch, BranchInput } from '../types/application';
import { request } from './client';

function mapBranch(raw: any): ApiBranch {
  return {
    id: raw.id,
    code: raw.code || '',
    name: raw.name || '',
    sheetName: raw.sheet_name || '',
    address: raw.address ?? null,
    phone: raw.phone ?? null,
    description: raw.description ?? null,
    isActive: raw.is_active !== false,
  };
}

function toBody(input: BranchInput) {
  return {
    code: input.code.trim(),
    name: input.name.trim(),
    sheet_name: input.sheetName.trim(),
    address: input.address?.trim() || null,
    phone: input.phone?.trim() || null,
    description: input.description?.trim() || null,
    is_active: input.isActive,
  };
}

export const branchesApi = {
  async list(activeOnly = false): Promise<ApiBranch[]> {
    const query = activeOnly ? '?active_only=true' : '';
    const data = await request<any[]>(`/api/branches${query}`);
    return data.map(mapBranch);
  },

  async create(input: BranchInput): Promise<ApiBranch> {
    const data = await request<any>('/api/branches', {
      method: 'POST',
      body: toBody(input),
    });
    return mapBranch(data);
  },

  async update(id: number, input: BranchInput): Promise<ApiBranch> {
    const data = await request<any>(`/api/branches/${id}`, {
      method: 'PUT',
      body: toBody(input),
    });
    return mapBranch(data);
  },

  async remove(id: number): Promise<void> {
    await request(`/api/branches/${id}`, { method: 'DELETE' });
  },
};
