// Fireworks Particle Engine - 烟花粒子引擎

import { drawGoatEmblem } from './goat';

// 国潮配色方案（含羊年青瓷绿与羊脂白）
export const GUOCHAO_COLORS = [
  '#E8363B', // 中国红
  '#FFD700', // 金色
  '#FF6B35', // 橘红
  '#FF4D6A', // 桃红
  '#FFA500', // 橙色
  '#FF1744', // 朱砂红
  '#FFAB00', // 琥珀金
  '#FF8A65', // 珊瑚橘
  '#FFE082', // 淡金
  '#63C6A5', // 青瓷绿 (丁未羊年)
  '#F5F0E1', // 羊脂白
  '#FFFFFF', // 白色点缀
];

// 祝福语列表 (混入了羊年与一些小心思 💕)
export const BLESSINGS = [
  '羊年大吉',
  '三阳开泰',
  '喜气洋洋',
  '羊羊得意',
  '丁未安康',
  '新年快乐',
  '恭喜发财',
  '万事如意',
  '心想事成',
  '吉祥如意',
  '大吉大利',
  '年年有余',
  '晓玟快乐',
  '想你了',
  '月色真美',
  '你好特别',
  '遇见你真好',
  '一起跨年',
];

// 情话列表
export const LOVE_WHISPERS = [
  { text: '羊年的第一缕春风，先吹向你', sub: '— 丁未年，宜相见，宜欢喜' },
  { text: '三阳开泰，愿你岁岁平安，年年有我', sub: '' },
  { text: '想和你一起，把羊年的每一天都过成节日', sub: '' },
  { text: '今晚月色真美', sub: '— 夏目漱石说这是「我爱你」的意思' },
  { text: '遇见你之后，我就开始计较月亮的圆缺了', sub: '' },
  { text: '你笑起来的时候，全世界都亮了', sub: '' },
  { text: '我想把整个新年的烟花都放给你看', sub: '' },
  { text: '每一朵烟花绽放，都在替我说想你', sub: '' },
  { text: '风有时很大，但你别害怕，我一直都在', sub: '' },
  { text: '想和你一起看第一场雪，也想和你一起数最后一颗星', sub: '' },
  { text: '遇见你，是今年最好的运气', sub: '' },
  { text: '人间忽晚，山河已秋，而你是人间的温柔', sub: '' },
  { text: '世间万物不及你眼中星河万顷', sub: '' },
  { text: '我见众生皆草木，唯你是青山', sub: '' },
  { text: '往后余生，风雪是你，平淡是你', sub: '' },
  { text: '新的一年，最想见的人还是你', sub: '' },
  { text: '你是我眼里最美的风景，比烟花还耀眼', sub: '（真的，我说认真的）' },
  { text: '如果你也刚好在看烟花，那这朵是我放给你的', sub: '' },
  { text: '咩～ 这是一只替我说喜欢你的小羊', sub: '（它不肯走，说想多陪你一会儿）' },
];

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX?: number;
  targetY?: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  size: number;
  decay: number;
  gravity: number;
  isText: boolean;
  settling: boolean;
  trail: { x: number; y: number; alpha: number }[];
}

export interface Firework {
  x: number;
  y: number;
  targetY: number;
  vy: number;
  color: string;
  exploded: boolean;
  particles: Particle[];
  trail: { x: number; y: number; alpha: number }[];
  shape: 'circle' | 'heart' | 'star' | 'ring' | 'chrysanthemum' | 'goat' | 'text';
  blessing?: string;
}

type Point = { x: number; y: number };
type BurstShape = Exclude<Firework['shape'], 'text' | 'goat'>;

const TAU = Math.PI * 2;
const pick = <T,>(list: T[]): T => list[(Math.random() * list.length) | 0];

// ---------- 形状点集（相对中心） ----------

function polar(count: number, rOf: (i: number, angle: number) => number): Point[] {
  const points: Point[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * TAU;
    const r = rOf(i, angle);
    points.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
  }
  return points;
}

