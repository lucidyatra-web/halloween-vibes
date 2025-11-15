/**
 * Halloween Toggle Component
 * 
 * Primary user control for enabling/disabling the Halloween theme
 * Features smooth animations, sound effects, and full accessibility support
 */

import React, { useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useHalloweenTheme } from '../../../shared/theme/ThemeProvider';
import { soundPlayer } from '../../../shared/sound/SoundPlayer';

/**
 * Halloween Toggle Props
 */
export interface HalloweenToggleProps {
  className?: string;
  onToggle?: (enabled: boolean) => void;
}

/**
 * Halloween Toggle Component
 * 
 * Accessible toggle switch with animations and sound effects
 * Supports keyboard navigation and screen readers
 * 
 * @example
 * ```tsx
 * <HalloweenToggle onToggle={(enabled) => console.log('Theme:', enabled)} />
 * ```
 */
export const HalloweenToggle: React.FC<HalloweenToggleProps> = ({
  className = '',
  onToggle,
}) => {
  const { isEnabled, toggleTheme, prefersReducedMotion } = useHalloweenTheme();

  /**
   * Handle toggle click
   * Plays sound effect and calls toggleTheme
   */
  const handleToggle = useCallback(async () => {
    try {
      // Play appropriate sound based on current state
      const soundName = isEnabled ? 'toggleOff' : 'toggleOn';
      await soundPlayer.play(soundName);
      
      // Toggle theme
      await toggleTheme();
      
      // Call optional callback
      if (onToggle) {
        onToggle(!isEnabled);
      }
    } catch (error) {
      console.error('[HalloweenToggle] Failed to toggle theme:', error);
    }
  }, [isEnabled, toggleTheme, onToggle]);

  /**
   * Handle keyboard events
   * Support Enter and Space keys for activation
   */
  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleToggle();
    }
  }, [handleToggle]);

  /**
   * Preload critical sounds on mount
   */
  useEffect(() => {
    soundPlayer.preload(['toggleOn', 'toggleOff', 'hover']);
  }, []);

  /**
   * Animation variants for the toggle button
   */
  const buttonVariants = {
    initial: { scale: 1 },
    hover: prefersReducedMotion ? {} : { scale: 1.05 },
    tap: prefersReducedMotion ? {} : { scale: 0.98 },
  };

  /**
   * Animation for the toggle icon (360° rotation on toggle)
   */
  const iconVariants = {
    off: { rotate: 0 },
    on: prefersReducedMotion ? { rotate: 0 } : { rotate: 360 },
  };

  /**
   * Transition configuration
   * 200ms for tactile feedback (Requirement 1.1.5)
   */
  const transition = prefersReducedMotion
    ? { duration: 0.01 }
    : { duration: 0.2, ease: [0.22, 0.9, 0.35, 1] as const };

  return (
    <motion.button
      type="button"
      role="switch"
      aria-checked={isEnabled}
      aria-label={`Halloween theme ${isEnabled ? 'enabled' : 'disabled'}`}
      onClick={handleToggle}
      onKeyDown={handleKeyDown}
      className={`
        relative
        px-6 py-3
        rounded-lg
        font-medium
        text-sm
        transition-all
        duration-300
        ease-halloween
        focus:outline-none
        focus:ring-2
        focus:ring-poison
        focus:ring-offset-2
        focus:ring-offset-midnight
        ${isEnabled
          ? 'bg-halloween-pumpkin text-white shadow-halloween-pumpkin'
          : 'bg-midnight text-ghostly border-2 border-foggy hover:border-poison'
        }
        ${className}
      `}
      variants={buttonVariants}
      initial="initial"
      whileHover="hover"
      whileTap="tap"
      transition={transition}
    >
      <div className="flex items-center gap-3">
        {/* Toggle Icon */}
        <motion.div
          variants={iconVariants}
          animate={isEnabled ? 'on' : 'off'}
          transition={transition}
          className="text-xl"
        >
          {isEnabled ? '🎃' : '👻'}
        </motion.div>

        {/* Toggle Text */}
        <span className="font-body">
          {isEnabled ? 'Halloween Mode' : 'Enable Halloween'}
        </span>
      </div>
    </motion.button>
  );
};

