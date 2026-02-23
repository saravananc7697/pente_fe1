import React, { useState, useCallback } from 'react';
import { ChevronRight, ChevronDown, GripVertical, Layers, MoreVertical, Plus, Trash2 } from 'lucide-react';
import { Node, NodeType, StructuralNodeType } from '@/types/builder';
import { useEditor } from '@/context/EditorContext';
import { useAnimationContext } from '@/context/AnimationContext';
import { validateDrop, canHaveChildren } from '@/utils/dragDropRules';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from '@/components/ui/button';
import ComponentPickerModal, { cloneNodeWithNewIds, extractAnimationPlugins } from './ComponentPickerModal';

// Structural node types that can have components inserted
const STRUCTURAL_NODE_TYPES: StructuralNodeType[] = ['section', 'container', 'stack', 'grid'];

interface LayerItemProps {
  node: Node;
  depth: number;
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  expandedNodes: Set<string>;
  draggedNodeId: string | null;
  draggedNodeType: NodeType | null;
  dropTarget: { nodeId: string; position: 'before' | 'after' | 'inside' } | null;
  onSelect: (nodeId: string) => void;
  onHover: (nodeId: string | null) => void;
  onToggleExpand: (nodeId: string) => void;
  onDragStart: (nodeId: string, nodeType: NodeType) => void;
  onDragEnd: () => void;
  onDragOver: (nodeId: string, position: 'before' | 'after' | 'inside') => void;
  onDrop: (targetNodeId: string, position: 'before' | 'after' | 'inside') => void;
  findNodeById: (nodeId: string) => Node | null;
  findParentNode: (nodeId: string) => Node | null;
  onInsertComponent: (parentNodeId: string) => void;
  onDeleteNode: (nodeId: string) => void;
  isRootNode?: boolean;
}

const getNodeIcon = (nodeType: NodeType): string => {
  const icons: Record<string, string> = {
    section: '📦',
    container: '📋',
    stack: '📚',
    grid: '🔲',
    text: '📝',
    heading: '🔤',
    image: '🖼️',
    button: '🔘',
    link: '🔗',
    form: '📑',
    input: '✏️',
    divider: '➖',
    spacer: '⬜',
    navbar: '🧭',
    accordion: '📂',
    carousel: '🎠',
  };
  return icons[nodeType] || '📄';
};

