import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Node,
  Breakpoint,
  NodeType,
} from "@/types/builder";
import {
  Move,
  GripVertical,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
} from "lucide-react";
import { SpacingHandles, parseSpacing, formatSpacing } from "./SpacingHandles";
import { DropZone } from "./DropZone";
import { NodeMenu, ChildrenMode } from "./NodeMenu";
import { validateDrop, canHaveChildren } from "@/utils/dragDropRules";
import { generateClassName } from "@/utils/cssGenerator";
import { getAnimationAttributes } from "@/utils/animationAttributes";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HamburgerMenu as HamburgerMenuComponent } from "./HamburgerMenu";
import {
  getNodeStyles,
  resolveContent,
  getHeadingLevel,
} from "@/components/renderer/utils";

interface NodeRendererProps {
  node: Node;
  breakpoint: Breakpoint;
  isPreviewMode: boolean;
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  onHoverNode: (nodeId: string | null) => void;
  onUpdateNode?: (nodeId: string, updates: Partial<Node>) => void;
  onMoveNode?: (nodeId: string, newParentId: string, index: number) => void;
  onReorderChildren?: (
    parentId: string,
    fromIndex: number,
    toIndex: number,
  ) => void;
  contentBindings?: Record<string, { value: unknown }>;
  parentId?: string;
  index?: number;
  draggedNodeId?: string | null;
  draggedNodeType?: NodeType | null;
  setDraggedNodeId?: (nodeId: string | null) => void;
  setDraggedNodeType?: (nodeType: NodeType | null) => void;
  dropTarget?: { parentId: string; index: number } | null;
  setDropTarget?: (target: { parentId: string; index: number } | null) => void;
  findNodeById?: (nodeId: string) => Node | null;
  // AI Content props
  aiEnabledNodes?: Record<string, boolean>;
  onOpenAIContentModal?: (node: Node, childrenMode?: ChildrenMode) => void;
  onToggleAI?: (
    nodeId: string,
    enabled: boolean,
    childrenMode?: ChildrenMode,
  ) => void;
}

/**
 * Inline editable text component
 */
const InlineEditableText: React.FC<{
  value: string;
  onChange: (value: string) => void;
  isEditing: boolean;
  onStartEdit: () => void;
  onEndEdit: () => void;
  style?: React.CSSProperties;
  className?: string;
  tag?: keyof JSX.IntrinsicElements;
}> = ({
  value,
  onChange,
  isEditing,
  onStartEdit,
  onEndEdit,
  style,
  className,
  tag: Tag = "span",
}) => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isEditing && ref.current) {
      ref.current.focus();
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(ref.current);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }, [isEditing]);

  if (isEditing) {
    return React.createElement(Tag, {
      ref,
      contentEditable: true,
      suppressContentEditableWarning: true,
      className: `${className} outline-none ring-2 ring-primary/50 rounded`,
      style: { ...style, minWidth: "20px" },
      onBlur: (e: React.FocusEvent<HTMLElement>) => {
        onChange(e.currentTarget.textContent || "");
        onEndEdit();
      },
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          (e.target as HTMLElement).blur();
        }
        if (e.key === "Escape") {
          onEndEdit();
        }
      },
      dangerouslySetInnerHTML: { __html: value },
    });
  }

  return React.createElement(Tag, {
    className,
    style,
    onDoubleClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      onStartEdit();
    },
    children: value,
  });
};

/**
 * Recursive Node Renderer - Core of the website builder
 */
