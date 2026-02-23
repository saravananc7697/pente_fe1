import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
  useEffect,
} from "react";
import { useUpdatePlugins } from "@/hooks/api";

export interface EnabledPlugins {
  gsap: boolean;
  aos: boolean;
  motion: boolean;
}

export interface PluginSettings {
  gsap?: {
    enableScrollTrigger?: boolean;
    enableTextSplit?: boolean;
  };
  aos?: {
    once?: boolean;
    mirror?: boolean;
    offset?: number;
  };
  motion?: {
    reducedMotion?: boolean;
  };
}

interface AnimationContextValue {
  enabledPlugins: EnabledPlugins;
  pluginSettings: PluginSettings;
  togglePlugin: (plugin: keyof EnabledPlugins, enabled: boolean) => void;
  updatePluginSettings: (
    plugin: keyof PluginSettings,
    settings: Record<string, any>,
  ) => void;
  isScrollLibraryConflict: (newPlugin: "gsap" | "aos") => boolean;
  savePluginSettings: (projectId: string) => Promise<void>;
}

const AnimationContext = createContext<AnimationContextValue | null>(null);

interface AnimationProviderProps {
  children: ReactNode;
  projectId?: string;
}

export const AnimationProvider: React.FC<AnimationProviderProps> = ({
  children,
  projectId,
}) => {
  const [enabledPlugins, setEnabledPlugins] = useState<EnabledPlugins>({
    gsap: false,
    aos: false,
    motion: false,
  });

  const [pluginSettings, setPluginSettings] = useState<PluginSettings>({
    gsap: { enableScrollTrigger: true, enableTextSplit: true },
    aos: { once: true, mirror: false, offset: 120 },
    motion: { reducedMotion: false },
  });

  // Update plugins mutation
  const updatePluginsMutation = useUpdatePlugins(projectId || "", {
    onSuccess: () => {
      console.log("Plugin settings saved successfully");
    },
    onError: (error) => {
      console.error("Error saving plugin settings:", error);
    },
  });

  // Save plugin settings to database
  const savePluginSettings = useCallback(
    async (projId: string) => {
      if (!projId) return;

      const enabledPluginsList: ("gsap" | "aos" | "motion")[] = [];
      if (enabledPlugins.gsap) enabledPluginsList.push("gsap");
      if (enabledPlugins.aos) enabledPluginsList.push("aos");
      if (enabledPlugins.motion) enabledPluginsList.push("motion");

      updatePluginsMutation.mutate({
        enabledPlugins: enabledPluginsList,
      });
    },
    [
      enabledPlugins.aos,
      enabledPlugins.gsap,
      enabledPlugins.motion,
      updatePluginsMutation,
    ],
  );

  const togglePlugin = useCallback(
    (plugin: keyof EnabledPlugins, enabled: boolean) => {
      setEnabledPlugins((prev) => {
        const newState = { ...prev, [plugin]: enabled };

        // Handle GSAP/AOS scroll conflict
        if (enabled) {
          if (plugin === "aos" && prev.gsap) {
            console.warn(
              "AOS enabled. If you use GSAP scroll animations, there may be conflicts.",
            );
          }
          if (plugin === "gsap" && prev.aos) {
            console.warn(
              "GSAP enabled. If you use GSAP scroll animations, there may be conflicts with AOS.",
            );
          }
        }

        return newState;
      });

      // Only update plugins when user actively toggles them
      if (projectId) {
        const enabledPluginsList: ("gsap" | "aos" | "motion")[] = [];
        const updatedPlugins = { ...enabledPlugins, [plugin]: enabled };
        if (updatedPlugins.gsap) enabledPluginsList.push("gsap");
        if (updatedPlugins.aos) enabledPluginsList.push("aos");
        if (updatedPlugins.motion) enabledPluginsList.push("motion");

        updatePluginsMutation.mutate({
          enabledPlugins: enabledPluginsList,
        });
      }
    },
    [projectId, enabledPlugins, updatePluginsMutation],
  );

  const updatePluginSettings = useCallback(
    (plugin: keyof PluginSettings, settings: Record<string, any>) => {
      setPluginSettings((prev) => ({
        ...prev,
        [plugin]: { ...prev[plugin], ...settings },
      }));
    },
    [],
  );

  const isScrollLibraryConflict = useCallback(
    (newPlugin: "gsap" | "aos"): boolean => {
      if (newPlugin === "gsap") {
        return enabledPlugins.aos;
      }
      if (newPlugin === "aos") {
        return enabledPlugins.gsap;
      }
      return false;
    },
    [enabledPlugins],
  );

  return (
    <AnimationContext.Provider
      value={{
        enabledPlugins,
        pluginSettings,
        togglePlugin,
        updatePluginSettings,
        isScrollLibraryConflict,
        savePluginSettings,
      }}
    >
      {children}
    </AnimationContext.Provider>
  );
};

export const useAnimationContext = (): AnimationContextValue => {
  const context = useContext(AnimationContext);
  if (!context) {
    throw new Error(
      "useAnimationContext must be used within an AnimationProvider",
    );
  }
  return context;
};

export default AnimationContext;
