import { Node, LayoutProps, StyleProps, Breakpoint } from '@/types/builder';
import { DesignSystemVariables } from '@/types/schemas';

const LAYOUT_OVERRIDE_KEYS: (keyof LayoutProps)[] = [
  'display',
  'flexDirection',
  'justifyContent',
  'alignItems',
  'gap',
  'padding',
  'margin',
  'width',
  'height',
  'minWidth',
  'maxWidth',
  'minHeight',
  'maxHeight',
  'gridTemplateColumns',
  'gridTemplateRows',
  'gridColumn',
  'gridRow',
  'position',
  'top',
  'right',
  'bottom',
  'left',
  'zIndex',
  'overflow',
];

const STYLE_OVERRIDE_KEYS: (keyof StyleProps)[] = [
  'backgroundColor',
  'color',
  'fontSize',
  'fontWeight',
  'fontFamily',
  'textAlign',
  'lineHeight',
  'letterSpacing',
  'textDecoration',
  'textTransform',
  'whiteSpace',
  'wordBreak',
  'textOverflow',
  'borderRadius',
  'border',
  'borderTop',
  'borderRight',
  'borderBottom',
  'borderLeft',
  'boxShadow',
  'opacity',
  'cursor',
  'transition',
  'transform',
  'backgroundAttachment',
  'backgroundImage',
  'backgroundSize',
  'backgroundPosition',
  'backgroundRepeat',
  'objectFit',
  'objectPosition',
  'mixBlendMode',
  'filter',
  'backdropFilter',
  'overflow',
  'overflowX',
  'overflowY',
  'animation',
  'animationName',
  'animationDuration',
  'animationTimingFunction',
  'animationIterationCount',
  'animationDirection',
  'animationDelay',
  'animationFillMode',
];

/**
 * Merge base layout/style props with responsive overrides based on breakpoint
 */
export function mergeResponsiveStyles(
  node: Node,
  breakpoint: Breakpoint
): { layout: Partial<LayoutProps>; style: Partial<StyleProps> } {
  const baseLayout = node.layout || {};
  const baseStyle = node.style || {};

  if (breakpoint === 'desktop' || !node.responsive) {
    return { layout: baseLayout, style: baseStyle };
  }

  const overrides = node.responsive[breakpoint];
  if (!overrides) {
    return { layout: baseLayout, style: baseStyle };
  }

  // ResponsiveOverrides combines layout and style props
  const mergedLayout: Partial<LayoutProps> = { ...baseLayout };
  const mergedStyle: Partial<StyleProps> = { ...baseStyle };

  // Extract layout-related props from overrides
  for (const key of LAYOUT_OVERRIDE_KEYS) {
    const value = overrides[key];
    if (value !== undefined) {
      (mergedLayout as Record<string, unknown>)[key] = value;
    }
  }

  // Extract style-related props from overrides
  for (const key of STYLE_OVERRIDE_KEYS) {
    const value = overrides[key];
    if (value !== undefined) {
      (mergedStyle as Record<string, unknown>)[key] = value;
    }
  }

  return { layout: mergedLayout, style: mergedStyle };
}

/**
 * Resolve content bindings for a node
 */
export function resolveContent(
  node: Node,
  bindings?: Record<string, { value: unknown }>
): Record<string, unknown> {
  const resolved: Record<string, unknown> = { ...(node.content || {}) };

  // Backward compatibility: support node-id keyed bindings that map to text content.
  const nodeBinding = bindings?.[node.id];
  if (nodeBinding?.value !== undefined) {
    resolved.text = nodeBinding.value;
  }

  if (!node.content) return resolved;

  for (const [key, value] of Object.entries(node.content)) {
    if (typeof value === 'string' && value.startsWith('{{') && value.endsWith('}}')) {
      const bindingKey = value.slice(2, -2).trim();
      resolved[key] = bindings?.[bindingKey]?.value ?? value;
    } else {
      resolved[key] = value;
    }
  }

  return resolved;
}

/**
 * Convert layout props to React CSSProperties
 */
