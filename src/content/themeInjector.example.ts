/**
 * Theme Injector Usage Example
 * 
 * This file demonstrates how to use the ThemeInjector class.
 * The actual integration will be done in task 11.
 */

import { themeInjector } from './themeInjector';

// Example 1: Basic usage - inject theme
function enableTheme() {
  themeInjector.updateConfig({ enabled: true });
  themeInjector.inject();
}

// Example 2: Remove theme
function disableTheme() {
  themeInjector.remove();
}

// Example 3: Update configuration
function updateThemeConfig() {
  themeInjector.updateConfig({
    enabled: true,
    preserveLayout: true,
    respectContrast: true,
  });
}

// Example 4: Toggle theme based on message
function handleThemeToggle(enabled: boolean) {
  if (enabled) {
    themeInjector.updateConfig({ enabled: true });
    themeInjector.inject();
  } else {
    themeInjector.remove();
  }
}

// Export for reference
export {
  enableTheme,
  disableTheme,
  updateThemeConfig,
  handleThemeToggle,
};
