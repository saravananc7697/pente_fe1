import React, { createContext, useContext, useReducer, ReactNode, useEffect, useCallback, useRef } from 'react';
import { 
  EditorState, 
  EditorAction, 
  Website, 
  PageStructure, 
  ContentDocument, 
  Breakpoint,
  BreakpointConfig,
  DEFAULT_BREAKPOINTS,
  Node 
} from '@/types/builder';
import { sampleWebsite, samplePageStructure, sampleContentDocument } from '@/types/sampleData';
import { useToast } from '@/hooks/use-toast';
import { projectsService } from '@/services/projects.service';

// Extended state to include saved pages list
export interface ExtendedEditorState extends EditorState {
  savedPages: Array<{ id: string; name: string; slug: string }>;
  allPagesData: Map<string, PageStructure>;
  isLoadingPages: boolean;
}

// Initial state
const initialState: ExtendedEditorState = {
  currentWebsite: sampleWebsite,
  currentPage: samplePageStructure,
  currentContent: sampleContentDocument,
  selectedNodeId: null,
  hoveredNodeId: null,
  breakpoint: 'desktop',
  breakpointConfig: DEFAULT_BREAKPOINTS,
  isPreviewMode: false,
  isDirty: false,
  history: {
    past: [],
    future: [],
  },
  savedPages: [],
  allPagesData: new Map(),
  isLoadingPages: false,
};

// Extended actions
export type ExtendedEditorAction = 
  | EditorAction
  | { type: 'SET_SAVED_PAGES'; payload: Array<{ id: string; name: string; slug: string }> }
  | { type: 'SET_ALL_PAGES_DATA'; payload: Map<string, PageStructure> }
  | { type: 'ADD_SAVED_PAGE'; payload: { id: string; name: string; slug: string } }
  | { type: 'UPDATE_SAVED_PAGE'; payload: { id: string; name: string; slug: string } }
  | { type: 'SET_LOADING_PAGES'; payload: boolean }
  | { type: 'UPDATE_PAGE_STRUCTURE'; payload: PageStructure };

// Helper: Find and update node in tree
function updateNodeInTree(root: Node, nodeId: string, updates: Partial<Node>): Node {
  if (root.id === nodeId) {
    return { ...root, ...updates };
  }
  if (root.children) {
    return {
      ...root,
      children: root.children.map((child) => updateNodeInTree(child, nodeId, updates)),
    };
  }
  return root;
}

// Helper: Add node to tree - recursively finds parentId and adds newNode as child
function addNodeToTree(root: Node, parentId: string, newNode: Node, index?: number): Node {
  // If this is the target parent, add the child here
  if (root.id === parentId) {
    const children = root.children || [];
    const newChildren = index !== undefined
      ? [...children.slice(0, index), newNode, ...children.slice(index)]
      : [...children, newNode];
    return { ...root, children: newChildren };
  }
  
  // Recurse into children to find the parent
  if (root.children) {
    return {
      ...root,
      children: root.children.map((child) => addNodeToTree(child, parentId, newNode, index)),
    };
  }
  
  return root;
}

// Helper: Delete node from tree
function deleteNodeFromTree(root: Node, nodeId: string): Node | null {
  if (root.id === nodeId) {
    return null;
  }
  if (root.children) {
    const newChildren = root.children
      .map((child) => deleteNodeFromTree(child, nodeId))
      .filter((child): child is Node => child !== null);
    return { ...root, children: newChildren };
  }
  return root;
}

// Helper: Find node and its parent
function findNodeAndParent(
  root: Node,
  nodeId: string,
  parent: Node | null = null
): { node: Node; parent: Node | null } | null {
  if (root.id === nodeId) {
    return { node: root, parent };
  }
  if (root.children) {
    for (const child of root.children) {
      const result = findNodeAndParent(child, nodeId, root);
      if (result) return result;
    }
  }
  return null;
}

// Helper: Move node to new parent at specific index
function moveNodeInTree(
  root: Node,
  nodeId: string,
  newParentId: string,
  index: number
): Node {
  // First, find and remove the node
  const nodeInfo = findNodeAndParent(root, nodeId);
  if (!nodeInfo) return root;
  
  const nodeToMove = nodeInfo.node;
  
  // Remove from current location
  let newRoot = deleteNodeFromTree(root, nodeId);
  if (!newRoot) return root;
  
  // Add to new location
  newRoot = addNodeToTree(newRoot, newParentId, nodeToMove, index);
  return newRoot;
}

