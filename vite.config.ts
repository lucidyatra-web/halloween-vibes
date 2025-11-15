import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { visualizer } from 'rollup-plugin-visualizer'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

export default defineConfig({
  plugins: [
    react(),
    // Bundle analyzer - generates stats.html after build
    visualizer({
      filename: 'dist/stats.html',
      open: false,
      gzipSize: true,
      brotliSize: true,
    }) as any,
  ],
  build: {
    outDir: 'dist',
    target: 'es2020',
    minify: 'terser',
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'index.html'),
        'service-worker': resolve(__dirname, 'src/background/service-worker.ts'),
        'content-script': resolve(__dirname, 'src/content/content.ts')
      },
      output: {
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'service-worker') {
            return 'src/service-worker.js'
          }
          if (chunkInfo.name === 'content-script') {
            return 'src/content-script.js'
          }
          return 'assets/[name]-[hash].js'
        },
        // Use ES modules format (Chrome extensions support it)
        format: 'es',
        // Inline all imports for content script to avoid module loading issues
        inlineDynamicImports: false,
        // Code splitting for vendor bundles (popup only, not content script)
        manualChunks: (id, { getModuleInfo }) => {
          // Check if this module is imported by content script
          const moduleInfo = getModuleInfo(id);
          if (moduleInfo) {
            const importers = Array.from(moduleInfo.importers);
            const isContentScriptDependency = importers.some(importer => 
              importer.includes('src/content/') || 
              importer.includes('content-script')
            );
            
            // Don't split anything that content script depends on
            if (isContentScriptDependency || id.includes('src/content/')) {
              return undefined;
            }
          }
          
          // Don't split background script
          if (id.includes('src/background/')) {
            return undefined;
          }
          
          // Split vendor libraries for popup only
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom')) {
              return 'vendor-react';
            }
            if (id.includes('framer-motion')) {
              return 'vendor-motion';
            }
            return 'vendor';
          }
        }
      }
    }
  },
  server: {
    port: 5173,
    hmr: {
      host: 'localhost'
    }
  }
})