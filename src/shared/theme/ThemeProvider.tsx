/**
 * Theme Provider Component
 * 
 * Centralized theme state management and CSS variable injection for React components.
 * Manages theme enabled/disabled state, provides CSS custom properties, handles reduced
 * motion preferences, and exposes theme context to all popup components.
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { HalloweenTheme, ThemeContextValue } from '../../types';
import { storageManager } from '../storage/storageManager';
import { sendToContentScripts, createMessage } from '../messaging/messageTypes';

/**
 * Halloween Theme Definition
 * Matches the design system specified in requirements
 */
const HALLOWEEN_THEME: HalloweenTheme = {
  colors: {
    pumpkin: '#FF6A00',
    ember: '#FF3B00',
    midnight: '#1B0B2E',
    foggy: '#2A1636',
    haunted: '#121212',
    ghostly: '#FDE9FF',
    poison: '#7AF59A',
  },
  typography: {
    headingFont: '"Playfair Display", serif',
    bodyFont: 'Inter, sans-serif',
    scale: {
      xs: '0.875rem',  // 14px
      sm: '1rem',      // 16px
      md: '1.25rem',   // 20px
      lg: '1.75rem',   // 28px
      xl: '2.5rem',    // 40px
    },
  },
  spacing: {
    xs: '0.5rem',   // 8px
    sm: '0.75rem',  // 12px
    md: '1rem',     // 16px
    lg: '1.5rem',   // 24px
    xl: '2rem',     // 32px
  },
};

/**
 * Theme Context
 * Provides theme state and controls throughout the component tree
 */
const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

/**
 * Theme Provider Props
 */
interface ThemeProviderProps {
  children: React.ReactNode;
}

/**
 * Theme Provider Component
 * Wraps the application and provides theme context to all children
 */
