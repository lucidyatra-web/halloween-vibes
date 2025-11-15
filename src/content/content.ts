/**
 * Content Script
 * 
 * This script runs in the context of web pages.
 * It can access and modify the DOM, but runs in an isolated environment.
 * 
 * Use cases:
 * - Modify page content
 * - Extract data from pages
 * - Inject UI elements
 * - Listen to page events
 */

import { themeInjector } from './themeInjector';
import { storageManager } from '../shared/storage/storageManager';
import { onMessage } from '../shared/messaging/messageTypes';
import type { HalloweenMessage } from '../types';

console.log('🚀 Content script loaded on:', window.location.href)
console.log('🎃 [DEBUG] Content script initialization started')

// ============================================================================
// Halloween Theme Integration
// ============================================================================

/**
 * Check if current page is a protected page where theme cannot be injected
 * Protected pages include chrome://, about:, edge://, etc.
 */
function isProtectedPage(): boolean {
  const protectedProtocols = ['chrome:', 'about:', 'edge:', 'chrome-extension:', 'moz-extension:'];
  const url = window.location.href;
  
  const isProtected = protectedProtocols.some(protocol => url.startsWith(protocol));
  console.log('🎃 [DEBUG] isProtectedPage check:', { url, isProtected });
  
  return isProtected;
}

/**
 * Initialize Halloween theme on page load
 * Loads theme state from storage and applies if enabled
 */
async function initializeHalloweenTheme(): Promise<void> {
  console.log('🎃 [DEBUG] initializeHalloweenTheme called');
  
  // Skip initialization on protected pages
  if (isProtectedPage()) {
    console.debug('[Halloween Theme] Skipping protected page:', window.location.href);
    return;
  }

  try {
    console.log('🎃 [DEBUG] Fetching theme state from storage...');
    // Load initial theme state from Chrome storage
    const themeEnabled = await storageManager.get('themeEnabled');
    
    console.log('🎃 [DEBUG] Theme state from storage:', themeEnabled);
    
    if (themeEnabled) {
      console.log('🎃 [DEBUG] Theme is enabled, applying theme...');
      console.debug('[Halloween Theme] Applying theme on page load');
      themeInjector.updateConfig({ enabled: true });
      themeInjector.inject();
      console.log('🎃 [DEBUG] Theme injection completed');
    } else {
      console.log('🎃 [DEBUG] Theme is disabled, skipping injection');
    }
  } catch (error) {
    console.error('[Halloween Theme] Failed to initialize:', error);
    console.error('🎃 [DEBUG] Initialization error details:', error);
  }
}

/**
 * Handle theme toggle messages from popup
 * Applies or removes theme based on message payload
 */
function handleThemeToggle(message: HalloweenMessage): void {
  console.log('🎃 [DEBUG] handleThemeToggle called with message:', message);
  console.log('[Halloween Theme] Received message:', message);
  
  if (message.type !== 'THEME_TOGGLE') {
    console.log('🎃 [DEBUG] Message type is not THEME_TOGGLE, ignoring');
    console.log('[Halloween Theme] Not a THEME_TOGGLE message, ignoring');
    return;
  }

  console.log('🎃 [DEBUG] Message is THEME_TOGGLE, processing...');

  // Skip on protected pages
  if (isProtectedPage()) {
    console.warn('🎃 [DEBUG] Protected page detected, cannot apply theme');
    console.warn('[Halloween Theme] Cannot apply theme on protected page');
    return;
  }

  try {
    const { enabled } = message.payload;
    
    console.log('🎃 [DEBUG] Theme toggle requested:', { enabled, url: window.location.href });
    console.log(`[Halloween Theme] ${enabled ? 'Enabling' : 'Disabling'} theme on ${window.location.href}`);
    
    themeInjector.updateConfig({ enabled });
    console.log('🎃 [DEBUG] ThemeInjector config updated');
    
    if (enabled) {
      console.log('🎃 [DEBUG] Calling themeInjector.inject()...');
      console.log('[Halloween Theme] Injecting theme...');
      themeInjector.inject();
      console.log('🎃 [DEBUG] themeInjector.inject() completed');
      console.log('[Halloween Theme] Theme injected successfully!');
    } else {
      console.log('🎃 [DEBUG] Calling themeInjector.remove()...');
      console.log('[Halloween Theme] Removing theme...');
      themeInjector.remove();
      console.log('🎃 [DEBUG] themeInjector.remove() completed');
      console.log('[Halloween Theme] Theme removed successfully!');
    }
  } catch (error) {
    console.error('🎃 [DEBUG] Error in handleThemeToggle:', error);
    // Handle CSP violations and other injection errors gracefully
    if (error instanceof Error) {
      if (error.message.includes('CSP') || error.message.includes('Content Security Policy')) {
        console.warn('[Halloween Theme] CSP violation prevented theme injection:', error.message);
      } else {
        console.error('[Halloween Theme] Failed to toggle theme:', error);
      }
    }
  }
}

