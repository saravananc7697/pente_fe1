// ================================
// CORE DATA TYPES - Website Builder
// ================================

// Breakpoint types
export type Breakpoint = 'desktop' | 'tablet' | 'mobile';

// Node types supported by the renderer
// Structural Nodes
export type StructuralNodeType = 'section' | 'container' | 'stack' | 'grid' | 'divider' | 'spacer';
// Content Nodes
export type ContentNodeType = 'text' | 'heading' | 'richText' | 'list';
// Media Nodes
export type MediaNodeType = 'image' | 'video' | 'audio' | 'icon';
// Interactive Nodes
export type InteractiveNodeType = 'button' | 'link' | 'toggle';
// Form Nodes
export type FormNodeType = 'form' | 'input' | 'textarea' | 'select' | 'checkbox' | 'radio';
// Utility / Advanced Nodes
export type UtilityNodeType = 'portal' | 'repeater' | 'conditional' | 'animation';
// Extra Nodes
export type ExtraNodeType = 'navbar' | 'accordion' | 'carousel' | 'hamburgerMenu';

export type NodeType = 
  | StructuralNodeType 
  | ContentNodeType 
  | MediaNodeType 
  | InteractiveNodeType 
  | FormNodeType 
  | UtilityNodeType
  | ExtraNodeType;

// Layout properties
export interface LayoutProps {
  display?: 'block' | 'flex' | 'grid' | 'inline' | 'inline-block' | 'none';
  flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
  justifyContent?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly';
  alignItems?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline';
  gap?: string;
  padding?: string;
  margin?: string;
  width?: string;
  height?: string;
  minWidth?: string;
  maxWidth?: string;
  minHeight?: string;
  maxHeight?: string;
  gridTemplateColumns?: string;
  gridTemplateRows?: string;
  gridColumn?: string;
  gridRow?: string;
  position?: 'static' | 'relative' | 'absolute' | 'fixed' | 'sticky';
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
  zIndex?: number;
  overflow?: 'visible' | 'hidden' | 'scroll' | 'auto';
}

// Style properties
export interface StyleProps {
  backgroundColor?: string;
  backgroundAttachment?: string;
  color?: string;
  fontSize?: string;
  fontWeight?: string | number;
  fontFamily?: string;
  textAlign?: "left" | "center" | "right" | "justify";
  whiteSpace?: string;
  wordBreak?: string;
  textOverflow?: string;
  lineHeight?: string;
  letterSpacing?: string;
  textDecoration?: string;
  textTransform?: "none" | "uppercase" | "lowercase" | "capitalize";
  borderRadius?: string;
  border?: string;
  borderTop?: string;
  borderRight?: string;
  borderBottom?: string;
  borderLeft?: string;
  boxShadow?: string;
  opacity?: number;
  cursor?: string;
  transition?: string;
  transform?: string;
  backgroundImage?: string;
  backgroundSize?: string;
  maxWidth?: string;
  backgroundPosition?: string;
  backgroundRepeat?: string;
  overflow?: "visible" | "hidden" | "scroll" | "auto";
  overflowX?: "visible" | "hidden" | "scroll" | "auto";
  overflowY?: "visible" | "hidden" | "scroll" | "auto";
  objectFit?: string;
  objectPosition?: string;
  animation?: string;
  animationName?: string;
  animationDuration?: string;
  animationTimingFunction?: string;
  animationIterationCount?: string;
  animationDirection?: string;
  animationDelay?: string;
  animationFillMode?: string;
}

// Content properties (varies by node type)
export interface ContentProps {
  text?: string;
  html?: string;
  src?: string;
  alt?: string;
  href?: string;
  target?: '_self' | '_blank';
  placeholder?: string;
  label?: string;
  value?: string;
  type?: string;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  // For repeater
  dataSource?: string;
  itemTemplate?: Node;
  // For hamburger menu
  hamburgerIcon?: 'menu' | 'hamburger' | 'dots' | 'grid';
  hamburgerAnimation?: 'none' | 'rotate' | 'morph' | 'squeeze';
  sidebarPosition?: 'left' | 'right';
  sidebarWidth?: string;
  sidebarAnimation?: 'slide' | 'fade' | 'push' | 'reveal';
  overlayOpacity?: number | string;
  /** Alias used by some editors for hamburgerIcon */
  iconStyle?: 'default' | 'dots' | 'grid' | 'menu' | 'hamburger';
  /** Alias used by some editors for sidebarPosition */
  menuPosition?: 'left' | 'right' | 'top' | 'bottom';
}

