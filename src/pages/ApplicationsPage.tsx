import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { applicationsApi } from '../api/applications';
import { authApi } from '../api/auth';
import { useAuth } from '../store/authStore';
import type { Application, ApplicationFilters, ApiBranch } from '../types/application';
import {
  AGE_GROUPS,
  STATUS_COLORS,
  STATUS_LABELS,
  ageGroupLabel,
  branchShortByName,
  branchDisplayName,
  managerColor,
  parseAgeGroupCode,
} from '../utils/constants';
import { exportApplicationsToExcel } from '../utils/excel';
import { CalendarIcon, DownloadIcon, PhoneIcon, PlusIcon } from '../components/Icons';

export default function ApplicationsPage() {
  const user = useAuth(s => s.user);
  const [apps, setApps] = useState<Application[]>([]);
  const [branches, setBranches] = useState<ApiBranch[]>([]);
  const [managersMap, setManagersMap] = useState<Record<number, string>>({});
  const [filters, setFilters] = useState<ApplicationFilters>({});
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    applicationsApi.list().then(setApps).finally(() => setLoading(false));
  };

  useEffect(() => {
    applicationsApi.listBranches().then(setBranches).catch(() => {});
    if (user?.role === 'master_manager') {
      authApi.listManagers().then(list => {
        const map: Record<number, string> = {};
        list.forEach(m => { map[m.id] = m.name; });
        setManagersMap(map);
      }).catch(() => {});
    }
    load();
  }, [user?.role]);

  const visibleApps = apps.filter(a => {
    if (filters.branchId && a.branchId !== filters.branchId) return false;
    if (filters.ageGroupKey && parseAgeGroupCode(a.ageGroup) !== filters.ageGroupKey) return false;
    if (filters.trialDate && (a.trialDate || '') !== filters.trialDate) return false;
    return true;
  });

  const hasActiveFilters = Boolean(filters.branchId || filters.ageGroupKey || filters.trialDate);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800">Заявки</h2>
          <p className="text-xs text-slate-500">
            Найдено: <span className="font-bold text-indigo-600">{visibleApps.length}</span>
          </p>
        </div>
        {visibleApps.length > 0 && (
          <button
            onClick={() => exportApplicationsToExcel(visibleApps)}
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2.5 text-sm font-bold shadow-lg shadow-emerald-500/25 active:scale-95 transition"
          >
            <DownloadIcon className="w-4 h-4" />Excel
          </button>
        )}
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-3xl p-4 shadow-lg shadow-indigo-500/5 border border-white space-y-3">
        <div className="grid grid-cols-2 gap-2.5">
          <select
            value={filters.branchId || ''}
            onChange={e => setFilters(f => ({ ...f, branchId: e.target.value ? Number(e.target.value) : undefined }))}
            className="rounded-full border-2 border-indigo-100 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 outline-none focus:border-indigo-400"
          >
            <option value="">Все филиалы</option>
            {branches.map(b => (
              <option key={b.id} value={b.id}>{branchDisplayName(b.name)}</option>
            ))}
          </select>

          <select
            value={filters.ageGroupKey || ''}
            onChange={e => setFilters(f => ({ ...f, ageGroupKey: (e.target.value as any) || undefined }))}
            className="rounded-full border-2 border-indigo-100 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 outline-none focus:border-indigo-400"
          >
            <option value="">Все группы</option>
            {AGE_GROUPS.map(g => <option key={g.key} value={g.key}>{g.short}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-400">
              <CalendarIcon className="w-4 h-4" />
            </span>
            <input
              type="date"
              value={filters.trialDate || ''}
              onChange={e => setFilters(f => ({ ...f, trialDate: e.target.value || undefined }))}
              className="w-full rounded-full border-2 border-indigo-100 bg-white pl-10 pr-3 py-2.5 text-xs font-medium text-slate-700 outline-none focus:border-indigo-400"
            />
          </div>
          {hasActiveFilters && (
            <button
              onClick={() => setFilters({})}
              className="rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2.5 text-xs font-bold transition active:scale-95"
            >
              Сброс
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400 font-medium">Загрузка заявок…</div>
      ) : visibleApps.length === 0 ? (
        <div className="bg-white/70 backdrop-blur rounded-3xl p-8 text-center border border-white shadow-sm space-y-4">
          <p className="font-bold text-slate-700">Заявок нет</p>
          <Link
            to="/applications/new"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-3 px-5 text-sm font-bold shadow-lg shadow-indigo-500/25 active:scale-95 transition"
          >
            <PlusIcon className="w-4 h-4" />Новая заявка
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {visibleApps.map(a => {
            const color = managerColor(a.createdById);
            const managerName = a.createdById ? (managersMap[a.createdById] || `#${a.createdById}`) : 'Система';
            const groupKey = parseAgeGroupCode(a.ageGroup);
            return (
              <li key={a.id}>
                <Link
                  to={`/applications/${a.id}/edit`}
                  className={`block ${color.bg} rounded-3xl p-4 border-l-4 ${color.border} shadow-md shadow-indigo-500/5 hover:shadow-lg transition`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="font-extrabold text-slate-800 text-base leading-tight">
                        {a.childName}, {a.childAge} лет
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{a.parentName}</div>
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${STATUS_COLORS[a.status] || 'bg-slate-100 text-slate-700'}`}>
                      {STATUS_LABELS[a.status] || a.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                      {branchShortByName(a.branchName)}
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-sky-50 text-sky-700">
                      {groupKey ? (a.ageGroup.includes('.') ? `${ageGroupLabel(groupKey)} · ${a.ageGroup}` : ageGroupLabel(groupKey)) : a.ageGroup}
                    </span>
                    {a.trialDate && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-white/70 px-2.5 py-1 rounded-full">
                        <CalendarIcon className="w-3 h-3 text-indigo-500" />{a.trialDate}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 bg-white/70 px-2.5 py-1 rounded-full">
                      <PhoneIcon className="w-3 h-3 text-emerald-500" />{a.parentPhone}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-2.5">
                    <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full ${color.badge}`}>
                      <span className={`w-2 h-2 rounded-full ${color.dot}`} />
                      Менеджер: {managerName}
                    </span>
                    <span className="text-[10px] text-slate-400">#{a.id}</span>
                  </div>

                  {a.comment && (
                    <p className="mt-2 text-xs text-slate-600 bg-white/60 rounded-2xl px-3 py-2 line-clamp-2">
                      {a.comment}
                    </p>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}


