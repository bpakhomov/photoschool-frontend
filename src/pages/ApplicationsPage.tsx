import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { applicationsApi } from '../api/applications';
import { ageGroupsApi } from '../api/ageGroups';
import { authApi } from '../api/auth';
import { branchesApi } from '../api/branches';
import { useAuth } from '../store/authStore';
import type {
  ApiAgeGroup,
  ApiBranch,
  Application,
  ApplicationFilters,
} from '../types/application';
import { STATUS_COLORS, STATUS_LABELS, managerColor } from '../utils/constants';
import { exportApplicationsToExcel } from '../utils/excel';
import { CalendarIcon, DownloadIcon, PhoneIcon, PlusIcon } from '../components/Icons';

const dateTimeFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return dateTimeFormatter.format(date);
}

function wasUpdated(createdAt: string, updatedAt: string): boolean {
  const created = new Date(createdAt).getTime();
  const updated = new Date(updatedAt).getTime();
  if (Number.isNaN(created) || Number.isNaN(updated)) return false;
  return Math.abs(updated - created) > 1000;
}

export default function ApplicationsPage() {
  const user = useAuth(s => s.user);
  const [apps, setApps] = useState<Application[]>([]);
  const [branches, setBranches] = useState<ApiBranch[]>([]);
  const [ageGroups, setAgeGroups] = useState<ApiAgeGroup[]>([]);
  const [managersMap, setManagersMap] = useState<Record<number, string>>({});
  const [filters, setFilters] = useState<ApplicationFilters>({});
  const [loading, setLoading] = useState(true);
  const [exportingId, setExportingId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    applicationsApi
      .list(filters)
      .then(setApps)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Ошибка загрузки заявок'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    branchesApi.list().then(setBranches).catch(() => {});
    ageGroupsApi.list().then(setAgeGroups).catch(() => {});
    if (user?.role === 'master_manager') {
      authApi.listManagers().then(list => {
        const map: Record<number, string> = {};
        list.forEach(m => { map[m.id] = m.name; });
        setManagersMap(map);
      }).catch(() => {});
    }
  }, [user?.role]);

  useEffect(() => {
    load();
  }, [
    filters.branchId,
    filters.ageGroupId,
    filters.trialFrom,
    filters.trialTo,
    filters.createdFrom,
    filters.createdTo,
    filters.status,
  ]);

  const hasActiveFilters = Boolean(
    filters.branchId ||
      filters.ageGroupId ||
      filters.trialFrom ||
      filters.trialTo ||
      filters.createdFrom ||
      filters.createdTo,
  );

  const handleExportToSheets = async (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    setExportingId(id);
    setError('');
    try {
      const updated = await applicationsApi.exportToSheets(id);
      setApps(prev => prev.map(item => (item.id === id ? updated : item)));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Ошибка выгрузки в Google Sheets');
    } finally {
      setExportingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800">Заявки</h2>
          <p className="text-xs text-slate-500">
            Найдено: <span className="font-bold text-indigo-600">{apps.length}</span>
          </p>
        </div>
        {apps.length > 0 && (
          <button
            onClick={() => exportApplicationsToExcel(apps)}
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
              <option key={b.id} value={b.id}>
                {b.name} ({b.code}){!b.isActive ? ' · выкл' : ''}
              </option>
            ))}
          </select>

          <select
            value={filters.ageGroupId || ''}
            onChange={e => setFilters(f => ({ ...f, ageGroupId: e.target.value ? Number(e.target.value) : undefined }))}
            className="rounded-full border-2 border-indigo-100 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 outline-none focus:border-indigo-400"
          >
            <option value="">Все группы</option>
            {ageGroups.map(g => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.code}){!g.isActive ? ' · выкл' : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <div className="text-[10px] font-bold text-slate-500 ml-2 flex items-center gap-1">
            <CalendarIcon className="w-3 h-3 text-indigo-400" />
            Дата пробного (от — до)
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={filters.trialFrom || ''}
              onChange={e => setFilters(f => ({ ...f, trialFrom: e.target.value || undefined }))}
              className="w-full rounded-full border-2 border-indigo-100 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-indigo-400"
            />
            <input
              type="date"
              value={filters.trialTo || ''}
              onChange={e => setFilters(f => ({ ...f, trialTo: e.target.value || undefined }))}
              className="w-full rounded-full border-2 border-indigo-100 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-[10px] font-bold text-slate-500 ml-2 flex items-center gap-1">
            <CalendarIcon className="w-3 h-3 text-emerald-500" />
            Дата создания (от — до)
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={filters.createdFrom || ''}
              onChange={e => setFilters(f => ({ ...f, createdFrom: e.target.value || undefined }))}
              className="w-full rounded-full border-2 border-indigo-100 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-indigo-400"
            />
            <input
              type="date"
              value={filters.createdTo || ''}
              onChange={e => setFilters(f => ({ ...f, createdTo: e.target.value || undefined }))}
              className="w-full rounded-full border-2 border-indigo-100 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        {hasActiveFilters && (
          <button
            onClick={() => setFilters({})}
            className="w-full rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 text-xs font-bold transition active:scale-95"
          >
            Сбросить фильтры
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-4 py-2.5 text-center">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-400 font-medium">Загрузка заявок…</div>
      ) : apps.length === 0 ? (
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
          {apps.map(a => {
            const color = managerColor(a.createdByLogin || a.createdByName || a.createdById);
            const managerName =
              a.createdByName ||
              a.createdByLogin ||
              (a.createdById ? (managersMap[a.createdById] || `#${a.createdById}`) : 'Система');
            return (
              <li key={a.id}>
                <Link
                  to={`/applications/${a.id}/edit`}
                  style={{ backgroundColor: color.bg, borderLeftColor: color.border }}
                  className="block rounded-3xl p-4 border-l-4 shadow-md shadow-indigo-500/5 hover:shadow-lg transition"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="font-extrabold text-slate-800 text-base leading-tight">
                        {a.childName}, {a.childAge} лет
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{a.parentName}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${STATUS_COLORS[a.status] || 'bg-slate-100 text-slate-700'}`}>
                        {STATUS_LABELS[a.status] || a.status}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          a.isExportedToSheets
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {a.isExportedToSheets ? 'В таблице' : 'Не выгружена'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                      {a.branchName}
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-sky-50 text-sky-700">
                      {a.ageGroupName ? `${a.ageGroupName}${a.ageGroup ? ` · ${a.ageGroup}` : ''}` : (a.ageGroup || '—')}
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

                  <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5">
                    <span
                      style={{ backgroundColor: color.badgeBg, color: color.text }}
                      className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full"
                    >
                      <span style={{ backgroundColor: color.dot }} className="w-2 h-2 rounded-full" />
                      Менеджер: {managerName}
                    </span>
                    <div className="flex items-center gap-2">
                      {!a.isExportedToSheets && (
                        <button
                          type="button"
                          disabled={exportingId === a.id}
                          onClick={e => handleExportToSheets(e, a.id)}
                          className="rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-[10px] font-bold px-3 py-1 transition active:scale-95"
                        >
                          {exportingId === a.id ? 'Выгрузка…' : 'Выгрузить'}
                        </button>
                      )}
                      <span className="text-[10px] text-slate-400">#{a.id}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-2 text-[10px] text-slate-500">
                    <span>Создана: {formatDateTime(a.createdAt)}</span>
                    {wasUpdated(a.createdAt, a.updatedAt) && (
                      <span>Обновлена: {formatDateTime(a.updatedAt)}</span>
                    )}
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
