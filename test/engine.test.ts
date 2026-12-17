import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { createCanvas } from '@napi-rs/canvas';
import {
  BLESSINGS,
  GUOCHAO_COLORS,
  createExplosionParticles,
  createFirework,
  drawFireworks,
  updateFirework,
  type Firework,
} from '../src/utils/fireworks';
import { createRenderer } from '../src/renderer';

const SHAPES = ['circle', 'heart', 'star', 'ring', 'chrysanthemum', 'goat', 'text'] as const;
const textOf = (shape: string) => (shape === 'text' ? '羊年大吉' : undefined);

describe('隐含不变量（属性测试）', () => {
  it('所有配色都是 6 位 HEX —— 保证透明度拼接后仍是合法颜色', () => {
    for (const color of GUOCHAO_COLORS) {
      expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });

  it('升空烟花：起点在画布底部、竖直向上、爆点落在画布内', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 4000 }),
        fc.integer({ min: -2000, max: 4000 }),
        (height, x) => {
          const fw = createFirework(x, height);
          expect(fw.y).toBe(height);
          expect(fw.vy).toBeLessThan(0);
          expect(fw.targetY).toBeGreaterThan(0);
          expect(fw.targetY).toBeLessThan(height);
          expect(Number.isFinite(fw.targetY)).toBe(true);
        }
      )
    );
  });

  it('任意造型的爆炸粒子：坐标有限、透明度与寿命合法、数量有上限', () => {
    fc.assert(
      fc.property(fc.constantFrom(...SHAPES), shape => {
        const particles = createExplosionParticles(400, 300, shape, '#FFD700', textOf(shape), 1280);
        expect(particles.length).toBeGreaterThan(0);
        expect(particles.length).toBeLessThanOrEqual(700);
        for (const p of particles) {
          expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
          expect(Number.isFinite(p.vx) && Number.isFinite(p.vy)).toBe(true);
          expect(p.alpha).toBeGreaterThanOrEqual(0);
          expect(p.alpha).toBeLessThanOrEqual(1);
          expect(p.life).toBeGreaterThan(0);
          expect(p.size).toBeGreaterThan(0);
        }
      }),
      { numRuns: 50 }
    );
  });

  it('每个烟花都在有限帧内彻底消亡（不会有永生的粒子或轨迹）', () => {
    fc.assert(
      fc.property(fc.constantFrom(...SHAPES), shape => {
        const fw = createFirework(400, 800, shape, textOf(shape));
        let frames = 0;
        while (updateFirework(fw, 1280) && frames < 1200) frames++;
        expect(frames).toBeLessThan(1200);
        expect(fw.particles.length).toBe(0);
        expect(fw.trail.length).toBe(0);
      }),
      { numRuns: 30 }
    );
  });

  it('文字烟花生命周期内 alpha 始终在 [0,1]（回归：曾出现 alpha>1 导致非法颜色串）', () => {
    const fw = createFirework(640, 800, 'text', '羊年大吉');
    let frames = 0;
    let maxAlpha = 0;
    while (updateFirework(fw, 1280) && frames++ < 600) {
      for (const p of fw.particles) {
        maxAlpha = Math.max(maxAlpha, p.alpha);
        expect(p.alpha).toBeGreaterThanOrEqual(0);
        expect(p.alpha).toBeLessThanOrEqual(1);
      }
    }
    expect(maxAlpha).toBeLessThanOrEqual(1);
  });

  it('轨迹长度有界：烟花尾迹 ≤ 12，粒子尾迹 ≤ 6', () => {
    const fw = createFirework(320, 800);
    for (let i = 0; i < 300; i++) {
      updateFirework(fw, 1280);
      expect(fw.trail.length).toBeLessThanOrEqual(12);
      for (const p of fw.particles) expect(p.trail.length).toBeLessThanOrEqual(6);
    }
  });

  it('粒子不会被重复引用（缓存点集不会导致共享可变对象）', () => {
    const a = createExplosionParticles(100, 100, 'goat', '#FFD700', undefined, 1280);
    const b = createExplosionParticles(100, 100, 'goat', '#FFD700', undefined, 1280);
    expect(a[0]).not.toBe(b[0]);
    const shared = new Set(a);
    expect(b.some(p => shared.has(p))).toBe(false);
  });

  it('drawFireworks 对任意可行状态不抛异常', () => {
    const canvas = createCanvas(800, 600);
    const ctx = canvas.getContext('2d') as any;
    const fireworks: Firework[] = [
      createFirework(200, 600, 'goat'),
      createFirework(500, 600, 'text', '羊年大吉'),
      createFirework(650, 600, 'heart'),
    ];
    for (let i = 0; i < 50; i++) {
      for (const fw of fireworks) updateFirework(fw, 800);
      expect(() => drawFireworks(ctx, fireworks, 800, 600)).not.toThrow();
    }
  });

  it('所有祝福语都能生成可用的文字粒子', () => {
    for (const blessing of BLESSINGS) {
      const particles = createExplosionParticles(640, 300, 'text', '#FFD700', blessing, 1280);
      expect(particles.length).toBeGreaterThan(0);
    }
  });

  it('无 WebGL 环境时渲染器回退到 Canvas2D 且可正常出图', () => {
    const canvas = createCanvas(320, 240);
    const renderer = createRenderer(canvas as any);
    expect(renderer.kind).toBe('2d');

    const fw = createFirework(160, 240, 'goat');
    fw.exploded = true;
    fw.particles = createExplosionParticles(160, 120, 'goat', '#FFD700', undefined, 320);
    expect(() => renderer.render([fw], 320, 240)).not.toThrow();
  });
});
