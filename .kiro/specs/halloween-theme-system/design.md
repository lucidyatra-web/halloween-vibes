# Halloween Theme System - Design Document

## Overview

The Halloween Theme System is a browser extension feature that transforms websites with an elegant, atmospheric Halloween aesthetic while preserving layout integrity and readability. The system consists of three primary layers: a React-based popup UI for user controls, a content script that injects theme styles into web pages, and a shared utilities layer for cross-component functionality.

The design prioritizes performance (sub-50ms injection), accessibility (WCAG AA compliance), and user control (opt-in sounds, reduced motion support). All components integrate seamlessly with the existing Vite + React + TypeScript + Tailwind stack.

## Architecture

### High-Level Component Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     Browser Extension                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────┐         ┌──────────────────┐          │
│  │   Popup UI       │         │  Content Script  │          │
│  │   (React App)    │         │  (Injected JS)   │          │
│  │                  │         │                  │          │
│  │  ┌────────────┐  │         │  ┌────────────┐ │          │
│  │  │ Halloween  │  │         │  │   Theme    │ │          │
│  │  │  Toggle    │  │◄────────┼──┤  Injector  │ │          │
│  │  └────────────┘  │ Storage │  └────────────┘ │          │
│  │                  │         │                  │          │
│  │  ┌────────────┐  │         │  ┌────────────┐ │          │
│  │  │   Sound    │  │         │  │   Style    │ │          │
│  │  │  Controls  │  │         │  │  Manager   │ │          │
│  │  └────────────┘  │         │  └────────────┘ │          │
│  └──────────────────┘         └──────────────────┘          │
│           │                            │                     │
│           └────────────┬───────────────┘                     │
│                        │                                     │
│                 ┌──────▼──────┐                              │
│                 │   Shared    │                              │
│                 │  Utilities  │                              │
│                 │             │                              │
│                 │ • Storage   │                              │
│                 │ • Messaging │                              │
│                 │ • Sound     │                              │
│                 │ • Motion    │                              │
│                 │ • Theme     │                              │
│                 └─────────────┘                              │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

1. **User Interaction**: User clicks Halloween toggle in popup
2. **State Persistence**: Toggle state saved to Chrome storage (sync)
3. **Message Broadcasting**: Popup sends message to all content scripts
4. **Theme Application**: Content script injects/removes CSS variables
5. **Visual Feedback**: Popup plays sound (if enabled) and animates

## Components and Interfaces

### 1. Theme Provider (`src/shared/theme/ThemeProvider.tsx`)

**Purpose**: Centralized theme state management and CSS variable injection for React components.

**Responsibilities**:
- Manage theme enabled/disabled state
- Provide CSS custom properties to child components
- Handle reduced motion preferences
- Expose theme context to all popup components

**Interface**:
```typescript
interface HalloweenTheme {
  colors: {
    pumpkin: string;      // #FF6A00
    ember: string;        // #FF3B00
    midnight: string;     // #1B0B2E
    foggy: string;        // #2A1636
    haunted: string;      // #121212
    ghostly: string;      // #FDE9FF
    poison: string;       // #7AF59A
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

interface ThemeContextValue {
  theme: HalloweenTheme;
  isEnabled: boolean;
  toggleTheme: () => Promise<void>;
  prefersReducedMotion: boolean;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }>;
export const useHalloweenTheme: () => ThemeContextValue;
```

**Implementation Details**:
- Uses React Context API for state distribution
- Listens to `prefers-reduced-motion` media query
- Syncs with Chrome storage on mount
- Injects CSS variables into `:root` when enabled
- Provides custom hook `useHalloweenTheme()` for consumption

---

### 2. Halloween Toggle (`src/popup/components/HalloweenToggle/index.tsx`)

**Purpose**: Primary user control for enabling/disabling the Halloween theme.

**Responsibilities**:
- Display current theme state (on/off)
- Handle user toggle interactions
- Trigger sound effects (if enabled)
- Animate state transitions
- Broadcast state changes to content scripts

**Interface**:
```typescript
interface HalloweenToggleProps {
  className?: string;
  onToggle?: (enabled: boolean) => void;
}

export const HalloweenToggle: React.FC<HalloweenToggleProps>;
```

**Visual States**:
- **Off**: Midnight purple background, muted icon
- **On**: Pumpkin orange gradient, glowing icon
- **Hover**: Scale 1.05, subtle glow effect
- **Focus**: 2px Poison green outline
- **Disabled**: 50% opacity, no interactions

