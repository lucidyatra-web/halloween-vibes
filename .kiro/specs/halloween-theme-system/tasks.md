# Implementation Plan

- [x] 1. Set up Halloween design tokens and Tailwind configuration





  - Update `tailwind.config.js` with Halloween color palette (Pumpkin #FF6A00, Midnight #1B0B2E, Ghostly #FDE9FF, etc.)
  - Add custom font families (Playfair Display for headings, Inter for body)
  - Define custom animation timing functions and durations
  - Add Halloween-specific box shadows and gradients
  - _Requirements: 1.6, 1.7_

- [x] 2. Create shared TypeScript types and interfaces





  - Define `HalloweenTheme` interface with colors, typography, and spacing
  - Create `ThemeContextValue` interface for theme provider
  - Define `HalloweenPreferences` interface for storage
  - Create message type definitions (`MessageType`, `ThemeToggleMessage`, etc.)
  - Define `ThemeInjectorConfig` and `SoundPlayerConfig` interfaces
  - _Requirements: 1.5, 1.6_

- [x] 3. Implement Storage Manager utility





  - Create `src/shared/storage/storageManager.ts` with type-safe Chrome storage wrapper
  - Implement `get()`, `set()`, `getAll()`, `setAll()`, and `clear()` methods
  - Add `onChanged()` listener with cleanup function
  - Handle storage quota errors with fallback to localStorage
  - Add default values for all preferences (theme disabled, sound muted)
  - _Requirements: 1.1, 1.4, 1.5_

- [x] 4. Implement Messaging System utility




  - Create `src/shared/messaging/messageTypes.ts` with type-safe message definitions
  - Implement `sendToContentScripts()` function to broadcast to all tabs
  - Implement `sendToBackground()` function for background communication
  - Create `onMessage()` listener with type guards and cleanup
  - Add error handling for disconnected ports and invalid messages
  - _Requirements: 1.1, 1.5_

- [x] 5. Create Sound Player utility





  - Create `src/shared/sound/SoundPlayer.ts` class with audio management
  - Implement `play()` method with autoplay restriction handling
  - Add `stop()`, `setVolume()`, and `setEnabled()` methods
  - Implement `preload()` for critical sounds (toggle, click, hover)
  - Add concurrent playback limit (max 3 sounds)
  - Map sound names to file paths in `/public/sounds/`
  - Handle audio errors silently without blocking UI
  - _Requirements: 1.4_

- [x] 6. Create Motion Wrapper component





  - Create `src/shared/motion/MotionWrapper.tsx` with Framer Motion integration
  - Detect `prefers-reduced-motion` media query on mount
  - Implement animation presets: fade, slide, scale, glow
  - Add reduced motion fallback (10ms duration, preserve opacity)
  - Use cubic-bezier(0.22, 0.9, 0.35, 1) easing for all animations
  - Export `MotionWrapperProps` interface
  - _Requirements: 1.3, 1.8_

- [x] 7. Create Theme Provider component





  - Create `src/shared/theme/ThemeProvider.tsx` with React Context
  - Initialize theme state from Chrome storage on mount
  - Implement `toggleTheme()` function that updates storage and broadcasts message
  - Inject CSS custom properties to `:root` when theme is enabled
  - Listen to `prefers-reduced-motion` and update context
  - Export `useHalloweenTheme()` custom hook
  - _Requirements: 1.1, 1.5, 1.6, 1.7_

- [x] 8. Create Halloween Toggle component





  - Create `src/popup/components/HalloweenToggle/index.tsx` with toggle UI
  - Use `useHalloweenTheme()` hook to access theme state
  - Implement click handler that calls `toggleTheme()` and plays sound
  - Add Framer Motion animations: scale 1.05 on hover, 360° rotation on toggle
  - Style with Tailwind: Midnight purple (off), Pumpkin orange gradient (on)
  - Add ARIA attributes: `role="switch"`, `aria-checked`, `aria-label`
  - Implement keyboard support (Enter/Space keys)
  - Add visible focus indicator (2px Poison green outline)
  - _Requirements: 1.1, 1.3, 1.4, 1.8_

- [x] 9. Create global Halloween styles





  - Create `src/styles/halloween.css` with CSS custom properties
  - Define all color variables (--halloween-bg-primary, --halloween-text-primary, etc.)
  - Add typography variables (--halloween-font-heading, --halloween-font-body)
  - Define animation timing variables (--halloween-timing-fast, --halloween-easing-standard)
  - Add glow effect keyframes for pulsing shadows
  - Import Google Fonts (Playfair Display, Inter) with font-display: swap
  - _Requirements: 1.6, 1.7_

- [x] 10. Implement Theme Injector for content scripts





  - Create `src/content/themeInjector.ts` class for CSS injection
  - Implement `inject()` method that creates `<style>` tag in page `<head>`
  - Add CSS variables and global style overrides (body, headings, links)
  - Implement `remove()` method that removes injected `<style>` tag
  - Add contrast enforcement: scan text elements, calculate ratios, auto-adjust colors below 4.5:1
  - Use `requestAnimationFrame` for batched DOM updates
  - Ensure injection completes within 50ms
  - _Requirements: 1.2, 1.9_

- [x] 11. Integrate Theme Injector into content script





  - Modify `src/content/content.ts` to import and instantiate `ThemeInjector`
  - Add message listener for `THEME_TOGGLE` messages from popup
  - Call `themeInjector.inject()` when theme is enabled
  - Call `themeInjector.remove()` when theme is disabled
  - Load initial theme state from Chrome storage on script load
  - Handle CSP violations and protected pages (chrome://) gracefully
  - _Requirements: 1.1, 1.2, 1.9_

- [x] 12. Update popup App component with Theme Provider





  - Wrap `src/popup/App.tsx` with `<ThemeProvider>`
  - Replace existing header with Halloween-themed header
  - Integrate `<HalloweenToggle>` component into popup UI
  - Add sound toggle control with mute icon
  - Style popup with Halloween colors (Midnight purple background, Ghostly text)
  - Ensure popup width is 420px and adapts to different heights
  - _Requirements: 1.1, 1.4, 1.10_

- [x] 13. Add responsive design and accessibility features





  - Test popup at breakpoints: 320px, 640px, 768px
  - Ensure all interactive elements have visible focus indicators
  - Add `aria-live` region for theme status announcements
  - Test keyboard navigation (Tab, Enter, Space, Escape)
  - Verify color contrast ratios with automated tool
  - Test at 200% browser zoom
  - _Requirements: 1.8, 1.10_

- [x] 14. Generate Halloween-themed extension icons










  - Create icon designs with pumpkin/Halloween motif
  - Generate 16x16, 48x48, 128x128, 256x256 PNG files
  - Place icons in `/icons/` directory
  - Update `manifest.json` icon references
  - Optimize file sizes (< 10KB each)
  - _Requirements: 1.6_




- [x] 15. Optimize bundle size and performance




  - Lazy load Framer Motion with `React.lazy()`
  - Configure Vite code splitting for vendor bundles
  - Preload critical fonts (Playfair Display, Inter)
  - Lazy load ambient sound files
  - Run bundle analyzer and ensure gzipped size < 100KB
  - Profile content script injection time (target < 50ms)
  - _Requirements: 1.9_

- [ ]* 16. Write unit tests for core utilities
  - Test Storage Manager: get/set operations, error handling, change listeners
  - Test Sound Player: play/stop, volume control, concurrent limits, autoplay handling
  - Test Theme Injector: CSS injection, removal, contrast enforcement
  - Test Motion Wrapper: reduced motion detection, animation presets
  - _Requirements: 1.3, 1.4, 1.9_

- [ ]* 17. Write integration tests for theme system
  - Test popup-to-content-script communication (toggle message delivery)
  - Test storage synchronization across popup and content script
  - Test multi-tab handling (theme applies to all tabs)
  - Test sound playback with user interaction requirement
  - _Requirements: 1.1, 1.4_

- [ ]* 18. Perform accessibility audit
  - Run axe DevTools on popup UI
  - Test with screen reader (NVDA or JAWS)
  - Verify keyboard-only navigation
  - Check color contrast with WebAIM tool
  - Test reduced motion preference
  - _Requirements: 1.8_

- [ ]* 19. Performance testing and optimization
  - Profile content script with Chrome DevTools Performance tab
  - Measure memory usage with 10+ tabs open
  - Run Lighthouse audit (target score 90+)
  - Test on low-end device (4GB RAM, dual-core CPU)
  - Verify bundle size with webpack-bundle-analyzer
  - _Requirements: 1.9_

- [ ]* 20. Create documentation
  - Add JSDoc comments to all public functions and classes
  - Create README for sound file usage
  - Document CSS custom properties in halloween.css
  - Add inline comments for complex logic (contrast calculation, CSP handling)
  - _Requirements: 1.5_
