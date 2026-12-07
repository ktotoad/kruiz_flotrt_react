import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import tailwindcss from '@tailwindcss/vite';

/**
 * Сборка виджета поиска туров для встраивания на внешние страницы.
 * npm run build:widget
 */
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [['babel-plugin-react-compiler']],
      },
    }),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: 'dist-widget',
    emptyDirOut: true,
    rollupOptions: {
      input: path.resolve(__dirname, 'tours-widget.html'),
      output: {
        entryFileNames: 'tours-widget.js',
        chunkFileNames: 'tours-widget.[hash].js',
        assetFileNames: (assetInfo) => {
          const name = assetInfo.name || '';
          if (name.endsWith('.css')) return 'tours-widget.css';
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
});
