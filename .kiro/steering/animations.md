---
inclusion: always
---

# Animation Guidelines

## Animation Library
- **Primary**: Framer Motion for React components
- **Fallback**: Tailwind CSS transitions for simple effects
- **CSS**: Custom keyframe animations for performance-critical effects

## Motion Principles

### Timing & Easing
- **Fast interactions**: 150-200ms (hover, focus)
- **UI feedback**: 200-300ms (button clicks, toggles)
- **Transitions**: 300-400ms (page changes, reveals)
- **Entrances**: 400-500ms (modals, overlays)
- **Easing**: Use `ease-out` for entrances, `ease-in` for exits

### Animation Types

#### Micro-interactions
```typescript
// Button hover
transition={{ duration: 0.2, ease: "easeOut" }}
whileHover={{ scale: 1.05 }}
```

#### Page Transitions
```typescript
// Fade + slide
initial={{ opacity: 0, y: 20 }}
animate={{ opacity: 1, y: 0 }}
exit={{ opacity: 0, y: -20 }}
transition={{ duration: 0.3 }}
```

#### Loading States
```typescript
// Pulse effect
animate={{ opacity: [0.5, 1, 0.5] }}
transition={{ duration: 1.5, repeat: Infinity }}
```

## Halloween-Specific Effects

### Spooky Animations
- **Float**: Gentle up/down motion for ghosts, bats
- **Flicker**: Subtle opacity changes for candles, lights
- **Shake**: Quick vibration for scary moments
- **Glow**: Pulsing shadow/border for mystical elements

### Performance Rules
- Prefer `transform` and `opacity` for best performance (GPU-accelerated)
- Use `will-change` sparingly and remove after animation
- Limit simultaneous animations to 3-5 elements
- Debounce scroll-triggered animations
- CPU animations (width, height, colors) are acceptable for non-critical UI
- Test performance on low-end devices (throttle CPU 4x)

## Reduced Motion Support

### Implementation
```typescript
const prefersReducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;

const transition = prefersReducedMotion 
  ? { duration: 0.01 } 
  : { duration: 0.3, ease: "easeOut" };
```

### Fallback Behavior
- Replace animations with instant state changes
- Keep color/opacity transitions (non-motion)
- Maintain functionality without motion
- Provide user toggle in settings

## Animation Constraints
- Maximum 500ms duration for any single animation
- No infinite loops without user control
- Pause animations when tab is inactive
- Cancel animations on component unmount
- Test on low-end devices (throttle CPU 4x)

## Framer Motion Best Practices
- Use `AnimatePresence` for exit animations
- Implement `layout` prop for smooth layout shifts
- Use `variants` for coordinated animations
- Leverage `useReducedMotion` hook
- Optimize with `layoutId` for shared element transitions
