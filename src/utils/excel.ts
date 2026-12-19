import * as XLSX from 'xlsx';
import type { Application } from '../types/application';
import { STATUS_LABELS } from './constants';

export function exportApplicationsToExcel(apps: Application[], filename = 'zayavki.xlsx') {
  const rows = apps.map(a => ({
    'Комментарии': a.comment,
    'Филиал': a.branchCode ? `${a.branchName} (${a.branchCode})` : a.branchName,
    'Возрастная группа': a.ageGroup || a.ageGroupName,
    'Имя ребенка': a.childName,
    'Возраст ученика': a.childAge,
    'Имя родителя': a.parentName,
    'Телефон родителя': a.parentPhone,
    'Желаемая дата пробного занятия': a.trialDate || '',
    'Статус': STATUS_LABELS[a.status] || a.status,
    'Google Sheets': a.isExportedToSheets ? 'Выгружена' : 'Не выгружена',
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Заявки');
  XLSX.writeFile(wb, filename);
}
