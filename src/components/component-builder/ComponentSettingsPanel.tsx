import React, { useState } from 'react';
import { useComponentBuilder } from '@/context/ComponentBuilderContext';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X, Settings, Info, Palette, FileText, PanelRightClose } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { ComponentDesignSystemPanel } from './ComponentDesignSystemPanel';

const CATEGORIES = [
  'Headers',
  'Footers',
  'Hero Sections',
  'Cards',
  'Forms',
  'Navigation',
  'Testimonials',
  'Pricing',
  'Features',
  'CTAs',
  'Other',
];

interface ComponentSettingsPanelProps {
  onClose?: () => void;
}

export const ComponentSettingsPanel: React.FC<ComponentSettingsPanelProps> = ({ onClose }) => {
  const { state, updateComponentMeta, updateDesignSystem } = useComponentBuilder();
  const { currentComponent } = state;
  const [activeTab, setActiveTab] = useState('settings');

  if (!currentComponent) {
    return null;
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    updateComponentMeta({ name, slug });
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const input = e.currentTarget;
      const tag = input.value.trim().toLowerCase();
      if (tag && !currentComponent.tags?.includes(tag)) {
        updateComponentMeta({ tags: [...(currentComponent.tags || []), tag] });
        input.value = '';
      }
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    updateComponentMeta({ 
      tags: (currentComponent.tags || []).filter(t => t !== tagToRemove) 
    });
  };

  return (
    <aside className="editor-sidebar-right overflow-hidden flex flex-col">
      {/* Header with close button */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
          <Settings size={14} />
          Component Settings
        </span>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 hover:bg-accent rounded text-muted-foreground hover:text-foreground transition-colors"
            title="Close Settings"
          >
            <PanelRightClose size={14} />
          </button>
        )}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="w-full justify-start px-2 h-10 bg-transparent border-b rounded-none">
          <TabsTrigger value="settings" className="text-xs gap-1 data-[state=active]:bg-accent">
            <FileText size={12} />
            Meta
          </TabsTrigger>
          <TabsTrigger value="design" className="text-xs gap-1 data-[state=active]:bg-accent">
            <Palette size={12} />
            Design
          </TabsTrigger>
        </TabsList>

        <div className="flex-1 overflow-auto custom-scrollbar">
          {/* Settings Tab */}
          <TabsContent value="settings" className="m-0 p-4 space-y-4">
            {/* Name */}
            <div className="property-group">
              <label className="property-label">Name</label>
              <Input
                value={currentComponent.name}
                onChange={handleNameChange}
                placeholder="Component name"
              />
              <p className="text-xs text-muted-foreground mt-1">Slug: {currentComponent.slug}</p>
            </div>

            {/* Type */}
            <div className="property-group">
              <label className="property-label">Type</label>
              <Select 
                value={currentComponent.type} 
                onValueChange={(value: 'layout' | 'component') => updateComponentMeta({ type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="layout">Layout</SelectItem>
                  <SelectItem value="component">Component</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                {currentComponent.type === 'layout' 
                  ? 'Layouts are structural elements like headers, footers, and sections.'
                  : 'Components are reusable UI elements like cards, buttons, and forms.'}
              </p>
            </div>

            {/* Category */}
            <div className="property-group">
              <label className="property-label">Category</label>
              <Select 
                value={currentComponent.category || ''} 
                onValueChange={(value) => updateComponentMeta({ category: value || undefined })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Description */}
            <div className="property-group">
              <label className="property-label">Description</label>
              <Textarea
                value={currentComponent.description || ''}
                onChange={(e) => updateComponentMeta({ description: e.target.value || undefined })}
                placeholder="Describe this component..."
                className="min-h-[80px] resize-none"
              />
            </div>

            {/* Tags */}
            <div className="property-group">
              <label className="property-label">Tags</label>
              <Input
                placeholder="Add tag and press Enter"
                onKeyDown={handleAddTag}
              />
              {currentComponent.tags && currentComponent.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {currentComponent.tags.map(tag => (
                    <Badge 
                      key={tag} 
                      variant="secondary"
                    >
                      {tag}
                      <button
                        onClick={() => handleRemoveTag(tag)}
                        className="ml-1 hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Published Status */}
            <div className="property-group">
              <div className="flex items-center justify-between">
                <label className="property-label mb-0">Published</label>
                <Switch
                  checked={currentComponent.is_published}
                  onCheckedChange={(checked) => updateComponentMeta({ is_published: checked })}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Published components can be used in the Website Builder.
              </p>
            </div>

            <Separator />

            {/* Info */}
            <div className="p-3 bg-muted rounded-lg">
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 text-primary mt-0.5" />
                <div className="text-xs text-muted-foreground">
                  <p className="mb-1">
                    <strong className="text-foreground">Created:</strong>{' '}
                    {new Date(currentComponent.created_at).toLocaleDateString()}
                  </p>
                  <p>
                    <strong className="text-foreground">Updated:</strong>{' '}
                    {new Date(currentComponent.updated_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Design Tab */}
          <TabsContent value="design" className="m-0 p-4">
            <ComponentDesignSystemPanel />
          </TabsContent>
        </div>
      </Tabs>
    </aside>
  );
};
