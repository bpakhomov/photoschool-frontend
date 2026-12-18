import type { Application, ApplicationInput } from '../../types/application';

const KEY = 'photoschool_applications_v2';

function load(): Application[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') as Application[]; }
  catch { return []; }
}
function save(list: Application[]) { localStorage.setItem(KEY, JSON.stringify(list)); }

function dateOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export const mockApi = {
  listApplications(): Application[] {
    return load().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  createApplication(input: ApplicationInput): Application {
    const list = load();
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const app: Application = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      createdBy: user?.name || 'demo',
    };
    list.push(app);
    save(list);
    return app;
  },
  updateApplication(id: string, input: ApplicationInput): Application {
    const list = load();
    const idx = list.findIndex(a => a.id === id);
    if (idx === -1) throw new Error('Заявка не найдена');
    list[idx] = { ...list[idx], ...input, updatedAt: new Date().toISOString() };
    save(list);
    return list[idx];
  },
  deleteApplication(id: string): void {
    save(load().filter(a => a.id !== id));
  },
  seedDemoData(): Application[] {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const author = user?.name || 'Демо';
    const demo: Application[] = [
      { id: crypto.randomUUID(), branch: 'next', parentName: 'Смирнова Елена', parentPhone: '89021112233', childName: 'Алиса', childAge: 10, ageGroup: 'middle', trialDate: dateOffset(1), comments: 'Любит рисовать, хочет попробовать фотоаппарат', createdAt: new Date().toISOString(), createdBy: author },
      { id: crypto.randomUUID(), branch: 'rovesnik', parentName: 'Кузнецов Дмитрий', parentPhone: '89032223344', childName: 'Максим', childAge: 15, ageGroup: 'senior', trialDate: dateOffset(2), comments: 'Интересуется портретной съёмкой', createdAt: new Date(Date.now() - 60000).toISOString(), createdBy: author },
      { id: crypto.randomUUID(), branch: 'sparta', parentName: 'Попова Ольга', parentPhone: '89043334455', childName: 'София', childAge: 8, ageGroup: 'middle', trialDate: dateOffset(3), comments: 'Первое знакомство с фотографией', createdAt: new Date(Date.now() - 120000).toISOString(), createdBy: author },
      { id: crypto.randomUUID(), branch: 'volzhsky', parentName: 'Волков Андрей', parentPhone: '89054445566', childName: 'Артём', childAge: 17, ageGroup: 'senior', trialDate: dateOffset(5), comments: 'Планирует поступать на творческое направление', createdAt: new Date(Date.now() - 180000).toISOString(), createdBy: author },
    ];
    save([...load(), ...demo]);
    return demo;
  },
};