/**
 * Storage Manager
 * 
 * Type-safe wrapper for Chrome storage API with fallback to localStorage
 * Handles storage quota errors and provides default values for preferences
 */

import type { HalloweenPreferences } from '../../types';

/**
 * Storage keys with namespace prefix
 */
const STORAGE_KEYS = {
  THEME_ENABLED: 'halloween:theme:enabled',
  SOUND_ENABLED: 'halloween:sound:enabled',
  SOUND_VOLUME: 'halloween:sound:volume',
  REDUCED_MOTION: 'halloween:motion:reduced',
  LAST_TOGGLE: 'halloween:last:toggle',
} as const;

/**
 * Default preference values
 * Theme and sound disabled by default (user opt-in required)
 */
const DEFAULT_PREFERENCES: HalloweenPreferences = {
  themeEnabled: false,
  soundEnabled: false,
  soundVolume: 0.5,
  reducedMotion: false,
  lastToggleTime: 0,
};

/**
 * Maps preference keys to storage keys
 */
const PREFERENCE_KEY_MAP: Record<keyof HalloweenPreferences, string> = {
  themeEnabled: STORAGE_KEYS.THEME_ENABLED,
  soundEnabled: STORAGE_KEYS.SOUND_ENABLED,
  soundVolume: STORAGE_KEYS.SOUND_VOLUME,
  reducedMotion: STORAGE_KEYS.REDUCED_MOTION,
  lastToggleTime: STORAGE_KEYS.LAST_TOGGLE,
};

/**
 * Storage Manager Class
 * Provides type-safe access to Chrome storage with localStorage fallback
 */
class StorageManager {
  private useLocalStorageFallback = false;

  /**
   * Get a single preference value
   * Returns default value if not found
   */
  async get<K extends keyof HalloweenPreferences>(
    key: K
  ): Promise<HalloweenPreferences[K]> {
    const storageKey = PREFERENCE_KEY_MAP[key];
    const defaultValue = DEFAULT_PREFERENCES[key];

    try {
      if (this.useLocalStorageFallback) {
        return this.getFromLocalStorage(storageKey, defaultValue);
      }

      // Use Chrome storage sync for cross-device synchronization
      const result = await chrome.storage.sync.get(storageKey);
      return result[storageKey] !== undefined ? result[storageKey] : defaultValue;
    } catch (error) {
      console.warn('[StorageManager] Chrome storage failed, using localStorage:', error);
      this.useLocalStorageFallback = true;
      return this.getFromLocalStorage(storageKey, defaultValue);
    }
  }

  /**
   * Set a single preference value
   * Handles quota errors with fallback to localStorage
   */
  async set<K extends keyof HalloweenPreferences>(
    key: K,
    value: HalloweenPreferences[K]
  ): Promise<void> {
    const storageKey = PREFERENCE_KEY_MAP[key];

    try {
      if (this.useLocalStorageFallback) {
        this.setToLocalStorage(storageKey, value);
        return;
      }

      await chrome.storage.sync.set({ [storageKey]: value });
    } catch (error) {
      // Handle quota exceeded error
      if (this.isQuotaError(error)) {
        console.warn('[StorageManager] Storage quota exceeded, falling back to localStorage');
        this.useLocalStorageFallback = true;
        this.setToLocalStorage(storageKey, value);
      } else {
        console.error('[StorageManager] Failed to set storage value:', error);
        throw error;
      }
    }
  }

  /**
   * Get all preferences
   * Returns defaults for missing values
   */
  async getAll(): Promise<HalloweenPreferences> {
    try {
      if (this.useLocalStorageFallback) {
        return this.getAllFromLocalStorage();
      }

      const storageKeys = Object.values(STORAGE_KEYS);
      const result = await chrome.storage.sync.get(storageKeys);

      // Merge with defaults for any missing values
      return {
        themeEnabled: result[STORAGE_KEYS.THEME_ENABLED] ?? DEFAULT_PREFERENCES.themeEnabled,
        soundEnabled: result[STORAGE_KEYS.SOUND_ENABLED] ?? DEFAULT_PREFERENCES.soundEnabled,
        soundVolume: result[STORAGE_KEYS.SOUND_VOLUME] ?? DEFAULT_PREFERENCES.soundVolume,
        reducedMotion: result[STORAGE_KEYS.REDUCED_MOTION] ?? DEFAULT_PREFERENCES.reducedMotion,
        lastToggleTime: result[STORAGE_KEYS.LAST_TOGGLE] ?? DEFAULT_PREFERENCES.lastToggleTime,
      };
    } catch (error) {
      console.warn('[StorageManager] Chrome storage failed, using localStorage:', error);
      this.useLocalStorageFallback = true;
      return this.getAllFromLocalStorage();
    }
  }