/**
 * Set up message listener for theme toggle messages
 * Returns cleanup function
 */
function setupMessageListener(): () => void {
  console.log('🎃 [DEBUG] Setting up message listener...');
  const cleanup = onMessage((message) => {
    console.log('🎃 [DEBUG] Message received in onMessage callback:', message);
    handleThemeToggle(message);
  });
  console.log('🎃 [DEBUG] Message listener setup complete');
  return cleanup;
}

// Initialize theme on script load
console.log('🎃 [DEBUG] Starting theme initialization...');
initializeHalloweenTheme();

// Set up message listener
console.log('🎃 [DEBUG] Setting up message listener...');
const cleanupMessageListener = setupMessageListener();
console.log('🎃 [DEBUG] Content script setup complete!');

// Clean up on page unload
window.addEventListener('beforeunload', () => {
  cleanupMessageListener();
  themeInjector.remove();
});

// ============================================================================
// Original Content Script Code
// ============================================================================

// Listen for messages from popup or background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('📨 Content script received message:', message)

  switch (message.type) {
    case 'PING':
      sendResponse({ type: 'PONG', timestamp: Date.now() })
      break

    case 'HIGHLIGHT_PAGE':
      highlightPage(message.payload?.color || '#ffeb3b')
      sendResponse({ success: true, message: 'Page highlighted' })
      break

    case 'GET_PAGE_INFO':
      const pageInfo = {
        title: document.title,
        url: window.location.href,
        textContent: document.body.innerText.substring(0, 100)
      }
      sendResponse({ success: true, data: pageInfo })
      break

    default:
      sendResponse({ success: false, error: 'Unknown message type' })
  }

  return true // Keep message channel open for async responses
})

/**
 * Example function: Highlight the entire page
 */
function highlightPage(color: string) {
  // Create or update highlight overlay
  let overlay = document.getElementById('extension-highlight-overlay')
  
  if (!overlay) {
    overlay = document.createElement('div')
    overlay.id = 'extension-highlight-overlay'
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: ${color};
      opacity: 0.3;
      pointer-events: none;
      z-index: 999999;
      transition: opacity 0.3s ease;
    `
    document.body.appendChild(overlay)

    // Remove after 2 seconds
    setTimeout(() => {
      overlay?.remove()
    }, 2000)
  }
}

/**
 * Example: Detect page changes (for SPAs)
 */
let lastUrl = window.location.href
new MutationObserver(() => {
  const currentUrl = window.location.href
  if (currentUrl !== lastUrl) {
    lastUrl = currentUrl
    console.log('🔄 URL changed to:', currentUrl)
    
    // Notify background or popup about URL change
    chrome.runtime.sendMessage({
      type: 'URL_CHANGED',
      payload: { url: currentUrl }
    }).catch(() => {
      // Ignore if no listener
    })
  }
}).observe(document, { subtree: true, childList: true })

/**
 * Example: Add a floating button to the page
 */
function addFloatingButton() {
  const button = document.createElement('button')
  button.textContent = '🚀'
  button.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;
    color: white;
    font-size: 24px;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 999999;
    transition: transform 0.2s ease;
  `
  
  button.addEventListener('mouseenter', () => {
    button.style.transform = 'scale(1.1)'
  })
  
  button.addEventListener('mouseleave', () => {
    button.style.transform = 'scale(1)'
  })
  
  button.addEventListener('click', () => {
    alert('Hello from content script!')
  })
  
  document.body.appendChild(button)
}

// Uncomment to add floating button to every page
// addFloatingButton()
