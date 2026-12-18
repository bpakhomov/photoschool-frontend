import { CameraIcon } from './Icons';

interface Props { open: boolean; onClose: () => void; userName?: string; }

export default function HelpModal({ open, onClose, userName }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} className="w-full max-w-md bg-white rounded-[2rem] p-6 shadow-2xl border border-white max-h-[85vh] overflow-y-auto space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-500 text-white flex items-center justify-center shadow-md">
              <CameraIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-800 text-lg">Краткая инструкция</h3>
              {userName && <p className="text-xs text-slate-500">Вы вошли как {userName}</p>}
            </div>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-slate-100 text-slate-500 font-bold hover:bg-slate-200 active:scale-95 transition">✕</button>
        </div>
        <ol className="space-y-3 text-sm text-slate-700">
          <li className="flex gap-3 bg-violet-50 rounded-2xl p-3"><span className="w-6 h-6 shrink-0 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">1</span><span>Нажмите <b>«+ Новая»</b> внизу экрана.</span></li>
          <li className="flex gap-3 bg-indigo-50 rounded-2xl p-3"><span className="w-6 h-6 shrink-0 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">2</span><span>Выберите <b>филиал</b>, телефон в формате <b>89000000000</b>, возраст и группу, имя родителя и ребёнка, дату.</span></li>
          <li className="flex gap-3 bg-fuchsia-50 rounded-2xl p-3"><span className="w-6 h-6 shrink-0 rounded-full bg-fuchsia-600 text-white text-xs font-bold flex items-center justify-center">3</span><span>Нажмите <b>«Сохранить»</b> — заявка сразу в общей базе.</span></li>
          <li className="flex gap-3 bg-emerald-50 rounded-2xl p-3"><span className="w-6 h-6 shrink-0 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">4</span><span>Фильтруйте по филиалу, группе и дате.</span></li>
          <li className="flex gap-3 bg-amber-50 rounded-2xl p-3"><span className="w-6 h-6 shrink-0 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center justify-center">5</span><span>Нажмите <b>«Excel»</b> для выгрузки.</span></li>
        </ol>
        <button onClick={onClose} className="w-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-3 font-bold text-sm shadow-lg shadow-indigo-500/25 active:scale-95 transition">Понятно</button>
      </div>
    </div>
  );
}