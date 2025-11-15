/**
 * Theme Injector
 * 
 * Injects Halloween theme styles into web pages without breaking layout.
 * Handles CSS variable injection, contrast enforcement, and performance optimization.
 * 
 * Performance targets:
 * - Initial injection: < 50ms
 * - Memory usage: < 10MB per tab
 * - Uses requestAnimationFrame for batched DOM updates
 */

import type { ThemeInjectorConfig } from '../types';

/**
 * Style tag ID for theme injection
 */
const THEME_STYLE_ID = 'halloween-theme-injector-styles';

/**
 * Minimum contrast ratio for WCAG AA compliance
 */
const MIN_CONTRAST_RATIO = 4.5;

/**
 * Halloween color palette
 */
const HALLOWEEN_COLORS = {
  bgPrimary: '#0a0015',      // Deeper dark purple - almost black
  bgSecondary: '#1a0a2e',    // Rich dark purple
  bgTertiary: '#2d1b3d',     // Medium purple
  textPrimary: '#f5f5f5',    // Bright white for maximum readability
  textSecondary: '#e0e0e0',  // Light gray
  accent: '#ff6b35',         // Vibrant orange (proven good UX)
  accentHover: '#ff8c42',    // Lighter orange for hover
  glow: '#00ff88',           // Bright green glow
  ember: '#ff4500',          // Red-orange
  haunted: '#0d0d0d',        // Pure dark
  purple: '#9d4edd',         // Bright purple accent
} as const;

/**
 * Theme Injector Class
 * Manages CSS injection and removal for Halloween theme
 */
export class ThemeInjector {
  private config: ThemeInjectorConfig;
  private styleElement: HTMLStyleElement | null = null;
  private contrastCache: Map<string, string> = new Map();
  private rafId: number | null = null;
  private jumpScareInterval: number | null = null;
  private tabId: string = `tab-${Date.now()}-${Math.random()}`;
  private visibilityChangeHandler: (() => void) | null = null;

  constructor(config: ThemeInjectorConfig) {
    this.config = config;
  }

  /**
   * Inject Halloween theme styles into the page
   * Completes within 50ms for performance
   */
  inject(): void {
    console.log('🎃 [DEBUG - ThemeInjector] inject() called');
    const startTime = performance.now();

    // Cancel any pending RAF
    if (this.rafId !== null) {
      console.log('🎃 [DEBUG - ThemeInjector] Cancelling pending RAF');
      cancelAnimationFrame(this.rafId);
    }

    console.log('🎃 [DEBUG - ThemeInjector] Scheduling RAF for injection...');
    // Use RAF for batched DOM updates
    this.rafId = requestAnimationFrame(() => {
      console.log('🎃 [DEBUG - ThemeInjector] RAF callback executing...');
      try {
        console.log('🎃 [DEBUG - ThemeInjector] Injecting CSS variables...');
        this.injectCSSVariables();
        console.log('🎃 [DEBUG - ThemeInjector] CSS variables injected');
        
        console.log('🎃 [DEBUG - ThemeInjector] Injecting global styles...');
        this.injectGlobalStyles();
        console.log('🎃 [DEBUG - ThemeInjector] Global styles injected');
        
        console.log('🎃 [DEBUG - ThemeInjector] Adding Halloween decorations...');
        this.addHalloweenDecorations();
        console.log('🎃 [DEBUG - ThemeInjector] Halloween decorations added');

        if (this.config.respectContrast) {
          console.log('🎃 [DEBUG - ThemeInjector] Scheduling contrast enforcement...');
          // Defer contrast enforcement to avoid blocking
          requestAnimationFrame(() => {
            console.log('🎃 [DEBUG - ThemeInjector] Enforcing contrast...');
            this.enforceContrast();
          });
        }

        const duration = performance.now() - startTime;
        console.debug(`[ThemeInjector] Injection completed in ${duration.toFixed(2)}ms`);
        console.log(`🎃 [DEBUG - ThemeInjector] ✅ Injection completed in ${duration.toFixed(2)}ms`);
      } catch (error) {
        console.error('[ThemeInjector] Injection failed:', error);
        console.error('🎃 [DEBUG - ThemeInjector] ❌ Injection error:', error);
      } finally {
        this.rafId = null;
      }
    });
  }

