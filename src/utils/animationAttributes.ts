import { Node, LibraryAnimation, Breakpoint } from '@/types/builder';

/**
 * Generates data attributes for animation libraries (GSAP, AOS, Motion.dev)
 * These attributes are used by the libraries to target and animate elements
 */
export interface AnimationDataAttributes {
  'data-aos'?: string;
  'data-aos-duration'?: string;
  'data-aos-delay'?: string;
  'data-aos-easing'?: string;
  'data-aos-once'?: string;
  'data-gsap'?: string;
  'data-gsap-text'?: string;
  'data-gsap-scroll'?: string;
  'data-motion'?: string;
  'data-motion-hover'?: string;
  'data-motion-click'?: string;
  'data-motion-inview'?: string;
  'data-motion-load'?: string;
}

/**
 * Filters animations based on the current breakpoint
 * Animations apply if:
 * 1. No breakpoints specified (applies to all)
 * 2. Current breakpoint is in the animation's breakpoints array
 */
function filterAnimationsByBreakpoint(
  animations: LibraryAnimation[],
  breakpoint: Breakpoint
): LibraryAnimation[] {
  return animations.filter(anim => {
    // If no breakpoints specified, animation applies to all breakpoints
    if (!anim.breakpoints || anim.breakpoints.length === 0) {
      return true;
    }
    // Check if current breakpoint is in the animation's allowed breakpoints
    return anim.breakpoints.includes(breakpoint);
  });
}

/**
 * Extracts animation data attributes from a node's animations array
 * @param node The node containing animations
 * @param breakpoint Current breakpoint to filter animations (defaults to 'desktop')
 */
export function getAnimationAttributes(
  node: Node,
  breakpoint: Breakpoint = 'desktop'
): AnimationDataAttributes {
  if (!node.animations || node.animations.length === 0) {
    return {};
  }

  // Filter animations based on current breakpoint
  const filteredAnimations = filterAnimationsByBreakpoint(node.animations, breakpoint);
  
  if (filteredAnimations.length === 0) {
    return {};
  }

  const attrs: AnimationDataAttributes = {};

  // Process AOS animations from filtered list
  const aosAnimations = filteredAnimations.filter(a => a.library === 'aos');
  if (aosAnimations.length > 0) {
    const aosAnim = aosAnimations[0]; // AOS typically uses one animation per element
    
    // Use the animation name from options, or extract from presetId by removing 'aos-' prefix
    // AOS expects values like 'fade-up', not 'aos-fade-up'
    const animationName = aosAnim.options?.animation || 
      aosAnim.presetId.replace(/^aos-/, '');
    
    attrs['data-aos'] = animationName;
    
    if (aosAnim.options?.duration) {
      attrs['data-aos-duration'] = String(aosAnim.options.duration);
    }
    if (aosAnim.options?.delay) {
      attrs['data-aos-delay'] = String(aosAnim.options.delay);
    }
    if (aosAnim.options?.easing) {
      attrs['data-aos-easing'] = aosAnim.options.easing;
    }
    if (aosAnim.options?.once !== undefined) {
      attrs['data-aos-once'] = String(aosAnim.options.once);
    }
  }

  // Process GSAP animations from filtered list
  const gsapAnimations = filteredAnimations.filter(a => a.library === 'gsap');
  if (gsapAnimations.length > 0) {
    // Separate text and scroll animations
    const textAnimations = gsapAnimations.filter(a => a.type === 'text');
    const scrollAnimations = gsapAnimations.filter(a => a.type === 'scroll');

    if (textAnimations.length > 0) {
      attrs['data-gsap-text'] = JSON.stringify(
        textAnimations.map(a => ({
          preset: a.presetId,
          options: a.options || {},
        }))
      );
    }

    if (scrollAnimations.length > 0) {
      attrs['data-gsap-scroll'] = JSON.stringify(
        scrollAnimations.map(a => ({
          preset: a.presetId,
          options: a.options || {},
        }))
      );
    }

    // Also set a general gsap attribute for easy selection
    attrs['data-gsap'] = JSON.stringify(
      gsapAnimations.map(a => ({
        type: a.type,
        preset: a.presetId,
        options: a.options || {},
      }))
    );
  }

  // Process Motion.dev animations from filtered list
  const motionAnimations = filteredAnimations.filter(a => a.library === 'motion');
  if (motionAnimations.length > 0) {
    // Group by trigger type
    const hoverAnimations = motionAnimations.filter(a => a.type === 'hover');
    const clickAnimations = motionAnimations.filter(a => a.type === 'click');
    const inViewAnimations = motionAnimations.filter(a => a.type === 'inView');
    const loadAnimations = motionAnimations.filter(a => a.type === 'load');

    if (hoverAnimations.length > 0) {
      attrs['data-motion-hover'] = JSON.stringify(
        hoverAnimations.map(a => ({
          preset: a.presetId,
          options: a.options || {},
        }))
      );
    }

    if (clickAnimations.length > 0) {
      attrs['data-motion-click'] = JSON.stringify(
        clickAnimations.map(a => ({
          preset: a.presetId,
          options: a.options || {},
        }))
      );
    }

    if (inViewAnimations.length > 0) {
      attrs['data-motion-inview'] = JSON.stringify(
        inViewAnimations.map(a => ({
          preset: a.presetId,
          options: a.options || {},
        }))
      );
    }

    if (loadAnimations.length > 0) {
      attrs['data-motion-load'] = JSON.stringify(
        loadAnimations.map(a => ({
          preset: a.presetId,
          options: a.options || {},
        }))
      );
    }

    // General motion attribute
    attrs['data-motion'] = JSON.stringify(
      filteredAnimations.filter(a => a.library === 'motion').map(a => ({
        type: a.type,
        preset: a.presetId,
        options: a.options || {},
      }))
    );
  }

  return attrs;
}

/**
 * Checks if a node has any animations applied
 * @param breakpoint Optional breakpoint to check for responsive animations
 */
export function hasAnimations(node: Node, breakpoint?: Breakpoint): boolean {
  if (!node.animations || node.animations.length === 0) {
    return false;
  }
  
  if (!breakpoint) {
    return true;
  }
  
  // Check if any animations apply to this breakpoint
  return node.animations.some(anim => {
    if (!anim.breakpoints || anim.breakpoints.length === 0) {
      return true;
    }
    return anim.breakpoints.includes(breakpoint);
  });
}

/**
 * Gets animation libraries used by a node
 * @param breakpoint Optional breakpoint to filter animations
 */
export function getUsedLibraries(node: Node, breakpoint?: Breakpoint): Array<'gsap' | 'aos' | 'motion'> {
  if (!node.animations) return [];
  
  let animations = node.animations;
  if (breakpoint) {
    animations = animations.filter(anim => {
      if (!anim.breakpoints || anim.breakpoints.length === 0) {
        return true;
      }
      return anim.breakpoints.includes(breakpoint);
    });
  }
  
  return [...new Set(animations.map(a => a.library))];
}