const LayerItem: React.FC<LayerItemProps> = ({
  node,
  depth,
  selectedNodeId,
  hoveredNodeId,
  expandedNodes,
  draggedNodeId,
  draggedNodeType,
  dropTarget,
  onSelect,
  onHover,
  onToggleExpand,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
  findNodeById,
  findParentNode,
  onInsertComponent,
  onDeleteNode,
  isRootNode = false,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = expandedNodes.has(node.id);
  const isSelected = selectedNodeId === node.id;
  const isHovered = hoveredNodeId === node.id;
  const isDragging = draggedNodeId === node.id;
  const canAcceptChildren = canHaveChildren(node.nodeType);
  const isStructural = STRUCTURAL_NODE_TYPES.includes(node.nodeType as StructuralNodeType);

  // Check if this is a valid drop target
  const isValidDropTarget = useCallback(() => {
    if (!draggedNodeId || !draggedNodeType || draggedNodeId === node.id) return false;
    
    const validation = validateDrop(
      draggedNodeType,
      node.nodeType,
      draggedNodeId,
      node.id,
      findNodeById
    );
    
    return validation.isValid;
  }, [draggedNodeId, draggedNodeType, node.id, node.nodeType, findNodeById]);

  const isDropTargetBefore = dropTarget?.nodeId === node.id && dropTarget?.position === 'before';
  const isDropTargetAfter = dropTarget?.nodeId === node.id && dropTarget?.position === 'after';
  const isDropTargetInside = dropTarget?.nodeId === node.id && dropTarget?.position === 'inside';

  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('application/node-id', node.id);
    e.dataTransfer.setData('application/node-type', node.nodeType);
    onDragStart(node.id, node.nodeType);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!draggedNodeId || draggedNodeId === node.id) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const height = rect.height;

    let position: 'before' | 'after' | 'inside';
    if (y < height * 0.25) {
      position = 'before';
    } else if (y > height * 0.75) {
      position = 'after';
    } else if (canAcceptChildren && isValidDropTarget()) {
      position = 'inside';
    } else if (y < height * 0.5) {
      position = 'before';
    } else {
      position = 'after';
    }

    onDragOver(node.id, position);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!dropTarget) return;
    onDrop(dropTarget.nodeId, dropTarget.position);
  };

  return (
    <div className={cn("select-none", isDragging && "opacity-40")}>
      {/* Drop indicator before */}
      {isDropTargetBefore && (
        <div className="h-0.5 bg-primary mx-2 rounded-full shadow-[0_0_8px_hsl(var(--primary))]" />
      )}
      
      <div
        className={cn(
          "group flex items-center gap-1 px-2 py-1.5 cursor-pointer rounded-sm transition-colors text-sm",
          isSelected && "bg-primary/20 text-primary",
          isHovered && !isSelected && "bg-accent/50",
          isDropTargetInside && "ring-2 ring-primary ring-inset bg-primary/10",
          isDragging && "cursor-grabbing"
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={() => onSelect(node.id)}
        onMouseEnter={() => onHover(node.id)}
        onMouseLeave={() => onHover(null)}
        draggable
        onDragStart={handleDragStart}
        onDragEnd={onDragEnd}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {/* Drag handle */}
        <GripVertical size={12} className="text-muted-foreground cursor-grab flex-shrink-0" />
        
        {/* Expand/collapse toggle */}
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(node.id);
            }}
            className="p-0.5 hover:bg-accent rounded"
          >
            {isExpanded ? (
              <ChevronDown size={12} />
            ) : (
              <ChevronRight size={12} />
            )}
          </button>
        ) : (
          <span className="w-4" />
        )}

        {/* Node icon */}
        <span className="text-xs">{getNodeIcon(node.nodeType)}</span>

        {/* Node name */}
        <span className="truncate flex-1 text-xs">
          {node.meta?.name || node.nodeType}
        </span>

        {/* Children count badge */}
        {hasChildren && (
          <span className="text-[10px] text-muted-foreground bg-muted px-1 rounded">
            {node.children?.length}
          </span>
        )}

        {/* Delete button - hidden for root nodes */}
        {!isRootNode && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDeleteNode(node.id);
            }}
            className="p-1 rounded hover:bg-destructive/20 transition-colors opacity-0 group-hover:opacity-100 text-destructive"
            title="Delete node"
          >
            <Trash2 size={12} />
          </button>
        )}

        {/* 3-dot menu for structural nodes */}
        {isStructural && (
          <Popover open={menuOpen} onOpenChange={setMenuOpen}>
            <PopoverTrigger asChild>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen(true);
                }}
                className="p-1 rounded hover:bg-accent/50 transition-colors opacity-0 group-hover:opacity-100"
                title="Node options"
              >
                <MoreVertical size={12} />
              </button>
            </PopoverTrigger>
            <PopoverContent 
              className="w-48 p-2" 
              align="start"
              onClick={(e) => e.stopPropagation()}
            >
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen(false);
                  onInsertComponent(node.id);
                }}
              >
                <Plus size={14} className="mr-2" />
                Insert Layout / Component
              </Button>
            </PopoverContent>
          </Popover>
        )}
      </div>

      {/* Drop indicator after */}
      {isDropTargetAfter && !hasChildren && (
        <div className="h-0.5 bg-primary mx-2 rounded-full shadow-[0_0_8px_hsl(var(--primary))]" />
      )}

      {/* Children */}
      {hasChildren && isExpanded && (
        <div>
          {node.children?.map((child) => (
            <LayerItem
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedNodeId={selectedNodeId}
              hoveredNodeId={hoveredNodeId}
              expandedNodes={expandedNodes}
              draggedNodeId={draggedNodeId}
              draggedNodeType={draggedNodeType}
              dropTarget={dropTarget}
              onSelect={onSelect}
              onHover={onHover}
              onToggleExpand={onToggleExpand}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onDragOver={onDragOver}
              onDrop={onDrop}
              findNodeById={findNodeById}
              findParentNode={findParentNode}
              onInsertComponent={onInsertComponent}
              onDeleteNode={onDeleteNode}
            />
          ))}
          {/* Drop indicator at end of children */}
          {isDropTargetAfter && hasChildren && (
            <div 
              className="h-0.5 bg-primary mx-2 rounded-full shadow-[0_0_8px_hsl(var(--primary))]" 
              style={{ marginLeft: `${(depth + 1) * 16 + 8}px` }}
            />
          )}
        </div>
      )}
    </div>
  );
};

