import { useState, useEffect } from 'react'
import { ThemeProvider, useHalloweenTheme } from '../shared/theme/ThemeProvider'
import { HalloweenToggle } from './components/HalloweenToggle'
import { soundPlayer, CRITICAL_SOUNDS } from '../shared/sound/SoundPlayer'

function AppContent() {
  const { isEnabled: isThemeEnabled } = useHalloweenTheme()
  const [soundEnabled, setSoundEnabled] = useState(false)

  // Initialize sound state from storage and preload critical sounds
  useEffect(() => {
    const initSound = async () => {
      try {
        if (typeof chrome !== 'undefined' && chrome.storage) {
          const result = await chrome.storage.sync.get('halloween:sound:enabled')
          const enabled = result['halloween:sound:enabled'] ?? false
          setSoundEnabled(enabled)
          soundPlayer.setEnabled(enabled)
          
          // Preload critical sounds for instant playback (lazy load ambient sounds)
          await soundPlayer.preload(CRITICAL_SOUNDS)
        }
      } catch (error) {
        console.error('Failed to load sound preference:', error)
      }
    }
    initSound()
  }, [])

  // Toggle sound on/off
  const handleSoundToggle = async () => {
    const newState = !soundEnabled
    setSoundEnabled(newState)
    soundPlayer.setEnabled(newState)
    
    // Save to storage
    if (typeof chrome !== 'undefined' && chrome.storage) {
      try {
        await chrome.storage.sync.set({ 'halloween:sound:enabled': newState })
      } catch (error) {
        console.error('Failed to save sound preference:', error)
      }
    }
  }

  return (
    <div className={`w-[400px] h-[550px] relative overflow-hidden transition-colors duration-300 ${
      isThemeEnabled 
        ? 'bg-midnight' 
        : 'bg-gradient-to-br from-luxury-light via-white to-primary-50'
    }`}>
      {/* Screen reader announcements for theme status */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {isThemeEnabled ? 'Halloween theme enabled' : 'Halloween theme disabled'}
      </div>

      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-luxury opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-accent opacity-10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
      
      <div className="relative z-10 p-6 space-y-6">
        {/* Header with Logo */}
        <div className="text-center">
          <div className="relative inline-block">
            <div className={`inline-flex items-center justify-center w-20 h-20 rounded-2xl shadow-luxury mb-4 transition-all duration-300 ${
              isThemeEnabled 
                ? 'bg-gradient-to-br from-pumpkin to-ember' 
                : 'bg-gradient-luxury'
            }`}>
              <span className="text-5xl">{isThemeEnabled ? '🎃' : '👻'}</span>
            </div>
            {/* BETA Badge */}
            <div className={`absolute -top-1 -right-1 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider shadow-lg transition-all duration-300 ${
              isThemeEnabled
                ? 'bg-poison text-midnight border border-poison/50'
                : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
            }`}>
              BETA
            </div>
          </div>
          <h1 className={`text-3xl font-bold mb-2 transition-colors duration-300 ${
            isThemeEnabled 
              ? 'text-ghostly font-heading' 
              : 'bg-gradient-luxury bg-clip-text text-transparent'
          }`}>
            Halloween Vibes
          </h1>
          <p className={`text-sm font-medium transition-colors duration-300 ${
            isThemeEnabled ? 'text-ghostly/70' : 'text-gray-500'
          }`}>
            {isThemeEnabled ? 'Spooky Mode Activated 🦇' : 'Transform any website into Halloween'}
          </p>
        </div>

        {/* Halloween Toggle */}
        <div className="flex flex-col items-center gap-4">
          <HalloweenToggle />
          
          {/* Sound Toggle */}
          <button
            onClick={handleSoundToggle}
            className={`
              px-6 py-3 rounded-xl font-medium text-sm
              transition-all duration-300
              focus:outline-none focus:ring-2 focus:ring-poison focus:ring-offset-2
              hover:scale-105 active:scale-95
              flex items-center gap-2
              ${isThemeEnabled 
                ? 'bg-foggy text-ghostly hover:bg-foggy/80 focus:ring-offset-midnight' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-offset-white'
              }
            `}
            aria-label={`Sound ${soundEnabled ? 'enabled' : 'disabled'}. Click to ${soundEnabled ? 'mute' : 'unmute'}`}
            aria-pressed={soundEnabled}
            title={`${soundEnabled ? 'Mute' : 'Unmute'} sounds`}
          >
            <span className="text-xl" aria-hidden="true">{soundEnabled ? '🔊' : '🔇'}</span>
            <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
          </button>
        </div>

        {/* Info Card */}
        <div className={`rounded-2xl p-5 shadow-luxury border transition-all duration-300 ${
          isThemeEnabled 
            ? 'bg-foggy/50 backdrop-blur-sm border-foggy' 
            : 'bg-white/80 backdrop-blur-sm border-gray-100'
        }`}>
          <h2 className={`text-sm font-bold mb-3 transition-colors duration-300 ${
            isThemeEnabled ? 'text-ghostly' : 'text-gray-700'
          }`}>
            {isThemeEnabled ? '🎃 Theme Active' : '✨ Ready to Spookify'}
          </h2>
          <p className={`text-xs leading-relaxed transition-colors duration-300 ${
            isThemeEnabled ? 'text-ghostly/80' : 'text-gray-600'
          }`}>
            {isThemeEnabled 
              ? 'Your current page is now in Halloween mode! Toggle off to return to normal.'
              : 'Click "Enable Halloween" above to transform the current page with spooky colors and effects.'}
          </p>
        </div>

        {/* Footer */}
        <div className="text-center pb-2">
          <p className={`text-xs font-medium transition-colors duration-300 ${
            isThemeEnabled ? 'text-ghostly/50' : 'text-gray-400'
          }`}>
            Made with ❤️ for Kiroween
          </p>
        </div>
      </div>
    </div>
  )
}

// Main App component wrapped with ThemeProvider
export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  )
}
