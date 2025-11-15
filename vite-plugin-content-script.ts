import type { Plugin } from 'vite';
import { resolve } from 'path';

/**
 * Custom Vite plugin to bundle content script as a single IIFE file
 * This ensures the content script works in Chrome without ES module issues
 */
export function contentScriptPlugin(): Plugin {
  return {
    name: 'content-script-plugin',
    apply: 'build',
    config(config) {
      // Override output format for content script only
      return {
        build: {
          rollupOptions: {
            output: {
              // Force content script to be inlined (no external imports)
              manualChunks: (id) => {
                // Don't split content script or its dependencies
                if (id.includes('src/content/') || 
                    id.includes('src/shared/storage') ||
                    id.includes('src/shared/messaging') ||
                    id.includes('src/types')) {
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
        }
      };
    }
  };
}
