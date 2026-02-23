import React from 'react';
import { Node, Breakpoint } from '@/types/builder';
import { getNodeStyles, resolveContent, getHeadingLevel } from './utils';
import { generateClassName } from '@/utils/cssGenerator';
import { getAnimationAttributes } from '@/utils/animationAttributes';
import { cn } from '@/lib/utils';
import { DynamicIcon } from './DynamicIcon';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

export interface RenderNodeProps {
  node: Node;
  breakpoint?: Breakpoint;
  contentBindings?: Record<string, { value: unknown }>;
  /** Use inline styles instead of CSS classes (for editor preview) */
  useInlineStyles?: boolean;
}

export const RenderNode: React.FC<RenderNodeProps> = ({
  node,
  breakpoint = 'desktop',
  contentBindings,
  useInlineStyles = false,
}) => {
  // Check visibility using the actual VisibilityProps structure
  if (node.visibility?.visible === false) return null;
  // Check if hidden on specific breakpoints
  if (node.visibility?.breakpoints && !node.visibility.breakpoints.includes(breakpoint)) {
    return null;
  }

  // Generate CSS class name for this node
  const nodeClassName = generateClassName(node.id);
  
  // Combine auto-generated class with user-defined classes
  const combinedClassName = cn(nodeClassName, node.className);
  
  // Get inline styles (used when useInlineStyles is true or as fallback)
  const inlineStyle = useInlineStyles ? getNodeStyles(node, breakpoint) : undefined;

  // Get animation data attributes for GSAP, AOS, Motion.dev
  // Pass current breakpoint for responsive animation filtering
  const animationAttrs = getAnimationAttributes(node, breakpoint);

  const content = resolveContent(node, contentBindings);

  // Render children recursively
  const renderChildren = () => {
    if (!node.children || node.children.length === 0) return null;
    return node.children.map((child) => (
      <RenderNode
        key={child.id}
        node={child}
        breakpoint={breakpoint}
        contentBindings={contentBindings}
        useInlineStyles={useInlineStyles}
      />
    ));
  };

  // Get text content
  const textContent = (content.text as string) || '';
  const placeholder = (content.placeholder as string) || '';

  switch (node.nodeType) {
    // ==================== STRUCTURAL NODES ====================
    case 'section':
      return (
        <section id={node.id} className={combinedClassName} style={inlineStyle} {...animationAttrs}>
          {renderChildren()}
        </section>
      );

    case 'container':
    case 'stack':
      return (
        <div id={node.id} className={combinedClassName} style={inlineStyle} {...animationAttrs}>
          {renderChildren()}
        </div>
      );

    case 'grid':
      return (
        <div id={node.id} className={combinedClassName} style={{ ...inlineStyle, display: 'grid' }} {...animationAttrs}>
          {renderChildren()}
        </div>
      );

    case 'divider':
      return <hr id={node.id} className={combinedClassName} style={inlineStyle} {...animationAttrs} />;

    case 'spacer':
      return <div id={node.id} className={combinedClassName} style={inlineStyle} {...animationAttrs} />;

    // ==================== CONTENT NODES ====================
    case 'heading': {
      const level = getHeadingLevel(node);
      const HeadingTag = `h${level}` as keyof JSX.IntrinsicElements;
      return React.createElement(
        HeadingTag,
        { id: node.id, className: combinedClassName, style: inlineStyle, ...animationAttrs },
        textContent
      );
    }

    case 'text':
      return (
        <p id={node.id} className={combinedClassName} style={inlineStyle} {...animationAttrs}>
          {textContent}
        </p>
      );

    case 'richText':
      return (
        <div
          id={node.id}
          className={combinedClassName}
          style={inlineStyle}
          {...animationAttrs}
          dangerouslySetInnerHTML={{ __html: (content.html as string) || textContent }}
        />
      );

    case 'list': {
      const items = node.children || [];
      return (
        <ul id={node.id} className={combinedClassName} style={inlineStyle} {...animationAttrs}>
          {items.map((child) => (
            <li key={child.id}>
              <RenderNode
                node={child}
                breakpoint={breakpoint}
                contentBindings={contentBindings}
                useInlineStyles={useInlineStyles}
              />
            </li>
          ))}
        </ul>
      );
    }

    // ==================== MEDIA NODES ====================
    case 'image':
      return (
        <img
          id={node.id}
          className={combinedClassName}
          src={(content.src as string) || '/placeholder.svg'}
          alt={(content.alt as string) || ''}
          style={inlineStyle}
          loading="lazy"
          {...animationAttrs}
        />
      );

    case 'video':
      return (
        <video
          id={node.id}
          className={combinedClassName}
          src={content.src as string}
          controls
          style={inlineStyle}
          {...animationAttrs}
        />
      );

    case 'audio':
      return (
        <audio
          id={node.id}
          className={combinedClassName}
          src={content.src as string}
          controls
          style={inlineStyle}
          {...animationAttrs}
        />
      );

    case 'icon': {
      // Support both content.icon and content.src for icon name
      const iconName = (content.icon as string) || (content.src as string) || 'star';
      // Get size from layout.width or content.size, default to 24
      const iconSize = node.layout?.width 
        ? parseInt(String(node.layout.width)) 
        : (content.size as number) || 24;
      const iconColor = node.style?.color || 'currentColor';
      
      return (
        <span 
          id={node.id} 
          className={combinedClassName} 
          style={{ ...inlineStyle, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} 
          {...animationAttrs} 
          aria-label={(content.alt as string) || iconName}
        >
          <DynamicIcon 
            name={iconName} 
            size={iconSize} 
            color={iconColor}
            fallback={<span>★</span>}
          />
        </span>
      );
    }

    // ==================== INTERACTIVE NODES ====================
    case 'button': {
      const href = content.href as string;
      if (href) {
        return (
          <a
            id={node.id}
            className={combinedClassName}
            href={href}
            target={(content.target as string) || '_self'}
            style={inlineStyle}
            {...animationAttrs}
          >
            {textContent || 'Click me'}
          </a>
        );
      }
      return (
        <button
          id={node.id}
          className={combinedClassName}
          type={(content.type as 'button' | 'submit' | 'reset') || 'button'}
          style={inlineStyle}
          {...animationAttrs}
        >
          {textContent || 'Click me'}
        </button>
      );
    }

    case 'link':
      return (
        <a
          id={node.id}
          className={combinedClassName}
          href={(content.href as string) || '#'}
          target={(content.target as string) || '_self'}
          style={inlineStyle}
          {...animationAttrs}
        >
          {textContent || renderChildren()}
        </a>
      );

    case 'toggle':
      return (
        <label
          id={node.id}
          className={combinedClassName}
          style={{ ...inlineStyle, display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}
          {...animationAttrs}
        >
          <input
            type="checkbox"
            defaultChecked={content.value === 'true'}
            style={{ marginRight: '0.5rem' }}
          />
          {textContent}
        </label>
      );

    // ==================== FORM NODES ====================
    case 'form':
      return (
        <form id={node.id} className={combinedClassName} style={inlineStyle} {...animationAttrs}>
          {renderChildren()}
        </form>
      );

    case 'input':
      return (
        <input
          id={node.id}
          className={combinedClassName}
          type={(content.type as string) || 'text'}
          placeholder={placeholder}
          defaultValue={content.value as string}
          style={inlineStyle}
          {...animationAttrs}
        />
      );

    case 'textarea':
      return (
        <textarea
          id={node.id}
          className={combinedClassName}
          placeholder={placeholder}
          defaultValue={content.value as string}
          rows={4}
          style={inlineStyle}
          {...animationAttrs}
        />
      );

    case 'select':
      return (
        <select
          id={node.id}
          className={combinedClassName}
          defaultValue={content.value as string}
          style={inlineStyle}
          {...animationAttrs}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {renderChildren()}
        </select>
      );

    case 'checkbox':
      return (
        <label
          id={node.id}
          className={combinedClassName}
          style={{ ...inlineStyle, display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}
          {...animationAttrs}
        >
          <input
            type="checkbox"
            defaultChecked={content.value === 'true'}
            style={{ marginRight: '0.5rem' }}
          />
          {(content.label as string) || textContent}
        </label>
      );

    case 'radio':
      return (
        <label
          id={node.id}
          className={combinedClassName}
          style={{ ...inlineStyle, display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}
          {...animationAttrs}
        >
          <input
            type="radio"
            name={(content.type as string) || 'radio-group'}
            value={content.value as string}
            style={{ marginRight: '0.5rem' }}
          />
          {(content.label as string) || textContent}
        </label>
      );

    // ==================== UTILITY NODES ====================
    case 'portal':
      // Portals would render children to a different DOM location
      return <>{renderChildren()}</>;

    case 'repeater': {
      // Repeater would iterate over dataSource and render itemTemplate
      return (
        <div id={node.id} className={combinedClassName} style={inlineStyle} {...animationAttrs}>
          {renderChildren()}
        </div>
      );
    }

    case 'conditional':
      // Conditional would evaluate condition and render accordingly
      if (node.visibility?.condition) {
        // Simple evaluation - in production this would be more sophisticated
        return <>{renderChildren()}</>;
      }
      return null;

    case 'animation':
      return (
        <div id={node.id} className={combinedClassName} style={inlineStyle} {...animationAttrs}>
          {renderChildren()}
        </div>
      );

    // ==================== EXTRA NODES ====================
    case 'navbar':
      return (
        <nav id={node.id} className={combinedClassName} style={inlineStyle} {...animationAttrs}>
          {renderChildren()}
        </nav>
      );

    case 'hamburgerMenu': {
      // For production rendering, the hamburger menu renders as a functional component
      const hamburgerIcon = (content.hamburgerIcon as string) || 'menu';
      const sidebarPosition = (content.sidebarPosition as string) || 'left';
      
      return (
        <div id={node.id} className={combinedClassName} style={inlineStyle} {...animationAttrs} data-hamburger-menu data-position={sidebarPosition} data-icon={hamburgerIcon}>
          {/* The actual hamburger functionality would be handled by client-side JS in production */}
          <button 
            type="button" 
            aria-label="Toggle navigation menu"
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              padding: '8px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <svg 
              width="24" 
              height="24" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          {/* Hidden sidebar content for SEO */}
          <nav style={{ display: 'none' }} aria-hidden="true">
            {renderChildren()}
          </nav>
        </div>
      );
    }

    case 'accordion': {
      // Use shadcn accordion component
      return (
        <Accordion type="single" collapsible className={combinedClassName}>
          {node.children?.map((child, idx) => (
            <AccordionItem key={child.id} value={`item-${idx}`}>
              <AccordionTrigger>{child.content?.text || `Item ${idx + 1}`}</AccordionTrigger>
              <AccordionContent>
                <RenderNode
                  node={child}
                  breakpoint={breakpoint}
                  contentBindings={contentBindings}
                  useInlineStyles={useInlineStyles}
                />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      );
    }

    case 'carousel': {
      return (
        <Carousel className={combinedClassName}>
          <CarouselContent>
            {node.children?.map((child) => (
              <CarouselItem key={child.id}>
                <RenderNode
                  node={child}
                  breakpoint={breakpoint}
                  contentBindings={contentBindings}
                  useInlineStyles={useInlineStyles}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      );
    }

    // Default fallback for unknown node types
    default:
      console.warn(`Unknown node type: ${node.nodeType}`);
      return (
        <div id={node.id} className={combinedClassName} style={inlineStyle} {...animationAttrs}>
          {renderChildren()}
        </div>
      );
  }
};

export default RenderNode;