// Helper: Reorder children within same parent
function reorderChildrenInTree(
  root: Node,
  parentId: string,
  fromIndex: number,
  toIndex: number
): Node {
  if (root.id === parentId && root.children) {
    const newChildren = [...root.children];
    const [movedItem] = newChildren.splice(fromIndex, 1);
    newChildren.splice(toIndex, 0, movedItem);
    return { ...root, children: newChildren };
  }
  if (root.children) {
    return {
      ...root,
      children: root.children.map((child) =>
        reorderChildrenInTree(child, parentId, fromIndex, toIndex)
      ),
    };
  }
  return root;
}

// Reducer
function editorReducer(state: ExtendedEditorState, action: ExtendedEditorAction): ExtendedEditorState {
  switch (action.type) {
    case 'SET_WEBSITE':
      return { ...state, currentWebsite: action.payload };

    case 'SET_PAGE':
      return { 
        ...state, 
        currentPage: action.payload,
        selectedNodeId: null,
        isDirty: false,
        history: { past: [], future: [] },
      };

    case 'SET_CONTENT':
      return { ...state, currentContent: action.payload };

    case 'SET_SAVED_PAGES':
      return { ...state, savedPages: action.payload };

    case 'SET_ALL_PAGES_DATA':
      return { ...state, allPagesData: action.payload };

    case 'ADD_SAVED_PAGE':
      return { ...state, savedPages: [...state.savedPages, action.payload] };

    case 'UPDATE_SAVED_PAGE':
      return {
        ...state,
        savedPages: state.savedPages.map((p) =>
          p.id === action.payload.id ? action.payload : p
        ),
      };

    case 'SET_LOADING_PAGES':
      return { ...state, isLoadingPages: action.payload };

    case 'UPDATE_PAGE_STRUCTURE':
      return {
        ...state,
        currentPage: action.payload,
        isDirty: true,
        history: {
          past: state.currentPage ? [...state.history.past, state.currentPage] : [],
          future: [],
        },
      };

    case 'SELECT_NODE':
      return { ...state, selectedNodeId: action.payload };

    case 'HOVER_NODE':
      return { ...state, hoveredNodeId: action.payload };

    case 'SET_BREAKPOINT':
      return { ...state, breakpoint: action.payload };

    case 'SET_BREAKPOINT_CONFIG':
      return { ...state, breakpointConfig: action.payload };

    case 'TOGGLE_PREVIEW':
      return { 
        ...state, 
        isPreviewMode: !state.isPreviewMode,
        selectedNodeId: null,
        hoveredNodeId: null,
      };

    case 'UPDATE_NODE': {
      if (!state.currentPage) return state;
      const updatedRootNode = updateNodeInTree(
        state.currentPage.rootNode,
        action.payload.nodeId,
        action.payload.updates
      );
      const updatedPage = {
        ...state.currentPage,
        rootNode: updatedRootNode,
        updatedAt: new Date().toISOString(),
      };
      return {
        ...state,
        currentPage: updatedPage,
        isDirty: true,
        history: {
          past: [...state.history.past, state.currentPage],
          future: [],
        },
      };
    }

    case 'ADD_NODE': {
      if (!state.currentPage) return state;
      const updatedRootNode = addNodeToTree(
        state.currentPage.rootNode,
        action.payload.parentId,
        action.payload.node,
        action.payload.index
      );
      const updatedPage = {
        ...state.currentPage,
        rootNode: updatedRootNode,
        updatedAt: new Date().toISOString(),
      };
      return {
        ...state,
        currentPage: updatedPage,
        selectedNodeId: action.payload.node.id,
        isDirty: true,
        history: {
          past: [...state.history.past, state.currentPage],
          future: [],
        },
      };
    }

    case 'DELETE_NODE': {
      if (!state.currentPage) return state;
      const updatedRootNode = deleteNodeFromTree(
        state.currentPage.rootNode,
        action.payload
      );
      if (!updatedRootNode) return state; // Can't delete root
      const updatedPage = {
        ...state.currentPage,
        rootNode: updatedRootNode,
        updatedAt: new Date().toISOString(),
      };
      return {
        ...state,
        currentPage: updatedPage,
        selectedNodeId: null,
        isDirty: true,
        history: {
          past: [...state.history.past, state.currentPage],
          future: [],
        },
      };
    }

    case 'MOVE_NODE': {
      if (!state.currentPage) return state;
      const { nodeId, newParentId, index } = action.payload;
      const updatedRootNode = moveNodeInTree(
        state.currentPage.rootNode,
        nodeId,
        newParentId,
        index
      );
      const updatedPage = {
        ...state.currentPage,
        rootNode: updatedRootNode,
        updatedAt: new Date().toISOString(),
      };
      return {
        ...state,
        currentPage: updatedPage,
        isDirty: true,
        history: {
          past: [...state.history.past, state.currentPage],
          future: [],
        },
      };
    }

    case 'REORDER_CHILDREN': {
      if (!state.currentPage) return state;
      const { parentId, fromIndex, toIndex } = action.payload;
      const updatedRootNode = reorderChildrenInTree(
        state.currentPage.rootNode,
        parentId,
        fromIndex,
        toIndex
      );
      const updatedPage = {
        ...state.currentPage,
        rootNode: updatedRootNode,
        updatedAt: new Date().toISOString(),
      };
      return {
        ...state,
        currentPage: updatedPage,
        isDirty: true,
        history: {
          past: [...state.history.past, state.currentPage],
          future: [],
        },
      };
    }

    case 'UNDO': {
      if (state.history.past.length === 0) return state;
      const previous = state.history.past[state.history.past.length - 1];
      const newPast = state.history.past.slice(0, -1);
      return {
        ...state,
        currentPage: previous,
        isDirty: true,
        history: {
          past: newPast,
          future: state.currentPage 
            ? [state.currentPage, ...state.history.future]
            : state.history.future,
        },
      };
    }

    case 'REDO': {
      if (state.history.future.length === 0) return state;
      const next = state.history.future[0];
      const newFuture = state.history.future.slice(1);
      return {
        ...state,
        currentPage: next,
        isDirty: true,
        history: {
          past: state.currentPage 
            ? [...state.history.past, state.currentPage]
            : state.history.past,
          future: newFuture,
        },
      };
    }

    case 'MARK_CLEAN':
      return { ...state, isDirty: false };

    default:
      return state;
  }
}

