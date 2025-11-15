/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Halloween Theme Colors
        pumpkin: '#FF6A00',
        ember: '#FF3B00',
        midnight: '#1B0B2E',
        foggy: '#2A1636',
        haunted: '#121212',
        ghostly: '#FDE9FF',
        poison: '#7AF59A',
        
        // Original colors (preserved for backward compatibility)
        primary: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        accent: {
          50: '#fdf4ff',
          100: '#fae8ff',
          200: '#f5d0fe',
          300: '#f0abfc',
          400: '#e879f9',
          500: '#d946ef',
          600: '#c026d3',
          700: '#a21caf',
          800: '#86198f',
          900: '#701a75',
        },
        luxury: {
          dark: '#1a1a2e',
          darker: '#16213e',
          light: '#f8f9fa',
          gold: '#ffd700',
          silver: '#c0c0c0',
        }
      },
      fontFamily: {
        // Halloween Theme Fonts
        heading: ['"Playfair Display"', 'serif'],
        body: ['Inter', 'sans-serif'],
        
        // Original font (preserved)
        sans: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        // Halloween Theme Shadows
        'halloween-glow': '0 0 20px rgba(122, 245, 154, 0.3)',
        'halloween-glow-lg': '0 0 40px rgba(122, 245, 154, 0.4)',
        'halloween-pumpkin': '0 0 30px rgba(255, 106, 0, 0.5)',
        'halloween-dark': '0 10px 40px rgba(27, 11, 46, 0.8)',
        
        // Original shadows (preserved)
        'luxury': '0 10px 40px rgba(0, 0, 0, 0.1)',
        'luxury-lg': '0 20px 60px rgba(0, 0, 0, 0.15)',
        'inner-luxury': 'inset 0 2px 4px rgba(0, 0, 0, 0.06)',
      },
      backgroundImage: {
        // Halloween Theme Gradients
        'halloween-pumpkin': 'linear-gradient(135deg, #FF6A00 0%, #FF3B00 100%)',
        'halloween-midnight': 'linear-gradient(135deg, #1B0B2E 0%, #2A1636 100%)',
        'halloween-poison': 'linear-gradient(135deg, #7AF59A 0%, #5FD47F 100%)',
        'halloween-glow': 'linear-gradient(135deg, #FDE9FF 0%, #E5C9FF 100%)',
        
        // Original gradients (preserved)
        'gradient-luxury': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'gradient-accent': 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'gradient-premium': 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      },
      animation: {
        // Halloween Theme Animations
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'flicker': 'flicker 1.5s ease-in-out infinite',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { 
            boxShadow: '0 0 20px rgba(122, 245, 154, 0.3)',
            opacity: '1'
          },
          '50%': { 
            boxShadow: '0 0 40px rgba(122, 245, 154, 0.6)',
            opacity: '0.8'
          },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'flicker': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
          '75%': { opacity: '0.9' },
        },
      },
      transitionTimingFunction: {
        // Halloween Theme Easing
        'halloween': 'cubic-bezier(0.22, 0.9, 0.35, 1)',
        'halloween-enter': 'cubic-bezier(0, 0, 0.2, 1)',
        'halloween-exit': 'cubic-bezier(0.4, 0, 1, 1)',
      },
      transitionDuration: {
        // Halloween Theme Durations
        'instant': '10ms',
        'fast': '150ms',
        'normal': '300ms',
        'slow': '500ms',
      },
    },
  },
  plugins: [],
}
