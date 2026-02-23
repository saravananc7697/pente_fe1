import React, { useEffect, useRef, useState } from 'react';
import { useComponentBuilder } from '@/context/ComponentBuilderContext';
import { Node, KeyframeDefinition, LibraryAnimation, LayoutProps, StyleProps } from '@/types/builder';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import StylePanel from '@/components/builder/StylePanel';
import InteractivityPanel from '@/components/builder/InteractivityPanel';
import MediaGallery from '@/components/builder/MediaGallery';
import AnimationPanel from '@/components/builder/AnimationPanel';
import { Settings, Palette, Zap, FileText, PanelRightClose, PanelRight, Image as ImageIcon, Sparkles } from 'lucide-react';

export const ComponentPropertiesPanel: React.FC = () => {
  const { state, updateNode, findNodeParent } = useComponentBuilder();
  const [activeTab, setActiveTab] = useState('content');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mediaGalleryOpen, setMediaGalleryOpen] = useState(false);
  const [mediaGalleryType, setMediaGalleryType] = useState<'image' | 'video' | 'all'>('image');
  const [mediaTargetField, setMediaTargetField] = useState<string>('src');
  const styleUpdateBufferRef = useRef<{
    nodeId: string;
    style: Record<string, string | number | undefined>;
  } | null>(null);
  const styleFlushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (styleFlushTimerRef.current) {
        clearTimeout(styleFlushTimerRef.current);
      }
      styleUpdateBufferRef.current = null;
    };
  }, []);

  // Find selected node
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

  const selectedNode = state.selectedNodeId && state.currentComponent
    ? findNodeById(state.currentComponent.root_node, state.selectedNodeId)
    : null;
  
  const parentNode = selectedNode ? findNodeParent(selectedNode.id) : null;

  const openMediaGallery = (type: 'image' | 'video' | 'all', targetField: string = 'src') => {
    setMediaGalleryType(type);
    setMediaTargetField(targetField);
    setMediaGalleryOpen(true);
  };

  const handleMediaSelect = (url: string) => {
    if (selectedNode) {
      handleContentChange(mediaTargetField, url);
    }
  };

  if (isCollapsed) {
    return (
      <aside className="w-10 border-l border-border bg-card flex flex-col items-center py-2 gap-2">
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-2 hover:bg-accent rounded text-muted-foreground hover:text-foreground transition-colors"
          title="Expand Properties"
        >
          <PanelRight size={16} />
        </button>
        {selectedNode && (
          <>
            <button
              onClick={() => { setIsCollapsed(false); setActiveTab('content'); }}
              className="p-2 hover:bg-accent rounded text-muted-foreground hover:text-foreground transition-colors"
              title="Content"
            >
              <FileText size={16} />
            </button>
            <button
              onClick={() => { setIsCollapsed(false); setActiveTab('style'); }}
              className="p-2 hover:bg-accent rounded text-muted-foreground hover:text-foreground transition-colors"
              title="Style"
            >
              <Palette size={16} />
            </button>
            <button
              onClick={() => { setIsCollapsed(false); setActiveTab('events'); }}
              className="p-2 hover:bg-accent rounded text-muted-foreground hover:text-foreground transition-colors"
              title="Events"
            >
              <Zap size={16} />
            </button>
          </>
        )}
      </aside>
    );
  }

  if (!selectedNode) {
    return (
      <aside className="editor-sidebar-right">
        <div className="flex items-center justify-between px-3 py-2 border-b border-border">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Properties</span>
          <button
            onClick={() => setIsCollapsed(true)}
            className="p-1 hover:bg-accent rounded text-muted-foreground hover:text-foreground transition-colors"
            title="Collapse Sidebar"
          >
            <PanelRightClose size={14} />
          </button>
        </div>
        <div className="p-4 text-center text-muted-foreground text-sm">
          Select an element to edit its properties
        </div>
      </aside>
    );
  }

  const handleContentChange = (field: string, value: string) => {
    updateNode(selectedNode.id, {
      content: { ...selectedNode.content, [field]: value },
    });
  };

  const handleStyleChange = (field: string, value: string) => {
    const numericFields = ['opacity', 'zIndex'];
    const parsedValue = numericFields.includes(field) ? parseFloat(value) || 0 : value;
    
    // If value is '__REMOVE__' or empty string for certain fields, delete the property
    const shouldRemove = value === '__REMOVE__' || 
      (value === '' && ['animation', 'backgroundImage', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat', 'transform', 'transition'].includes(field));

    const baseStyle =
      styleUpdateBufferRef.current?.nodeId === selectedNode.id
        ? styleUpdateBufferRef.current.style
        : { ...(selectedNode.style || {}) };

    const nextStyle = { ...baseStyle };
    if (shouldRemove) {
      delete nextStyle[field];
    } else {
      nextStyle[field] = parsedValue;
    }

    styleUpdateBufferRef.current = {
      nodeId: selectedNode.id,
      style: nextStyle,
    };

    if (styleFlushTimerRef.current) {
      clearTimeout(styleFlushTimerRef.current);
    }

    styleFlushTimerRef.current = setTimeout(() => {
      const pending = styleUpdateBufferRef.current;
      if (!pending) return;

      updateNode(pending.nodeId, {
        style: pending.style,
      });

      styleUpdateBufferRef.current = null;
      styleFlushTimerRef.current = null;
    }, 0);
  };

  const handleLayoutChange = (field: string, value: string) => {
    const numericFields = ['zIndex'];
    const parsedValue = numericFields.includes(field) ? parseInt(value) || 0 : value;
    updateNode(selectedNode.id, {
      layout: { ...selectedNode.layout, [field]: parsedValue },
    });
  };

  const handleEventsChange = (events: typeof selectedNode.events) => {
    updateNode(selectedNode.id, { events });
  };

  const handleMetaChange = (field: string, value: string) => {
    updateNode(selectedNode.id, {
      meta: { ...selectedNode.meta, [field]: value },
    });
  };

  const handleClassNameChange = (className: string) => {
    updateNode(selectedNode.id, { className });
  };

  const handleKeyframesChange = (keyframes: Record<string, KeyframeDefinition>) => {
    updateNode(selectedNode.id, { keyframes });
  };

  const handleAnimationsChange = (animations: LibraryAnimation[]) => {
    updateNode(selectedNode.id, { animations });
  };

  // Responsive style change handler - writes to node.responsive[breakpoint]
  const handleResponsiveStyleChange = (breakpoint: 'tablet' | 'mobile', field: string, value: string) => {
    const numericFields = ['opacity', 'zIndex'];
    const parsedValue = numericFields.includes(field) ? parseFloat(value) || 0 : value;
    const existingResponsive = selectedNode.responsive || {};
    const existingBreakpoint = existingResponsive[breakpoint] || {};
    updateNode(selectedNode.id, {
      responsive: {
        ...existingResponsive,
        [breakpoint]: {
          ...existingBreakpoint,
          [field]: parsedValue,
        },
      },
    });
  };

  // Responsive layout change handler - writes to node.responsive[breakpoint]
  const handleResponsiveLayoutChange = (breakpoint: 'tablet' | 'mobile', field: string, value: string) => {
    const numericFields = ['zIndex'];
    const parsedValue = numericFields.includes(field) ? parseInt(value) || 0 : value;
    const existingResponsive = selectedNode.responsive || {};
    const existingBreakpoint = existingResponsive[breakpoint] || {};
    updateNode(selectedNode.id, {
      responsive: {
        ...existingResponsive,
        [breakpoint]: {
          ...existingBreakpoint,
          [field]: parsedValue,
        },
      },
    });
  };

  // Clear a specific responsive override
  const handleClearResponsiveOverride = (breakpoint: 'tablet' | 'mobile', field: string, type: 'style' | 'layout') => {
    const existingResponsive = selectedNode.responsive || {};
    const existingBreakpoint = { ...(existingResponsive[breakpoint] || {}) };
    delete (existingBreakpoint as any)[field];
    updateNode(selectedNode.id, {
      responsive: {
        ...existingResponsive,
        [breakpoint]: existingBreakpoint,
      },
    });
  };

  return (
    <aside className="editor-sidebar-right overflow-hidden flex flex-col">
      {/* Header with collapse button */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Properties</span>
        <button
          onClick={() => setIsCollapsed(true)}
          className="p-1 hover:bg-accent rounded text-muted-foreground hover:text-foreground transition-colors"
          title="Collapse Sidebar"
        >
          <PanelRightClose size={14} />
        </button>
      </div>

      {/* Element Info Header */}
      <div className="sidebar-section border-b">
        <div className="sidebar-section-header">
          <span className="sidebar-section-title">Element</span>
        </div>
        <div className="space-y-2">
          <input
            className="property-input font-medium"
            value={selectedNode.meta?.name || selectedNode.nodeType}
            onChange={(e) => handleMetaChange('name', e.target.value)}
            placeholder="Element name"
          />
          <div className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded">
            {selectedNode.nodeType} • {selectedNode.id.slice(0, 12)}...
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="w-full justify-start px-2 h-10 bg-transparent border-b rounded-none">
          <TabsTrigger value="content" className="text-xs gap-1 data-[state=active]:bg-accent">
            <FileText size={12} />
            Content
          </TabsTrigger>
          <TabsTrigger value="style" className="text-xs gap-1 data-[state=active]:bg-accent">
            <Palette size={12} />
            Style
          </TabsTrigger>
          <TabsTrigger value="animations" className="text-xs gap-1 data-[state=active]:bg-accent">
            <Sparkles size={12} />
            Animate
          </TabsTrigger>
          <TabsTrigger value="events" className="text-xs gap-1 data-[state=active]:bg-accent">
            <Zap size={12} />
            Events
          </TabsTrigger>
        </TabsList>

        <div className="flex-1 overflow-auto custom-scrollbar">
          {/* Content Tab */}
          <TabsContent value="content" className="m-0 p-4 space-y-4">
            {/* Text Content */}
            {['text', 'heading', 'button', 'link'].includes(selectedNode.nodeType) && (
              <div className="property-group">
                <label className="property-label">Text Content</label>
                <textarea
                  className="property-input resize-none"
                  rows={3}
                  value={selectedNode.content?.text || ''}
                  onChange={(e) => handleContentChange('text', e.target.value)}
                  placeholder="Enter text..."
                />
              </div>
            )}

            {/* Heading Level */}
            {selectedNode.nodeType === 'heading' && (
              <div className="property-group">
                <label className="property-label">Heading Level</label>
                <select
                  className="property-input"
                  value={selectedNode.content?.level || 2}
                  onChange={(e) => handleContentChange('level', e.target.value)}
                >
                  <option value={1}>H1</option>
                  <option value={2}>H2</option>
                  <option value={3}>H3</option>
                  <option value={4}>H4</option>
                  <option value={5}>H5</option>
                  <option value={6}>H6</option>
                </select>
              </div>
            )}

            {/* Rich Text */}
            {selectedNode.nodeType === 'richText' && (
              <div className="property-group">
                <label className="property-label">HTML Content</label>
                <textarea
                  className="property-input resize-none font-mono text-xs"
                  rows={6}
                  value={selectedNode.content?.html || ''}
                  onChange={(e) => handleContentChange('html', e.target.value)}
                  placeholder="<p>Your HTML here...</p>"
                />
              </div>
            )}

            {/* List */}
            {selectedNode.nodeType === 'list' && (
              <>
                <div className="property-group">
                  <label className="property-label">List Items (one per line)</label>
                  <textarea
                    className="property-input resize-none"
                    rows={5}
                    value={selectedNode.content?.text || ''}
                    onChange={(e) => handleContentChange('text', e.target.value)}
                    placeholder="Item 1&#10;Item 2&#10;Item 3"
                  />
                </div>
                <div className="property-group">
                  <label className="property-label">List Type</label>
                  <select
                    className="property-input"
                    value={selectedNode.content?.type || 'unordered'}
                    onChange={(e) => handleContentChange('type', e.target.value)}
                  >
                    <option value="unordered">Unordered (bullets)</option>
                    <option value="ordered">Ordered (numbers)</option>
                  </select>
                </div>
              </>
            )}

            {/* Image */}
            {selectedNode.nodeType === 'image' && (
              <>
                <div className="property-group">
                  <label className="property-label">Image URL</label>
                  <div className="flex gap-2">
                    <input
                      className="property-input flex-1"
                      value={selectedNode.content?.src || ''}
                      onChange={(e) => handleContentChange('src', e.target.value)}
                      placeholder="https://..."
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openMediaGallery('image', 'src')}
                      title="Choose from gallery"
                    >
                      <ImageIcon size={14} />
                    </Button>
                  </div>
                </div>
                <div className="property-group">
                  <label className="property-label">Alt Text</label>
                  <input
                    className="property-input"
                    value={selectedNode.content?.alt || ''}
                    onChange={(e) => handleContentChange('alt', e.target.value)}
                    placeholder="Image description"
                  />
                </div>
              </>
            )}

            {/* Video */}
            {selectedNode.nodeType === 'video' && (
              <div className="property-group">
                <label className="property-label">Video URL</label>
                <div className="flex gap-2">
                  <input
                    className="property-input flex-1"
                    value={selectedNode.content?.src || ''}
                    onChange={(e) => handleContentChange('src', e.target.value)}
                    placeholder="https://..."
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openMediaGallery('video', 'src')}
                    title="Choose from gallery"
                  >
                    <ImageIcon size={14} />
                  </Button>
                </div>
              </div>
            )}

            {/* Audio */}
            {selectedNode.nodeType === 'audio' && (
              <div className="property-group">
                <label className="property-label">Audio URL</label>
                <input
                  className="property-input"
                  value={selectedNode.content?.src || ''}
                  onChange={(e) => handleContentChange('src', e.target.value)}
                  placeholder="https://..."
                />
              </div>
            )}

            {/* Icon */}
            {selectedNode.nodeType === 'icon' && (
              <div className="property-group">
                <label className="property-label">Icon Name (lucide-react)</label>
                <input
                  className="property-input"
                  value={selectedNode.content?.src || selectedNode.content?.text || ''}
                  onChange={(e) => handleContentChange('src', e.target.value)}
                  placeholder="star, heart, check, etc."
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Use kebab-case icon names from lucide-react
                </p>
              </div>
            )}

            {/* Link / Button URL */}
            {['button', 'link'].includes(selectedNode.nodeType) && (
              <>
                <div className="property-group">
                  <label className="property-label">Link URL</label>
                  <input
                    className="property-input"
                    value={selectedNode.content?.href || ''}
                    onChange={(e) => handleContentChange('href', e.target.value)}
                    placeholder="https://... or #section"
                  />
                </div>
                <div className="property-group">
                  <label className="property-label">Target</label>
                  <select
                    className="property-input"
                    value={selectedNode.content?.target || '_self'}
                    onChange={(e) => handleContentChange('target', e.target.value)}
                  >
                    <option value="_self">Same Window</option>
                    <option value="_blank">New Tab</option>
                  </select>
                </div>
              </>
            )}

            {/* Form Fields */}
            {['input', 'textarea', 'select', 'checkbox', 'radio', 'toggle'].includes(selectedNode.nodeType) && (
              <>
                <div className="property-group">
                  <label className="property-label">Label</label>
                  <input
                    className="property-input"
                    value={selectedNode.content?.label || ''}
                    onChange={(e) => handleContentChange('label', e.target.value)}
                    placeholder="Field label"
                  />
                </div>
                <div className="property-group">
                  <label className="property-label">Placeholder</label>
                  <input
                    className="property-input"
                    value={selectedNode.content?.placeholder || ''}
                    onChange={(e) => handleContentChange('placeholder', e.target.value)}
                    placeholder="Placeholder text"
                  />
                </div>
              </>
            )}

            {selectedNode.nodeType === 'input' && (
              <div className="property-group">
                <label className="property-label">Input Type</label>
                <select
                  className="property-input"
                  value={selectedNode.content?.type || 'text'}
                  onChange={(e) => handleContentChange('type', e.target.value)}
                >
                  <option value="text">Text</option>
                  <option value="email">Email</option>
                  <option value="password">Password</option>
                  <option value="number">Number</option>
                  <option value="tel">Phone</option>
                  <option value="url">URL</option>
                  <option value="date">Date</option>
                </select>
              </div>
            )}

            {selectedNode.nodeType === 'select' && (
              <div className="property-group">
                <label className="property-label">Options (one per line)</label>
                <textarea
                  className="property-input resize-none"
                  rows={4}
                  value={selectedNode.content?.text || ''}
                  onChange={(e) => handleContentChange('text', e.target.value)}
                  placeholder="Option 1&#10;Option 2&#10;Option 3"
                />
              </div>
            )}

            {/* Hamburger Menu Settings */}
            {selectedNode.nodeType === 'hamburgerMenu' && (
              <>
                <div className="property-group">
                  <label className="property-label">Icon Style</label>
                  <select
                    className="property-input"
                    value={(selectedNode.content as any)?.iconStyle || 'default'}
                    onChange={(e) => handleContentChange('iconStyle', e.target.value)}
                  >
                    <option value="default">Default (3 lines)</option>
                    <option value="dots">Dots</option>
                    <option value="grid">Grid</option>
                  </select>
                </div>
                <div className="property-group">
                  <label className="property-label">Menu Position</label>
                  <select
                    className="property-input"
                    value={(selectedNode.content as any)?.menuPosition || 'left'}
                    onChange={(e) => handleContentChange('menuPosition', e.target.value)}
                  >
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                    <option value="top">Top</option>
                    <option value="bottom">Bottom</option>
                  </select>
                </div>
              </>
            )}

            {/* Container/Section don't have special content props */}
            {['section', 'container', 'stack', 'grid', 'divider', 'spacer', 'form', 'portal', 'repeater', 'conditional', 'animation', 'navbar', 'accordion', 'carousel'].includes(selectedNode.nodeType) && (
              <div className="text-sm text-muted-foreground">
                This element type uses child elements for content. Edit styles and layout below.
              </div>
            )}
          </TabsContent>

          {/* Style Tab */}
          <TabsContent value="style" className="m-0 p-4">
            <StylePanel
              node={selectedNode}
              onStyleChange={handleStyleChange}
              onLayoutChange={handleLayoutChange}
              onClassNameChange={handleClassNameChange}
              onKeyframesChange={handleKeyframesChange}
              projectId={state.currentComponent?.id}
              sourceType="component"
              breakpoint={state.breakpoint}
              onResponsiveStyleChange={handleResponsiveStyleChange}
              onResponsiveLayoutChange={handleResponsiveLayoutChange}
              onClearResponsiveOverride={handleClearResponsiveOverride}
              parentNode={parentNode}
            />
          </TabsContent>

          {/* Animations Tab */}
          <TabsContent value="animations" className="m-0">
            <AnimationPanel
              node={selectedNode}
              onUpdateAnimations={handleAnimationsChange}
              breakpoint={state.breakpoint}
            />
          </TabsContent>

          {/* Events Tab */}
          <TabsContent value="events" className="m-0 p-4">
            <InteractivityPanel
              node={selectedNode}
              onUpdateEvents={handleEventsChange}
            />
          </TabsContent>
        </div>
      </Tabs>

      {/* Media Gallery - Note: Components don't have a project context, using componentId as fallback */}
      {state.currentComponent?.id && (
        <MediaGallery
          open={mediaGalleryOpen}
          onClose={() => setMediaGalleryOpen(false)}
          onSelect={handleMediaSelect}
          mediaType={mediaGalleryType}
          projectId={state.currentComponent.id}
          sourceType="component"
        />
      )}
    </aside>
  );
};

export default ComponentPropertiesPanel;
