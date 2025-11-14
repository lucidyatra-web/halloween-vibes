---
inclusion: always
---

# Sound Design Guidelines

## Core Principles
- **User Control**: All sounds must be optional and user-controlled
- **No Autoplay**: Never play sounds automatically on page load
- **Respect Preferences**: Honor browser autoplay policies
- **Accessibility**: Provide visual alternatives for all audio cues

## Sound Implementation Rules

### User Settings
- Provide global sound toggle in extension settings
- Store preference in Chrome storage (sync across devices)
- Default state: **OFF** (user must opt-in)
- Show visual indicator when sounds are enabled

### Sound Categories

#### UI Feedback Sounds
- **Button clicks**: Subtle "click" or "tap" (50-100ms)
- **Toggle switches**: "on" and "off" sounds (100ms)
- **Success actions**: Positive chime (200-300ms)
- **Error states**: Gentle alert tone (200-300ms)

#### Ambient Sounds (Optional)
- **Background atmosphere**: Loopable Halloween ambience
- **Volume control**: 0-100% with mute option
- **Fade in/out**: 1-2 second transitions
- **Pause on tab switch**: Stop when user leaves page

### Technical Requirements

#### Audio Format
- **Format**: MP3 or OGG (browser compatibility)
- **File size**: Maximum 50KB per sound effect
- **Sample rate**: 44.1kHz
- **Bit rate**: 128kbps for effects, 96kbps for ambient

#### Implementation Pattern
```typescript
class SoundManager {
  private enabled: boolean = false;
  private volume: number = 0.5;
  
  async play(soundName: string): Promise<void> {
    if (!this.enabled) return;
    
    const audio = new Audio(`/sounds/${soundName}.mp3`);
    audio.volume = this.volume;
    
    try {
      await audio.play();
    } catch (error) {
      // Handle autoplay restrictions silently
      console.debug('Sound playback prevented:', error);
    }
  }
}
```

### Performance Constraints
- Preload frequently used sounds
- Lazy load ambient/background sounds
- Limit concurrent sounds to 3 maximum
- Clean up audio objects after playback
- Use Web Audio API for complex mixing

## User Experience Rules
- First sound requires user interaction (click/tap)
- Show toast notification on first sound play
- Provide "Test Sound" button in settings
- Include volume slider (0-100%)
- Add individual sound toggles for categories

## Accessibility Considerations
- Never rely on sound alone for critical information
- Provide visual feedback alongside audio cues
- Support screen reader announcements as alternative
- Respect system audio settings
- Test with sound off to ensure full functionality

## Sound Asset Guidelines
- Use royalty-free or original sounds only
- Keep Halloween theme: creaks, howls, whispers
- Avoid jarring or overly loud sounds
- Normalize audio levels across all files
- Test on different devices/speakers

## Storage & Loading
- Store sounds in `/public/sounds/` directory
- Use descriptive filenames: `button-click.mp3`
- Implement lazy loading for non-critical sounds
- Cache sounds in memory after first load
- Provide fallback for failed audio loads
