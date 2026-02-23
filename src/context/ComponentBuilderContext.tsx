import React, {
  createContext,
  useContext,
  useReducer,
  ReactNode,
  useCallback,
  useRef,
  useEffect,
} from "react";
import {
  ComponentBuilderState,
  ComponentRecord,
  ComponentDesignSystem,
  DesignSystemPreset,
  Breakpoint,
  BreakpointConfig,
  DEFAULT_BREAKPOINTS,
  Node,
} from "@/types/builder";
import { useToast } from "@/hooks/use-toast";
import { componentsService } from "@/services/components.service";
import { designSystemService } from "@/services/designSystem.service";

// Default root node for new components (no minHeight: 100vh like pages)
export const defaultComponentRootNode: Node = {
  id: "component-root",
  nodeType: "container",
  layout: {
    display: "flex",
    flexDirection: "column",
    padding: "16px",
  },
  style: {
    backgroundColor: "transparent",
  },
  children: [],
};

// Default design system values
export const defaultDesignSystem: ComponentDesignSystem = {
  colors: {
    "--background": "0 0% 100%",
    "--foreground": "222 47% 11%",
    "--primary": "221 83% 53%",
    "--primary-foreground": "210 40% 98%",
    "--card": "0 0% 100%",
    "--card-foreground": "222 47% 11%",
    "--secondary": "210 40% 96%",
    "--secondary-foreground": "222 47% 11%",
    "--muted": "210 40% 96%",
    "--muted-foreground": "215 16% 47%",
    "--accent": "210 40% 96%",
    "--accent-foreground": "222 47% 11%",
    "--destructive": "0 84% 60%",
    "--destructive-foreground": "210 40% 98%",
    "--success": "142 76% 36%",
    "--success-foreground": "355 100% 97%",
    "--border": "214 32% 91%",
    "--input": "214 32% 91%",
    "--ring": "221 83% 53%",
  },
  typography: {
    "--font-sans": "Inter, sans-serif",
    "--font-mono": "JetBrains Mono, monospace",
  },
  spacing: {
    "--radius": "0.5rem",
    "--spacing-xs": "0.25rem",
    "--spacing-sm": "0.5rem",
    "--spacing-md": "1rem",
    "--spacing-lg": "1.5rem",
    "--spacing-xl": "2rem",
  },
};

// Initial state
const initialState: ComponentBuilderState = {
  currentComponent: null,
  selectedNodeId: null,
  hoveredNodeId: null,
  breakpoint: "desktop",
  breakpointConfig: DEFAULT_BREAKPOINTS,
  isPreviewMode: false,
  isDirty: false,
  history: {
    past: [],
    future: [],
  },
  activeDesignSystem: defaultDesignSystem,
  presets: [],
  selectedPresetId: null,
};

// Actions
export type ComponentBuilderAction =
  | { type: "SET_COMPONENT"; payload: ComponentRecord | null }
  | { type: "SELECT_NODE"; payload: string | null }
  | { type: "HOVER_NODE"; payload: string | null }
  | { type: "SET_BREAKPOINT"; payload: Breakpoint }
  | { type: "SET_BREAKPOINT_CONFIG"; payload: BreakpointConfig }
  | { type: "TOGGLE_PREVIEW" }
  | { type: "UPDATE_NODE"; payload: { nodeId: string; updates: Partial<Node> } }
  | {
      type: "ADD_NODE";
      payload: { parentId: string; node: Node; index?: number };
    }
  | { type: "DELETE_NODE"; payload: string }
  | {
      type: "MOVE_NODE";
      payload: { nodeId: string; newParentId: string; index: number };
    }
  | {
      type: "REORDER_CHILDREN";
      payload: { parentId: string; fromIndex: number; toIndex: number };
    }
  | {
      type: "UPDATE_COMPONENT_META";
      payload: Partial<
        Omit<ComponentRecord, "id" | "user_id" | "created_at" | "updated_at">
      >;
    }
  | { type: "UPDATE_DESIGN_SYSTEM"; payload: ComponentDesignSystem }
  | { type: "SET_ROOT_NODE"; payload: Node }
  | { type: "SET_ACTIVE_DESIGN_SYSTEM"; payload: ComponentDesignSystem }
  | { type: "SET_PRESETS"; payload: DesignSystemPreset[] }
  | { type: "SET_SELECTED_PRESET"; payload: string | null }
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "MARK_CLEAN" };

