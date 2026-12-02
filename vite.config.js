import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const rougeFile = 'ROUGE — Мотозапчасти.html';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'copy-rouge-preview',
      apply: 'build',
      async generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: rougeFile,
          source: await readFile(new URL(rougeFile, import.meta.url)),
        });
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        comparison: fileURLToPath(new URL('./index.html', import.meta.url)),
        volt: fileURLToPath(new URL('./volt.html', import.meta.url)),
      },
    },
  },
});
