import { useEffect, useState } from 'react';
import { authApi } from '../api/auth';
import { useAuth } from '../store/authStore';
import type { Role, User } from '../types/user';
import { PlusIcon, TrashIcon, UserIcon, ShieldIcon } from '../components/Icons';

interface FormState { id?: string; login: string; name: string; password: string; role: Role; }
const emptyForm: FormState = { login: '', name: '', password: '', role: 'manager' };

export default function AdminUsersPage() {
  const me = useAuth(s => s.user);
  const refresh = useAuth(s => s.refresh);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const load = () => { setLoading(true); authApi.listUsers().then(setUsers).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const managers = users.filter(u => u.role === 'manager').length;
  const admins = users.filter(u => u.role === 'admin').length;

  const openCreate = () => { setForm(emptyForm); setError(''); setFormOpen(true); };
  const openEdit = (u: User) => { setForm({ id: u.id, login: u.login, name: u.name, password: '', role: u.role }); setError(''); setFormOpen(true); };
  const flash = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (!form.id && form.password.length < 6) { setError('Пароль должен быть не короче 6 символов'); return; }
    setSaving(true);
    try {
      if (form.id) {
        await authApi.updateUser(form.id, { login: form.login, name: form.name, role: form.role, ...(form.password ? { password: form.password } : {}) });
        if (form.id === me?.id) await refresh();
        flash('Пользователь обновлён');
      } else {
        await authApi.createUser({ login: form.login, name: form.name, password: form.password, role: form.role });
        flash('Пользователь создан');
      }
      setFormOpen(false); load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка сохранения');
    } finally { setSaving(false); }
  };

  const remove = async (u: User) => {
    if (!window.confirm(`Удалить пользователя «${u.name}» (${u.login})?`)) return;
    try { await authApi.deleteUser(u.id); load(); flash('Пользователь удалён'); }
    catch (e: unknown) { alert(e instanceof Error ? e.message : 'Ошибка удаления'); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-xl font-extrabold text-[#1e2e6e]">Админка</h2>
          <p className="text-xs text-slate-500">Учётные записи менеджеров и администраторов</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#1e2e6e] to-indigo-600 text-white px-4 py-2.5 text-sm font-bold shadow-lg shadow-indigo-900/25 active:scale-95 transition">
          <PlusIcon className="w-4 h-4" />Создать
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Всего" value={users.length} color="bg-indigo-50 text-indigo-800" />
        <Stat label="Менеджеров" value={managers} color="bg-emerald-50 text-emerald-800" />
        <Stat label="Админов" value={admins} color="bg-amber-50 text-amber-800" />
      </div>

      {loading ? <div className="text-center py-10 text-slate-400">Загрузка…</div> : (
        <ul className="space-y-3">
          {users.map(u => (
            <li key={u.id} className="bg-white/90 backdrop-blur-md rounded-3xl p-4 shadow-md shadow-indigo-900/5 border border-white">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${u.role === 'admin' ? 'bg-gradient-to-tr from-amber-500 to-orange-500 text-white' : 'bg-gradient-to-tr from-indigo-600 to-sky-500 text-white'}`}>
                    {u.role === 'admin' ? <ShieldIcon className="w-5 h-5" /> : <UserIcon className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-slate-800 truncate flex items-center gap-2">{u.name}{u.id === me?.id && <span className="text-[10px] font-bold text-indigo-500">это вы</span>}</div>
                    <div className="text-xs text-slate-500 font-mono truncate">{u.login}</div>
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${u.role === 'admin' ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-800'}`}>
                  {u.role === 'admin' ? 'АДМИН' : 'МЕНЕДЖЕР'}
                </span>
              </div>
              <div className="flex gap-2 mt-3">
                <button onClick={() => openEdit(u)} className="flex-1 rounded-full bg-indigo-50 text-indigo-800 py-2 text-xs font-bold hover:bg-indigo-100 active:scale-95 transition">Изменить</button>
                {u.id !== me?.id && (
                  <button onClick={() => remove(u)} className="flex-1 rounded-full bg-rose-50 text-rose-600 py-2 text-xs font-bold hover:bg-rose-100 active:scale-95 transition flex items-center justify-center gap-1">
                    <TrashIcon className="w-3.5 h-3.5" />Удалить
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {toast && <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-30 rounded-full bg-emerald-600 text-white text-xs font-bold px-4 py-2.5 shadow-lg">{toast}</div>}

      {formOpen && (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={() => !saving && setFormOpen(false)}>
          <form onSubmit={submit} onClick={e => e.stopPropagation()} className="w-full max-w-md bg-white rounded-[2rem] p-6 shadow-2xl border border-white space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-[#1e2e6e]">{form.id ? 'Редактирование' : 'Новый пользователь'}</h3>
              <button type="button" onClick={() => setFormOpen(false)} className="w-9 h-9 rounded-full bg-slate-100 text-slate-500 font-bold hover:bg-slate-200 active:scale-95 transition">✕</button>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Логин *</label>
              <input value={form.login} onChange={e => setForm(f => ({ ...f, login: e.target.value }))} placeholder="например: elena" autoCapitalize="none" className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition" />
              <p className="text-[10px] text-slate-400 ml-2 mt-1">Латиница, цифры, точка, дефис; минимум 3 символа</p>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Имя *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Елена" className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Пароль {form.id ? '(пусто — не менять)' : '*'}</label>
              <input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="минимум 6 символов" className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Роль *</label>
              <select value={form.role} disabled={form.id === me?.id} onChange={e => setForm(f => ({ ...f, role: e.target.value as Role }))} className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition disabled:opacity-60">
                <option value="manager">Менеджер</option>
                <option value="admin">Администратор (мастер)</option>
              </select>
            </div>
            {error && <div className="rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-4 py-2.5 text-center">{error}</div>}
            <div className="flex gap-3 pt-1">
              <button type="button" onClick={() => setFormOpen(false)} className="flex-1 rounded-full bg-white border-2 border-slate-200 text-slate-600 py-3 font-bold text-sm hover:bg-slate-50 active:scale-95 transition">Отмена</button>
              <button type="submit" disabled={saving} className="flex-1 rounded-full bg-gradient-to-r from-[#1e2e6e] via-indigo-600 to-[#e6007e] text-white py-3 font-bold text-sm shadow-lg shadow-indigo-900/25 disabled:opacity-50 active:scale-95 transition">
                {saving ? 'Сохранение…' : 'Сохранить'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className={`rounded-2xl px-3 py-2.5 text-center ${color}`}>
      <div className="text-lg font-extrabold leading-none">{value}</div>
      <div className="text-[10px] font-semibold opacity-80 mt-1">{label}</div>
    </div>
  );
}