import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { readdirSync } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = process.cwd();
const htmlFiles = readdirSync(root)
  .filter(file => file.endsWith('.html'))
  .reduce((acc: Record<string, string>, file) => {
    const name = file.replace('.html', '');
    acc[name] = path.resolve(root, file);
    return acc;
  }, {});

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      define: {
        // La clave Gemini NUNCA se expone al cliente (spec §1):
        // el chat va por /api/chat (server proxy). API_KEY solo para dev local.
        'process.env.API_KEY': JSON.stringify(env.API_KEY ?? ''),
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      build: {
        rollupOptions: {
          input: htmlFiles,
        },
      }
    };
});
