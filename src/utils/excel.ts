import * as XLSX from 'xlsx';
import type { Application } from '../types/application';
import { STATUS_LABELS } from './constants';

const FORMULA_PREFIXES = ['=', '+', '-', '@', '\t', '\r'];

function sanitizeExcelCell(value: string): string {
  if (FORMULA_PREFIXES.some(prefix => value.startsWith(prefix))) {
    return `'${value}`;
  }
  return value;
}

export function exportApplicationsToExcel(apps: Application[], filename = 'zayavki.xlsx') {
  const rows = apps.map(a => ({
    'Комментарии': sanitizeExcelCell(a.comment),
    'Филиал': sanitizeExcelCell(a.branchCode ? `${a.branchName} (${a.branchCode})` : a.branchName),
    'Возрастная группа': sanitizeExcelCell(a.ageGroup || a.ageGroupName),
    'Имя ребенка': sanitizeExcelCell(a.childName),
    'Возраст ученика': a.childAge,
    'Имя родителя': sanitizeExcelCell(a.parentName),
    'Телефон родителя': sanitizeExcelCell(a.parentPhone),
    'Желаемая дата пробного занятия': a.trialDate || '',
    'Статус': STATUS_LABELS[a.status] || a.status,
    'Google Sheets': a.isExportedToSheets ? 'Выгружена' : 'Не выгружена',
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Заявки');
  XLSX.writeFile(wb, filename);
}
