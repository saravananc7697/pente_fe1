import React, { useState } from 'react';
import { MoreVertical } from 'lucide-react';
import { Node, ContentNodeType, MediaNodeType, StructuralNodeType } from '@/types/builder';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { ChildrenMode } from '@/hooks/useAIContent';

export type { ChildrenMode };

interface NodeMenuProps {
  node: Node;
  onOpenAIContentModal: (node: Node, childrenMode?: ChildrenMode) => void;
  isAIEnabled: boolean;
  onToggleAI: (enabled: boolean, childrenMode?: ChildrenMode) => void;
}

// Content and Media node types
const CONTENT_NODE_TYPES: ContentNodeType[] = ['text', 'heading', 'richText', 'list'];
const MEDIA_NODE_TYPES: MediaNodeType[] = ['image', 'video', 'audio', 'icon'];
const STRUCTURAL_NODE_TYPES: StructuralNodeType[] = ['section', 'container', 'stack', 'grid', 'divider', 'spacer'];

/**
 * Check if a node is a content or media node
 */
export function isContentOrMediaNode(node: Node): boolean {
  return (
    CONTENT_NODE_TYPES.includes(node.nodeType as ContentNodeType) ||
    MEDIA_NODE_TYPES.includes(node.nodeType as MediaNodeType)
  );
}

/**
 * Check if a node is a structural node
 */
export function isStructuralNode(node: Node): boolean {
  return STRUCTURAL_NODE_TYPES.includes(node.nodeType as StructuralNodeType);
}

/**
 * Check if a node or any of its children is a content or media node
 */
export function hasContentOrMediaNodes(node: Node): boolean {
  if (isContentOrMediaNode(node)) {
    return true;
  }
  
  if (node.children) {
    return node.children.some(child => hasContentOrMediaNodes(child));
  }
  
  return false;
}

/**
 * Check if a structural node has children that could be similar/repetitive
 */
export function hasMultipleChildren(node: Node): boolean {
  return isStructuralNode(node) && (node.children?.length ?? 0) > 1;
}

/**
 * Get all content and media nodes from a node tree
 */
export function getContentAndMediaNodes(node: Node): Node[] {
  const nodes: Node[] = [];
  
  if (isContentOrMediaNode(node)) {
    nodes.push(node);
  }
  
  if (node.children) {
    node.children.forEach(child => {
      nodes.push(...getContentAndMediaNodes(child));
    });
  }
  
  return nodes;
}

/**
 * Get the first child's content and media nodes (for similar mode)
 */
export function getFirstChildContentNodes(node: Node): Node[] {
  if (!node.children || node.children.length === 0) {
    return getContentAndMediaNodes(node);
  }
  return getContentAndMediaNodes(node.children[0]);
}

export const NodeMenu: React.FC<NodeMenuProps> = ({
  node,
  onOpenAIContentModal,
  isAIEnabled,
  onToggleAI,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [childrenMode, setChildrenMode] = useState<ChildrenMode>('similar');
  const [showModeSelection, setShowModeSelection] = useState(false);
  
  const canEnableAI = hasContentOrMediaNodes(node);
  const isStructural = isStructuralNode(node);
  const hasChildren = hasMultipleChildren(node);
  
  const handleCheckboxChange = (checked: boolean) => {
    if (checked && isStructural && hasChildren) {
      // Show mode selection for structural elements with multiple children
      setShowModeSelection(true);
    } else {
      setShowModeSelection(false);
      onToggleAI(checked);
    }
  };
  
  const handleModeConfirm = () => {
    onToggleAI(true, childrenMode);
    setShowModeSelection(false);
  };
  
  const handleOpenContentModal = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
    onOpenAIContentModal(node, isStructural && hasChildren ? childrenMode : undefined);
  };
  
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(true);
          }}
          className="p-1 rounded hover:bg-accent/50 transition-colors"
          title="Node options"
        >
          <MoreVertical size={14} />
        </button>
      </PopoverTrigger>
      <PopoverContent 
        className="w-72 p-3" 
        align="start"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id={`ai-generate-${node.id}`}
              checked={isAIEnabled || showModeSelection}
              onCheckedChange={handleCheckboxChange}
              disabled={!canEnableAI}
            />
            <Label 
              htmlFor={`ai-generate-${node.id}`}
              className={!canEnableAI ? 'text-muted-foreground cursor-not-allowed' : 'cursor-pointer'}
            >
              Generate Content with AI
            </Label>
          </div>
          
          {/* Mode selection for structural elements with children */}
          {showModeSelection && isStructural && hasChildren && (
            <div className="pl-6 space-y-3 border-l-2 border-primary/20 ml-2">
              <p className="text-xs text-muted-foreground">
                Are the child nodes similar (repetitive) or all unique?
              </p>
              <RadioGroup
                value={childrenMode}
                onValueChange={(value) => setChildrenMode(value as ChildrenMode)}
                className="space-y-2"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="similar" id={`similar-${node.id}`} />
                  <Label htmlFor={`similar-${node.id}`} className="text-sm cursor-pointer">
                    Similar & Repetitive
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="unique" id={`unique-${node.id}`} />
                  <Label htmlFor={`unique-${node.id}`} className="text-sm cursor-pointer">
                    All Unique Nodes
                  </Label>
                </div>
              </RadioGroup>
              <Button size="sm" onClick={handleModeConfirm} className="w-full">
                Confirm
              </Button>
            </div>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            disabled={!isAIEnabled}
            onClick={handleOpenContentModal}
          >
            Content for AI Generation
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NodeMenu;
