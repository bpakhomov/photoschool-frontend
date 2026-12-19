import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import { UserIcon, LockIcon } from '../components/Icons';
import LogoImage from '../components/LogoImage';

export default function LoginPage() {
  const [loginValue, setLoginValue] = useState('');
  const [passwordValue, setPasswordValue] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const login = useAuth(s => s.login);
  const user = useAuth(s => s.user);
  const initialized = useAuth(s => s.initialized);
  const nav = useNavigate();

  if (user && initialized) return <Navigate to="/applications" replace />;

  const doLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(loginValue, passwordValue);
      nav('/applications', { replace: true });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка входа');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 relative overflow-hidden">
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-indigo-300/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-pink-300/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-52 h-52 bg-amber-200/40 rounded-full blur-3xl pointer-events-none" />

      <form onSubmit={doLogin} className="relative w-full max-w-sm bg-white/90 backdrop-blur-xl rounded-[2rem] p-7 shadow-2xl shadow-indigo-900/15 border border-white space-y-4">
        <div className="flex flex-col items-center text-center">
          <div className="w-full flex justify-center mb-2 bg-white rounded-2xl p-2 border border-slate-100">
            <LogoImage className="h-12 w-auto max-w-[250px]" />
          </div>
          <h1 className="text-xl font-extrabold text-[#1e2e6e]">Приём и учёт заявок</h1>
          <p className="text-xs text-slate-500 mt-1">ВРОО «Мир искусства» • ФотоШкола</p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5 ml-4">Логин</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500"><UserIcon className="w-5 h-5" /></span>
            <input autoFocus value={loginValue} onChange={e => setLoginValue(e.target.value)} placeholder="login" autoCapitalize="none" autoCorrect="off" spellCheck={false} className="w-full rounded-full border-2 border-indigo-100 bg-white/90 pl-12 pr-4 py-3 text-sm text-slate-800 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 transition" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1.5 ml-4">Пароль</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500"><LockIcon className="w-5 h-5" /></span>
            <input type="password" value={passwordValue} onChange={e => setPasswordValue(e.target.value)} placeholder="••••••" className="w-full rounded-full border-2 border-indigo-100 bg-white/90 pl-12 pr-4 py-3 text-sm text-slate-800 outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 transition" />
          </div>
        </div>

        {error && <div className="rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-4 py-2.5 text-center">{error}</div>}

        <button disabled={busy} className="w-full rounded-full bg-gradient-to-r from-[#1e2e6e] via-indigo-600 to-[#e6007e] text-white py-3.5 font-bold shadow-lg shadow-indigo-900/25 hover:opacity-95 disabled:opacity-60 active:scale-[0.98] transition">
          {busy ? 'Вход…' : 'Войти в систему'}
        </button>

        <p className="text-[11px] text-slate-400 text-center leading-relaxed">
          Логин и пароль выдаёт администратор. Данные отправляются на API.
        </p>
      </form>
    </div>
  );
}