// Helper: Find and update node in tree
function updateNodeInTree(
  root: Node,
  nodeId: string,
  updates: Partial<Node>,
): Node {
  if (root.id === nodeId) {
    return { ...root, ...updates };
  }
  if (root.children) {
    return {
      ...root,
      children: root.children.map((child) =>
        updateNodeInTree(child, nodeId, updates),
      ),
    };
  }
  return root;
}

// Helper: Add node to tree
function addNodeToTree(
  root: Node,
  parentId: string,
  newNode: Node,
  index?: number,
): Node {
  if (root.id === parentId) {
    const children = root.children || [];
    const newChildren =
      index !== undefined
        ? [...children.slice(0, index), newNode, ...children.slice(index)]
        : [...children, newNode];
    return { ...root, children: newChildren };
  }

  if (root.children) {
    return {
      ...root,
      children: root.children.map((child) =>
        addNodeToTree(child, parentId, newNode, index),
      ),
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
  parent: Node | null = null,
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
  index: number,
): Node {
  const nodeInfo = findNodeAndParent(root, nodeId);
  if (!nodeInfo) return root;

  const nodeToMove = nodeInfo.node;
  let newRoot = deleteNodeFromTree(root, nodeId);
  if (!newRoot) return root;

  newRoot = addNodeToTree(newRoot, newParentId, nodeToMove, index);
  return newRoot;
}

// Helper: Reorder children within same parent
function reorderChildrenInTree(
  root: Node,
  parentId: string,
  fromIndex: number,
  toIndex: number,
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
        reorderChildrenInTree(child, parentId, fromIndex, toIndex),
      ),
    };
  }
  return root;
}

