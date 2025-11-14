---
inclusion: always
---

# Accessibility Standards

## Color Contrast Requirements
- **Minimum contrast ratio**: 4.5:1 for normal text
- **Large text**: 3:1 for text 18px+ or 14px+ bold
- **UI components**: 3:1 for interactive elements

### Approved Color Combinations
- Ghostly Glow (#FDE9FF) on Midnight Purple (#1B0B2E) ✓ 12.8:1
- Ghostly Glow (#FDE9FF) on Foggy Violet (#2A1636) ✓ 11.2:1
- Poison Green (#7AF59A) on Midnight Purple (#1B0B2E) ✓ 10.5:1
- Pumpkin Orange (#FF6A00) on Midnight Purple (#1B0B2E) ✓ 5.2:1
- Pumpkin Orange (#FF6A00) on Haunted Gray (#121212) ✓ 4.8:1

## Keyboard Navigation
- All interactive elements must be keyboard accessible
- Visible focus indicators required (outline or ring)
- Logical tab order (left-to-right, top-to-bottom)
- Support Escape key to close modals/overlays
- Support Enter/Space for button activation

## ARIA Labels & Semantic HTML
- Use semantic HTML elements (button, nav, main, etc.)
- Add `aria-label` for icon-only buttons
- Use `aria-describedby` for additional context
- Implement `role` attributes when semantic HTML isn't sufficient
- Add `aria-live` regions for dynamic content updates

## Screen Reader Support
- Provide text alternatives for all images
- Use `alt` text that describes function, not appearance
- Hide decorative elements with `aria-hidden="true"`
- Announce state changes (loading, success, error)
- Use proper heading hierarchy (h1 → h2 → h3)

## Focus Management
- Trap focus within modals
- Return focus to trigger element on close
- Skip navigation links for long content
- Visible focus indicators with 2px outline
- Focus color: Poison Green (#7AF59A)

## Motion & Animation
- Respect `prefers-reduced-motion` media query
- Provide option to disable animations
- Keep animations under 500ms for UI feedback
- Avoid flashing content (no more than 3 flashes per second)
- Use `transition-opacity` instead of `display: none` for screen readers

## Testing Requirements
- Test with keyboard only (no mouse)
- Verify with screen reader (NVDA, JAWS, or VoiceOver)
- Check color contrast with automated tools
- Validate HTML semantics
- Test with browser zoom at 200%
