import { defineConfig } from 'vite';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
export default defineConfig({
  base: './',
  build: { rollupOptions: { input: { main: resolve('index.html'), outlookRedirect: resolve('outlook-redirect.html') } } },
  server: { proxy: { '/api': 'http://127.0.0.1:8787' } },
  plugins: [{
    name: 'version-service-worker',
    async closeBundle() {
      const path = resolve('dist/sw.js');
      try { const sw = await readFile(path, 'utf8'); await writeFile(path, sw.replace('__BUILD_VERSION__', Date.now().toString(36))); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
    },
  }],
});
