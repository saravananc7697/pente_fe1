// Animation Presets for GSAP, AOS, and Motion.dev

// ================================
// GSAP TEXT ANIMATIONS
// ================================
export interface GSAPTextPreset {
  id: string;
  name: string;
  description: string;
  config: {
    type: 'chars' | 'words' | 'lines';
    stagger?: number;
    duration?: number;
    ease?: string;
    from?: Record<string, any>;
  };
}

export const GSAP_TEXT_PRESETS: GSAPTextPreset[] = [
  {
    id: 'split-chars-fade',
    name: 'Split Characters Fade',
    description: 'Characters fade in one by one',
    config: {
      type: 'chars',
      stagger: 0.03,
      duration: 0.5,
      ease: 'power2.out',
      from: { opacity: 0, y: 20 },
    },
  },
  {
    id: 'split-chars-bounce',
    name: 'Split Characters Bounce',
    description: 'Characters bounce in from below',
    config: {
      type: 'chars',
      stagger: 0.02,
      duration: 0.6,
      ease: 'back.out(1.7)',
      from: { opacity: 0, y: 50, scale: 0.5 },
    },
  },
  {
    id: 'split-words-slide',
    name: 'Split Words Slide',
    description: 'Words slide in from the left',
    config: {
      type: 'words',
      stagger: 0.1,
      duration: 0.8,
      ease: 'power3.out',
      from: { opacity: 0, x: -50 },
    },
  },
  {
    id: 'typewriter',
    name: 'Typewriter',
    description: 'Classic typewriter effect',
    config: {
      type: 'chars',
      stagger: 0.05,
      duration: 0.01,
      ease: 'none',
      from: { opacity: 0 },
    },
  },
  {
    id: 'text-reveal-up',
    name: 'Text Reveal Up',
    description: 'Text reveals from behind a mask',
    config: {
      type: 'lines',
      stagger: 0.15,
      duration: 1,
      ease: 'power4.out',
      from: { opacity: 0, y: '100%' },
    },
  },
  {
    id: 'glitch-text',
    name: 'Glitch Text',
    description: 'Digital glitch effect',
    config: {
      type: 'chars',
      stagger: 0.01,
      duration: 0.3,
      ease: 'power1.inOut',
      from: { opacity: 0, x: () => Math.random() * 20 - 10, y: () => Math.random() * 20 - 10 },
    },
  },
];

// ================================
// GSAP SCROLL ANIMATIONS
// ================================
export interface GSAPScrollPreset {
  id: string;
  name: string;
  description: string;
  config: {
    from: Record<string, any>;
    to: Record<string, any>;
    scrollTrigger: {
      start?: string;
      end?: string;
      scrub?: boolean | number;
      toggleActions?: string;
    };
  };
}

export const GSAP_SCROLL_PRESETS: GSAPScrollPreset[] = [
  {
    id: 'scroll-fade-in',
    name: 'Fade In',
    description: 'Fade in when scrolling into view',
    config: {
      from: { opacity: 0, y: 50 },
      to: { opacity: 1, y: 0 },
      scrollTrigger: {
        start: 'top 80%',
        end: 'top 50%',
        toggleActions: 'play none none reverse',
      },
    },
  },
  {
    id: 'scroll-slide-left',
    name: 'Slide from Left',
    description: 'Slide in from the left on scroll',
    config: {
      from: { opacity: 0, x: -100 },
      to: { opacity: 1, x: 0 },
      scrollTrigger: {
        start: 'top 80%',
        end: 'top 50%',
        toggleActions: 'play none none reverse',
      },
    },
  },
  {
    id: 'scroll-slide-right',
    name: 'Slide from Right',
    description: 'Slide in from the right on scroll',
    config: {
      from: { opacity: 0, x: 100 },
      to: { opacity: 1, x: 0 },
      scrollTrigger: {
        start: 'top 80%',
        end: 'top 50%',
        toggleActions: 'play none none reverse',
      },
    },
  },
  {
    id: 'scroll-scale-up',
    name: 'Scale Up',
    description: 'Scale up when entering viewport',
    config: {
      from: { opacity: 0, scale: 0.8 },
      to: { opacity: 1, scale: 1 },
      scrollTrigger: {
        start: 'top 85%',
        end: 'top 50%',
        toggleActions: 'play none none reverse',
      },
    },
  },
  {
    id: 'scroll-parallax',
    name: 'Parallax',
    description: 'Parallax scrolling effect',
    config: {
      from: { y: 0 },
      to: { y: -100 },
      scrollTrigger: {
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      },
    },
  },
  {
    id: 'scroll-rotate-in',
    name: 'Rotate In',
    description: 'Rotate while fading in',
    config: {
      from: { opacity: 0, rotation: -15 },
      to: { opacity: 1, rotation: 0 },
      scrollTrigger: {
        start: 'top 80%',
        end: 'top 50%',
        toggleActions: 'play none none reverse',
      },
    },
  },
  {
    id: 'scroll-blur-in',
    name: 'Blur In',
    description: 'Blur effect while entering',
    config: {
      from: { opacity: 0, filter: 'blur(10px)' },
      to: { opacity: 1, filter: 'blur(0px)' },
      scrollTrigger: {
        start: 'top 80%',
        end: 'top 50%',
        toggleActions: 'play none none reverse',
      },
    },
  },
];

