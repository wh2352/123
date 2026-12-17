import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  MAX_BLESSINGS,
  appendBlessing,
  createBlessing,
  decodeBlessing,
  encodeBlessing,
} from '../src/utils/blessings';

const ALPHABET = ['羊', '年', '大', '吉', '新', '春', 'a', 'b', '1', ' ', '，', '。', '🐑', '✨'];
const textArb = fc.array(fc.constantFrom(...ALPHABET), { maxLength: 70 }).map(list => list.join(''));

describe('互相祝福的不变量（属性测试）', () => {
  it('分享码编解码可逆（中文/emoji/空格均不丢失）', () => {
    fc.assert(
      fc.property(textArb, textArb, (from, text) => {
        const decoded = decodeBlessing(encodeBlessing(from, text));
        if (!text.trim()) {
          expect(decoded).toBeNull();
          return;
        }
        expect(decoded).not.toBeNull();
        expect(decoded!.text).toBe(text.trim().slice(0, 60));
        expect(decoded!.from).toBe(from.trim().slice(0, 12) || '一位朋友');
      }),
      { numRuns: 100 }
    );
  });

  it('任意乱码分享码都不会抛异常，只会返回 null', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 200 }), code => {
        expect(() => decodeBlessing(code)).not.toThrow();
      }),
      { numRuns: 100 }
    );
  });

  it('祝福列表按 id 去重、按时间有序、条数有上限', () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 0, max: 1_000_000 }), { maxLength: 150 }), timestamps => {
        let list = appendBlessing([], createBlessing('小明', '羊年大吉', 0));
        for (const ts of timestamps) {
          list = appendBlessing(list, { id: `id-${ts}`, from: 'a', text: 'b', ts });
        }
        expect(list.length).toBeLessThanOrEqual(MAX_BLESSINGS);
        for (let i = 1; i < list.length; i++) {
          expect(list[i].ts).toBeGreaterThanOrEqual(list[i - 1].ts);
        }
        // 重复追加同一条不应改变列表
        const duplicate = appendBlessing(list, list[list.length - 1]);
        expect(duplicate.length).toBe(list.length);
      }),
      { numRuns: 50 }
    );
  });

  it('昵称与祝福语长度被裁剪，昵称不会为空', () => {
    fc.assert(
      fc.property(textArb, textArb, (from, text) => {
        const blessing = createBlessing(from, text, 1000, 0.5);
        expect(blessing.from.length).toBeGreaterThan(0);
        expect(blessing.from.length).toBeLessThanOrEqual(12);
        expect(blessing.text.length).toBeLessThanOrEqual(60);
        expect(blessing.ts).toBe(1000);
      })
    );
  });
});
