// ================================
// PAGE RENDERER - Production-ready component rendering
// ================================
// 
// DESIGN SYSTEM AGNOSTIC ARCHITECTURE:
// The PageRenderer accepts an optional designSystem prop that injects
// CSS custom properties at runtime. Components should use semantic
// variable references (e.g., 'hsl(var(--primary))') in their styles
// to automatically adapt to any design system.
//
// Usage:
// ```tsx
// <PageRenderer 
//   page={pageStructure} 
//   designSystem={activeDesignSystem}  // Injected at runtime
//   breakpoint="desktop"
// />
// ```
// ================================

export { PageRenderer, DEFAULT_DESIGN_SYSTEM } from './PageRenderer';
export type { PageRendererProps, DesignSystemVariables } from './PageRenderer';
export { RenderNode } from './RenderNode';
export type { RenderNodeProps } from './RenderNode';
export { DynamicIcon } from './DynamicIcon';
export type { DynamicIconProps } from './DynamicIcon';
export {
  mergeResponsiveStyles,
  resolveContent,
  layoutToStyle,
  styleToCSS,
  getNodeStyles,
  getHeadingLevel,
  designSystemToCSS,
  designSystemToStyleTag,
} from './utils';

// Re-export schema types for convenience
export type { 
  DesignSystemVariables as DesignSystemSchema,
  ComponentExportSchema,
  DesignSystemPresetSchema,
} from '@/types/schemas';

export { 
  DEFAULT_DESIGN_SYSTEM as DEFAULT_DESIGN_SYSTEM_VALUES,
  DESIGN_SYSTEM_SCHEMA,
  COMPONENT_EXPORT_SCHEMA,
} from '@/types/schemas';