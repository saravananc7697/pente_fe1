import React, { useEffect } from 'react';
import { PageStructure, Breakpoint, BreakpointConfig } from '@/types/builder';
import { DesignSystemVariables, DEFAULT_DESIGN_SYSTEM } from '@/types/schemas';
import { RenderNode } from './RenderNode';
import { designSystemToCSS } from './utils';
import { useStyleInjection } from '@/hooks/useStyleInjection';
import { DEFAULT_BREAKPOINTS } from '@/types/builder';
import { cn } from '@/lib/utils';

export interface PageRendererProps {
  /** The page structure to render */
  page: PageStructure;
  /** Content bindings for dynamic content */
  contentBindings?: Record<string, { value: unknown }>;
  /** Current breakpoint for responsive rendering */
  breakpoint?: Breakpoint;
  /** Custom breakpoint configuration */
  breakpointConfig?: BreakpointConfig;
  /** Design system variables for CSS custom properties */
  designSystem?: DesignSystemVariables;
  /** Additional CSS class for the wrapper */
  className?: string;
  /** Inline styles for the wrapper */
  style?: React.CSSProperties;
  /** Use inline styles instead of CSS classes (default: false, uses classes) */
  useInlineStyles?: boolean;
  /** Inject SEO meta tags into document head */
  injectSEO?: boolean;
  /** Error callback for rendering errors */
  onError?: (error: Error, nodeId?: string) => void;
}

/**
 * PageRenderer - Renders a complete page from its JSON structure
 * 
 * This component takes a PageStructure and renders it as clean,
 * production-ready HTML without any editor dependencies.
 * 
 * @example
 * ```tsx
 * import { PageRenderer } from '@/components/renderer';
 * 
 * <PageRenderer 
 *   page={pageStructure} 
 *   designSystem={designSystemVariables}
 *   contentBindings={contentDocument?.bindings}
 *   breakpoint="desktop"
 *   injectSEO={true}
 * />
 * ```
 */
export const PageRenderer: React.FC<PageRendererProps> = ({
  page,
  contentBindings,
  breakpoint = 'desktop',
  breakpointConfig = DEFAULT_BREAKPOINTS,
  designSystem = DEFAULT_DESIGN_SYSTEM,
  className,
  style,
  useInlineStyles = false,
  injectSEO = false,
  onError,
}) => {
  // Inject generated CSS into document head when using class-based styling
  useStyleInjection(
    useInlineStyles ? null : page?.rootNode ?? null,
    breakpointConfig,
    designSystem
  );

  // Inject SEO meta tags when enabled
  useEffect(() => {
    if (!injectSEO || !page?.seo) return;

    const { title, description, keywords, ogImage } = page.seo;
    const cleanupFns: (() => void)[] = [];

    // Set document title
    if (title) {
      const originalTitle = document.title;
      document.title = title;
      cleanupFns.push(() => { document.title = originalTitle; });
    }

    // Set meta description
    if (description) {
      let metaDesc = document.querySelector('meta[name="description"]');
      const originalContent = metaDesc?.getAttribute('content');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
        cleanupFns.push(() => metaDesc?.remove());
      } else {
        cleanupFns.push(() => metaDesc?.setAttribute('content', originalContent || ''));
      }
      metaDesc.setAttribute('content', description);
    }

    // Set meta keywords
    if (keywords && keywords.length > 0) {
      let metaKeywords = document.querySelector('meta[name="keywords"]');
      const originalContent = metaKeywords?.getAttribute('content');
      if (!metaKeywords) {
        metaKeywords = document.createElement('meta');
        metaKeywords.setAttribute('name', 'keywords');
        document.head.appendChild(metaKeywords);
        cleanupFns.push(() => metaKeywords?.remove());
      } else {
        cleanupFns.push(() => metaKeywords?.setAttribute('content', originalContent || ''));
      }
      metaKeywords.setAttribute('content', keywords.join(', '));
    }

    // Set OG image
    if (ogImage) {
      let metaOG = document.querySelector('meta[property="og:image"]');
      const originalContent = metaOG?.getAttribute('content');
      if (!metaOG) {
        metaOG = document.createElement('meta');
        metaOG.setAttribute('property', 'og:image');
        document.head.appendChild(metaOG);
        cleanupFns.push(() => metaOG?.remove());
      } else {
        cleanupFns.push(() => metaOG?.setAttribute('content', originalContent || ''));
      }
      metaOG.setAttribute('content', ogImage);
    }

    return () => {
      cleanupFns.forEach(fn => fn());
    };
  }, [injectSEO, page?.seo]);

  if (!page?.rootNode) {
    return (
      <div className={className} style={style}>
        <p>No content to display</p>
      </div>
    );
  }

  // Always expose design-system variables on the wrapper for both inline and class-based styling.
  const combinedStyles: React.CSSProperties = {
    ...designSystemToCSS(designSystem),
    ...style,
  };

  return (
    <div className={cn('page-renderer', className)} style={combinedStyles}>
      <RenderNode
        node={page.rootNode}
        breakpoint={breakpoint}
        contentBindings={contentBindings}
        useInlineStyles={useInlineStyles}
      />
    </div>
  );
};

export default PageRenderer;

// Re-export types for convenience
export type { DesignSystemVariables } from '@/types/schemas';
export { DEFAULT_DESIGN_SYSTEM } from '@/types/schemas';
