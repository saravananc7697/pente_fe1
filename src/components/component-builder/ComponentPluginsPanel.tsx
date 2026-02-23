import React from 'react';
import { 
  Sparkles, 
  ExternalLink,
  Info,
  AlertTriangle,
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useAnimationContext, EnabledPlugins } from '@/context/AnimationContext';

interface Plugin {
  id: keyof EnabledPlugins;
  name: string;
  description: string;
  icon: React.ReactNode;
  docsUrl?: string;
}

// Only animation plugins for components
const animationPlugins: Plugin[] = [
  {
    id: 'gsap',
    name: 'GSAP',
    description: 'Professional-grade animation library for complex animations',
    icon: <Sparkles size={20} className="text-green-500" />,
    docsUrl: 'https://gsap.com/docs/',
  },
  {
    id: 'aos',
    name: 'AOS',
    description: 'Animate On Scroll - trigger animations as you scroll',
    icon: <Sparkles size={20} className="text-blue-500" />,
    docsUrl: 'https://michalsnik.github.io/aos/',
  },
  {
    id: 'motion',
    name: 'Motion.dev',
    description: 'Modern animation library with a simple API',
    icon: <Sparkles size={20} className="text-purple-500" />,
    docsUrl: 'https://motion.dev/',
  },
];

export const ComponentPluginsPanel: React.FC = () => {
  const { enabledPlugins, togglePlugin, isScrollLibraryConflict } = useAnimationContext();

  const enabledCount = animationPlugins.filter((p) => enabledPlugins[p.id]).length;

  return (
    <div className="flex-1 overflow-auto custom-scrollbar p-3 space-y-4">
      <div className="px-2 py-1.5 bg-accent/50 border border-border rounded text-xs text-muted-foreground">
        <span>Enable animation libraries to add motion to your component.</span>
      </div>

      {/* Category Header */}
      <div className="flex items-center gap-2 mb-2 px-1">
        <Sparkles size={12} />
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Animation
        </span>
        <span className="text-[10px] text-muted-foreground/60">
          ({enabledCount}/{animationPlugins.length})
        </span>
      </div>

      {/* Plugin Grid */}
      <div className="grid grid-cols-2 gap-2">
        {animationPlugins.map((plugin) => {
          const isEnabled = enabledPlugins[plugin.id];
          const hasConflict = plugin.id !== 'motion' && isScrollLibraryConflict(plugin.id as 'gsap' | 'aos');

          return (
            <div
              key={plugin.id}
              className={cn(
                "relative p-3 pb-2 rounded-lg border cursor-pointer transition-all flex flex-col",
                "hover:border-primary/50 hover:bg-accent/50",
                isEnabled && "border-primary/60 bg-primary/5 ring-1 ring-primary/20",
                hasConflict && isEnabled && "border-yellow-500/60 ring-yellow-500/20"
              )}
              onClick={() => togglePlugin(plugin.id, !isEnabled)}
            >
              {/* Conflict indicator */}
              {hasConflict && isEnabled && (
                <div className="absolute top-2 right-2">
                  <TooltipProvider delayDuration={0}>
                    <Tooltip>
                      <TooltipTrigger>
                        <AlertTriangle size={12} className="text-yellow-500" />
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        <p className="text-xs">Potential scroll conflict with other library</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              )}

              {/* Centered Icon */}
              <div className="flex justify-center mb-2 mt-1">
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center transition-colors",
                  isEnabled ? "bg-primary/10" : "bg-muted"
                )}>
                  {plugin.icon}
                </div>
              </div>

              {/* Plugin Name */}
              <p className="text-xs font-medium text-center text-foreground truncate">
                {plugin.name}
              </p>

              {/* Toggle Switch at Bottom */}
              <div 
                className="flex justify-center mt-2 pt-2 border-t border-border/50"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlugin(plugin.id, !isEnabled);
                }}
              >
                <Switch
                  checked={isEnabled}
                  className="scale-75 data-[state=checked]:bg-primary"
                />
              </div>

              {/* Docs Link */}
              {plugin.docsUrl && (
                <TooltipProvider delayDuration={0}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a
                        href={plugin.docsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute top-2 left-2 text-muted-foreground hover:text-primary transition-colors"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ExternalLink size={10} />
                      </a>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      <p>View docs</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          );
        })}
      </div>

      {/* Info Note */}
      <div className="flex items-start gap-2 px-3 py-2 bg-blue-500/10 border border-blue-500/20 rounded text-xs text-blue-400">
        <Info size={14} className="shrink-0 mt-0.5" />
        <span>
          Enabled libraries will be loaded for this component. Apply animations via the Animate tab in the right panel.
        </span>
      </div>
    </div>
  );
};

export default ComponentPluginsPanel;
