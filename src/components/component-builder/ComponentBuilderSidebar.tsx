import React, { useState, useCallback } from 'react';
import { useComponentBuilder } from '@/context/ComponentBuilderContext';
import { Node, NodeType } from '@/types/builder';
import { createEmptyNode } from '@/types/sampleData';
import { 
  ChevronRight, 
  ChevronDown, 
  Layout, 
  Type, 
  Image, 
  Square, 
  Columns, 
  Grid3X3,
  MousePointer,
  Minus,
  GripVertical,
  Heading1,
  FileText,
  List,
  Video,
  Music,
  Star,
  Link,
  ToggleLeft,
  FormInput,
  TextCursorInput,
  AlignLeft,
  ChevronDown as SelectIcon,
  CheckSquare,
  Circle,
  Layers,
  RefreshCw,
  GitBranch,
  Sparkles,
  MoveVertical,
  PanelLeftClose,
  PanelLeft,
  Navigation,
  ChevronsUpDown,
  GalleryHorizontal,
  LayoutList,
  Box,
  Menu,
  Palette,
  Plug,
  Import,
  Trash2
} from 'lucide-react';
import { ComponentDesignSystemPanel } from './ComponentDesignSystemPanel';
import { ComponentPluginsPanel } from '@/components/component-builder/ComponentPluginsPanel';
import { ImportJsonModal } from '@/components/component-builder/ImportJsonModal';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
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
import { validateDrop, canHaveChildren } from '@/utils/dragDropRules';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// Macro sidebar sections
type MacroSection = 'structure' | 'elements' | 'design' | 'plugins';

// Node type icons organized by category (same as project builder)
const nodeTypeIcons: Record<string, React.ReactNode> = {
  // Structural
  section: <Layout size={16} />,
  container: <Square size={16} />,
  stack: <Columns size={16} />,
  grid: <Grid3X3 size={16} />,
  divider: <Minus size={16} />,
  spacer: <MoveVertical size={16} />,
  // Content
  heading: <Heading1 size={16} />,
  text: <Type size={16} />,
  richText: <FileText size={16} />,
  list: <List size={16} />,
  // Media
  image: <Image size={16} />,
  video: <Video size={16} />,
  audio: <Music size={16} />,
  icon: <Star size={16} />,
  // Interactive
  button: <MousePointer size={16} />,
  link: <Link size={16} />,
  toggle: <ToggleLeft size={16} />,
  // Form
  form: <FormInput size={16} />,
  input: <TextCursorInput size={16} />,
  textarea: <AlignLeft size={16} />,
  select: <SelectIcon size={16} />,
  checkbox: <CheckSquare size={16} />,
  radio: <Circle size={16} />,
  // Utility
  portal: <Layers size={16} />,
  repeater: <RefreshCw size={16} />,
  conditional: <GitBranch size={16} />,
  animation: <Sparkles size={16} />,
  // Extras
  navbar: <Navigation size={16} />,
  accordion: <ChevronsUpDown size={16} />,
  carousel: <GalleryHorizontal size={16} />,
  hamburgerMenu: <Menu size={16} />,
};

// Node categories for the add element panel
interface NodeCategory {
  name: string;
  types: NodeType[];
}

const nodeCategories: NodeCategory[] = [
  {
    name: 'Structural',
    types: ['section', 'container', 'stack', 'grid', 'divider', 'spacer'],
  },
  {
    name: 'Content',
    types: ['heading', 'text', 'richText', 'list'],
  },
  {
    name: 'Media',
    types: ['image', 'video', 'audio', 'icon'],
  },
  {
    name: 'Interactive',
    types: ['button', 'link', 'toggle'],
  },
  {
    name: 'Form',
    types: ['form', 'input', 'textarea', 'select', 'checkbox', 'radio'],
  },
  {
    name: 'Advanced',
    types: ['portal', 'repeater', 'conditional', 'animation'],
  },
  {
    name: 'Extras',
    types: ['navbar', 'accordion', 'carousel', 'hamburgerMenu'],
  },
];

// Container types that can hold children
const containerNodeTypes: NodeType[] = ['section', 'container', 'stack', 'grid', 'form', 'portal', 'repeater', 'conditional', 'animation', 'navbar', 'accordion', 'carousel', 'hamburgerMenu'];

const isContainerType = (nodeType: NodeType): boolean => {
  return containerNodeTypes.includes(nodeType);
};

