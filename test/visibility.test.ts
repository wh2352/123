import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  MAX_ALLOW,
  MAX_NAME,
  addAllowedName,
  buildAccessUrl,
  canView,
  normalizeName,
  parseAllowList,
  readAccessName,
  removeAllowedName,
  samePerson,
} from '../src/utils/visibility';
import { SPRING_FESTIVAL_TS, countdownText, getCountdown, pad2 } from '../src/utils/countdown';
import { MAX_WISHES, MAX_WISH_TEXT, WISH_KEY, Wish, appendWish, createWish, loadWishes, saveWishes, updateWishRule } from '../src/utils/wishes';

const ALPHABET = ['小', '明', '羊', '年', 'a', 'B', ' ', '，', '。', '🐑', '&', '#', '=', '?', '%'];
const textArb = fc.array(fc.constantFrom(...ALPHABET), { maxLength: 30 }).map(list => list.join(''));
const nameArb = textArb.filter(name => normalizeName(name).length > 0);

describe('可见范围判定（属性测试）', () => {
  it('公开内容对任何人可见', () => {
    fc.assert(
      fc.property(textArb, textArb, (author, viewer) => {
        expect(canView({ visibility: 'public', author, allow: [] }, viewer)).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('仅自己可见：只有归一化后与作者相同的人能看', () => {
    fc.assert(
      fc.property(nameArb, textArb, (author, viewer) => {
        const rule = { visibility: 'private' as const, author, allow: [] };
        expect(canView(rule, viewer)).toBe(samePerson(author, viewer));
        // 大小写与首尾空白不影响判定
        expect(canView(rule, `  ${author.toUpperCase()}  `)).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('指定的人可见：名单命中才放行，空名单对谁都不可见', () => {
    fc.assert(
      fc.property(nameArb, textArb, (viewer, raw) => {
        const allow = parseAllowList(raw);
        const rule = { visibility: 'selected' as const, author: '作者', allow };
        expect(canView(rule, viewer)).toBe(allow.some(name => samePerson(name, viewer)));
        expect(canView({ visibility: 'selected', author: '作者', allow: [] }, viewer)).toBe(false);
      }),
      { numRuns: 100 }
    );
  });

  it('授权名单去重、裁剪长度、数量有上限', () => {
    fc.assert(
      fc.property(textArb, textArb, fc.array(textArb, { maxLength: 40 }), (first, second, rest) => {
        const list = parseAllowList([first, second, ...rest].join(','));
        expect(list.length).toBeLessThanOrEqual(MAX_ALLOW);
        const keys = list.map(normalizeName);
        expect(new Set(keys).size).toBe(keys.length);
        for (const name of list) {
          expect(name.length).toBeGreaterThan(0);
          expect(Array.from(name).length).toBeLessThanOrEqual(MAX_NAME);
        }
      }),
      { numRuns: 80 }
    );
  });

  it('添加/移除授权昵称按归一化身份匹配', () => {
    const list = addAllowedName(addAllowedName([], '小明'), ' 小明 ');
    expect(list).toEqual(['小明']);
    expect(addAllowedName(list, '小红')).toEqual(['小明', '小红']);
    expect(removeAllowedName(list, ' 小明 ')).toEqual([]);
  });

  it('授权链接编解码可逆，特殊字符不会破坏链接', () => {
    fc.assert(
      fc.property(nameArb, name => {
        const url = buildAccessUrl('https://example.com/goat?bless=abc#hash', name);
        expect(url).not.toContain('#');
        expect(new URL(url).searchParams.get('bless')).toBe('abc');
        expect(readAccessName(new URL(url).search)).toBe(Array.from(name.trim()).slice(0, MAX_NAME).join(''));
      }),
      { numRuns: 100 }
    );
    expect(readAccessName('?access=')).toBeNull();
    expect(readAccessName('')).toBeNull();
  });
});

describe('首页倒计时', () => {
  const secondsOf = (now: number) => {
    const value = getCountdown(now);
    return value.days * 86400 + value.hours * 3600 + value.minutes * 60 + value.seconds;
  };

  it('剩余秒数与目标时间一致，且各字段在合法区间', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: SPRING_FESTIVAL_TS - 1 }), now => {
        const value = getCountdown(now);
        expect(value.done).toBe(false);
        expect(value.hours).toBeGreaterThanOrEqual(0);
        expect(value.hours).toBeLessThan(24);
        expect(value.minutes).toBeGreaterThanOrEqual(0);
        expect(value.minutes).toBeLessThan(60);
        expect(value.seconds).toBeGreaterThanOrEqual(0);
        expect(value.seconds).toBeLessThan(60);
        expect(secondsOf(now)).toBe(Math.floor((SPRING_FESTIVAL_TS - now) / 1000));
      }),
      { numRuns: 200 }
    );
  });

  it('时间前进一秒，剩余秒数恰好减少一秒', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1000, max: SPRING_FESTIVAL_TS - 1000 }), now => {
        expect(secondsOf(now - 1000)).toBe(secondsOf(now) + 1);
      }),
      { numRuns: 100 }
    );
  });

  it('到达与超过目标时间后归零并显示祝福', () => {
    for (const now of [SPRING_FESTIVAL_TS, SPRING_FESTIVAL_TS + 123456]) {
      const value = getCountdown(now);
      expect(value).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0, done: true });
      expect(countdownText(value)).toBe('羊年已至 · 新春快乐');
    }
    expect(pad2(3)).toBe('03');
    expect(pad2(59)).toBe('59');
  });
});

