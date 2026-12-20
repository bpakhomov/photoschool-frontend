import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { applicationsApi } from '../api/applications';
import { ApiError } from '../api/client';
import { ageGroupsApi } from '../api/ageGroups';
import { branchesApi } from '../api/branches';
import type {
  ApiAgeGroup,
  ApiBranch,
  ApplicationInput,
  ApplicationStatus,
  DuplicateCandidate,
} from '../types/application';
import { AGES, STATUS_LABELS } from '../utils/constants';
import { CalendarIcon, TrashIcon } from '../components/Icons';

const emptyForm = {
  branchId: 0,
  ageGroupId: 0,
  childName: '',
  parentName: '',
  parentPhone: '',
  childAge: 10,
  trialDate: '',
  comment: '',
  status: 'new' as ApplicationStatus,
};

function computePreviewCode(
  branch: ApiBranch | undefined,
  ageGroup: ApiAgeGroup | undefined,
  trialDate: string,
): string {
  if (!branch || !ageGroup) return '';
  const year = trialDate ? Number(trialDate.slice(0, 4)) : new Date().getFullYear();
  if (!Number.isFinite(year) || year <= 0) return '';
  return `${branch.code}.${ageGroup.code}.${String(year % 100).padStart(2, '0')}`;
}

export default function ApplicationFormPage({ mode }: { mode: 'create' | 'edit' }) {
  const { id } = useParams();
  const nav = useNavigate();

  const [branches, setBranches] = useState<ApiBranch[]>([]);
  const [ageGroups, setAgeGroups] = useState<ApiAgeGroup[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [duplicates, setDuplicates] = useState<DuplicateCandidate[]>([]);

  useEffect(() => {
    const activeOnly = mode === 'create';
    Promise.all([branchesApi.list(activeOnly), ageGroupsApi.list(activeOnly)])
      .then(([branchList, groupList]) => {
        setBranches(branchList);
        setAgeGroups(groupList);
        if (mode === 'create') {
          setForm(f => ({
            ...f,
            branchId: f.branchId || branchList[0]?.id || 0,
            ageGroupId: f.ageGroupId || groupList[0]?.id || 0,
          }));
        }
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Ошибка загрузки справочников'));

    if (mode === 'edit' && id) {
      applicationsApi
        .get(Number(id))
        .then(app => {
          setForm({
            branchId: app.branchId,
            ageGroupId: app.ageGroupId || 0,
            childName: app.childName,
            parentName: app.parentName,
            parentPhone: app.parentPhone,
            childAge: app.childAge,
            trialDate: app.trialDate || '',
            comment: app.comment,
            status: app.status,
          });
        })
        .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Ошибка загрузки заявки'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [mode, id]);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    setDuplicates([]);
    setForm(f => ({ ...f, [k]: v }));
  };

  const onAgeChange = (age: number) => {
    const matched = ageGroups.find(
      g => g.minAge !== null && g.maxAge !== null && age >= g.minAge && age <= g.maxAge,
    );
    setForm(f => ({
      ...f,
      childAge: age,
      ageGroupId: matched ? matched.id : f.ageGroupId,
    }));
  };

  const normalizePhone = (raw: string) => {
    let digits = raw.replace(/\D/g, '');
    if (digits.length === 11 && (digits.startsWith('7') || digits.startsWith('9'))) {
      digits = '8' + digits.slice(1);
    }
    return digits.slice(0, 11);
  };

  const currentBranch = branches.find(b => b.id === form.branchId);
  const currentAgeGroup = ageGroups.find(g => g.id === form.ageGroupId);
  const previewCode = computePreviewCode(currentBranch, currentAgeGroup, form.trialDate);

  const validate = (): string | null => {
    if (!form.branchId) return 'Выберите филиал';
    if (!form.ageGroupId) return 'Выберите возрастную группу';
    if (!form.parentPhone || !/^8\d{10}$/.test(form.parentPhone)) return 'Телефон родителя должен быть в формате 89000000000';
    if (!form.childAge || form.childAge < 7 || form.childAge > 18) return 'Возраст ученика от 7 до 18 лет';
    if (!form.parentName.trim()) return 'Укажите имя родителя';
    if (!form.childName.trim()) return 'Укажите имя ребёнка';
    if (!form.trialDate) return 'Укажите желаемую дату пробного занятия';
    return null;
  };

  const saveApplication = async (allowDuplicate: boolean) => {
    const err = validate();
    if (err) { setError(err); return; }
    setError('');
    setDuplicates([]);
    setSaving(true);
    try {
      const payload: ApplicationInput = {
        branchId: form.branchId,
        ageGroupId: form.ageGroupId,
        childName: form.childName.trim(),
        childAge: form.childAge,
        parentName: form.parentName.trim(),
        parentPhone: form.parentPhone,
        trialDate: form.trialDate || null,
        comment: form.comment,
        status: form.status,
        allowDuplicate,
      };
      if (mode === 'create') await applicationsApi.create(payload);
      else if (id) await applicationsApi.update(Number(id), payload);
      nav('/applications');
    } catch (e: unknown) {
      if (
        e instanceof ApiError &&
        e.status === 409 &&
        e.code === 'duplicate_application' &&
        Array.isArray(e.details)
      ) {
        const items: DuplicateCandidate[] = e.details.map((raw: any) => ({
          id: raw.id,
          childName: raw.child_name || '',
          childAge: raw.child_age,
          parentPhone: raw.parent_phone || '',
          branchName: raw.branch_name || '',
          status: raw.status as ApplicationStatus,
          trialDate: raw.trial_date ?? null,
          createdAt: raw.created_at || '',
        }));
        setDuplicates(items);
      } else {
        setError(e instanceof Error ? e.message : 'Ошибка сохранения');
      }
    } finally {
      setSaving(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveApplication(false);
  };

  const handleDelete = async () => {
    if (!id) return;
    if (!window.confirm('Удалить эту заявку?')) return;
    setSaving(true);
    setError('');
    try {
      await applicationsApi.remove(Number(id));
      nav('/applications');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка удаления');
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
          <button
            type="button"
            onClick={handleDelete}
            className="flex items-center gap-1.5 rounded-full bg-rose-50 text-rose-600 px-3.5 py-2 text-xs font-bold hover:bg-rose-100 transition active:scale-95"
          >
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
            {branches.length === 0 && <option value={0}>Нет активных филиалов</option>}
            {branches.map(b => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.code}){!b.isActive ? ' · выкл' : ''}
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
              value={form.ageGroupId}
              onChange={e => set('ageGroupId', Number(e.target.value))}
              className="w-full rounded-full border-2 border-indigo-100 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-600 transition"
            >
              {ageGroups.length === 0 && <option value={0}>Нет активных групп</option>}
              {ageGroups.map(g => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.code}){!g.isActive ? ' · выкл' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {previewCode && (
          <div className="rounded-2xl bg-indigo-50 border border-indigo-100 px-4 py-2 text-xs text-indigo-700">
            Код группы: <b>{previewCode}</b>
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

      {duplicates.length > 0 && (
        <div className="rounded-3xl bg-amber-50 border border-amber-200 p-4 space-y-3">
          <div className="text-xs font-extrabold text-amber-900">
            Найдены похожие активные заявки в этом филиале:
          </div>
          <ul className="space-y-2">
            {duplicates.map(d => (
              <li key={d.id} className="bg-white/90 rounded-2xl px-3 py-2 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="font-bold text-slate-800 truncate">
                    {d.childName}{d.childAge ? `, ${d.childAge} лет` : ''}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    #{d.id} · {STATUS_LABELS[d.status] || d.status}
                    {d.parentPhone ? ` · ${d.parentPhone}` : ''}
                    {d.trialDate ? ` · пробное ${d.trialDate}` : ''}
                  </div>
                </div>
                <Link
                  to={`/applications/${d.id}/edit`}
                  className="shrink-0 rounded-full bg-indigo-50 text-indigo-700 px-3 py-1 text-[11px] font-bold hover:bg-indigo-100"
                >
                  Открыть
                </Link>
              </li>
            ))}
          </ul>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveApplication(true)}
            className="w-full rounded-full bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white py-2.5 text-xs font-bold transition active:scale-95"
          >
            {saving ? 'Создание…' : 'Всё равно создать заявку'}
          </button>
        </div>
      )}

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
