import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Node, KeyframeDefinition } from '@/types/builder';
import { GRADIENT_PRESETS, getPresetKeys, getPreset, getKeyframeNameFromAnimation, keyframesToCSS } from '@/utils/gradientPresets';
import { Sparkles, Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface GradientAnimationPanelProps {
  node: Node;
  onStyleChange: (field: string, value: string) => void;
  onKeyframesChange: (keyframes: Record<string, KeyframeDefinition>) => void;
}

export const GradientAnimationPanel: React.FC<GradientAnimationPanelProps> = ({
  node,
  onStyleChange,
  onKeyframesChange,
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [selectedPresetKey, setSelectedPresetKey] = useState<string>('none');
  const previewRef = useRef<HTMLDivElement>(null);
  const styleTagRef = useRef<HTMLStyleElement | null>(null);
  const style = node.style || {};
  
  // Sync dropdown with node's current animation on mount/change
  useEffect(() => {
    const animation = style.animation;
    if (!animation || animation === '' || animation === 'none') {
      // Only update if currently not 'none' to prevent unnecessary re-renders
      if (selectedPresetKey !== 'none') {
        setSelectedPresetKey('none');
      }
      return;
    }
    
    const keyframeName = getKeyframeNameFromAnimation(animation);
    if (keyframeName) {
      for (const key of getPresetKeys()) {
        const preset = getPreset(key);
        if (preset && preset.animation.includes(keyframeName)) {
          // Only update if different to prevent unnecessary re-renders
          if (selectedPresetKey !== key) {
            setSelectedPresetKey(key);
          }
          return;
        }
      }
    }
    // Custom animation or not found - show as none in dropdown
    if (selectedPresetKey !== 'none') {
      setSelectedPresetKey('none');
    }
  }, [style.animation, selectedPresetKey]);

  const handlePresetSelect = (presetKey: string) => {
    setSelectedPresetKey(presetKey);
    
    if (presetKey === 'none') {
      // Clear all animation-related styles by removing them from the style object
      // Pass special marker value to indicate property should be deleted
      onStyleChange('animation', '__REMOVE__');
      onStyleChange('backgroundImage', '__REMOVE__');
      onStyleChange('backgroundSize', '__REMOVE__');
      onStyleChange('backgroundPosition', '__REMOVE__');
      onKeyframesChange({});
      return;
    }
    
    const preset = getPreset(presetKey);
    if (preset) {
      // IMPORTANT: Clear backgroundColor so gradient shows through
      onStyleChange('backgroundColor', '');
      
      onStyleChange('backgroundImage', preset.gradient);
      onStyleChange('backgroundSize', preset.backgroundSize);
      onStyleChange('backgroundPosition', '0% 50%');
      onStyleChange('animation', preset.animation);
      
      // Extract keyframe name from animation string and set keyframes on node
      const keyframeName = getKeyframeNameFromAnimation(preset.animation);
      if (keyframeName) {
        onKeyframesChange({ [keyframeName]: preset.keyframes });
      }
    }
  };

  const handleClearAnimation = () => {
    setSelectedPresetKey('none');
    // Clear all animation-related styles by removing them from the style object
    onStyleChange('animation', '__REMOVE__');
    onStyleChange('backgroundImage', '__REMOVE__');
    onStyleChange('backgroundSize', '__REMOVE__');
    onStyleChange('backgroundPosition', '__REMOVE__');
    onKeyframesChange({});
  };

  const handleTogglePause = () => {
    setIsPaused(!isPaused);
  };

  // Inject keyframes for the preview swatch based on selected preset
  useEffect(() => {
    if (selectedPresetKey === 'none') {
      if (styleTagRef.current) {
        styleTagRef.current.remove();
        styleTagRef.current = null;
      }
      return;
    }

    const preset = getPreset(selectedPresetKey);
    if (!preset) return;

    const keyframeName = getKeyframeNameFromAnimation(preset.animation);
    if (!keyframeName) return;

    // Create or update style tag for preview
    if (!styleTagRef.current) {
      styleTagRef.current = document.createElement('style');
      styleTagRef.current.setAttribute('data-gradient-preview', 'true');
      document.head.appendChild(styleTagRef.current);
    }

    styleTagRef.current.textContent = keyframesToCSS(keyframeName, preset.keyframes);

    return () => {
      if (styleTagRef.current) {
        styleTagRef.current.remove();
        styleTagRef.current = null;
      }
    };
  }, [selectedPresetKey]);

  // Generate preview styles from selected preset (for immediate feedback)
  const previewStyles = useMemo((): React.CSSProperties => {
    if (selectedPresetKey === 'none') {
      return {
        background: 'linear-gradient(135deg, hsl(var(--muted)) 0%, hsl(var(--muted-foreground) / 0.3) 100%)'
      };
    }
    
    const preset = getPreset(selectedPresetKey);
    if (!preset) {
      return {
        background: 'linear-gradient(135deg, hsl(var(--muted)) 0%, hsl(var(--muted-foreground) / 0.3) 100%)'
      };
    }
    
    return {
      backgroundImage: preset.gradient,
      backgroundSize: preset.backgroundSize,
      backgroundPosition: '0% 50%',
      animation: isPaused ? 'none' : preset.animation,
    };
  }, [selectedPresetKey, isPaused]);

  const hasAnimation = selectedPresetKey !== 'none';

  return (
    <div className="property-group">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles size={14} className="text-muted-foreground" />
        <span className="text-xs font-semibold uppercase text-muted-foreground">
          Gradient Animation
        </span>
      </div>

      {/* Preset Selector */}
      <div className="space-y-3">
        <div>
          <label className="property-label">Preset</label>
          <Select
            value={selectedPresetKey}
            onValueChange={handlePresetSelect}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a preset" />
            </SelectTrigger>
            <SelectContent className="bg-popover border border-border z-50">
              <SelectItem value="none">None</SelectItem>
              {getPresetKeys().map((key) => {
                const preset = getPreset(key);
                return (
                  <SelectItem key={key} value={key}>
                    {preset?.name || key}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>

        {/* Preview Swatch - Always visible */}
        <div>
          <label className="property-label">Preview</label>
          <div
            ref={previewRef}
            className="h-20 rounded-lg border border-border overflow-hidden"
            style={previewStyles}
          />
        </div>

        {/* Controls - Only show when animation is active */}
        {hasAnimation && (
          <>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={handleTogglePause}
              >
                {isPaused ? (
                  <>
                    <Play size={14} className="mr-1" />
                    Play
                  </>
                ) : (
                  <>
                    <Pause size={14} className="mr-1" />
                    Pause
                  </>
                )}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleClearAnimation}
              >
                <RotateCcw size={14} className="mr-1" />
                Clear
              </Button>
            </div>

            {/* Animation Speed */}
            <div>
              <label className="property-label">Animation (editable)</label>
              <input
                className="property-input font-mono text-xs"
                value={style.animation || ''}
                onChange={(e) => onStyleChange('animation', e.target.value)}
                placeholder="animation-name 15s ease infinite"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Format: name duration timing iteration
              </p>
            </div>
          </>
        )}

        {!hasAnimation && (
          <p className="text-xs text-muted-foreground">
            Select a preset to add an animated gradient background
          </p>
        )}
      </div>
    </div>
  );
};

export default GradientAnimationPanel;
