import { useState, useCallback } from 'react';

export interface DragState {
  isDragging: boolean;
  nodeId: string | null;
  startX: number;
  startY: number;
  offsetX: number;
  offsetY: number;
}

export const useNodeDrag = (
  updateNodePosition: (nodeId: string, left: string, top: string) => void
) => {
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    nodeId: null,
    startX: 0,
    startY: 0,
    offsetX: 0,
    offsetY: 0,
  });

  const startDrag = useCallback((
    nodeId: string, 
    e: React.MouseEvent,
    currentLeft: number,
    currentTop: number
  ) => {
    e.preventDefault();
    e.stopPropagation();
    
    setDragState({
      isDragging: true,
      nodeId,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: currentLeft,
      offsetY: currentTop,
    });
  }, []);

  const onDrag = useCallback((e: MouseEvent) => {
    if (!dragState.isDragging || !dragState.nodeId) return;
    
    const deltaX = e.clientX - dragState.startX;
    const deltaY = e.clientY - dragState.startY;
    
    const newLeft = dragState.offsetX + deltaX;
    const newTop = dragState.offsetY + deltaY;
    
    updateNodePosition(dragState.nodeId, `${newLeft}px`, `${newTop}px`);
  }, [dragState, updateNodePosition]);

  const endDrag = useCallback(() => {
    setDragState({
      isDragging: false,
      nodeId: null,
      startX: 0,
      startY: 0,
      offsetX: 0,
      offsetY: 0,
    });
  }, []);

  return {
    dragState,
    startDrag,
    onDrag,
    endDrag,
  };
};
