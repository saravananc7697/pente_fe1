import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useEditor } from '@/context/EditorContext';
import { useAnimationContext } from '@/context/AnimationContext';
import { Node, NodeType } from '@/types/builder';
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
  Trash2,
  LayoutTemplate,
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
  Plus,
  Pencil,
  Navigation,
  ChevronsUpDown,
  GalleryHorizontal,
  LayoutList,
  Palette,
  Box,
  Menu,
  Plug,
  FileJson
} from 'lucide-react';
import { createEmptyNode } from '@/types/sampleData';
import { AddPageModal } from './AddPageModal';
import { EditPageModal } from './EditPageModal';
import { ImportPageJsonModal } from './ImportPageJsonModal';
import { DesignSystemPanel, DesignSystemVariables } from './DesignSystemPanel';
import { NodeMenu } from './NodeMenu';
import { ChildrenMode } from '@/hooks/useAIContent';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { LayersPanel } from './LayersPanel';
import { PluginsPanel, PluginConfig } from './PluginsPanel';

// Macro sidebar sections
type MacroSection = 'structure' | 'elements' | 'design' | 'plugins';

// Node type icons organized by category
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

interface SortableTreeNodeProps {
  node: Node;
  depth: number;
  isSelected: boolean;
  parentId: string | null;
  index: number;
  onSelect: (id: string) => void;
  onToggleExpand: (id: string) => void;
  expandedNodes: Set<string>;
  isRootNode?: boolean;
  aiEnabledNodes?: Record<string, boolean>;
  onOpenAIContentModal?: (node: Node, childrenMode?: ChildrenMode) => void;
  onToggleAI?: (nodeId: string, enabled: boolean, childrenMode?: ChildrenMode) => void;
}

