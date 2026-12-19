import { useEffect, useState } from 'react';
import { branchesApi } from '../api/branches';
import type { ApiBranch } from '../types/application';
import { PlusIcon, TrashIcon } from './Icons';

interface BranchFormState {
  id?: number;
  code: string;
  name: string;
  sheetName: string;
  address: string;
  phone: string;
  description: string;
  isActive: boolean;
}

const emptyForm: BranchFormState = {
  code: '',
  name: '',
  sheetName: '',
  address: '',
  phone: '',
  description: '',
  isActive: true,
};

export default function AdminBranchesTab() {
  const [branches, setBranches] = useState<ApiBranch[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<BranchFormState>(emptyForm);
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
    branchesApi
      .list(false)
      .then(setBranches)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Ошибка загрузки филиалов'))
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

  const openEdit = (b: ApiBranch) => {
    setForm({
      id: b.id,
      code: b.code,
      name: b.name,
      sheetName: b.sheetName,
      address: b.address || '',
      phone: b.phone || '',
      description: b.description || '',
      isActive: b.isActive,
    });
    setError('');
    setFormOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim()) { setError('Укажите код филиала'); return; }
    if (!form.name.trim()) { setError('Укажите название филиала'); return; }
    if (!form.sheetName.trim()) { setError('Укажите название в Google Sheets'); return; }
    setError('');
    setSaving(true);
    try {
      const payload = {
        code: form.code.trim(),
        name: form.name.trim(),
        sheetName: form.sheetName.trim(),
        address: form.address.trim() || null,
        phone: form.phone.trim() || null,
        description: form.description.trim() || null,
        isActive: form.isActive,
      };
      if (form.id) {
        await branchesApi.update(form.id, payload);
        flash('Филиал обновлён');
      } else {
        await branchesApi.create(payload);
        flash('Филиал создан');
      }
      setFormOpen(false);
      load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (b: ApiBranch) => {
    setError('');
    try {
      await branchesApi.update(b.id, {
        code: b.code,
        name: b.name,
        sheetName: b.sheetName,
        address: b.address ?? null,
        phone: b.phone ?? null,
        description: b.description ?? null,
        isActive: !b.isActive,
      });
      flash(!b.isActive ? 'Филиал активирован' : 'Филиал деактивирован');
      load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка обновления статуса');
    }
  };

  const remove = async (b: ApiBranch) => {
    if (!window.confirm(`Удалить филиал «${b.name}» (${b.code})?`)) return;
    setError('');
    try {
      await branchesApi.remove(b.id);
      flash('Филиал удалён');
      load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка удаления');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs text-slate-500">
          Всего: <span className="font-bold text-indigo-600">{branches.length}</span>
        </p>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#1e2e6e] to-indigo-600 text-white px-4 py-2 text-xs font-bold shadow-md shadow-indigo-900/20 active:scale-95 transition"
        >
          <PlusIcon className="w-4 h-4" />
          Создать филиал
        </button>
      </div>

      {error && !formOpen && (
        <div className="rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-4 py-2.5 text-center">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-10 text-slate-400">Загрузка…</div>
      ) : branches.length === 0 ? (
        <div className="bg-white/70 rounded-3xl p-8 text-center text-sm text-slate-500 border border-white">
          Филиалов пока нет
        </div>
      ) : (
        <ul className="space-y-3">
          {branches.map(b => (
            <li key={b.id} className="bg-white/90 backdrop-blur-md rounded-3xl p-4 shadow-md shadow-indigo-900/5 border border-white">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-slate-800 flex items-center gap-2 flex-wrap">
                    <span>{b.name}</span>
                    <span className="font-mono text-[11px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">
                      код: {b.code}
                    </span>
                    <span className="text-[11px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                      Sheets: {b.sheetName}
                    </span>
                  </div>
                  {b.address && <div className="text-xs text-slate-500 mt-1">{b.address}</div>}
                  {b.phone && <div className="text-xs text-slate-500 font-mono mt-0.5">{b.phone}</div>}
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                    b.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {b.isActive ? 'АКТИВЕН' : 'ВЫКЛЮЧЕН'}
                </span>
              </div>

              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => openEdit(b)}
                  className="flex-1 rounded-full bg-indigo-50 text-indigo-800 py-2 text-xs font-bold hover:bg-indigo-100 active:scale-95 transition"
                >
                  Изменить
                </button>
                <button
                  onClick={() => toggleActive(b)}
                  className={`flex-1 rounded-full py-2 text-xs font-bold active:scale-95 transition ${
                    b.isActive
                      ? 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  {b.isActive ? 'Деактивировать' : 'Активировать'}
                </button>
                <button
                  onClick={() => remove(b)}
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
                {form.id ? 'Редактирование филиала' : 'Новый филиал'}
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
              <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Код филиала *</label>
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
                placeholder="Некст"
                className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Название в Google Sheets *</label>
              <input
                value={form.sheetName}
                onChange={e => setForm(f => ({ ...f, sheetName: e.target.value }))}
                placeholder="например: Дзерж"
                className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Адрес</label>
              <input
                value={form.address}
                onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                placeholder="Волгоград, …"
                className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Телефон</label>
              <input
                value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="+79000000000"
                className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm font-mono outline-none focus:border-indigo-600 transition"
              />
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
              Активен (доступен в форме заявки)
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
