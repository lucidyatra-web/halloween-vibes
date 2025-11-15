/**
 * Post-build script to inline all dependencies into content script
 * This fixes the ES module import issue in Chrome extensions
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const distDir = path.resolve(__dirname, '../dist');
const contentScriptPath = path.join(distDir, 'src/content-script.js');
const assetsDir = path.join(distDir, 'assets');

console.log('🔧 Inlining content script dependencies...');

try {
  // Read the content script
  let contentScript = fs.readFileSync(contentScriptPath, 'utf-8');
  
  // Find all import statements
  const importRegex = /import\{[^}]+\}from"([^"]+)"/g;
  const imports = [];
  let match;
  
  while ((match = importRegex.exec(contentScript)) !== null) {
    imports.push({
      statement: match[0],
      path: match[1]
    });
  }
  
  console.log(`Found ${imports.length} imports to inline`);
  
  // Inline each import
  for (const imp of imports) {
    // Resolve relative path from content-script.js location
    const contentScriptDir = path.dirname(contentScriptPath);
    const importPath = path.resolve(contentScriptDir, imp.path);
    
    if (fs.existsSync(importPath)) {
      console.log(`  Inlining: ${imp.path}`);
      let importedCode = fs.readFileSync(importPath, 'utf-8');
      
      // Extract the exported names from the import statement
      // Example: import{s as o,o as t}from"../assets/messageTypes-Ce6HhL2L.js"
      const importMatch = imp.statement.match(/import\{([^}]+)\}from/);
      
      if (importMatch) {
        const imports = importMatch[1].split(',').map(i => {
          const parts = i.trim().split(' as ');
          return {
            exported: parts[0].trim(),
            local: parts[1] ? parts[1].trim() : parts[0].trim()
          };
        });
        
        // Find what was exported in the imported file
        const exportMatch = importedCode.match(/export\s*\{([^}]+)\}/);
        let exportedVars = {};
        
        if (exportMatch) {
          const exports = exportMatch[1].split(',').map(e => {
            const parts = e.trim().split(' as ');
            const localName = parts[0].trim();
            const exportedName = parts[1] ? parts[1].trim() : localName;
            return { localName, exportedName };
          });
          
          exports.forEach(exp => {
            exportedVars[exp.exportedName] = exp.localName;
          });
        }
        
        // Remove export statement from imported code
        importedCode = importedCode.replace(/export\s*\{[^}]+\}\s*;?\s*$/gm, '');
        
        // Wrap imported code in IIFE to avoid variable conflicts and return the exports
        const exportVarNames = imports.map(imp => exportedVars[imp.exported] || imp.exported);
        const localVarNames = imports.map(imp => imp.local);
        
        const wrappedCode = `const {${localVarNames.join(',')}}=(function(){${importedCode};return {${exportVarNames.map((v, i) => `${localVarNames[i]}:${v}`).join(',')}};})();`;
        
        // Remove the import statement and add the wrapped code
        contentScript = contentScript.replace(imp.statement, wrappedCode);
      } else {
        // Fallback: just prepend the code
        importedCode = importedCode.replace(/export\s*\{[^}]+\}\s*;?\s*$/gm, '');
        contentScript = contentScript.replace(imp.statement, '');
        contentScript = importedCode + '\n' + contentScript;
      }
    } else {
      console.warn(`  ⚠️  Import not found: ${importPath}`);
    }
  }
  
  // Remove any remaining export statements from the final content script
  contentScript = contentScript.replace(/export\s*\{[^}]+\}\s*;?\s*$/gm, '');
  
  // Write the inlined content script
  fs.writeFileSync(contentScriptPath, contentScript);
  
  console.log('✅ Content script dependencies inlined successfully!');
  console.log(`📦 Final size: ${(contentScript.length / 1024).toFixed(2)} KB`);
  
} catch (error) {
  console.error('❌ Failed to inline content script:', error);
  process.exit(1);
}
