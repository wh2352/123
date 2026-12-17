// 祝福数据与分享链接编解码（纯函数，便于属性测试）

export interface Blessing {
  id: string;
  from: string;
  text: string;
  ts: number;
}

export const MAX_BLESSINGS = 100;
export const STORAGE_KEY = 'goat2027:blessings';
export const NAME_KEY = 'goat2027:name';

const clamp = (value: string, max: number) => value.trim().slice(0, max);

export function createBlessing(from: string, text: string, now = Date.now(), rand = Math.random()): Blessing {
  return {
    id: `${now}-${rand.toString(36).slice(2, 8)}`,
    from: clamp(from, 12) || '匿名的朋友',
    text: clamp(text, 60),
    ts: now,
  };
}

/** 按 id 去重、按时间排序、只保留最近 max 条 */
export function appendBlessing(list: Blessing[], item: Blessing, max = MAX_BLESSINGS): Blessing[] {
  if (list.some(b => b.id === item.id)) return list;
  return [...list, item].sort((a, b) => a.ts - b.ts).slice(-max);
}

export function loadBlessings(): Blessing[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (b): b is Blessing => !!b && typeof b.id === 'string' && typeof b.from === 'string' && typeof b.text === 'string'
    );
  } catch {
    return [];
  }
}

export function saveBlessings(list: Blessing[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(-MAX_BLESSINGS)));
  } catch {
    // 存储不可用时静默降级
  }
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(code: string): string {
  const base64 = code.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(binary, c => c.charCodeAt(0)));
}

/** 把祝福编码进 URL，可跨设备分享 */
export function encodeBlessing(from: string, text: string): string {
  return toBase64Url(JSON.stringify({ from: clamp(from, 12), text: clamp(text, 60) }));
}

export function decodeBlessing(code: string): { from: string; text: string } | null {
  try {
    const data = JSON.parse(fromBase64Url(code));
    if (!data || typeof data.from !== 'string' || typeof data.text !== 'string' || !data.text.trim()) return null;
    return { from: clamp(data.from, 12) || '一位朋友', text: clamp(data.text, 60) };
  } catch {
    return null;
  }
}