export function layoutToStyle(layout: Partial<LayoutProps>): React.CSSProperties {
  const style: React.CSSProperties = {};

  // Display
  if (layout.display) style.display = layout.display;

  // Flexbox
  if (layout.flexDirection) style.flexDirection = layout.flexDirection;
  if (layout.justifyContent) style.justifyContent = layout.justifyContent;
  if (layout.alignItems) style.alignItems = layout.alignItems;
  if (layout.gap) style.gap = layout.gap;

  // Grid
  if (layout.gridTemplateColumns) style.gridTemplateColumns = layout.gridTemplateColumns;
  if (layout.gridTemplateRows) style.gridTemplateRows = layout.gridTemplateRows;
  if (layout.gridColumn) style.gridColumn = layout.gridColumn;
  if (layout.gridRow) style.gridRow = layout.gridRow;

  // Dimensions
  if (layout.width) style.width = layout.width;
  if (layout.height) style.height = layout.height;
  if (layout.minWidth) style.minWidth = layout.minWidth;
  if (layout.maxWidth) style.maxWidth = layout.maxWidth;
  if (layout.minHeight) style.minHeight = layout.minHeight;
  if (layout.maxHeight) style.maxHeight = layout.maxHeight;

  // Spacing
  if (layout.padding) style.padding = layout.padding;
  if (layout.margin) style.margin = layout.margin;

  // Positioning
  if (layout.position) style.position = layout.position;
  if (layout.top) style.top = layout.top;
  if (layout.right) style.right = layout.right;
  if (layout.bottom) style.bottom = layout.bottom;
  if (layout.left) style.left = layout.left;
  if (layout.zIndex !== undefined) style.zIndex = layout.zIndex;

  // Overflow
  if (layout.overflow) style.overflow = layout.overflow;

  return style;
}

/**
 * Convert style props to React CSSProperties
 */
export function styleToCSS(styleProps: Partial<StyleProps>): React.CSSProperties {
  const style: React.CSSProperties = {};

  // Colors
  if (styleProps.backgroundColor) style.backgroundColor = styleProps.backgroundColor;
  if (styleProps.color) style.color = styleProps.color;
  if (styleProps.opacity !== undefined) style.opacity = styleProps.opacity;

  // Typography
  if (styleProps.fontFamily) style.fontFamily = styleProps.fontFamily;
  if (styleProps.fontSize) style.fontSize = styleProps.fontSize;
  if (styleProps.fontWeight) style.fontWeight = styleProps.fontWeight;
  if (styleProps.lineHeight) style.lineHeight = styleProps.lineHeight;
  if (styleProps.letterSpacing) style.letterSpacing = styleProps.letterSpacing;
  if (styleProps.textAlign) style.textAlign = styleProps.textAlign;
  if (styleProps.textDecoration) style.textDecoration = styleProps.textDecoration;
  if (styleProps.textTransform) style.textTransform = styleProps.textTransform;
  if (styleProps.whiteSpace) style.whiteSpace = styleProps.whiteSpace as React.CSSProperties['whiteSpace'];
  if (styleProps.wordBreak) style.wordBreak = styleProps.wordBreak as React.CSSProperties['wordBreak'];
  if (styleProps.textOverflow) style.textOverflow = styleProps.textOverflow as React.CSSProperties['textOverflow'];

  // Borders
  if (styleProps.border) style.border = styleProps.border;
  if (styleProps.borderTop) style.borderTop = styleProps.borderTop;
  if (styleProps.borderRight) style.borderRight = styleProps.borderRight;
  if (styleProps.borderBottom) style.borderBottom = styleProps.borderBottom;
  if (styleProps.borderLeft) style.borderLeft = styleProps.borderLeft;
  if (styleProps.borderRadius) style.borderRadius = styleProps.borderRadius;

  // Shadows & Effects
  if (styleProps.boxShadow) style.boxShadow = styleProps.boxShadow;

  // Background
  if (styleProps.backgroundAttachment) style.backgroundAttachment = styleProps.backgroundAttachment;
  if (styleProps.backgroundImage) style.backgroundImage = styleProps.backgroundImage;
  if (styleProps.backgroundSize) style.backgroundSize = styleProps.backgroundSize;
  if (styleProps.backgroundPosition) style.backgroundPosition = styleProps.backgroundPosition;
  if (styleProps.backgroundRepeat) style.backgroundRepeat = styleProps.backgroundRepeat;
  if (styleProps.objectFit) style.objectFit = styleProps.objectFit as React.CSSProperties['objectFit'];
  if (styleProps.objectPosition) style.objectPosition = styleProps.objectPosition;
  if (styleProps.mixBlendMode) style.mixBlendMode = styleProps.mixBlendMode as React.CSSProperties['mixBlendMode'];
  if (styleProps.filter) style.filter = styleProps.filter;
  if (styleProps.backdropFilter) style.backdropFilter = styleProps.backdropFilter;

  // Transform & Animation
  if (styleProps.transform) style.transform = styleProps.transform;
  if (styleProps.transition) style.transition = styleProps.transition;
  if (styleProps.animation) style.animation = styleProps.animation;
  if (styleProps.animationName) style.animationName = styleProps.animationName;
  if (styleProps.animationDuration) style.animationDuration = styleProps.animationDuration;
  if (styleProps.animationTimingFunction) style.animationTimingFunction = styleProps.animationTimingFunction;
  if (styleProps.animationIterationCount) style.animationIterationCount = styleProps.animationIterationCount;
  if (styleProps.animationDirection) style.animationDirection = styleProps.animationDirection as React.CSSProperties['animationDirection'];
  if (styleProps.animationDelay) style.animationDelay = styleProps.animationDelay;
  if (styleProps.animationFillMode) style.animationFillMode = styleProps.animationFillMode as React.CSSProperties['animationFillMode'];

  // Cursor
  if (styleProps.cursor) style.cursor = styleProps.cursor;

  // Overflow (also in StyleProps)
  if (styleProps.overflow) style.overflow = styleProps.overflow;
  if (styleProps.overflowX) style.overflowX = styleProps.overflowX;
  if (styleProps.overflowY) style.overflowY = styleProps.overflowY;

  return style;
}

