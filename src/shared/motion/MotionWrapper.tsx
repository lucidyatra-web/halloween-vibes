/**
 * Motion Wrapper Component
 * 
 * Centralized animation component with Framer Motion integration
 * Respects user motion preferences and provides fallback for reduced motion
 */

import React, { useEffect, useState, Suspense, lazy } from 'react';
import type { Transition, Variants } from 'framer-motion';

// Lazy load Framer Motion to reduce initial bundle size
const motion = {
  div: lazy(() => import('framer-motion').then(mod => ({ default: mod.motion.div }))),
};

/**
 * Animation preset types
 */
export type AnimationPreset = 'fade' | 'slide' | 'scale' | 'glow';

/**
 * Motion Wrapper Props Interface
 */
export interface MotionWrapperProps {
  children: React.ReactNode;
  animation?: AnimationPreset;
  duration?: number;
  delay?: number;
  disabled?: boolean;
  className?: string;
}

/**
 * Standard easing function for all animations
 * cubic-bezier(0.22, 0.9, 0.35, 1) - smooth, elegant easing
 */
const STANDARD_EASING = [0.22, 0.9, 0.35, 1] as const;

/**
 * Animation preset configurations
 * Each preset defines initial, animate, and exit states
 */
const ANIMATION_PRESETS: Record<AnimationPreset, Variants> = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  slide: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  },
  scale: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  },
  glow: {
    initial: { opacity: 0, boxShadow: '0 0 0 rgba(122, 245, 154, 0)' },
    animate: {
      opacity: 1,
      boxShadow: [
        '0 0 0 rgba(122, 245, 154, 0)',
        '0 0 20px rgba(122, 245, 154, 0.4)',
        '0 0 0 rgba(122, 245, 154, 0)',
      ],
    },
    exit: { opacity: 0, boxShadow: '0 0 0 rgba(122, 245, 154, 0)' },
  },
};

/**
 * Reduced motion fallback configuration
 * Instant transitions (10ms) while preserving opacity changes
 */
const REDUCED_MOTION_VARIANTS: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

/**
 * Motion Wrapper Component
 * 
 * Wraps children with Framer Motion animations while respecting
 * user motion preferences and providing accessible fallbacks
 * 
 * @example
 * ```tsx
 * <MotionWrapper animation="fade" duration={300}>
 *   <div>Animated content</div>
 * </MotionWrapper>
 * ```
 */
export const MotionWrapper: React.FC<MotionWrapperProps> = ({
  children,
  animation = 'fade',
  duration = 300,
  delay = 0,
  disabled = false,
  className,
}) => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  /**
   * Detect prefers-reduced-motion media query on mount
   * Updates state when preference changes
   */
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    // Set initial value
    setPrefersReducedMotion(mediaQuery.matches);

    // Listen for changes
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    // Modern browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    // Legacy browsers
    else if (mediaQuery.addListener) {
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }
  }, []);

  /**
   * If animations are disabled, render children without motion
   */
  if (disabled) {
    return <>{children}</>;
  }

  /**
   * Select animation variants based on reduced motion preference
   */
  const variants = prefersReducedMotion
    ? REDUCED_MOTION_VARIANTS
    : ANIMATION_PRESETS[animation];

  /**
   * Configure transition timing
   * Reduced motion: 10ms (instant)
   * Normal: specified duration with standard easing
   */
  const transition: Transition = prefersReducedMotion
    ? { duration: 0.01 } // 10ms - instant but preserves opacity
    : {
        duration: duration / 1000, // Convert ms to seconds
        delay: delay / 1000,
        ease: STANDARD_EASING,
        // Special handling for glow animation
        ...(animation === 'glow' && {
          boxShadow: {
            duration: 0.4,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        }),
      };

  const MotionDiv = motion.div;

  return (
    <Suspense fallback={<div className={className}>{children}</div>}>
      <MotionDiv
        className={className}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={variants}
        transition={transition}
      >
        {children}
      </MotionDiv>
    </Suspense>
  );
};
