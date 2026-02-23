import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, Palette, Type, Layers, Sparkles, Radius, Save, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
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
  DialogFooter,
} from '@/components/ui/dialog';
import { ColorPicker } from '@/components/builder/ColorPicker';
import { useToast } from '@/hooks/use-toast';
import { useComponentBuilder } from '@/context/ComponentBuilderContext';

const colorCategories = [
  {
    name: 'Core',
    colors: [
      { name: '--background', label: 'Background', description: 'Main background color' },
      { name: '--foreground', label: 'Foreground', description: 'Main text color' },
    ],
  },
  {
    name: 'Brand',
    colors: [
      { name: '--primary', label: 'Primary', description: 'Primary brand color' },
      { name: '--primary-foreground', label: 'Primary Text', description: 'Text on primary' },
    ],
  },
  {
    name: 'Surfaces',
    colors: [
      { name: '--card', label: 'Card', description: 'Card background' },
      { name: '--card-foreground', label: 'Card Text', description: 'Card text color' },
    ],
  },
  {
    name: 'Secondary',
    colors: [
      { name: '--secondary', label: 'Secondary', description: 'Secondary background' },
      { name: '--secondary-foreground', label: 'Secondary Text', description: 'Secondary text' },
      { name: '--muted', label: 'Muted', description: 'Muted background' },
      { name: '--muted-foreground', label: 'Muted Text', description: 'Muted text color' },
      { name: '--accent', label: 'Accent', description: 'Accent background' },
      { name: '--accent-foreground', label: 'Accent Text', description: 'Accent text color' },
    ],
  },
  {
    name: 'Feedback',
    colors: [
      { name: '--destructive', label: 'Destructive', description: 'Error/danger color' },
      { name: '--destructive-foreground', label: 'Destructive Text', description: 'Text on destructive' },
      { name: '--success', label: 'Success', description: 'Success color' },
      { name: '--success-foreground', label: 'Success Text', description: 'Text on success' },
    ],
  },
  {
    name: 'UI Elements',
    colors: [
      { name: '--border', label: 'Border', description: 'Border color' },
      { name: '--input', label: 'Input Border', description: 'Input field border' },
      { name: '--ring', label: 'Focus Ring', description: 'Focus ring color' },
    ],
  },
];

const typographyVariables = [
  { name: '--font-sans', label: 'Sans Font', placeholder: 'Inter, system-ui, sans-serif' },
  { name: '--font-mono', label: 'Mono Font', placeholder: 'JetBrains Mono, monospace' },
];

const spacingVariables = [
  { name: '--radius', label: 'Border Radius', placeholder: '0.5rem' },
  { name: '--spacing-xs', label: 'Spacing XS', placeholder: '0.25rem' },
  { name: '--spacing-sm', label: 'Spacing SM', placeholder: '0.5rem' },
  { name: '--spacing-md', label: 'Spacing MD', placeholder: '1rem' },
  { name: '--spacing-lg', label: 'Spacing LG', placeholder: '1.5rem' },
  { name: '--spacing-xl', label: 'Spacing XL', placeholder: '2rem' },
];

// Default HSL values for colors
const defaultColors: Record<string, string> = {
  '--background': '0 0% 100%',
  '--foreground': '222 47% 11%',
  '--primary': '221 83% 53%',
  '--primary-foreground': '210 40% 98%',
  '--card': '0 0% 100%',
  '--card-foreground': '222 47% 11%',
  '--secondary': '210 40% 96%',
  '--secondary-foreground': '222 47% 11%',
  '--muted': '210 40% 96%',
  '--muted-foreground': '215 16% 47%',
  '--accent': '210 40% 96%',
  '--accent-foreground': '222 47% 11%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '210 40% 98%',
  '--success': '142 76% 36%',
  '--success-foreground': '355 100% 97%',
  '--border': '214 32% 91%',
  '--input': '214 32% 91%',
  '--ring': '221 83% 53%',
};

const defaultTypography: Record<string, string> = {
  '--font-sans': 'Inter, sans-serif',
  '--font-mono': 'JetBrains Mono, monospace',
};

