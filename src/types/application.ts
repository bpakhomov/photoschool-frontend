export type Branch = 'next' | 'rovesnik' | 'sparta' | 'volzhsky';
export type AgeGroup = 'middle' | 'senior';

export interface Application {
  id: string;
  branch: Branch;
  parentName: string;
  parentPhone: string;
  childName: string;
  childAge: number;
  ageGroup: AgeGroup;
  trialDate: string;
  comments: string;
  createdAt: string;
  createdBy: string;
  updatedAt?: string;
}

export interface ApplicationInput {
  branch: Branch;
  parentName: string;
  parentPhone: string;
  childName: string;
  childAge: number;
  ageGroup: AgeGroup;
  trialDate: string;
  comments: string;
}

export interface Filters {
  branch?: Branch;
  ageGroup?: AgeGroup;
  trialDate?: string;
}