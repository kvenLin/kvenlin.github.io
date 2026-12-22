import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'fs';

const packageJson = JSON.parse(readFileSync('./package.json', 'utf-8'));

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      base: '/',
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react(), {
        name: 'blog-post-index',
        enforce: 'pre',
        load(id) {
          const [file, query] = id.split('?');
          if (!file.endsWith('.md') || !new URLSearchParams(query).has('post-index')) return;
          const text = readFileSync(file, 'utf8');
          const header = text.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/)?.[0] ?? '';
          const excerpt = text.slice(header.length).trim().slice(0, 480);
          return 'export default ' + JSON.stringify(header + excerpt);
        },
      }],
      define: {
        '__BUILD_TIME__': JSON.stringify(new Date().toISOString()),
        '__APP_VERSION__': JSON.stringify(packageJson.version)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
