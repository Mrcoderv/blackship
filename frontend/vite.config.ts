import { unplugin as importMetaEnv } from '@import-meta-env/unplugin';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';

export default defineConfig(({ command }) => ({
  plugins: [
    tanstackRouter({
      target: 'react',
      routesDirectory: './src/app/routes', // routing folder belongs to app
      generatedRouteTree: './src/app/route-tree.gen.ts',
    }),
    react(),
    tailwindcss(),
    tsconfigPaths(),
    // Builds read runtime.env.example keys from the container env at start; dev keeps Vite's .env.
    ...(command === 'build'
      ? [importMetaEnv.vite({ example: 'runtime.env.example', transformMode: 'runtime' })]
      : []),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
}));
