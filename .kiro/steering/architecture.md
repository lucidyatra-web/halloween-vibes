---
inclusion: always
---

# Architecture & Code Standards

## Technology Stack
- **Language**: TypeScript (strict mode enabled)
- **Framework**: React 18+ with functional components and hooks
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Code Quality**: ESLint + Prettier

## Component Architecture

### Modularity Rules
- Split UI into small, focused, single-responsibility components
- Maximum 150 lines per component file
- Extract reusable logic into custom hooks
- Use composition over inheritance
- Keep components presentational when possible

### File Organization
```
src/
├── popup/            # Extension popup UI (React components)
│   ├── App.tsx      # Main popup component
│   ├── main.tsx     # Popup entry point
│   └── components/  # Reusable popup components
├── content/          # Content scripts (run on web pages)
│   └── content.ts   # Main content script
├── background/       # Service worker (background tasks)
│   └── service-worker.ts
├── shared/           # Shared utilities and helpers
│   ├── messaging.ts # Message passing helpers
│   └── storage.ts   # Chrome storage helpers
├── types/            # TypeScript type definitions
│   └── index.ts     # Shared types
└── styles/           # Global styles
    └── globals.css  # Tailwind CSS imports
```

### Component Patterns
- Use named exports for components
- Props should be typed with TypeScript interfaces
- Destructure props in function signature
- Use React.memo() for expensive renders
- Implement error boundaries for robustness

### State Management
- Use React hooks (useState, useReducer, useContext)
- Keep state as local as possible
- Lift state only when necessary
- Use Chrome storage API for persistence

## Code Quality Standards
- All code must pass ESLint with no warnings
- Format all code with Prettier before commit
- Use meaningful variable and function names
- Add JSDoc comments for complex functions
- Write self-documenting code
