/**
 * Sound Player
 * 
 * Manages audio playback with user control and browser policy compliance
 * Handles autoplay restrictions, concurrent playback limits, and volume control
 */

/**
 * Configuration for Sound Player
 */
export interface SoundPlayerConfig {
  enabled: boolean;
  volume: number; // 0-1
  maxConcurrent: number; // default: 3
}

/**
 * Sound name to file path mapping
 * All sounds stored in /public/sounds/ directory
 */
const SOUND_MAP = {
  toggleOn: 'witch-cackle.mp3',  // Changed from summoning-bell to witch-cackle
  toggleOff: 'portal-whoosh.mp3',
  hover: 'creepy-hover.mp3',
  click: 'bone-click.mp3',
  success: 'ghost-whisper.mp3',
  error: 'death-bell.mp3',
  ambient: 'graveyard-ambience.mp3',  // Changed to graveyard ambience
} as const;

export type SoundName = keyof typeof SOUND_MAP;

/**
 * Critical sounds to preload on popup mount
 * Ambient sounds are lazy-loaded on first play
 */
export const CRITICAL_SOUNDS: SoundName[] = ['toggleOn', 'toggleOff', 'click'];

/**
 * Ambient sounds that are lazy-loaded
 */
export const AMBIENT_SOUNDS: SoundName[] = ['ambient'];

/**
 * Sound Player Class
 * Manages audio playback with concurrent limits and autoplay handling
 */
class SoundPlayer {
  private config: SoundPlayerConfig;
  private activeSounds: Map<string, HTMLAudioElement> = new Map();
  private preloadedSounds: Map<SoundName, HTMLAudioElement> = new Map();
  private playbackCount = 0;

  constructor(config: Partial<SoundPlayerConfig> = {}) {
    this.config = {
      enabled: config.enabled ?? false,
      volume: config.volume ?? 0.5,
      maxConcurrent: config.maxConcurrent ?? 3,
    };
  }

  /**
   * Play a sound by name
   * Respects enabled state, concurrent limits, and autoplay policies
   */
  async play(soundName: SoundName): Promise<void> {
    // Early return if sounds are disabled
    if (!this.config.enabled) {
      return;
    }

    // Check concurrent playback limit
    if (this.playbackCount >= this.config.maxConcurrent) {
      console.debug('[SoundPlayer] Concurrent playback limit reached, skipping sound:', soundName);
      return;
    }

    try {
      // Use preloaded sound if available, otherwise create new Audio object
      const audio = this.preloadedSounds.get(soundName) || this.createAudio(soundName);
      
      // Reset audio to beginning if it was already playing
      audio.currentTime = 0;
      audio.volume = this.config.volume;

      // Track active sound
      const soundId = `${soundName}-${Date.now()}`;
      this.activeSounds.set(soundId, audio);
      this.playbackCount++;

      // Clean up when sound ends
      const cleanup = () => {
        this.activeSounds.delete(soundId);
        this.playbackCount--;
        audio.removeEventListener('ended', cleanup);
        audio.removeEventListener('error', cleanup);
      };

      audio.addEventListener('ended', cleanup);
      audio.addEventListener('error', cleanup);

      // Attempt to play
      await audio.play();
    } catch (error) {
      // Handle autoplay restrictions silently
      this.handleAutoplayRestriction(error as Error);
    }
  }

  /**
   * Stop a specific sound or all sounds
   */
  stop(soundName?: SoundName): void {
    if (soundName) {
      // Stop all instances of a specific sound
      for (const [soundId, audio] of this.activeSounds.entries()) {
        if (soundId.startsWith(soundName)) {
          audio.pause();
          audio.currentTime = 0;
          this.activeSounds.delete(soundId);
          this.playbackCount--;
        }
      }
    } else {
      // Stop all sounds
      for (const [soundId, audio] of this.activeSounds.entries()) {
        audio.pause();
        audio.currentTime = 0;
        this.activeSounds.delete(soundId);
      }
      this.playbackCount = 0;
    }
  }

  /**
   * Set volume for all future playback
   * @param volume - Volume level between 0 and 1
   */
  setVolume(volume: number): void {
    // Clamp volume between 0 and 1
    this.config.volume = Math.max(0, Math.min(1, volume));

    // Update volume for currently playing sounds
    for (const audio of this.activeSounds.values()) {
      audio.volume = this.config.volume;
    }
  }

  /**
   * Enable or disable sound playback
   */
  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;

    // Stop all sounds if disabling
    if (!enabled) {
      this.stop();
    }
  }

  /**
   * Preload critical sounds for instant playback
   * Should be called on popup mount for toggle, click, hover sounds
   */
  async preload(soundNames: SoundName[]): Promise<void> {
    const preloadPromises = soundNames.map(async (soundName) => {
      try {
        const audio = this.createAudio(soundName);
        
        // Wait for audio to be ready
        await new Promise<void>((resolve, reject) => {
          audio.addEventListener('canplaythrough', () => resolve(), { once: true });
          audio.addEventListener('error', reject, { once: true });
          
          // Load the audio
          audio.load();
        });

        this.preloadedSounds.set(soundName, audio);
        console.debug('[SoundPlayer] Preloaded sound:', soundName);
      } catch (error) {
        console.warn('[SoundPlayer] Failed to preload sound:', soundName, error);
      }
    });

    await Promise.allSettled(preloadPromises);
  }

  /**
   * Get current configuration
   */
  getConfig(): Readonly<SoundPlayerConfig> {
    return { ...this.config };
  }

  // ============================================================================
  // Private Helper Methods
  // ============================================================================

  /**
   * Create an Audio object for a sound
   */
  private createAudio(soundName: SoundName): HTMLAudioElement {
    const fileName = SOUND_MAP[soundName];
    const audio = new Audio(`/sounds/${fileName}`);
    audio.volume = this.config.volume;
    return audio;
  }

  /**
   * Handle autoplay restrictions silently
   * Logs to console in debug mode but never blocks UI
   */
  private handleAutoplayRestriction(error: Error): void {
    // Check if error is related to autoplay policy
    if (
      error.name === 'NotAllowedError' ||
      error.message.includes('play() request was interrupted') ||
      error.message.includes('user didn\'t interact')
    ) {
      console.debug('[SoundPlayer] Autoplay prevented by browser policy:', error.message);
    } else {
      // Log other audio errors for debugging
      console.debug('[SoundPlayer] Audio playback error:', error);
    }
  }
}

// Export singleton instance
export const soundPlayer = new SoundPlayer();

// Export class for testing
export { SoundPlayer };
