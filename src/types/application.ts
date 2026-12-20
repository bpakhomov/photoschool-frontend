export type ApplicationStatus = 'new' | 'in_progress' | 'confirmed' | 'rejected' | 'completed';

export interface Application {
  id: number;
  branchId: number;
  branchName: string;
  branchCode: string;
  ageGroupId: number | null;
  ageGroupName: string;
  ageGroupCode: string;
  ageGroup: string;
  childName: string;
  childAge: number;
  parentName: string;
  parentPhone: string;
  trialDate: string | null;
  comment: string;
  status: ApplicationStatus;
  sheetExportedAt: string | null;
  isExportedToSheets: boolean;
  createdById: number | null;
  createdByLogin: string | null;
  createdByName: string | null;
  updatedById: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationInput {
  branchId: number;
  ageGroupId: number;
  childName: string;
  childAge: number;
  parentName: string;
  parentPhone: string;
  trialDate: string | null;
  comment: string;
  status: ApplicationStatus;
  allowDuplicate?: boolean;
}

export interface DuplicateCandidate {
  id: number;
  childName: string;
  childAge?: number;
  parentPhone: string;
  branchName: string;
  status: ApplicationStatus;
  trialDate: string | null;
  createdAt: string;
}

export interface ApplicationFilters {
  branchId?: number;
  ageGroupId?: number;
  trialFrom?: string;
  trialTo?: string;
  createdFrom?: string;
  createdTo?: string;
  status?: ApplicationStatus;
}

export interface ApiBranch {
  id: number;
  code: string;
  name: string;
  sheetName: string;
  address?: string | null;
  phone?: string | null;
  description?: string | null;
  isActive: boolean;
}

export interface BranchInput {
  code: string;
  name: string;
  sheetName: string;
  address?: string | null;
  phone?: string | null;
  description?: string | null;
  isActive: boolean;
}

export interface ApiAgeGroup {
  id: number;
  code: string;
  name: string;
  minAge: number | null;
  maxAge: number | null;
  description?: string | null;
  isActive: boolean;
}

export interface AgeGroupInput {
  code: string;
  name: string;
  minAge?: number | null;
  maxAge?: number | null;
  description?: string | null;
  isActive: boolean;
}