const SortableTreeNode: React.FC<SortableTreeNodeProps> = ({ 
  node, 
  depth, 
  isSelected, 
  parentId,
  index,
  onSelect,
  onToggleExpand,
  expandedNodes,
  isRootNode = false,
  aiEnabledNodes,
  onOpenAIContentModal,
  onToggleAI,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: node.id,
    data: {
      type: 'tree-node',
      node,
      parentId,
      index,
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = expandedNodes.has(node.id);
  
  // Show NodeMenu for all nodes except navbar and root
  const showNodeMenu = !isRootNode && node.nodeType !== 'navbar' && onOpenAIContentModal && onToggleAI;
  const isAIEnabled = aiEnabledNodes?.[node.id] ?? false;

  return (
    <div ref={setNodeRef} style={style}>
      <div
        className={`tree-node ${isSelected ? 'selected' : ''}`}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={() => onSelect(node.id)}
      >
        <span {...attributes} {...listeners} className="cursor-grab hover:text-primary p-0.5">
          <GripVertical size={12} className="text-muted-foreground" />
        </span>
        {hasChildren ? (
          <button
            onClick={(e) => { e.stopPropagation(); onToggleExpand(node.id); }}
            className="p-0.5 hover:bg-accent rounded"
          >
            {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </button>
        ) : (
          <span className="w-4" />
        )}
        <span className="tree-node-icon">
          {nodeTypeIcons[node.nodeType] || <Square size={14} />}
        </span>
        <span className="text-sm truncate flex-1">
          {node.meta?.name || node.nodeType}
        </span>
        {showNodeMenu && (
          <NodeMenu
            node={node}
            isAIEnabled={isAIEnabled}
            onToggleAI={(enabled, childrenMode) => onToggleAI(node.id, enabled, childrenMode)}
            onOpenAIContentModal={(n, childrenMode) => onOpenAIContentModal(n, childrenMode)}
          />
        )}
      </div>
      {hasChildren && isExpanded && (
        <SortableChildrenList
          children={node.children!}
          parentId={node.id}
          depth={depth + 1}
          selectedNodeId={isSelected ? node.id : null}
          onSelect={onSelect}
          onToggleExpand={onToggleExpand}
          expandedNodes={expandedNodes}
          aiEnabledNodes={aiEnabledNodes}
          onOpenAIContentModal={onOpenAIContentModal}
          onToggleAI={onToggleAI}
        />
      )}
    </div>
  );
};

interface SortableChildrenListProps {
  children: Node[];
  parentId: string;
  depth: number;
  selectedNodeId: string | null;
  onSelect: (id: string) => void;
  onToggleExpand: (id: string) => void;
  expandedNodes: Set<string>;
  aiEnabledNodes?: Record<string, boolean>;
  onOpenAIContentModal?: (node: Node, childrenMode?: ChildrenMode) => void;
  onToggleAI?: (nodeId: string, enabled: boolean, childrenMode?: ChildrenMode) => void;
}

const SortableChildrenList: React.FC<SortableChildrenListProps> = ({
  children,
  parentId,
  depth,
  selectedNodeId,
  onSelect,
  onToggleExpand,
  expandedNodes,
  aiEnabledNodes,
  onOpenAIContentModal,
  onToggleAI,
}) => {
  const childIds = children.map(c => c.id);
  
  return (
    <SortableContext items={childIds} strategy={verticalListSortingStrategy}>
      <div>
        {children.map((child, index) => (
          <SortableTreeNode
            key={child.id}
            node={child}
            depth={depth}
            parentId={parentId}
            index={index}
            isSelected={selectedNodeId === child.id}
            onSelect={onSelect}
            onToggleExpand={onToggleExpand}
            expandedNodes={expandedNodes}
            aiEnabledNodes={aiEnabledNodes}
            onOpenAIContentModal={onOpenAIContentModal}
            onToggleAI={onToggleAI}
          />
        ))}
      </div>
    </SortableContext>
  );
};

interface LeftSidebarProps {
  projectId?: string;
  onOpenTemplates: () => void;
  onApplyDesignSystem: (variables: DesignSystemVariables) => void;
  designSystemVariables?: DesignSystemVariables;
  aiEnabledNodes?: Record<string, boolean>;
  onOpenAIContentModal?: (node: Node, childrenMode?: ChildrenMode) => void;
  onToggleAI?: (nodeId: string, enabled: boolean, childrenMode?: ChildrenMode) => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({ 
  projectId,
  onOpenTemplates, 
  onApplyDesignSystem, 
  designSystemVariables,
  aiEnabledNodes,
  onOpenAIContentModal,
  onToggleAI,
}) => {
  const { state, selectNode, addNode, deleteNode, reorderChildren, findNodeParent, switchToPage, addSavedPage, updateSavedPage, updatePageStructure } = useEditor();
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['root']));
  const [activeId, setActiveId] = useState<string | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['Structural', 'Content']));
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isAddPageModalOpen, setIsAddPageModalOpen] = useState(false);
  const [isEditPageModalOpen, setIsEditPageModalOpen] = useState(false);
  const [isImportPageJsonModalOpen, setIsImportPageJsonModalOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<{ id: string; name: string; slug: string } | null>(null);
  const [activeSection, setActiveSection] = useState<MacroSection>('structure');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Find the selected node to check if it's a container
  const findNodeById = (root: Node, id: string): Node | null => {
    if (root.id === id) return root;
    if (root.children) {
      for (const child of root.children) {
        const found = findNodeById(child, id);
        if (found) return found;
      }
    }
    return null;
  };

  const getTargetParentId = (): string => {
    if (!state.currentPage) return '';
    
    const rootId = state.currentPage.rootNode.id;
    
    if (!state.selectedNodeId) return rootId;
    
    const selectedNode = findNodeById(state.currentPage.rootNode, state.selectedNodeId);
    
    if (selectedNode && isContainerType(selectedNode.nodeType)) {
      // Add inside the selected container
      return state.selectedNodeId;
    }
    
    // If selected node is not a container, add to its parent or root
    const parent = findNodeParent(state.selectedNodeId);
    return parent?.id || rootId;
  };

  const handleAddNode = (nodeType: NodeType) => {
    const parentId = getTargetParentId();
    if (parentId) {
      addNode(parentId, createEmptyNode(nodeType));
    }
  };

  // Get target parent info for UI display
  const targetParentId = getTargetParentId();
  const targetParentNode = state.currentPage ? findNodeById(state.currentPage.rootNode, targetParentId) : null;
  const targetParentName = targetParentNode?.meta?.name || targetParentNode?.nodeType || 'Root';

  const handleDelete = () => {
    if (state.selectedNodeId && state.selectedNodeId !== state.currentPage?.rootNode.id) {
      deleteNode(state.selectedNodeId);
    }
  };

  const toggleExpand = (nodeId: string) => {
    setExpandedNodes(prev => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over || active.id === over.id) return;
    
    const activeData = active.data.current;
    const overData = over.data.current;

    if (!activeData || !overData) return;

    // Same parent - reorder
    if (activeData.parentId === overData.parentId && activeData.parentId) {
      const parent = findNodeParent(active.id as string);
      if (!parent) {
        // The active node might be a direct child of root
        if (state.currentPage?.rootNode.children) {
          const children = state.currentPage.rootNode.children;
          const oldIndex = children.findIndex(c => c.id === active.id);
          const newIndex = children.findIndex(c => c.id === over.id);
          if (oldIndex !== -1 && newIndex !== -1) {
            reorderChildren(state.currentPage.rootNode.id, oldIndex, newIndex);
          }
        }
      } else {
        const parentNode = findNodeParent(active.id as string);
        if (parentNode && parentNode.children) {
          const oldIndex = parentNode.children.findIndex(c => c.id === active.id);
          const newIndex = parentNode.children.findIndex(c => c.id === over.id);
          if (oldIndex !== -1 && newIndex !== -1) {
            reorderChildren(activeData.parentId, oldIndex, newIndex);
          }
        }
      }
    }
  };

  // Get all node IDs in the tree for root-level sortable context
  const rootChildren = state.currentPage?.rootNode.children || [];
  const rootChildIds = rootChildren.map(c => c.id);

  // Plugin state - connected to AnimationContext
  const { enabledPlugins, togglePlugin } = useAnimationContext();
  const [pluginSettings, setPluginSettings] = useState<Record<string, Record<string, string>>>({});

  // Convert AnimationContext format to PluginConfig format for PluginsPanel
  const enabledPluginsConfig: Record<string, PluginConfig> = {
    gsap: { id: 'gsap', enabled: enabledPlugins.gsap, settings: pluginSettings.gsap },
    aos: { id: 'aos', enabled: enabledPlugins.aos, settings: pluginSettings.aos },
    motion: { id: 'motion', enabled: enabledPlugins.motion, settings: pluginSettings.motion },
  };

  const handlePluginToggle = (pluginId: string, enabled: boolean) => {
    if (pluginId === 'gsap' || pluginId === 'aos' || pluginId === 'motion') {
      togglePlugin(pluginId, enabled);
    }
  };

  const handlePluginSettings = (pluginId: string, settings: Record<string, string>) => {
    setPluginSettings((prev) => ({
      ...prev,
      [pluginId]: settings,
    }));
  };

  // Macro section config
  const macroSections = [
    { id: 'structure' as MacroSection, icon: LayoutList, label: 'Structure' },
    { id: 'elements' as MacroSection, icon: Box, label: 'Elements' },
    { id: 'design' as MacroSection, icon: Palette, label: 'Design System' },
    { id: 'plugins' as MacroSection, icon: Plug, label: 'Plugins' },
  ];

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

        {/* Structure Section - Pages & Layers */}
        {activeSection === 'structure' && (
          <>
            {/* Page Section */}
            <div className="sidebar-section">
              <div className="sidebar-section-header">
                <span className="sidebar-section-title">Pages</span>
                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => setIsAddPageModalOpen(true)}
                    className="p-1 hover:bg-accent rounded text-muted-foreground hover:text-primary"
                    title="Add New Page"
                  >
                    <Plus size={14} />
                  </button>
                  <button 
                    onClick={onOpenTemplates}
                    className="p-1 hover:bg-accent rounded text-muted-foreground hover:text-primary"
                    title="Browse Templates"
                  >
                    <LayoutTemplate size={14} />
                  </button>
                </div>
              </div>
              
              {/* Current Page */}
              <div className="flex items-center justify-between text-sm font-medium px-2 py-1.5 bg-primary text-primary-foreground rounded mb-1 group">
                <span className="truncate flex-1">{state.currentPage?.name || 'Untitled'}</span>
                <button
                  onClick={() => setIsImportPageJsonModalOpen(true)}
                  className="p-1 hover:bg-primary-foreground/20 rounded transition-opacity"
                  title="Import/Edit Page JSON"
                >
                  <FileJson size={14} />
                </button>
              </div>
              
              {/* Saved Pages List */}
              {state.savedPages.length > 0 && (
                <div className="space-y-1 mt-2">
                  {state.savedPages
                    .filter((page) => page.id !== state.currentPage?.id)
                    .map((page) => (
                    <div
                      key={page.id}
                      onClick={() => switchToPage(page.id)}
                      className="flex items-center justify-between text-sm px-2 py-1.5 rounded cursor-pointer hover:bg-accent text-muted-foreground hover:text-foreground transition-colors group"
                    >
                      <span className="truncate flex-1">{page.name}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingPage(page);
                          setIsEditPageModalOpen(true);
                        }}
                        className="p-1 hover:bg-primary/10 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Edit Page"
                      >
                        <Pencil size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              
              {/* Loading indicator */}
              {state.isLoadingPages && (
                <div className="text-xs text-muted-foreground px-2 py-1">Loading pages...</div>
              )}
            </div>

            {/* Layers Section - Integrated */}
            <div className="flex-1 overflow-hidden border-t border-border">
              <LayersPanel />
            </div>
          </>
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
            <DesignSystemPanel
              isExpanded={true}
              onToggle={() => {}}
              onApply={onApplyDesignSystem}
              initialVariables={designSystemVariables}
            />
          </div>
        )}

        {/* Plugins Section */}
        {activeSection === 'plugins' && (
          <PluginsPanel
            enabledPlugins={enabledPluginsConfig}
            onPluginToggle={handlePluginToggle}
            onPluginSettings={handlePluginSettings}
          />
        )}
      </div>

      {/* Modals */}
      <AddPageModal
        isOpen={isAddPageModalOpen}
        onClose={() => setIsAddPageModalOpen(false)}
        projectId={projectId}
        onPageAdded={(page) => {
          addSavedPage(page);
          switchToPage(page.id);
        }}
      />

      <EditPageModal
        isOpen={isEditPageModalOpen}
        onClose={() => {
          setIsEditPageModalOpen(false);
          setEditingPage(null);
        }}
        page={editingPage}
        onPageUpdated={(updatedPage) => {
          updateSavedPage(updatedPage);
        }}
      />

      <ImportPageJsonModal
        isOpen={isImportPageJsonModalOpen}
        onClose={() => setIsImportPageJsonModalOpen(false)}
        currentPage={state.currentPage}
        onApply={(updatedPage) => {
          updatePageStructure(updatedPage);
        }}
      />
    </aside>
  );
};

export default LeftSidebar;
