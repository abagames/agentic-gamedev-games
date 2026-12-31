import { defineConfig } from 'vite';

// GitHub Pages serves this directory as it is, so the bundle is written next to index.html and committed.
export default defineConfig({
  build: {
    outDir: '.', emptyOutDir: false, copyPublicDir: false, target: 'es2022', chunkSizeWarningLimit: 1500,
    rollupOptions: { input: 'src/main.ts', output: { entryFileNames: 'game.js', inlineDynamicImports: true } },
  },
});
