import * as XLSX from 'xlsx';
import type { Application } from '../types/application';
import { branchShortByName, STATUS_LABELS } from './constants';

export function exportApplicationsToExcel(apps: Application[], filename = 'zayavki.xlsx') {
  const rows = apps.map(a => ({
    'Комментарии': a.comment,
    'Филиал': branchShortByName(a.branchName),
    'Возрастная группа': a.ageGroup,
    'Имя ребенка': a.childName,
    'возраст ученика': a.childAge,
    'Имя родителя': a.parentName,
    'Телефон родителя': a.parentPhone,
    'Желаемая дата пробного занятия': a.trialDate || '',
    'Статус': STATUS_LABELS[a.status] || a.status,
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Заявки');
  XLSX.writeFile(wb, filename);
}