// Event handlers
export interface EventProps {
  onClick?: string;
  onHover?: string;
  onSubmit?: string;
  onChange?: string;
}

// Visibility conditions
export interface VisibilityProps {
  visible?: boolean;
  condition?: string;
  breakpoints?: Breakpoint[];
}

// Responsive overrides - can override layout and style per breakpoint
export interface ResponsiveOverrides {
  tablet?: Partial<LayoutProps & StyleProps>;
  mobile?: Partial<LayoutProps & StyleProps>;
}

// Metadata
export interface MetaProps {
  name?: string;
  description?: string;
  tags?: string[];
  locked?: boolean;
  hidden?: boolean;
}

// Keyframe definition for animations
export interface KeyframeStep {
  [property: string]: string;
}

export interface KeyframeDefinition {
  [percentage: string]: KeyframeStep;
}

// ================================
// LIBRARY ANIMATION TYPES
// ================================
export type AnimationLibrary = 'gsap' | 'aos' | 'motion';
export type AnimationType = 'text' | 'scroll' | 'hover' | 'load' | 'click' | 'inView';

export interface LibraryAnimation {
  library: AnimationLibrary;
  type: AnimationType;
  presetId: string;
  options?: Record<string, any>;
  /** Breakpoints where this animation should apply (defaults to all if not specified) */
  breakpoints?: Breakpoint[];
}

// ================================
// BASE NODE INTERFACE
// ================================
export interface Node {
  id: string;
  nodeType: NodeType;
  children?: Node[];
  layout?: LayoutProps;
  style?: StyleProps;
  content?: ContentProps;
  events?: EventProps;
  visibility?: VisibilityProps;
  responsive?: ResponsiveOverrides;
  meta?: MetaProps;
  /** Custom CSS keyframes for this node's animations */
  keyframes?: Record<string, KeyframeDefinition>;
  /** User-defined CSS class names (e.g., Tailwind utilities or custom classes) */
  className?: string;
  /** Library-based animations (GSAP, AOS, Motion.dev) */
  animations?: LibraryAnimation[];
}

// ================================
// PAGE STRUCTURE
// ================================
export interface PageStructure {
  id: string;
  websiteId: string;
  name: string;
  slug: string;
  rootNode: Node;
  seo?: {
    title?: string;
    description?: string;
    keywords?: string[];
    ogImage?: string;
  };
  createdAt: string;
  updatedAt: string;
}

// ================================
// CONTENT DOCUMENT
// ================================
export interface ContentDocument {
  id: string;
  pageId: string;
  bindings: Record<string, ContentBinding>;
  createdAt: string;
  updatedAt: string;
}

export interface ContentBinding {
  nodeId: string;
  field: string;
  value: unknown;
}

