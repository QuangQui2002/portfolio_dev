import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // `npm run dev:api` (mode "api") → chuyển /api sang backend Express đang chạy ở máy
  const apiTarget = env.VITE_API_PROXY;

  return {
    plugins: [vue()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      port: 5173,
      // /admin cũng do backend phục vụ
      proxy: apiTarget ? { '/api': { target: apiTarget, changeOrigin: true }, '/admin': { target: apiTarget, changeOrigin: true } } : undefined,
    },
    build: {
      outDir: 'dist',
      assetsInlineLimit: 0, // ảnh luôn là file riêng (không nhúng base64)
      chunkSizeWarningLimit: 1200, // html2pdf.js khá nặng nhưng chỉ tải khi bấm "Tải PDF"
    },
  };
});
