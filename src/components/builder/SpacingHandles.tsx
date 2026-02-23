import React, { useState, useCallback } from 'react';

interface SpacingHandlesProps {
  nodeId: string;
  margin: { top: number; right: number; bottom: number; left: number };
  padding: { top: number; right: number; bottom: number; left: number };
  onUpdateMargin: (side: 'top' | 'right' | 'bottom' | 'left', value: number) => void;
  onUpdatePadding: (side: 'top' | 'right' | 'bottom' | 'left', value: number) => void;
}

type HandleSide = 'top' | 'right' | 'bottom' | 'left';
type HandleType = 'margin' | 'padding';

interface DragState {
  type: HandleType;
  side: HandleSide;
  startY: number;
  startX: number;
  startValue: number;
}

const parseSpacingValue = (value: string | undefined): number => {
  if (!value) return 0;
  const num = parseFloat(value);
  return isNaN(num) ? 0 : num;
};

export const SpacingHandles: React.FC<SpacingHandlesProps> = ({
  nodeId,
  margin,
  padding,
  onUpdateMargin,
  onUpdatePadding,
}) => {
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hoveredHandle, setHoveredHandle] = useState<{ type: HandleType; side: HandleSide } | null>(null);

  const handleMouseDown = useCallback((
    e: React.MouseEvent,
    type: HandleType,
    side: HandleSide
  ) => {
    e.preventDefault();
    e.stopPropagation();

    const currentValue = type === 'margin' ? margin[side] : padding[side];
    
    setDragState({
      type,
      side,
      startY: e.clientY,
      startX: e.clientX,
      startValue: currentValue,
    });

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!dragState && type && side) {
        const isVertical = side === 'top' || side === 'bottom';
        const delta = isVertical 
          ? (side === 'top' ? moveEvent.clientY - e.clientY : e.clientY - moveEvent.clientY)
          : (side === 'left' ? moveEvent.clientX - e.clientX : e.clientX - moveEvent.clientX);
        
        const newValue = Math.max(0, currentValue - delta);
        
        if (type === 'margin') {
          onUpdateMargin(side, newValue);
        } else {
          onUpdatePadding(side, newValue);
        }
      }
    };

    const handleMouseUp = () => {
      setDragState(null);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  }, [margin, padding, onUpdateMargin, onUpdatePadding]);

  const handleSize = 8;
  const marginColor = 'hsl(var(--warning))';
  const paddingColor = 'hsl(var(--success))';

  return (
    <>
      {/* Margin handles - outer edges */}
      {/* Top margin */}
      <div
        className="absolute cursor-ns-resize z-40 flex items-center justify-center group"
        style={{
          top: -margin.top - handleSize,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '60px',
          height: `${margin.top + handleSize}px`,
          minHeight: `${handleSize}px`,
        }}
        onMouseDown={(e) => handleMouseDown(e, 'margin', 'top')}
        onMouseEnter={() => setHoveredHandle({ type: 'margin', side: 'top' })}
        onMouseLeave={() => setHoveredHandle(null)}
      >
        <div 
          className="w-10 h-1.5 rounded-full transition-all"
          style={{ 
            backgroundColor: hoveredHandle?.type === 'margin' && hoveredHandle?.side === 'top' ? marginColor : 'transparent',
            border: `1px dashed ${marginColor}`,
          }}
        />
        {margin.top > 0 && (
          <span className="absolute text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: marginColor }}>
            {margin.top}px
          </span>
        )}
      </div>

      {/* Bottom margin */}
      <div
        className="absolute cursor-ns-resize z-40 flex items-center justify-center group"
        style={{
          bottom: -margin.bottom - handleSize,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '60px',
          height: `${margin.bottom + handleSize}px`,
          minHeight: `${handleSize}px`,
        }}
        onMouseDown={(e) => handleMouseDown(e, 'margin', 'bottom')}
        onMouseEnter={() => setHoveredHandle({ type: 'margin', side: 'bottom' })}
        onMouseLeave={() => setHoveredHandle(null)}
      >
        <div 
          className="w-10 h-1.5 rounded-full transition-all"
          style={{ 
            backgroundColor: hoveredHandle?.type === 'margin' && hoveredHandle?.side === 'bottom' ? marginColor : 'transparent',
            border: `1px dashed ${marginColor}`,
          }}
        />
        {margin.bottom > 0 && (
          <span className="absolute text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: marginColor }}>
            {margin.bottom}px
          </span>
        )}
      </div>

      {/* Left margin */}
      <div
        className="absolute cursor-ew-resize z-40 flex items-center justify-center group"
        style={{
          left: -margin.left - handleSize,
          top: '50%',
          transform: 'translateY(-50%)',
          height: '60px',
          width: `${margin.left + handleSize}px`,
          minWidth: `${handleSize}px`,
        }}
        onMouseDown={(e) => handleMouseDown(e, 'margin', 'left')}
        onMouseEnter={() => setHoveredHandle({ type: 'margin', side: 'left' })}
        onMouseLeave={() => setHoveredHandle(null)}
      >
        <div 
          className="h-10 w-1.5 rounded-full transition-all"
          style={{ 
            backgroundColor: hoveredHandle?.type === 'margin' && hoveredHandle?.side === 'left' ? marginColor : 'transparent',
            border: `1px dashed ${marginColor}`,
          }}
        />
        {margin.left > 0 && (
          <span className="absolute text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: marginColor }}>
            {margin.left}px
          </span>
        )}
      </div>

      {/* Right margin */}
      <div
        className="absolute cursor-ew-resize z-40 flex items-center justify-center group"
        style={{
          right: -margin.right - handleSize,
          top: '50%',
          transform: 'translateY(-50%)',
          height: '60px',
          width: `${margin.right + handleSize}px`,
          minWidth: `${handleSize}px`,
        }}
        onMouseDown={(e) => handleMouseDown(e, 'margin', 'right')}
        onMouseEnter={() => setHoveredHandle({ type: 'margin', side: 'right' })}
        onMouseLeave={() => setHoveredHandle(null)}
      >
        <div 
          className="h-10 w-1.5 rounded-full transition-all"
          style={{ 
            backgroundColor: hoveredHandle?.type === 'margin' && hoveredHandle?.side === 'right' ? marginColor : 'transparent',
            border: `1px dashed ${marginColor}`,
          }}
        />
        {margin.right > 0 && (
          <span className="absolute text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: marginColor }}>
            {margin.right}px
          </span>
        )}
      </div>

      {/* Padding handles - inner edges */}
      {/* Top padding */}
      <div
        className="absolute cursor-ns-resize z-40 flex items-center justify-center group"
        style={{
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '40px',
          height: `${Math.max(padding.top, handleSize)}px`,
        }}
        onMouseDown={(e) => handleMouseDown(e, 'padding', 'top')}
        onMouseEnter={() => setHoveredHandle({ type: 'padding', side: 'top' })}
        onMouseLeave={() => setHoveredHandle(null)}
      >
        <div 
          className="w-8 h-1 rounded-full transition-all"
          style={{ 
            backgroundColor: hoveredHandle?.type === 'padding' && hoveredHandle?.side === 'top' ? paddingColor : 'transparent',
            border: `1px solid ${paddingColor}`,
          }}
        />
        {padding.top > 0 && (
          <span className="absolute text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: paddingColor }}>
            {padding.top}px
          </span>
        )}
      </div>

      {/* Bottom padding */}
      <div
        className="absolute cursor-ns-resize z-40 flex items-center justify-center group"
        style={{
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '40px',
          height: `${Math.max(padding.bottom, handleSize)}px`,
        }}
        onMouseDown={(e) => handleMouseDown(e, 'padding', 'bottom')}
        onMouseEnter={() => setHoveredHandle({ type: 'padding', side: 'bottom' })}
        onMouseLeave={() => setHoveredHandle(null)}
      >
        <div 
          className="w-8 h-1 rounded-full transition-all"
          style={{ 
            backgroundColor: hoveredHandle?.type === 'padding' && hoveredHandle?.side === 'bottom' ? paddingColor : 'transparent',
            border: `1px solid ${paddingColor}`,
          }}
        />
        {padding.bottom > 0 && (
          <span className="absolute text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: paddingColor }}>
            {padding.bottom}px
          </span>
        )}
      </div>

      {/* Left padding */}
      <div
        className="absolute cursor-ew-resize z-40 flex items-center justify-center group"
        style={{
          left: 0,
          top: '50%',
          transform: 'translateY(-50%)',
          height: '40px',
          width: `${Math.max(padding.left, handleSize)}px`,
        }}
        onMouseDown={(e) => handleMouseDown(e, 'padding', 'left')}
        onMouseEnter={() => setHoveredHandle({ type: 'padding', side: 'left' })}
        onMouseLeave={() => setHoveredHandle(null)}
      >
        <div 
          className="h-8 w-1 rounded-full transition-all"
          style={{ 
            backgroundColor: hoveredHandle?.type === 'padding' && hoveredHandle?.side === 'left' ? paddingColor : 'transparent',
            border: `1px solid ${paddingColor}`,
          }}
        />
        {padding.left > 0 && (
          <span className="absolute text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: paddingColor }}>
            {padding.left}px
          </span>
        )}
      </div>

      {/* Right padding */}
      <div
        className="absolute cursor-ew-resize z-40 flex items-center justify-center group"
        style={{
          right: 0,
          top: '50%',
          transform: 'translateY(-50%)',
          height: '40px',
          width: `${Math.max(padding.right, handleSize)}px`,
        }}
        onMouseDown={(e) => handleMouseDown(e, 'padding', 'right')}
        onMouseEnter={() => setHoveredHandle({ type: 'padding', side: 'right' })}
        onMouseLeave={() => setHoveredHandle(null)}
      >
        <div 
          className="h-8 w-1 rounded-full transition-all"
          style={{ 
            backgroundColor: hoveredHandle?.type === 'padding' && hoveredHandle?.side === 'right' ? paddingColor : 'transparent',
            border: `1px solid ${paddingColor}`,
          }}
        />
        {padding.right > 0 && (
          <span className="absolute text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: paddingColor }}>
            {padding.right}px
          </span>
        )}
      </div>
    </>
  );
};

export const parseSpacing = (value: string | undefined): { top: number; right: number; bottom: number; left: number } => {
  if (!value) return { top: 0, right: 0, bottom: 0, left: 0 };
  
  const parts = value.split(' ').map(p => parseSpacingValue(p));
  
  if (parts.length === 1) {
    return { top: parts[0], right: parts[0], bottom: parts[0], left: parts[0] };
  } else if (parts.length === 2) {
    return { top: parts[0], right: parts[1], bottom: parts[0], left: parts[1] };
  } else if (parts.length === 3) {
    return { top: parts[0], right: parts[1], bottom: parts[2], left: parts[1] };
  } else {
    return { top: parts[0] || 0, right: parts[1] || 0, bottom: parts[2] || 0, left: parts[3] || 0 };
  }
};

export const formatSpacing = (spacing: { top: number; right: number; bottom: number; left: number }): string => {
  const { top, right, bottom, left } = spacing;
  if (top === right && right === bottom && bottom === left) {
    return `${top}px`;
  }
  if (top === bottom && left === right) {
    return `${top}px ${right}px`;
  }
  return `${top}px ${right}px ${bottom}px ${left}px`;
};

export default SpacingHandles;
