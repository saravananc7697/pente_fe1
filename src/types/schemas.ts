// ================================
// JSON SCHEMAS FOR EXTERNAL VALIDATION & DOCUMENTATION
// ================================
// 
// DESIGN SYSTEM AGNOSTIC ARCHITECTURE:
// ------------------------------------
// Components and layouts are designed to be design-system agnostic.
// They use semantic CSS variable references (e.g., 'hsl(var(--primary))')
// instead of hardcoded color values. This allows components to:
// 
// 1. Be exported/imported WITHOUT embedded design system data
// 2. Automatically adapt to any project's active design system
// 3. Be previewed with different design system presets in the builder
// 
// The design system is injected at RUNTIME, not stored with the component.
// See: DesignSystemPreset, ComponentExportSchema
// ================================

/**
 * Design System Variables - CSS custom properties for website styling
 * Colors must be in raw HSL format (e.g., "221 83% 53%")
 */
export interface DesignSystemVariables {
  colors: Record<string, string>;
  typography: Record<string, string>;
  spacing: Record<string, string>;
}

/**
 * Default Design System Values
 */
export const DEFAULT_DESIGN_SYSTEM: DesignSystemVariables = {
  colors: {
    '--background': '0 0% 100%',
    '--foreground': '222 47% 11%',
    '--primary': '221 83% 53%',
    '--primary-foreground': '210 40% 98%',
    '--secondary': '210 40% 96%',
    '--secondary-foreground': '222 47% 11%',
    '--muted': '210 40% 96%',
    '--muted-foreground': '215 16% 47%',
    '--accent': '210 40% 96%',
    '--accent-foreground': '222 47% 11%',
    '--destructive': '0 84% 60%',
    '--destructive-foreground': '210 40% 98%',
    '--success': '142 76% 36%',
    '--success-foreground': '355 100% 97%',
    '--card': '0 0% 100%',
    '--card-foreground': '222 47% 11%',
    '--border': '214 32% 91%',
    '--input': '214 32% 91%',
    '--ring': '221 83% 53%',
  },
  typography: {
    '--font-sans': 'Inter, sans-serif',
    '--font-mono': 'JetBrains Mono, monospace',
    '--font-heading': 'Inter, sans-serif',
    '--font-body': 'Inter, sans-serif',
    '--font-size-base': '1rem',
    '--font-size-sm': '0.875rem',
    '--font-size-lg': '1.125rem',
    '--font-size-xl': '1.25rem',
    '--font-size-2xl': '1.5rem',
  },
  spacing: {
    '--radius': '0.5rem',
    '--spacing-xs': '0.25rem',
    '--spacing-sm': '0.5rem',
    '--spacing-md': '1rem',
    '--spacing-lg': '1.5rem',
    '--spacing-xl': '2rem',
    '--spacing-2xl': '3rem',
  },
};

/**
 * Portable Component Export - NO design_system field
 * Components adapt to the active design system at runtime
 */
export interface ComponentExportSchema {
  name: string;
  slug: string;
  type: 'layout' | 'component';
  category?: string;
  description?: string;
  tags?: string[];
  root_node: import('@/types/builder').Node;
  // NOTE: design_system is intentionally EXCLUDED from exports
  // Components use semantic CSS variables that adapt to any design system
}

/**
 * Design System Preset - stored separately from components
 * Users can switch presets to preview components in different themes
 */
