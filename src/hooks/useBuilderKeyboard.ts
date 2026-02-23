import { useEffect, useCallback, useRef } from 'react';
import { Node } from '@/types/builder';
import { toast } from '@/hooks/use-toast';

interface UseBuilderKeyboardProps {
  selectedNodeId: string | null;
  rootNode: Node | null;
  isPreviewMode: boolean;
  deleteNode: (nodeId: string) => void;
  addNode: (parentId: string, node: Node, index?: number) => void;
  findNodeParent: (nodeId: string) => Node | null;
  getSelectedNode: () => Node | null;
  undo: () => void;
  redo: () => void;
}

// Deep clone a node and regenerate all IDs
function cloneNodeWithNewIds(node: Node): Node {
  const newId = `${node.nodeType}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  
  return {
    ...node,
    id: newId,
    children: node.children?.map(child => cloneNodeWithNewIds(child)),
  };
}

// Validate if data is a proper node
function isValidNode(data: unknown): data is Node {
  if (typeof data !== 'object' || data === null) return false;
  const obj = data as Record<string, unknown>;
  return typeof obj.id === 'string' && typeof obj.nodeType === 'string';
}

export function useBuilderKeyboard({
  selectedNodeId,
  rootNode,
  isPreviewMode,
  deleteNode,
  addNode,
  findNodeParent,
  getSelectedNode,
  undo,
  redo,
}: UseBuilderKeyboardProps) {
  const clipboardRef = useRef<Node | null>(null);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Don't handle shortcuts in preview mode or when typing in inputs
    if (isPreviewMode) return;
    
    const target = e.target as HTMLElement;
    const isInputElement = 
      target.tagName === 'INPUT' || 
      target.tagName === 'TEXTAREA' || 
      target.isContentEditable ||
      target.closest('[contenteditable="true"]');
    
    // Ctrl+Z - undo (allow even in inputs for consistency)
    if (e.key === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
      e.preventDefault();
      undo();
      return;
    }

    // Ctrl+Shift+Z - redo
    if (e.key === 'z' && (e.ctrlKey || e.metaKey) && e.shiftKey) {
      e.preventDefault();
      redo();
      return;
    }
    
    if (isInputElement) return;

    // Delete or Backspace - delete selected node
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedNodeId) {
      e.preventDefault();
      
      // Don't allow deleting root node
      if (rootNode && selectedNodeId === rootNode.id) {
        toast({
          title: 'Cannot delete',
          description: 'Root node cannot be deleted',
          variant: 'destructive',
        });
        return;
      }
      
      deleteNode(selectedNodeId);
      toast({
        title: 'Node deleted',
        description: 'Press Ctrl+Z to undo',
      });
    }

    // Ctrl+C - copy selected node
    if (e.key === 'c' && (e.ctrlKey || e.metaKey) && selectedNodeId) {
      e.preventDefault();
      
      const selectedNode = getSelectedNode();
      if (selectedNode) {
        clipboardRef.current = selectedNode;
        
        // Also copy to system clipboard as JSON
        const nodeJson = JSON.stringify(selectedNode);
        navigator.clipboard.writeText(nodeJson).catch(() => {
          // Fallback - just use internal clipboard
        });
        
        toast({
          title: 'Node copied',
          description: `${selectedNode.nodeType} copied to clipboard`,
        });
      }
    }

    // Ctrl+V - paste copied node
    if (e.key === 'v' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      
      const pasteNode = async () => {
        let nodeToPaste: Node | null = clipboardRef.current;
        
        // Try to read from system clipboard first
        try {
          const clipboardText = await navigator.clipboard.readText();
          if (clipboardText) {
            const parsed = JSON.parse(clipboardText);
            if (isValidNode(parsed)) {
              nodeToPaste = parsed;
            }
          }
        } catch {
          // Use internal clipboard if system clipboard fails
        }
        
        if (!nodeToPaste) {
          toast({
            title: 'Nothing to paste',
            description: 'No valid node in clipboard',
            variant: 'destructive',
          });
          return;
        }
        
        // Clone the node with new IDs
        const clonedNode = cloneNodeWithNewIds(nodeToPaste);
        
        // Determine where to paste
        let parentId: string;
        let insertIndex: number | undefined;
        
        if (selectedNodeId) {
          const selectedNode = getSelectedNode();
          
          // If selected node can have children (containers, sections, etc.), paste as child
          const canHaveChildren = selectedNode && [
            'container', 'section', 'header', 'footer', 'nav', 
            'stack', 'grid', 'form', 'card'
          ].includes(selectedNode.nodeType);
          
          if (canHaveChildren) {
            parentId = selectedNodeId;
          } else {
            // Otherwise paste as sibling
            const parent = findNodeParent(selectedNodeId);
            if (parent) {
              parentId = parent.id;
              const siblingIndex = parent.children?.findIndex(c => c.id === selectedNodeId) ?? -1;
              insertIndex = siblingIndex >= 0 ? siblingIndex + 1 : undefined;
            } else if (rootNode) {
              parentId = rootNode.id;
            } else {
              return;
            }
          }
        } else if (rootNode) {
          // No selection, paste to root
          parentId = rootNode.id;
        } else {
          return;
        }
        
        addNode(parentId, clonedNode, insertIndex);
        
        toast({
          title: 'Node pasted',
          description: `${clonedNode.nodeType} added to the page`,
        });
      };
      
      pasteNode();
    }
  }, [selectedNodeId, rootNode, isPreviewMode, deleteNode, addNode, findNodeParent, getSelectedNode]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return {
    clipboard: clipboardRef.current,
  };
}
