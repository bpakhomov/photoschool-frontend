import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { applicationsApi } from '../api/applications';
import type { ApplicationInput, ApiBranch, ApplicationStatus } from '../types/application';
import {
  AGE_GROUPS,
  AGES,
  AGE_LIMITS,
  branchByName,
  branchDisplayName,
  groupCode,
  parseAgeGroupCode,
} from '../utils/constants';
import type { AgeGroupKey } from '../utils/constants';
import { CalendarIcon, TrashIcon } from '../components/Icons';

const emptyForm = {
  branchId: 0,
  ageGroupKey: 'middle' as AgeGroupKey,
  childName: '',
  parentName: '',
  parentPhone: '',
  childAge: 10,
  trialDate: '',
  comment: '',
  status: 'new' as ApplicationStatus,
};

export default function ApplicationFormPage({ mode }: { mode: 'create' | 'edit' }) {
  const { id } = useParams();
  const nav = useNavigate();
  
  const [branches, setBranches] = useState<ApiBranch[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    applicationsApi.listBranches().then(list => {
      setBranches(list);
      setForm(f => ({ ...f, branchId: f.branchId || list[0]?.id || 0 }));
    }).catch(() => {});

    if (mode === 'edit' && id) {
      applicationsApi.get(Number(id)).then(app => {
                setForm({
          branchId: app.branchId,
          ageGroupKey: parseAgeGroupCode(app.ageGroup) || 'middle',
          childName: app.childName,
          parentName: app.parentName,
          parentPhone: app.parentPhone,
          childAge: app.childAge,
          trialDate: app.trialDate || '',
          comment: app.comment,
          status: app.status,
        });
      }).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [mode, id]);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm(f => ({ ...f, [k]: v }));

  const onAgeChange = (age: number) => {
    setForm(f => {
      const next = { ...f, childAge: age };
      if (age >= AGE_LIMITS.middle.min && age <= AGE_LIMITS.middle.max) next.ageGroupKey = 'middle';
      else if (age >= AGE_LIMITS.senior.min && age <= AGE_LIMITS.senior.max) next.ageGroupKey = 'senior';
      return next;
    });
  };

  const normalizePhone = (raw: string) => {
    let digits = raw.replace(/\D/g, '');
    if (digits.length === 11 && (digits.startsWith('7') || digits.startsWith('9'))) {
      digits = '8' + digits.slice(1);
    }
    return digits.slice(0, 11);
  };

  const currentBranch = branches.find(b => b.id === form.branchId);
  const currentInfo = currentBranch ? branchByName(currentBranch.name) : undefined;
  const currentCode = currentInfo ? groupCode(currentInfo.key, form.ageGroupKey) : '';

  const validate = (): string | null => {
    if (!form.branchId) return 'Выберите филиал';
    if (!currentCode) return 'Не удалось определить код возрастной группы';
    if (!form.parentPhone || !/^8\d{10}$/.test(form.parentPhone)) return 'Телефон родителя должен быть в формате 89000000000';
    if (!form.childAge || form.childAge < 7 || form.childAge > 18) return 'Возраст ученика от 7 до 18 лет';
    if (!form.parentName.trim()) return 'Укажите имя родителя';
    if (!form.childName.trim()) return 'Укажите имя ребёнка';
    if (!form.trialDate) return 'Укажите желаемую дату пробного занятия';
    return null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError('');
    setSaving(true);
    try {
      const payload: ApplicationInput = {
        branchId: form.branchId,
        ageGroup: currentCode,
        childName: form.childName.trim(),
        childAge: form.childAge,
        parentName: form.parentName.trim(),
        parentPhone: form.parentPhone,
        trialDate: form.trialDate || null,
        comment: form.comment,
        status: form.status,
      };
      if (mode === 'create') await applicationsApi.create(payload);
      else if (id) await applicationsApi.update(Number(id), payload);
      nav('/applications');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    if (!window.confirm('Удалить эту заявку?')) return;
    setSaving(true);
    try {
      await applicationsApi.remove(Number(id));
      nav('/applications');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-slate-400">Загрузка…</div>;

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xl font-extrabold text-[#1e2e6e]">
          {mode === 'create' ? 'Новая заявка' : 'Редактирование'}
        </h2>
        {mode === 'edit' && (
          <button type="button" onClick={handleDelete} className="flex items-center gap-1.5 rounded-full bg-rose-50 text-rose-600 px-3.5 py-2 text-xs font-bold hover:bg-rose-100 transition active:scale-95">
            <TrashIcon className="w-4 h-4" />Удалить
          </button>
        )}
      </div>

      <div className="bg-white/90 backdrop-blur-md rounded-[2rem] p-5 shadow-lg shadow-indigo-900/5 border border-white space-y-4">
        <div>
          <span className="block text-xs font-bold text-slate-500 mb-2 ml-1">Филиал *</span>
          <select
            value={form.branchId}
            onChange={e => set('branchId', Number(e.target.value))}
            className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
          >
            {branches.map(b => (
              <option key={b.id} value={b.id}>
                {branchDisplayName(b.name)}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Возраст ученика *</span>
            <select
              value={form.childAge}
              onChange={e => onAgeChange(Number(e.target.value))}
              className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
            >
              {AGES.map(age => <option key={age} value={age}>{age} лет</option>)}
            </select>
          </div>

          <div>
            <span className="block text-xs font-bold text-slate-500 mb-1.5 ml-1">Возрастная группа *</span>
            <select
              value={form.ageGroupKey}
              onChange={e => set('ageGroupKey', e.target.value as AgeGroupKey)}
              className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
            >
              {AGE_GROUPS.map(g => (
                <option key={g.key} value={g.key}>{g.label}</option>
              ))}
            </select>
          </div>
        </div>

        {currentCode && (
          <div className="rounded-2xl bg-indigo-50 border border-indigo-100 px-4 py-2 text-xs text-indigo-700">
            Код группы для базы: <b>{currentCode}</b>
          </div>
        )}

        <Field label="Телефон родителя * (формат 89000000000)">
          <input
            type="tel"
            inputMode="numeric"
            maxLength={11}
            value={form.parentPhone}
            onChange={e => set('parentPhone', normalizePhone(e.target.value))}
            className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition font-mono tracking-wide"
            placeholder="89000000000"
          />
        </Field>

        <Field label="Имя родителя *">
          <input
            value={form.parentName}
            onChange={e => set('parentName', e.target.value)}
            className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
            placeholder="Иванова Мария"
          />
        </Field>

        <Field label="Имя ребенка *">
          <input
            value={form.childName}
            onChange={e => set('childName', e.target.value)}
            className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
            placeholder="Иван"
          />
        </Field>

        <div>
          <span className="block text-xs font-bold text-slate-500 mb-2 ml-1">Желаемая дата пробного занятия *</span>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-500">
              <CalendarIcon className="w-4 h-4" />
            </span>
            <input
              type="date"
              value={form.trialDate}
              onChange={e => set('trialDate', e.target.value)}
              className="w-full rounded-full border-2 border-indigo-100 bg-white pl-10 pr-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
            />
          </div>
        </div>

        <Field label="Комментарии">
          <textarea
            value={form.comment}
            onChange={e => set('comment', e.target.value)}
            rows={3}
            className="w-full rounded-3xl border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition resize-none"
            placeholder="Опыт, пожелания…"
          />
        </Field>

        <Field label="Статус">
          <select
            value={form.status}
            onChange={e => set('status', e.target.value as ApplicationStatus)}
            className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
          >
            <option value="new">Новая</option>
            <option value="in_progress">В работе</option>
            <option value="confirmed">Подтверждена</option>
            <option value="rejected">Отказ</option>
            <option value="completed">Завершена</option>
          </select>
        </Field>
      </div>

      {error && (
        <div className="rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-4 py-2.5 text-center">
          {error}
        </div>
      )}

      <div className="flex gap-3 pt-1">
        <button type="button" onClick={() => nav('/applications')} className="flex-1 rounded-full bg-white border-2 border-slate-200 text-slate-600 py-3.5 font-bold text-sm hover:bg-slate-50 active:scale-95 transition">
          Отмена
        </button>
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




