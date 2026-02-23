import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useComponentBuilder } from '@/context/ComponentBuilderContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  ArrowLeft, 
  Save, 
  Eye, 
  EyeOff, 
  Undo2, 
  Redo2,
  Monitor,
  Tablet,
  Smartphone,
  Upload,
  Settings,
  Code,
  Copy,
  Check
} from 'lucide-react';
import { Breakpoint, ComponentClassification } from '@/types/builder';

interface ComponentBuilderToolbarProps {
  showSettings?: boolean;
  onToggleSettings?: () => void;
}

export const ComponentBuilderToolbar: React.FC<ComponentBuilderToolbarProps> = ({
  showSettings = false,
  onToggleSettings,
}) => {
  const navigate = useNavigate();
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const { 
    state, 
    updateComponentMeta, 
    saveComponent, 
    togglePreview,
    setBreakpoint,
    undo,
    redo
  } = useComponentBuilder();

  const handleCopyJson = () => {
    if (!state.currentComponent) return;
    // Export without design_system - components are design system agnostic
    const json = JSON.stringify({
      name: state.currentComponent.name,
      slug: state.currentComponent.slug,
      type: state.currentComponent.type,
      category: state.currentComponent.category,
      description: state.currentComponent.description,
      tags: state.currentComponent.tags,
      root_node: state.currentComponent.root_node,
    }, null, 2);
    navigator.clipboard.writeText(json);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const { currentComponent, isPreviewMode, breakpoint, isDirty, history } = state;

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    updateComponentMeta({ name, slug });
  };

  const handleTypeChange = (value: ComponentClassification) => {
    updateComponentMeta({ type: value });
  };

  const handlePublish = async () => {
    updateComponentMeta({ is_published: true });
    await saveComponent();
  };

  const breakpointButtons: { value: Breakpoint; icon: React.ReactNode; label: string }[] = [
    { value: 'desktop', icon: <Monitor size={18} />, label: 'Desktop' },
    { value: 'tablet', icon: <Tablet size={18} />, label: 'Tablet' },
    { value: 'mobile', icon: <Smartphone size={18} />, label: 'Mobile' },
  ];

  return (
    <header className="editor-toolbar">
      <div className="flex items-center gap-4">
        <Link 
          to="/components" 
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={16} />
          <span className="text-sm">Back</span>
        </Link>
        <div className="h-6 w-px bg-border" />
        <div className="font-semibold text-lg">
          <span className="text-primary">Pente</span>
          <span className="text-muted-foreground ml-1">Components</span>
        </div>
        <div className="h-6 w-px bg-border" />
        <Input
          value={currentComponent?.name || ''}
          onChange={handleNameChange}
          placeholder="Component Name"
          className="w-48 h-8 text-sm"
        />
        <Select 
          value={currentComponent?.type || 'component'} 
          onValueChange={handleTypeChange}
        >
          <SelectTrigger className="w-32 h-8 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="layout">Layout</SelectItem>
            <SelectItem value="component">Component</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        {/* Undo/Redo */}
        <button
          onClick={undo}
          disabled={history.past.length === 0}
          className="btn-icon disabled:opacity-30"
          title="Undo"
        >
          <Undo2 size={18} />
        </button>
        <button
          onClick={redo}
          disabled={history.future.length === 0}
          className="btn-icon disabled:opacity-30"
          title="Redo"
        >
          <Redo2 size={18} />
        </button>

        <div className="h-6 w-px bg-border mx-2" />

        {/* Breakpoint switcher */}
        <div className="flex bg-secondary rounded-lg p-1">
          {breakpointButtons.map(({ value, icon, label }) => (
            <button
              key={value}
              onClick={() => setBreakpoint(value)}
              className={`btn-icon ${breakpoint === value ? 'active' : ''}`}
              title={label}
            >
              {icon}
            </button>
          ))}
        </div>

        <div className="h-6 w-px bg-border mx-2" />

        {/* Preview toggle */}
        <button
          onClick={togglePreview}
          className={`btn-icon ${isPreviewMode ? 'active' : ''}`}
          title={isPreviewMode ? 'Exit Preview' : 'Preview'}
        >
          {isPreviewMode ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>

        {/* Settings toggle */}
        {onToggleSettings && (
          <button
            onClick={onToggleSettings}
            className={`btn-icon ${showSettings ? 'active' : ''}`}
            title="Component Settings"
          >
            <Settings size={18} />
          </button>
        )}

        {/* View JSON */}
        <button
          onClick={() => setShowJsonModal(true)}
          className="btn-icon"
          title="View JSON"
        >
          <Code size={18} />
        </button>

        {/* Save */}
        <button
          onClick={saveComponent}
          disabled={!isDirty}
          className="btn-icon disabled:opacity-30"
          title="Save"
        >
          <Save size={18} />
        </button>

        {/* Publish */}
        <button 
          onClick={handlePublish}
          className="ml-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium text-sm hover:bg-primary-hover transition-colors flex items-center gap-2"
        >
          <Upload size={16} />
          Publish
        </button>
      </div>

      {/* JSON Modal */}
      <Dialog open={showJsonModal} onOpenChange={setShowJsonModal}>
        <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Component JSON Structure</span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyJson}
                className="mr-8"
              >
                {copied ? <Check size={16} className="mr-1" /> : <Copy size={16} className="mr-1" />}
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-auto bg-muted rounded-lg p-4">
            <pre className="text-xs font-mono text-foreground whitespace-pre-wrap">
              {currentComponent && JSON.stringify({
                name: currentComponent.name,
                slug: currentComponent.slug,
                type: currentComponent.type,
                category: currentComponent.category,
                description: currentComponent.description,
                tags: currentComponent.tags,
                root_node: currentComponent.root_node,
              }, null, 2)}
            </pre>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Note: Design system is not included. Components adapt to the active design system at runtime.
          </p>
        </DialogContent>
      </Dialog>
    </header>
  );
};