// Context
interface EditorContextType {
  state: ExtendedEditorState;
  dispatch: React.Dispatch<ExtendedEditorAction>;
  // Convenience methods
  selectNode: (nodeId: string | null) => void;
  hoverNode: (nodeId: string | null) => void;
  updateNode: (nodeId: string, updates: Partial<Node>) => void;
  addNode: (parentId: string, node: Node, index?: number) => void;
  deleteNode: (nodeId: string) => void;
  moveNode: (nodeId: string, newParentId: string, index: number) => void;
  reorderChildren: (parentId: string, fromIndex: number, toIndex: number) => void;
  setBreakpoint: (breakpoint: Breakpoint) => void;
  setBreakpointConfig: (config: BreakpointConfig) => void;
  togglePreview: () => void;
  undo: () => void;
  redo: () => void;
  getSelectedNode: () => Node | null;
  findNodeParent: (nodeId: string) => Node | null;
  // Page management
  loadSavedPages: () => Promise<void>;
  switchToPage: (pageId: string) => Promise<void>;
  saveCurrentPage: () => Promise<void>;
  addSavedPage: (page: { id: string; name: string; slug: string }) => void;
  updateSavedPage: (page: { id: string; name: string; slug: string }) => void;
  updatePageStructure: (page: PageStructure) => void;
}

const EditorContext = createContext<EditorContextType | null>(null);

