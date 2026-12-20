import { useEffect, useState } from 'react';
import { authApi } from '../api/auth';
import { useAuth } from '../store/authStore';
import type { Role, User } from '../types/user';
import { PlusIcon, TrashIcon, UserIcon, ShieldIcon } from '../components/Icons';
import AdminBranchesTab from '../components/AdminBranchesTab';
import AdminAgeGroupsTab from '../components/AdminAgeGroupsTab';
import MaxLinkModal from '../components/MaxLinkModal';

type AdminTab = 'managers' | 'branches' | 'ageGroups';

interface FormState {
  id?: number;
  login: string;
  name: string;
  password: string;
  role: Role;
  isActive: boolean;
}

const emptyForm: FormState = {
  login: '',
  name: '',
  password: '',
  role: 'manager',
  isActive: true,
};

export default function AdminUsersPage() {
  const me = useAuth(s => s.user);
  const refreshMe = useAuth(s => s.refresh);

  const [tab, setTab] = useState<AdminTab>('managers');
  const [managers, setManagers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [maxTarget, setMaxTarget] = useState<User | null>(null);

  const load = () => {
    setLoading(true);
    authApi.listManagers().then(setManagers).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const masters = managers.filter(m => m.role === 'master_manager').length;
  const simpleManagers = managers.filter(m => m.role === 'manager').length;

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const openCreate = () => { setForm(emptyForm); setError(''); setFormOpen(true); };
  const openEdit = (m: User) => {
    setForm({
      id: m.id,
      login: m.login,
      name: m.name,
      password: '',
      role: m.role,
      isActive: m.isActive,
    });
    setError('');
    setFormOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.id && form.password.length < 8) {
      setError('Пароль должен быть не короче 8 символов');
      return;
    }
    setSaving(true);
    try {
      if (form.id) {
        await authApi.updateManager(form.id, {
          name: form.name,
          role: form.role,
          isActive: form.isActive,
          ...(form.password ? { password: form.password } : {}),
        });
        if (form.id === me?.id) await refreshMe();
        flash('Менеджер обновлён');
      } else {
        await authApi.createManager({
          login: form.login,
          name: form.name,
          password: form.password,
          role: form.role,
        });
        flash('Менеджер создан');
      }
      setFormOpen(false);
      load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (m: User) => {
    if (!window.confirm(`Удалить менеджера «${m.name}» (${m.login})?`)) return;
    try {
      await authApi.deleteManager(m.id);
      load();
      flash('Менеджер удалён');
    } catch (e: unknown) {
      alert(e instanceof Error ? e.message : 'Ошибка удаления');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-xl font-extrabold text-[#1e2e6e]">Админка</h2>
          <p className="text-xs text-slate-500">Управление менеджерами, филиалами и группами</p>
        </div>
        {tab === 'managers' && (
          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#1e2e6e] to-indigo-600 text-white px-4 py-2.5 text-sm font-bold shadow-lg shadow-indigo-900/25 active:scale-95 transition"
          >
            <PlusIcon className="w-4 h-4" />
            Создать
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-1.5 bg-white/80 backdrop-blur-md rounded-full p-1.5 border border-white shadow-sm">
        {(
          [
            { key: 'managers', label: 'Менеджеры' },
            { key: 'branches', label: 'Филиалы' },
            { key: 'ageGroups', label: 'Группы' },
          ] as { key: AdminTab; label: string }[]
        ).map(t => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-full py-2 px-2 text-xs font-bold transition ${
              tab === t.key
                ? 'bg-gradient-to-r from-[#1e2e6e] to-indigo-600 text-white shadow'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'branches' && <AdminBranchesTab />}
      {tab === 'ageGroups' && <AdminAgeGroupsTab />}

      {tab === 'managers' && (
        <>
          <div className="grid grid-cols-3 gap-2">
        <Stat label="Всего" value={managers.length} color="bg-indigo-50 text-indigo-800" />
        <Stat label="Менеджеров" value={simpleManagers} color="bg-emerald-50 text-emerald-800" />
        <Stat label="Админов" value={masters} color="bg-amber-50 text-amber-800" />
      </div>

      {loading ? (
        <div className="text-center py-10 text-slate-400">Загрузка…</div>
      ) : (
        <ul className="space-y-3">
          {managers.map(m => (
            <li key={m.id} className="bg-white/90 backdrop-blur-md rounded-3xl p-4 shadow-md shadow-indigo-900/5 border border-white">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                    m.role === 'master_manager'
                      ? 'bg-gradient-to-tr from-amber-500 to-orange-500 text-white'
                      : 'bg-gradient-to-tr from-indigo-600 to-sky-500 text-white'
                  }`}>
                    {m.role === 'master_manager' ? <ShieldIcon className="w-5 h-5" /> : <UserIcon className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-slate-800 truncate flex items-center gap-2">
                      {m.name}
                      {m.id === me?.id && <span className="text-[10px] font-bold text-indigo-500">это вы</span>}
                    </div>
                    <div className="text-xs text-slate-500 font-mono truncate">{m.login}</div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    m.role === 'master_manager' ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-800'
                  }`}>
                    {m.role === 'master_manager' ? 'АДМИН' : 'МЕНЕДЖЕР'}
                  </span>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                    m.maxLinked ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {m.maxLinked ? 'MAX ✓' : 'MAX —'}
                  </span>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => openEdit(m)}
                  className="flex-1 rounded-full bg-indigo-50 text-indigo-800 py-2 text-xs font-bold hover:bg-indigo-100 active:scale-95 transition"
                >
                  Изменить
                </button>
                <button
                  onClick={() => setMaxTarget(m)}
                  className="flex-1 rounded-full bg-sky-50 text-sky-700 py-2 text-xs font-bold hover:bg-sky-100 active:scale-95 transition"
                >
                  Код MAX
                </button>
                {m.id !== me?.id && (
                  <button
                    onClick={() => remove(m)}
                    className="flex-1 rounded-full bg-rose-50 text-rose-600 py-2 text-xs font-bold hover:bg-rose-100 active:scale-95 transition flex items-center justify-center gap-1"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                    Удалить
                  </button>
                )}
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

      {maxTarget && (
        <MaxLinkModal
          open
          onClose={() => setMaxTarget(null)}
          target={maxTarget}
          isSelf={maxTarget.id === me?.id}
          onUpdated={async () => {
            load();
            if (maxTarget.id === me?.id) await refreshMe();
          }}
        />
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
                {form.id ? 'Редактирование' : 'Новый менеджер'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-100 text-slate-500 font-bold hover:bg-slate-200 active:scale-95 transition"
              >
                ✕
              </button>
            </div>

            {!form.id && (
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Логин *</label>
                <input
                  value={form.login}
                  onChange={e => setForm(f => ({ ...f, login: e.target.value }))}
                  placeholder="например: elena"
                  autoCapitalize="none"
                  className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
                />
                <p className="text-[10px] text-slate-400 ml-2 mt-1">Латиница, цифры, точка, дефис; минимум 3 символа</p>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Имя *</label>
              <input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="Елена"
                className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">
                Пароль {form.id ? '(пусто — не менять)' : '*'}
              </label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                placeholder="минимум 8 символов"
                className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Роль *</label>
              <select
                value={form.role}
                disabled={form.id === me?.id}
                onChange={e => setForm(f => ({ ...f, role: e.target.value as Role }))}
                className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition disabled:opacity-60"
              >
                <option value="manager">Менеджер</option>
                <option value="master_manager">Администратор (master_manager)</option>
              </select>
            </div>

            {form.id && (
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 ml-1">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}
                  className="rounded"
                />
                Активен
              </label>
            )}

            {error && (
              <div className="rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-4 py-2.5 text-center">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="flex-1 rounded-full bg-white border-2 border-slate-200 text-slate-600 py-3 font-bold text-sm hover:bg-slate-50 active:scale-95 transition"
              >
                Отмена
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-full bg-gradient-to-r from-[#1e2e6e] via-indigo-600 to-[#e6007e] text-white py-3 font-bold text-sm shadow-lg shadow-indigo-900/25 disabled:opacity-50 active:scale-95 transition"
              >
                {saving ? 'Сохранение…' : 'Сохранить'}
              </button>
            </div>
          </form>
        </div>
      )}
        </>
      )}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className={`rounded-2xl px-2 py-2.5 text-center ${color}`}>
      <div className="text-lg font-extrabold leading-none">{value}</div>
      <div className="text-[10px] font-semibold opacity-80 mt-1">{label}</div>
    </div>
  );
}