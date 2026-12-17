// WebGL 粒子渲染器（带 Canvas2D 回退）
// 所有粒子/拖尾合并为一个 POINTS draw call，光晕由片元着色器生成

import { drawFireworks, type Firework } from './utils/fireworks';

export interface FireworksRenderer {
  kind: 'webgl' | '2d';
  render(fireworks: Firework[], width: number, height: number): void;
}

const VERTEX_SHADER = `
attribute vec2 a_pos;
attribute float a_size;
attribute vec4 a_color;
uniform vec2 u_res;
varying vec4 v_color;
void main() {
  vec2 clip = (a_pos / u_res) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = a_size;
  v_color = a_color;
}`;

const FRAGMENT_SHADER = `
precision mediump float;
varying vec4 v_color;
void main() {
  float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
  if (d > 1.0) discard;
  float core = smoothstep(0.55, 0.0, d);
  float glow = pow(1.0 - d, 1.6);
  float alpha = v_color.a * (core + glow * 0.5);
  gl_FragColor = vec4(v_color.rgb, min(1.0, alpha));
}`;

const STRIDE = 7; // x, y, size, r, g, b, a
const MAX_POINTS = 24000;

const colorCache = new Map<string, [number, number, number]>();

function rgbOf(color: string): [number, number, number] {
  let rgb = colorCache.get(color);
  if (!rgb) {
    rgb = [
      parseInt(color.slice(1, 3), 16) / 255,
      parseInt(color.slice(3, 5), 16) / 255,
      parseInt(color.slice(5, 7), 16) / 255,
    ];
    colorCache.set(color, rgb);
  }
  return rgb;
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createWebGLRenderer(gl: WebGLRenderingContext): FireworksRenderer['render'] | null {
  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const data = new Float32Array(MAX_POINTS * STRIDE);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

  const aPos = gl.getAttribLocation(program, 'a_pos');
  const aSize = gl.getAttribLocation(program, 'a_size');
  const aColor = gl.getAttribLocation(program, 'a_color');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, STRIDE * 4, 0);
  gl.enableVertexAttribArray(aSize);
  gl.vertexAttribPointer(aSize, 1, gl.FLOAT, false, STRIDE * 4, 8);
  gl.enableVertexAttribArray(aColor);
  gl.vertexAttribPointer(aColor, 4, gl.FLOAT, false, STRIDE * 4, 12);

  const uRes = gl.getUniformLocation(program, 'u_res');
  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  let count = 0;
  const push = (x: number, y: number, size: number, r: number, g: number, b: number, a: number) => {
    if (count >= MAX_POINTS) return;
    const o = count * STRIDE;
    data[o] = x;
    data[o + 1] = y;
    data[o + 2] = size;
    data[o + 3] = r;
    data[o + 4] = g;
    data[o + 5] = b;
    data[o + 6] = a;
    count++;
  };

  return (fireworks, width, height) => {
    count = 0;
    for (const fw of fireworks) {
      if (!fw.exploded) {
        for (const t of fw.trail) push(t.x, t.y, 2.6, 1, 0.86, 0.59, t.alpha * 0.5);
        push(fw.x, fw.y, 16, 1, 1, 0.85, 0.5);
        const [r, g, b] = rgbOf(fw.color);
        push(fw.x, fw.y, 6, r, g, b, 1);
        continue;
      }
      for (const p of fw.particles) {
        const [r, g, b] = rgbOf(p.color);
        for (const t of p.trail) push(t.x, t.y, p.size * 1.8, r, g, b, t.alpha * 0.45);
        push(p.x, p.y, p.size * 3.4, r, g, b, p.alpha);
      }
    }

    gl.viewport(0, 0, width, height);
    gl.clearColor(10 / 255, 5 / 255, 15 / 255, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uRes, width, height);
    gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, count * STRIDE), gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.POINTS, 0, count);
  };
}

/** 优先使用 WebGL，环境不支持时回退到原来的 Canvas2D 渲染 */
export function createRenderer(canvas: HTMLCanvasElement): FireworksRenderer {
  try {
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
    }) as WebGLRenderingContext | null;
    if (gl) {
      const render = createWebGLRenderer(gl);
      if (render) return { kind: 'webgl', render };
    }
  } catch {
    // 继续走 2D 回退
  }

  const ctx = canvas.getContext('2d')!;
  return {
    kind: '2d',
    render: (fireworks, width, height) => drawFireworks(ctx, fireworks, width, height),
  };
}