// ================================
// WEBSITE
// ================================
export interface Website {
  id: string;
  name: string;
  description?: string;
  domain?: string;
  defaultPageId?: string;
  designSystemId?: string;
  status: 'draft' | 'published' | 'archived';
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

// ================================
// PAGE VERSION (for versioning)
// ================================
export interface PageVersion {
  id: string;
  pageId: string;
  versionNumber: number;
  snapshot: PageStructure;
  contentSnapshot?: ContentDocument;
  message?: string;
  createdAt: string;
  createdBy?: string;
}

// ================================
// TEMPLATE
// ================================
export interface Template {
  id: string;
  name: string;
  description?: string;
  category: string;
  thumbnail?: string;
  pageStructure: Omit<PageStructure, 'id' | 'websiteId' | 'createdAt' | 'updatedAt'>;
  defaultContent?: Omit<ContentDocument, 'id' | 'pageId' | 'createdAt' | 'updatedAt'>;
  tags?: string[];
  createdAt: string;
}

// ================================
// DESIGN SYSTEM
// ================================
export interface DesignSystem {
  id: string;
  name: string;
  colors: Record<string, string>;
  fonts: {
    heading: string;
    body: string;
    mono?: string;
  };
  spacing: Record<string, string>;
  borderRadius: Record<string, string>;
  shadows: Record<string, string>;
  breakpoints: {
    tablet: number;
    mobile: number;
  };
  createdAt: string;
  updatedAt: string;
}

// Breakpoint configuration
export interface BreakpointConfig {
  desktop: number;
  tablet: number;
  mobile: number;
}

export const DEFAULT_BREAKPOINTS: BreakpointConfig = {
  desktop: 1280,
  tablet: 768,
  mobile: 375,
};

// ================================
// COMPONENT BUILDER TYPES
// ================================

// Component type classification
export type ComponentClassification = 'layout' | 'component';

// Component Design System - portable design tokens for components
export interface ComponentDesignSystem {
  colors: Record<string, string>;
  typography: Record<string, string>;
  spacing: Record<string, string>;
}

// Design System Preset - stored in design_system_presets table
export interface DesignSystemPreset {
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

// Component metadata (matches database schema)
export interface ComponentRecord {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  description?: string;
  type: ComponentClassification;
  category?: string;
  thumbnail_url?: string;
  tags?: string[];
  root_node: Node;
  design_system?: ComponentDesignSystem;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

// Component Builder state
export interface ComponentBuilderState {
  currentComponent: ComponentRecord | null;
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  breakpoint: Breakpoint;
  breakpointConfig: BreakpointConfig;
  isPreviewMode: boolean;
  isDirty: boolean;
  history: {
    past: Node[];
    future: Node[];
  };
  // Design system presets (decoupled from component)
  activeDesignSystem: ComponentDesignSystem | null;
  presets: DesignSystemPreset[];
  selectedPresetId: string | null;
}

// ================================
// DATABASE ENTITY RECORDS
// ================================

/** Design system stored in the design_systems table */
export interface DesignSystemRecord {
  id: string;
  project_id: string;
  name: string;
  colors: Record<string, string>;
  typography: Record<string, string>;
  spacing: Record<string, string>;
  is_active: boolean;
  user_id: string | null;
  created_at: string;
  updated_at: string;
}

/** Page structure stored in the page_structures table */
export interface PageStructureRecord {
  id: string;
  page_id: string;
  root_node: Node;
  version: number;
  is_published: boolean;
  user_id: string | null;
  created_at: string;
  updated_at: string;
}

// ================================
// EDITOR STATE
// ================================
export interface EditorState {
  currentWebsite: Website | null;
  currentPage: PageStructure | null;
  currentContent: ContentDocument | null;
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  breakpoint: Breakpoint;
  breakpointConfig: BreakpointConfig;
  isPreviewMode: boolean;
  isDirty: boolean;
  history: {
    past: PageStructure[];
    future: PageStructure[];
  };
}

// ================================
// EDITOR ACTIONS
// ================================
export type EditorAction =
  | { type: 'SET_WEBSITE'; payload: Website }
  | { type: 'SET_PAGE'; payload: PageStructure }
  | { type: 'SET_CONTENT'; payload: ContentDocument }
  | { type: 'SELECT_NODE'; payload: string | null }
  | { type: 'HOVER_NODE'; payload: string | null }
  | { type: 'SET_BREAKPOINT'; payload: Breakpoint }
  | { type: 'SET_BREAKPOINT_CONFIG'; payload: BreakpointConfig }
  | { type: 'TOGGLE_PREVIEW' }
  | { type: 'UPDATE_NODE'; payload: { nodeId: string; updates: Partial<Node> } }
  | { type: 'ADD_NODE'; payload: { parentId: string; node: Node; index?: number } }
  | { type: 'DELETE_NODE'; payload: string }
  | { type: 'MOVE_NODE'; payload: { nodeId: string; newParentId: string; index: number } }
  | { type: 'REORDER_CHILDREN'; payload: { parentId: string; fromIndex: number; toIndex: number } }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'MARK_CLEAN' };