// Provider
export const EditorProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(editorReducer, initialState);
  const { toast } = useToast();
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedPageRef = useRef<string | null>(null);

  // Helper: Find node by ID
  const findNodeById = (root: Node | null, nodeId: string): Node | null => {
    if (!root) return null;
    if (root.id === nodeId) return root;
    if (root.children) {
      for (const child of root.children) {
        const found = findNodeById(child, nodeId);
        if (found) return found;
      }
    }
    return null;
  };

  // Find parent of a node
  const findParent = (root: Node, nodeId: string, parent: Node | null = null): Node | null => {
    if (root.id === nodeId) return parent;
    if (root.children) {
      for (const child of root.children) {
        const result = findParent(child, nodeId, root);
        if (result) return result;
      }
    }
    return null;
  };

  // Load saved pages from database
  const loadSavedPages = useCallback(async () => {
    dispatch({ type: 'SET_LOADING_PAGES', payload: true });
    try {
      // Pages should be loaded by the parent component using useGetProjectPages hook
      // and passed to the context via SET_SAVED_PAGES action
      dispatch({ type: 'SET_SAVED_PAGES', payload: [] });
    } catch (error) {
      console.error('Error loading pages:', error);
    } finally {
      dispatch({ type: 'SET_LOADING_PAGES', payload: false });
    }
  }, []);

  // Save current page to database
  const saveCurrentPage = useCallback(async () => {
    if (!state.currentPage || !state.currentPage.websiteId) return;

    // Only save pages that exist in savedPages (i.e., pages from the database)
    const isDbPage = state.savedPages.some((p) => p.id === state.currentPage?.id);
    if (!isDbPage) return;

    try {
      await projectsService.savePageNode(
        state.currentPage.websiteId,
        state.currentPage.id,
        {
          nodeData: state.currentPage.rootNode as unknown as import('@/types/api-contract').LayerNode, // Type assertion needed due to differences between Node and LayerNode
        }
      );

      dispatch({ type: 'MARK_CLEAN' });
      lastSavedPageRef.current = state.currentPage.id;
    } catch (error) {
      console.error('Error saving page:', error);
    }
  }, [state.currentPage, state.savedPages]);

  // Switch to a different page
  const switchToPage = useCallback(async (pageId: string) => {
    // Save current page before switching if dirty
    if (state.isDirty && state.currentPage && lastSavedPageRef.current !== state.currentPage.id) {
      await saveCurrentPage();
    }

    try {
      // Look up the page data from stored pages
      const pageData = state.allPagesData.get(pageId);
      
      if (!pageData) {
        toast({
          title: 'Error',
          description: 'Page not found. Please refresh and try again.',
          variant: 'destructive',
        });
        return;
      }

      // Dispatch SET_PAGE to switch to the selected page
      dispatch({ type: 'SET_PAGE', payload: pageData });
      lastSavedPageRef.current = pageId;
      
      toast({
        title: 'Page loaded',
        description: `Switched to ${pageData.name}`,
      });
    } catch (error) {
      console.error('Error switching page:', error);
      toast({
        title: 'Error loading page',
        description: 'Failed to load the page. Please try again.',
        variant: 'destructive',
      });
    }
  }, [state.isDirty, state.currentPage, state.allPagesData, saveCurrentPage, dispatch, toast]);

  // Auto-save when page changes (debounced)
  useEffect(() => {
    if (state.isDirty && state.currentPage) {
      const isDbPage = state.savedPages.some((p) => p.id === state.currentPage?.id);
      if (!isDbPage) return;

      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      saveTimeoutRef.current = setTimeout(() => {
        saveCurrentPage();
      }, 2000); // Auto-save after 2 seconds of inactivity
    }

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [state.isDirty, state.currentPage, state.savedPages, saveCurrentPage]);

  // Load pages on mount
  useEffect(() => {
    loadSavedPages();
  }, [loadSavedPages]);

  const value: EditorContextType = {
    state,
    dispatch,
    selectNode: (nodeId) => dispatch({ type: 'SELECT_NODE', payload: nodeId }),
    hoverNode: (nodeId) => dispatch({ type: 'HOVER_NODE', payload: nodeId }),
    updateNode: (nodeId, updates) => dispatch({ type: 'UPDATE_NODE', payload: { nodeId, updates } }),
    addNode: (parentId, node, index) => dispatch({ type: 'ADD_NODE', payload: { parentId, node, index } }),
    deleteNode: (nodeId) => dispatch({ type: 'DELETE_NODE', payload: nodeId }),
    moveNode: (nodeId, newParentId, index) => dispatch({ type: 'MOVE_NODE', payload: { nodeId, newParentId, index } }),
    reorderChildren: (parentId, fromIndex, toIndex) => dispatch({ type: 'REORDER_CHILDREN', payload: { parentId, fromIndex, toIndex } }),
    setBreakpoint: (breakpoint) => dispatch({ type: 'SET_BREAKPOINT', payload: breakpoint }),
    setBreakpointConfig: (config) => dispatch({ type: 'SET_BREAKPOINT_CONFIG', payload: config }),
    togglePreview: () => dispatch({ type: 'TOGGLE_PREVIEW' }),
    undo: () => dispatch({ type: 'UNDO' }),
    redo: () => dispatch({ type: 'REDO' }),
    getSelectedNode: () => {
      if (!state.selectedNodeId || !state.currentPage) return null;
      return findNodeById(state.currentPage.rootNode, state.selectedNodeId);
    },
    findNodeParent: (nodeId: string) => {
      if (!state.currentPage) return null;
      return findParent(state.currentPage.rootNode, nodeId, null);
    },
    loadSavedPages,
    switchToPage,
    saveCurrentPage,
    addSavedPage: (page) => dispatch({ type: 'ADD_SAVED_PAGE', payload: page }),
    updateSavedPage: (page) => dispatch({ type: 'UPDATE_SAVED_PAGE', payload: page }),
    updatePageStructure: (page) => dispatch({ type: 'UPDATE_PAGE_STRUCTURE', payload: page }),
  };

  return (
    <EditorContext.Provider value={value}>
      {children}
    </EditorContext.Provider>
  );
};

// Hook
export const useEditor = (): EditorContextType => {
  const context = useContext(EditorContext);
  if (!context) {
    throw new Error('useEditor must be used within an EditorProvider');
  }
  return context;
};

export default EditorContext;
