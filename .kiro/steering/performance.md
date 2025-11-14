---
inclusion: always
---

# Performance Standards

## Content Script Constraints
- **Bundle size**: Maximum 100KB (gzipped)
- **Execution time**: Under 50ms for initial injection
- **Memory usage**: Under 10MB per tab
- **DOM operations**: Batch updates, use requestAnimationFrame

### Optimization Strategies
- Lazy load non-critical features
- Use code splitting for large components
- Defer heavy computations with Web Workers
- Implement virtual scrolling for long lists
- Debounce/throttle event handlers

## Asset Loading

### Images
- Use WebP format with PNG fallback
- Lazy load images below the fold
- Implement responsive images with srcset
- Maximum file size: 100KB per image
- Use CSS sprites for icons when possible

### Fonts
- Preload critical fonts (Playfair Display, Inter)
- Use `font-display: swap` to prevent FOIT
- Subset fonts to include only needed characters
- Maximum 2 font families, 4 weights total

### JavaScript
- Tree-shake unused code
- Minify and compress all bundles
- Use dynamic imports for route-based splitting
- Implement service worker for caching
- Target ES2020 for modern browsers

## Animation Performance

### GPU Acceleration
- Prefer `transform` and `opacity` for smooth 60 FPS animations
- Use `will-change` sparingly (add before, remove after)
- Avoid layout thrashing (batch reads/writes)
- Use `transform: translateZ(0)` for layer promotion when needed
- Limit simultaneous animations to 5 elements
- CPU-based animations (colors, dimensions) acceptable for non-critical UI

### Frame Rate Targets
- **60 FPS**: Standard interactions and transitions
- **30 FPS**: Acceptable for complex animations
- **Monitor**: Use Chrome DevTools Performance tab
- **Throttle**: Test on 4x CPU slowdown

## Memory Management

### React Optimization
- Use React.memo() for expensive components
- Implement useMemo() for heavy computations
- Use useCallback() for event handlers
- Clean up effects (return cleanup function)
- Avoid creating functions in render

### Chrome Extension Specific
- Unregister listeners on component unmount
- Clear intervals and timeouts
- Remove event listeners from DOM
- Close unused message ports
- Limit Chrome storage writes

## Network Optimization
- Cache API responses in Chrome storage
- Implement request deduplication
- Use compression for data transfer
- Batch multiple requests when possible
- Set appropriate cache headers

## Monitoring & Metrics

### Key Performance Indicators
- **First Contentful Paint**: Under 1 second
- **Time to Interactive**: Under 2 seconds
- **Bundle size**: Under 100KB (gzipped)
- **Memory usage**: Under 10MB per tab
- **CPU usage**: Under 5% idle, 20% active

### Testing Requirements
- Test on low-end devices (4GB RAM, dual-core CPU)
- Verify performance with 50+ open tabs
- Monitor memory leaks with Chrome DevTools
- Profile with Lighthouse (score 90+)
- Test on slow 3G network conditions

## Build Optimization

### Vite Configuration
```javascript
build: {
  target: 'es2020',
  minify: 'terser',
  rollupOptions: {
    output: {
      manualChunks: {
        vendor: ['react', 'react-dom'],
        motion: ['framer-motion']
      }
    }
  }
}
```

### Code Splitting Strategy
- Split by route/feature
- Separate vendor bundles
- Lazy load heavy libraries
- Use dynamic imports for modals/overlays
- Implement progressive enhancement

## Best Practices
- Avoid premature optimization
- Measure before optimizing
- Use Chrome DevTools Performance profiler
- Implement performance budgets
- Monitor bundle size in CI/CD
- Test on real devices, not just emulators
