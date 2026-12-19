export type BranchKey = 'next' | 'rovesnik' | 'sparta' | 'volzhsky';
export type AgeGroupKey = 'middle' | 'senior';

export interface BranchInfo {
  key: BranchKey;
  label: string;
  short: string;
  groupCodes: Record<AgeGroupKey, string>;
  badge: string;
  dot: string;
  ring: string;
}

export const BRANCHES: BranchInfo[] = [
  {
    key: 'next',
    label: 'Некст',
    short: 'Дзерж',
    groupCodes: { middle: '2.2.26', senior: '2.3.26' },
    badge: 'bg-rose-100 text-rose-700',
    dot: 'bg-rose-500',
    ring: 'border-rose-500 bg-rose-50',
  },
  {
    key: 'rovesnik',
    label: 'Ровесник',
    short: 'КРО',
    groupCodes: { middle: '3.2.26', senior: '3.3.26' },
    badge: 'bg-sky-100 text-sky-700',
    dot: 'bg-sky-500',
    ring: 'border-sky-500 bg-sky-50',
  },
  {
    key: 'sparta',
    label: 'Спарта',
    short: 'Спарта',
    groupCodes: { middle: '6.2.26', senior: '6.3.26' },
    badge: 'bg-amber-100 text-amber-800',
    dot: 'bg-amber-500',
    ring: 'border-amber-500 bg-amber-50',
  },
  {
    key: 'volzhsky',
    label: 'Волжский',
    short: 'Влж',
    groupCodes: { middle: '5.2.26', senior: '5.3.26' },
    badge: 'bg-emerald-100 text-emerald-700',
    dot: 'bg-emerald-500',
    ring: 'border-emerald-500 bg-emerald-50',
  },
];

export const AGE_GROUPS: { key: AgeGroupKey; label: string; short: string; badge: string }[] = [
  { key: 'middle', label: 'Средняя (7–12 лет)', short: 'Средняя', badge: 'bg-sky-100 text-sky-700' },
  { key: 'senior', label: 'Старшая (13–18 лет)', short: 'Старшая', badge: 'bg-fuchsia-100 text-fuchsia-700' },
];

export const AGE_LIMITS = {
  middle: { min: 7, max: 12 },
  senior: { min: 13, max: 18 },
};

export const AGES: number[] = Array.from({ length: 12 }, (_, i) => i + 7);

export function branchByKey(key: string): BranchInfo | undefined {
  return BRANCHES.find(b => b.key === key);
}

export function branchByName(name: string): BranchInfo | undefined {
  const n = (name || '').toLowerCase().replace(/ё/g, 'е');
  if (n.includes('некст') || n.includes('дзерж') || n.includes('next')) return branchByKey('next');
  if (n.includes('ровесник') || n.includes('кро') || n.includes('rovesnik')) return branchByKey('rovesnik');
  if (n.includes('спарта') || n.includes('sparta')) return branchByKey('sparta');
  if (n.includes('волжск') || n.includes('влж') || n.includes('volzhsky')) return branchByKey('volzhsky');
  return undefined;
}

export function branchShortByName(name: string): string {
  return branchByName(name)?.short ?? name;
}

export function branchDisplayName(name: string): string {
  const info = branchByName(name);
  if (!info) return name;
  if (info.label.toLowerCase() === info.short.toLowerCase()) return info.label;
  return `${info.label} (${info.short})`;
}

export function groupCode(branchKey: BranchKey, ageGroupKey: AgeGroupKey): string {
  const b = branchByKey(branchKey);
  return b ? b.groupCodes[ageGroupKey] : '';
}

export function parseAgeGroupCode(code: string): AgeGroupKey | undefined {
  if (!code) return undefined;
  const c = String(code).toLowerCase();
  if (c.includes('средн') || c.includes('middle') || c.includes('.2.')) return 'middle';
  if (c.includes('старш') || c.includes('senior') || c.includes('.3.')) return 'senior';
  return undefined;
}

export function ageGroupLabel(key?: AgeGroupKey): string {
  if (!key) return '—';
  return AGE_GROUPS.find(g => g.key === key)?.short ?? '—';
}

export interface ManagerColor {
  bg: string;
  border: string;
  text: string;
  dot: string;
  badge: string;
}

export const MANAGER_COLORS: ManagerColor[] = [
  { bg: 'bg-rose-50', border: 'border-rose-400', text: 'text-rose-700', dot: 'bg-rose-500', badge: 'bg-rose-100 text-rose-700' },
  { bg: 'bg-sky-50', border: 'border-sky-400', text: 'text-sky-700', dot: 'bg-sky-500', badge: 'bg-sky-100 text-sky-700' },
  { bg: 'bg-emerald-50', border: 'border-emerald-400', text: 'text-emerald-700', dot: 'bg-emerald-500', badge: 'bg-emerald-100 text-emerald-700' },
  { bg: 'bg-amber-50', border: 'border-amber-400', text: 'text-amber-800', dot: 'bg-amber-500', badge: 'bg-amber-100 text-amber-800' },
  { bg: 'bg-violet-50', border: 'border-violet-400', text: 'text-violet-700', dot: 'bg-violet-500', badge: 'bg-violet-100 text-violet-700' },
  { bg: 'bg-fuchsia-50', border: 'border-fuchsia-400', text: 'text-fuchsia-700', dot: 'bg-fuchsia-500', badge: 'bg-fuchsia-100 text-fuchsia-700' },
];

export function managerColor(id: number | null | undefined): ManagerColor {
  if (!id) return { bg: 'bg-slate-50', border: 'border-slate-300', text: 'text-slate-600', dot: 'bg-slate-400', badge: 'bg-slate-100 text-slate-600' };
  const idx = Math.abs(id - 1) % MANAGER_COLORS.length;
  return MANAGER_COLORS[idx];
}

export const STATUS_LABELS: Record<string, string> = {
  new: 'Новая',
  in_progress: 'В работе',
  confirmed: 'Подтверждена',
  rejected: 'Отказ',
  completed: 'Завершена',
};

export const STATUS_COLORS: Record<string, string> = {
  new: 'bg-slate-100 text-slate-700',
  in_progress: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-rose-100 text-rose-700',
  completed: 'bg-indigo-100 text-indigo-700',
};