const SHAPE_BUILDERS: Record<BurstShape, (count: number, radius: number) => Point[]> = {
  circle: (count, radius) => polar(count, () => radius * (0.8 + Math.random() * 0.4)),
  heart: (count, radius) => {
    const points: Point[] = [];
    for (let i = 0; i < count; i++) {
      const t = (i / count) * TAU;
      points.push({
        x: radius * Math.pow(Math.sin(t), 3),
        y: (-radius * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))) / 16,
      });
    }
    return points;
  },
  star: (count, radius) =>
    polar(count, (i) => {
      const local = (i % (count / 5)) / (count / 5);
      return radius * (0.4 + 0.6 * (1 - Math.abs(2 * local - 1)));
    }),
  ring: (count, radius) => {
    const perRing = Math.floor(count / 3);
    const points: Point[] = [];
    for (let ring = 0; ring < 3; ring++) {
      const r = radius * (0.5 + ring * 0.25);
      for (let i = 0; i < perRing; i++) {
        const angle = (i / perRing) * TAU;
        points.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
      }
    }
    return points;
  },
  chrysanthemum: (count, radius) =>
    polar(count, (i, angle) => radius * (0.3 + 0.7 * Math.abs(Math.cos(angle * 6))) * (i / count)),
};

// ---------- 羊头 / 文字点集（带缓存） ----------

const goatCache = new Map<number, Point[]>();

function getGoatPoints(radius: number): Point[] {
  const bucket = Math.round(radius / 10);
  const cached = goatCache.get(bucket);
  if (cached) return cached;

  const r = bucket * 10;
  const size = r * 2.2;
  const pad = 16;
  const offscreen = document.createElement('canvas');
  offscreen.width = Math.ceil(size + pad * 2);
  offscreen.height = Math.ceil(size + pad * 2);
  const ctx = offscreen.getContext('2d');
  if (!ctx) return [];

  drawGoatEmblem(ctx, offscreen.width / 2, offscreen.height / 2, size, { mono: true, glow: false });

  const imageData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);
  const points: Point[] = [];
  const step = Math.max(3, Math.round(size / 70));
  for (let y = 0; y < offscreen.height; y += step) {
    for (let x = 0; x < offscreen.width; x += step) {
      if (imageData.data[(y * offscreen.width + x) * 4 + 3] > 128) {
        points.push({ x: x - offscreen.width / 2, y: y - offscreen.height / 2 });
      }
    }
  }

  const result = decimate(points, 460);
  if (goatCache.size > 12) goatCache.clear();
  goatCache.set(bucket, result);
  return result;
}

const textCache = new Map<string, Point[]>();

