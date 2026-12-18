const SECRET = 'photoschool-mock-secret';

export interface JwtPayload {
  sub: string;
  login: string;
  name: string;
  role: 'admin' | 'manager';
  iat: number;
  exp: number;
}

function b64urlEncode(obj: object): string {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = '';
  bytes.forEach(b => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode<T>(s: string): T {
  const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4));
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + pad;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return JSON.parse(new TextDecoder().decode(bytes)) as T;
}

export function mockSign(input: string): string {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

export function createMockJwt(payload: Omit<JwtPayload, 'iat' | 'exp'>, ttlHours = 8): string {
  const header = { alg: 'HS256', typ: 'JWT' };
  const iat = Math.floor(Date.now() / 1000);
  const full: JwtPayload = { ...payload, iat, exp: iat + ttlHours * 3600 };
  const h = b64urlEncode(header);
  const p = b64urlEncode(full);
  const sig = mockSign(`${h}.${p}.${SECRET}`);
  return `${h}.${p}.${sig}`;
}

export function verifyMockJwt(token: string): JwtPayload | null {
  try {
    const [h, p, sig] = token.split('.');
    if (!h || !p || !sig) return null;
    if (mockSign(`${h}.${p}.${SECRET}`) !== sig) return null;
    const payload = b64urlDecode<JwtPayload>(p);
    if (payload.exp * 1000 < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}