export const NodeRenderer: React.FC<NodeRendererProps> = ({
  node,
  breakpoint,
  isPreviewMode,
  selectedNodeId,
  hoveredNodeId,
  onSelectNode,
  onHoverNode,
  onUpdateNode,
  onMoveNode,
  onReorderChildren,
  contentBindings,
  parentId,
  index = 0,
  draggedNodeId,
  draggedNodeType,
  setDraggedNodeId,
  setDraggedNodeType,
  dropTarget,
  setDropTarget,
  findNodeById,
  aiEnabledNodes,
  onOpenAIContentModal,
  onToggleAI,
}) => {
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [localToggleState, setLocalToggleState] = useState<Record<string, boolean>>({});
  const nodeRef = useRef<HTMLDivElement>(null);

  // Check visibility
  if (node.visibility?.visible === false) return null;
  if (
    node.visibility?.breakpoints &&
    !node.visibility.breakpoints.includes(breakpoint)
  )
    return null;

  const mergedStyles = getNodeStyles(node, breakpoint);
  const resolvedContent = resolveContent(node, contentBindings) as Node["content"];
  const isSelected = !isPreviewMode && selectedNodeId === node.id;
  const isHovered =
    !isPreviewMode && hoveredNodeId === node.id && selectedNodeId !== node.id;
  const isEditing = editingNodeId === node.id;
  const isDragging = draggedNodeId === node.id;

  // Parse margin and padding
  const margin = parseSpacing(node.layout?.margin);
  const padding = parseSpacing(node.layout?.padding);

  // Check if this node can accept the currently dragged node
  const canAcceptDrop = useCallback(() => {
    if (!draggedNodeId || !draggedNodeType || draggedNodeId === node.id)
      return false;

    const validation = validateDrop(
      draggedNodeType,
      node.nodeType,
      draggedNodeId,
      node.id,
      findNodeById ? (id) => findNodeById(id) : undefined,
    );

    return validation.isValid;
  }, [draggedNodeId, draggedNodeType, node.id, node.nodeType, findNodeById]);

  // Determine if this node is a potential drop target
  const isDropTarget = dropTarget?.parentId === node.id;
  const canDrop = canAcceptDrop();
  const showDropFeedback =
    draggedNodeId &&
    draggedNodeId !== node.id &&
    canHaveChildren(node.nodeType);

  // Editor state classes (selection, hover, drag feedback)
  const editorClasses = [
    !isPreviewMode ? "node-wrapper" : "",
    isSelected ? "selected" : "",
    isHovered ? "hovered" : "",
    isDragging ? "dragging" : "",
    showDropFeedback && canDrop ? "drop-target-valid" : "",
    showDropFeedback && !canDrop ? "drop-target-invalid" : "",
  ]
    .filter(Boolean)
    .join(" ");

  // Combine editor classes with auto-generated CSS class and user's custom Tailwind classes
  const nodeClassName = generateClassName(node.id);
  const wrapperClasses = cn(editorClasses, nodeClassName, node.className);

  const handleClick = (e: React.MouseEvent) => {
    if (isPreviewMode) return;
    e.stopPropagation();
    onSelectNode(node.id);
  };

  const handleMouseEnter = (e: React.MouseEvent) => {
    if (isPreviewMode) return;
    e.stopPropagation();
    onHoverNode(node.id);
  };

  const handleMouseLeave = () => {
    if (isPreviewMode) return;
    onHoverNode(null);
  };

  // Drag handlers - entire element is draggable
  const handleDragStart = (e: React.DragEvent) => {
    if (isPreviewMode || isEditing) return;

    // Don't start drag if we're in edit mode
    if (editingNodeId) {
      e.preventDefault();
      return;
    }

    e.stopPropagation();

    // Set drag data
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", node.id);
    e.dataTransfer.setData("application/node-id", node.id);
    e.dataTransfer.setData("application/node-type", node.nodeType);

    // Create custom drag preview
    const dragPreview = document.createElement("div");
    dragPreview.textContent = node.meta?.name || node.nodeType;
    dragPreview.style.cssText = `
      position: fixed;
      top: -1000px;
      left: -1000px;
      padding: 8px 16px;
      background: hsl(217, 91%, 50%);
      color: white;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 500;
      font-family: system-ui, sans-serif;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      pointer-events: none;
      z-index: 10000;
    `;
    document.body.appendChild(dragPreview);
    e.dataTransfer.setDragImage(dragPreview, 0, 0);

    // Clean up after a short delay
    requestAnimationFrame(() => {
      document.body.removeChild(dragPreview);
    });

    // Update state
    setDraggedNodeId?.(node.id);
    setDraggedNodeType?.(node.nodeType);

    console.log("[Drag Start]", node.id, node.nodeType);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    e.stopPropagation();
    console.log("[Drag End]", node.id);
    setDraggedNodeId?.(null);
    setDraggedNodeType?.(null);
    setDropTarget?.(null);
  };

  // Handle drop directly on container (for dropping into empty containers or at the end)
  const handleContainerDragOver = (e: React.DragEvent) => {
    if (isPreviewMode) return;

    const draggedId = e.dataTransfer.types.includes("application/node-id");
    if (!draggedId) return;

    // Check if we can accept this drop
    if (!canHaveChildren(node.nodeType)) {
      e.dataTransfer.dropEffect = "none";
      return;
    }

    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "move";
  };

  const handleContainerDragEnter = (e: React.DragEvent) => {
    if (isPreviewMode) return;

    const draggedId = e.dataTransfer.types.includes("application/node-id");
    if (!draggedId) return;

    // Check if we can accept this drop
    if (!canHaveChildren(node.nodeType)) return;

    e.preventDefault();
    e.stopPropagation();

    // Set drop target to the end of this container's children
    const childCount = node.children?.length || 0;
    setDropTarget?.({ parentId: node.id, index: childCount });
    console.log("[DragEnter Container]", node.id, "index:", childCount);
  };

  const handleContainerDrop = (e: React.DragEvent) => {
    if (isPreviewMode) return;
    e.preventDefault();
    e.stopPropagation();

    const droppedNodeId = e.dataTransfer.getData("application/node-id");
    const droppedNodeType = e.dataTransfer.getData(
      "application/node-type",
    ) as NodeType;

    console.log(
      "[Drop on Container]",
      node.id,
      "droppedNodeId:",
      droppedNodeId,
    );

    if (!droppedNodeId || droppedNodeId === node.id || !onMoveNode) return;

    // Validate the drop
    const validation = validateDrop(
      droppedNodeType,
      node.nodeType,
      droppedNodeId,
      node.id,
      findNodeById ? (id) => findNodeById(id) : undefined,
    );

    if (!validation.isValid) {
      toast.error(validation.errorMessage || "Invalid drop location");
      setDraggedNodeId?.(null);
      setDraggedNodeType?.(null);
      setDropTarget?.(null);
      return;
    }

    const targetIndex =
      dropTarget?.parentId === node.id
        ? dropTarget.index
        : node.children?.length || 0;
    console.log(
      "[Moving Node]",
      droppedNodeId,
      "to",
      node.id,
      "at index",
      targetIndex,
    );
    onMoveNode(droppedNodeId, node.id, targetIndex);
    setDraggedNodeId?.(null);
    setDraggedNodeType?.(null);
    setDropTarget?.(null);
  };
  // Inline text update
  const handleTextUpdate = (newText: string) => {
    if (onUpdateNode) {
      onUpdateNode(node.id, {
        content: { ...node.content, text: newText },
      });
    }
  };

  // Margin update handler
  const handleUpdateMargin = useCallback(
    (side: "top" | "right" | "bottom" | "left", value: number) => {
      if (!onUpdateNode) return;
      const newMargin = { ...margin, [side]: value };
      onUpdateNode(node.id, {
        layout: { ...node.layout, margin: formatSpacing(newMargin) },
      });
    },
    [margin, node.id, node.layout, onUpdateNode],
  );

  // Padding update handler
  const handleUpdatePadding = useCallback(
    (side: "top" | "right" | "bottom" | "left", value: number) => {
      if (!onUpdateNode) return;
      const newPadding = { ...padding, [side]: value };
      onUpdateNode(node.id, {
        layout: { ...node.layout, padding: formatSpacing(newPadding) },
      });
    },
    [padding, node.id, node.layout, onUpdateNode],
  );

  // Drop handlers
  const handleDrop = useCallback(
    (targetParentId: string, targetIndex: number) => {
      if (!draggedNodeId || !onMoveNode) return;
      if (draggedNodeId === node.id) return; // Can't drop on self

      onMoveNode(draggedNodeId, targetParentId, targetIndex);
      setDraggedNodeId?.(null);
      setDropTarget?.(null);
    },
    [draggedNodeId, onMoveNode, node.id, setDraggedNodeId, setDropTarget],
  );

  const handleDragEnter = useCallback(
    (targetParentId: string, targetIndex: number) => {
      if (!draggedNodeId) return;
      setDropTarget?.({ parentId: targetParentId, index: targetIndex });
    },
    [draggedNodeId, setDropTarget],
  );

  const handleDragLeave = useCallback(() => {
    // Delay to prevent flickering
  }, []);

  // Get animation data attributes - only apply in preview mode to prevent AOS CSS from hiding elements in editor
  // Pass current breakpoint for responsive animation filtering
  const animationAttrs = isPreviewMode
    ? getAnimationAttributes(node, breakpoint)
    : {};

  // Make entire element draggable (except when editing text)
  const interactiveProps = isPreviewMode
    ? { ...animationAttrs }
    : {
        onClick: handleClick,
        onMouseEnter: handleMouseEnter,
        onMouseLeave: handleMouseLeave,
        draggable: !isEditing,
        onDragStart: handleDragStart,
        onDragEnd: handleDragEnd,
        "data-node-id": node.id,
        "data-node-type": node.nodeType,
      };

  // Determine layout orientation for drop zones
  const isFlexRow =
    node.layout?.display === "flex" &&
    (node.layout?.flexDirection === "row" ||
      node.layout?.flexDirection === "row-reverse");
  const dropOrientation = isFlexRow ? "horizontal" : "vertical";

  const renderChildren = () => {
    if (!node.children || node.children.length === 0) {
      // Show empty drop zone for containers
      if (!isPreviewMode && draggedNodeId && draggedNodeId !== node.id) {
        const isActive =
          dropTarget?.parentId === node.id && dropTarget?.index === 0;
        return (
          <DropZone
            key="drop-empty"
            parentId={node.id}
            index={0}
            isActive={isActive}
            orientation={dropOrientation}
            onDrop={handleDrop}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
          />
        );
      }
      return null;
    }

    const elements: React.ReactNode[] = [];

    node.children.forEach((child, i) => {
      // Add drop zone before each child (skip if dragging this child)
      if (
        !isPreviewMode &&
        draggedNodeId &&
        draggedNodeId !== child.id &&
        draggedNodeId !== node.id
      ) {
        const isActive =
          dropTarget?.parentId === node.id && dropTarget?.index === i;
        elements.push(
          <DropZone
            key={`drop-${i}`}
            parentId={node.id}
            index={i}
            isActive={isActive}
            orientation={dropOrientation}
            onDrop={handleDrop}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
          />,
        );
      }

      elements.push(
        <NodeRenderer
          key={child.id}
          node={child}
          breakpoint={breakpoint}
          isPreviewMode={isPreviewMode}
          selectedNodeId={selectedNodeId}
          hoveredNodeId={hoveredNodeId}
          onSelectNode={onSelectNode}
          onHoverNode={onHoverNode}
          onUpdateNode={onUpdateNode}
          onMoveNode={onMoveNode}
          onReorderChildren={onReorderChildren}
          contentBindings={contentBindings}
          parentId={node.id}
          index={i}
          draggedNodeId={draggedNodeId}
          draggedNodeType={draggedNodeType}
          setDraggedNodeId={setDraggedNodeId}
          setDraggedNodeType={setDraggedNodeType}
          dropTarget={dropTarget}
          setDropTarget={setDropTarget}
          findNodeById={findNodeById}
          aiEnabledNodes={aiEnabledNodes}
          onOpenAIContentModal={onOpenAIContentModal}
          onToggleAI={onToggleAI}
        />,
      );
    });

    // Add drop zone at the end
    if (!isPreviewMode && draggedNodeId && draggedNodeId !== node.id) {
      const isActive =
        dropTarget?.parentId === node.id &&
        dropTarget?.index === node.children.length;
      elements.push(
        <DropZone
          key="drop-end"
          parentId={node.id}
          index={node.children.length}
          isActive={isActive}
          orientation={dropOrientation}
          onDrop={handleDrop}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
        />,
      );
    }

    return elements;
  };

  // Label overlay showing element type on hover/select
  const renderElementLabel = () => {
    if (isPreviewMode) return null;

    const isAIEnabled = aiEnabledNodes?.[node.id] || false;
    const showLabel = isSelected || isHovered;

    if (!showLabel) return null;

    return (
      <div
        className="absolute -top-6 left-0 z-[100] flex items-center gap-1"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="bg-primary text-primary-foreground px-2 py-0.5 rounded text-xs flex items-center gap-1.5 select-none shadow-sm">
          <GripVertical size={10} className="flex-shrink-0 opacity-70" />
          <span className="truncate max-w-[100px] font-medium">
            {node.meta?.name || node.nodeType}
          </span>

          {onOpenAIContentModal && onToggleAI && (
            <NodeMenu
              node={node}
              isAIEnabled={isAIEnabled}
              onToggleAI={(enabled, childrenMode) =>
                onToggleAI(node.id, enabled, childrenMode)
              }
              onOpenAIContentModal={(node, childrenMode) =>
                onOpenAIContentModal(node, childrenMode)
              }
            />
          )}
        </div>
      </div>
    );
  };

  // Spacing handles for selected elements
  const renderSpacingHandles = () => {
    if (isPreviewMode || !isSelected) return null;
    return (
      <SpacingHandles
        nodeId={node.id}
        margin={margin}
        padding={padding}
        onUpdateMargin={handleUpdateMargin}
        onUpdatePadding={handleUpdatePadding}
      />
    );
  };

  // Render based on node type
  switch (node.nodeType) {
    // ========== STRUCTURAL NODES ==========
    case "section":
      return (
        <section
          ref={nodeRef as React.RefObject<HTMLElement>}
          className={wrapperClasses}
          style={{
            ...mergedStyles,
            position: isSelected ? "relative" : mergedStyles.position,
          }}
          {...interactiveProps}
          onDragOver={handleContainerDragOver}
          onDragEnter={handleContainerDragEnter}
          onDrop={handleContainerDrop}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          {renderChildren()}
        </section>
      );

    case "container":
    case "stack":
      return (
        <div
          ref={nodeRef}
          className={wrapperClasses}
          style={{
            ...mergedStyles,
            position: isSelected ? "relative" : mergedStyles.position,
            minHeight: !node.children?.length ? "60px" : undefined,
          }}
          {...interactiveProps}
          onDragOver={handleContainerDragOver}
          onDragEnter={handleContainerDragEnter}
          onDrop={handleContainerDrop}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          {renderChildren()}
        </div>
      );

    case "grid":
      return (
        <div
          ref={nodeRef}
          className={wrapperClasses}
          style={{
            ...mergedStyles,
            position: isSelected ? "relative" : mergedStyles.position,
            minHeight: !node.children?.length ? "60px" : undefined,
          }}
          {...interactiveProps}
          onDragOver={handleContainerDragOver}
          onDragEnter={handleContainerDragEnter}
          onDrop={handleContainerDrop}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          {renderChildren()}
        </div>
      );

    case "divider":
      return (
        <div
          ref={nodeRef}
          style={{ position: isSelected ? "relative" : "static" }}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          <hr
            className={wrapperClasses}
            style={{ ...mergedStyles, border: "none" }}
            {...interactiveProps}
          />
        </div>
      );

    case "spacer":
      return (
        <div
          ref={nodeRef}
          className={wrapperClasses}
          style={{
            ...mergedStyles,
            position: isSelected ? "relative" : mergedStyles.position,
          }}
          {...interactiveProps}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
        </div>
      );

    // ========== CONTENT NODES ==========
    case "heading": {
      const level = resolvedContent?.level || getHeadingLevel(node);
      const Tag = `h${level}` as keyof JSX.IntrinsicElements;
      return (
        <div
          ref={nodeRef}
          style={{ position: isSelected ? "relative" : "static" }}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          <InlineEditableText
            value={resolvedContent?.text || ""}
            onChange={handleTextUpdate}
            isEditing={isEditing}
            onStartEdit={() => setEditingNodeId(node.id)}
            onEndEdit={() => setEditingNodeId(null)}
            style={mergedStyles}
            className={wrapperClasses}
            tag={Tag}
            {...interactiveProps}
          />
        </div>
      );
    }

    case "text":
      return (
        <div
          ref={nodeRef}
          style={{ position: isSelected ? "relative" : "static" }}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          <InlineEditableText
            value={resolvedContent?.text || ""}
            onChange={handleTextUpdate}
            isEditing={isEditing}
            onStartEdit={() => setEditingNodeId(node.id)}
            onEndEdit={() => setEditingNodeId(null)}
            style={mergedStyles}
            className={wrapperClasses}
            tag="p"
            {...interactiveProps}
          />
        </div>
      );

    case "richText":
      return (
        <div
          ref={nodeRef}
          style={{ position: isSelected ? "relative" : "static" }}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          <div
            className={wrapperClasses}
            style={mergedStyles}
            dangerouslySetInnerHTML={{ __html: resolvedContent?.html || "" }}
            {...interactiveProps}
          />
        </div>
      );

    case "list": {
      const items = (resolvedContent?.text || "").split("\n").filter(Boolean);
      const isOrdered = resolvedContent?.type === "ordered";
      const ListTag = isOrdered ? "ol" : "ul";
      return (
        <div
          ref={nodeRef}
          style={{ position: isSelected ? "relative" : "static" }}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          <ListTag
            className={wrapperClasses}
            style={{ ...mergedStyles, paddingLeft: "24px" }}
            {...interactiveProps}
          >
            {items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ListTag>
        </div>
      );
    }

    // ========== MEDIA NODES ==========
    case "image":
      return (
        <div
          ref={nodeRef}
          style={{ position: isSelected ? "relative" : "static" }}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          <img
            src={resolvedContent?.src || "https://via.placeholder.com/400x300"}
            alt={resolvedContent?.alt || ""}
            className={wrapperClasses}
            style={mergedStyles}
            {...interactiveProps}
          />
        </div>
      );

    case "video":
      return (
        <div
          ref={nodeRef}
          style={{ position: isSelected ? "relative" : "static" }}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          <video
            src={resolvedContent?.src}
            controls
            className={wrapperClasses}
            style={mergedStyles}
            {...interactiveProps}
          />
        </div>
      );

    case "audio":
      return (
        <div
          ref={nodeRef}
          style={{ position: isSelected ? "relative" : "static" }}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          <audio
            src={resolvedContent?.src}
            controls
            className={wrapperClasses}
            style={mergedStyles}
            {...interactiveProps}
          />
        </div>
      );

    case "icon":
      return (
        <div
          ref={nodeRef}
          style={{ position: isSelected ? "relative" : "static" }}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          <span
            className={wrapperClasses}
            style={mergedStyles}
            {...interactiveProps}
          >
            {resolvedContent?.text || "*"}
          </span>
        </div>
      );

    // ========== INTERACTIVE NODES ==========
    case "button": {
      const buttonContent = resolvedContent?.text || "Button";
      if (isPreviewMode && resolvedContent?.href) {
        return (
          <a
            href={resolvedContent.href}
            target={resolvedContent.target || "_self"}
            className={wrapperClasses}
            style={{
              ...mergedStyles,
              display: "inline-block",
              textDecoration: "none",
            }}
          >
            {buttonContent}
          </a>
        );
      }
      return (
        <div
          ref={nodeRef}
          style={{
            position: isSelected ? "relative" : "static",
            display: "inline-block",
          }}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          <button
            className={wrapperClasses}
            style={mergedStyles}
            {...interactiveProps}
            onDoubleClick={(e) => {
              e.stopPropagation();
              setEditingNodeId(node.id);
            }}
          >
            {isEditing ? (
              <span
                contentEditable
                suppressContentEditableWarning
                className="outline-none"
                onBlur={(e) => {
                  handleTextUpdate(e.currentTarget.textContent || "");
                  setEditingNodeId(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    (e.target as HTMLElement).blur();
                  }
                }}
                dangerouslySetInnerHTML={{ __html: buttonContent }}
              />
            ) : (
              buttonContent
            )}
          </button>
        </div>
      );
    }

    case "link":
      return (
        <div
          ref={nodeRef}
          style={{
            position: isSelected ? "relative" : "static",
            display: "inline-block",
          }}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          <a
            href={isPreviewMode ? resolvedContent?.href || "#" : "#"}
            target={resolvedContent?.target || "_self"}
            className={wrapperClasses}
            style={mergedStyles}
            onClick={isPreviewMode ? undefined : handleClick}
            {...(isPreviewMode
              ? {}
              : {
                  onMouseEnter: handleMouseEnter,
                  onMouseLeave: handleMouseLeave,
                })}
          >
            {resolvedContent?.text || "Link"}
          </a>
        </div>
      );

    case "toggle": {
      const resolvedToggleValue = resolvedContent?.value === "true";
      const isChecked = onUpdateNode
        ? resolvedToggleValue
        : localToggleState[node.id] ?? resolvedToggleValue;

      const updateToggleValue = (nextChecked: boolean) => {
        if (onUpdateNode) {
          onUpdateNode(node.id, {
            content: {
              ...node.content,
              value: nextChecked ? "true" : "false",
            },
          });
        } else {
          setLocalToggleState((prev) => ({
            ...prev,
            [node.id]: nextChecked,
          }));
        }
      };

      const handleToggleClick = (e: React.MouseEvent<HTMLLabelElement>) => {
        if (!isPreviewMode) {
          e.stopPropagation();
          onSelectNode(node.id);
        }
        e.preventDefault();
        updateToggleValue(!isChecked);
      };

      const handleToggleKeyDown = (
        e: React.KeyboardEvent<HTMLLabelElement>,
      ) => {
        if (e.key !== " " && e.key !== "Enter") {
          return;
        }
        if (!isPreviewMode) {
          e.stopPropagation();
          onSelectNode(node.id);
        }
        e.preventDefault();
        updateToggleValue(!isChecked);
      };

      const toggleHandlers = {
        ...interactiveProps,
        onClick: handleToggleClick,
        onKeyDown: handleToggleKeyDown,
      };

      return (
        <div
          ref={nodeRef}
          style={{ position: isSelected ? "relative" : "static" }}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          <label
            className={wrapperClasses}
            style={{
              ...mergedStyles,
              display: "inline-flex",
              alignItems: "center",
              gap: "0px",
              cursor: "pointer",
              userSelect: "none",
            }}
            role="switch"
            aria-checked={isChecked}
            aria-label={resolvedContent?.label || "Toggle"}
            tabIndex={0}
            {...toggleHandlers}
          >
            <input
              type="checkbox"
              checked={isChecked}
              readOnly
              aria-hidden
              style={{
                position: "absolute",
                opacity: 0,
                pointerEvents: "none",
              }}
            />
            <div
              style={{
                position: "relative",
                width: "48px",
                height: "26px",
                backgroundColor: isChecked
                  ? "hsl(var(--primary))"
                  : "hsl(var(--muted))",
                borderRadius: "13px",
                border: isChecked ? "none" : "1.5px solid hsl(var(--border))",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                flexShrink: 0,
                boxShadow: isChecked
                  ? "0 0 0 0 hsl(var(--primary) / 0.2)"
                  : "inset 0 1px 2px rgba(0, 0, 0, 0.05)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "3px",
                  left: isChecked ? "25px" : "3px",
                  width: "20px",
                  height: "20px",
                  backgroundColor: "white",
                  borderRadius: "50%",
                  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                  boxShadow:
                    "0 2px 4px rgba(0, 0, 0, 0.18), 0 1px 2px rgba(0, 0, 0, 0.12)",
                  transform: isChecked ? "scale(1)" : "scale(0.95)",
                }}
              />
            </div>
          </label>
        </div>
      );
    }

    // ========== FORM NODES ==========
    case "form":
      return (
        <div
          ref={nodeRef}
          style={{ position: isSelected ? "relative" : "static" }}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          <form
            className={wrapperClasses}
            style={mergedStyles}
            onSubmit={(e) => e.preventDefault()}
            {...interactiveProps}
          >
            {renderChildren()}
          </form>
        </div>
      );

    case "input":
      return (
        <div
          ref={nodeRef}
          className={wrapperClasses}
          style={{ position: isSelected ? "relative" : "static" }}
          {...interactiveProps}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          {resolvedContent?.label && (
            <label
              style={{
                display: "block",
                marginBottom: "4px",
                fontSize: "14px",
                fontWeight: 500,
              }}
            >
              {resolvedContent.label}
            </label>
          )}
          <input
            type={resolvedContent?.type || "text"}
            placeholder={resolvedContent?.placeholder || ""}
            style={mergedStyles}
          />
        </div>
      );

    case "textarea":
      return (
        <div
          ref={nodeRef}
          className={wrapperClasses}
          style={{ position: isSelected ? "relative" : "static" }}
          {...interactiveProps}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          {resolvedContent?.label && (
            <label
              style={{
                display: "block",
                marginBottom: "4px",
                fontSize: "14px",
                fontWeight: 500,
              }}
            >
              {resolvedContent.label}
            </label>
          )}
          <textarea
            placeholder={resolvedContent?.placeholder || ""}
            style={{ ...mergedStyles, resize: "vertical" }}
          />
        </div>
      );

    case "select": {
      const options = (resolvedContent?.text || "").split("\n").filter(Boolean);
      return (
        <div
          ref={nodeRef}
          className={wrapperClasses}
          style={{ position: isSelected ? "relative" : "static" }}
          {...interactiveProps}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          {resolvedContent?.label && (
            <label
              style={{
                display: "block",
                marginBottom: "4px",
                fontSize: "14px",
                fontWeight: 500,
              }}
            >
              {resolvedContent.label}
            </label>
          )}
          <select style={mergedStyles}>
            <option value="">
              {resolvedContent?.placeholder || "Select..."}
            </option>
            {options.map((opt, i) => (
              <option key={i} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      );
    }

    case "checkbox":
      return (
        <div
          ref={nodeRef}
          style={{ position: isSelected ? "relative" : "static" }}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          <label
            className={wrapperClasses}
            style={mergedStyles}
            {...interactiveProps}
          >
            <input
              type="checkbox"
              checked={resolvedContent?.value === "true"}
              readOnly
            />
            <span style={{ marginLeft: "8px" }}>
              {resolvedContent?.label || "Checkbox"}
            </span>
          </label>
        </div>
      );

    case "radio":
      return (
        <div
          ref={nodeRef}
          style={{ position: isSelected ? "relative" : "static" }}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          <label
            className={wrapperClasses}
            style={mergedStyles}
            {...interactiveProps}
          >
            <input
              type="radio"
              checked={resolvedContent?.value === "true"}
              readOnly
            />
            <span style={{ marginLeft: "8px" }}>
              {resolvedContent?.label || "Radio"}
            </span>
          </label>
        </div>
      );

    // ========== UTILITY / ADVANCED NODES ==========
    case "portal":
      return (
        <div
          ref={nodeRef}
          className={wrapperClasses}
          style={{
            ...mergedStyles,
            position: isSelected ? "relative" : mergedStyles.position,
          }}
          {...interactiveProps}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          {resolvedContent?.html ? (
            <div dangerouslySetInnerHTML={{ __html: resolvedContent.html }} />
          ) : (
            renderChildren()
          )}
        </div>
      );

    case "repeater":
      return (
        <div
          ref={nodeRef}
          className={wrapperClasses}
          style={{
            ...mergedStyles,
            position: isSelected ? "relative" : mergedStyles.position,
          }}
          {...interactiveProps}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          {renderChildren()}
          {!node.children?.length && (
            <div
              style={{
                padding: "20px",
                border: "2px dashed #e2e8f0",
                borderRadius: "8px",
                textAlign: "center",
                color: "#94a3b8",
              }}
            >
              Repeater: Add child template
            </div>
          )}
        </div>
      );

    case "conditional":
      const showContent = isPreviewMode
        ? node.visibility?.condition === "true"
        : true;
      if (!showContent) return null;
      return (
        <div
          ref={nodeRef}
          className={wrapperClasses}
          style={{
            ...mergedStyles,
            position: isSelected ? "relative" : mergedStyles.position,
          }}
          {...interactiveProps}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          {renderChildren()}
          {!node.children?.length && !isPreviewMode && (
            <div
              style={{
                padding: "20px",
                border: "2px dashed #e2e8f0",
                borderRadius: "8px",
                textAlign: "center",
                color: "#94a3b8",
              }}
            >
              Conditional: Add content
            </div>
          )}
        </div>
      );

    case "animation":
      return (
        <div
          ref={nodeRef}
          className={wrapperClasses}
          style={{
            ...mergedStyles,
            animation: isPreviewMode ? undefined : "none",
            position: isSelected ? "relative" : mergedStyles.position,
          }}
          {...interactiveProps}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          {renderChildren()}
          {!node.children?.length && (
            <div
              style={{
                padding: "20px",
                border: "2px dashed #e2e8f0",
                borderRadius: "8px",
                textAlign: "center",
                color: "#94a3b8",
              }}
            >
              Animation wrapper
            </div>
          )}
        </div>
      );

    // ========== EXTRAS NODES ==========
    case "navbar":
      return (
        <nav
          ref={nodeRef as React.RefObject<HTMLElement>}
          className={wrapperClasses}
          style={{
            ...mergedStyles,
            position: isSelected ? "relative" : mergedStyles.position,
          }}
          {...interactiveProps}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          {node.children?.length ? (
            renderChildren()
          ) : (
            <>
              <div style={{ fontWeight: 600, fontSize: "18px" }}>Logo</div>
              <div
                style={{ display: "flex", gap: "24px", alignItems: "center" }}
              >
                <span style={{ cursor: "pointer" }}>Home</span>
                <span style={{ cursor: "pointer" }}>About</span>
                <span style={{ cursor: "pointer" }}>Contact</span>
              </div>
              <Menu size={24} style={{ cursor: "pointer" }} />
            </>
          )}
        </nav>
      );

    case "accordion": {
      const accordionItems = (resolvedContent?.text || "Item 1\nItem 2\nItem 3")
        .split("\n")
        .filter(Boolean);
      return (
        <div
          ref={nodeRef}
          className={wrapperClasses}
          style={{
            ...mergedStyles,
            position: isSelected ? "relative" : mergedStyles.position,
          }}
          {...interactiveProps}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          {node.children?.length ? (
            renderChildren()
          ) : (
            <Accordion type="single" collapsible className="w-full">
              {accordionItems.map((item, i) => (
                <AccordionItem key={i} value={`item-${i}`}>
                  <AccordionTrigger className="px-4">{item}</AccordionTrigger>
                  <AccordionContent className="px-4">
                    Content for {item}. Double-click to edit the accordion items
                    in the content panel.
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </div>
      );
    }

    case "carousel": {
      const carouselImages = (resolvedContent?.text || "")
        .split("\n")
        .filter(Boolean);
      const defaultImages = [
        "https://via.placeholder.com/800x400?text=Slide+1",
        "https://via.placeholder.com/800x400?text=Slide+2",
        "https://via.placeholder.com/800x400?text=Slide+3",
      ];
      const images = carouselImages.length > 0 ? carouselImages : defaultImages;

      return (
        <div
          ref={nodeRef}
          className={wrapperClasses}
          style={{
            ...mergedStyles,
            position: isSelected ? "relative" : mergedStyles.position,
          }}
          {...interactiveProps}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          {node.children?.length ? (
            renderChildren()
          ) : (
            <Carousel className="w-full">
              <CarouselContent>
                {images.map((src, i) => (
                  <CarouselItem key={i}>
                    <img
                      src={src}
                      alt={`Slide ${i + 1}`}
                      style={{
                        width: "100%",
                        height: "auto",
                        borderRadius: "8px",
                      }}
                    />
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="left-2" />
              <CarouselNext className="right-2" />
            </Carousel>
          )}
        </div>
      );
    }

    case "hamburgerMenu": {
      return (
        <div
          ref={nodeRef}
          className={wrapperClasses}
          style={{
            ...mergedStyles,
            position: isSelected ? "relative" : mergedStyles.position,
          }}
          {...interactiveProps}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          <HamburgerMenuComponent
            node={node}
            isEditing={!isPreviewMode}
            onRenderChildren={
              node.children?.length ? renderChildren : undefined
            }
          />
        </div>
      );
    }

    default:
      return (
        <div
          ref={nodeRef}
          className={wrapperClasses}
          style={{
            ...mergedStyles,
            position: isSelected ? "relative" : mergedStyles.position,
          }}
          {...interactiveProps}
        >
          {renderElementLabel()}
          {renderSpacingHandles()}
          {renderChildren()}
        </div>
      );
  }
};

export default NodeRenderer;