// ================================
// AOS SCROLL ANIMATIONS
// ================================
export interface AOSPreset {
  id: string;
  name: string;
  description: string;
  config: {
    animation: string;
    duration?: number;
    delay?: number;
    offset?: number;
    easing?: string;
    once?: boolean;
    mirror?: boolean;
    anchorPlacement?: string;
  };
}

export const AOS_PRESETS: AOSPreset[] = [
  {
    id: 'aos-fade-up',
    name: 'Fade Up',
    description: 'Fade in while moving up',
    config: { animation: 'fade-up', duration: 800, easing: 'ease-out-cubic' },
  },
  {
    id: 'aos-fade-down',
    name: 'Fade Down',
    description: 'Fade in while moving down',
    config: { animation: 'fade-down', duration: 800, easing: 'ease-out-cubic' },
  },
  {
    id: 'aos-fade-left',
    name: 'Fade Left',
    description: 'Fade in while moving left',
    config: { animation: 'fade-left', duration: 800, easing: 'ease-out-cubic' },
  },
  {
    id: 'aos-fade-right',
    name: 'Fade Right',
    description: 'Fade in while moving right',
    config: { animation: 'fade-right', duration: 800, easing: 'ease-out-cubic' },
  },
  {
    id: 'aos-zoom-in',
    name: 'Zoom In',
    description: 'Scale up while fading in',
    config: { animation: 'zoom-in', duration: 600, easing: 'ease-out' },
  },
  {
    id: 'aos-zoom-in-up',
    name: 'Zoom In Up',
    description: 'Scale up and move up',
    config: { animation: 'zoom-in-up', duration: 700, easing: 'ease-out-back' },
  },
  {
    id: 'aos-zoom-out',
    name: 'Zoom Out',
    description: 'Scale down while fading in',
    config: { animation: 'zoom-out', duration: 600, easing: 'ease-out' },
  },
  {
    id: 'aos-flip-up',
    name: 'Flip Up',
    description: '3D flip from bottom',
    config: { animation: 'flip-up', duration: 800, easing: 'ease-out-cubic' },
  },
  {
    id: 'aos-flip-down',
    name: 'Flip Down',
    description: '3D flip from top',
    config: { animation: 'flip-down', duration: 800, easing: 'ease-out-cubic' },
  },
  {
    id: 'aos-flip-left',
    name: 'Flip Left',
    description: '3D flip from left',
    config: { animation: 'flip-left', duration: 800, easing: 'ease-out-cubic' },
  },
  {
    id: 'aos-flip-right',
    name: 'Flip Right',
    description: '3D flip from right',
    config: { animation: 'flip-right', duration: 800, easing: 'ease-out-cubic' },
  },
  {
    id: 'aos-slide-up',
    name: 'Slide Up',
    description: 'Slide in from below',
    config: { animation: 'slide-up', duration: 600, easing: 'ease-out' },
  },
];

// ================================
// MOTION.DEV ANIMATIONS
// ================================
export interface MotionPreset {
  id: string;
  name: string;
  description: string;
  trigger: 'load' | 'hover' | 'click' | 'inView';
  config: {
    initial?: Record<string, any>;
    animate?: Record<string, any>;
    whileHover?: Record<string, any>;
    whileTap?: Record<string, any>;
    transition?: Record<string, any>;
    variants?: Record<string, any>;
  };
}