const defaultSpacing: Record<string, string> = {
  '--radius': '0.5rem',
  '--spacing-xs': '0.25rem',
  '--spacing-sm': '0.5rem',
  '--spacing-md': '1rem',
  '--spacing-lg': '1.5rem',
  '--spacing-xl': '2rem',
};

export const ComponentDesignSystemPanel: React.FC = () => {
  const { toast } = useToast();
  const { state, setActiveDesignSystem, selectPreset, saveAsPreset, loadPresets } = useComponentBuilder();
  
  const [isExpanded, setIsExpanded] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['Core', 'Brand']));
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');

  // Local state for editing (mirrors activeDesignSystem)
  const [colorValues, setColorValues] = useState<Record<string, string>>(() => ({
    ...defaultColors,
    ...state.activeDesignSystem?.colors,
  }));
  
  const [typographyValues, setTypographyValues] = useState<Record<string, string>>(() => ({
    ...defaultTypography,
    ...state.activeDesignSystem?.typography,
  }));
  
  const [spacingValues, setSpacingValues] = useState<Record<string, string>>(() => ({
    ...defaultSpacing,
    ...state.activeDesignSystem?.spacing,
  }));

  // Sync local state when activeDesignSystem changes
  useEffect(() => {
    if (state.activeDesignSystem) {
      setColorValues({ ...defaultColors, ...state.activeDesignSystem.colors });
      setTypographyValues({ ...defaultTypography, ...state.activeDesignSystem.typography });
      setSpacingValues({ ...defaultSpacing, ...state.activeDesignSystem.spacing });
    }
  }, [state.activeDesignSystem]);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(section)) {
        next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  };

  const handleColorChange = (varName: string, value: string) => {
    const newColors = { ...colorValues, [varName]: value };
    setColorValues(newColors);
    setActiveDesignSystem({
      colors: newColors,
      typography: typographyValues,
      spacing: spacingValues,
    });
  };

  const handleTypographyChange = (varName: string, value: string) => {
    const newTypography = { ...typographyValues, [varName]: value };
    setTypographyValues(newTypography);
    setActiveDesignSystem({
      colors: colorValues,
      typography: newTypography,
      spacing: spacingValues,
    });
  };

  const handleSpacingChange = (varName: string, value: string) => {
    const newSpacing = { ...spacingValues, [varName]: value };
    setSpacingValues(newSpacing);
    setActiveDesignSystem({
      colors: colorValues,
      typography: typographyValues,
      spacing: newSpacing,
    });
  };

  const handlePresetChange = (presetId: string) => {
    selectPreset(presetId);
  };

  const handleSaveAsPreset = async () => {
    if (!newPresetName.trim()) {
      toast({
        title: 'Name required',
        description: 'Please enter a name for the preset.',
        variant: 'destructive',
      });
      return;
    }
    
    await saveAsPreset(newPresetName.trim());
    setShowSaveDialog(false);
    setNewPresetName('');
  };

  const resetToPreset = () => {
    const preset = state.presets.find(p => p.id === state.selectedPresetId);
    if (preset) {
      setActiveDesignSystem({
        colors: preset.colors,
        typography: preset.typography,
        spacing: preset.spacing,
      });
      toast({
        title: 'Design System Reset',
        description: `Reset to "${preset.name}" preset.`,
      });
    }
  };

  const selectedPreset = state.presets.find(p => p.id === state.selectedPresetId);

  return (
    <div className="sidebar-section border-t">
      {/* Section Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between py-2"
      >
        <div className="flex items-center gap-2">
          <Palette size={14} className="text-primary" />
          <span className="sidebar-section-title">Design System</span>
        </div>
        {isExpanded ? (
          <ChevronDown size={14} className="text-muted-foreground" />
        ) : (
          <ChevronRight size={14} className="text-muted-foreground" />
        )}
      </button>

      {isExpanded && (
        <div className="space-y-3 mt-2">
          <p className="text-[10px] text-muted-foreground bg-muted/50 p-2 rounded">
            Select a design system preset. Components adapt to the active preset.
          </p>

          {/* Preset Selector */}
          <div className="space-y-2">
            <Label className="text-xs">Active Preset</Label>
            <Select value={state.selectedPresetId || ''} onValueChange={handlePresetChange}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="Select a preset..." />
              </SelectTrigger>
              <SelectContent>
                {state.presets.map((preset) => (
                  <SelectItem key={preset.id} value={preset.id}>
                    <div className="flex items-center gap-2">
                      <span>{preset.name}</span>
                      {preset.is_default && (
                        <span className="text-[10px] text-muted-foreground">(default)</span>
                      )}
                      {!preset.user_id && (
                        <span className="text-[10px] text-blue-500">system</span>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Customize Toggle */}
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => setShowEditor(!showEditor)}
          >
            {showEditor ? 'Hide Editor' : 'Customize'}
          </Button>

          {showEditor && (
            <>
              <Separator />

              {/* Colors Section */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Sparkles size={12} />
                  <span>Colors</span>
                </div>
                
                {colorCategories.map((category) => (
                  <div key={category.name} className="border border-border rounded-lg overflow-hidden">
                    <button
                      onClick={() => toggleSection(category.name)}
                      className="w-full flex items-center justify-between px-3 py-2 bg-muted/50 hover:bg-muted transition-colors text-left"
                    >
                      <span className="text-xs font-medium text-foreground">{category.name}</span>
                      {expandedSections.has(category.name) ? (
                        <ChevronDown size={12} className="text-muted-foreground" />
                      ) : (
                        <ChevronRight size={12} className="text-muted-foreground" />
                      )}
                    </button>
                    
                    {expandedSections.has(category.name) && (
                      <div className="p-2 space-y-2 bg-background">
                        {category.colors.map((color) => (
                          <ColorPicker
                            key={color.name}
                            label={color.label}
                            value={colorValues[color.name] || defaultColors[color.name]}
                            onChange={(value) => handleColorChange(color.name, value)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <Separator />

              {/* Typography Section */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Type size={12} />
                  <span>Typography</span>
                </div>
                
                <div className="space-y-2 p-2 border border-border rounded-lg bg-muted/30">
                  {typographyVariables.map((variable) => (
                    <div key={variable.name} className="space-y-1">
                      <Label className="text-[10px] text-muted-foreground">{variable.label}</Label>
                      <Input
                        type="text"
                        value={typographyValues[variable.name] || ''}
                        onChange={(e) => handleTypographyChange(variable.name, e.target.value)}
                        placeholder={variable.placeholder}
                        className="h-7 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Spacing & Layout Section */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Layers size={12} />
                  <span>Spacing & Layout</span>
                </div>
                
                <div className="space-y-2 p-2 border border-border rounded-lg bg-muted/30">
                  {spacingVariables.map((variable) => (
                    <div key={variable.name} className="space-y-1">
                      <Label className="text-[10px] text-muted-foreground">{variable.label}</Label>
                      <Input
                        type="text"
                        value={spacingValues[variable.name] || ''}
                        onChange={(e) => handleSpacingChange(variable.name, e.target.value)}
                        placeholder={variable.placeholder}
                        className="h-7 text-xs font-mono"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Radius Preview */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Radius size={12} />
                  <span>Radius Preview</span>
                </div>
                <div className="flex gap-2 p-2 border border-border rounded-lg bg-muted/30">
                  <div 
                    className="w-8 h-8 bg-primary rounded-sm"
                    title="Small radius"
                  />
                  <div 
                    className="w-8 h-8 bg-primary rounded-md"
                    title="Medium radius"
                  />
                  <div 
                    className="w-8 h-8 bg-primary rounded-lg"
                    title="Large radius"
                  />
                  <div 
                    className="w-8 h-8 bg-primary rounded-full"
                    title="Full radius"
                  />
                </div>
              </div>

              <Separator />

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button 
                  onClick={resetToPreset} 
                  variant="outline"
                  className="flex-1"
                  size="sm"
                >
                  Reset
                </Button>
                <Button 
                  onClick={() => setShowSaveDialog(true)} 
                  className="flex-1"
                  size="sm"
                >
                  <Save size={14} className="mr-1" />
                  Save Preset
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Save Preset Dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Save as Preset</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="preset-name">Preset Name</Label>
              <Input
                id="preset-name"
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                placeholder="My Custom Theme"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveAsPreset}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ComponentDesignSystemPanel;