import React, { useState } from 'react';
import { Node } from '@/types/builder';
import { useAnimationContext } from '@/context/AnimationContext';
import {
  GSAP_TEXT_PRESETS,
  GSAP_SCROLL_PRESETS,
  AOS_PRESETS,
  MOTION_PRESETS,
  GSAPTextPreset,
  GSAPScrollPreset,
  AOSPreset,
  MotionPreset,
  LibraryAnimation,
  Breakpoint,
} from '@/utils/animationPresets';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Type, 
  ArrowDownToLine, 
  MousePointer2, 
  Sparkles, 
  X, 
  AlertTriangle,
  Play,
  Eye,
  Monitor,
  Tablet,
  Smartphone
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

interface AnimationPanelProps {
  node: Node | null;
  onUpdateAnimations: (animations: LibraryAnimation[]) => void;
  /** Current editor breakpoint for responsive animation configuration */
  breakpoint?: Breakpoint;
}

type AnimationCategory = 'text' | 'scroll' | 'hover' | 'load' | 'click' | 'inView';

const categoryIcons: Record<AnimationCategory, React.ReactNode> = {
  text: <Type size={14} />,
  scroll: <ArrowDownToLine size={14} />,
  hover: <MousePointer2 size={14} />,
  load: <Play size={14} />,
  click: <MousePointer2 size={14} />,
  inView: <Eye size={14} />,
};

const breakpointIcons: Record<Breakpoint, React.ReactNode> = {
  desktop: <Monitor size={12} />,
  tablet: <Tablet size={12} />,
  mobile: <Smartphone size={12} />,
};

const breakpointLabels: Record<Breakpoint, string> = {
  desktop: 'Desktop',
  tablet: 'Tablet',
  mobile: 'Mobile',
};