export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [isEnabled, setIsEnabled] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  /**
   * Initialize theme state from Chrome storage on mount
   */
  useEffect(() => {
    const initializeTheme = async () => {
      try {
        const themeEnabled = await storageManager.get('themeEnabled');
        setIsEnabled(themeEnabled);
        
        // Inject CSS variables if theme is enabled
        if (themeEnabled) {
          injectCSSVariables();
        }
        
        setIsInitialized(true);
      } catch (error) {
        console.error('[ThemeProvider] Failed to initialize theme:', error);
        setIsInitialized(true);
      }
    };

    initializeTheme();
  }, []);

  /**
   * Listen to prefers-reduced-motion media query
   */
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    // Set initial value
    setPrefersReducedMotion(mediaQuery.matches);
    
    // Listen for changes
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
      
      // Update storage to sync with other components
      storageManager.set('reducedMotion', event.matches).catch((error) => {
        console.error('[ThemeProvider] Failed to update reduced motion preference:', error);
      });
    };
    
    // Modern browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
    } else {
      // Fallback for older browsers
      mediaQuery.addListener(handleChange);
    }
    
    // Cleanup
    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleChange);
      } else {
        mediaQuery.removeListener(handleChange);
      }
    };
  }, []);

  /**
   * Listen to storage changes from other contexts
   */
  useEffect(() => {
    const cleanup = storageManager.onChanged((changes) => {
      if (changes.themeEnabled !== undefined) {
        setIsEnabled(changes.themeEnabled);
        
        // Update CSS variables
        if (changes.themeEnabled) {
          injectCSSVariables();
        } else {
          removeCSSVariables();
        }
      }
      
      if (changes.reducedMotion !== undefined) {
        setPrefersReducedMotion(changes.reducedMotion);
      }
    });

    return cleanup;
  }, []);

  /**
   * Inject CSS custom properties to :root when theme is enabled
   */
  const injectCSSVariables = useCallback(() => {
    const root = document.documentElement;
    
    // Inject color variables
    root.style.setProperty('--halloween-bg-primary', HALLOWEEN_THEME.colors.midnight);
    root.style.setProperty('--halloween-bg-secondary', HALLOWEEN_THEME.colors.foggy);
    root.style.setProperty('--halloween-bg-deep', HALLOWEEN_THEME.colors.haunted);
    root.style.setProperty('--halloween-text-primary', HALLOWEEN_THEME.colors.ghostly);
    root.style.setProperty('--halloween-accent', HALLOWEEN_THEME.colors.pumpkin);
    root.style.setProperty('--halloween-accent-hover', HALLOWEEN_THEME.colors.ember);
    root.style.setProperty('--halloween-glow', HALLOWEEN_THEME.colors.poison);
    
    // Inject typography variables
    root.style.setProperty('--halloween-font-heading', HALLOWEEN_THEME.typography.headingFont);
    root.style.setProperty('--halloween-font-body', HALLOWEEN_THEME.typography.bodyFont);
    root.style.setProperty('--halloween-text-xs', HALLOWEEN_THEME.typography.scale.xs);
    root.style.setProperty('--halloween-text-sm', HALLOWEEN_THEME.typography.scale.sm);
    root.style.setProperty('--halloween-text-md', HALLOWEEN_THEME.typography.scale.md);
    root.style.setProperty('--halloween-text-lg', HALLOWEEN_THEME.typography.scale.lg);
    root.style.setProperty('--halloween-text-xl', HALLOWEEN_THEME.typography.scale.xl);
    
    // Inject spacing variables
    root.style.setProperty('--halloween-spacing-xs', HALLOWEEN_THEME.spacing.xs);
    root.style.setProperty('--halloween-spacing-sm', HALLOWEEN_THEME.spacing.sm);
    root.style.setProperty('--halloween-spacing-md', HALLOWEEN_THEME.spacing.md);
    root.style.setProperty('--halloween-spacing-lg', HALLOWEEN_THEME.spacing.lg);
    root.style.setProperty('--halloween-spacing-xl', HALLOWEEN_THEME.spacing.xl);
    
    // Inject animation timing variables
    root.style.setProperty('--halloween-timing-instant', '10ms');
    root.style.setProperty('--halloween-timing-fast', '150ms');
    root.style.setProperty('--halloween-timing-normal', '300ms');
    root.style.setProperty('--halloween-timing-slow', '500ms');
    root.style.setProperty('--halloween-easing-standard', 'cubic-bezier(0.22, 0.9, 0.35, 1)');
    root.style.setProperty('--halloween-easing-enter', 'cubic-bezier(0, 0, 0.2, 1)');
    root.style.setProperty('--halloween-easing-exit', 'cubic-bezier(0.4, 0, 1, 1)');
  }, []);

  /**
   * Remove CSS custom properties from :root when theme is disabled
   */
  const removeCSSVariables = useCallback(() => {
    const root = document.documentElement;
    
    // Remove all Halloween CSS variables
    const halloweenVars = [
      '--halloween-bg-primary',
      '--halloween-bg-secondary',
      '--halloween-bg-deep',
      '--halloween-text-primary',
      '--halloween-accent',
      '--halloween-accent-hover',
      '--halloween-glow',
      '--halloween-font-heading',
      '--halloween-font-body',
      '--halloween-text-xs',
      '--halloween-text-sm',
      '--halloween-text-md',
      '--halloween-text-lg',
      '--halloween-text-xl',
      '--halloween-spacing-xs',
      '--halloween-spacing-sm',
      '--halloween-spacing-md',
      '--halloween-spacing-lg',
      '--halloween-spacing-xl',
      '--halloween-timing-instant',
      '--halloween-timing-fast',
      '--halloween-timing-normal',
      '--halloween-timing-slow',
      '--halloween-easing-standard',
      '--halloween-easing-enter',
      '--halloween-easing-exit',
    ];
    
    halloweenVars.forEach((varName) => {
      root.style.removeProperty(varName);
    });
  }, []);

  /**
   * Toggle theme on/off
   * Updates storage and broadcasts message to content scripts
   */
  const toggleTheme = useCallback(async () => {
    console.log('🎃 [DEBUG - ThemeProvider] toggleTheme called, current state:', isEnabled);
    try {
      const newState = !isEnabled;
      console.log('🎃 [DEBUG - ThemeProvider] New state will be:', newState);
      
      // Update local state immediately for responsive UI
      setIsEnabled(newState);
      console.log('🎃 [DEBUG - ThemeProvider] Local state updated');
      
      // Update storage
      console.log('🎃 [DEBUG - ThemeProvider] Updating storage...');
      await storageManager.setAll({
        themeEnabled: newState,
        lastToggleTime: Date.now(),
      });
      console.log('🎃 [DEBUG - ThemeProvider] Storage updated successfully');
      
      // Inject or remove CSS variables
      if (newState) {
        console.log('🎃 [DEBUG - ThemeProvider] Injecting CSS variables...');
        injectCSSVariables();
      } else {
        console.log('🎃 [DEBUG - ThemeProvider] Removing CSS variables...');
        removeCSSVariables();
      }
      
      // Broadcast to all content scripts
      const message = createMessage('THEME_TOGGLE', {
        enabled: newState,
      });
      console.log('🎃 [DEBUG - ThemeProvider] Created message:', message);
      console.log('🎃 [DEBUG - ThemeProvider] Broadcasting to content scripts...');
      
      await sendToContentScripts(message);
      console.log('🎃 [DEBUG - ThemeProvider] Message broadcast complete');
      
      console.log(`[ThemeProvider] Theme ${newState ? 'enabled' : 'disabled'}`);
    } catch (error) {
      console.error('[ThemeProvider] Failed to toggle theme:', error);
      console.error('🎃 [DEBUG - ThemeProvider] Error details:', error);
      
      // Revert state on error
      setIsEnabled(!isEnabled);
      
      // Re-throw to allow UI to handle error
      throw error;
    }
  }, [isEnabled, injectCSSVariables, removeCSSVariables]);

  /**
   * Context value provided to children
   */
  const contextValue: ThemeContextValue = {
    theme: HALLOWEEN_THEME,
    isEnabled,
    toggleTheme,
    prefersReducedMotion,
  };

  // Don't render children until theme is initialized
  // This prevents flash of unstyled content
  if (!isInitialized) {
    return null;
  }

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

/**
 * Custom hook to access Halloween theme context
 * Must be used within a ThemeProvider
 * 
 * @returns Theme context value
 * @throws Error if used outside ThemeProvider
 */
export const useHalloweenTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  
  if (context === undefined) {
    throw new Error('useHalloweenTheme must be used within a ThemeProvider');
  }
  
  return context;
};
