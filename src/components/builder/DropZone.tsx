import React, { forwardRef } from 'react';

interface DropZoneProps {
  parentId: string;
  index: number;
  isActive: boolean;
  orientation?: 'horizontal' | 'vertical';
  onDrop: (parentId: string, index: number) => void;
  onDragEnter: (parentId: string, index: number) => void;
  onDragLeave: () => void;
}

export const DropZone = forwardRef<HTMLDivElement, DropZoneProps>(({
  parentId,
  index,
  isActive,
  orientation = 'vertical',
  onDrop,
  onDragEnter,
  onDragLeave,
}, ref) => {
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('[DropZone Enter]', parentId, 'index:', index);
    onDragEnter(parentId, index);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only trigger leave if we're actually leaving this element
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      onDragLeave();
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('[DropZone Drop]', parentId, 'index:', index);
    onDrop(parentId, index);
  };

  const isVertical = orientation === 'vertical';

  return (
    <div
      ref={ref}
      className={`drop-zone relative z-30 transition-all duration-150 ${
        isActive ? 'drop-zone-active' : 'drop-zone-inactive'
      }`}
      style={{
        width: isVertical ? '100%' : isActive ? '6px' : '4px',
        height: isVertical ? (isActive ? '6px' : '4px') : '100%',
        minHeight: isVertical ? '4px' : undefined,
        minWidth: isVertical ? undefined : '4px',
        margin: isVertical ? '2px 0' : '0 2px',
        borderRadius: '3px',
        background: isActive ? 'hsl(var(--primary))' : 'transparent',
        boxShadow: isActive ? '0 0 10px hsl(var(--primary))' : 'none',
      }}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {isActive && (
        <>
          {/* Endpoint dots for better visibility */}
          <div 
            className="absolute w-2.5 h-2.5 bg-primary rounded-full"
            style={{
              boxShadow: '0 0 8px hsl(var(--primary))',
              top: isVertical ? '50%' : '-2px',
              left: isVertical ? '-2px' : '50%',
              transform: isVertical ? 'translateY(-50%)' : 'translateX(-50%)',
            }}
          />
          <div 
            className="absolute w-2.5 h-2.5 bg-primary rounded-full"
            style={{
              boxShadow: '0 0 8px hsl(var(--primary))',
              top: isVertical ? '50%' : 'auto',
              bottom: isVertical ? 'auto' : '-2px',
              right: isVertical ? '-2px' : 'auto',
              left: isVertical ? 'auto' : '50%',
              transform: isVertical ? 'translateY(-50%)' : 'translateX(-50%)',
            }}
          />
        </>
      )}
    </div>
  );
});

DropZone.displayName = 'DropZone';

export default DropZone;
