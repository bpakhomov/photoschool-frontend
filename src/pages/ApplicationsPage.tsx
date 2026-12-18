import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { applicationsApi } from '../api/applications';
import type { Application, Branch, AgeGroup, Filters } from '../types/application';
import { BRANCHES, AGE_GROUPS, branchMeta, ageGroupMeta } from '../utils/constants';
import { exportApplicationsToExcel } from '../utils/excel';
import { CalendarIcon, DownloadIcon, PhoneIcon, PlusIcon, SparklesIcon } from '../components/Icons';

export default function ApplicationsPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [filters, setFilters] = useState<Filters>({});
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    applicationsApi.list(filters).then(setApps).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filters.branch, filters.ageGroup, filters.trialDate]);

  const hasActiveFilters = Boolean(filters.branch || filters.ageGroup || filters.trialDate);
  const seed = async () => { await applicationsApi.seedDemo(); load(); };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800">Заявки</h2>
          <p className="text-xs text-slate-500">Найдено: <span className="font-bold text-indigo-600">{apps.length}</span></p>
        </div>
        {apps.length > 0 && (
          <button onClick={() => exportApplicationsToExcel(apps)} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2.5 text-sm font-bold shadow-lg shadow-emerald-500/25 active:scale-95 transition">
            <DownloadIcon className="w-4 h-4" />Excel
          </button>
        )}
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-3xl p-4 shadow-lg shadow-indigo-500/5 border border-white space-y-3">
        <div className="grid grid-cols-2 gap-2.5">
          <select value={filters.branch || ''} onChange={e => setFilters(f => ({ ...f, branch: (e.target.value as Branch) || undefined }))} className="rounded-full border-2 border-indigo-100 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 outline-none focus:border-indigo-400">
            <option value="">Все филиалы</option>
            {BRANCHES.map(b => <option key={b.value} value={b.value}>{b.short}</option>)}
          </select>
          <select value={filters.ageGroup || ''} onChange={e => setFilters(f => ({ ...f, ageGroup: (e.target.value as AgeGroup) || undefined }))} className="rounded-full border-2 border-indigo-100 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 outline-none focus:border-indigo-400">
            <option value="">Все группы</option>
            {AGE_GROUPS.map(g => <option key={g.value} value={g.value}>{g.short}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-400"><CalendarIcon className="w-4 h-4" /></span>
            <input type="date" value={filters.trialDate || ''} onChange={e => setFilters(f => ({ ...f, trialDate: e.target.value || undefined }))} className="w-full rounded-full border-2 border-indigo-100 bg-white pl-10 pr-3 py-2.5 text-xs font-medium text-slate-700 outline-none focus:border-indigo-400" />
          </div>
          {hasActiveFilters && (
            <button onClick={() => setFilters({})} className="rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2.5 text-xs font-bold transition active:scale-95">Сброс</button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400 font-medium">Загрузка заявок…</div>
      ) : apps.length === 0 ? (
        <div className="bg-white/70 backdrop-blur rounded-3xl p-8 text-center border border-white shadow-sm space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center"><SparklesIcon className="w-7 h-7" /></div>
          <div>
            <p className="font-bold text-slate-700">Заявок пока нет</p>
            <p className="text-xs text-slate-500 mt-1">{hasActiveFilters ? 'Попробуйте сбросить фильтры' : 'Создайте первую заявку или добавьте демо-данные'}</p>
          </div>
          <div className="flex flex-col gap-2 pt-1">
            <Link to="/applications/new" className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-3 px-5 text-sm font-bold shadow-lg shadow-indigo-500/25 active:scale-95 transition">
              <PlusIcon className="w-4 h-4" />Новая заявка
            </Link>
            {!hasActiveFilters && (
              <button onClick={seed} className="rounded-full bg-amber-100 text-amber-800 py-2.5 px-4 text-xs font-bold hover:bg-amber-200 transition active:scale-95">Заполнить 4 демо-заявки (для проверки)</button>
            )}
          </div>
        </div>
      ) : (
        <ul className="space-y-3">
          {apps.map(a => {
            const bm = branchMeta(a.branch);
            const gm = ageGroupMeta(a.ageGroup);
            return (
              <li key={a.id}>
                <Link to={`/applications/${a.id}/edit`} className="block bg-white/90 backdrop-blur-md rounded-3xl p-4 shadow-md shadow-indigo-500/5 border border-white hover:shadow-lg hover:shadow-indigo-500/10 active:scale-[0.99] transition">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${bm.dot}`} />
                      <div>
                        <div className="font-extrabold text-slate-800 text-base leading-tight">{a.childName || 'Без имени'}, {a.childAge} лет</div>
                        <div className="text-xs text-slate-500 mt-0.5">{a.parentName || 'Родитель не указан'}</div>
                      </div>
                    </div>
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${gm.badge}`}>{gm.short}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${bm.badge}`}>{bm.short}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full"><CalendarIcon className="w-3 h-3 text-indigo-500" />{a.trialDate}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full"><PhoneIcon className="w-3 h-3 text-emerald-500" />{a.parentPhone}</span>
                  </div>
                  {a.comments && <p className="mt-2.5 text-xs text-slate-500 bg-slate-50/80 rounded-2xl px-3 py-2 line-clamp-2">{a.comments}</p>}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}