export const LayersPanel: React.FC = () => {
  const { state, selectNode, hoverNode, moveNode, addNode, deleteNode } = useEditor();
  const { enabledPlugins, togglePlugin } = useAnimationContext();
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['root']));
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [draggedNodeType, setDraggedNodeType] = useState<NodeType | null>(null);
  const [dropTarget, setDropTarget] = useState<{ nodeId: string; position: 'before' | 'after' | 'inside' } | null>(null);
  const [componentPickerOpen, setComponentPickerOpen] = useState(false);
  const [insertTargetNodeId, setInsertTargetNodeId] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [nodeToDelete, setNodeToDelete] = useState<Node | null>(null);

  const rootNode = state.currentPage?.rootNode;

  // Find node by ID helper
  const findNodeById = useCallback((nodeId: string): Node | null => {
    if (!rootNode) return null;
    
    const search = (node: Node): Node | null => {
      if (node.id === nodeId) return node;
      if (node.children) {
        for (const child of node.children) {
          const found = search(child);
          if (found) return found;
        }
      }
      return null;
    };
    
    return search(rootNode);
  }, [rootNode]);

  // Find parent of a node
  const findParentNode = useCallback((nodeId: string): Node | null => {
    if (!rootNode) return null;
    
    const search = (node: Node, parent: Node | null = null): Node | null => {
      if (node.id === nodeId) return parent;
      if (node.children) {
        for (const child of node.children) {
          const found = search(child, node);
          if (found) return found;
        }
      }
      return null;
    };
    
    return search(rootNode);
  }, [rootNode]);

  const handleToggleExpand = useCallback((nodeId: string) => {
    setExpandedNodes(prev => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  }, []);

  const handleDragStart = useCallback((nodeId: string, nodeType: NodeType) => {
    setDraggedNodeId(nodeId);
    setDraggedNodeType(nodeType);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedNodeId(null);
    setDraggedNodeType(null);
    setDropTarget(null);
  }, []);

  const handleDragOver = useCallback((nodeId: string, position: 'before' | 'after' | 'inside') => {
    setDropTarget({ nodeId, position });
  }, []);

  const handleDrop = useCallback((targetNodeId: string, position: 'before' | 'after' | 'inside') => {
    if (!draggedNodeId || !draggedNodeType) return;

    const targetNode = findNodeById(targetNodeId);
    if (!targetNode) return;

    let newParentId: string;
    let insertIndex: number;

    if (position === 'inside') {
      // Validate drop inside target
      const validation = validateDrop(draggedNodeType, targetNode.nodeType, draggedNodeId, targetNodeId, findNodeById);
      if (!validation.isValid) {
        toast.error(validation.errorMessage || 'Invalid drop location');
        handleDragEnd();
        return;
      }
      newParentId = targetNodeId;
      insertIndex = targetNode.children?.length || 0;
    } else {
      // Drop before/after - find parent of target
      const parentNode = findParentNode(targetNodeId);
      if (!parentNode) {
        toast.error('Cannot drop at root level');
        handleDragEnd();
        return;
      }

      // Validate drop inside parent
      const validation = validateDrop(draggedNodeType, parentNode.nodeType, draggedNodeId, parentNode.id, findNodeById);
      if (!validation.isValid) {
        toast.error(validation.errorMessage || 'Invalid drop location');
        handleDragEnd();
        return;
      }

      newParentId = parentNode.id;
      const siblingIndex = parentNode.children?.findIndex(c => c.id === targetNodeId) || 0;
      insertIndex = position === 'before' ? siblingIndex : siblingIndex + 1;
    }

    moveNode(draggedNodeId, newParentId, insertIndex);
    handleDragEnd();
    toast.success('Element moved');
  }, [draggedNodeId, draggedNodeType, findNodeById, findParentNode, moveNode, handleDragEnd]);

  // Handle opening the component picker
  const handleInsertComponent = useCallback((parentNodeId: string) => {
    setInsertTargetNodeId(parentNodeId);
    setComponentPickerOpen(true);
  }, []);

  // Handle selecting a component from the picker
  const handleSelectComponent = useCallback((component: { 
    root_node: Node; 
    design_system?: Record<string, any> | null;
  }) => {
    if (!insertTargetNodeId) return;

    // Clone the component's node tree with new IDs
    const clonedNode = cloneNodeWithNewIds(component.root_node);

    // Extract animation plugins used in the component
    const usedPlugins = extractAnimationPlugins(component.root_node);

    // Enable any animation plugins that the component uses
    usedPlugins.forEach(plugin => {
      if (!enabledPlugins[plugin]) {
        togglePlugin(plugin, true);
        toast.success(`Enabled ${plugin.toUpperCase()} plugin for animations`);
      }
    });

    // Add the cloned node to the target parent
    addNode(insertTargetNodeId, clonedNode);

    // Expand the parent so the new node is visible
    setExpandedNodes(prev => {
      const next = new Set(prev);
      next.add(insertTargetNodeId);
      return next;
    });

    toast.success('Component inserted');
    setInsertTargetNodeId(null);
  }, [insertTargetNodeId, addNode, enabledPlugins, togglePlugin]);

  if (!rootNode) {
    return (
      <div className="p-4 text-muted-foreground text-sm">
        No page loaded
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border">
        <Layers size={14} className="text-muted-foreground" />
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Layers</span>
      </div>
      
      <div className="flex-1 overflow-y-auto py-1">
        <LayerItem
          node={rootNode}
          depth={0}
          selectedNodeId={state.selectedNodeId}
          hoveredNodeId={state.hoveredNodeId}
          expandedNodes={expandedNodes}
          draggedNodeId={draggedNodeId}
          draggedNodeType={draggedNodeType}
          dropTarget={dropTarget}
          onSelect={selectNode}
          onHover={hoverNode}
          onToggleExpand={handleToggleExpand}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          findNodeById={findNodeById}
          findParentNode={findParentNode}
          onInsertComponent={handleInsertComponent}
          onDeleteNode={(nodeId) => {
            const node = findNodeById(nodeId);
            if (node && node.children && node.children.length > 0) {
              setNodeToDelete(node);
              setDeleteConfirmOpen(true);
            } else {
              deleteNode(nodeId);
              toast.success('Node deleted');
            }
          }}
          isRootNode
        />
      </div>

      <ComponentPickerModal
        isOpen={componentPickerOpen}
        onClose={() => {
          setComponentPickerOpen(false);
          setInsertTargetNodeId(null);
        }}
        onSelect={handleSelectComponent}
      />

      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete node with children?</AlertDialogTitle>
            <AlertDialogDescription>
              This node contains {nodeToDelete?.children?.length} child element{(nodeToDelete?.children?.length || 0) > 1 ? 's' : ''}. 
              Deleting it will also remove all nested elements. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (nodeToDelete) {
                  deleteNode(nodeToDelete.id);
                  toast.success('Node and children deleted');
                }
                setNodeToDelete(null);
              }}
            >
              Delete All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default LayersPanel;