**Animation Sequence** (300ms total):
1. Scale from 1.0 to 1.1 (100ms)
2. Background color transition (200ms)
3. Icon rotation 360° (300ms)
4. Glow pulse effect (200ms)

**Sound Integration**:
- On toggle: `summoning-bell.mp3` (if sounds enabled)
- Hover: `creepy-hover.mp3` (if sounds enabled)

---

### 3. Content Script Theme Injector (`src/content/themeInjector.ts`)

**Purpose**: Inject Halloween theme styles into target web pages without breaking layout.

**Responsibilities**:
- Listen for theme toggle messages from popup
- Inject CSS custom properties into page `<head>`
- Apply theme styles using CSS variables
- Remove theme styles when disabled
- Preserve original website layout and functionality

**Interface**:
```typescript
interface ThemeInjectorConfig {
  enabled: boolean;
  preserveLayout: boolean;
  respectContrast: boolean;
}

class ThemeInjector {
  constructor(config: ThemeInjectorConfig);
  
  inject(): void;
  remove(): void;
  updateConfig(config: Partial<ThemeInjectorConfig>): void;
  
  private injectCSSVariables(): void;
  private injectGlobalStyles(): void;
  private ensureContrast(color: string, background: string): string;
}

export const themeInjector: ThemeInjector;
```

**Injection Strategy**:

1. **CSS Variables Injection** (Priority 1):
```css
:root {
  --halloween-bg-primary: #1B0B2E;
  --halloween-bg-secondary: #2A1636;
  --halloween-text-primary: #FDE9FF;
  --halloween-text-secondary: #C9C7C6;
  --halloween-accent: #FF6A00;
  --halloween-glow: #7AF59A;
}
```

2. **Global Style Overrides** (Priority 2):
```css
body {
  background-color: var(--halloween-bg-primary) !important;
  color: var(--halloween-text-primary) !important;
  font-family: 'Inter', sans-serif !important;
}

h1, h2, h3, h4, h5, h6 {
  font-family: 'Playfair Display', serif !important;
  color: var(--halloween-text-primary) !important;
}

a {
  color: var(--halloween-accent) !important;
}

a:hover {
  color: var(--halloween-glow) !important;
}
```

3. **Contrast Enforcement**:
- Scan all text elements
- Calculate contrast ratio against background
- Auto-adjust colors below 4.5:1 threshold
- Cache adjustments to avoid recalculation

**Performance Optimizations**:
- Use `requestAnimationFrame` for DOM updates
- Batch style injections (single `<style>` tag)
- Lazy-load font files
- Debounce contrast checks (100ms)
- Maximum 50ms execution time

---

### 4. Motion Wrapper (`src/shared/motion/MotionWrapper.tsx`)

**Purpose**: Centralized animation component respecting user motion preferences.

**Responsibilities**:
- Wrap components requiring animation
- Detect `prefers-reduced-motion` setting
- Provide fallback for reduced motion
- Standardize animation timing and easing

**Interface**:
```typescript
interface MotionWrapperProps {
  children: React.ReactNode;
  animation?: 'fade' | 'slide' | 'scale' | 'glow';
  duration?: number;
  delay?: number;
  disabled?: boolean;
}

export const MotionWrapper: React.FC<MotionWrapperProps>;
```

**Animation Presets**:

| Preset | Effect | Duration | Easing |
|--------|--------|----------|--------|
| `fade` | Opacity 0 → 1 | 300ms | ease-out |
| `slide` | Y: 20px → 0 | 300ms | cubic-bezier(.22,.9,.35,1) |
| `scale` | Scale 0.95 → 1 | 200ms | ease-out |
| `glow` | Box-shadow pulse | 400ms | ease-in-out |

**Reduced Motion Fallback**:
- Animations reduced to 10ms (instant)
- Opacity transitions preserved
- Transform animations removed
- Color transitions preserved

---

### 5. Sound Player (`src/shared/sound/SoundPlayer.tsx`)

**Purpose**: Manage audio playback with user control and browser policy compliance.

**Responsibilities**:
- Load sound files from `/public/sounds/`
- Respect user mute preference
- Handle autoplay restrictions
- Limit concurrent playback
- Provide volume control

**Interface**:
```typescript
interface SoundPlayerConfig {
  enabled: boolean;
  volume: number; // 0-1
  maxConcurrent: number; // default: 3
}

class SoundPlayer {
  constructor(config: SoundPlayerConfig);
  
  async play(soundName: string): Promise<void>;
  stop(soundName?: string): void;
  setVolume(volume: number): void;
  setEnabled(enabled: boolean): void;
  preload(soundNames: string[]): Promise<void>;
  
  private handleAutoplayRestriction(error: Error): void;
}

export const soundPlayer: SoundPlayer;
```

