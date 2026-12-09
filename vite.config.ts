import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    exclude: ['pdfjs-dist'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/react-router-dom')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/pdf-lib') || id.includes('node_modules/pdfjs-dist')) {
            return 'vendor-pdf';
          }
          if (
            id.includes('node_modules/papaparse') ||
            id.includes('node_modules/jszip') ||
            id.includes('node_modules/js-yaml') ||
            id.includes('node_modules/marked') ||
            id.includes('node_modules/diff')
          ) {
            return 'vendor-data';
          }
        },
      },
    },
  },
})