  /**
   * Set multiple preferences at once
   * More efficient than multiple set() calls
   */
  async setAll(preferences: Partial<HalloweenPreferences>): Promise<void> {
    try {
      if (this.useLocalStorageFallback) {
        this.setAllToLocalStorage(preferences);
        return;
      }

      // Convert preference keys to storage keys
      const storageData: Record<string, any> = {};
      for (const [key, value] of Object.entries(preferences)) {
        const storageKey = PREFERENCE_KEY_MAP[key as keyof HalloweenPreferences];
        storageData[storageKey] = value;
      }

      await chrome.storage.sync.set(storageData);
    } catch (error) {
      if (this.isQuotaError(error)) {
        console.warn('[StorageManager] Storage quota exceeded, falling back to localStorage');
        this.useLocalStorageFallback = true;
        this.setAllToLocalStorage(preferences);
      } else {
        console.error('[StorageManager] Failed to set storage values:', error);
        throw error;
      }
    }
  }

  /**
   * Clear all Halloween preferences
   * Resets to default values
   */
  async clear(): Promise<void> {
    try {
      if (this.useLocalStorageFallback) {
        this.clearLocalStorage();
        return;
      }

      const storageKeys = Object.values(STORAGE_KEYS);
      await chrome.storage.sync.remove(storageKeys);
    } catch (error) {
      console.error('[StorageManager] Failed to clear storage:', error);
      this.clearLocalStorage();
    }
  }

  /**
   * Listen to storage changes
   * Returns cleanup function to remove listener
   */
  onChanged(
    callback: (changes: Partial<HalloweenPreferences>) => void
  ): () => void {
    const listener = (
      changes: { [key: string]: chrome.storage.StorageChange },
      areaName: string
    ) => {
      // Only listen to sync storage changes
      if (areaName !== 'sync') return;

      // Convert storage keys back to preference keys
      const preferenceChanges: Partial<HalloweenPreferences> = {};
      
      for (const [storageKey, change] of Object.entries(changes)) {
        // Find the preference key for this storage key
        const preferenceKey = Object.entries(PREFERENCE_KEY_MAP).find(
          ([_, value]) => value === storageKey
        )?.[0] as keyof HalloweenPreferences | undefined;

        if (preferenceKey) {
          preferenceChanges[preferenceKey] = change.newValue;
        }
      }

      // Only call callback if there are relevant changes
      if (Object.keys(preferenceChanges).length > 0) {
        callback(preferenceChanges);
      }
    };

    chrome.storage.onChanged.addListener(listener);

    // Return cleanup function
    return () => {
      chrome.storage.onChanged.removeListener(listener);
    };
  }

  // ============================================================================
  // Private Helper Methods
  // ============================================================================

  /**
   * Check if error is a quota exceeded error
   */
  private isQuotaError(error: any): boolean {
    return (
      error?.message?.includes('QUOTA_BYTES') ||
      error?.message?.includes('quota') ||
      error?.name === 'QuotaExceededError'
    );
  }

  /**
   * Get value from localStorage with type safety
   */
  private getFromLocalStorage<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item !== null ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('[StorageManager] localStorage get failed:', error);
      return defaultValue;
    }
  }

  /**
   * Set value to localStorage
   */
  private setToLocalStorage(key: string, value: any): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('[StorageManager] localStorage set failed:', error);
    }
  }

  /**
   * Get all preferences from localStorage
   */
  private getAllFromLocalStorage(): HalloweenPreferences {
    return {
      themeEnabled: this.getFromLocalStorage(
        STORAGE_KEYS.THEME_ENABLED,
        DEFAULT_PREFERENCES.themeEnabled
      ),
      soundEnabled: this.getFromLocalStorage(
        STORAGE_KEYS.SOUND_ENABLED,
        DEFAULT_PREFERENCES.soundEnabled
      ),
      soundVolume: this.getFromLocalStorage(
        STORAGE_KEYS.SOUND_VOLUME,
        DEFAULT_PREFERENCES.soundVolume
      ),
      reducedMotion: this.getFromLocalStorage(
        STORAGE_KEYS.REDUCED_MOTION,
        DEFAULT_PREFERENCES.reducedMotion
      ),
      lastToggleTime: this.getFromLocalStorage(
        STORAGE_KEYS.LAST_TOGGLE,
        DEFAULT_PREFERENCES.lastToggleTime
      ),
    };
  }

  /**
   * Set multiple preferences to localStorage
   */
  private setAllToLocalStorage(preferences: Partial<HalloweenPreferences>): void {
    for (const [key, value] of Object.entries(preferences)) {
      const storageKey = PREFERENCE_KEY_MAP[key as keyof HalloweenPreferences];
      this.setToLocalStorage(storageKey, value);
    }
  }

  /**
   * Clear all Halloween preferences from localStorage
   */
  private clearLocalStorage(): void {
    for (const storageKey of Object.values(STORAGE_KEYS)) {
      try {
        localStorage.removeItem(storageKey);
      } catch (error) {
        console.error('[StorageManager] Failed to remove localStorage item:', error);
      }
    }
  }
}

// Export singleton instance
export const storageManager = new StorageManager();
