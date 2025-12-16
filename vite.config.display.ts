import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';
import fs from 'fs';

export default defineConfig({
  base: '/display/',
  plugins: [
    react(),
    {
      name: 'copy-display-html',
      writeBundle() {
        const displayHtml = path.join(__dirname, 'dist/display/src/display.html');
        const indexHtml = path.join(__dirname, 'dist/display/index.html');
        if (fs.existsSync(displayHtml)) {
          fs.copyFileSync(displayHtml, indexHtml);
        }
      }
    }
  ],
  build: {
    target: 'esnext',
    outDir: 'dist/display',
    rollupOptions: {
      input: path.resolve(__dirname, 'src/display.html'),
      output: {
        entryFileNames: '[name]-[hash].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3002,
  },
});
