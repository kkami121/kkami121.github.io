import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// kkami121.github.io 는 사용자 페이지(루트 도메인)이므로 base 는 '/'
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
});
