import { defineConfig } from 'vite';

// dev: sirve la demo (demo/index.html). build: genera solo dist/chint.js y dist/chint.css.
export default defineConfig({
  server: { open: '/demo/' },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    copyPublicDir: false,
    lib: {
      entry: 'src/index.js',
      formats: ['es'],
      fileName: () => 'chint.js',
      cssFileName: 'chint',
    },
  },
});