/**
 * Combine layout and style into a single CSSProperties object
 */
export function getNodeStyles(
  node: Node,
  breakpoint: Breakpoint
): React.CSSProperties {
  const { layout, style } = mergeResponsiveStyles(node, breakpoint);
  return {
    ...layoutToStyle(layout),
    ...styleToCSS(style),
  };
}

/**
 * Get heading level from node content
 */
export function getHeadingLevel(node: Node): 1 | 2 | 3 | 4 | 5 | 6 {
  const level = node.content?.level;
  if (typeof level === 'number' && level >= 1 && level <= 6) {
    return level as 1 | 2 | 3 | 4 | 5 | 6;
  }
  return 2; // Default to h2
}

// ================================
// DESIGN SYSTEM UTILITIES
// ================================

/**
 * Convert DesignSystemVariables to CSS custom properties object
 * for use as inline styles on a wrapper element
 */
export function designSystemToCSS(ds: DesignSystemVariables): React.CSSProperties {
  const styles: Record<string, string> = {};

  if (ds.colors) {
    Object.entries(ds.colors).forEach(([key, value]) => {
      if (value) styles[key] = value;
    });
  }

  if (ds.typography) {
    Object.entries(ds.typography).forEach(([key, value]) => {
      if (value) styles[key] = value;
    });
  }

  if (ds.spacing) {
    Object.entries(ds.spacing).forEach(([key, value]) => {
      if (value) styles[key] = value;
    });
  }

  return styles as React.CSSProperties;
}

/**
 * Generate a <style> tag content for static HTML export
 * Converts design system variables to scoped CSS declarations
 */
export function designSystemToStyleTag(
  ds: DesignSystemVariables,
  selectors: string | string[] = ':root'
): string {
  const cssVars: string[] = [];

  if (ds.colors) {
    Object.entries(ds.colors).forEach(([key, value]) => {
      if (value) cssVars.push(`  ${key}: ${value};`);
    });
  }

  if (ds.typography) {
    Object.entries(ds.typography).forEach(([key, value]) => {
      if (value) cssVars.push(`  ${key}: ${value};`);
    });
  }

  if (ds.spacing) {
    Object.entries(ds.spacing).forEach(([key, value]) => {
      if (value) cssVars.push(`  ${key}: ${value};`);
    });
  }

  const selectorList = Array.isArray(selectors) ? selectors.join(', ') : selectors;
  const varsBlock = cssVars.join('\n');
  return `${selectorList} {\n${varsBlock}\n}`;
}
