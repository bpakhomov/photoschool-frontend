import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { applicationsApi } from '../api/applications';
import type { ApplicationInput, Branch, AgeGroup } from '../types/application';
import { BRANCHES, AGE_GROUPS, AGE_LIMITS, AGES } from '../utils/constants';
import { CalendarIcon, TrashIcon } from '../components/Icons';

const empty: ApplicationInput = {
  branch: 'next', parentName: '', parentPhone: '', childName: '',
  childAge: 10, ageGroup: 'middle', trialDate: '', comments: '',
};

function dateOffset(days: number): string {
  const d = new Date(); d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function normalizePhone(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 11 && (digits.startsWith('7') || digits.startsWith('9'))) {
    digits = '8' + digits.slice(1);
  }
  return digits.slice(0, 11);
}

export default function ApplicationFormPage({ mode }: { mode: 'create' | 'edit' }) {
  const { id } = useParams();
  const nav = useNavigate();
  const [form, setForm] = useState<ApplicationInput>(empty);
  const [loading, setLoading] = useState(mode === 'edit');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (mode === 'edit' && id) {
      applicationsApi.list({}).then(list => {
        const found = list.find(a => a.id === id);
        if (found) setForm({
          branch: found.branch, parentName: found.parentName, parentPhone: found.parentPhone,
          childName: found.childName, childAge: found.childAge, ageGroup: found.ageGroup,
          trialDate: found.trialDate, comments: found.comments,
        });
      }).finally(() => setLoading(false));
    }
  }, [mode, id]);

  const set = <K extends keyof ApplicationInput>(k: K, v: ApplicationInput[K]) =>
    setForm(f => ({ ...f, [k]: v }));

  const onAgeChange = (age: number) => {
    setForm(f => {
      const next = { ...f, childAge: age };
      if (age >= AGE_LIMITS.middle.min && age <= AGE_LIMITS.middle.max) next.ageGroup = 'middle';
      else if (age >= AGE_LIMITS.senior.min && age <= AGE_LIMITS.senior.max) next.ageGroup = 'senior';
      return next;
    });
  };

  const validate = (): string | null => {
    if (!form.parentPhone || !/^8\d{10}$/.test(form.parentPhone)) return 'Телефон родителя должен быть в формате 89000000000';
    if (!form.childAge || form.childAge < 7 || form.childAge > 18) return 'Выберите возраст ученика (7–18 лет)';
    if (!form.trialDate) return 'Укажите желаемую дату пробного занятия';
    return null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError(''); setSaving(true);
    try {
      if (mode === 'create') await applicationsApi.create(form);
      else if (id) await applicationsApi.update(id, form);
      nav('/applications');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка сохранения');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!id) return;
    if (!window.confirm('Удалить эту заявку?')) return;
    setSaving(true);
    try { await applicationsApi.remove(id); nav('/applications'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="text-center py-12 text-slate-400">Загрузка…</div>;

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xl font-extrabold text-[#1e2e6e]">{mode === 'create' ? 'Новая заявка' : 'Редактирование'}</h2>
        {mode === 'edit' && (
          <button type="button" onClick={handleDelete} className="flex items-center gap-1.5 rounded-full bg-rose-50 text-rose-600 px-3.5 py-2 text-xs font-bold hover:bg-rose-100 transition active:scale-95">
            <TrashIcon className="w-4 h-4" />Удалить
          </button>
        )}
      </div>

      <div className="bg-white/90 backdrop-blur-md rounded-[2rem] p-5 shadow-lg shadow-indigo-900/5 border border-white space-y-4">
        <div>
          <span className="block text-xs font-bold text-slate-500 mb-2 ml-1">Филиал *</span>
          <div className="grid grid-cols-2 gap-2">
            {BRANCHES.map(b => {
              const active = form.branch === b.value;
              return (
                <button type="button" key={b.value} onClick={() => set('branch', b.value as Branch)} className={`rounded-2xl p-3 text-left border-2 transition active:scale-95 ${active ? `${b.ring} shadow-sm` : 'border-slate-100 bg-slate-50/70 text-slate-600 hover:border-indigo-200'}`}>
                  <span className={`inline-block w-2 h-2 rounded-full mb-1.5 ${b.dot}`} />
                  <div className="text-xs font-bold leading-tight">{b.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        <Field label="Телефон родителя * (формат 89000000000)">
          <input type="tel" inputMode="numeric" maxLength={11} value={form.parentPhone} onChange={e => set('parentPhone', normalizePhone(e.target.value))} className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 transition font-mono tracking-wide" placeholder="89000000000" />
        </Field>

        <Field label="Возраст ученика *">
          <select value={form.childAge} onChange={e => onAgeChange(Number(e.target.value))} className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition">
            {AGES.map(age => <option key={age} value={age}>{age} лет</option>)}
          </select>
        </Field>

        <Field label="Возрастная группа *">
          <select value={form.ageGroup} onChange={e => set('ageGroup', e.target.value as AgeGroup)} className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition">
            {AGE_GROUPS.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
          </select>
        </Field>

        <Field label="Имя родителя">
          <input value={form.parentName} onChange={e => set('parentName', e.target.value)} className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 transition" placeholder="Иванова Мария" />
        </Field>

        <Field label="Имя ребенка">
          <input value={form.childName} onChange={e => set('childName', e.target.value)} className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 transition" placeholder="Иван" />
        </Field>

        <div>
          <span className="block text-xs font-bold text-slate-500 mb-2 ml-1">Желаемая дата пробного занятия *</span>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500"><CalendarIcon className="w-4 h-4" /></span>
            <input type="date" value={form.trialDate} onChange={e => set('trialDate', e.target.value)} className="w-full rounded-full border-2 border-indigo-100 bg-white pl-10 pr-4 py-3 text-sm outline-none focus:border-indigo-600 transition" />
          </div>
          <div className="flex gap-2 mt-2">
            {[{ label: 'Завтра', days: 1 }, { label: 'Через 3 дня', days: 3 }, { label: 'Через неделю', days: 7 }].map(q => (
              <button type="button" key={q.days} onClick={() => set('trialDate', dateOffset(q.days))} className="rounded-full bg-indigo-50 text-indigo-800 px-3 py-1.5 text-[11px] font-bold hover:bg-indigo-100 transition active:scale-95">{q.label}</button>
            ))}
          </div>
        </div>

        <Field label="Комментарии">
          <textarea value={form.comments} onChange={e => set('comments', e.target.value)} rows={3} className="w-full rounded-3xl border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition resize-none" placeholder="Опыт, пожелания…" />
        </Field>
      </div>

      {error && <div className="rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-4 py-2.5 text-center">{error}</div>}

      <div className="flex gap-3 pt-1">
        <button type="button" onClick={() => nav('/applications')} className="flex-1 rounded-full bg-white border-2 border-slate-200 text-slate-600 py-3.5 font-bold text-sm hover:bg-slate-50 active:scale-95 transition">Отмена</button>
        <button type="submit" disabled={saving} className="flex-1 rounded-full bg-gradient-to-r from-[#1e2e6e] via-indigo-600 to-[#e6007e] text-white py-3.5 font-bold text-sm shadow-lg shadow-indigo-900/30 disabled:opacity-50 active:scale-95 transition">
          {saving ? 'Сохранение…' : 'Сохранить'}
        </button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">{label}</span>
      {children}
    </label>
  );
}