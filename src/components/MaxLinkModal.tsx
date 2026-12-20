import { useState } from 'react';
import { authApi } from '../api/auth';
import type { User } from '../types/user';

interface MaxLinkModalProps {
  open: boolean;
  onClose: () => void;
  target: User;
  isSelf: boolean;
  onUpdated: () => Promise<void> | void;
}

export default function MaxLinkModal({
  open,
  onClose,
  target,
  isSelf,
  onUpdated,
}: MaxLinkModalProps) {
  const [token, setToken] = useState<{ code: string; expiresAt: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const requestCode = async () => {
    setBusy(true);
    setError('');
    setCopied(false);
    try {
      const res = isSelf
        ? await authApi.createOwnMaxLinkToken()
        : await authApi.createManagerMaxLinkToken(target.id);
      setToken({ code: res.code, expiresAt: res.expiresAt });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка получения кода');
    } finally {
      setBusy(false);
    }
  };

  const unlink = async () => {
    if (!window.confirm(`Отвязать MAX для «${target.name}»?`)) return;
    setBusy(true);
    setError('');
    try {
      if (isSelf) await authApi.unlinkOwnMax();
      else await authApi.unlinkManagerMax(target.id);
      setToken(null);
      await onUpdated();
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка отвязки MAX');
    } finally {
      setBusy(false);
    }
  };

  const copyCommand = async () => {
    if (!token) return;
    try {
      await navigator.clipboard.writeText(`/link ${token.code}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const expiresLabel = token
    ? new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' }).format(
        new Date(token.expiresAt),
      )
    : '';

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
      onClick={() => !busy && onClose()}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-sm bg-white rounded-[2rem] p-6 shadow-2xl border border-white space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-lg text-[#1e2e6e]">Привязка MAX</h3>
            <p className="text-xs text-slate-500">{target.name} ({target.login})</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 text-slate-500 font-bold hover:bg-slate-200 transition"
          >
            ✕
          </button>
        </div>

        <div className={`rounded-2xl px-4 py-2.5 text-xs font-bold ${
          target.maxLinked ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
        }`}>
          Статус: {target.maxLinked ? 'MAX привязан' : 'MAX не привязан'}
        </div>

        {token && (
          <div className="rounded-2xl bg-indigo-50 border border-indigo-100 p-4 space-y-2">
            <div className="text-xs text-indigo-800">
              Отправьте боту в MAX команду:
            </div>
            <div className="font-mono text-xs bg-white rounded-xl px-3 py-2 break-all text-slate-800 border border-indigo-100">
              /link {token.code}
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-indigo-600">Действует до {expiresLabel}</span>
              <button
                type="button"
                onClick={copyCommand}
                className="rounded-full bg-indigo-600 text-white px-3 py-1 text-[11px] font-bold hover:bg-indigo-700 transition"
              >
                {copied ? 'Скопировано!' : 'Скопировать'}
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-4 py-2.5 text-center">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={requestCode}
            className="w-full rounded-full bg-gradient-to-r from-[#1e2e6e] to-indigo-600 text-white py-3 text-sm font-bold shadow-md disabled:opacity-50 active:scale-95 transition"
          >
            {busy ? 'Загрузка…' : 'Получить код привязки'}
          </button>
          {target.maxLinked && (
            <button
              type="button"
              disabled={busy}
              onClick={unlink}
              className="w-full rounded-full bg-rose-50 text-rose-600 py-2.5 text-xs font-bold hover:bg-rose-100 disabled:opacity-50 transition"
            >
              Отвязать MAX
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