  /**
   * Remove Halloween theme styles from the page
   */
  remove(): void {
    console.log('🎃 [DEBUG - ThemeInjector] remove() called');
    // Cancel any pending RAF
    if (this.rafId !== null) {
      console.log('🎃 [DEBUG - ThemeInjector] Cancelling pending RAF');
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    // Remove style element
    if (this.styleElement && this.styleElement.parentNode) {
      console.log('🎃 [DEBUG - ThemeInjector] Removing style element from DOM');
      this.styleElement.parentNode.removeChild(this.styleElement);
      this.styleElement = null;
      console.log('🎃 [DEBUG - ThemeInjector] Style element removed');
    } else {
      console.log('🎃 [DEBUG - ThemeInjector] No style element to remove');
    }
    
    // Remove Halloween decorations
    const decorations = document.getElementById('halloween-decorations-container');
    if (decorations && decorations.parentNode) {
      decorations.parentNode.removeChild(decorations);
      console.log('🎃 [DEBUG - ThemeInjector] Halloween decorations removed');
    }
    
    // Remove visibility change listener
    if (this.visibilityChangeHandler) {
      document.removeEventListener('visibilitychange', this.visibilityChangeHandler);
      this.visibilityChangeHandler = null;
      console.log('🎃 [DEBUG - ThemeInjector] Visibility change listener removed');
    }
    
    // Stop ambient sound
    const audioId = `halloween-ambient-sound-${this.tabId}`;
    const ambientSound = document.getElementById(audioId) as HTMLAudioElement;
    if (ambientSound) {
      ambientSound.pause();
      ambientSound.remove();
      console.log('🎃 [DEBUG - ThemeInjector] Ambient sound stopped');
    }
    
    // Stop jump scares
    if (this.jumpScareInterval) {
      clearInterval(this.jumpScareInterval);
      this.jumpScareInterval = null;
      console.log('🎃 [DEBUG - ThemeInjector] Jump scares stopped');
    }

    // Clear contrast cache
    this.contrastCache.clear();

    console.debug('[ThemeInjector] Theme removed');
    console.log('🎃 [DEBUG - ThemeInjector] ✅ Theme removal complete');
  }
  
  /**
   * Add floating Halloween decorations to the page
   * @private
   */
  private addHalloweenDecorations(): void {
    // Check if decorations already exist
    if (document.getElementById('halloween-decorations-container')) {
      return;
    }
    
    const container = document.createElement('div');
    container.id = 'halloween-decorations-container';
    container.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 999999;
      overflow: hidden;
    `;
    
    // Add spider webs in corners
    this.addSpiderWebs(container);
    
    // Add floating emojis
    const decorations = ['🎃', '👻', '🦇', '🕷️', '💀', '🧙‍♀️', '🧛‍♂️', '🍂', '🍁'];
    const count = 12;
    
    for (let i = 0; i < count; i++) {
      const decoration = document.createElement('div');
      const emoji = decorations[Math.floor(Math.random() * decorations.length)];
      decoration.textContent = emoji;
      decoration.style.cssText = `
        position: absolute;
        font-size: ${30 + Math.random() * 30}px;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        animation: float ${3 + Math.random() * 4}s ease-in-out infinite;
        animation-delay: ${Math.random() * 2}s;
        opacity: ${0.4 + Math.random() * 0.3};
        filter: drop-shadow(0 0 8px rgba(255, 107, 53, 0.6));
      `;
      container.appendChild(decoration);
    }
    
    // Add falling particles
    this.addFallingParticles(container);
    
    // Add flying witch
    this.addFlyingWitch(container);
    
    document.body.appendChild(container);
    
    // Start ambient sound (will check if enabled)
    this.playAmbientSound();
    
    // Start random jump scares every 5 minutes
    this.startJumpScares();
  }
  
  /**
   * Add flying witch on broomstick
   * @private
   */
  private addFlyingWitch(container: HTMLElement): void {
    const witch = document.createElement('div');
    witch.innerHTML = '🧙‍♀️';
    witch.style.cssText = `
      position: absolute;
      font-size: 60px;
      top: ${20 + Math.random() * 30}%;
      left: -100px;
      animation: flyAcross ${15 + Math.random() * 10}s linear infinite;
      animation-delay: ${Math.random() * 5}s;
      opacity: 0.7;
      filter: drop-shadow(0 0 15px rgba(157, 78, 221, 0.8));
      transform: scaleX(-1);
    `;
    container.appendChild(witch);
  }
  
  /**
   * Add spider webs to corners
   * @private
   */
  private addSpiderWebs(container: HTMLElement): void {
    const corners = [
      { top: '0', left: '0', transform: 'rotate(0deg)' },
      { top: '0', right: '0', transform: 'rotate(90deg)' },
      { bottom: '0', left: '0', transform: 'rotate(-90deg)' },
      { bottom: '0', right: '0', transform: 'rotate(180deg)' }
    ];
    
    corners.forEach(corner => {
      const web = document.createElement('div');
      web.innerHTML = '🕸️';
      web.style.cssText = `
        position: absolute;
        font-size: 80px;
        opacity: 0.4;
        filter: drop-shadow(0 0 10px ${HALLOWEEN_COLORS.textPrimary});
        animation: swing 4s ease-in-out infinite;
        ${Object.entries(corner).map(([key, value]) => `${key}: ${value};`).join(' ')}
      `;
      container.appendChild(web);
    });
  }
  
  /**
   * Add falling particles (leaves, bats)
   * @private
   */
  private addFallingParticles(container: HTMLElement): void {
    const particles = ['🍂', '🍁', '🦇'];
    const particleCount = 15;
    
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      const emoji = particles[Math.floor(Math.random() * particles.length)];
      particle.textContent = emoji;
      particle.style.cssText = `
        position: absolute;
        font-size: ${15 + Math.random() * 20}px;
        left: ${Math.random() * 100}%;
        top: -50px;
        animation: fall ${8 + Math.random() * 8}s linear infinite;
        animation-delay: ${Math.random() * 5}s;
        opacity: ${0.4 + Math.random() * 0.4};
      `;
      container.appendChild(particle);
    }
  }
  
  /**
   * Play ambient Halloween sound
   * @private
   */
  private async playAmbientSound(): Promise<void> {
    // Use unique ID per tab to prevent duplicates
    const audioId = `halloween-ambient-sound-${this.tabId}`;
    
    // Check if sound is already playing (prevent duplicates)
    const existingAudio = document.getElementById(audioId) as HTMLAudioElement;
    if (existingAudio) {
      console.log('🎃 [DEBUG] Ambient sound already exists for this tab');
      return;
    }
    
    // Create audio element for ambient sound (but don't play yet)
    const audio = document.createElement('audio');
    audio.id = audioId;
    audio.loop = true;
    audio.volume = 0.15;
    audio.src = chrome.runtime.getURL('sounds/dark-ambience.mp3');
    
    // Handle visibility change - pause when tab is hidden, resume when visible
    this.visibilityChangeHandler = () => {
      if (document.hidden) {
        console.log('🎃 [DEBUG] Tab hidden, pausing sound');
        audio.pause();
      } else {
        console.log('🎃 [DEBUG] Tab visible, checking if should resume sound');
        // Only resume if sound is enabled
        chrome.storage.sync.get('halloween:sound:enabled').then(result => {
          if (result['halloween:sound:enabled']) {
            console.log('🎃 [DEBUG] Sound enabled, resuming playback');
            // Ensure audio is loaded before playing
            if (audio.readyState >= 2) {
              // Audio is loaded enough to play
              audio.play().catch(() => console.log('Could not resume sound'));
            } else {
              // Wait for audio to load
              audio.addEventListener('canplay', () => {
                audio.play().catch(() => console.log('Could not resume sound'));
              }, { once: true });
            }
          }
        });
      }
    };
    
    document.addEventListener('visibilitychange', this.visibilityChangeHandler);
    
    // Listen for storage changes to stop/start sound
    const storageListener = (changes: any, areaName: string) => {
      if (areaName === 'sync' && changes['halloween:sound:enabled']) {
        const newValue = changes['halloween:sound:enabled'].newValue;
        console.log('🎃 [DEBUG] Sound setting changed to:', newValue);
        
        if (newValue && !document.hidden) {
          // Only play if tab is visible
          audio.play().catch(() => console.log('Could not play sound'));
        } else {
          audio.pause();
          audio.currentTime = 0;
        }
      }
    };
    
    chrome.storage.onChanged.addListener(storageListener);
    
    // Check if sound is enabled and play if so
    try {
      const result = await chrome.storage.sync.get('halloween:sound:enabled');
      const soundEnabled = result['halloween:sound:enabled'];
      
      if (soundEnabled && !document.hidden) {
        console.log('🎃 [DEBUG] Sound is enabled, attempting to play');
        
        // Try to play immediately
        const playPromise = audio.play();
        
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            console.log('🎃 [DEBUG] Autoplay blocked, will play on first user interaction');
            
            // Set up one-time listeners for user interaction
            const playOnInteraction = () => {
              console.log('🎃 [DEBUG] User interaction detected, playing sound');
              chrome.storage.sync.get('halloween:sound:enabled').then((result) => {
                if (result['halloween:sound:enabled'] && !document.hidden) {
                  audio.play().catch(() => console.log('Still could not play sound'));
                }
              });
            };
            
            // Listen for any user interaction
            document.addEventListener('click', playOnInteraction, { once: true });
            document.addEventListener('keydown', playOnInteraction, { once: true });
            document.addEventListener('scroll', playOnInteraction, { once: true, passive: true });
            document.addEventListener('touchstart', playOnInteraction, { once: true, passive: true });
          });
        }
      } else {
        console.log('🎃 [DEBUG] Sound is disabled or tab is hidden, not playing');
      }
    } catch (error) {
      console.log('🎃 [DEBUG] Could not check sound settings');
    }
    
    document.body.appendChild(audio);
  }

  /**
   * Update injector configuration
   */
  updateConfig(config: Partial<ThemeInjectorConfig>): void {
    this.config = { ...this.config, ...config };

    // Re-inject if currently active
    if (this.styleElement && this.config.enabled) {
      this.inject();
    }
  }

  /**
   * Inject CSS custom properties into page head
   * @private
   */
  private injectCSSVariables(): void {
    const cssVariables = `
      :root {
        --halloween-bg-primary: ${HALLOWEEN_COLORS.bgPrimary};
        --halloween-bg-secondary: ${HALLOWEEN_COLORS.bgSecondary};
        --halloween-text-primary: ${HALLOWEEN_COLORS.textPrimary};
        --halloween-text-secondary: ${HALLOWEEN_COLORS.textSecondary};
        --halloween-accent: ${HALLOWEEN_COLORS.accent};
        --halloween-glow: ${HALLOWEEN_COLORS.glow};
        --halloween-ember: ${HALLOWEEN_COLORS.ember};
        --halloween-haunted: ${HALLOWEEN_COLORS.haunted};
        
        /* Typography */
        --halloween-font-heading: 'Playfair Display', serif;
        --halloween-font-body: 'Inter', sans-serif;
        
        /* Animation timing */
        --halloween-timing-fast: 150ms;
        --halloween-timing-normal: 300ms;
        --halloween-timing-slow: 500ms;
        --halloween-easing-standard: cubic-bezier(0.22, 0.9, 0.35, 1);
      }
    `;

    this.appendToStyleElement(cssVariables);
  }

  /**
   * Inject global style overrides
   * OVERLAY MODE - Only add decorations, don't change website colors!
   * @private
   */
  private injectGlobalStyles(): void {
    const globalStyles = `
      /* Spooky animations */
      @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-20px); }
      }
      
      @keyframes fall {
        0% { transform: translateY(-100px) rotate(0deg); opacity: 1; }
        100% { transform: translateY(100vh) rotate(360deg); opacity: 0.3; }
      }
      
      @keyframes swing {
        0%, 100% { transform: rotate(0deg); }
        50% { transform: rotate(10deg); }
      }
      
      @keyframes flyAcross {
        0% { left: -100px; }
        100% { left: calc(100% + 100px); }
      }
      
      /* Spooky cursor - ONLY CHANGE CURSOR */
      * {
        cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><text y="28" font-size="28">🎃</text></svg>'), auto !important;
      }
      
      a:hover, button:hover, [role="button"]:hover {
        cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><text y="28" font-size="28">👻</text></svg>'), pointer !important;
      }
    `;

    this.appendToStyleElement(globalStyles);
  }

  /**
   * Append CSS to the style element
   * Creates element if it doesn't exist
   * @private
   */
  private appendToStyleElement(css: string): void {
    console.log('🎃 [DEBUG - ThemeInjector] appendToStyleElement called');
    if (!this.styleElement) {
      console.log('🎃 [DEBUG - ThemeInjector] Creating new style element...');
      this.styleElement = document.createElement('style');
      this.styleElement.id = THEME_STYLE_ID;
      this.styleElement.type = 'text/css';
      
      // Insert at the end of head to ensure high specificity
      const head = document.head || document.getElementsByTagName('head')[0];
      console.log('🎃 [DEBUG - ThemeInjector] Appending style element to head');
      head.appendChild(this.styleElement);
      console.log('🎃 [DEBUG - ThemeInjector] Style element created and appended');
    }

    console.log('🎃 [DEBUG - ThemeInjector] Appending CSS to style element (length:', css.length, ')');
    this.styleElement.textContent = (this.styleElement.textContent || '') + css;
    console.log('🎃 [DEBUG - ThemeInjector] Style element content updated. Total length:', this.styleElement.textContent.length);
  }

  /**
   * Enforce contrast ratios for text elements
   * Scans text elements and adjusts colors below 4.5:1 threshold
   * @private
   */
  private enforceContrast(): void {
    try {
      // Get all text-containing elements
      const textElements = document.querySelectorAll('p, span, div, h1, h2, h3, h4, h5, h6, a, li, td, th');
      
      let adjustmentCount = 0;
      const maxAdjustments = 100; // Limit to prevent performance issues

      for (const element of Array.from(textElements)) {
        if (adjustmentCount >= maxAdjustments) break;

        const htmlElement = element as HTMLElement;
        
        // Skip if element has no text content
        if (!htmlElement.textContent?.trim()) continue;

        // Get computed styles
        const styles = window.getComputedStyle(htmlElement);
        const color = styles.color;
        const backgroundColor = this.getBackgroundColor(htmlElement);

        // Calculate contrast ratio
        const ratio = this.calculateContrastRatio(color, backgroundColor);

        // Adjust if below threshold
        if (ratio < MIN_CONTRAST_RATIO) {
          const adjustedColor = this.adjustColorForContrast(color, backgroundColor);
          
          // Cache the adjustment
          const cacheKey = `${color}-${backgroundColor}`;
          if (!this.contrastCache.has(cacheKey)) {
            this.contrastCache.set(cacheKey, adjustedColor);
          }

          // Apply adjusted color
          htmlElement.style.color = adjustedColor;
          adjustmentCount++;
        }
      }

      if (adjustmentCount > 0) {
        console.debug(`[ThemeInjector] Adjusted ${adjustmentCount} elements for contrast`);
      }
    } catch (error) {
      console.error('[ThemeInjector] Contrast enforcement failed:', error);
    }
  }

  /**
   * Get the effective background color of an element
   * Walks up the DOM tree to find first non-transparent background
   * @private
   */
  private getBackgroundColor(element: HTMLElement): string {
    let current: HTMLElement | null = element;
    
    while (current && current !== document.body) {
      const bg = window.getComputedStyle(current).backgroundColor;
      
      // Check if background is not transparent
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
        return bg;
      }
      
      current = current.parentElement;
    }
    
    // Default to body background or Halloween primary
    return HALLOWEEN_COLORS.bgPrimary;
  }

  /**
   * Calculate contrast ratio between two colors
   * Uses WCAG formula: (L1 + 0.05) / (L2 + 0.05)
   * @private
   */
  private calculateContrastRatio(color1: string, color2: string): number {
    const lum1 = this.getRelativeLuminance(color1);
    const lum2 = this.getRelativeLuminance(color2);
    
    const lighter = Math.max(lum1, lum2);
    const darker = Math.min(lum1, lum2);
    
    return (lighter + 0.05) / (darker + 0.05);
  }

  /**
   * Get relative luminance of a color
   * @private
   */
  private getRelativeLuminance(color: string): number {
    const rgb = this.parseColor(color);
    if (!rgb) return 0;

    // Convert to sRGB
    const [r, g, b] = rgb.map(val => {
      const channel = val / 255;
      return channel <= 0.03928
        ? channel / 12.92
        : Math.pow((channel + 0.055) / 1.055, 2.4);
    });

    // Calculate luminance
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  /**
   * Parse color string to RGB values
   * @private
   */
  private parseColor(color: string): [number, number, number] | null {
    // Handle rgb/rgba format
    const rgbMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (rgbMatch) {
      return [
        parseInt(rgbMatch[1]),
        parseInt(rgbMatch[2]),
        parseInt(rgbMatch[3])
      ];
    }

    // Handle hex format
    const hexMatch = color.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
    if (hexMatch) {
      return [
        parseInt(hexMatch[1], 16),
        parseInt(hexMatch[2], 16),
        parseInt(hexMatch[3], 16)
      ];
    }

    return null;
  }

  /**
   * Adjust color to meet contrast requirements
   * Lightens or darkens color until contrast ratio is met
   * @private
   */
  private adjustColorForContrast(color: string, backgroundColor: string): string {
    const rgb = this.parseColor(color);
    if (!rgb) return HALLOWEEN_COLORS.textPrimary;

    const bgLum = this.getRelativeLuminance(backgroundColor);
    
    // Determine if we should lighten or darken
    const shouldLighten = bgLum < 0.5;
    
    // Adjust color in steps until contrast is met
    let [r, g, b] = rgb;
    let attempts = 0;
    const maxAttempts = 20;
    
    while (attempts < maxAttempts) {
      const testColor = `rgb(${r}, ${g}, ${b})`;
      const ratio = this.calculateContrastRatio(testColor, backgroundColor);
      
      if (ratio >= MIN_CONTRAST_RATIO) {
        return testColor;
      }
      
      // Adjust RGB values
      if (shouldLighten) {
        r = Math.min(255, r + 15);
        g = Math.min(255, g + 15);
        b = Math.min(255, b + 15);
      } else {
        r = Math.max(0, r - 15);
        g = Math.max(0, g - 15);
        b = Math.max(0, b - 15);
      }
      
      attempts++;
    }
    
    // Fallback to theme color if adjustment fails
    return shouldLighten ? HALLOWEEN_COLORS.textPrimary : HALLOWEEN_COLORS.haunted;
  }
  
  /**
   * Start random jump scares
   * @private
   */
  private startJumpScares(): void {
    let currentScareIndex = 0; // Track which scare to show next
    
    const scheduleNextJumpScare = () => {
      const delay = 20000; // 20 seconds!
      console.log(`🎃 [DEBUG] Next jump scare in ${(delay / 1000).toFixed(0)} seconds`);
      
      this.jumpScareInterval = window.setTimeout(() => {
        this.triggerJumpScare(currentScareIndex);
        currentScareIndex = (currentScareIndex + 1) % 3; // Cycle through 3 scares: 0, 1, 2, 0, 1, 2...
        scheduleNextJumpScare();
      }, delay);
    };
    
    scheduleNextJumpScare();
  }
  
  /**
   * Trigger a specific jump scare effect (alternating)
   * @private
   */
  private triggerJumpScare(scareIndex: number): void {
    if (scareIndex === 0) {
      this.screamingGhostJumpScare();
    } else if (scareIndex === 1) {
      this.peekingGhostJumpScare();
    } else {
      this.bloodyMaryJumpScare();
    }
  }
  
  /**
   * Screaming ghost jump scare - flies across top of screen
   * @private
   */
  private screamingGhostJumpScare(): void {
    console.log('🎃 [DEBUG] JUMP SCARE: Screaming skull!');
    
    const ghost = document.createElement('div');
    ghost.innerHTML = '💀';
    ghost.style.cssText = `
      position: fixed;
      font-size: 150px;
      top: 10%;
      left: -200px;
      z-index: 9999999;
      pointer-events: none;
      filter: drop-shadow(0 0 50px rgba(255, 0, 0, 1)) brightness(1.8);
      animation: skullFlyAcross 4s ease-in-out forwards;
    `;
    
    const style = document.createElement('style');
    style.textContent = `
      @keyframes skullFlyAcross {
        0% { 
          left: -200px;
          transform: rotate(0deg) scale(1);
          opacity: 0; 
        }
        10% { 
          opacity: 1; 
        }
        15%, 25%, 35%, 45%, 55%, 65%, 75% { 
          transform: rotate(-15deg) scale(1.1);
        }
        20%, 30%, 40%, 50%, 60%, 70%, 80% { 
          transform: rotate(15deg) scale(1.1);
        }
        85% { 
          left: calc(100% + 200px);
          opacity: 1;
          transform: rotate(0deg) scale(1);
        }
        100% { 
          left: calc(100% + 200px);
          opacity: 0;
          transform: rotate(360deg) scale(0.5);
        }
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(ghost);
    
    // Play scream sound
    this.playScreamSound();
    
    // Remove after 4 seconds (matches animation)
    setTimeout(() => {
      ghost.remove();
      style.remove();
    }, 4000);
  }
  
  /**
   * Peeking ghost jump scare
   * @private
   */
  private peekingGhostJumpScare(): void {
    console.log('🎃 [DEBUG] JUMP SCARE: Peeking zombie!');
    
    const fromLeft = Math.random() > 0.5;
    
    const ghost = document.createElement('div');
    ghost.innerHTML = '🧟';
    ghost.style.cssText = `
      position: fixed;
      font-size: 180px;
      top: 50%;
      ${fromLeft ? 'left: -250px;' : 'right: -250px;'}
      transform: translateY(-50%);
      z-index: 9999999;
      pointer-events: none;
      filter: drop-shadow(0 0 40px rgba(0, 100, 0, 0.9)) brightness(1.5);
      animation: zombiePeek 5s ease-in-out forwards;
    `;
    
    const style = document.createElement('style');
    style.textContent = `
      @keyframes zombiePeek {
        0% { 
          ${fromLeft ? 'left: -250px;' : 'right: -250px;'} 
          opacity: 0;
          transform: translateY(-50%) rotate(0deg);
        }
        15% { 
          ${fromLeft ? 'left: 100px;' : 'right: 100px;'} 
          opacity: 1;
          transform: translateY(-50%) rotate(0deg);
        }
        20%, 30%, 40%, 50%, 60%, 70%, 80% { 
          ${fromLeft ? 'left: 100px;' : 'right: 100px;'} 
          transform: translateY(-50%) rotate(-10deg);
        }
        25%, 35%, 45%, 55%, 65%, 75%, 85% { 
          ${fromLeft ? 'left: 100px;' : 'right: 100px;'} 
          transform: translateY(-50%) rotate(10deg);
        }
        90% { 
          ${fromLeft ? 'left: 100px;' : 'right: 100px;'} 
          opacity: 1;
          transform: translateY(-50%) rotate(0deg);
        }
        100% { 
          ${fromLeft ? 'left: -250px;' : 'right: -250px;'} 
          opacity: 0;
          transform: translateY(-50%) rotate(0deg);
        }
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(ghost);
    
    // Play whisper sound
    this.playWhisperSound();
    
    // Remove after 5 seconds (matches animation)
    setTimeout(() => {
      ghost.remove();
      style.remove();
    }, 5000);
  }
  
  /**
   * Bloody Mary jump scare - glass breaking with blood writing
   * @private
   */
  private bloodyMaryJumpScare(): void {
    console.log('🎃 [DEBUG] JUMP SCARE: Bloody Mary!');
    
    // Create glass overlay with cracks
    const glassOverlay = document.createElement('div');
    glassOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 9999998;
      pointer-events: none;
      background: rgba(255, 255, 255, 0.05);
      animation: glassShatter 6s ease-out forwards;
    `;
    
    // Create SVG crack overlay
    const crackSVG = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    crackSVG.setAttribute('width', '100%');
    crackSVG.setAttribute('height', '100%');
    crackSVG.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      animation: cracksAppear 6s ease-out forwards;
    `;
    
    // Create multiple crack lines radiating from center
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    
    // Main cracks (8 major cracks)
    for (let i = 0; i < 8; i++) {
      const angle = (i * 45) * (Math.PI / 180);
      const length = Math.min(window.innerWidth, window.innerHeight) * 0.6;
      const endX = centerX + Math.cos(angle) * length;
      const endY = centerY + Math.sin(angle) * length;
      
      // Create jagged crack path
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      let pathData = `M ${centerX} ${centerY}`;
      
      // Add jagged segments
      const segments = 10;
      for (let j = 1; j <= segments; j++) {
        const progress = j / segments;
        const x = centerX + (endX - centerX) * progress + (Math.random() - 0.5) * 30;
        const y = centerY + (endY - centerY) * progress + (Math.random() - 0.5) * 30;
        pathData += ` L ${x} ${y}`;
      }
      
      path.setAttribute('d', pathData);
      path.setAttribute('stroke', 'rgba(0, 0, 0, 0.6)');
      path.setAttribute('stroke-width', '3');
      path.setAttribute('fill', 'none');
      path.setAttribute('filter', 'drop-shadow(0 0 2px rgba(255, 255, 255, 0.8))');
      crackSVG.appendChild(path);
    }
    
    // Secondary cracks (smaller branches)
    for (let i = 0; i < 16; i++) {
      const angle = (i * 22.5) * (Math.PI / 180);
      const startDist = Math.random() * 200 + 100;
      const length = Math.random() * 150 + 100;
      
      const startX = centerX + Math.cos(angle) * startDist;
      const startY = centerY + Math.sin(angle) * startDist;
      const endX = startX + Math.cos(angle + (Math.random() - 0.5) * 0.5) * length;
      const endY = startY + Math.sin(angle + (Math.random() - 0.5) * 0.5) * length;
      
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M ${startX} ${startY} L ${endX} ${endY}`);
      path.setAttribute('stroke', 'rgba(0, 0, 0, 0.4)');
      path.setAttribute('stroke-width', '2');
      path.setAttribute('fill', 'none');
      crackSVG.appendChild(path);
    }
    
    glassOverlay.appendChild(crackSVG);
    
    // Create blood text
    const bloodText = document.createElement('div');
    const messages = [
      'I SEE YOU',
      'BEHIND YOU',
      'GET OUT',
      'YOU\'RE NEXT',
      'HELP ME'
    ];
    const message = messages[Math.floor(Math.random() * messages.length)];
    
    bloodText.textContent = message;
    bloodText.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      z-index: 9999999;
      pointer-events: none;
      font-size: 120px;
      font-weight: bold;
      font-family: 'Courier New', monospace;
      color: #8B0000;
      text-shadow: 
        0 0 20px rgba(139, 0, 0, 0.8),
        0 0 40px rgba(139, 0, 0, 0.6),
        0 5px 10px rgba(0, 0, 0, 0.8);
      opacity: 0;
      animation: bloodWrite 6s ease-out forwards;
      letter-spacing: 10px;
      filter: blur(1px) drop-shadow(0 10px 20px rgba(139, 0, 0, 0.9));
    `;
    
    // Add animations
    const style = document.createElement('style');
    style.textContent = `
      @keyframes glassShatter {
        0% { 
          background: rgba(255, 255, 255, 0.05);
        }
        5% { 
          background: rgba(255, 255, 255, 0.3);
        }
        10% { 
          background: rgba(255, 255, 255, 0.15);
        }
        90% { 
          background: rgba(255, 255, 255, 0.1);
        }
        100% { 
          background: rgba(255, 255, 255, 0);
        }
      }
      
      @keyframes cracksAppear {
        0% { 
          opacity: 0;
        }
        5% { 
          opacity: 1;
        }
        90% { 
          opacity: 0.8;
        }
        100% { 
          opacity: 0;
        }
      }
      
      @keyframes bloodWrite {
        0% { 
          opacity: 0;
          transform: translate(-50%, -50%) scale(0.5);
          filter: blur(10px) drop-shadow(0 10px 20px rgba(139, 0, 0, 0.9));
        }
        20% { 
          opacity: 0.3;
          transform: translate(-50%, -50%) scale(0.8);
          filter: blur(5px) drop-shadow(0 10px 20px rgba(139, 0, 0, 0.9));
        }
        40% { 
          opacity: 1;
          transform: translate(-50%, -50%) scale(1);
          filter: blur(1px) drop-shadow(0 10px 20px rgba(139, 0, 0, 0.9));
        }
        50%, 60%, 70%, 80% { 
          opacity: 1;
          transform: translate(-50%, -50%) scale(1.05);
        }
        55%, 65%, 75%, 85% { 
          opacity: 0.9;
          transform: translate(-50%, -50%) scale(0.95);
        }
        90% { 
          opacity: 0.8;
          transform: translate(-50%, -50%) scale(1);
        }
        100% { 
          opacity: 0;
          transform: translate(-50%, -50%) scale(1.2);
          filter: blur(10px) drop-shadow(0 10px 20px rgba(139, 0, 0, 0.9));
        }
      }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(glassOverlay);
    document.body.appendChild(bloodText);
    
    // Play mirror crack sound
    this.playMirrorCrackSound();
    
    // Remove after 6 seconds
    setTimeout(() => {
      glassOverlay.remove();
      bloodText.remove();
      style.remove();
    }, 6000);
  }
  
  /**
   * Play mirror crack sound
   * @private
   */
  private async playMirrorCrackSound(): Promise<void> {
    // Check if sound is enabled and tab is visible
    try {
      const result = await chrome.storage.sync.get('halloween:sound:enabled');
      if (!result['halloween:sound:enabled'] || document.hidden) {
        console.log('🎃 [DEBUG] Sound disabled or tab hidden, not playing mirror crack');
        return;
      }
    } catch (error) {
      console.log('🎃 [DEBUG] Could not check sound settings');
      return;
    }
    
    const audio = new Audio(chrome.runtime.getURL('sounds/mirror-crack.mp3'));
    audio.volume = 0.8;
    audio.play().catch(() => console.log('Could not play mirror crack sound'));
  }
  
  /**
   * Play scream sound
   * @private
   */
  private async playScreamSound(): Promise<void> {
    // Check if sound is enabled and tab is visible
    try {
      const result = await chrome.storage.sync.get('halloween:sound:enabled');
      if (!result['halloween:sound:enabled'] || document.hidden) {
        console.log('🎃 [DEBUG] Sound disabled or tab hidden, not playing scream');
        return;
      }
    } catch (error) {
      console.log('🎃 [DEBUG] Could not check sound settings');
      return;
    }
    
    const audio = new Audio(chrome.runtime.getURL('sounds/ghost-breath.mp3'));
    audio.volume = 0.7; // Louder for more impact!
    audio.play().catch(() => console.log('Could not play scream sound'));
  }
  
  /**
   * Play whisper sound
   * @private
   */
  private async playWhisperSound(): Promise<void> {
    // Check if sound is enabled and tab is visible
    try {
      const result = await chrome.storage.sync.get('halloween:sound:enabled');
      if (!result['halloween:sound:enabled'] || document.hidden) {
        console.log('🎃 [DEBUG] Sound disabled or tab hidden, not playing whisper');
        return;
      }
    } catch (error) {
      console.log('🎃 [DEBUG] Could not check sound settings');
      return;
    }
    
    const audio = new Audio(chrome.runtime.getURL('sounds/ghost-whisper.mp3'));
    audio.volume = 0.5;
    audio.play().catch(() => console.log('Could not play whisper sound'));
  }
}

/**
 * Create and export singleton instance
 */
export const themeInjector = new ThemeInjector({
  enabled: false,
  preserveLayout: true,
  respectContrast: true,
});

