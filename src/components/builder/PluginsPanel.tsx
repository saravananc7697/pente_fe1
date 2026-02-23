import React, { useState } from 'react';
import { 
  Sparkles, 
  BarChart3, 
  ExternalLink,
  Info,
  Settings2
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export interface PluginConfig {
  id: string;
  enabled: boolean;
  settings?: Record<string, string>;
}

export interface PluginsPanelProps {
  enabledPlugins: Record<string, PluginConfig>;
  onPluginToggle: (pluginId: string, enabled: boolean) => void;
  onPluginSettings: (pluginId: string, settings: Record<string, string>) => void;
}

interface Plugin {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  category: 'animation' | 'analytics';
  docsUrl?: string;
  requiresApiKey?: boolean;
  settingsFields?: {
    key: string;
    label: string;
    placeholder: string;
    type: 'text' | 'password';
  }[];
}

const plugins: Plugin[] = [
  // Animation Plugins
  {
    id: 'gsap',
    name: 'GSAP',
    description: 'Professional-grade animation library for complex animations',
    icon: <Sparkles size={20} className="text-green-500" />,
    category: 'animation',
    docsUrl: 'https://gsap.com/docs/',
  },
  {
    id: 'aos',
    name: 'AOS',
    description: 'Animate On Scroll - trigger animations as you scroll',
    icon: <Sparkles size={20} className="text-blue-500" />,
    category: 'animation',
    docsUrl: 'https://michalsnik.github.io/aos/',
  },
  {
    id: 'motion',
    name: 'Motion.dev',
    description: 'Modern animation library with a simple API',
    icon: <Sparkles size={20} className="text-purple-500" />,
    category: 'animation',
    docsUrl: 'https://motion.dev/',
  },
  // Analytics Plugins
  {
    id: 'google-analytics',
    name: 'Google Analytics',
    description: 'Track user behavior and website traffic',
    icon: <BarChart3 size={20} className="text-yellow-500" />,
    category: 'analytics',
    requiresApiKey: true,
    settingsFields: [
      { key: 'measurementId', label: 'Measurement ID', placeholder: 'G-XXXXXXXXXX', type: 'text' },
    ],
  },
  {
    id: 'cloudflare-analytics',
    name: 'Cloudflare',
    description: 'Privacy-first analytics without cookies',
    icon: <BarChart3 size={20} className="text-orange-500" />,
    category: 'analytics',
    requiresApiKey: true,
    settingsFields: [
      { key: 'token', label: 'Beacon Token', placeholder: 'Your beacon token', type: 'text' },
    ],
  },
  {
    id: 'adobe-analytics',
    name: 'Adobe Analytics',
    description: 'Enterprise analytics for deep insights',
    icon: <BarChart3 size={20} className="text-red-500" />,
    category: 'analytics',
    requiresApiKey: true,
    settingsFields: [
      { key: 'reportSuiteId', label: 'Report Suite ID', placeholder: 'Your report suite ID', type: 'text' },
      { key: 'trackingServer', label: 'Tracking Server', placeholder: 'metrics.example.com', type: 'text' },
    ],
  },
];

const categories = [
  { id: 'animation', name: 'Animation', icon: <Sparkles size={12} /> },
  { id: 'analytics', name: 'Analytics', icon: <BarChart3 size={12} /> },
];

export const PluginsPanel: React.FC<PluginsPanelProps> = ({
  enabledPlugins,
  onPluginToggle,
  onPluginSettings,
}) => {
  const [selectedPluginId, setSelectedPluginId] = useState<string | null>(null);

  const handleSettingChange = (pluginId: string, key: string, value: string) => {
    const currentSettings = enabledPlugins[pluginId]?.settings || {};
    onPluginSettings(pluginId, { ...currentSettings, [key]: value });
  };

  const getPluginsByCategory = (categoryId: string) => {
    return plugins.filter((p) => p.category === categoryId);
  };

  const handleTileClick = (plugin: Plugin, isEnabled: boolean) => {
    if (plugin.settingsFields && plugin.settingsFields.length > 0 && isEnabled) {
      // Toggle settings panel for enabled plugins with settings
      setSelectedPluginId(selectedPluginId === plugin.id ? null : plugin.id);
    } else {
      // Toggle the plugin
      onPluginToggle(plugin.id, !isEnabled);
    }
  };

  const selectedPlugin = plugins.find(p => p.id === selectedPluginId);

  return (
    <div className="flex-1 overflow-auto custom-scrollbar p-3 space-y-4">
      <div className="px-2 py-1.5 bg-accent/50 border border-border rounded text-xs text-muted-foreground">
        <span>Enable plugins to enhance your website with animations and analytics.</span>
      </div>

      {categories.map((category) => (
        <div key={category.id}>
          {/* Category Header */}
          <div className="flex items-center gap-2 mb-2 px-1">
            {category.icon}
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              {category.name}
            </span>
            <span className="text-[10px] text-muted-foreground/60">
              ({getPluginsByCategory(category.id).filter((p) => enabledPlugins[p.id]?.enabled).length}/
              {getPluginsByCategory(category.id).length})
            </span>
          </div>

          {/* Plugin Grid */}
          <div className="grid grid-cols-2 gap-2">
            {getPluginsByCategory(category.id).map((plugin) => {
              const isEnabled = enabledPlugins[plugin.id]?.enabled ?? false;
              const hasSettings = plugin.settingsFields && plugin.settingsFields.length > 0;
              const isSelected = selectedPluginId === plugin.id;

              return (
                <div
                  key={plugin.id}
                  className={cn(
                    "relative p-3 pb-2 rounded-lg border cursor-pointer transition-all flex flex-col",
                    "hover:border-primary/50 hover:bg-accent/50",
                    isEnabled && "border-primary/60 bg-primary/5 ring-1 ring-primary/20",
                    isSelected && "border-primary bg-primary/10 ring-2 ring-primary/30"
                  )}
                  onClick={() => handleTileClick(plugin, isEnabled)}
                >
                  {/* Settings indicator */}
                  {hasSettings && isEnabled && (
                    <div className="absolute top-2 right-2">
                      <Settings2 size={10} className="text-muted-foreground" />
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
                      onPluginToggle(plugin.id, !isEnabled);
                      if (!isEnabled === false) {
                        setSelectedPluginId(null);
                      }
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

          {/* Settings Panel for Selected Plugin */}
          {selectedPlugin && selectedPlugin.category === category.id && selectedPlugin.settingsFields && (
            <div className="mt-2 p-3 bg-muted/30 rounded-lg border border-border animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-medium text-foreground">{selectedPlugin.name} Settings</h4>
                <button
                  onClick={() => setSelectedPluginId(null)}
                  className="text-muted-foreground hover:text-foreground text-xs"
                >
                  Close
                </button>
              </div>
              <div className="space-y-2">
                {selectedPlugin.settingsFields.map((field) => (
                  <div key={field.key}>
                    <label className="text-[10px] font-medium text-muted-foreground mb-1 block uppercase tracking-wide">
                      {field.label}
                    </label>
                    <input
                      type={field.type}
                      placeholder={field.placeholder}
                      value={enabledPlugins[selectedPlugin.id]?.settings?.[field.key] || ''}
                      onChange={(e) =>
                        handleSettingChange(selectedPlugin.id, field.key, e.target.value)
                      }
                      className="w-full px-2 py-1.5 text-xs bg-background border border-border rounded focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Info Note */}
      <div className="flex items-start gap-2 px-3 py-2 bg-blue-500/10 border border-blue-500/20 rounded text-xs text-blue-400">
        <Info size={14} className="shrink-0 mt-0.5" />
        <span>
          Enabled plugins will be included in your published website. Click enabled analytics plugins to configure.
        </span>
      </div>
    </div>
  );
};

export default PluginsPanel;