// Reducer
function componentBuilderReducer(
  state: ComponentBuilderState,
  action: ComponentBuilderAction,
): ComponentBuilderState {
  switch (action.type) {
    case "SET_COMPONENT":
      return {
        ...state,
        currentComponent: action.payload,
        selectedNodeId: null,
        isDirty: false,
        history: { past: [], future: [] },
      };

    case "SELECT_NODE":
      return { ...state, selectedNodeId: action.payload };

    case "HOVER_NODE":
      return { ...state, hoveredNodeId: action.payload };

    case "SET_BREAKPOINT":
      return { ...state, breakpoint: action.payload };

    case "SET_BREAKPOINT_CONFIG":
      return { ...state, breakpointConfig: action.payload };

    case "TOGGLE_PREVIEW":
      return {
        ...state,
        isPreviewMode: !state.isPreviewMode,
        selectedNodeId: null,
        hoveredNodeId: null,
      };

    case "UPDATE_NODE": {
      if (!state.currentComponent) return state;
      const updatedRootNode = updateNodeInTree(
        state.currentComponent.root_node,
        action.payload.nodeId,
        action.payload.updates,
      );
      return {
        ...state,
        currentComponent: {
          ...state.currentComponent,
          root_node: updatedRootNode,
          updated_at: new Date().toISOString(),
        },
        isDirty: true,
        history: {
          past: [...state.history.past, state.currentComponent.root_node],
          future: [],
        },
      };
    }

    case "ADD_NODE": {
      if (!state.currentComponent) return state;
      const updatedRootNode = addNodeToTree(
        state.currentComponent.root_node,
        action.payload.parentId,
        action.payload.node,
        action.payload.index,
      );
      return {
        ...state,
        currentComponent: {
          ...state.currentComponent,
          root_node: updatedRootNode,
          updated_at: new Date().toISOString(),
        },
        selectedNodeId: action.payload.node.id,
        isDirty: true,
        history: {
          past: [...state.history.past, state.currentComponent.root_node],
          future: [],
        },
      };
    }

    case "DELETE_NODE": {
      if (!state.currentComponent) return state;
      const updatedRootNode = deleteNodeFromTree(
        state.currentComponent.root_node,
        action.payload,
      );
      if (!updatedRootNode) return state;
      return {
        ...state,
        currentComponent: {
          ...state.currentComponent,
          root_node: updatedRootNode,
          updated_at: new Date().toISOString(),
        },
        selectedNodeId: null,
        isDirty: true,
        history: {
          past: [...state.history.past, state.currentComponent.root_node],
          future: [],
        },
      };
    }

    case "MOVE_NODE": {
      if (!state.currentComponent) return state;
      const { nodeId, newParentId, index } = action.payload;
      const updatedRootNode = moveNodeInTree(
        state.currentComponent.root_node,
        nodeId,
        newParentId,
        index,
      );
      return {
        ...state,
        currentComponent: {
          ...state.currentComponent,
          root_node: updatedRootNode,
          updated_at: new Date().toISOString(),
        },
        isDirty: true,
        history: {
          past: [...state.history.past, state.currentComponent.root_node],
          future: [],
        },
      };
    }

    case "REORDER_CHILDREN": {
      if (!state.currentComponent) return state;
      const { parentId, fromIndex, toIndex } = action.payload;
      const updatedRootNode = reorderChildrenInTree(
        state.currentComponent.root_node,
        parentId,
        fromIndex,
        toIndex,
      );
      return {
        ...state,
        currentComponent: {
          ...state.currentComponent,
          root_node: updatedRootNode,
          updated_at: new Date().toISOString(),
        },
        isDirty: true,
        history: {
          past: [...state.history.past, state.currentComponent.root_node],
          future: [],
        },
      };
    }

    case "UPDATE_COMPONENT_META": {
      if (!state.currentComponent) return state;
      return {
        ...state,
        currentComponent: {
          ...state.currentComponent,
          ...action.payload,
          updated_at: new Date().toISOString(),
        },
        isDirty: true,
      };
    }

    case "UPDATE_DESIGN_SYSTEM": {
      if (!state.currentComponent) return state;
      return {
        ...state,
        currentComponent: {
          ...state.currentComponent,
          design_system: action.payload,
          updated_at: new Date().toISOString(),
        },
        isDirty: true,
      };
    }

    case "UNDO": {
      if (state.history.past.length === 0 || !state.currentComponent)
        return state;
      const previous = state.history.past[state.history.past.length - 1];
      const newPast = state.history.past.slice(0, -1);
      return {
        ...state,
        currentComponent: {
          ...state.currentComponent,
          root_node: previous,
        },
        isDirty: true,
        history: {
          past: newPast,
          future: [state.currentComponent.root_node, ...state.history.future],
        },
      };
    }

    case "REDO": {
      if (state.history.future.length === 0 || !state.currentComponent)
        return state;
      const next = state.history.future[0];
      const newFuture = state.history.future.slice(1);
      return {
        ...state,
        currentComponent: {
          ...state.currentComponent,
          root_node: next,
        },
        isDirty: true,
        history: {
          past: [...state.history.past, state.currentComponent.root_node],
          future: newFuture,
        },
      };
    }

    case "MARK_CLEAN":
      return { ...state, isDirty: false };

    case "SET_ROOT_NODE": {
      if (!state.currentComponent) return state;
      return {
        ...state,
        currentComponent: {
          ...state.currentComponent,
          root_node: action.payload,
          updated_at: new Date().toISOString(),
        },
        selectedNodeId: null,
        isDirty: true,
        history: {
          past: [...state.history.past, state.currentComponent.root_node],
          future: [],
        },
      };
    }

    case "SET_ACTIVE_DESIGN_SYSTEM":
      return { ...state, activeDesignSystem: action.payload };

    case "SET_PRESETS":
      return { ...state, presets: action.payload };

    case "SET_SELECTED_PRESET":
      return { ...state, selectedPresetId: action.payload };

    default:
      return state;
  }
}

// Context
interface ComponentBuilderContextType {
  state: ComponentBuilderState;
  dispatch: React.Dispatch<ComponentBuilderAction>;
  selectNode: (nodeId: string | null) => void;
  hoverNode: (nodeId: string | null) => void;
  updateNode: (nodeId: string, updates: Partial<Node>) => void;
  addNode: (parentId: string, node: Node, index?: number) => void;
  deleteNode: (nodeId: string) => void;
  moveNode: (nodeId: string, newParentId: string, index: number) => void;
  reorderChildren: (
    parentId: string,
    fromIndex: number,
    toIndex: number,
  ) => void;
  setBreakpoint: (breakpoint: Breakpoint) => void;
  togglePreview: () => void;
  undo: () => void;
  redo: () => void;
  getSelectedNode: () => Node | null;
  findNodeParent: (nodeId: string) => Node | null;
  // Component methods
  updateComponentMeta: (
    updates: Partial<
      Omit<ComponentRecord, "id" | "user_id" | "created_at" | "updated_at">
    >,
  ) => void;
  updateDesignSystem: (designSystem: ComponentDesignSystem) => void;
  setRootNode: (rootNode: Node) => void;
  loadComponent: (componentId: string) => Promise<void>;
  saveComponent: () => Promise<void>;
  createNewComponent: (name: string, type: "layout" | "component") => void;
  // Design system preset methods
  setActiveDesignSystem: (designSystem: ComponentDesignSystem) => void;
  loadPresets: () => Promise<void>;
  selectPreset: (presetId: string) => void;
  saveAsPreset: (name: string) => Promise<void>;
}