**Sound Mapping**:
```typescript
const SOUND_MAP = {
  toggleOn: 'summoning-bell.mp3',
  toggleOff: 'portal-whoosh.mp3',
  hover: 'creepy-hover.mp3',
  click: 'bone-click.mp3',
  success: 'ghost-whisper.mp3',
  error: 'death-bell.mp3',
  ambient: 'dark-ambience.mp3',
};
```

**Preload Strategy**:
- Preload critical sounds on popup mount: `toggleOn`, `toggleOff`, `click`
- Lazy-load ambient sounds on first play
- Cache loaded Audio objects
- Clear cache on popup close

**Error Handling**:
- Silently catch autoplay restrictions
- Log to console (debug mode only)
- Never block UI on audio failure
- Provide visual-only fallback

---

### 6. Storage Manager (`src/shared/storage/storageManager.ts`)

**Purpose**: Abstraction layer for Chrome storage API with type safety.

**Responsibilities**:
- Store theme preferences
- Sync across devices (Chrome sync storage)
- Provide type-safe getters/setters
- Handle storage quota limits

**Interface**:
```typescript
interface HalloweenPreferences {
  themeEnabled: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  reducedMotion: boolean;
  lastToggleTime: number;
}

class StorageManager {
  async get<K extends keyof HalloweenPreferences>(
    key: K
  ): Promise<HalloweenPreferences[K] | null>;
  
  async set<K extends keyof HalloweenPreferences>(
    key: K,
    value: HalloweenPreferences[K]
  ): Promise<void>;
  
  async getAll(): Promise<Partial<HalloweenPreferences>>;
  
  async setAll(prefs: Partial<HalloweenPreferences>): Promise<void>;
  
  async clear(): Promise<void>;
  
  onChanged(
    callback: (changes: Partial<HalloweenPreferences>) => void
  ): () => void;
}

export const storageManager: StorageManager;
```

**Storage Keys**:
- `halloween:theme:enabled` - boolean
- `halloween:sound:enabled` - boolean
- `halloween:sound:volume` - number (0-1)
- `halloween:motion:reduced` - boolean
- `halloween:last:toggle` - timestamp

---

### 7. Messaging System (`src/shared/messaging/messageTypes.ts`)

**Purpose**: Type-safe message passing between popup, content scripts, and background.

**Interface**:
```typescript
type MessageType =
  | 'THEME_TOGGLE'
  | 'THEME_STATUS'
  | 'SOUND_TOGGLE'
  | 'PREFERENCES_UPDATE';

interface BaseMessage<T extends MessageType> {
  type: T;
  timestamp: number;
}

interface ThemeToggleMessage extends BaseMessage<'THEME_TOGGLE'> {
  payload: {
    enabled: boolean;
  };
}

interface ThemeStatusMessage extends BaseMessage<'THEME_STATUS'> {
  payload: {
    enabled: boolean;
    soundEnabled: boolean;
  };
}

type Message = ThemeToggleMessage | ThemeStatusMessage | ...;

async function sendToContentScripts(message: Message): Promise<void>;
async function sendToBackground(message: Message): Promise<void>;
function onMessage(callback: (message: Message) => void): () => void;
```

## Data Models

### Theme State Model

```typescript
interface ThemeState {
  // Core state
  enabled: boolean;
  lastModified: number;
  
  // User preferences
  preferences: {
    soundEnabled: boolean;
    soundVolume: number;
    reducedMotion: boolean;
  };
  
  // Runtime state
  runtime: {
    isInjected: boolean;
    activeTab: number | null;
    soundsPreloaded: boolean;
  };
}
```

### Color Contrast Model

```typescript
interface ColorPair {
  foreground: string;
  background: string;
  ratio: number;
  passes: boolean; // >= 4.5:1
}

interface ContrastReport {
  pairs: ColorPair[];
  violations: ColorPair[];
  adjusted: Map<string, string>; // original -> adjusted
}
```

## Error Handling

### Error Categories

1. **Storage Errors**:
   - Quota exceeded
   - Sync disabled
   - Permission denied
   
   **Handling**: Fallback to localStorage, notify user

