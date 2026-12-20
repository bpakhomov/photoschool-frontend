import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/authStore';
import { ListIcon, PlusIcon, LogoutIcon, ShieldIcon } from './Icons';
import HelpModal from './HelpModal';
import LogoImage from './LogoImage';
import MaxLinkModal from './MaxLinkModal';

export default function Layout() {
  const { user, logout, refresh } = useAuth();
  const nav = useNavigate();
  const [helpOpen, setHelpOpen] = useState(false);
  const [maxOpen, setMaxOpen] = useState(false);
  const isAdmin = user?.role === 'master_manager';

  return (
    <div className="flex flex-col min-h-screen pb-28">
      <header className="sticky top-0 z-20 px-4 pt-4 pb-2">
        <div className="max-w-xl mx-auto bg-white/85 backdrop-blur-md border border-white/70 shadow-lg shadow-indigo-900/10 rounded-[1.75rem] px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <LogoImage className="h-9 w-auto max-w-[190px] sm:max-w-[230px] shrink-0" />
            <div className="min-w-0 hidden sm:flex flex-col border-l border-slate-200 pl-3">
              <div className="text-[11px] font-semibold text-indigo-500 truncate flex items-center gap-1.5">
                {user?.name} • общая база
                {isAdmin && <span className="rounded-full bg-amber-100 text-amber-800 text-[9px] font-bold px-1.5 py-0.5">АДМИН</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="sm:hidden text-[11px] font-bold text-slate-700 max-w-[70px] truncate">{user?.name}</div>
            <button
              onClick={() => setMaxOpen(true)}
              className={`rounded-full px-2.5 py-1.5 text-[11px] font-bold transition active:scale-95 ${
                user?.maxLinked
                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'bg-sky-50 text-sky-700 hover:bg-sky-100'
              }`}
              title="Привязка MAX-бота"
            >
              MAX
            </button>
            <button onClick={() => setHelpOpen(true)} className="w-9 h-9 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-sm transition active:scale-95" title="Инструкция">?</button>
            <button onClick={async () => { await logout(); nav('/login'); }} className="flex items-center gap-1.5 rounded-full bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 px-3 py-1.5 text-xs font-semibold transition active:scale-95">
              <LogoutIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Выйти</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-2 max-w-xl w-full mx-auto">
        <Outlet />
      </main>

      <nav className="fixed bottom-4 left-0 right-0 z-20 px-4 pointer-events-none">
        <div className="max-w-xl mx-auto pointer-events-auto bg-white/90 backdrop-blur-md border border-white/80 shadow-xl shadow-indigo-900/15 rounded-full p-1.5 flex items-center gap-1.5">
          <NavLink to="/applications" end className={({ isActive }) => `flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-full text-sm font-semibold transition-all ${isActive ? 'bg-gradient-to-r from-[#1e2e6e] via-indigo-600 to-sky-500 text-white shadow-md shadow-indigo-900/25' : 'text-slate-600 hover:bg-slate-100'}`}>
            <ListIcon className="w-4 h-4" />Заявки
          </NavLink>
          <NavLink to="/applications/new" className={({ isActive }) => `flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-full text-sm font-semibold transition-all ${isActive ? 'bg-gradient-to-r from-[#e6007e] to-orange-500 text-white shadow-md shadow-pink-500/25' : 'text-slate-600 hover:bg-slate-100'}`}>
            <PlusIcon className="w-4 h-4" />Новая
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => `flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-full text-sm font-semibold transition-all ${isActive ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/25' : 'text-slate-600 hover:bg-slate-100'}`}>
              <ShieldIcon className="w-4 h-4" />Админка
            </NavLink>
          )}
        </div>
      </nav>

      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} userName={user?.name} />
      {user && (
        <MaxLinkModal
          open={maxOpen}
          onClose={() => setMaxOpen(false)}
          target={user}
          isSelf
          onUpdated={refresh}
        />
      )}
    </div>
  );
}