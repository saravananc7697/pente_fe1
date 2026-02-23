import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ComponentBuilderProvider, useComponentBuilder } from '@/context/ComponentBuilderContext';
import { AnimationProvider } from '@/context/AnimationContext';
import { ComponentBuilderToolbar } from '@/components/component-builder/ComponentBuilderToolbar';
import { ComponentBuilderSidebar } from '@/components/component-builder/ComponentBuilderSidebar';
import { ComponentBuilderCanvas } from '@/components/component-builder/ComponentBuilderCanvas';
import { ComponentPropertiesPanel } from '@/components/component-builder/ComponentPropertiesPanel';
import { ComponentSettingsPanel } from '@/components/component-builder/ComponentSettingsPanel';
import { useBuilderKeyboard } from '@/hooks/useBuilderKeyboard';
import { Loader2 } from 'lucide-react';
import '@/App.css';

const ComponentBuilderInner: React.FC = () => {
  const { componentId } = useParams<{ componentId?: string }>();
  const navigate = useNavigate();
  const { state, loadComponent, deleteNode, addNode, findNodeParent, getSelectedNode, undo, redo } = useComponentBuilder();
  const [isLoading, setIsLoading] = useState(true);

  // Keyboard shortcuts for delete, copy, paste, undo, redo
  useBuilderKeyboard({
    selectedNodeId: state.selectedNodeId,
    rootNode: state.currentComponent?.root_node ?? null,
    isPreviewMode: state.isPreviewMode,
    deleteNode,
    addNode,
    findNodeParent,
    getSelectedNode,
    undo,
    redo,
  });
  const [showSettings, setShowSettings] = useState(false);

  // Load component
  useEffect(() => {
    const init = async () => {
      if (componentId) {
        // Edit existing component
        await loadComponent(componentId);
      } else {
        // No component ID, redirect to create page
        navigate('/components/create');
        return;
      }
      setIsLoading(false);
    };

    init();
  }, [componentId, loadComponent, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!state.currentComponent) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Component not found</div>
      </div>
    );
  }

  return (
    <div className="editor-layout">
      <ComponentBuilderToolbar 
        showSettings={showSettings} 
        onToggleSettings={() => setShowSettings(!showSettings)} 
      />
      <div className="editor-main">
        <ComponentBuilderSidebar />
        <ComponentBuilderCanvas />
        {showSettings ? (
          <ComponentSettingsPanel onClose={() => setShowSettings(false)} />
        ) : (
          <ComponentPropertiesPanel />
        )}
      </div>
    </div>
  );
};

const ComponentBuilder: React.FC = () => {
  const { componentId } = useParams<{ componentId?: string }>();
  
  return (
    <AnimationProvider projectId={componentId || 'new-component'}>
      <ComponentBuilderProvider>
        <ComponentBuilderInner />
      </ComponentBuilderProvider>
    </AnimationProvider>
  );
};

export default ComponentBuilder;
