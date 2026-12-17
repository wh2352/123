// 引擎微基准：绘制 / 更新 / 创建 三个维度
// 用法：npm run bench

import { createCanvas, Path2D } from '@napi-rs/canvas';
import { build } from 'esbuild';
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

globalThis.Path2D = Path2D;
globalThis.document = { createElement: () => createCanvas(1, 1) };

const bundled = await build({
  entryPoints: ['src/utils/fireworks.ts'],
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
  logLevel: 'silent',
});
const bundlePath = join(tmpdir(), `fireworks-bench-${process.pid}.mjs`);
writeFileSync(bundlePath, bundled.outputFiles[0].text);
const mod = await import(`file://${bundlePath}`);

const W = 1280;
const H = 800;
const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');
const now = () => Number(process.hrtime.bigint()) / 1e6;

// 场景：5 朵已爆开的烟花（预热 8 帧，让拖尾达到稳定状态）
const fireworks = [];
for (let i = 0; i < 5; i++) {
  const fw = mod.createFirework(200 + i * 220, H, 'circle');
  fw.exploded = true;
  fw.particles = mod.createExplosionParticles(fw.x, 250 + i * 60, 'circle', '#FFD700', undefined, W);
  for (let k = 0; k < 8; k++) mod.updateFirework(fw, W);
  fireworks.push(fw);
}

for (let i = 0; i < 20; i++) mod.drawFireworks(ctx, fireworks, W, H);

const DRAW_ITERS = 200;
let t0 = now();
for (let i = 0; i < DRAW_ITERS; i++) mod.drawFireworks(ctx, fireworks, W, H);
const drawMs = (now() - t0) / DRAW_ITERS;

const UPDATE_ITERS = 400;
t0 = now();
for (let i = 0; i < UPDATE_ITERS; i++) {
  for (const fw of fireworks) mod.updateFirework(fw, W);
}
const updateMs = (now() - t0) / UPDATE_ITERS;

const CREATE_ITERS = 400;
t0 = now();
for (let i = 0; i < CREATE_ITERS; i++) {
  mod.createExplosionParticles(640, 300, 'circle', '#FFD700', undefined, W);
}
const createMs = (now() - t0) / CREATE_ITERS;

console.log(`draw   : ${drawMs.toFixed(2)} ms/frame`);
console.log(`update : ${updateMs.toFixed(3)} ms/frame`);
console.log(`create : ${createMs.toFixed(3)} ms`);
