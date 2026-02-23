import { useEffect, useRef, useState } from 'react';
import { Node, BreakpointConfig, DEFAULT_BREAKPOINTS } from '@/types/builder';
import { generatePageCSS } from '@/utils/cssGenerator';
import { DesignSystemVariables } from '@/types/schemas';
import { designSystemToStyleTag } from '@/components/renderer/utils';

const STYLE_TAG_ID = 'generated-page-styles';
const DESIGN_SYSTEM_STYLE_TAG_ID = 'design-system-styles';
const DESIGN_SYSTEM_SCOPES = [
  '.editor-canvas',
  '.component-builder-canvas',
  '.component-canvas-inner',
  '.page-renderer',
];

/**
 * Hook that manages dynamic style injection for the page renderer.
 * Creates and updates a <style> tag in the document head with generated CSS.
 * 
 * Note: Always injects into document.head for CSS animations/keyframes to work properly.
 * The targetElement parameter is kept for backwards compatibility but animations
 * require head injection.
 */
export function useStyleInjection(
  rootNode: Node | null,
  breakpointConfig: BreakpointConfig = DEFAULT_BREAKPOINTS,
  designSystem?: DesignSystemVariables,
  targetElement?: HTMLElement | null
): void {
  const styleTagRef = useRef<HTMLStyleElement | null>(null);
  const designSystemStyleTagRef = useRef<HTMLStyleElement | null>(null);
  const [mounted, setMounted] = useState(false);

  // Track mount state
  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  // Inject page styles (always into document.head for animations to work)
  // Use JSON.stringify to deep-compare rootNode changes including keyframes
  const rootNodeJson = rootNode ? JSON.stringify(rootNode) : null;
  
  useEffect(() => {
    if (!mounted) return;
    
    if (!rootNode) {
      // Remove style tag if no root node
      if (styleTagRef.current) {
        styleTagRef.current.remove();
        styleTagRef.current = null;
      }
      return;
    }

    // Generate CSS (includes keyframes)
    const css = generatePageCSS(rootNode, breakpointConfig);

    // Get or create style tag - always use document.head for animations
    let styleTag = styleTagRef.current;
    if (!styleTag) {
      // Check if tag already exists (e.g., from HMR)
      const existing = document.getElementById(STYLE_TAG_ID) as HTMLStyleElement | null;
      if (existing) {
        styleTag = existing;
      } else {
        styleTag = document.createElement('style');
        styleTag.id = STYLE_TAG_ID;
        styleTag.setAttribute('data-generated', 'true');
        document.head.appendChild(styleTag);
      }
      styleTagRef.current = styleTag;
    }

    // Update content
    styleTag.textContent = css;

    // Cleanup on unmount
    return () => {
      if (styleTagRef.current) {
        styleTagRef.current.remove();
        styleTagRef.current = null;
      }
    };
  }, [rootNodeJson, breakpointConfig, mounted, rootNode]);

  // Use JSON.stringify for deep comparison of design system changes
  const designSystemJson = designSystem ? JSON.stringify(designSystem) : null;

  // Inject design system styles
  useEffect(() => {
    if (!mounted) return;
    
    if (!designSystemJson || !designSystem) {
      return;
    }

    // Generate design system CSS
    const css = designSystemToStyleTag(designSystem, DESIGN_SYSTEM_SCOPES);
    console.log('[DesignSystem] Injecting CSS:', css.substring(0, 200));

    // Get or create style tag
    let styleTag = designSystemStyleTagRef.current;
    if (!styleTag) {
      const existing = document.getElementById(DESIGN_SYSTEM_STYLE_TAG_ID) as HTMLStyleElement | null;
      if (existing) {
        styleTag = existing;
      } else {
        styleTag = document.createElement('style');
        styleTag.id = DESIGN_SYSTEM_STYLE_TAG_ID;
        styleTag.setAttribute('data-generated', 'true');
        document.head.appendChild(styleTag);
      }
      designSystemStyleTagRef.current = styleTag;
    }

    // Update content
    styleTag.textContent = css;
  }, [designSystemJson, designSystem, mounted]);

  // Separate cleanup effect - only runs on unmount
  useEffect(() => {
    return () => {
      if (designSystemStyleTagRef.current) {
        designSystemStyleTagRef.current.remove();
        designSystemStyleTagRef.current = null;
      }
    };
  }, []);
}

/**
 * Hook for scoped style injection (injects styles into a specific container)
 * Useful for editor canvas preview
 */
export function useScopedStyleInjection(
  rootNode: Node | null,
  containerSelector: string,
  breakpointConfig: BreakpointConfig = DEFAULT_BREAKPOINTS,
  designSystem?: DesignSystemVariables
): void {
  const styleTagRef = useRef<HTMLStyleElement | null>(null);

  useEffect(() => {
    const container = document.querySelector(containerSelector);
    if (!container || !rootNode) {
      if (styleTagRef.current) {
        styleTagRef.current.remove();
        styleTagRef.current = null;
      }
      return;
    }

    // Generate CSS
    let css = generatePageCSS(rootNode, breakpointConfig);
    
    // Add design system CSS if provided
    if (designSystem) {
      css = designSystemToStyleTag(designSystem, DESIGN_SYSTEM_SCOPES) + '\n' + css;
    }

    // Get or create style tag
    let styleTag = styleTagRef.current;
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.setAttribute('data-scoped-styles', 'true');
      
      // Insert at the beginning of the container
      container.insertBefore(styleTag, container.firstChild);
      styleTagRef.current = styleTag;
    }

    // Update content
    styleTag.textContent = css;

    return () => {
      if (styleTagRef.current) {
        styleTagRef.current.remove();
        styleTagRef.current = null;
      }
    };
  }, [rootNode, containerSelector, breakpointConfig, designSystem]);
}

export default useStyleInjection;
