import { NodeType } from '@/types/builder';

/**
 * Defines which node types can contain which children
 * Based on HTML semantics and common web patterns
 */

// Node types that are "containers" - can hold other structural elements
const containerTypes: NodeType[] = [
  'section', 'container', 'stack', 'grid', 'form', 'accordion', 'carousel', 'navbar', 'hamburgerMenu'
];

// Node types that can only contain "phrasing" content (inline elements, text, images)
const phrasingOnlyTypes: NodeType[] = [
  'button', 'link', 'heading'
];

// Node types that cannot have any children (void elements)
const voidTypes: NodeType[] = [
  'image', 'video', 'audio', 'icon', 'divider', 'spacer',
  'input', 'textarea', 'select', 'checkbox', 'radio',
  'toggle', 'richText', 'list', 'text'
];

// Node types considered "phrasing" content (can go inside phrasing-only parents)
const phrasingContent: NodeType[] = [
  'text', 'image', 'icon'
];

// Structural/block elements that should NOT go inside phrasing-only parents
const blockTypes: NodeType[] = [
  'section', 'container', 'stack', 'grid', 'form', 'accordion', 'carousel',
  'navbar', 'divider', 'spacer'
];

// Map of node types to their display names for error messages
const nodeTypeDisplayNames: Record<string, string> = {
  section: 'Section',
  container: 'Container',
  stack: 'Stack',
  grid: 'Grid',
  form: 'Form',
  accordion: 'Accordion',
  carousel: 'Carousel',
  navbar: 'Navigation',
  hamburgerMenu: 'Hamburger Menu',
  text: 'Text',
  heading: 'Heading',
  image: 'Image',
  video: 'Video',
  audio: 'Audio',
  icon: 'Icon',
  button: 'Button',
  link: 'Link',
  input: 'Input',
  textarea: 'Textarea',
  select: 'Select',
  checkbox: 'Checkbox',
  radio: 'Radio',
  toggle: 'Toggle',
  divider: 'Divider',
  spacer: 'Spacer',
  richText: 'Rich Text',
  list: 'List',
  portal: 'Portal',
  repeater: 'Repeater',
  conditional: 'Conditional',
  animation: 'Animation',
};

/**
 * Check if a node type can accept children
 */
export function canHaveChildren(nodeType: NodeType): boolean {
  return !voidTypes.includes(nodeType);
}

/**
 * Check if a child node type can be placed inside a parent node type
 */
export function canAcceptChild(parentType: NodeType, childType: NodeType): boolean {
  // Void elements cannot have children
  if (voidTypes.includes(parentType)) {
    return false;
  }

  // Phrasing-only parents can only accept phrasing content
  if (phrasingOnlyTypes.includes(parentType)) {
    return phrasingContent.includes(childType);
  }

  // Container types can accept most things
  if (containerTypes.includes(parentType)) {
    return true;
  }

  // Default: allow (for custom/unknown types)
  return true;
}

/**
 * Get a human-readable reason why a drop is not allowed
 */
export function getDropErrorMessage(parentType: NodeType, childType: NodeType): string | null {
  const parentName = nodeTypeDisplayNames[parentType] || parentType;
  const childName = nodeTypeDisplayNames[childType] || childType;

  if (voidTypes.includes(parentType)) {
    return `${parentName} cannot contain any child elements`;
  }

  if (phrasingOnlyTypes.includes(parentType) && !phrasingContent.includes(childType)) {
    return `${parentName} can only contain inline content like text, images, or icons. ${childName} is a block-level element.`;
  }

  return null;
}

/**
 * Get list of valid parent types for a given child type
 */
export function getValidParentTypes(childType: NodeType): NodeType[] {
  const validParents: NodeType[] = [];

  // All container types can accept any child
  validParents.push(...containerTypes);

  // If child is phrasing content, it can also go in phrasing-only parents
  if (phrasingContent.includes(childType)) {
    validParents.push(...phrasingOnlyTypes);
  }

  return validParents;
}

/**
 * Check if moving a node would create a circular reference
 * (i.e., trying to drop a parent into one of its descendants)
 */
export function wouldCreateCircularReference(
  draggedNodeId: string,
  targetParentId: string,
  findNodeById: (id: string) => { children?: { id: string }[] } | null
): boolean {
  // Check if target is a descendant of dragged node
  const checkDescendants = (nodeId: string): boolean => {
    const node = findNodeById(nodeId);
    if (!node || !node.children) return false;
    
    for (const child of node.children) {
      if (child.id === targetParentId) return true;
      if (checkDescendants(child.id)) return true;
    }
    return false;
  };

  return checkDescendants(draggedNodeId);
}

/**
 * Validate a drop operation
 */
export interface DropValidation {
  isValid: boolean;
  errorMessage: string | null;
}

export function validateDrop(
  draggedNodeType: NodeType,
  targetParentType: NodeType,
  draggedNodeId: string,
  targetParentId: string,
  findNodeById?: (id: string) => { children?: { id: string }[] } | null
): DropValidation {
  // Can't drop on self
  if (draggedNodeId === targetParentId) {
    return { isValid: false, errorMessage: 'Cannot drop element onto itself' };
  }

  // Check circular reference
  if (findNodeById && wouldCreateCircularReference(draggedNodeId, targetParentId, findNodeById)) {
    return { isValid: false, errorMessage: 'Cannot drop a parent element into its own child' };
  }

  // Check HTML nesting rules
  if (!canAcceptChild(targetParentType, draggedNodeType)) {
    const errorMessage = getDropErrorMessage(targetParentType, draggedNodeType);
    return { isValid: false, errorMessage };
  }

  return { isValid: true, errorMessage: null };
}

/**
 * Get suggestions for valid drop locations
 */
export function getDropSuggestions(draggedNodeType: NodeType): string[] {
  const validParents = getValidParentTypes(draggedNodeType);
  return validParents.map(type => nodeTypeDisplayNames[type] || type);
}