describe('许愿数据（属性测试）', () => {
  it('许愿内容裁剪长度、空内容拒绝创建', () => {
    fc.assert(
      fc.property(textArb, textArb, (author, text) => {
        const wish = createWish({ text, author, visibility: 'public' }, 1000, 0.5);
        if (!text.trim()) {
          expect(wish).toBeNull();
          return;
        }
        expect(wish!.text.length).toBeLessThanOrEqual(MAX_WISH_TEXT);
        expect(wish!.text).toBe(text.trim().slice(0, MAX_WISH_TEXT));
        expect(wish!.ts).toBe(1000);
        expect(Array.from(wish!.author).length).toBeLessThanOrEqual(MAX_NAME);
      }),
      { numRuns: 100 }
    );
  });

  it('愿望列表按 id 去重、按时间有序、条数有上限', () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 0, max: 1_000_000 }), { maxLength: 80 }), timestamps => {
        let list: Wish[] = [];
        for (const ts of timestamps) {
          list = appendWish(list, createWish({ text: '愿望', author: '晓玟', visibility: 'public' }, ts, 0.5)!);
        }
        expect(list.length).toBeLessThanOrEqual(MAX_WISHES);
        for (let i = 1; i < list.length; i++) {
          expect(list[i].ts).toBeGreaterThanOrEqual(list[i - 1].ts);
        }
        if (list.length > 0) {
          const duplicate = appendWish(list, list[list.length - 1]);
          expect(duplicate.length).toBe(list.length);
        }
      }),
      { numRuns: 50 }
    );
  });

  it('修改可见范围只影响目标愿望，正文与时间保持不变', () => {
    const a = createWish({ text: '愿望甲', author: '小明', visibility: 'public' }, 10, 0.1)!;
    const b = createWish({ text: '愿望乙', author: '小红', visibility: 'public' }, 20, 0.2)!;
    const list = [a, b];
    const next = updateWishRule(list, a.id, { visibility: 'selected', allow: ['小兰', '小兰', '小王'] });
    const updated = next.find(item => item.id === a.id)!;
    expect(updated.visibility).toBe('selected');
    expect(updated.allow).toEqual(['小兰', '小王']);
    expect(updated.text).toBe(a.text);
    expect(updated.ts).toBe(a.ts);
    expect(next.find(item => item.id === b.id)).toEqual(b);
  });
});

describe('许愿存储', () => {
  const store = new Map<string, string>();

  beforeEach(() => {
    store.clear();
    (globalThis as any).localStorage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
      clear: () => store.clear(),
    };
  });

  afterEach(() => {
    delete (globalThis as any).localStorage;
  });

  it('保存后可完整读回，脏数据不会抛异常', () => {
    const wish = createWish({ text: '羊年大吉', author: '小明', visibility: 'selected', allow: ['小红'] }, 100, 0.5)!;
    saveWishes([wish]);
    const loaded = loadWishes();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]).toMatchObject({ id: wish.id, text: '羊年大吉', author: '小明', visibility: 'selected', allow: ['小红'] });

    localStorage.setItem(WISH_KEY, '{not json');
    expect(loadWishes()).toEqual([]);
    localStorage.setItem(WISH_KEY, JSON.stringify([{ id: 'x' }, null, { id: 'y', text: 'ok', ts: 1 }]));
    expect(loadWishes().map(item => item.id)).toEqual(['y']);
  });
});
