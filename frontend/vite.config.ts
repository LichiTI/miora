import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: '../static', // 直接打包到 FastAPI 的 static 目录
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (
            id.includes('/recharts/') ||
            id.includes('\\recharts\\') ||
            id.includes('/d3-') ||
            id.includes('\\d3-')
          ) {
            return 'vendor-charts';
          }
          if (
            id.includes('/katex/') ||
            id.includes('\\katex\\') ||
            id.includes('/react-markdown/') ||
            id.includes('\\react-markdown\\') ||
            id.includes('/remark-') ||
            id.includes('\\remark-') ||
            id.includes('/rehype-') ||
            id.includes('\\rehype-') ||
            id.includes('/unified/') ||
            id.includes('\\unified\\') ||
            id.includes('/micromark') ||
            id.includes('\\micromark') ||
            id.includes('/mdast-') ||
            id.includes('\\mdast-') ||
            id.includes('/hast-') ||
            id.includes('\\hast-')
          ) {
            return 'vendor-markdown';
          }
          if (id.includes('/@radix-ui/') || id.includes('\\@radix-ui\\')) {
            return 'vendor-radix';
          }
          if (
            id.includes('/react-dom/') ||
            id.includes('\\react-dom\\') ||
            id.includes('/react/') ||
            id.includes('\\react\\') ||
            id.includes('/react-router') ||
            id.includes('\\react-router') ||
            id.includes('/scheduler/') ||
            id.includes('\\scheduler\\') ||
            id.includes('/zustand/') ||
            id.includes('\\zustand\\')
          ) {
            return 'vendor-react';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    proxy: {
      // API（网关端点）
      '/v1': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      // 管理控制台登录（JWT）
      '/auth': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      // 初始化向导
      '/setup': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
});