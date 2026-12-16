import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  server: {
    port: 5173,
    // Bỏ qua thư mục của Visual Studio (tránh lỗi "EBUSY: resource busy or locked" trên Windows)
    watch: { ignored: ['**/.vs/**'] },
  },
});
