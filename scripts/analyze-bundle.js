/**
 * Bundle Size Analyzer
 * 
 * Analyzes the built extension bundle and reports sizes
 * Ensures content script is under 100KB gzipped
 */

import { readFileSync, statSync, readdirSync } from 'fs';
import { join } from 'path';
import { gzipSync } from 'zlib';

const DIST_DIR = 'dist';
const MAX_CONTENT_SCRIPT_SIZE = 100 * 1024; // 100KB in bytes

/**
 * Get gzipped size of a file
 */
function getGzipSize(filePath) {
  const content = readFileSync(filePath);
  const gzipped = gzipSync(content);
  return gzipped.length;
}

/**
 * Format bytes to human readable
 */
function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Analyze bundle sizes
 */
function analyzeBundles() {
  console.log('\n📦 Bundle Size Analysis\n');
  console.log('=' .repeat(60));
  
  let totalSize = 0;
  let totalGzipSize = 0;
  let contentScriptSize = 0;
  let contentScriptGzipSize = 0;
  
  // Analyze content script
  const contentScriptPath = join(DIST_DIR, 'src', 'content-script.js');
  try {
    const stats = statSync(contentScriptPath);
    const gzipSize = getGzipSize(contentScriptPath);
    
    contentScriptSize = stats.size;
    contentScriptGzipSize = gzipSize;
    
    console.log('\n🎯 Content Script (Critical):');
    console.log(`   File: ${formatBytes(stats.size)}`);
    console.log(`   Gzip: ${formatBytes(gzipSize)}`);
    
    if (gzipSize > MAX_CONTENT_SCRIPT_SIZE) {
      console.log(`   ⚠️  WARNING: Exceeds 100KB limit!`);
    } else {
      console.log(`   ✅ Within 100KB limit (${Math.round((gzipSize / MAX_CONTENT_SCRIPT_SIZE) * 100)}% used)`);
    }
    
    totalSize += stats.size;
    totalGzipSize += gzipSize;
  } catch (error) {
    console.log('   ❌ Not found');
  }
  
  // Analyze popup bundles
  console.log('\n📱 Popup Bundles:');
  const assetsDir = join(DIST_DIR, 'assets');
  try {
    const files = readdirSync(assetsDir);
    
    files.forEach(file => {
      const filePath = join(assetsDir, file);
      const stats = statSync(filePath);
      const gzipSize = getGzipSize(filePath);
      
      console.log(`   ${file}`);
      console.log(`      File: ${formatBytes(stats.size)} | Gzip: ${formatBytes(gzipSize)}`);
      
      totalSize += stats.size;
      totalGzipSize += gzipSize;
    });
  } catch (error) {
    console.log('   ❌ Assets directory not found');
  }
  
  // Summary
  console.log('\n' + '='.repeat(60));
  console.log('\n📊 Summary:');
  console.log(`   Total Size: ${formatBytes(totalSize)}`);
  console.log(`   Total Gzipped: ${formatBytes(totalGzipSize)}`);
  console.log(`   Content Script: ${formatBytes(contentScriptGzipSize)} (${Math.round((contentScriptGzipSize / totalGzipSize) * 100)}% of total)`);
  
  console.log('\n' + '='.repeat(60));
  
  // Exit with error if content script is too large
  if (contentScriptGzipSize > MAX_CONTENT_SCRIPT_SIZE) {
    console.log('\n❌ Build failed: Content script exceeds 100KB gzipped limit\n');
    process.exit(1);
  } else {
    console.log('\n✅ All bundle size requirements met!\n');
  }
}

// Run analysis
analyzeBundles();
