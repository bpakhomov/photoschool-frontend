import { useEffect, useState } from 'react';
import { ageGroupsApi } from '../api/ageGroups';
import type { ApiAgeGroup } from '../types/application';
import { PlusIcon, TrashIcon } from './Icons';

interface AgeGroupFormState {
  id?: number;
  code: string;
  name: string;
  minAge: string;
  maxAge: string;
  description: string;
  isActive: boolean;
}

const emptyForm: AgeGroupFormState = {
  code: '',
  name: '',
  minAge: '',
  maxAge: '',
  description: '',
  isActive: true,
};

export default function AdminAgeGroupsTab() {
  const [groups, setGroups] = useState<ApiAgeGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<AgeGroupFormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const load = () => {
    setLoading(true);
    setError('');
    ageGroupsApi
      .list(false)
      .then(setGroups)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Ошибка загрузки групп'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setError('');
    setFormOpen(true);
  };

  const openEdit = (g: ApiAgeGroup) => {
    setForm({
      id: g.id,
      code: g.code,
      name: g.name,
      minAge: g.minAge !== null ? String(g.minAge) : '',
      maxAge: g.maxAge !== null ? String(g.maxAge) : '',
      description: g.description || '',
      isActive: g.isActive,
    });
    setError('');
    setFormOpen(true);
  };

  const parseAge = (value: string): number | null => {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const num = Number(trimmed);
    return Number.isInteger(num) ? num : NaN;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim()) { setError('Укажите код возрастной группы'); return; }
    if (!form.name.trim()) { setError('Укажите название возрастной группы'); return; }
    const minAge = parseAge(form.minAge);
    const maxAge = parseAge(form.maxAge);
    if (Number.isNaN(minAge) || Number.isNaN(maxAge)) {
      setError('Возраст должен быть целым числом');
      return;
    }
    if (minAge !== null && maxAge !== null && minAge > maxAge) {
      setError('Минимальный возраст не может быть больше максимального');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const payload = {
        code: form.code.trim(),
        name: form.name.trim(),
        minAge,
        maxAge,
        description: form.description.trim() || null,
        isActive: form.isActive,
      };
      if (form.id) {
        await ageGroupsApi.update(form.id, payload);
        flash('Группа обновлена');
      } else {
        await ageGroupsApi.create(payload);
        flash('Группа создана');
      }
      setFormOpen(false);
      load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (g: ApiAgeGroup) => {
    setError('');
    try {
      await ageGroupsApi.update(g.id, {
        code: g.code,
        name: g.name,
        minAge: g.minAge,
        maxAge: g.maxAge,
        description: g.description ?? null,
        isActive: !g.isActive,
      });
      flash(!g.isActive ? 'Группа активирована' : 'Группа деактивирована');
      load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка обновления статуса');
    }
  };

  const remove = async (g: ApiAgeGroup) => {
    if (!window.confirm(`Удалить возрастную группу «${g.name}» (${g.code})?`)) return;
    setError('');
    try {
      await ageGroupsApi.remove(g.id);
      flash('Группа удалена');
      load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка удаления');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs text-slate-500">
          Всего: <span className="font-bold text-indigo-600">{groups.length}</span>
        </p>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#1e2e6e] to-indigo-600 text-white px-4 py-2 text-xs font-bold shadow-md shadow-indigo-900/20 active:scale-95 transition"
        >
          <PlusIcon className="w-4 h-4" />
          Создать группу
        </button>
      </div>

      {error && !formOpen && (
        <div className="rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-4 py-2.5 text-center">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-10 text-slate-400">Загрузка…</div>
      ) : groups.length === 0 ? (
        <div className="bg-white/70 rounded-3xl p-8 text-center text-sm text-slate-500 border border-white">
          Возрастных групп пока нет
        </div>
      ) : (
        <ul className="space-y-3">
          {groups.map(g => (
            <li key={g.id} className="bg-white/90 backdrop-blur-md rounded-3xl p-4 shadow-md shadow-indigo-900/5 border border-white">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-slate-800 flex items-center gap-2 flex-wrap">
                    <span>{g.name}</span>
                    <span className="font-mono text-[11px] bg-sky-50 text-sky-700 px-2 py-0.5 rounded-full">
                      код: {g.code}
                    </span>
                  </div>
                  {(g.minAge !== null || g.maxAge !== null) && (
                    <div className="text-xs text-slate-500 mt-1">
                      Возраст: {g.minAge ?? '—'}–{g.maxAge ?? '—'} лет
                    </div>
                  )}
                  {g.description && <div className="text-xs text-slate-500 mt-0.5">{g.description}</div>}
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                    g.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {g.isActive ? 'АКТИВНА' : 'ВЫКЛЮЧЕНА'}
                </span>
              </div>

              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => openEdit(g)}
                  className="flex-1 rounded-full bg-indigo-50 text-indigo-800 py-2 text-xs font-bold hover:bg-indigo-100 active:scale-95 transition"
                >
                  Изменить
                </button>
                <button
                  onClick={() => toggleActive(g)}
                  className={`flex-1 rounded-full py-2 text-xs font-bold active:scale-95 transition ${
                    g.isActive
                      ? 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  {g.isActive ? 'Деактивировать' : 'Активировать'}
                </button>
                <button
                  onClick={() => remove(g)}
                  className="rounded-full bg-rose-50 text-rose-600 px-3 py-2 text-xs font-bold hover:bg-rose-100 active:scale-95 transition"
                  title="Удалить"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {toast && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-30 rounded-full bg-emerald-600 text-white text-xs font-bold px-4 py-2.5 shadow-lg">
          {toast}
        </div>
      )}

      {formOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end sm:items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
          onClick={() => !saving && setFormOpen(false)}
        >
          <form
            onSubmit={submit}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-[2rem] p-6 shadow-2xl border border-white space-y-4 max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-[#1e2e6e]">
                {form.id ? 'Редактирование группы' : 'Новая возрастная группа'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-100 text-slate-500 font-bold hover:bg-slate-200 transition"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Код группы *</label>
              <input
                value={form.code}
                onChange={e => setForm(f => ({ ...f, code: e.target.value }))}
                placeholder="например: 2"
                className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm font-mono outline-none focus:border-indigo-600 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Название *</label>
              <input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Средняя (7-12 лет)"
                className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Мин. возраст</label>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={form.minAge}
                  onChange={e => setForm(f => ({ ...f, minAge: e.target.value }))}
                  placeholder="7"
                  className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Макс. возраст</label>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={form.maxAge}
                  onChange={e => setForm(f => ({ ...f, maxAge: e.target.value }))}
                  placeholder="12"
                  className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Описание</label>
              <textarea
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                rows={2}
                className="w-full rounded-3xl border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition resize-none"
              />
            </div>

            <label className="flex items-center gap-2.5 ml-1 text-xs font-bold text-slate-700">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
                className="w-4 h-4 accent-indigo-600"
              />
              Активна (доступна в форме заявки)
            </label>

            {error && (
              <div className="rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-4 py-2.5 text-center">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="flex-1 rounded-full bg-white border-2 border-slate-200 text-slate-600 py-3 font-bold text-sm hover:bg-slate-50 transition"
              >
                Отмена
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-full bg-gradient-to-r from-[#1e2e6e] via-indigo-600 to-[#e6007e] text-white py-3 font-bold text-sm shadow-lg disabled:opacity-50 transition"
              >
                {saving ? 'Сохранение…' : 'Сохранить'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
