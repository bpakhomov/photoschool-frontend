import type { AgeGroupInput, ApiAgeGroup } from '../types/application';
import { request } from './client';

function mapAgeGroup(raw: any): ApiAgeGroup {
  return {
    id: raw.id,
    code: raw.code || '',
    name: raw.name || '',
    minAge: raw.min_age ?? null,
    maxAge: raw.max_age ?? null,
    description: raw.description ?? null,
    isActive: raw.is_active !== false,
  };
}

function toBody(input: AgeGroupInput) {
  return {
    code: input.code.trim(),
    name: input.name.trim(),
    min_age: input.minAge ?? null,
    max_age: input.maxAge ?? null,
    description: input.description?.trim() || null,
    is_active: input.isActive,
  };
}

export const ageGroupsApi = {
  async list(activeOnly = false): Promise<ApiAgeGroup[]> {
    const query = activeOnly ? '?active_only=true' : '';
    const data = await request<any[]>(`/api/age-groups${query}`);
    return data.map(mapAgeGroup);
  },

  async create(input: AgeGroupInput): Promise<ApiAgeGroup> {
    const data = await request<any>('/api/age-groups', {
      method: 'POST',
      body: toBody(input),
    });
    return mapAgeGroup(data);
  },

  async update(id: number, input: AgeGroupInput): Promise<ApiAgeGroup> {
    const data = await request<any>(`/api/age-groups/${id}`, {
      method: 'PUT',
      body: toBody(input),
    });
    return mapAgeGroup(data);
  },

  async remove(id: number): Promise<void> {
    await request(`/api/age-groups/${id}`, { method: 'DELETE' });
  },
};