export interface DesignSystemPresetSchema {
  id: string;
  user_id: string | null;
  name: string;
  colors: Record<string, string>;
  typography: Record<string, string>;
  spacing: Record<string, string>;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Design System JSON Schema for validation
 */
export const DESIGN_SYSTEM_SCHEMA = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  title: 'DesignSystemVariables',
  description: 'CSS custom properties for the website visual design. Colors must be in raw HSL format.',
  type: 'object',
  required: ['colors', 'typography', 'spacing'],
  properties: {
    colors: {
      type: 'object',
      description: 'Color variables in raw HSL format (e.g., "221 83% 53%")',
      additionalProperties: { type: 'string' },
      properties: {
        '--background': { type: 'string', default: '0 0% 100%' },
        '--foreground': { type: 'string', default: '222 47% 11%' },
        '--primary': { type: 'string', default: '221 83% 53%' },
        '--primary-foreground': { type: 'string', default: '210 40% 98%' },
        '--secondary': { type: 'string', default: '210 40% 96%' },
        '--secondary-foreground': { type: 'string', default: '222 47% 11%' },
        '--muted': { type: 'string', default: '210 40% 96%' },
        '--muted-foreground': { type: 'string', default: '215 16% 47%' },
        '--accent': { type: 'string', default: '210 40% 96%' },
        '--accent-foreground': { type: 'string', default: '222 47% 11%' },
        '--destructive': { type: 'string', default: '0 84% 60%' },
        '--destructive-foreground': { type: 'string', default: '210 40% 98%' },
        '--success': { type: 'string', default: '142 76% 36%' },
        '--success-foreground': { type: 'string', default: '355 100% 97%' },
        '--card': { type: 'string', default: '0 0% 100%' },
        '--card-foreground': { type: 'string', default: '222 47% 11%' },
        '--border': { type: 'string', default: '214 32% 91%' },
        '--input': { type: 'string', default: '214 32% 91%' },
        '--ring': { type: 'string', default: '221 83% 53%' },
      },
    },
    typography: {
      type: 'object',
      description: 'Font family and size variables',
      additionalProperties: { type: 'string' },
      properties: {
        '--font-sans': { type: 'string', default: 'Inter, sans-serif' },
        '--font-mono': { type: 'string', default: 'JetBrains Mono, monospace' },
        '--font-heading': { type: 'string', default: 'Inter, sans-serif' },
        '--font-body': { type: 'string', default: 'Inter, sans-serif' },
        '--font-size-base': { type: 'string', default: '1rem' },
        '--font-size-sm': { type: 'string', default: '0.875rem' },
        '--font-size-lg': { type: 'string', default: '1.125rem' },
        '--font-size-xl': { type: 'string', default: '1.25rem' },
        '--font-size-2xl': { type: 'string', default: '1.5rem' },
      },
    },
    spacing: {
      type: 'object',
      description: 'Spacing and layout variables',
      additionalProperties: { type: 'string' },
      properties: {
        '--radius': { type: 'string', default: '0.5rem' },
        '--spacing-xs': { type: 'string', default: '0.25rem' },
        '--spacing-sm': { type: 'string', default: '0.5rem' },
        '--spacing-md': { type: 'string', default: '1rem' },
        '--spacing-lg': { type: 'string', default: '1.5rem' },
        '--spacing-xl': { type: 'string', default: '2rem' },
        '--spacing-2xl': { type: 'string', default: '3rem' },
      },
    },
  },
} as const;

/**
 * Component Export JSON Schema - design system agnostic
 */
export const COMPONENT_EXPORT_SCHEMA = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  title: 'ComponentExport',
  description: 'Portable component structure WITHOUT embedded design system. Components use semantic CSS variable references (e.g., hsl(var(--primary))) and adapt to the active design system at runtime.',
  type: 'object',
  required: ['name', 'slug', 'type', 'root_node'],
  properties: {
    name: { type: 'string', description: 'Component display name' },
    slug: { type: 'string', description: 'URL-friendly identifier' },
    type: { type: 'string', enum: ['layout', 'component'], description: 'Classification' },
    category: { type: 'string', description: 'Optional category for organization' },
    description: { type: 'string', description: 'Optional description' },
    tags: { type: 'array', items: { type: 'string' }, description: 'Optional tags' },
    root_node: { $ref: '#/definitions/Node', description: 'The node tree structure' },
  },
  // NOTE: design_system is NOT included - components are design system agnostic
  additionalProperties: false,
  definitions: {
    // Node definition would reference PAGE_STRUCTURE_SCHEMA definitions
  },
} as const;

/**
 * Page Structure JSON Schema for validation
 */
