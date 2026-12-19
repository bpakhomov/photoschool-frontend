export const AGES: number[] = Array.from({ length: 12 }, (_, i) => i + 7);

export interface ManagerColor {
  bg: string;
  border: string;
  text: string;
  dot: string;
  badgeBg: string;
}

const DEFAULT_MANAGER_COLOR: ManagerColor = {
  bg: '#f8fafc',
  border: '#cbd5e1',
  text: '#475569',
  dot: '#94a3b8',
  badgeBg: '#f1f5f9',
};

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function managerColor(seed: string | number | null | undefined): ManagerColor {
  if (seed === null || seed === undefined || seed === '') return DEFAULT_MANAGER_COLOR;
  const hue = hashString(String(seed).trim().toLowerCase()) % 360;
  return {
    bg: `hsl(${hue}, 85%, 97%)`,
    border: `hsl(${hue}, 70%, 58%)`,
    text: `hsl(${hue}, 62%, 30%)`,
    dot: `hsl(${hue}, 72%, 50%)`,
    badgeBg: `hsl(${hue}, 75%, 91%)`,
  };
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