// LayerItem component matching project builder's LayersPanel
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
  onDeleteNode: (nodeId: string) => void;
  isRootNode?: boolean;
}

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
  onDeleteNode,
  isRootNode = false,
}) => {
  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = expandedNodes.has(node.id);
  const isSelected = selectedNodeId === node.id;
  const isHovered = hoveredNodeId === node.id;
  const isDragging = draggedNodeId === node.id;
  const canAcceptChildren = canHaveChildren(node.nodeType);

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
    if (isRootNode) return;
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
        draggable={!isRootNode}
        onDragStart={handleDragStart}
        onDragEnd={onDragEnd}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {/* Drag handle */}
        {!isRootNode && (
          <GripVertical size={12} className="text-muted-foreground cursor-grab flex-shrink-0" />
        )}
        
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
        <span className="flex-shrink-0">
          {nodeTypeIcons[node.nodeType] || <Square size={14} />}
        </span>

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

export const ComponentBuilderSidebar: React.FC = () => {
  const { state, selectNode, addNode, moveNode, findNodeParent, setRootNode, deleteNode } = useComponentBuilder();
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['component-root']));
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['Structural', 'Content']));
  const [activeSection, setActiveSection] = useState<MacroSection>('structure');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [draggedNodeType, setDraggedNodeType] = useState<NodeType | null>(null);
  const [dropTarget, setDropTarget] = useState<{ nodeId: string; position: 'before' | 'after' | 'inside' } | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [nodeToDelete, setNodeToDelete] = useState<Node | null>(null);

  const rootNode = state.currentComponent?.root_node;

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

  const getTargetParentId = (): string => {
    if (!state.currentComponent) return '';
    const rootId = state.currentComponent.root_node.id;
    if (!state.selectedNodeId) return rootId;
    
    const selectedNode = findNodeById(state.selectedNodeId);
    if (selectedNode && isContainerType(selectedNode.nodeType)) {
      return state.selectedNodeId;
    }
    
    const parent = findNodeParent(state.selectedNodeId);
    return parent?.id || rootId;
  };

  const handleAddNode = (nodeType: NodeType) => {
    const parentId = getTargetParentId();
    if (parentId) {
      addNode(parentId, createEmptyNode(nodeType));
    }
  };

  const toggleExpand = useCallback((nodeId: string) => {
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

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  };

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
      const validation = validateDrop(draggedNodeType, targetNode.nodeType, draggedNodeId, targetNodeId, findNodeById);
      if (!validation.isValid) {
        toast.error(validation.errorMessage || 'Invalid drop location');
        handleDragEnd();
        return;
      }
      newParentId = targetNodeId;
      insertIndex = targetNode.children?.length || 0;
    } else {
      const parentNode = findParentNode(targetNodeId);
      if (!parentNode) {
        toast.error('Cannot drop at root level');
        handleDragEnd();
        return;
      }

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

  const targetParentId = getTargetParentId();
  const targetParentNode = rootNode ? findNodeById(targetParentId) : null;
  const targetParentName = targetParentNode?.meta?.name || targetParentNode?.nodeType || 'Root';

  // Macro section config (matching project builder)
  const macroSections = [
    { id: 'structure' as MacroSection, icon: LayoutList, label: 'Structure' },
    { id: 'elements' as MacroSection, icon: Box, label: 'Elements' },
    { id: 'design' as MacroSection, icon: Palette, label: 'Design System' },
    { id: 'plugins' as MacroSection, icon: Plug, label: 'Plugins' },
  ];


  // Collapsed state
  if (isCollapsed) {
    return (
      <aside className="w-10 border-r border-border bg-card flex flex-col items-center py-2 gap-2">
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-2 hover:bg-accent rounded text-muted-foreground hover:text-foreground transition-colors"
          title="Expand Sidebar"
        >
          <PanelLeft size={16} />
        </button>
        <div className="w-6 h-px bg-border my-1" />
        <TooltipProvider delayDuration={0}>
          {macroSections.map((section) => (
            <Tooltip key={section.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => {
                    setActiveSection(section.id);
                    setIsCollapsed(false);
                  }}
                  className={`p-2 rounded transition-colors ${
                    activeSection === section.id 
                      ? 'bg-primary text-primary-foreground' 
                      : 'hover:bg-accent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <section.icon size={16} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">
                <p>{section.label}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </TooltipProvider>
      </aside>
    );
  }

  return (
    <aside className="editor-sidebar flex h-full">
      {/* Left: Icon Rail - Macro Selectors */}
      <div className="w-12 min-w-12 border-r border-border bg-sidebar flex flex-col items-center py-2">
        <TooltipProvider delayDuration={0}>
          {macroSections.map((section) => (
            <Tooltip key={section.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setActiveSection(section.id)}
                  className={`w-10 h-10 flex items-center justify-center transition-all relative ${
                    activeSection === section.id 
                      ? 'text-primary' 
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                  }`}
                >
                  {activeSection === section.id && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-primary rounded-r" />
                  )}
                  <section.icon size={20} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={8}>
                <p>{section.label}</p>
              </TooltipContent>
            </Tooltip>
          ))}
          
          <div className="flex-1" />
          
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => setIsCollapsed(true)}
                className="w-10 h-10 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
              >
                <PanelLeftClose size={20} />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={8}>
              <p>Collapse</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* Right: Main Content Panel */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0 bg-card">
        {/* Header */}
        <div className="flex items-center justify-between px-4 h-12 border-b border-border shrink-0">
          <span className="text-sm font-semibold text-foreground">
            {macroSections.find(s => s.id === activeSection)?.label}
          </span>
        </div>

        {/* Structure Section - Layers */}
        {activeSection === 'structure' && (
          <div className="flex-1 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-3 py-2 border-b border-border">
              <div className="flex items-center gap-2">
                <Layers size={14} className="text-muted-foreground" />
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Layers</span>
              </div>
              <TooltipProvider delayDuration={0}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => setShowImportModal(true)}
                      className="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Import size={14} />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    <p>Import / Edit JSON</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            
            <div className="flex-1 overflow-y-auto py-1">
              {rootNode && (
                <LayerItem
                  node={rootNode}
                  depth={0}
                  selectedNodeId={state.selectedNodeId}
                  hoveredNodeId={hoveredNodeId}
                  expandedNodes={expandedNodes}
                  draggedNodeId={draggedNodeId}
                  draggedNodeType={draggedNodeType}
                  dropTarget={dropTarget}
                  onSelect={selectNode}
                  onHover={setHoveredNodeId}
                  onToggleExpand={toggleExpand}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  findNodeById={findNodeById}
                  findParentNode={findParentNode}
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
              )}
            </div>
          </div>
        )}

        {/* Elements Section */}
        {activeSection === 'elements' && (
          <div className="flex-1 overflow-auto custom-scrollbar p-3">
            {/* Target indicator */}
            <div className="px-2 py-1.5 mb-3 bg-primary/10 border border-primary/20 rounded text-xs text-primary flex items-center gap-1">
              <span className="text-muted-foreground">Adding to:</span>
              <span className="font-medium capitalize truncate">{targetParentName}</span>
            </div>
            
            <div className="space-y-2">
              {nodeCategories.map((category) => (
                <div key={category.name} className="border border-border rounded-lg overflow-hidden">
                  <button
                    onClick={() => toggleCategory(category.name)}
                    className="w-full flex items-center justify-between px-3 py-2 bg-muted/50 hover:bg-muted transition-colors text-left"
                  >
                    <span className="text-xs font-medium text-foreground">{category.name}</span>
                    {expandedCategories.has(category.name) ? (
                      <ChevronDown size={14} className="text-muted-foreground" />
                    ) : (
                      <ChevronRight size={14} className="text-muted-foreground" />
                    )}
                  </button>
                  
                  {expandedCategories.has(category.name) && (
                    <div className="grid grid-cols-3 gap-1 p-2 bg-background">
                      {category.types.map((type) => (
                        <button
                          key={type}
                          onClick={() => handleAddNode(type)}
                          className="flex flex-col items-center gap-1 p-2 rounded hover:bg-accent text-muted-foreground hover:text-foreground transition-colors group"
                          title={type}
                        >
                          <span className="group-hover:scale-110 transition-transform">
                            {nodeTypeIcons[type]}
                          </span>
                          <span className="text-[10px] truncate w-full text-center capitalize">
                            {type === 'richText' ? 'Rich' : type}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Design System Section */}
        {activeSection === 'design' && (
          <div className="flex-1 overflow-auto custom-scrollbar">
            <ComponentDesignSystemPanel />
          </div>
        )}

        {/* Plugins Section - Animation Only */}
        {activeSection === 'plugins' && (
          <ComponentPluginsPanel />
        )}
      </div>

      {/* Import JSON Modal */}
      <ImportJsonModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        currentRootNode={rootNode}
        onApply={setRootNode}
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
    </aside>
  );
};
