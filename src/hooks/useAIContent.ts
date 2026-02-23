import { useState, useEffect, useCallback } from 'react';
import { Node } from '@/types/builder';

export type ChildrenMode = 'similar' | 'unique';

export interface AIContentState {
  aiModalOpen: boolean;
  aiModalNode: Node | null;
  aiModalChildrenMode: ChildrenMode | undefined;
  aiEnabledNodes: Record<string, boolean>;
  aiNodeModes: Record<string, ChildrenMode>;
}

export interface AIContentActions {
  handleOpenAIContentModal: (node: Node, childrenMode?: ChildrenMode) => void;
  handleCloseAIContentModal: () => void;
  handleToggleAI: (nodeId: string, enabled: boolean, childrenMode?: ChildrenMode) => void;
  loadAIEnabledStates: () => Promise<void>;
}

export function useAIContent(currentPageId: string | null) {
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiModalNode, setAiModalNode] = useState<Node | null>(null);
  const [aiModalChildrenMode, setAiModalChildrenMode] = useState<ChildrenMode | undefined>(undefined);
  const [aiEnabledNodes, setAiEnabledNodes] = useState<Record<string, boolean>>({});
  const [aiNodeModes, setAiNodeModes] = useState<Record<string, ChildrenMode>>({});

  const loadAIEnabledStates = useCallback(async () => {
    if (!currentPageId) return;
    
    try {
      // Note: AI content endpoints are not yet available in API
      console.log('AI content data would be loaded from:', {
        endpoint: '/ai_content_data',
        params: { page_id: currentPageId }
      });
      
      // Mock data - replace with your API call
      const data: Array<{ node_id: string; is_enabled: boolean | null; field_descriptions: Record<string, unknown> | null }> = [];

      const enabledStates: Record<string, boolean> = {};
      const nodeModes: Record<string, ChildrenMode> = {};
      data?.forEach(item => {
        enabledStates[item.node_id] = item.is_enabled ?? false;
        const fieldDesc = item.field_descriptions as Record<string, unknown> | null;
        if (fieldDesc && fieldDesc._mode === 'unique') {
          nodeModes[item.node_id] = 'unique';
        } else {
          nodeModes[item.node_id] = 'similar';
        }
      });
      setAiEnabledNodes(enabledStates);
      setAiNodeModes(nodeModes);
    } catch (err) {
      console.error('Error loading AI enabled states:', err);
    }
  }, [currentPageId]);

  useEffect(() => {
    if (currentPageId) {
      loadAIEnabledStates();
    }
  }, [currentPageId, loadAIEnabledStates]);

  const handleOpenAIContentModal = useCallback((node: Node, childrenMode?: ChildrenMode) => {
    setAiModalNode(node);
    setAiModalChildrenMode(childrenMode || aiNodeModes[node.id]);
    setAiModalOpen(true);
  }, [aiNodeModes]);

  const handleCloseAIContentModal = useCallback(() => {
    setAiModalOpen(false);
    setAiModalNode(null);
    setAiModalChildrenMode(undefined);
    loadAIEnabledStates();
  }, [loadAIEnabledStates]);

  const handleToggleAI = useCallback(async (nodeId: string, enabled: boolean, childrenMode?: ChildrenMode) => {
    if (!currentPageId) return;

    setAiEnabledNodes(prev => ({ ...prev, [nodeId]: enabled }));
    if (childrenMode) {
      setAiNodeModes(prev => ({ ...prev, [nodeId]: childrenMode }));
    }

    if (enabled) {
      console.log('[API] toggleAI: POST/PUT /ai_content_data', {
        page_id: currentPageId,
        node_id: nodeId,
        is_enabled: enabled,
      });
    } else {
      console.log('[API] toggleAI: PUT /ai_content_data', {
        page_id: currentPageId,
        node_id: nodeId,
        is_enabled: false,
      });
    }
  }, [currentPageId]);

  return {
    state: {
      aiModalOpen,
      aiModalNode,
      aiModalChildrenMode,
      aiEnabledNodes,
      aiNodeModes,
    },
    actions: {
      handleOpenAIContentModal,
      handleCloseAIContentModal,
      handleToggleAI,
      loadAIEnabledStates,
    },
  };
}
