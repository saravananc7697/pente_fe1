import { Node, Breakpoint, BreakpointConfig, LayoutProps, StyleProps, KeyframeDefinition, DEFAULT_BREAKPOINTS } from '@/types/builder';

/**
 * Generate a CSS class name from a node ID
 * Converts "node-1234567890-abc123" to "n-abc123" for shorter class names
 */
export function generateClassName(nodeId: string): string {
  // Extract the last part of the ID for a shorter class name
  const parts = nodeId.split('-');
  const shortId = parts.length > 2 ? parts.slice(-2).join('-') : nodeId;
  return `n-${shortId}`;
}

/**
 * Convert a CSS property name to kebab-case
 */
function toKebabCase(str: string): string {
  return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

/**
 * Convert layout props to CSS string
 */
function layoutToCSS(layout: Partial<LayoutProps>): string {
  const lines: string[] = [];
  
  if (layout.display) lines.push(`display: ${layout.display}`);
  if (layout.flexDirection) lines.push(`flex-direction: ${layout.flexDirection}`);
  if (layout.justifyContent) lines.push(`justify-content: ${layout.justifyContent}`);
  if (layout.alignItems) lines.push(`align-items: ${layout.alignItems}`);
  if (layout.gap) lines.push(`gap: ${layout.gap}`);
  if (layout.padding) lines.push(`padding: ${layout.padding}`);
  if (layout.margin) lines.push(`margin: ${layout.margin}`);
  if (layout.width) lines.push(`width: ${layout.width}`);
  if (layout.height) lines.push(`height: ${layout.height}`);
  if (layout.minWidth) lines.push(`min-width: ${layout.minWidth}`);
  if (layout.maxWidth) lines.push(`max-width: ${layout.maxWidth}`);
  if (layout.minHeight) lines.push(`min-height: ${layout.minHeight}`);
  if (layout.maxHeight) lines.push(`max-height: ${layout.maxHeight}`);
  if (layout.gridTemplateColumns) lines.push(`grid-template-columns: ${layout.gridTemplateColumns}`);
  if (layout.gridTemplateRows) lines.push(`grid-template-rows: ${layout.gridTemplateRows}`);
  if (layout.gridColumn) lines.push(`grid-column: ${layout.gridColumn}`);
  if (layout.gridRow) lines.push(`grid-row: ${layout.gridRow}`);
  if (layout.position) lines.push(`position: ${layout.position}`);
  if (layout.top) lines.push(`top: ${layout.top}`);
  if (layout.right) lines.push(`right: ${layout.right}`);
  if (layout.bottom) lines.push(`bottom: ${layout.bottom}`);
  if (layout.left) lines.push(`left: ${layout.left}`);
  if (layout.zIndex !== undefined) lines.push(`z-index: ${layout.zIndex}`);
  if (layout.overflow) lines.push(`overflow: ${layout.overflow}`);
  
  return lines.join('; ');
}

/**
 * Convert style props to CSS string
 */
function styleToCSS(style: Partial<StyleProps>): string {
  const lines: string[] = [];
  
  if (style.backgroundColor) lines.push(`background-color: ${style.backgroundColor}`);
  if (style.color) lines.push(`color: ${style.color}`);
  if (style.fontSize) lines.push(`font-size: ${style.fontSize}`);
  if (style.fontWeight) lines.push(`font-weight: ${style.fontWeight}`);
  if (style.fontFamily) lines.push(`font-family: ${style.fontFamily}`);
  if (style.textAlign) lines.push(`text-align: ${style.textAlign}`);
  if (style.lineHeight) lines.push(`line-height: ${style.lineHeight}`);
  if (style.letterSpacing) lines.push(`letter-spacing: ${style.letterSpacing}`);
  if (style.textDecoration) lines.push(`text-decoration: ${style.textDecoration}`);
  if (style.textTransform) lines.push(`text-transform: ${style.textTransform}`);
  if (style.whiteSpace) lines.push(`white-space: ${style.whiteSpace}`);
  if (style.wordBreak) lines.push(`word-break: ${style.wordBreak}`);
  if (style.textOverflow) lines.push(`text-overflow: ${style.textOverflow}`);
  if (style.borderRadius) lines.push(`border-radius: ${style.borderRadius}`);
  if (style.border) lines.push(`border: ${style.border}`);
  if (style.borderTop) lines.push(`border-top: ${style.borderTop}`);
  if (style.borderRight) lines.push(`border-right: ${style.borderRight}`);
  if (style.borderBottom) lines.push(`border-bottom: ${style.borderBottom}`);
  if (style.borderLeft) lines.push(`border-left: ${style.borderLeft}`);
  if (style.boxShadow) lines.push(`box-shadow: ${style.boxShadow}`);
  if (style.opacity !== undefined) lines.push(`opacity: ${style.opacity}`);
  if (style.cursor) lines.push(`cursor: ${style.cursor}`);
  if (style.transition) lines.push(`transition: ${style.transition}`);
  if (style.transform) lines.push(`transform: ${style.transform}`);
  if (style.backgroundAttachment) lines.push(`background-attachment: ${style.backgroundAttachment}`);
  if (style.backgroundImage) lines.push(`background-image: ${style.backgroundImage}`);
  if (style.backgroundSize) lines.push(`background-size: ${style.backgroundSize}`);
  if (style.backgroundPosition) lines.push(`background-position: ${style.backgroundPosition}`);
  if (style.backgroundRepeat) lines.push(`background-repeat: ${style.backgroundRepeat}`);
  if (style.objectFit) lines.push(`object-fit: ${style.objectFit}`);
  if (style.objectPosition) lines.push(`object-position: ${style.objectPosition}`);
  if (style.mixBlendMode) lines.push(`mix-blend-mode: ${style.mixBlendMode}`);
  if (style.filter) lines.push(`filter: ${style.filter}`);
  if (style.backdropFilter) lines.push(`backdrop-filter: ${style.backdropFilter}`);
  if (style.overflow) lines.push(`overflow: ${style.overflow}`);
  if (style.overflowX) lines.push(`overflow-x: ${style.overflowX}`);
  if (style.overflowY) lines.push(`overflow-y: ${style.overflowY}`);
  // Animation properties
  if (style.animation) lines.push(`animation: ${style.animation}`);
  if (style.animationName) lines.push(`animation-name: ${style.animationName}`);
  if (style.animationDuration) lines.push(`animation-duration: ${style.animationDuration}`);
  if (style.animationTimingFunction) lines.push(`animation-timing-function: ${style.animationTimingFunction}`);
  if (style.animationIterationCount) lines.push(`animation-iteration-count: ${style.animationIterationCount}`);
  if (style.animationDirection) lines.push(`animation-direction: ${style.animationDirection}`);
  if (style.animationDelay) lines.push(`animation-delay: ${style.animationDelay}`);
  if (style.animationFillMode) lines.push(`animation-fill-mode: ${style.animationFillMode}`);
  
  return lines.join('; ');
}

/**
 * Convert a keyframes definition to CSS
 */
export function keyframesToCSS(name: string, keyframes: KeyframeDefinition): string {
  const steps = Object.entries(keyframes)
    .map(([percent, props]) => {
      const cssProps = Object.entries(props)
        .map(([key, value]) => {
          const kebabKey = toKebabCase(key);
          return `${kebabKey}: ${value}`;
        })
        .join('; ');
      return `  ${percent} { ${cssProps}; }`;
    })
    .join('\n');
  
  return `@keyframes ${name} {\n${steps}\n}`;
}

/**
 * Collect all keyframes from a node tree
 */
export function collectKeyframes(rootNode: Node): string {
  const allKeyframes: Record<string, KeyframeDefinition> = {};
  
  function traverse(node: Node) {
    if (node.keyframes && Object.keys(node.keyframes).length > 0) {
      Object.entries(node.keyframes).forEach(([name, definition]) => {
        allKeyframes[name] = definition;
      });
    }
    node.children?.forEach(traverse);
  }
  
  traverse(rootNode);
  
  const keyframesCss = Object.entries(allKeyframes)
    .map(([name, definition]) => keyframesToCSS(name, definition))
    .join('\n\n');
  
  return keyframesCss;
}

/**
 * Generate CSS rules for a single node at a specific breakpoint
 */
export function nodeToCSS(node: Node, breakpoint: Breakpoint = 'desktop'): string {
  const className = generateClassName(node.id);
  let layout = node.layout || {};
  let style = node.style || {};
  
  // Apply responsive overrides
  if (breakpoint !== 'desktop' && node.responsive) {
    if ((breakpoint === 'tablet' || breakpoint === 'mobile') && node.responsive.tablet) {
      layout = { ...layout, ...extractLayoutFromOverride(node.responsive.tablet) };
      style = { ...style, ...extractStyleFromOverride(node.responsive.tablet) };
    }
    if (breakpoint === 'mobile' && node.responsive.mobile) {
      layout = { ...layout, ...extractLayoutFromOverride(node.responsive.mobile) };
      style = { ...style, ...extractStyleFromOverride(node.responsive.mobile) };
    }
  }
  
  const layoutCSS = layoutToCSS(layout);
  const styleCSS = styleToCSS(style);
  const combinedCSS = [layoutCSS, styleCSS].filter(Boolean).join('; ');
  
  if (!combinedCSS) return '';
  
  return `.${className} { ${combinedCSS}; }`;
}

/**
 * Extract layout properties from a responsive override object
 */
function extractLayoutFromOverride(override: Partial<LayoutProps & StyleProps>): Partial<LayoutProps> {
  const layoutKeys: (keyof LayoutProps)[] = [
    'display', 'flexDirection', 'justifyContent', 'alignItems', 'gap',
    'padding', 'margin', 'width', 'height', 'minWidth', 'maxWidth',
    'minHeight', 'maxHeight', 'gridTemplateColumns', 'gridTemplateRows',
    'gridColumn', 'gridRow', 'position', 'top', 'right', 'bottom', 'left', 'zIndex', 'overflow'
  ];
  
  const result: Partial<LayoutProps> = {};
  for (const key of layoutKeys) {
    if (key in override) {
      (result as any)[key] = (override as any)[key];
    }
  }
  return result;
}

/**
 * Extract style properties from a responsive override object
 */
function extractStyleFromOverride(override: Partial<LayoutProps & StyleProps>): Partial<StyleProps> {
  const styleKeys: (keyof StyleProps)[] = [
    'backgroundColor', 'color', 'fontSize', 'fontWeight', 'fontFamily',
    'textAlign', 'lineHeight', 'letterSpacing', 'textDecoration', 'textTransform',
    'whiteSpace', 'wordBreak', 'textOverflow',
    'borderRadius', 'border', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft',
    'boxShadow', 'opacity', 'cursor', 'transition', 'transform',
    'backgroundAttachment', 'backgroundImage', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat',
    'objectFit', 'objectPosition', 'mixBlendMode', 'filter', 'backdropFilter',
    'overflow', 'overflowX', 'overflowY',
    'animation', 'animationName', 'animationDuration', 'animationTimingFunction',
    'animationIterationCount', 'animationDirection', 'animationDelay', 'animationFillMode'
  ];
  
  const result: Partial<StyleProps> = {};
  for (const key of styleKeys) {
    if (key in override) {
      (result as any)[key] = (override as any)[key];
    }
  }
  return result;
}

/**
 * Generate responsive CSS with media queries for a single node
 */
export function generateResponsiveNodeCSS(
  node: Node,
  breakpointConfig: BreakpointConfig = DEFAULT_BREAKPOINTS
): string {
  const lines: string[] = [];
  
  // Base (desktop) styles
  const baseCSS = nodeToCSS(node, 'desktop');
  if (baseCSS) lines.push(baseCSS);
  
  // Tablet overrides
  if (node.responsive?.tablet) {
    const tabletCSS = generateOverrideCSS(node, 'tablet');
    if (tabletCSS) {
      lines.push(`@media (max-width: ${breakpointConfig.tablet}px) { ${tabletCSS} }`);
    }
  }
  
  // Mobile overrides
  if (node.responsive?.mobile) {
    const mobileCSS = generateOverrideCSS(node, 'mobile');
    if (mobileCSS) {
      lines.push(`@media (max-width: ${breakpointConfig.mobile}px) { ${mobileCSS} }`);
    }
  }
  
  return lines.join('\n');
}

/**
 * Generate CSS for only the override properties (not full merged styles)
 */
function generateOverrideCSS(node: Node, breakpoint: 'tablet' | 'mobile'): string {
  const override = node.responsive?.[breakpoint];
  if (!override) return '';
  
  const className = generateClassName(node.id);
  const layout = extractLayoutFromOverride(override);
  const style = extractStyleFromOverride(override);
  
  const layoutCSS = layoutToCSS(layout);
  const styleCSS = styleToCSS(style);
  const combinedCSS = [layoutCSS, styleCSS].filter(Boolean).join('; ');
  
  if (!combinedCSS) return '';
  
  return `.${className} { ${combinedCSS}; }`;
}

/**
 * Recursively generate CSS for an entire page tree
 */
export function generatePageCSS(
  rootNode: Node,
  breakpointConfig: BreakpointConfig = DEFAULT_BREAKPOINTS
): string {
  const allCSS: string[] = [];
  const tabletOverrides: string[] = [];
  const mobileOverrides: string[] = [];
  
  function processNode(node: Node) {
    // Generate base styles
    const baseCSS = nodeToCSS(node, 'desktop');
    if (baseCSS) allCSS.push(baseCSS);
    
    // Collect responsive overrides
    if (node.responsive?.tablet) {
      const tabletCSS = generateOverrideCSS(node, 'tablet');
      if (tabletCSS) tabletOverrides.push(tabletCSS);
    }
    
    if (node.responsive?.mobile) {
      const mobileCSS = generateOverrideCSS(node, 'mobile');
      if (mobileCSS) mobileOverrides.push(mobileCSS);
    }
    
    // Process children
    if (node.children) {
      node.children.forEach(processNode);
    }
  }
  
  processNode(rootNode);
  
  // Combine all CSS
  const result: string[] = [];
  
  // Keyframes first
  const keyframesCSS = collectKeyframes(rootNode);
  if (keyframesCSS) {
    result.push('/* Keyframe Animations */');
    result.push(keyframesCSS);
    result.push('');
  }
  
  // Base styles
  if (allCSS.length > 0) {
    result.push('/* Base Styles (Desktop) */');
    result.push(allCSS.join('\n'));
  }
  
  // Tablet media query
  if (tabletOverrides.length > 0) {
    result.push('');
    result.push(`/* Tablet Styles (max-width: ${breakpointConfig.tablet}px) */`);
    result.push(`@media (max-width: ${breakpointConfig.tablet}px) {`);
    result.push(tabletOverrides.map(css => '  ' + css).join('\n'));
    result.push('}');
  }
  
  // Mobile media query
  if (mobileOverrides.length > 0) {
    result.push('');
    result.push(`/* Mobile Styles (max-width: ${breakpointConfig.mobile}px) */`);
    result.push(`@media (max-width: ${breakpointConfig.mobile}px) {`);
    result.push(mobileOverrides.map(css => '  ' + css).join('\n'));
    result.push('}');
  }
  
  return result.join('\n');
}

/**
 * Generate complete stylesheet including design system variables
 */
export function generateFullStylesheet(
  rootNode: Node,
  designSystemCSS: string = '',
  breakpointConfig: BreakpointConfig = DEFAULT_BREAKPOINTS
): string {
  const parts: string[] = [];
  
  // Design system variables
  if (designSystemCSS) {
    parts.push('/* Design System Variables */');
    parts.push(designSystemCSS);
    parts.push('');
  }
  
  // Page styles
  const pageCSS = generatePageCSS(rootNode, breakpointConfig);
  if (pageCSS) {
    parts.push(pageCSS);
  }
  
  return parts.join('\n');
}
