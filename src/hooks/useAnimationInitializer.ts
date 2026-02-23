import { useEffect, useCallback, useRef } from 'react';
import { Node } from '@/types/builder';
import { EnabledPlugins, PluginSettings } from '@/context/AnimationContext';
import {
  getGSAPTextPreset,
  getGSAPScrollPreset,
  getMotionPreset,
} from '@/utils/animationPresets';

// Extend window for animation libraries
declare global {
  interface Window {
    gsap: any;
    ScrollTrigger: any;
    AOS: any;
    Motion: any;
    motion: any;
  }
}

interface UseAnimationInitializerOptions {
  rootNode: Node | null;
  enabledPlugins: EnabledPlugins;
  pluginSettings: PluginSettings;
  containerRef?: React.RefObject<HTMLElement>;
  // Library load status - passed from useAnimationLibraries
  isGSAPLoaded?: boolean;
  isAOSLoaded?: boolean;
  isMotionLoaded?: boolean;
}

/**
 * Hook that initializes and runs animations when libraries are loaded
 * Finds elements with animation data attributes and applies the appropriate animations
 */
export function useAnimationInitializer({
  rootNode,
  enabledPlugins,
  pluginSettings,
  containerRef,
  isGSAPLoaded = false,
  isAOSLoaded = false,
  isMotionLoaded = false,
}: UseAnimationInitializerOptions) {
  const animationsInitialized = useRef<Set<string>>(new Set());
  const gsapAnimationsRef = useRef<any[]>([]);
  const motionCleanupRef = useRef<(() => void)[]>([]);

  // Get the container element (defaults to document)
  const getContainer = useCallback(() => {
    return containerRef?.current || document;
  }, [containerRef]);

  // Initialize GSAP text animations
  const initGSAPTextAnimations = useCallback(() => {
    if (!isGSAPLoaded || !window.gsap || !enabledPlugins.gsap) {
      console.log('GSAP text init skipped:', { isGSAPLoaded, hasGsap: !!window.gsap, enabled: enabledPlugins.gsap });
      return;
    }

    const container = getContainer();
    const elements = container.querySelectorAll('[data-gsap-text]');
    console.log('Found GSAP text elements:', elements.length);

    elements.forEach((element) => {
      const elementId = element.getAttribute('data-node-id') || element.id;
      if (animationsInitialized.current.has(`gsap-text-${elementId}`)) return;

      try {
        const animationData = JSON.parse(element.getAttribute('data-gsap-text') || '[]');
        
        animationData.forEach((anim: any) => {
          const preset = getGSAPTextPreset(anim.preset);
          if (!preset) return;

          const config = { ...preset.config, ...anim.options };
          const text = element.textContent || '';
          
          // Split text based on type
          let targets: Element[] = [];
          if (config.type === 'chars') {
            // Create character spans
            const chars = text.split('');
            element.innerHTML = chars.map((char) => 
              `<span class="gsap-char" style="display: inline-block;">${char === ' ' ? '&nbsp;' : char}</span>`
            ).join('');
            targets = Array.from(element.querySelectorAll('.gsap-char'));
          } else if (config.type === 'words') {
            // Create word spans
            const words = text.split(/\s+/);
            element.innerHTML = words.map((word) => 
              `<span class="gsap-word" style="display: inline-block; margin-right: 0.25em;">${word}</span>`
            ).join('');
            targets = Array.from(element.querySelectorAll('.gsap-word'));
          } else if (config.type === 'lines') {
            // For lines, wrap the entire element
            targets = [element as Element];
          }

          if (targets.length > 0) {
            const tl = window.gsap.timeline();
            tl.from(targets, {
              ...config.from,
              duration: config.duration || 0.5,
              stagger: config.stagger || 0.03,
              ease: config.ease || 'power2.out',
            });
            gsapAnimationsRef.current.push(tl);
          }
        });

        animationsInitialized.current.add(`gsap-text-${elementId}`);
      } catch (e) {
        console.error('Error initializing GSAP text animation:', e);
      }
    });
  }, [enabledPlugins.gsap, isGSAPLoaded, getContainer]);

  // Initialize GSAP scroll animations
  const initGSAPScrollAnimations = useCallback(() => {
    if (!isGSAPLoaded || !window.gsap || !window.ScrollTrigger || !enabledPlugins.gsap) {
      console.log('GSAP scroll init skipped:', { isGSAPLoaded, hasGsap: !!window.gsap, hasST: !!window.ScrollTrigger, enabled: enabledPlugins.gsap });
      return;
    }
    if (!pluginSettings.gsap?.enableScrollTrigger) return;

    const container = getContainer();
    const elements = container.querySelectorAll('[data-gsap-scroll]');
    console.log('Found GSAP scroll elements:', elements.length);

    elements.forEach((element) => {
      const elementId = element.getAttribute('data-node-id') || element.id;
      if (animationsInitialized.current.has(`gsap-scroll-${elementId}`)) return;

      try {
        const animationData = JSON.parse(element.getAttribute('data-gsap-scroll') || '[]');
        
        animationData.forEach((anim: any) => {
          const preset = getGSAPScrollPreset(anim.preset);
          if (!preset) return;

          const config = { ...preset.config, ...anim.options };

          // Set initial state
          window.gsap.set(element, config.from);

          // Create scroll-triggered animation
          const animation = window.gsap.to(element, {
            ...config.to,
            scrollTrigger: {
              trigger: element,
              ...config.scrollTrigger,
            },
          });

          gsapAnimationsRef.current.push(animation);
        });

        animationsInitialized.current.add(`gsap-scroll-${elementId}`);
      } catch (e) {
        console.error('Error initializing GSAP scroll animation:', e);
      }
    });
  }, [enabledPlugins.gsap, isGSAPLoaded, pluginSettings.gsap, getContainer]);

  // Initialize AOS animations with two-phase approach to prevent elements from disappearing
  const initAOSAnimations = useCallback(() => {
    if (!isAOSLoaded || !window.AOS || !enabledPlugins.aos) {
      console.log('AOS init skipped:', { isAOSLoaded, hasAOS: !!window.AOS, enabled: enabledPlugins.aos });
      return;
    }

    const container = getContainer();
    const elements = container.querySelectorAll('[data-aos]');
    const editorCanvas = document.querySelector('.editor-canvas');
    console.log('Found AOS elements:', elements.length);

    if (elements.length === 0) {
      console.log('No AOS elements found, skipping initialization');
      return;
    }

    // PHASE 1: Force all elements visible before AOS can hide them
    // Remove the aos-ready class so CSS overrides keep elements visible
    editorCanvas?.classList.remove('aos-ready');
    
    elements.forEach((el) => {
      // Remove any existing AOS state
      el.classList.remove('aos-animate', 'aos-init');
      const htmlEl = el as HTMLElement;
      // Force visibility with inline styles (highest specificity)
      htmlEl.style.setProperty('opacity', '1', 'important');
      htmlEl.style.setProperty('transform', 'none', 'important');
      htmlEl.style.setProperty('visibility', 'visible', 'important');
    });

    // PHASE 2: After DOM paint, initialize AOS
    requestAnimationFrame(() => {
      // Remove forced visibility so AOS can control the elements
      elements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        htmlEl.style.removeProperty('opacity');
        htmlEl.style.removeProperty('transform');
        htmlEl.style.removeProperty('visibility');
      });

      // Mark canvas as ready - this allows AOS CSS to apply initial hidden states
      editorCanvas?.classList.add('aos-ready');

      try {
        // Initialize AOS with settings optimized for SPA usage
        window.AOS.init({
          once: false,
          mirror: false,
          offset: 50,
          duration: 800,
          easing: 'ease-out-cubic',
          disable: false,
          startEvent: 'load', // 'load' works better in SPAs than 'DOMContentLoaded'
          anchorPlacement: 'top-bottom',
          useClassNames: true,
          initClassName: 'aos-init',
          animatedClassName: 'aos-animate',
        });

        // Force animation for elements already in viewport
        setTimeout(() => {
          window.AOS.refresh();
          
          // Dispatch scroll events to trigger in-view animations
          const canvasWrapper = document.querySelector('.editor-canvas-wrapper');
          canvasWrapper?.dispatchEvent(new Event('scroll', { bubbles: true }));
          window.dispatchEvent(new Event('scroll'));
          
          // Manually add aos-animate class to elements in viewport
          // This ensures animations trigger even without scroll
          elements.forEach((el) => {
            const rect = el.getBoundingClientRect();
            const inViewport = rect.top < window.innerHeight && rect.bottom > 0;
            if (inViewport && el.classList.contains('aos-init')) {
              el.classList.add('aos-animate');
            }
          });
          
          console.log('AOS initialized and animated, elements:', elements.length);
        }, 50);
      } catch (error) {
        console.error('Error initializing AOS:', error);
      }
    });
  }, [enabledPlugins.aos, isAOSLoaded, getContainer]);

  // Initialize Motion.dev animations
  const initMotionAnimations = useCallback(() => {
    // Check for both window.Motion and window.motion
    const Motion = window.Motion || window.motion;
    
    if (!isMotionLoaded || !Motion || !enabledPlugins.motion) {
      console.log('Motion init skipped:', { isMotionLoaded, hasMotion: !!(window.Motion || window.motion), enabled: enabledPlugins.motion });
      return;
    }

    const container = getContainer();
    const { animate, inView } = Motion;

    if (!animate || !inView) {
      console.error('Motion.dev animate or inView not available');
      return;
    }

    // Handle load animations
    const loadElements = container.querySelectorAll('[data-motion-load]');
    console.log('Found Motion load elements:', loadElements.length);
    
    loadElements.forEach((element) => {
      const elementId = element.getAttribute('data-node-id') || element.id;
      if (animationsInitialized.current.has(`motion-load-${elementId}`)) return;

      try {
        const animationData = JSON.parse(element.getAttribute('data-motion-load') || '[]');
        
        animationData.forEach((anim: any) => {
          const preset = getMotionPreset(anim.preset);
          if (!preset || !preset.config.initial || !preset.config.animate) return;

          const config = { ...preset.config, ...anim.options };

          // Set initial state
          if (config.initial) {
            Object.entries(config.initial).forEach(([key, value]) => {
              (element as HTMLElement).style[key as any] = typeof value === 'number' ? String(value) : String(value);
            });
          }

          // Animate to final state
          animate(element, config.animate, config.transition);
        });

        animationsInitialized.current.add(`motion-load-${elementId}`);
      } catch (e) {
        console.error('Error initializing Motion load animation:', e);
      }
    });

    // Handle hover animations
    const hoverElements = container.querySelectorAll('[data-motion-hover]');
    console.log('Found Motion hover elements:', hoverElements.length);
    
    hoverElements.forEach((element) => {
      const elementId = element.getAttribute('data-node-id') || element.id;
      if (animationsInitialized.current.has(`motion-hover-${elementId}`)) return;

      try {
        const animationData = JSON.parse(element.getAttribute('data-motion-hover') || '[]');
        
        animationData.forEach((anim: any) => {
          const preset = getMotionPreset(anim.preset);
          if (!preset || !preset.config.whileHover) return;

          const config = { ...preset.config, ...anim.options };
          const htmlElement = element as HTMLElement;

          const handleMouseEnter = () => {
            animate(element, config.whileHover, config.transition);
          };

          const handleMouseLeave = () => {
            // Animate back to original state
            const resetState: Record<string, any> = {};
            Object.keys(config.whileHover).forEach((key) => {
              if (key === 'scale') resetState[key] = 1;
              else if (key === 'rotate') resetState[key] = 0;
              else if (key === 'y' || key === 'x') resetState[key] = 0;
              else if (key === 'filter') resetState[key] = 'none';
            });
            animate(element, resetState, config.transition);
          };

          htmlElement.addEventListener('mouseenter', handleMouseEnter);
          htmlElement.addEventListener('mouseleave', handleMouseLeave);

          motionCleanupRef.current.push(() => {
            htmlElement.removeEventListener('mouseenter', handleMouseEnter);
            htmlElement.removeEventListener('mouseleave', handleMouseLeave);
          });
        });

        animationsInitialized.current.add(`motion-hover-${elementId}`);
      } catch (e) {
        console.error('Error initializing Motion hover animation:', e);
      }
    });

    // Handle click animations
    const clickElements = container.querySelectorAll('[data-motion-click]');
    clickElements.forEach((element) => {
      const elementId = element.getAttribute('data-node-id') || element.id;
      if (animationsInitialized.current.has(`motion-click-${elementId}`)) return;

      try {
        const animationData = JSON.parse(element.getAttribute('data-motion-click') || '[]');
        
        animationData.forEach((anim: any) => {
          const preset = getMotionPreset(anim.preset);
          if (!preset || !preset.config.whileTap) return;

          const config = { ...preset.config, ...anim.options };
          const htmlElement = element as HTMLElement;

          const handleMouseDown = () => {
            animate(element, config.whileTap, config.transition);
          };

          const handleMouseUp = () => {
            // Animate back
            const resetState: Record<string, any> = {};
            Object.keys(config.whileTap).forEach((key) => {
              if (key === 'scale') resetState[key] = 1;
              else if (key === 'x') resetState[key] = 0;
            });
            animate(element, resetState, config.transition);
          };

          htmlElement.addEventListener('mousedown', handleMouseDown);
          htmlElement.addEventListener('mouseup', handleMouseUp);

          motionCleanupRef.current.push(() => {
            htmlElement.removeEventListener('mousedown', handleMouseDown);
            htmlElement.removeEventListener('mouseup', handleMouseUp);
          });
        });

        animationsInitialized.current.add(`motion-click-${elementId}`);
      } catch (e) {
        console.error('Error initializing Motion click animation:', e);
      }
    });

    // Handle inView animations
    const inViewElements = container.querySelectorAll('[data-motion-inview]');
    inViewElements.forEach((element) => {
      const elementId = element.getAttribute('data-node-id') || element.id;
      if (animationsInitialized.current.has(`motion-inview-${elementId}`)) return;

      try {
        const animationData = JSON.parse(element.getAttribute('data-motion-inview') || '[]');
        
        animationData.forEach((anim: any) => {
          const preset = getMotionPreset(anim.preset);
          if (!preset || !preset.config.initial || !preset.config.animate) return;

          const config = { ...preset.config, ...anim.options };

          // Set initial state
          if (config.initial) {
            Object.entries(config.initial).forEach(([key, value]) => {
              (element as HTMLElement).style[key as any] = typeof value === 'number' ? String(value) : String(value);
            });
          }

          // Use inView to trigger animation
          const cleanup = inView(element, () => {
            animate(element, config.animate, config.transition);
          }, { margin: '-10%' });

          motionCleanupRef.current.push(cleanup);
        });

        animationsInitialized.current.add(`motion-inview-${elementId}`);
      } catch (e) {
        console.error('Error initializing Motion inView animation:', e);
      }
    });
  }, [enabledPlugins.motion, isMotionLoaded, getContainer]);

  // Main initialization effect - runs when libraries become loaded
  useEffect(() => {
    // Delay to ensure DOM is ready
    const timeoutId = setTimeout(() => {
      initGSAPTextAnimations();
      initGSAPScrollAnimations();
      initAOSAnimations();
      initMotionAnimations();
    }, 150);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [
    rootNode,
    isGSAPLoaded,
    isAOSLoaded,
    isMotionLoaded,
    initGSAPTextAnimations,
    initGSAPScrollAnimations,
    initAOSAnimations,
    initMotionAnimations,
  ]);

  // Cleanup effect
  useEffect(() => {
    return () => {
      // Kill GSAP animations
      gsapAnimationsRef.current.forEach((anim) => {
        if (anim.kill) anim.kill();
      });
      gsapAnimationsRef.current = [];

      // Run Motion cleanup functions
      motionCleanupRef.current.forEach((cleanup) => cleanup());
      motionCleanupRef.current = [];

      // Clear initialization tracking
      animationsInitialized.current.clear();
    };
  }, []);

  // Re-initialize function for manual refresh
  const reinitialize = useCallback(() => {
    animationsInitialized.current.clear();
    
    const container = getContainer();
    const editorCanvas = document.querySelector('.editor-canvas');
    
    // Remove ready state from canvas to prevent AOS CSS from hiding elements
    editorCanvas?.classList.remove('aos-ready');
    
    // Reset all AOS elements to visible state
    const aosElements = container.querySelectorAll('[data-aos]');
    aosElements.forEach((el) => {
      el.classList.remove('aos-animate', 'aos-init');
      const htmlEl = el as HTMLElement;
      // Force visibility while we reinitialize
      htmlEl.style.setProperty('opacity', '1', 'important');
      htmlEl.style.setProperty('transform', 'none', 'important');
    });
    
    // Two-frame delay ensures DOM is fully updated with data-aos attributes
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        initGSAPTextAnimations();
        initGSAPScrollAnimations();
        initAOSAnimations();
        initMotionAnimations();
      });
    });
  }, [initGSAPTextAnimations, initGSAPScrollAnimations, initAOSAnimations, initMotionAnimations, getContainer]);

  return {
    reinitialize,
  };
}

export default useAnimationInitializer;
