import { createCanvas, Path2D } from '@napi-rs/canvas';

// 用 node-canvas 垫片模拟浏览器离屏画布（文字/羊头像素采样依赖）
(globalThis as any).document = {
  createElement: () => createCanvas(1, 1),
};
(globalThis as any).Path2D = Path2D;