function getTextPoints(text: string, canvasWidth: number): Point[] {
  const fontSize = Math.min(80, canvasWidth * 0.12);
  const key = `${text}|${fontSize.toFixed(1)}`;
  const cached = textCache.get(key);
  if (cached) return cached;

  const offscreen = document.createElement('canvas');
  offscreen.width = Math.ceil(text.length * fontSize + 40);
  offscreen.height = Math.ceil(fontSize + 40);
  const ctx = offscreen.getContext('2d');
  if (!ctx) return [];

  ctx.fillStyle = '#fff';
  ctx.font = `bold ${fontSize}px "SimHei", "Microsoft YaHei", "Noto Sans SC", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, offscreen.width / 2, offscreen.height / 2);

  const imageData = ctx.getImageData(0, 0, offscreen.width, offscreen.height);
  const points: Point[] = [];
  const step = 3;
  for (let y = 0; y < offscreen.height; y += step) {
    for (let x = 0; x < offscreen.width; x += step) {
      if (imageData.data[(y * offscreen.width + x) * 4 + 3] > 128) {
        points.push({ x: x - offscreen.width / 2, y: y - offscreen.height / 2 });
      }
    }
  }

  const result = decimate(points, 500);
  if (textCache.size > 40) textCache.clear();
  textCache.set(key, result);
  return result;
}

function decimate(points: Point[], max: number): Point[] {
  const stride = Math.ceil(points.length / max);
  if (stride <= 1) return points;
  const out: Point[] = [];
  for (let i = 0; i < points.length; i += stride) out.push(points[i]);
  return out;
}

// ---------- 粒子创建 ----------

export function createExplosionParticles(
  x: number,
  y: number,
  shape: Firework['shape'],
  color: string,
  blessing?: string,
  canvasWidth: number = 800
): Particle[] {
  const particles: Particle[] = [];

  // 文字烟花（文字像素 → 粒子）
  if (shape === 'text' && blessing) {
    for (const pt of getTextPoints(blessing, canvasWidth)) {
      const angle = Math.random() * TAU;
      const speed = Math.random() * 6 + 2;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        targetX: x + pt.x,
        targetY: y + pt.y,
        color: GUOCHAO_COLORS[(Math.random() * 4) | 0],
        alpha: 1,
        life: 180,
        maxLife: 180,
        size: 2.5,
        decay: 0.003,
        gravity: 0,
        isText: true,
        settling: false,
        trail: [],
      });
    }
    return particles;
  }

  const radius = 100 + Math.random() * 60;
  const points =
    shape === 'goat'
      ? getGoatPoints(radius)
      : shape === 'text'
        ? SHAPE_BUILDERS.circle(120, radius)
        : SHAPE_BUILDERS[shape](shape === 'chrysanthemum' ? 200 : 120, radius);

  const baseIdx = Math.max(0, GUOCHAO_COLORS.indexOf(color));

  for (const pt of points) {
    const angle = Math.atan2(pt.y, pt.x);
    const speed = Math.hypot(pt.x, pt.y) / 30 + Math.random();

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: GUOCHAO_COLORS[Math.random() > 0.7 ? (Math.random() * GUOCHAO_COLORS.length) | 0 : baseIdx],
      alpha: 1,
      life: 60 + Math.random() * 40,
      maxLife: 100,
      size: 2 + Math.random() * 2,
      decay: 0.008 + Math.random() * 0.005,
      gravity: 0.03,
      isText: false,
      settling: false,
      trail: [],
    });
  }

  return particles;
}

// ---------- 更新 ----------

export function updateParticle(p: Particle): boolean {
  if (p.isText) {
    if (!p.settling) {
      p.life--;
      if (p.life < 140) p.settling = true;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.trail.push({ x: p.x, y: p.y, alpha: p.alpha * 0.5 });
      if (p.trail.length > 5) p.trail.shift();
      return p.life > 0;
    }
    // 落位到文字像素点；alpha 必须限制在 [0,1]，否则颜色字符串非法
    p.x += ((p.targetX ?? p.x) - p.x) * 0.08;
    p.y += ((p.targetY ?? p.y) - p.y) * 0.08;
    p.life--;
    p.alpha = Math.min(1, Math.max(0, p.life / 60));
    return p.life > 0;
  }

  p.trail.push({ x: p.x, y: p.y, alpha: p.alpha * 0.3 });
  if (p.trail.length > 6) p.trail.shift();

  p.x += p.vx;
  p.y += p.vy;
  p.vy += p.gravity;
  p.vx *= 0.98;
  p.vy *= 0.98;
  p.alpha -= p.decay;
  p.life--;
  p.size *= 0.995;

  return p.alpha > 0 && p.life > 0;
}

const SHAPES: Firework['shape'][] = ['circle', 'heart', 'heart', 'star', 'ring', 'chrysanthemum', 'text', 'heart', 'goat'];

export function createFirework(
  x: number,
  canvasHeight: number,
  forceShape?: Firework['shape'],
  forceBlessing?: string
): Firework {
  const shape = forceShape ?? pick(SHAPES);
  return {
    x,
    y: canvasHeight,
    targetY: canvasHeight * (0.15 + Math.random() * 0.35),
    vy: -(8 + Math.random() * 4),
    color: GUOCHAO_COLORS[(Math.random() * 6) | 0],
    exploded: false,
    particles: [],
    trail: [],
    shape,
    blessing: shape === 'text' ? (forceBlessing ?? pick(BLESSINGS)) : undefined,
  };
}

export function updateFirework(fw: Firework, canvasWidth: number): boolean {
  if (!fw.exploded) {
    fw.trail.push({ x: fw.x, y: fw.y, alpha: 1 });
    if (fw.trail.length > 12) fw.trail.shift();
    fw.y += fw.vy;
    fw.vy *= 0.98;
    if (fw.y <= fw.targetY || fw.vy >= -1) {
      fw.exploded = true;
      fw.particles = createExplosionParticles(fw.x, fw.y, fw.shape, fw.color, fw.blessing, canvasWidth);
    }
    return true;
  }

  // 原地压缩，避免每帧创建新数组
  let write = 0;
  for (const p of fw.particles) {
    if (updateParticle(p)) fw.particles[write++] = p;
  }
  fw.particles.length = write;

  let trailWrite = 0;
  for (const t of fw.trail) {
    t.alpha *= 0.9;
    if (t.alpha > 0.01) fw.trail[trailWrite++] = t;
  }
  fw.trail.length = trailWrite;

  return fw.particles.length > 0 || fw.trail.length > 0;
}

// ---------- 绘制（批量路径 + 光晕贴图） ----------

const glowSprites = new Map<string, HTMLCanvasElement>();

function getGlowSprite(color: string): HTMLCanvasElement {
  let sprite = glowSprites.get(color);
  if (!sprite) {
    sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    const g = sprite.getContext('2d')!;
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(32, 32, 32, 0, TAU);
    g.fill();
    glowSprites.set(color, sprite);
  }
  return sprite;
}

// 按「颜色 + 透明度档位」聚合圆形，一帧只做几十次 fill
function addCircle(paths: Map<string, Path2D>, color: string, alpha: number, x: number, y: number, r: number) {
  const level = Math.max(1, Math.min(8, Math.round(alpha * 8)));
  const key = color + level;
  let path = paths.get(key);
  if (!path) {
    path = new Path2D();
    paths.set(key, path);
  }
  path.moveTo(x + r, y);
  path.arc(x, y, r, 0, TAU);
}

// 拖尾用折线批量描边：比逐点画圆少一个数量级的绘制指令
function addTrail(
  paths: Map<string, Path2D>,
  color: string,
  alpha: number,
  width: number,
  points: { x: number; y: number }[]
) {
  if (points.length < 2) return;
  const level = Math.max(1, Math.min(8, Math.round(alpha * 8)));
  const key = `${color}${level}${Math.max(1, Math.round(width))}`;
  let path = paths.get(key);
  if (!path) {
    path = new Path2D();
    paths.set(key, path);
  }
  path.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) path.lineTo(points[i].x, points[i].y);
}

export function drawFireworks(
  ctx: CanvasRenderingContext2D,
  fireworks: Firework[],
  width: number,
  height: number
) {
  ctx.fillStyle = 'rgba(10, 5, 15, 0.15)';
  ctx.fillRect(0, 0, width, height);

  const dots = new Map<string, Path2D>();
  const trails = new Map<string, Path2D>();
  const glows: { color: string; alpha: number; x: number; y: number; r: number }[] = [];

  for (const fw of fireworks) {
    if (!fw.exploded) {
      addTrail(trails, '#FFDC96', 0.55, 2, fw.trail);
      addCircle(dots, fw.color, 1, fw.x, fw.y, 3);
      glows.push({ color: '#FFFFC8', alpha: 0.8, x: fw.x, y: fw.y, r: 8 });
    }

    for (const p of fw.particles) {
      if (p.trail.length > 1) addTrail(trails, p.color, p.alpha * 0.35, p.size, p.trail);
      addCircle(dots, p.color, p.alpha, p.x, p.y, p.size);
      if (p.size > 2.4) glows.push({ color: p.color, alpha: p.alpha, x: p.x, y: p.y, r: p.size * 3 });
    }
  }

  for (const [key, path] of trails) {
    const len = key.length;
    ctx.globalAlpha = Number(key[len - 2]) / 8;
    ctx.strokeStyle = key.slice(0, 7);
    ctx.lineWidth = Number(key[len - 1]);
    ctx.stroke(path);
  }
  ctx.globalAlpha = 1;

  for (const [key, path] of dots) {
    ctx.globalAlpha = Number(key.slice(7)) / 8;
    ctx.fillStyle = key.slice(0, 7);
    ctx.fill(path);
  }
  ctx.globalAlpha = 1;

  for (const g of glows) {
    ctx.globalAlpha = Math.min(1, g.alpha) * 0.235;
    ctx.drawImage(getGlowSprite(g.color), g.x - g.r, g.y - g.r, g.r * 2, g.r * 2);
  }
  ctx.globalAlpha = 1;
}
