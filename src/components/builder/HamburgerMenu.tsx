import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Node } from '@/types/builder';
import { Menu, X, MoreVertical, Grid } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HamburgerMenuProps {
  node: Node;
  isEditing?: boolean;
  onRenderChildren?: () => React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

// Icon variants for the hamburger button
const iconVariants = {
  menu: Menu,
  hamburger: Menu,
  dots: MoreVertical,
  grid: Grid,
};

// Animation classes for the hamburger icon
const iconAnimationClasses = {
  none: '',
  rotate: 'transition-transform duration-300',
  morph: 'transition-all duration-300',
  squeeze: 'transition-transform duration-200',
};

// Sidebar animation variants
type SidebarAnimationType = 'slide' | 'fade' | 'push' | 'reveal';

export const HamburgerMenu: React.FC<HamburgerMenuProps> = ({
  node,
  isEditing = false,
  onRenderChildren,
  className,
  style,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [canvasElement, setCanvasElement] = useState<HTMLElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  
  const content = node.content || {};
  const hamburgerIcon = (content.hamburgerIcon as keyof typeof iconVariants) || 'menu';
  const hamburgerAnimation = (content.hamburgerAnimation as keyof typeof iconAnimationClasses) || 'rotate';
  const sidebarPosition = (content.sidebarPosition as 'left' | 'right') || 'left';
  const sidebarWidth = (content.sidebarWidth as string) || '280px';
  const sidebarAnimation = (content.sidebarAnimation as SidebarAnimationType) || 'slide';
  const overlayOpacity = (content.overlayOpacity as number) ?? 0.5;

  // Find the canvas element to portal into
  useEffect(() => {
    if (buttonRef.current) {
      const canvas = buttonRef.current.closest('.editor-canvas');
      setCanvasElement(canvas as HTMLElement);
    }
  }, []);

  const IconComponent = iconVariants[hamburgerIcon] || Menu;
  const animationClass = iconAnimationClasses[hamburgerAnimation] || '';

  // Get animation styles for the icon when open
  const getIconAnimationStyle = (): React.CSSProperties => {
    if (!isOpen) return {};
    switch (hamburgerAnimation) {
      case 'rotate':
        return { transform: 'rotate(90deg)' };
      case 'squeeze':
        return { transform: 'scaleX(0.8)' };
      default:
        return {};
    }
  };

  // Get sidebar animation classes
  const getSidebarAnimationClasses = (): string => {
    const baseTransform = sidebarPosition === 'left' ? '-translate-x-full' : 'translate-x-full';
    const openTransform = 'translate-x-0';
    
    switch (sidebarAnimation) {
      case 'fade':
        return isOpen ? 'opacity-100' : 'opacity-0';
      case 'reveal':
        return isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0';
      default: // slide
        return isOpen ? openTransform : baseTransform;
    }
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsOpen(!isOpen);
  };

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
  };

  const sidebarContent = (
    <>
      {/* Overlay */}
      <div
        className={cn(
          "absolute inset-0 z-[100] transition-opacity duration-300",
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        style={{ backgroundColor: `rgba(0, 0, 0, ${overlayOpacity})` }}
        onClick={handleClose}
      />
      
      {/* Sidebar Panel */}
      <div
        className={cn(
          "absolute top-0 bottom-0 z-[101] bg-background border shadow-lg transition-all duration-300 ease-in-out overflow-y-auto",
          sidebarPosition === 'left' ? 'left-0 border-r' : 'right-0 border-l',
          getSidebarAnimationClasses()
        )}
        style={{ width: sidebarWidth }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col h-full p-4">
          {/* Close button */}
          <div className={cn("flex mb-4", sidebarPosition === 'left' ? 'justify-end' : 'justify-start')}>
            <button
              onClick={handleClose}
              className="p-2 rounded-lg hover:bg-muted/50 focus:outline-none"
              aria-label="Close menu"
            >
              <X size={24} />
            </button>
          </div>
          
          {/* Menu content */}
          <div className="flex-1">
            {onRenderChildren ? (
              onRenderChildren()
            ) : (
              <nav className="space-y-2">
                <a href="#" className="block px-4 py-3 rounded-lg hover:bg-muted transition-colors">Home</a>
                <a href="#" className="block px-4 py-3 rounded-lg hover:bg-muted transition-colors">About</a>
                <a href="#" className="block px-4 py-3 rounded-lg hover:bg-muted transition-colors">Services</a>
                <a href="#" className="block px-4 py-3 rounded-lg hover:bg-muted transition-colors">Contact</a>
              </nav>
            )}
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className={cn("relative", className)} style={style}>
      {/* Hamburger Button */}
      <button
        ref={buttonRef}
        className={cn(
          "flex items-center justify-center p-2 rounded-lg hover:bg-muted/50 focus:outline-none focus:ring-2 focus:ring-primary/50",
          animationClass
        )}
        aria-label="Toggle menu"
        onClick={handleToggle}
      >
        {isOpen && hamburgerAnimation === 'morph' ? (
          <X size={24} className="text-current" />
        ) : (
          <IconComponent 
            size={24} 
            className="text-current"
            style={getIconAnimationStyle()}
          />
        )}
      </button>

      {/* Portal sidebar to canvas element for proper positioning */}
      {canvasElement ? createPortal(sidebarContent, canvasElement) : sidebarContent}
    </div>
  );
};

export default HamburgerMenu;
