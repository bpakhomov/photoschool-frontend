import type { Branch, AgeGroup } from '../types/application';

export const BRANCHES: {
  value: Branch;
  label: string;
  short: string;
  badge: string;
  ring: string;
  dot: string;
}[] = [
  { value: 'next', label: 'Некст', short: 'Некст', badge: 'bg-indigo-100 text-indigo-800', ring: 'border-indigo-600 bg-indigo-50 text-indigo-900', dot: 'bg-indigo-700' },
  { value: 'rovesnik', label: 'Ровесник', short: 'Ровесник', badge: 'bg-lime-100 text-lime-800', ring: 'border-lime-600 bg-lime-50 text-lime-900', dot: 'bg-lime-600' },
  { value: 'sparta', label: 'Спарта', short: 'Спарта', badge: 'bg-orange-100 text-orange-800', ring: 'border-orange-500 bg-orange-50 text-orange-900', dot: 'bg-orange-500' },
  { value: 'volzhsky', label: 'Волжский', short: 'Волжский', badge: 'bg-sky-100 text-sky-800', ring: 'border-sky-500 bg-sky-50 text-sky-900', dot: 'bg-sky-500' },
];

export const AGE_GROUPS: { value: AgeGroup; label: string; short: string; badge: string }[] = [
  { value: 'middle', label: 'Средняя группа (7–12 лет)', short: 'Средняя (7–12)', badge: 'bg-sky-100 text-sky-700' },
  { value: 'senior', label: 'Старшая группа (13–18 лет)', short: 'Старшая (13–18)', badge: 'bg-fuchsia-100 text-fuchsia-700' },
];

export const AGE_LIMITS = {
  middle: { min: 7, max: 12 },
  senior: { min: 13, max: 18 },
};

export const AGES: number[] = Array.from({ length: 12 }, (_, i) => i + 7);

export const branchMeta = (b: Branch) => BRANCHES.find(x => x.value === b) ?? BRANCHES[0];
export const ageGroupMeta = (g: AgeGroup) => AGE_GROUPS.find(x => x.value === g) ?? AGE_GROUPS[0];
export const branchLabel = (b: Branch) => branchMeta(b).label;
export const ageGroupLabel = (g: AgeGroup) => ageGroupMeta(g).label;