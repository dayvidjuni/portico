import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv, searchForWorkspaceRoot } from 'vite';
import react from '@vitejs/plugin-react';

const root = fileURLToPath(new URL('./', import.meta.url));
const project = fileURLToPath(new URL('../', import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, project, 'PORT');
  const port = process.env.PORT || env.PORT || 3100;
  return {
    root,
    plugins: [react()],
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      fs: { allow: [searchForWorkspaceRoot(root), project] },
      proxy: { '/api': `http://127.0.0.1:${port}` },
    },
  };
});
