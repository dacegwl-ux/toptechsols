import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The API, SSR and this dev server run in one Express process (see server/src/ssr.js),
  // so no proxy is needed. /shared is imported from the repository root.
  server: { fs: { allow: ['..'] } },
  build: {
    target: 'es2020',
    sourcemap: false,
    // Never inline fonts/images as data: URIs — the production CSP only allows same-origin files.
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/') || id.includes('node_modules/react-router') || id.includes('node_modules/scheduler'))
            return 'react';
          return undefined;
        },
      },
    },
  },
  // Bundle simple-icons into the server build so only the few icons used are loaded.
  ssr: { noExternal: ['simple-icons'] },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
    css: false,
  },
});
