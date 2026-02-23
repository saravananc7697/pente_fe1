import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Palette, Type, Radius, Layers, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { ColorPicker } from './ColorPicker';
import { useToast } from '@/hooks/use-toast';
import { DesignSystemVariables, DEFAULT_DESIGN_SYSTEM } from '@/types/schemas';

// Re-export for backward compatibility
export type { DesignSystemVariables } from '@/types/schemas';
export { DEFAULT_DESIGN_SYSTEM } from '@/types/schemas';

interface DesignSystemPanelProps {
  isExpanded: boolean;
  onToggle: () => void;
  onApply: (variables: DesignSystemVariables) => void;
  initialVariables?: DesignSystemVariables;
}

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

export const DesignSystemPanel: React.FC<DesignSystemPanelProps> = ({ 
  isExpanded, 
  onToggle, 
  onApply,
  initialVariables 
}) => {
  const { toast } = useToast();
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['Core', 'Brand']));

  // Helper to get default HSL values
  const getDefaultColorValue = (varName: string): string => {
    const defaults: Record<string, string> = {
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
    return defaults[varName] || '0 0% 50%';
  };

  // Initialize with defaults so "Apply" sends actual values
  const [colorValues, setColorValues] = useState<Record<string, string>>(() => {
    if (initialVariables?.colors && Object.keys(initialVariables.colors).length > 0) {
      return initialVariables.colors;
    }
    const defaults: Record<string, string> = {};
    colorCategories.forEach(category => {
      category.colors.forEach(color => {
        defaults[color.name] = getDefaultColorValue(color.name);
      });
    });
    return defaults;
  });
  
  const [typographyValues, setTypographyValues] = useState<Record<string, string>>(() => {
    if (initialVariables?.typography && Object.keys(initialVariables.typography).length > 0) {
      return initialVariables.typography;
    }
    const defaults: Record<string, string> = {};
    typographyVariables.forEach(v => {
      defaults[v.name] = v.name === '--font-sans' ? 'Inter, sans-serif' : 'JetBrains Mono, monospace';
    });
    return defaults;
  });
  
  const [spacingValues, setSpacingValues] = useState<Record<string, string>>(() => {
    if (initialVariables?.spacing && Object.keys(initialVariables.spacing).length > 0) {
      return initialVariables.spacing;
    }
    const defaults: Record<string, string> = {};
    spacingVariables.forEach(v => {
      defaults[v.name] = v.placeholder;
    });
    return defaults;
  });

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
    setColorValues(prev => ({ ...prev, [varName]: value }));
  };

  const handleTypographyChange = (varName: string, value: string) => {
    setTypographyValues(prev => ({ ...prev, [varName]: value }));
  };

  const handleSpacingChange = (varName: string, value: string) => {
    setSpacingValues(prev => ({ ...prev, [varName]: value }));
  };

  const handleApply = () => {
    const variables: DesignSystemVariables = {
      colors: colorValues,
      typography: typographyValues,
      spacing: spacingValues,
    };
    onApply(variables);
    toast({
      title: 'Design System Applied',
      description: 'The design variables have been applied to the preview.',
    });
  };

  return (
    <div className="sidebar-section border-t">
      {/* Section Header */}
      <button
        onClick={onToggle}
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
            Configure design variables for the website being built. Click Apply to see changes in the preview.
          </p>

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
                        value={colorValues[color.name] || getDefaultColorValue(color.name)}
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

          {/* Apply Button */}
          <Button 
            onClick={handleApply} 
            className="w-full"
            size="sm"
          >
            Apply to Preview
          </Button>
        </div>
      )}
    </div>
  );
};

export default DesignSystemPanel;
