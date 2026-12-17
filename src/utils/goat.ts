// 羊年视觉：国潮羊头图形绘制（Canvas 版，供贺卡与烟花采样复用）

export interface GoatDrawOptions {
  /** 纯白剪影模式，仅用于烟花粒子像素采样 */
  mono?: boolean;
  /** 是否绘制金色光晕 */
  glow?: boolean;
}

/**
 * 在指定位置绘制一枚国潮羊头徽记
 * 设计坐标空间为 200 x 200，绘制时按 size 等比缩放
 */
export function drawGoatEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  options: GoatDrawOptions = {}
) {
  const { mono = false, glow = true } = options;
  const scale = size / 200;

  const faceFill = mono ? '#ffffff' : '#FFF4DC';
  const gold = mono ? '#ffffff' : '#FFD700';
  const goldDeep = mono ? '#ffffff' : '#C8961E';
  const red = mono ? '#ffffff' : '#E8363B';
  const ink = mono ? '#ffffff' : '#2B1B12';
  const muzzle = mono ? '#ffffff' : '#F6C7A6';

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.translate(-100, -100);

  // 金色光晕
  if (!mono && glow) {
    const ring = ctx.createRadialGradient(100, 108, 10, 100, 108, 98);
    ring.addColorStop(0, 'rgba(255, 215, 0, 0.22)');
    ring.addColorStop(1, 'rgba(255, 215, 0, 0)');
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.arc(100, 108, 98, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 盘角（左右对称）
  ctx.lineWidth = mono ? 15 : 13;
  ctx.strokeStyle = goldDeep;
  ctx.beginPath();
  ctx.moveTo(74, 92);
  ctx.bezierCurveTo(44, 88, 24, 60, 44, 38);
  ctx.bezierCurveTo(56, 25, 76, 33, 70, 50);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(126, 92);
  ctx.bezierCurveTo(156, 88, 176, 60, 156, 38);
  ctx.bezierCurveTo(144, 25, 124, 33, 130, 50);
  ctx.stroke();

  // 耳朵
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(100 + dir * 42, 108);
    ctx.quadraticCurveTo(100 + dir * 74, 100, 100 + dir * 72, 124);
    ctx.quadraticCurveTo(100 + dir * 70, 138, 100 + dir * 44, 126);
    ctx.closePath();
    ctx.fillStyle = red;
    ctx.fill();
    if (!mono) {
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = gold;
      ctx.stroke();
    }
  }

  // 头部（剪影模式只描边，保证烟花点云呈线稿轮廓）
  ctx.beginPath();
  ctx.ellipse(100, 118, 50, 55, 0, 0, Math.PI * 2);
  if (mono) {
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  } else {
    ctx.fillStyle = faceFill;
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = gold;
    ctx.stroke();
  }

  // 下巴羊须
  ctx.beginPath();
  ctx.moveTo(92, 150);
  ctx.quadraticCurveTo(100, 147, 108, 150);
  ctx.quadraticCurveTo(106, 180, 100, 190);
  ctx.quadraticCurveTo(94, 180, 92, 150);
  ctx.closePath();
  ctx.fillStyle = goldDeep;
  ctx.fill();

  if (mono) {
    // 剪影模式补上眼睛，让烟花点云更像一张羊脸
    ctx.fillStyle = '#ffffff';
    for (const dx of [-18, 18]) {
      ctx.beginPath();
      ctx.arc(100 + dx, 116, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // 眉心灵纹（红色菱形）
  ctx.fillStyle = red;
  ctx.save();
  ctx.translate(100, 90);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-5, -5, 10, 10);
  ctx.restore();

  // 眼睛
  for (const dx of [-18, 18]) {
    ctx.beginPath();
    ctx.arc(100 + dx, 116, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = ink;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(100 + dx + 2.2, 113.5, 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fill();
  }

  // 口鼻
  ctx.beginPath();
  ctx.ellipse(100, 140, 21, 14, 0, 0, Math.PI * 2);
  ctx.fillStyle = muzzle;
  ctx.fill();

  ctx.fillStyle = ink;
  for (const dx of [-7, 7]) {
    ctx.beginPath();
    ctx.ellipse(100 + dx, 137, 2.4, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.beginPath();
  ctx.arc(100, 142, 7, 0.25 * Math.PI, 0.75 * Math.PI);
  ctx.lineWidth = 2;
  ctx.strokeStyle = ink;
  ctx.stroke();

  ctx.restore();
}
