/**
 * Type Definitions
 * 
 * Shared TypeScript types used across the extension
 */

export interface ExtensionMessage {
  type: string
  payload?: any
}

export interface ExtensionResponse {
  success: boolean
  data?: any
  error?: string
}

export interface TabInfo {
  id: number
  url: string
  title: string
  active: boolean
}

export interface StorageData {
  [key: string]: any
}

// Add your custom types here

// ============================================================================
// Halloween Theme System Types
// ============================================================================

/**
 * Halloween Theme Configuration
 * Defines the complete theme structure with colors, typography, and spacing
 */
export interface HalloweenTheme {
  colors: {
    pumpkin: string;      // #FF6A00 - Primary action color
    ember: string;        // #FF3B00 - Hover states, emphasis
    midnight: string;     // #1B0B2E - Primary background
    foggy: string;        // #2A1636 - Secondary background, cards
    haunted: string;      // #121212 - Deep backgrounds, overlays
    ghostly: string;      // #FDE9FF - Text on dark backgrounds
    poison: string;       // #7AF59A - Success states, special effects
  };
  typography: {
    headingFont: string;  // 'Playfair Display'
    bodyFont: string;     // 'Inter'
    scale: {
      xs: string;         // 0.875rem (14px)
      sm: string;         // 1rem (16px)
      md: string;         // 1.25rem (20px)
      lg: string;         // 1.75rem (28px)
      xl: string;         // 2.5rem (40px)
    };
  };
  spacing: {
    xs: string;           // 0.5rem (8px)
    sm: string;           // 0.75rem (12px)
    md: string;           // 1rem (16px)
    lg: string;           // 1.5rem (24px)
    xl: string;           // 2rem (32px)
  };
}

/**
 * Theme Context Value
 * Provides theme state and controls to React components
 */
export interface ThemeContextValue {
  theme: HalloweenTheme;
  isEnabled: boolean;
  toggleTheme: () => Promise<void>;
  prefersReducedMotion: boolean;
}

/**
 * Halloween User Preferences
 * Stored in Chrome storage for persistence
 */
export interface HalloweenPreferences {
  themeEnabled: boolean;
  soundEnabled: boolean;
  soundVolume: number;        // 0-1
  reducedMotion: boolean;
  lastToggleTime: number;     // timestamp
}

/**
 * Message Types for Extension Communication
 */
export type MessageType =
  | 'THEME_TOGGLE'
  | 'THEME_STATUS'
  | 'SOUND_TOGGLE'
  | 'PREFERENCES_UPDATE';

/**
 * Base Message Structure
 */
export interface BaseMessage<T extends MessageType> {
  type: T;
  timestamp: number;
}

/**
 * Theme Toggle Message
 * Sent from popup to content scripts when theme is toggled
 */
export interface ThemeToggleMessage extends BaseMessage<'THEME_TOGGLE'> {
  payload: {
    enabled: boolean;
  };
}

/**
 * Theme Status Message
 * Sent to query or broadcast current theme status
 */
export interface ThemeStatusMessage extends BaseMessage<'THEME_STATUS'> {
  payload: {
    enabled: boolean;
    soundEnabled: boolean;
  };
}

/**
 * Sound Toggle Message
 * Sent when sound preferences change
 */
export interface SoundToggleMessage extends BaseMessage<'SOUND_TOGGLE'> {
  payload: {
    enabled: boolean;
    volume: number;
  };
}

/**
 * Preferences Update Message
 * Sent when any preference is updated
 */
export interface PreferencesUpdateMessage extends BaseMessage<'PREFERENCES_UPDATE'> {
  payload: Partial<HalloweenPreferences>;
}

/**
 * Union type of all Halloween theme messages
 */
export type HalloweenMessage =
  | ThemeToggleMessage
  | ThemeStatusMessage
  | SoundToggleMessage
  | PreferencesUpdateMessage;

/**
 * Theme Injector Configuration
 * Controls how theme styles are injected into web pages
 */
export interface ThemeInjectorConfig {
  enabled: boolean;
  preserveLayout: boolean;
  respectContrast: boolean;
}

/**
 * Sound Player Configuration
 * Controls audio playback behavior
 */
export interface SoundPlayerConfig {
  enabled: boolean;
  volume: number;           // 0-1
  maxConcurrent: number;    // Maximum simultaneous sounds (default: 3)
}
