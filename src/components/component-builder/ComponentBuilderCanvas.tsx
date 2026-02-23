import React, { useState, useCallback, useMemo } from 'react';
import { useComponentBuilder } from '@/context/ComponentBuilderContext';
import NodeRenderer from '@/components/builder/NodeRenderer';
import { Node, NodeType, DEFAULT_BREAKPOINTS } from '@/types/builder';
import { useStyleInjection } from '@/hooks/useStyleInjection';
import { DesignSystemVariables } from '@/types/schemas';

export const ComponentBuilderCanvas: React.FC = () => {
  const { state, selectNode, hoverNode, updateNode, moveNode, reorderChildren } = useComponentBuilder();
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [draggedNodeType, setDraggedNodeType] = useState<NodeType | null>(null);
  const [dropTarget, setDropTarget] = useState<{ parentId: string; index: number } | null>(null);

  // Use activeDesignSystem from state (decoupled from component)
  const designSystemVars: DesignSystemVariables | undefined = useMemo(() => {
    if (!state.activeDesignSystem) return undefined;
    return {
      colors: state.activeDesignSystem.colors,
      typography: state.activeDesignSystem.typography,
      spacing: state.activeDesignSystem.spacing,
    };
  }, [state.activeDesignSystem]);

  // Inject CSS for animations and design system
  useStyleInjection(
    state.currentComponent?.root_node ?? null,
    DEFAULT_BREAKPOINTS,
    designSystemVars
  );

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
    return state.currentComponent?.root_node ? searchNode(state.currentComponent.root_node) : null;
  }, [state.currentComponent?.root_node]);

  if (!state.currentComponent) {
    return (
      <div className="component-builder-canvas flex-1 flex items-center justify-center bg-muted">
        <div className="text-muted-foreground">No component loaded</div>
      </div>
    );
  }

  return (
    <div 
      className="component-builder-canvas flex-1 overflow-auto p-8"
      style={{ background: 'hsl(var(--editor-bg))' }}
      onClick={handleCanvasClick}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onDragEnd={handleDragEnd}
    >
      <div 
        className={`component-canvas-inner mx-auto rounded-lg shadow-2xl overflow-hidden ${canvasWidthClass}`}
        style={{
          background: state.activeDesignSystem?.colors?.['--background'] 
            ? `hsl(${state.activeDesignSystem.colors['--background']})` 
            : 'hsl(var(--editor-canvas))',
          width: state.breakpoint === 'desktop' ? '100%' : 
                 state.breakpoint === 'tablet' ? '768px' : '375px',
          maxWidth: '100%',
          minHeight: '200px',
        }}
      >
        <NodeRenderer
          node={state.currentComponent.root_node}
          breakpoint={state.breakpoint}
          isPreviewMode={state.isPreviewMode}
          selectedNodeId={state.selectedNodeId}
          hoveredNodeId={state.hoveredNodeId}
          onSelectNode={selectNode}
          onHoverNode={hoverNode}
          onUpdateNode={updateNode}
          onMoveNode={moveNode}
          onReorderChildren={reorderChildren}
          draggedNodeId={draggedNodeId}
          draggedNodeType={draggedNodeType}
          setDraggedNodeId={setDraggedNodeId}
          setDraggedNodeType={setDraggedNodeType}
          dropTarget={dropTarget}
          setDropTarget={setDropTarget}
          findNodeById={findNodeById}
          aiEnabledNodes={{}}
          onOpenAIContentModal={() => {}}
          onToggleAI={() => {}}
        />
      </div>
    </div>
  );
};
