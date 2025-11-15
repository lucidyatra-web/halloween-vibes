/**
 * Content Script Injection Performance Profiler
 * 
 * Creates a test HTML file that measures content script injection time
 * Target: < 50ms for initial injection
 */

import { writeFileSync } from 'fs';
import { join } from 'path';

const testHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Content Script Performance Test</title>
  <style>
    body {
      font-family: 'Inter', sans-serif;
      max-width: 800px;
      margin: 50px auto;
      padding: 20px;
      background: #f5f5f5;
    }
    .test-card {
      background: white;
      border-radius: 12px;
      padding: 30px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      margin-bottom: 20px;
    }
    .metric {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 15px;
      margin: 10px 0;
      background: #f8f9fa;
      border-radius: 8px;
      border-left: 4px solid #667eea;
    }
    .metric.success {
      border-left-color: #10b981;
    }
    .metric.warning {
      border-left-color: #f59e0b;
    }
    .metric.error {
      border-left-color: #ef4444;
    }
    .metric-label {
      font-weight: 600;
      color: #374151;
    }
    .metric-value {
      font-size: 24px;
      font-weight: 700;
      color: #1f2937;
    }
    .instructions {
      background: #fef3c7;
      border: 2px solid #fbbf24;
      border-radius: 8px;
      padding: 20px;
      margin-bottom: 20px;
    }
    .instructions h3 {
      margin-top: 0;
      color: #92400e;
    }
    .instructions ol {
      margin: 10px 0;
      padding-left: 20px;
    }
    .instructions li {
      margin: 8px 0;
      color: #78350f;
    }
    h1 {
      color: #1f2937;
      margin-bottom: 10px;
    }
    .subtitle {
      color: #6b7280;
      margin-bottom: 30px;
    }
    .status {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
    }
    .status.pending {
      background: #dbeafe;
      color: #1e40af;
    }
    .status.success {
      background: #d1fae5;
      color: #065f46;
    }
    .status.warning {
      background: #fef3c7;
      color: #92400e;
    }
    .status.error {
      background: #fee2e2;
      color: #991b1b;
    }
  </style>
</head>
<body>
  <h1>🎃 Content Script Performance Test</h1>
  <p class="subtitle">Measuring Halloween theme injection performance</p>

  <div class="instructions">
    <h3>📋 Test Instructions</h3>
    <ol>
      <li>Load this extension in Chrome (chrome://extensions/)</li>
      <li>Enable Developer Mode and load unpacked from <code>dist/</code></li>
      <li>Open this HTML file in Chrome</li>
      <li>Open the extension popup and toggle the Halloween theme ON</li>
      <li>Check the metrics below - injection should complete in < 50ms</li>
      <li>Toggle OFF and ON again to test multiple times</li>
    </ol>
  </div>

  <div class="test-card">
    <h2>Performance Metrics</h2>
    
    <div class="metric" id="injection-time">
      <div>
        <div class="metric-label">Injection Time</div>
        <div class="status pending">Waiting for theme toggle...</div>
      </div>
      <div class="metric-value" id="injection-value">--</div>
    </div>

    <div class="metric" id="dom-updates">
      <div>
        <div class="metric-label">DOM Updates</div>
        <div class="status pending">Waiting...</div>
      </div>
      <div class="metric-value" id="dom-value">--</div>
    </div>

    <div class="metric" id="style-injection">
      <div>
        <div class="metric-label">Style Injection</div>
        <div class="status pending">Waiting...</div>
      </div>
      <div class="metric-value" id="style-value">--</div>
    </div>

    <div class="metric" id="total-time">
      <div>
        <div class="metric-label">Total Time</div>
        <div class="status pending">Waiting...</div>
      </div>
      <div class="metric-value" id="total-value">--</div>
    </div>
  </div>

  <div class="test-card">
    <h2>Test Content</h2>
    <p>This is sample content to test theme application. The Halloween theme should transform this page with spooky colors and typography.</p>
    <h3>Sample Heading</h3>
    <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
    <a href="#">Sample Link</a>
  </div>

  <script>
    // Performance monitoring
    let injectionStartTime = null;
    let metrics = {
      injectionTime: null,
      domUpdates: null,
      styleInjection: null,
      totalTime: null
    };

    // Monitor for style changes (theme injection)
    const observer = new MutationObserver((mutations) => {
      if (!injectionStartTime) {
        injectionStartTime = performance.now();
      }

      // Check if Halloween theme styles were injected
      const halloweenStyle = document.querySelector('style[data-halloween-theme]');
      if (halloweenStyle && !metrics.styleInjection) {
        metrics.styleInjection = performance.now() - injectionStartTime;
        updateMetric('style-injection', metrics.styleInjection, 'Style Injection');
      }

      // Count DOM updates
      if (!metrics.domUpdates) {
        metrics.domUpdates = mutations.length;
        updateMetric('dom-updates', metrics.domUpdates, 'DOM Updates', 'count');
      }

      // Check if injection is complete
      if (halloweenStyle && document.body.style.backgroundColor) {
        if (!metrics.totalTime) {
          metrics.totalTime = performance.now() - injectionStartTime;
          updateMetric('total-time', metrics.totalTime, 'Total Time');
          
          // Calculate injection time (should be < 50ms)
          metrics.injectionTime = metrics.totalTime;
          updateMetric('injection-time', metrics.injectionTime, 'Injection Time');
        }
      }
    });

    // Start observing
    observer.observe(document.documentElement, {
      attributes: true,
      childList: true,
      subtree: true,
      attributeOldValue: true
    });

    // Update metric display
    function updateMetric(id, value, label, unit = 'ms') {
      const metricEl = document.getElementById(id);
      const valueEl = document.getElementById(id.replace('-time', '-value').replace('-updates', '-value').replace('-injection', '-value'));
      const statusEl = metricEl.querySelector('.status');

      if (unit === 'ms') {
        valueEl.textContent = value.toFixed(2) + 'ms';
        
        // Determine status based on value
        let status = 'success';
        let statusText = '✅ Excellent';
        
        if (id === 'injection-time' || id === 'total-time') {
          if (value > 50) {
            status = 'error';
            statusText = '❌ Too Slow (> 50ms)';
          } else if (value > 30) {
            status = 'warning';
            statusText = '⚠️ Acceptable';
          }
        }
        
        statusEl.className = 'status ' + status;
        statusEl.textContent = statusText;
        metricEl.className = 'metric ' + status;
      } else {
        valueEl.textContent = value;
        statusEl.className = 'status success';
        statusEl.textContent = '✅ Measured';
        metricEl.className = 'metric success';
      }
    }

    // Listen for theme toggle messages
    window.addEventListener('message', (event) => {
      if (event.data.type === 'THEME_TOGGLE') {
        console.log('Theme toggle detected:', event.data);
        
        // Reset metrics for new test
        if (!event.data.payload.enabled) {
          injectionStartTime = null;
          metrics = {
            injectionTime: null,
            domUpdates: null,
            styleInjection: null,
            totalTime: null
          };
        }
      }
    });

    console.log('Performance profiler ready. Toggle the Halloween theme to start measuring.');
  </script>
</body>
</html>`;

// Write test file
const outputPath = join('tests', 'performance-test.html');
writeFileSync(outputPath, testHTML);

console.log('✅ Performance test file created at:', outputPath);
console.log('\n📋 Instructions:');
console.log('1. Build the extension: npm run build');
console.log('2. Load the extension in Chrome from dist/ folder');
console.log('3. Open tests/performance-test.html in Chrome');
console.log('4. Toggle the Halloween theme and check metrics');
console.log('5. Target: Injection time < 50ms\n');