export const PAGE_STRUCTURE_SCHEMA = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  title: 'PageStructure',
  description: 'Complete page structure for the website builder',
  type: 'object',
  required: ['id', 'websiteId', 'name', 'slug', 'rootNode', 'createdAt', 'updatedAt'],
  properties: {
    id: { type: 'string', format: 'uuid' },
    websiteId: { type: 'string' },
    name: { type: 'string' },
    slug: { type: 'string' },
    rootNode: { $ref: '#/definitions/Node' },
    seo: { $ref: '#/definitions/SEO' },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
  definitions: {
    Breakpoint: {
      type: 'string',
      enum: ['desktop', 'tablet', 'mobile'],
    },
    NodeType: {
      type: 'string',
      enum: [
        'section', 'container', 'stack', 'grid', 'divider', 'spacer',
        'text', 'heading', 'richText', 'list',
        'image', 'video', 'audio', 'icon',
        'button', 'link', 'toggle',
        'form', 'input', 'textarea', 'select', 'checkbox', 'radio',
        'portal', 'repeater', 'conditional', 'animation',
        'navbar', 'accordion', 'carousel', 'hamburgerMenu',
      ],
    },
    LayoutProps: {
      type: 'object',
      properties: {
        display: { enum: ['block', 'flex', 'grid', 'inline', 'inline-block', 'none'] },
        flexDirection: { enum: ['row', 'column', 'row-reverse', 'column-reverse'] },
        justifyContent: { enum: ['flex-start', 'flex-end', 'center', 'space-between', 'space-around', 'space-evenly'] },
        alignItems: { enum: ['flex-start', 'flex-end', 'center', 'stretch', 'baseline'] },
        gap: { type: 'string' },
        padding: { type: 'string' },
        margin: { type: 'string' },
        width: { type: 'string' },
        height: { type: 'string' },
        minWidth: { type: 'string' },
        maxWidth: { type: 'string' },
        minHeight: { type: 'string' },
        maxHeight: { type: 'string' },
        gridTemplateColumns: { type: 'string' },
        gridTemplateRows: { type: 'string' },
        gridColumn: { type: 'string' },
        gridRow: { type: 'string' },
        position: { enum: ['static', 'relative', 'absolute', 'fixed', 'sticky'] },
        top: { type: 'string' },
        right: { type: 'string' },
        bottom: { type: 'string' },
        left: { type: 'string' },
        zIndex: { type: 'number' },
        overflow: { enum: ['visible', 'hidden', 'scroll', 'auto'] },
      },
    },
    StyleProps: {
      type: 'object',
      properties: {
        backgroundColor: { type: 'string' },
        color: { type: 'string' },
        fontSize: { type: 'string' },
        fontWeight: { type: ['string', 'number'] },
        fontFamily: { type: 'string' },
        textAlign: { enum: ['left', 'center', 'right', 'justify'] },
        lineHeight: { type: 'string' },
        letterSpacing: { type: 'string' },
        textDecoration: { type: 'string' },
        textTransform: { enum: ['none', 'uppercase', 'lowercase', 'capitalize'] },
        borderRadius: { type: 'string' },
        border: { type: 'string' },
        borderTop: { type: 'string' },
        borderRight: { type: 'string' },
        borderBottom: { type: 'string' },
        borderLeft: { type: 'string' },
        boxShadow: { type: 'string' },
        opacity: { type: 'number', minimum: 0, maximum: 1 },
        cursor: { type: 'string' },
        transition: { type: 'string' },
        transform: { type: 'string' },
        backgroundImage: { type: 'string' },
        backgroundSize: { type: 'string' },
        backgroundPosition: { type: 'string' },
        backgroundRepeat: { type: 'string' },
        maxWidth: { type: 'string' },
        overflow: { enum: ['visible', 'hidden', 'scroll', 'auto'] },
        animation: { type: 'string' },
        animationName: { type: 'string' },
        animationDuration: { type: 'string' },
        animationTimingFunction: { type: 'string' },
        animationIterationCount: { type: 'string' },
        animationDirection: { type: 'string' },
        animationDelay: { type: 'string' },
        animationFillMode: { type: 'string' },
      },
    },
    ContentProps: {
      type: 'object',
      properties: {
        text: { type: 'string' },
        html: { type: 'string' },
        src: { type: 'string' },
        alt: { type: 'string' },
        href: { type: 'string' },
        target: { enum: ['_self', '_blank'] },
        placeholder: { type: 'string' },
        label: { type: 'string' },
        value: { type: 'string' },
        type: { type: 'string' },
        level: { type: 'integer', minimum: 1, maximum: 6 },
        dataSource: { type: 'string' },
        hamburgerIcon: { enum: ['menu', 'hamburger', 'dots', 'grid'] },
        hamburgerAnimation: { enum: ['none', 'rotate', 'morph', 'squeeze'] },
        sidebarPosition: { enum: ['left', 'right'] },
        sidebarWidth: { type: 'string' },
        sidebarAnimation: { enum: ['slide', 'fade', 'push', 'reveal'] },
        overlayOpacity: { type: 'number' },
      },
    },
    EventProps: {
      type: 'object',
      properties: {
        onClick: { type: 'string' },
        onHover: { type: 'string' },
        onSubmit: { type: 'string' },
        onChange: { type: 'string' },
      },
    },
    VisibilityProps: {
      type: 'object',
      properties: {
        visible: { type: 'boolean', default: true },
        condition: { type: 'string' },
        breakpoints: {
          type: 'array',
          items: { $ref: '#/definitions/Breakpoint' },
        },
      },
    },
    ResponsiveOverrides: {
      type: 'object',
      properties: {
        tablet: {
          allOf: [
            { $ref: '#/definitions/LayoutProps' },
            { $ref: '#/definitions/StyleProps' },
          ],
        },
        mobile: {
          allOf: [
            { $ref: '#/definitions/LayoutProps' },
            { $ref: '#/definitions/StyleProps' },
          ],
        },
      },
    },
    MetaProps: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        description: { type: 'string' },
        tags: { type: 'array', items: { type: 'string' } },
        locked: { type: 'boolean' },
        hidden: { type: 'boolean' },
      },
    },
    LibraryAnimation: {
      type: 'object',
      required: ['library', 'type', 'presetId'],
      properties: {
        library: { enum: ['gsap', 'aos', 'motion'] },
        type: { enum: ['text', 'scroll', 'hover', 'load', 'click', 'inView'] },
        presetId: { type: 'string' },
        options: { type: 'object' },
        breakpoints: {
          type: 'array',
          items: { $ref: '#/definitions/Breakpoint' },
        },
      },
    },
    KeyframeDefinition: {
      type: 'object',
      additionalProperties: {
        type: 'object',
        additionalProperties: { type: 'string' },
      },
    },
    Node: {
      type: 'object',
      required: ['id', 'nodeType'],
      properties: {
        id: { type: 'string' },
        nodeType: { $ref: '#/definitions/NodeType' },
        children: { type: 'array', items: { $ref: '#/definitions/Node' } },
        layout: { $ref: '#/definitions/LayoutProps' },
        style: { $ref: '#/definitions/StyleProps' },
        content: { $ref: '#/definitions/ContentProps' },
        events: { $ref: '#/definitions/EventProps' },
        visibility: { $ref: '#/definitions/VisibilityProps' },
        responsive: { $ref: '#/definitions/ResponsiveOverrides' },
        meta: { $ref: '#/definitions/MetaProps' },
        keyframes: {
          type: 'object',
          additionalProperties: { $ref: '#/definitions/KeyframeDefinition' },
        },
        className: { type: 'string' },
        animations: {
          type: 'array',
          items: { $ref: '#/definitions/LibraryAnimation' },
        },
      },
    },
    SEO: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        description: { type: 'string' },
        keywords: { type: 'array', items: { type: 'string' } },
        ogImage: { type: 'string' },
      },
    },
  },
} as const;

// Re-export core types from builder.ts for convenience
export type {
  PageStructure,
  Node,
  LayoutProps,
  StyleProps,
  ContentProps,
  EventProps,
  VisibilityProps,
  ResponsiveOverrides,
  MetaProps,
  LibraryAnimation,
  KeyframeDefinition,
  Breakpoint,
  NodeType,
  BreakpointConfig,
} from '@/types/builder';

export { DEFAULT_BREAKPOINTS } from '@/types/builder';
