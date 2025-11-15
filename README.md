# 🎃 Halloween Vibes - Kiroween Edition

> Transform any website into a spooky Halloween experience! 👻

[![License: MIT](https://img.shields.io/badge/License-MIT-orange.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0--beta-purple.svg)](package.json)
[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-green.svg)](manifest.json)

## ✨ Features

### 🎨 Visual Effects
- **Halloween Theme Overlay** - Spooky decorations without breaking website layouts
- **Floating Decorations** - Pumpkins, ghosts, bats, spiders, and autumn leaves
- **Spider Webs** - Creepy webs in all four corners
- **Flying Witch** - Witch on broomstick flying across the screen
- **Custom Cursors** - Pumpkin cursor with ghost hover effect

### 🔊 Sound System
- **Ambient Sounds** - Dark atmospheric background music
- **Jump Scare Sounds** - Screams, whispers, and mirror cracks
- **User-Controlled** - Toggle sounds on/off (OFF by default)
- **Tab-Aware** - Automatically pauses when switching tabs

### 👻 Jump Scares (Every 20 seconds)
1. **Flying Skull** - Screaming skull flies across the top of screen
2. **Peeking Zombie** - Zombie peeks from the side with head shake
3. **Bloody Mary** - Glass crack effect with blood writing messages

### 🎯 Smart Features
- **Overlay Mode** - Preserves original website colors and layout
- **Per-Tab Audio** - Each tab has independent sound control
- **Autoplay Compliance** - Respects browser autoplay policies
- **Accessibility** - WCAG AA compliant contrast ratios
- **Performance Optimized** - <10MB memory, <50ms injection time

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Google Chrome browser

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/lucidyatra-web/halloween-vibes.git
cd halloween-vibes
```

2. **Install dependencies**
```bash
npm install
```

3. **Build the extension**
```bash
npm run build
```

4. **Load in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked"
   - Select the `dist` folder

## 🛠️ Development

### Available Scripts

```bash
# Development build with watch mode
npm run dev

# Production build
npm run build

# Run tests
npm test

# Lint code
npm run lint

# Format code
npm run format
```

### Project Structure

```
halloween-vibes/
├── src/
│   ├── popup/              # Extension popup UI
│   │   ├── App.tsx        # Main popup component
│   │   └── components/    # Popup components
│   ├── content/           # Content scripts
│   │   ├── content.ts     # Main content script
│   │   └── themeInjector.ts # Theme injection logic
│   ├── background/        # Service worker
│   ├── shared/            # Shared utilities
│   │   ├── storage/       # Chrome storage manager
│   │   ├── sound/         # Sound player
│   │   └── theme/         # Theme provider
│   └── styles/            # Global styles
├── public/
│   └── sounds/            # Halloween sound effects
├── icons/                 # Extension icons
└── manifest.json          # Extension manifest

```

## 🎨 Tech Stack

- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Storage**: Chrome Storage API
- **Audio**: Web Audio API

## 🎃 How It Works

1. **Content Script Injection**: When you enable Halloween mode, a content script is injected into the active tab
2. **Theme Overlay**: CSS variables and decorations are added without modifying the original page
3. **Sound Management**: Each tab gets a unique audio element that respects visibility state
4. **Jump Scares**: Random effects trigger every 20 seconds with synchronized sound
5. **Tab Switching**: Sound automatically pauses/resumes based on tab visibility

## 🔧 Configuration

### Sound Settings
- Toggle sound on/off from the popup
- Default: OFF (user must opt-in)
- Volume: 15% for ambient, 50-80% for effects

### Jump Scare Timing
- Interval: 20 seconds
- Cycles through 3 different effects
- Can be modified in `src/content/themeInjector.ts`

## 📝 Browser Compatibility

- ✅ Chrome 88+
- ✅ Edge 88+
- ✅ Brave
- ✅ Opera

## 🐛 Known Issues

- Autoplay policy may block sounds on first page load (click anywhere to start)
- Some websites with strict CSP may block decorations

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎉 Credits

- **Sound Effects**: Royalty-free Halloween sounds
- **Emojis**: Unicode emoji characters
- **Fonts**: Google Fonts (Inter, Playfair Display)

## 💖 Made with Love

Created for **Kiroween** - Making the web spookier, one page at a time! 🎃👻

---

**Note**: This is a BETA version. Report issues on GitHub!