export const AnimationPanel: React.FC<AnimationPanelProps> = ({
  node,
  onUpdateAnimations,
  breakpoint = 'desktop',
}) => {
  const { enabledPlugins, isScrollLibraryConflict } = useAnimationContext();
  const [activeTab, setActiveTab] = useState<'gsap' | 'aos' | 'motion'>('gsap');

  const currentAnimations: LibraryAnimation[] = (node as any)?.animations || [];

  const hasEnabledPlugins = enabledPlugins.gsap || enabledPlugins.aos || enabledPlugins.motion;

  if (!node) {
    return (
      <div className="p-4 text-center text-muted-foreground text-sm">
        Select a node to add animations
      </div>
    );
  }

  if (!hasEnabledPlugins) {
    return (
      <div className="p-4 text-center space-y-3">
        <Sparkles className="mx-auto text-muted-foreground" size={32} />
        <p className="text-sm text-muted-foreground">
          Enable animation plugins in the Plugins panel to add animations
        </p>
      </div>
    );
  }

  const handleAddAnimation = (animation: LibraryAnimation) => {
    // Check if this animation type already exists for any breakpoint
    const existingIndex = currentAnimations.findIndex(
      a => a.library === animation.library && a.type === animation.type && a.presetId === animation.presetId
    );

    let newAnimations: LibraryAnimation[];
    if (existingIndex >= 0) {
      // Update existing animation - add current breakpoint to its list if not already present
      newAnimations = [...currentAnimations];
      const existingBreakpoints = newAnimations[existingIndex].breakpoints || [];
      if (!existingBreakpoints.includes(breakpoint)) {
        newAnimations[existingIndex] = {
          ...newAnimations[existingIndex],
          breakpoints: [...existingBreakpoints, breakpoint],
        };
      }
    } else {
      // Add new animation with current breakpoint
      newAnimations = [
        ...currentAnimations, 
        { ...animation, breakpoints: [breakpoint] }
      ];
    }

    onUpdateAnimations(newAnimations);
  };

  const handleRemoveAnimation = (index: number) => {
    const newAnimations = currentAnimations.filter((_, i) => i !== index);
    onUpdateAnimations(newAnimations);
  };

  const handleToggleBreakpoint = (animIndex: number, bp: Breakpoint) => {
    const anim = currentAnimations[animIndex];
    const currentBreakpoints = anim.breakpoints || ['desktop', 'tablet', 'mobile'];
    
    let newBreakpoints: Breakpoint[];
    if (currentBreakpoints.includes(bp)) {
      // Remove breakpoint - but don't allow removing all breakpoints
      newBreakpoints = currentBreakpoints.filter(b => b !== bp);
      if (newBreakpoints.length === 0) {
        return; // Don't allow removing the last breakpoint
      }
    } else {
      // Add breakpoint
      newBreakpoints = [...currentBreakpoints, bp];
    }

    const newAnimations = [...currentAnimations];
    newAnimations[animIndex] = {
      ...anim,
      breakpoints: newBreakpoints,
    };
    onUpdateAnimations(newAnimations);
  };

  const isAnimationActiveForBreakpoint = (anim: LibraryAnimation) => {
    // If no breakpoints specified, it applies to all
    if (!anim.breakpoints || anim.breakpoints.length === 0) {
      return true;
    }
    return anim.breakpoints.includes(breakpoint);
  };

  const renderGSAPPresets = () => {
    const hasScrollConflict = isScrollLibraryConflict('gsap');

    return (
      <div className="space-y-4">
        {/* Text Animations */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Type size={14} className="text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Text Animations
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {GSAP_TEXT_PRESETS.map((preset) => (
              <PresetTile
                key={preset.id}
                name={preset.name}
                description={preset.description}
                isActive={currentAnimations.some(a => a.presetId === preset.id)}
                onClick={() => handleAddAnimation({
                  library: 'gsap',
                  type: 'text',
                  presetId: preset.id,
                  options: preset.config,
                })}
              />
            ))}
          </div>
        </div>

        {/* Scroll Animations */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <ArrowDownToLine size={14} className="text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Scroll Animations
            </span>
            {hasScrollConflict && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <AlertTriangle size={12} className="text-yellow-500" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">AOS is also enabled. Using both may cause conflicts.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {GSAP_SCROLL_PRESETS.map((preset) => (
              <PresetTile
                key={preset.id}
                name={preset.name}
                description={preset.description}
                isActive={currentAnimations.some(a => a.presetId === preset.id)}
                onClick={() => handleAddAnimation({
                  library: 'gsap',
                  type: 'scroll',
                  presetId: preset.id,
                  options: preset.config,
                })}
              />
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderAOSPresets = () => {
    const hasScrollConflict = isScrollLibraryConflict('aos');

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <ArrowDownToLine size={14} className="text-muted-foreground" />
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Scroll Animations
          </span>
          {hasScrollConflict && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <AlertTriangle size={12} className="text-yellow-500" />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-xs">GSAP scroll is also enabled. Using both may cause conflicts.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {AOS_PRESETS.map((preset) => (
            <PresetTile
              key={preset.id}
              name={preset.name}
              description={preset.description}
              isActive={currentAnimations.some(a => a.presetId === preset.id)}
              onClick={() => handleAddAnimation({
                library: 'aos',
                type: 'scroll',
                presetId: preset.id,
                options: preset.config,
              })}
            />
          ))}
        </div>
      </div>
    );
  };

  const renderMotionPresets = () => {
    const loadPresets = MOTION_PRESETS.filter(p => p.trigger === 'load');
    const hoverPresets = MOTION_PRESETS.filter(p => p.trigger === 'hover');
    const inViewPresets = MOTION_PRESETS.filter(p => p.trigger === 'inView');
    const clickPresets = MOTION_PRESETS.filter(p => p.trigger === 'click');

    return (
      <div className="space-y-4">
        {/* Load Animations */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Play size={14} className="text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Load Animations
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {loadPresets.map((preset) => (
              <PresetTile
                key={preset.id}
                name={preset.name}
                description={preset.description}
                isActive={currentAnimations.some(a => a.presetId === preset.id)}
                onClick={() => handleAddAnimation({
                  library: 'motion',
                  type: 'load',
                  presetId: preset.id,
                  options: preset.config,
                })}
              />
            ))}
          </div>
        </div>

        {/* Hover Animations */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <MousePointer2 size={14} className="text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Hover Animations
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {hoverPresets.map((preset) => (
              <PresetTile
                key={preset.id}
                name={preset.name}
                description={preset.description}
                isActive={currentAnimations.some(a => a.presetId === preset.id)}
                onClick={() => handleAddAnimation({
                  library: 'motion',
                  type: 'hover',
                  presetId: preset.id,
                  options: preset.config,
                })}
              />
            ))}
          </div>
        </div>

        {/* In-View Animations */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Eye size={14} className="text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              In-View Animations
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {inViewPresets.map((preset) => (
              <PresetTile
                key={preset.id}
                name={preset.name}
                description={preset.description}
                isActive={currentAnimations.some(a => a.presetId === preset.id)}
                onClick={() => handleAddAnimation({
                  library: 'motion',
                  type: 'inView',
                  presetId: preset.id,
                  options: preset.config,
                })}
              />
            ))}
          </div>
        </div>

        {/* Click Animations */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <MousePointer2 size={14} className="text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Click Animations
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {clickPresets.map((preset) => (
              <PresetTile
                key={preset.id}
                name={preset.name}
                description={preset.description}
                isActive={currentAnimations.some(a => a.presetId === preset.id)}
                onClick={() => handleAddAnimation({
                  library: 'motion',
                  type: 'click',
                  presetId: preset.id,
                  options: preset.config,
                })}
              />
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Determine which tabs to show
  const availableTabs = [];
  if (enabledPlugins.gsap) availableTabs.push('gsap');
  if (enabledPlugins.aos) availableTabs.push('aos');
  if (enabledPlugins.motion) availableTabs.push('motion');

  // Default to first available tab
  const effectiveTab = availableTabs.includes(activeTab) ? activeTab : availableTabs[0] as any;

  return (
    <div className="flex flex-col h-full">
      {/* Current Breakpoint Indicator */}
      <div className="px-3 py-2 border-b border-border bg-muted/30">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Editing for:</span>
          <Badge variant="outline" className="flex items-center gap-1">
            {breakpointIcons[breakpoint]}
            <span className="text-xs">{breakpointLabels[breakpoint]}</span>
          </Badge>
        </div>
      </div>

      {/* Active Animations */}
      {currentAnimations.length > 0 && (
        <div className="p-3 border-b border-border">
          <div className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">
            Active Animations
          </div>
          <div className="space-y-2">
            {currentAnimations.map((anim, index) => {
              const isActiveForCurrentBreakpoint = isAnimationActiveForBreakpoint(anim);
              const animBreakpoints = anim.breakpoints || ['desktop', 'tablet', 'mobile'];
              
              return (
                <div
                  key={index}
                  className={cn(
                    "p-2 rounded-md border",
                    isActiveForCurrentBreakpoint 
                      ? "border-primary/30 bg-primary/5" 
                      : "border-border bg-muted/30 opacity-60"
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] uppercase font-bold text-primary/70">
                        {anim.library}
                      </span>
                      <span className="text-xs font-medium">
                        {anim.presetId.replace(`${anim.library}-`, '').replace(/-/g, ' ')}
                      </span>
                    </div>
                    <button
                      onClick={() => handleRemoveAnimation(index)}
                      className="hover:bg-destructive/20 rounded p-0.5"
                    >
                      <X size={12} />
                    </button>
                  </div>
                  
                  {/* Breakpoint toggles */}
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-muted-foreground mr-1">Active on:</span>
                    {(['desktop', 'tablet', 'mobile'] as Breakpoint[]).map((bp) => (
                      <TooltipProvider key={bp} delayDuration={200}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={() => handleToggleBreakpoint(index, bp)}
                              className={cn(
                                "p-1 rounded transition-colors",
                                animBreakpoints.includes(bp)
                                  ? "bg-primary/20 text-primary"
                                  : "bg-muted text-muted-foreground hover:bg-muted/80"
                              )}
                            >
                              {breakpointIcons[bp]}
                            </button>
                          </TooltipTrigger>
                          <TooltipContent side="top">
                            <p className="text-xs">
                              {animBreakpoints.includes(bp) ? 'Disable' : 'Enable'} on {breakpointLabels[bp]}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <Tabs value={effectiveTab} onValueChange={(v) => setActiveTab(v as any)} className="flex-1 flex flex-col">
        <TabsList className="w-full justify-start rounded-none border-b bg-transparent p-0 h-auto">
          {enabledPlugins.gsap && (
            <TabsTrigger
              value="gsap"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-3 py-2 text-xs"
            >
              GSAP
            </TabsTrigger>
          )}
          {enabledPlugins.aos && (
            <TabsTrigger
              value="aos"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-3 py-2 text-xs"
            >
              AOS
            </TabsTrigger>
          )}
          {enabledPlugins.motion && (
            <TabsTrigger
              value="motion"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-3 py-2 text-xs"
            >
              Motion
            </TabsTrigger>
          )}
        </TabsList>

        <ScrollArea className="flex-1">
          <div className="p-3">
            {enabledPlugins.gsap && (
              <TabsContent value="gsap" className="m-0">
                {renderGSAPPresets()}
              </TabsContent>
            )}
            {enabledPlugins.aos && (
              <TabsContent value="aos" className="m-0">
                {renderAOSPresets()}
              </TabsContent>
            )}
            {enabledPlugins.motion && (
              <TabsContent value="motion" className="m-0">
                {renderMotionPresets()}
              </TabsContent>
            )}
          </div>
        </ScrollArea>
      </Tabs>
    </div>
  );
};

// Preset Tile Component
interface PresetTileProps {
  name: string;
  description: string;
  isActive: boolean;
  onClick: () => void;
}

const PresetTile: React.FC<PresetTileProps> = ({
  name,
  description,
  isActive,
  onClick,
}) => {
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={onClick}
            className={cn(
              "p-2 rounded-md border text-left transition-all",
              "hover:border-primary/50 hover:bg-accent/50",
              isActive && "border-primary bg-primary/10 ring-1 ring-primary/20"
            )}
          >
            <p className="text-xs font-medium truncate">{name}</p>
          </button>
        </TooltipTrigger>
        <TooltipContent side="top">
          <p className="text-xs">{description}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default AnimationPanel;
