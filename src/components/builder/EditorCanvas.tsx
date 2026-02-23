import React, { useState, useCallback, useMemo } from 'react';
import { useEditor } from '@/context/EditorContext';
import NodeRenderer from './NodeRenderer';
import AIContentModal from './AIContentModal';
import { Node, NodeType, DEFAULT_BREAKPOINTS } from '@/types/builder';
import { DesignSystemVariables } from './DesignSystemPanel';
import { useAIContent, ChildrenMode } from '@/hooks/useAIContent';
import { useStyleInjection } from '@/hooks/useStyleInjection';

interface EditorCanvasProps {
  designSystemVariables?: DesignSystemVariables;
  aiContent: ReturnType<typeof useAIContent>;
}

export const EditorCanvas: React.FC<EditorCanvasProps> = ({ designSystemVariables, aiContent }) => {
  const { state, selectNode, hoverNode, updateNode, moveNode, reorderChildren } = useEditor();
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [draggedNodeType, setDraggedNodeType] = useState<NodeType | null>(null);
  const [dropTarget, setDropTarget] = useState<{ parentId: string; index: number } | null>(null);

  // Inject CSS with keyframes for animations into document head
  useStyleInjection(
    state.currentPage?.rootNode ?? null,
    DEFAULT_BREAKPOINTS,
    designSystemVariables
  );

  // Create inline styles with CSS custom properties for design system
  const designSystemInlineStyles = useMemo(() => {
    if (!designSystemVariables) return {};
    
    const styles: Record<string, string> = {};
    
    if (designSystemVariables.colors) {
      Object.entries(designSystemVariables.colors).forEach(([key, value]) => {
        if (value) {
          styles[key] = value;
        }
      });
    }
    
    if (designSystemVariables.typography) {
      Object.entries(designSystemVariables.typography).forEach(([key, value]) => {
        if (value) {
          styles[key] = value;
        }
      });
    }
    
    if (designSystemVariables.spacing) {
      Object.entries(designSystemVariables.spacing).forEach(([key, value]) => {
        if (value) {
          styles[key] = value;
        }
      });
    }
    
    return styles;
  }, [designSystemVariables]);
  
  const { 
    aiModalOpen, 
    aiModalNode, 
    aiModalChildrenMode, 
    aiEnabledNodes 
  } = aiContent.state;
  
  const { 
    handleOpenAIContentModal, 
    handleCloseAIContentModal, 
    handleToggleAI 
  } = aiContent.actions;

  const currentPageId = state.currentPage?.id || null;

  const canvasWidthClass = {
    desktop: 'desktop',
    tablet: 'tablet',
    mobile: 'mobile',
  }[state.breakpoint];

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      selectNode(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const nodeId = e.dataTransfer.getData('application/node-id');
    if (nodeId && dropTarget) {
      moveNode(nodeId, dropTarget.parentId, dropTarget.index);
    }
    setDraggedNodeId(null);
    setDraggedNodeType(null);
    setDropTarget(null);
  };

  const handleDragEnd = () => {
    setDraggedNodeId(null);
    setDraggedNodeType(null);
    setDropTarget(null);
  };

  // Helper to find node by ID
  const findNodeById = useCallback((nodeId: string): Node | null => {
    const searchNode = (node: Node): Node | null => {
      if (node.id === nodeId) return node;
      if (node.children) {
        for (const child of node.children) {
          const found = searchNode(child);
          if (found) return found;
        }
      }
      return null;
    };
    return state.currentPage?.rootNode ? searchNode(state.currentPage.rootNode) : null;
  }, [state.currentPage?.rootNode]);

  // Design system variables are now applied via useStyleInjection hook
  // which injects CSS custom properties into document head

  if (!state.currentPage) {
    return (
      <div className="editor-canvas-wrapper flex items-center justify-center">
        <div className="text-muted-foreground">No page selected</div>
      </div>
    );
  }

  return (
    <>
      <div 
        className="editor-canvas-wrapper" 
        onClick={handleCanvasClick}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onDragEnd={handleDragEnd}
      >
        <div 
          className={`editor-canvas ${canvasWidthClass}`}
          style={designSystemInlineStyles as React.CSSProperties}
        >
          <NodeRenderer
            node={state.currentPage.rootNode}
            breakpoint={state.breakpoint}
            isPreviewMode={state.isPreviewMode}
            selectedNodeId={state.selectedNodeId}
            hoveredNodeId={state.hoveredNodeId}
            onSelectNode={selectNode}
            onHoverNode={hoverNode}
            onUpdateNode={updateNode}
            onMoveNode={moveNode}
            onReorderChildren={reorderChildren}
            contentBindings={state.currentContent?.bindings}
            draggedNodeId={draggedNodeId}
            draggedNodeType={draggedNodeType}
            setDraggedNodeId={setDraggedNodeId}
            setDraggedNodeType={setDraggedNodeType}
            dropTarget={dropTarget}
            setDropTarget={setDropTarget}
            findNodeById={findNodeById}
            aiEnabledNodes={aiEnabledNodes}
            onOpenAIContentModal={handleOpenAIContentModal}
            onToggleAI={handleToggleAI}
          />
        </div>
      </div>

      <AIContentModal
        isOpen={aiModalOpen}
        onClose={handleCloseAIContentModal}
        node={aiModalNode}
        pageId={currentPageId}
        childrenMode={aiModalChildrenMode}
      />
    </>
  );
};

export default EditorCanvas;
