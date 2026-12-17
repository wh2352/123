import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildStandalone } from '../scripts/build-standalone.mjs';

const INDEX_HTML =
  '<html><head><script type="module" crossorigin src="/assets/app.js"></script>' +
  '<link rel="stylesheet" crossorigin href="/assets/app.css"></head><body><div id="root"></div></body></html>';

function makeDist(js: string, css: string) {
  const dir = mkdtempSync(join(tmpdir(), 'demo-dist-'));
  mkdirSync(join(dir, 'assets'));
  writeFileSync(join(dir, 'assets', 'app.js'), js);
  writeFileSync(join(dir, 'assets', 'app.css'), css);
  writeFileSync(join(dir, 'index.html'), INDEX_HTML);
  return dir;
}

describe('单文件演示（回归：file:// 直接打开白屏）', () => {
  it('产物不残留任何外部 /assets/ 引用，JS/CSS 全部内联', () => {
    const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789 {}();:=';
    fc.assert(
      fc.property(
        fc.stringOf(fc.constantFrom(...alphabet), { maxLength: 120 }),
        fc.stringOf(fc.constantFrom(...alphabet), { maxLength: 120 }),
        (js, css) => {
          const dir = makeDist(js, css);
          const html = buildStandalone(dir);
          expect(html).not.toMatch(/(src|href)="\/assets\//);
          expect(html).not.toContain('modulepreload');
          expect(html).toContain('<style>');
          expect(html).toContain('<script type="module">');
        }
      ),
      { numRuns: 20 }
    );
  });

  it('内联脚本/样式里出现 </script>、</style> 时不会破坏 HTML 结构', () => {
    const dir = makeDist('const s = "</script><b>boom</b>";', 'body::after{content:"</style>"}');
    const html = buildStandalone(dir);
    expect(html).not.toContain('</script><b>boom</b>');
    expect(html).not.toContain('"</style>"');
    expect(html).toContain('<\\/script>');
    expect(html).toContain('<\\/style>');
  });
});
