import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';

// kkami121.github.io 는 사용자 페이지(루트 도메인)이므로 base 는 '/'
// 페이지 2개: / (일반 사이트), /board/ (3D 보드 모드 — three.js 는 이 페이지에서만 로드)
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
  build: {
    // 보드 모드(three.js) 청크는 큰 게 정상
    chunkSizeWarningLimit: 1300,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        board: resolve(import.meta.dirname, 'board/index.html'),
      },
    },
  },
});
