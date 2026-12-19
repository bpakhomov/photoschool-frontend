import type { AgeGroupKey, BranchKey } from '../utils/constants';

export type ApplicationStatus = 'new' | 'in_progress' | 'confirmed' | 'rejected' | 'completed';

export interface Application {
  id: number;
  branchId: number;
  branchName: string;
  branchKey?: BranchKey;
  branchShort?: string;
  ageGroup: string;
  childName: string;
  childAge: number;
  parentName: string;
  parentPhone: string;
  trialDate: string | null;
  comment: string;
  status: ApplicationStatus;
  createdById: number | null;
  updatedById: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationInput {
  branchId: number;
  ageGroup: string;
  childName: string;
  childAge: number;
  parentName: string;
  parentPhone: string;
  trialDate: string | null;
  comment: string;
  status: ApplicationStatus;
}

export interface ApplicationFilters {
  branchId?: number;
  ageGroupKey?: AgeGroupKey;
  trialDate?: string;
  status?: ApplicationStatus;
}

export interface ApiBranch {
  id: number;
  name: string;
  address?: string | null;
  phone?: string | null;
  isActive: boolean;
}