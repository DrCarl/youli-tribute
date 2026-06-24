/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// base:'./' + singlefile：把 JS/CSS 内联进单个 index.html，
// 媒体（图片/音频/视频/字体）保持外部相对引用，使「双击 index.html」离线可用
// （普通 type=module 构建在 file:// 下会被浏览器 CORS 拦截）。
export default defineConfig({
  base: './',
  plugins: [viteSingleFile({ useRecommendedBuildConfig: false, removeViteModuleLoader: true })],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    cssCodeSplit: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
  test: { environment: 'jsdom', include: ['test/**/*.test.ts'] },
});
