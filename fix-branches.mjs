import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const API = 'http://localhost:8000';
const rl = readline.createInterface({ input, output });

console.log('Введите логин и пароль администратора API (master_manager):');
const login = (await rl.question('Логин: ')).trim();
const password = await rl.question('Пароль: ');
rl.close();

const res = await fetch(`${API}/api/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ login, password }),
});

if (!res.ok) {
  console.error('Ошибка входа:', res.status, await res.text());
  process.exit(1);
}

const auth = await res.json();
const token = auth.access_token;
const headers = {
  'Content-Type': 'application/json; charset=utf-8',
  Authorization: `Bearer ${token}`,
};

const listRes = await fetch(`${API}/api/branches/`, { headers });
if (!listRes.ok) {
  console.error('Ошибка получения филиалов:', listRes.status, await listRes.text());
  process.exit(1);
}

let branches = await listRes.json();
branches.sort((a, b) => a.id - b.id);

const targets = [
  'Некст (Дзерж)',
  'Ровесник (КРО)',
  'Спарта',
  'Волжский (Влж)',
];

const active = branches.filter((b) => b.is_active !== false);
const list = active.length > 0 ? active : branches;

for (let i = 0; i < list.length; i++) {
  const b = list[i];
  const payload = {
    name: i < targets.length ? targets[i] : b.name,
    address: b.address ?? null,
    phone: b.phone ?? null,
    is_active: i < targets.length,
  };

  const r = await fetch(`${API}/api/branches/${b.id}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify(payload),
  });

  if (!r.ok) {
    console.error(`Не удалось обновить #${b.id}:`, r.status, await r.text());
  } else {
    console.log(`Обновлён #${b.id} -> ${payload.name} (active=${payload.is_active})`);
  }
}

if (list.length < targets.length) {
  for (let i = list.length; i < targets.length; i++) {
    const payload = { name: targets[i], is_active: true };
    const r = await fetch(`${API}/api/branches/`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    if (!r.ok) {
      console.error(`Не удалось создать ${targets[i]}:`, r.status, await r.text());
    } else {
      console.log(`Создан филиал: ${targets[i]}`);
    }
  }
}

console.log('\nГотово! Обновите страницу в браузере через Ctrl+F5.');