2. **Injection Errors**:
   - CSP violations
   - Protected pages (chrome://, about:)
   - Frame access denied
   
   **Handling**: Silent fail, log to console, disable for tab

3. **Sound Errors**:
   - Autoplay blocked
   - File not found
   - Decode error
   
   **Handling**: Silent fail, continue without sound

4. **Animation Errors**:
   - Framer Motion not loaded
   - Invalid animation config
   
   **Handling**: Fallback to CSS transitions

### Error Reporting

```typescript
interface ErrorReport {
  category: 'storage' | 'injection' | 'sound' | 'animation';
  severity: 'low' | 'medium' | 'high';
  message: string;
  timestamp: number;
  context: Record<string, unknown>;
}

function reportError(error: ErrorReport): void {
  console.error('[Halloween Theme]', error);
  // Optional: Send to analytics
}
```

## Testing Strategy

### Unit Tests

**Coverage Targets**: 80% minimum

1. **Theme Provider Tests** (`tests/ThemeProvider.test.tsx`):
   - Context value initialization
   - Toggle state changes
   - CSS variable injection
   - Reduced motion detection

2. **Storage Manager Tests** (`tests/storageManager.test.ts`):
   - Get/set operations
   - Type safety
   - Error handling
   - Change listeners

3. **Sound Player Tests** (`tests/soundPlayer.test.ts`):
   - Play/stop functionality
   - Volume control
   - Concurrent playback limits
   - Autoplay restriction handling

4. **Theme Injector Tests** (`tests/themeInjector.test.ts`):
   - CSS variable injection
   - Style removal
   - Contrast enforcement
   - Performance benchmarks

### Integration Tests

1. **Popup ↔ Content Script Communication**:
   - Toggle message delivery
   - State synchronization
   - Multi-tab handling

2. **Storage Sync**:
   - Cross-device synchronization
   - Conflict resolution
   - Quota management

### E2E Tests

1. **User Flow: Enable Theme**:
   - Open popup
   - Click toggle
   - Verify page transformation
   - Verify sound playback (if enabled)

2. **User Flow: Accessibility**:
   - Keyboard navigation
   - Screen reader announcements
   - Reduced motion respect

### Performance Tests

**Benchmarks**:
- Content script injection: < 50ms
- Theme toggle response: < 100ms
- Memory usage: < 10MB per tab
- Bundle size: < 100KB (gzipped)

**Tools**:
- Chrome DevTools Performance profiler
- Lighthouse CI
- Bundle analyzer

## Accessibility Considerations

### WCAG AA Compliance

1. **Color Contrast**:
   - All text: ≥ 4.5:1
   - Large text (18px+): ≥ 3:1
   - UI components: ≥ 3:1
   - Auto-adjustment for violations

2. **Keyboard Navigation**:
   - All controls focusable
   - Logical tab order
   - Visible focus indicators (2px Poison green)
   - Escape key closes modals

3. **Screen Reader Support**:
   - Semantic HTML elements
   - ARIA labels for icon buttons
   - Live regions for state changes
   - Descriptive alt text

4. **Motion Sensitivity**:
   - Respect `prefers-reduced-motion`
   - User toggle in settings
   - Instant state changes (no motion)
   - Preserve opacity transitions

### ARIA Implementation

```typescript
// Halloween Toggle
<button
  role="switch"
  aria-checked={isEnabled}
  aria-label={`Halloween theme ${isEnabled ? 'enabled' : 'disabled'}`}
  onClick={handleToggle}
>
  {/* Icon */}
</button>

// Status announcement
<div
  role="status"
  aria-live="polite"
  aria-atomic="true"
  className="sr-only"
>
  {statusMessage}
</div>
```

## Performance Optimization

### Bundle Size Optimization

1. **Code Splitting**:
   - Lazy load Framer Motion: `React.lazy(() => import('framer-motion'))`
   - Separate vendor bundle
   - Dynamic imports for heavy components

2. **Tree Shaking**:
   - Import only used Tailwind utilities
   - Remove unused CSS variables
   - Eliminate dead code paths

3. **Compression**:
   - Gzip all assets
   - Minify JavaScript/CSS
   - Optimize images (WebP format)

### Runtime Performance

1. **DOM Operations**:
   - Batch updates with `requestAnimationFrame`
   - Use CSS transforms (GPU-accelerated)
   - Avoid layout thrashing
   - Debounce expensive operations

2. **Memory Management**:
   - Clean up event listeners
   - Clear audio object cache
   - Remove injected styles on disable
   - Limit concurrent animations

3. **Network Optimization**:
   - Preload critical fonts
   - Cache sound files
   - Lazy load ambient sounds
   - Use service worker for caching

### Monitoring

```typescript
interface PerformanceMetrics {
  injectionTime: number;
  toggleResponseTime: number;
  memoryUsage: number;
  bundleSize: number;
}

function measurePerformance(): PerformanceMetrics {
  return {
    injectionTime: performance.measure('injection'),
    toggleResponseTime: performance.measure('toggle'),
    memoryUsage: performance.memory.usedJSHeapSize,
    bundleSize: /* from build stats */,
  };
}
```

## Security Considerations

### Content Security Policy (CSP)

**Constraints**:
- No inline styles (use CSS classes)
- No `eval()` or `new Function()`
- No inline event handlers
- External resources must be declared

**Implementation**:
```json
{
  "content_security_policy": {
    "extension_pages": "script-src 'self'; object-src 'self'; style-src 'self' 'unsafe-inline';"
  }
}
```

### XSS Prevention

1. **Input Sanitization**:
   - Never inject user input into DOM
   - Use `textContent` over `innerHTML`
   - Validate all message payloads

2. **Isolated Contexts**:
   - Content scripts run in isolated world
   - No direct access to page JavaScript
   - Message passing only

### Permission Minimization

**Required Permissions**:
- `storage`: Theme preferences
- `activeTab`: Current tab access
- `scripting`: CSS injection

**Not Required**:
- `tabs`: Avoid full tab access
- `webRequest`: No network interception
- `cookies`: No cookie access

## Deployment Strategy

### Build Process

1. **Development Build**:
```bash
npm run dev
# - Source maps enabled
# - Hot reload active
# - Unminified code
```

2. **Production Build**:
```bash
npm run build
# - Minification enabled
# - Tree shaking applied
# - Source maps removed
# - Bundle analysis
```

3. **Extension Packaging**:
```bash
npm run zip
# - Creates dist.zip
# - Includes manifest.json
# - Excludes dev files
```

### Version Management

**Semantic Versioning**: `MAJOR.MINOR.PATCH`

- **MAJOR**: Breaking changes to storage schema
- **MINOR**: New features (sound controls, new animations)
- **PATCH**: Bug fixes, performance improvements

### Rollout Plan

**Phase 1**: Internal testing (1 week)
- Test on 10+ websites
- Verify accessibility
- Performance profiling

**Phase 2**: Beta release (2 weeks)
- Limited user group
- Collect feedback
- Monitor error reports

**Phase 3**: Public release
- Chrome Web Store submission
- Documentation published
- Support channels active

## Future Enhancements

### Planned Features

1. **Custom Color Themes**:
   - User-defined color palettes
   - Theme presets (Classic, Modern, Minimal)
   - Import/export themes

2. **Advanced Animations**:
   - Particle effects (falling leaves, bats)
   - Parallax scrolling
   - Interactive cursors

3. **Sound Customization**:
   - User-uploaded sounds
   - Volume per sound type
   - Ambient sound mixer

4. **Website Whitelist**:
   - Exclude specific domains
   - Auto-disable on work sites
   - Schedule-based activation

### Technical Debt

1. **Refactoring Opportunities**:
   - Extract color contrast logic to Web Worker
   - Implement virtual DOM for style injection
   - Migrate to CSS Houdini for better performance

2. **Testing Gaps**:
   - E2E tests for multi-tab scenarios
   - Performance regression tests
   - Accessibility audit automation

## Appendix

### Color Contrast Reference

| Foreground | Background | Ratio | WCAG Level |
|------------|------------|-------|------------|
| Ghostly (#FDE9FF) | Midnight (#1B0B2E) | 12.8:1 | AAA |
| Ghostly (#FDE9FF) | Foggy (#2A1636) | 11.2:1 | AAA |
| Poison (#7AF59A) | Midnight (#1B0B2E) | 10.5:1 | AAA |
| Pumpkin (#FF6A00) | Midnight (#1B0B2E) | 5.2:1 | AA |
| Pumpkin (#FF6A00) | Haunted (#121212) | 4.8:1 | AA |

### Font Loading Strategy

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@600;700;800&display=swap" rel="stylesheet">
```

### Animation Timing Reference

```css
:root {
  --halloween-timing-instant: 10ms;
  --halloween-timing-fast: 150ms;
  --halloween-timing-normal: 300ms;
  --halloween-timing-slow: 500ms;
  
  --halloween-easing-standard: cubic-bezier(0.22, 0.9, 0.35, 1);
  --halloween-easing-enter: cubic-bezier(0, 0, 0.2, 1);
  --halloween-easing-exit: cubic-bezier(0.4, 0, 1, 1);
}
```
