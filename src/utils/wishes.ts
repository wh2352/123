// 许愿数据：作者 + 可见范围持久化在本地（无后端）

import {
  Visibility,
  VisibilityRule,
  canView,
  normalizeRule,
  sanitizeVisibility,
} from './visibility';

export interface Wish extends VisibilityRule {
  id: string;
  text: string;
  ts: number;
}

export const WISH_KEY = 'goat2027:wishes';
export const MAX_WISHES = 50;
export const MAX_WISH_TEXT = 80;

export function createWish(
  input: { text: string; author: string; visibility: Visibility; allow?: string[] },
  now = Date.now(),
  rand = Math.random()
): Wish | null {
  const text = (input.text || '').trim().slice(0, MAX_WISH_TEXT);
  if (!text) return null;
  return {
    id: `${now}-${rand.toString(36).slice(2, 8)}`,
    text,
    ts: now,
    ...normalizeRule({ visibility: input.visibility, allow: input.allow, author: input.author }, input.author),
  };
}

export function appendWish(list: Wish[], wish: Wish, max = MAX_WISHES): Wish[] {
  if (list.some(item => item.id === wish.id)) return list;
  return [...list, wish].sort((a, b) => a.ts - b.ts).slice(-max);
}

/** 只改可见范围，不动正文与时间 */
export function updateWishRule(list: Wish[], id: string, rule: Partial<VisibilityRule>): Wish[] {
  return list.map(item =>
    item.id === id
      ? {
          ...item,
          ...normalizeRule(
            {
              visibility: rule.visibility ?? item.visibility,
              allow: rule.allow ?? item.allow,
              author: rule.author ?? item.author,
            },
            item.author
          ),
        }
      : item
  );
}

export function removeWish(list: Wish[], id: string): Wish[] {
  return list.filter(item => item.id !== id);
}

export function visibleWishes(list: Wish[], viewer: string): Wish[] {
  return list.filter(wish => canView(wish, viewer));
}

export function loadWishes(): Wish[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(WISH_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Wish => !!item && typeof item.id === 'string' && typeof item.text === 'string')
      .map(item => ({
        id: item.id,
        text: String(item.text).slice(0, MAX_WISH_TEXT),
        ts: typeof item.ts === 'number' ? item.ts : 0,
        ...normalizeRule(
          {
            visibility: sanitizeVisibility(item.visibility),
            allow: item.allow,
            author: typeof item.author === 'string' ? item.author : '',
          },
          ''
        ),
      }))
      .slice(-MAX_WISHES);
  } catch {
    return [];
  }
}

export function saveWishes(list: Wish[]) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(WISH_KEY, JSON.stringify(list.slice(-MAX_WISHES)));
  } catch {
    // 存储不可用时静默降级
  }
}
