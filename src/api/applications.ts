import type { Application, ApplicationInput, Filters } from '../types/application';
import { request, USE_MOCK } from './client';
import { mockApi } from './mock/mockAdapter';

function buildQuery(filters: Filters): string {
  const p = new URLSearchParams();
  if (filters.branch) p.set('branch', filters.branch);
  if (filters.ageGroup) p.set('age_group', filters.ageGroup);
  if (filters.trialDate) p.set('trial_date', filters.trialDate);
  const q = p.toString();
  return q ? `?${q}` : '';
}

export const applicationsApi = {
  async list(filters: Filters = {}): Promise<Application[]> {
    if (USE_MOCK) {
      return mockApi.listApplications().filter(a =>
        (!filters.branch || a.branch === filters.branch) &&
        (!filters.ageGroup || a.ageGroup === filters.ageGroup) &&
        (!filters.trialDate || a.trialDate === filters.trialDate),
      );
    }
    return request<Application[]>(`/api/applications${buildQuery(filters)}`);
  },
  async create(input: ApplicationInput): Promise<Application> {
    if (USE_MOCK) return mockApi.createApplication(input);
    return request<Application>('/api/applications', { method: 'POST', body: input });
  },
  async update(id: string, input: ApplicationInput): Promise<Application> {
    if (USE_MOCK) return mockApi.updateApplication(id, input);
    return request<Application>(`/api/applications/${id}`, { method: 'PUT', body: input });
  },
  async remove(id: string): Promise<void> {
    if (USE_MOCK) return mockApi.deleteApplication(id);
    return request<void>(`/api/applications/${id}`, { method: 'DELETE' });
  },
  async seedDemo(): Promise<void> {
    if (USE_MOCK) { mockApi.seedDemoData(); return; }
    throw new Error('Демо-данные только в mock-режиме');
  },
};