const ComponentBuilderContext =
  createContext<ComponentBuilderContextType | null>(null);

// Provider
export const ComponentBuilderProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [state, dispatch] = useReducer(componentBuilderReducer, initialState);
  const { toast } = useToast();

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
  const findParent = (
    root: Node,
    nodeId: string,
    parent: Node | null = null,
  ): Node | null => {
    if (root.id === nodeId) return parent;
    if (root.children) {
      for (const child of root.children) {
        const result = findParent(child, nodeId, root);
        if (result) return result;
      }
    }
    return null;
  };

  // Load component from database
  const loadComponent = useCallback(
    async (componentId: string) => {
      try {
        const response = await componentsService.getComponentById(componentId);

        if (response.success) {
          const component = response.data.component;
          const componentRecord: ComponentRecord = {
            id: component.id,
            user_id: "placeholder-user",
            name: component.name,
            slug: component.slug,
            type: component.type as "component" | "layout",
            root_node: (component.root_node || {
              ...defaultComponentRootNode,
              id: `component-root-${Date.now()}`,
            }) as any,
            is_published: !!component.publishedAt,
            category: component.categoryId || undefined,
            description: component.description || undefined,
            thumbnail_url: component.thumbnail || undefined,
            tags: component.tags || [],
            design_system: undefined,
            created_at: component.createdAt,
            updated_at: component.updatedAt,
          };
          dispatch({ type: "SET_COMPONENT", payload: componentRecord });
        } else {
          throw new Error("Failed to load component");
        }
      } catch (error) {
        console.error("Error loading component:", error);
        toast({
          title: "Error",
          description: "Failed to load component.",
          variant: "destructive",
        });
      }
    },
    [toast],
  );

  // Save component to database
  const saveComponent = useCallback(async () => {
    if (!state.currentComponent) return;

    try {
      // Component should already be created via createNewComponent
      // This function now only updates the node structure
      if (state.currentComponent.id) {
        await componentsService.updateComponentNode(
          state.currentComponent.id,
          { nodeData: state.currentComponent.root_node },
        );
        toast({
          title: "Component Updated",
          description: `"${state.currentComponent.name}" has been updated.`,
        });
      } else {
        toast({
          title: "Error",
          description: "No component ID found. Please create the component first.",
          variant: "destructive",
        });
        return;
      }

      dispatch({ type: "MARK_CLEAN" });
    } catch (error) {
      console.error("Error saving component:", error);
      toast({
        title: "Error",
        description: "Failed to save component.",
        variant: "destructive",
      });
    }
  }, [state.currentComponent, toast]);

  // Create new component in local state
  const createNewComponent = useCallback(
    (name: string, type: "layout" | "component") => {
      const slug = name
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");
      const newComponent: ComponentRecord = {
        id: `new-${Date.now()}`,
        user_id: "",
        name,
        slug,
        type,
        root_node: {
          ...defaultComponentRootNode,
          id: `component-root-${Date.now()}`,
        },
        is_published: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      dispatch({ type: "SET_COMPONENT", payload: newComponent });
    },
    [],
  );

  // Load presets from database
  const loadPresets = useCallback(async () => {
    try {
      const response = await designSystemService.getPresets();
      if (response.success) {
        const presets: DesignSystemPreset[] = response.data.items.map(
          (preset) => ({
            id: preset.id,
            user_id: null,
            name: preset.name,
            colors: preset.variables?.colors || {},
            typography: preset.variables?.typography || {},
            spacing: preset.variables?.spacing || {},
            is_default: preset.isDefault,
            created_at: preset.createdAt,
            updated_at: preset.updatedAt,
          }),
        );
        dispatch({ type: "SET_PRESETS", payload: presets });
      }
    } catch (error) {
      console.error("Error loading presets:", error);
    }
  }, []);

  // Select a preset and apply it as active design system
  const selectPreset = useCallback(
    (presetId: string) => {
      const preset = state.presets.find((p) => p.id === presetId);
      if (preset) {
        dispatch({ type: "SET_SELECTED_PRESET", payload: presetId });
        dispatch({
          type: "SET_ACTIVE_DESIGN_SYSTEM",
          payload: {
            colors: preset.colors,
            typography: preset.typography,
            spacing: preset.spacing,
          },
        });
      }
    },
    [state.presets],
  );

  // Save current active design system as a new preset
  const saveAsPreset = useCallback(
    async (name: string) => {
      if (!state.activeDesignSystem) return;

      try {
        // Note: There's no create preset endpoint in the API contract
        // This would need to be added to the backend
        console.log("Save as preset (not implemented in API):", {
          name,
          colors: state.activeDesignSystem.colors,
          typography: state.activeDesignSystem.typography,
          spacing: state.activeDesignSystem.spacing,
          is_default: false,
        });

        toast({
          title: "Preset Save",
          description: `Design system preset "${name}" save requires backend implementation.`,
        });
      } catch (error) {
        console.error("Error saving preset:", error);
        toast({
          title: "Error",
          description: "Failed to save preset.",
          variant: "destructive",
        });
      }
    },
    [state.activeDesignSystem, toast],
  );

  // Set active design system directly
  const setActiveDesignSystem = useCallback(
    (designSystem: ComponentDesignSystem) => {
      dispatch({ type: "SET_ACTIVE_DESIGN_SYSTEM", payload: designSystem });
    },
    [],
  );

  // Load presets on mount
  useEffect(() => {
    loadPresets();
  }, [loadPresets]);

  // Convenience methods
  const selectNode = (nodeId: string | null) =>
    dispatch({ type: "SELECT_NODE", payload: nodeId });
  const hoverNode = (nodeId: string | null) =>
    dispatch({ type: "HOVER_NODE", payload: nodeId });
  const updateNode = (nodeId: string, updates: Partial<Node>) =>
    dispatch({ type: "UPDATE_NODE", payload: { nodeId, updates } });
  const addNode = (parentId: string, node: Node, index?: number) =>
    dispatch({ type: "ADD_NODE", payload: { parentId, node, index } });
  const deleteNode = (nodeId: string) =>
    dispatch({ type: "DELETE_NODE", payload: nodeId });
  const moveNode = (nodeId: string, newParentId: string, index: number) =>
    dispatch({ type: "MOVE_NODE", payload: { nodeId, newParentId, index } });
  const reorderChildren = (
    parentId: string,
    fromIndex: number,
    toIndex: number,
  ) =>
    dispatch({
      type: "REORDER_CHILDREN",
      payload: { parentId, fromIndex, toIndex },
    });
  const setBreakpoint = (breakpoint: Breakpoint) =>
    dispatch({ type: "SET_BREAKPOINT", payload: breakpoint });
  const togglePreview = () => dispatch({ type: "TOGGLE_PREVIEW" });
  const undo = () => dispatch({ type: "UNDO" });
  const redo = () => dispatch({ type: "REDO" });
  const updateComponentMeta = (
    updates: Partial<
      Omit<ComponentRecord, "id" | "user_id" | "created_at" | "updated_at">
    >,
  ) => dispatch({ type: "UPDATE_COMPONENT_META", payload: updates });
  const updateDesignSystem = (designSystem: ComponentDesignSystem) =>
    dispatch({ type: "UPDATE_DESIGN_SYSTEM", payload: designSystem });
  const setRootNode = (rootNode: Node) =>
    dispatch({ type: "SET_ROOT_NODE", payload: rootNode });

  const getSelectedNode = () => {
    if (!state.selectedNodeId || !state.currentComponent) return null;
    return findNodeById(state.currentComponent.root_node, state.selectedNodeId);
  };

  const findNodeParent = (nodeId: string) => {
    if (!state.currentComponent) return null;
    return findParent(state.currentComponent.root_node, nodeId);
  };

  const value: ComponentBuilderContextType = {
    state,
    dispatch,
    selectNode,
    hoverNode,
    updateNode,
    addNode,
    deleteNode,
    moveNode,
    reorderChildren,
    setBreakpoint,
    togglePreview,
    undo,
    redo,
    getSelectedNode,
    findNodeParent,
    updateComponentMeta,
    updateDesignSystem,
    setRootNode,
    loadComponent,
    saveComponent,
    createNewComponent,
    setActiveDesignSystem,
    loadPresets,
    selectPreset,
    saveAsPreset,
  };

  return (
    <ComponentBuilderContext.Provider value={value}>
      {children}
    </ComponentBuilderContext.Provider>
  );
};

// Hook
export const useComponentBuilder = () => {
  const context = useContext(ComponentBuilderContext);
  if (!context) {
    throw new Error(
      "useComponentBuilder must be used within a ComponentBuilderProvider",
    );
  }
  return context;
};
