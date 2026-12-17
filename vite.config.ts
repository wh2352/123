import { defineConfig } from 'vite';

// GitHub Pages 项目页部署在 /<仓库名>/ 下，构建时用相对路径；
// 开发服务器仍使用根路径，避免 HMR 资源路径异常。
export default defineConfig(({ command }) => ({
  base: command === 'build' ? './' : '/',
}));