export const MOTION_PRESETS: MotionPreset[] = [
  // Load Animations
  {
    id: 'motion-spring-bounce',
    name: 'Spring Bounce',
    description: 'Bouncy spring animation on load',
    trigger: 'load',
    config: {
      initial: { opacity: 0, y: 50, scale: 0.9 },
      animate: { opacity: 1, y: 0, scale: 1 },
      transition: { type: 'spring', stiffness: 300, damping: 20 },
    },
  },
  {
    id: 'motion-spring-gentle',
    name: 'Gentle Spring',
    description: 'Soft spring animation',
    trigger: 'load',
    config: {
      initial: { opacity: 0, y: 30 },
      animate: { opacity: 1, y: 0 },
      transition: { type: 'spring', stiffness: 100, damping: 15 },
    },
  },
  {
    id: 'motion-elastic',
    name: 'Elastic',
    description: 'Elastic bouncing effect',
    trigger: 'load',
    config: {
      initial: { opacity: 0, scale: 0.5 },
      animate: { opacity: 1, scale: 1 },
      transition: { type: 'spring', stiffness: 400, damping: 10 },
    },
  },
  {
    id: 'motion-slide-fade',
    name: 'Slide & Fade',
    description: 'Smooth slide with fade',
    trigger: 'load',
    config: {
      initial: { opacity: 0, x: -50 },
      animate: { opacity: 1, x: 0 },
      transition: { type: 'tween', duration: 0.6, ease: 'easeOut' },
    },
  },
  // Hover Animations
  {
    id: 'motion-hover-scale',
    name: 'Hover Scale',
    description: 'Scale up on hover',
    trigger: 'hover',
    config: {
      whileHover: { scale: 1.05 },
      whileTap: { scale: 0.95 },
      transition: { type: 'spring', stiffness: 400, damping: 17 },
    },
  },
  {
    id: 'motion-hover-lift',
    name: 'Hover Lift',
    description: 'Lift up with shadow on hover',
    trigger: 'hover',
    config: {
      whileHover: { y: -5, boxShadow: '0 10px 30px rgba(0,0,0,0.2)' },
      whileTap: { y: 0 },
      transition: { type: 'spring', stiffness: 300, damping: 20 },
    },
  },
  {
    id: 'motion-hover-rotate',
    name: 'Hover Rotate',
    description: 'Slight rotation on hover',
    trigger: 'hover',
    config: {
      whileHover: { rotate: 5, scale: 1.02 },
      whileTap: { rotate: 0, scale: 0.98 },
      transition: { type: 'spring', stiffness: 300, damping: 15 },
    },
  },
  {
    id: 'motion-hover-glow',
    name: 'Hover Glow',
    description: 'Glowing effect on hover',
    trigger: 'hover',
    config: {
      whileHover: { scale: 1.02, filter: 'brightness(1.1)' },
      transition: { type: 'tween', duration: 0.2 },
    },
  },
  // In-View Animations
  {
    id: 'motion-inview-fade',
    name: 'In-View Fade',
    description: 'Fade in when scrolled into view',
    trigger: 'inView',
    config: {
      initial: { opacity: 0, y: 50 },
      animate: { opacity: 1, y: 0 },
      transition: { type: 'tween', duration: 0.6, ease: 'easeOut' },
    },
  },
  {
    id: 'motion-inview-slide-left',
    name: 'In-View Slide Left',
    description: 'Slide from left when in view',
    trigger: 'inView',
    config: {
      initial: { opacity: 0, x: -100 },
      animate: { opacity: 1, x: 0 },
      transition: { type: 'spring', stiffness: 100, damping: 20 },
    },
  },
  {
    id: 'motion-inview-slide-right',
    name: 'In-View Slide Right',
    description: 'Slide from right when in view',
    trigger: 'inView',
    config: {
      initial: { opacity: 0, x: 100 },
      animate: { opacity: 1, x: 0 },
      transition: { type: 'spring', stiffness: 100, damping: 20 },
    },
  },
  {
    id: 'motion-inview-scale',
    name: 'In-View Scale',
    description: 'Scale up when in view',
    trigger: 'inView',
    config: {
      initial: { opacity: 0, scale: 0.8 },
      animate: { opacity: 1, scale: 1 },
      transition: { type: 'spring', stiffness: 200, damping: 20 },
    },
  },
  // Click Animations
  {
    id: 'motion-click-pulse',
    name: 'Click Pulse',
    description: 'Pulse effect on click',
    trigger: 'click',
    config: {
      whileTap: { scale: 0.9 },
      transition: { type: 'spring', stiffness: 500, damping: 15 },
    },
  },
  {
    id: 'motion-click-shake',
    name: 'Click Shake',
    description: 'Shake effect on click',
    trigger: 'click',
    config: {
      whileTap: { x: [0, -10, 10, -10, 10, 0] },
      transition: { duration: 0.4 },
    },
  },
];

// ================================
// HELPER FUNCTIONS
// ================================

export function getGSAPTextPreset(id: string): GSAPTextPreset | undefined {
  return GSAP_TEXT_PRESETS.find(p => p.id === id);
}

export function getGSAPScrollPreset(id: string): GSAPScrollPreset | undefined {
  return GSAP_SCROLL_PRESETS.find(p => p.id === id);
}

export function getAOSPreset(id: string): AOSPreset | undefined {
  return AOS_PRESETS.find(p => p.id === id);
}

export function getMotionPreset(id: string): MotionPreset | undefined {
  return MOTION_PRESETS.find(p => p.id === id);
}

export type AnimationLibrary = 'gsap' | 'aos' | 'motion';
export type AnimationType = 'text' | 'scroll' | 'hover' | 'load' | 'click' | 'inView';
export type Breakpoint = 'desktop' | 'tablet' | 'mobile';

export interface LibraryAnimation {
  library: AnimationLibrary;
  type: AnimationType;
  presetId: string;
  options?: Record<string, any>;
  /** Breakpoints where this animation should apply (defaults to all if not specified) */
  breakpoints?: Breakpoint[];
}
