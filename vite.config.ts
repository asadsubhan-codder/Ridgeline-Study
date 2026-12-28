import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';

 export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    // The optional WebGL scene and its engine load after the study interface.
    chunkSizeWarningLimit: 750,
  },
  test: { include: ['src/**/*.test.ts'] },
});
