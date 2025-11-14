---
inclusion: always
---

# Halloween Design System

## Color Palette

### Primary Colors
- **Pumpkin Orange**: `#FF6A00` - Primary actions, highlights
- **Ember**: `#FF3B00` - Hover states, emphasis
- **Midnight Purple**: `#1B0B2E` - Primary background
- **Foggy Violet**: `#2A1636` - Secondary background, cards
- **Haunted Gray**: `#121212` - Deep backgrounds, overlays

### Accent Colors
- **Ghostly Glow**: `#FDE9FF` - Text on dark backgrounds, highlights
- **Poison Green**: `#7AF59A` - Success states, special effects

### Tailwind Configuration
```javascript
colors: {
  pumpkin: '#FF6A00',
  ember: '#FF3B00',
  midnight: '#1B0B2E',
  foggy: '#2A1636',
  haunted: '#121212',
  ghostly: '#FDE9FF',
  poison: '#7AF59A'
}
```

## Typography

### Font Families
- **Display/Headers**: Playfair Display (serif)
- **Body/UI**: Inter (sans-serif)

### Type Scale
- **Heading 1**: 2.5rem (40px), Playfair Display, bold
- **Heading 2**: 2rem (32px), Playfair Display, semibold
- **Heading 3**: 1.5rem (24px), Playfair Display, semibold
- **Body Large**: 1.125rem (18px), Inter, regular
- **Body**: 1rem (16px), Inter, regular
- **Body Small**: 0.875rem (14px), Inter, regular
- **Caption**: 0.75rem (12px), Inter, medium

### Line Heights
- Headers: 1.2
- Body text: 1.6
- UI elements: 1.4

## Spacing System
Use Tailwind's default spacing scale (4px base unit):
- xs: 0.5rem (8px)
- sm: 0.75rem (12px)
- md: 1rem (16px)
- lg: 1.5rem (24px)
- xl: 2rem (32px)
- 2xl: 3rem (48px)

## Component Styling Rules
- Use Tailwind utility classes for styling
- Extract repeated patterns into component classes
- Maintain consistent spacing and sizing
- Use CSS variables for theme values
- Support dark mode by default (Halloween theme is dark)
