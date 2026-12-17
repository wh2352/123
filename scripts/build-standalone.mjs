// 把 vite build 产物打包成一个可直接双击打开的单文件 HTML 演示
// 用法：npm run build:demo

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** 读取 dist 产物，内联 JS/CSS，返回自包含 HTML 字符串 */
export function buildStandalone(distDir, outFile) {
  let html = readFileSync(join(distDir, 'index.html'), 'utf8');

  const inline = (source) => source.replace(/<\/(script|style)/gi, '<\\/$1');

  html = html.replace(
    /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/,
    (_match, src) => `<script type="module">\n${inline(readFileSync(join(distDir, src.replace(/^\//, '')), 'utf8'))}\n</script>`
  );

  html = html.replace(
    /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/,
    (_match, href) => `<style>\n${inline(readFileSync(join(distDir, href.replace(/^\//, '')), 'utf8'))}\n</style>`
  );

  // 单文件没有 favicon.svg 可请求，直接内联成 data URI，避免 file:// 下的 404
  try {
    const favicon = readFileSync(join(distDir, 'favicon.svg'), 'utf8');
    html = html.replace(
      /<link rel="icon"[^>]*>/i,
      `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(favicon)}">`
    );
  } catch {
    // 没有 favicon 时忽略
  }

  html = html.replace(/<link rel="modulepreload"[^>]*>/g, '');

  if (outFile) writeFileSync(outFile, html, 'utf8');
  return html;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const output = resolve(root, '羊年烟花-演示.html');
  buildStandalone(resolve(root, 'dist'), output);
  console.log(`standalone demo written: ${output}`);
}
