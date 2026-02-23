import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useEditor } from "@/context/EditorContext";
import {
  Monitor,
  Tablet,
  Smartphone,
  Eye,
  EyeOff,
  Undo2,
  Redo2,
  Upload,
  ArrowLeft,
  Settings2,
  Code,
  Copy,
  Check,
} from "lucide-react";
import {
  Breakpoint,
  BreakpointConfig,
  DEFAULT_BREAKPOINTS,
  Node,
} from "@/types/builder";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { DesignSystemVariables } from "./DesignSystemPanel";
import { useUpdateBreakpoints, useSavePageNode } from "@/hooks/api";
import { useToast } from "@/hooks/use-toast";
import { generatePageCSS } from "@/utils/cssGenerator";
import { designSystemToStyleTag } from "@/components/renderer/utils";
import { LayerNode } from "@/types/api-contract";

interface TopToolbarProps {
  projectId?: string;
  designSystem?: DesignSystemVariables;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  projectId,
  designSystem,
}) => {
  const {
    state,
    setBreakpoint,
    setBreakpointConfig,
    togglePreview,
    undo,
    redo,
  } = useEditor();
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedCss, setCopiedCss] = useState(false);
  const { toast } = useToast();

  // Use fallback if breakpointConfig is not yet initialized
  const breakpointConfig = state.breakpointConfig || DEFAULT_BREAKPOINTS;
  const [localBreakpoints, setLocalBreakpoints] =
    useState<BreakpointConfig>(breakpointConfig);

  // Save page node mutation
  const savePageNodeMutation = useSavePageNode(
    projectId || "",
    state.currentPage?.id || "",
    {
      onSuccess: (response) => {
        if (response.success) {
          toast({
            title: "Page published",
            description: "Your page has been saved successfully.",
          });
        } else {
          toast({
            title: "Publish failed",
            description: response.message || "Failed to publish page.",
            variant: "destructive",
          });
        }
      },
      onError: (error) => {
        console.error("Error publishing page:", error);
        toast({
          title: "Publish failed",
          description: "Failed to save page. Please try again.",
          variant: "destructive",
        });
      },
    },
  );

  // Update breakpoints mutation
  const updateBreakpointsMutation = useUpdateBreakpoints(projectId || "", {
    onSuccess: (response) => {
      if (response.success) {
        toast({
          title: "Breakpoints updated",
          description: "Breakpoint settings have been saved successfully.",
        });
      } else {
        toast({
          title: "Update failed",
          description: response.message || "Failed to update breakpoints.",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      console.error("Error updating breakpoints:", error);
      toast({
        title: "Update failed",
        description: "Failed to save breakpoint settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const breakpoints: {
    key: Breakpoint;
    icon: React.ReactNode;
    label: string;
  }[] = [
    { key: "desktop", icon: <Monitor size={18} />, label: "Desktop" },
    { key: "tablet", icon: <Tablet size={18} />, label: "Tablet" },
    { key: "mobile", icon: <Smartphone size={18} />, label: "Mobile" },
  ];

  // Sync local breakpoints with state when breakpoint config changes from API
  useEffect(() => {
    if (state.breakpointConfig) {
      setLocalBreakpoints(state.breakpointConfig);
    }
  }, [state.breakpointConfig]);

  const handleBreakpointValueChange = (
    key: keyof BreakpointConfig,
    value: string,
  ) => {
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue) && numValue > 0) {
      setLocalBreakpoints((prev) => ({ ...prev, [key]: numValue }));
    }
  };

  const handleApplyBreakpoints = () => {
    // Update local state first for immediate UI feedback
    setBreakpointConfig(localBreakpoints);

    // Call API to persist breakpoints if projectId exists
    if (projectId) {
      updateBreakpointsMutation.mutate({
        breakpoints: {
          mobile: localBreakpoints.mobile,
          tablet: localBreakpoints.tablet,
          desktop: localBreakpoints.desktop,
        },
      });
    }
  };

  const handleResetBreakpoints = () => {
    setLocalBreakpoints(DEFAULT_BREAKPOINTS);
    setBreakpointConfig(DEFAULT_BREAKPOINTS);
  };

  // Generate CSS from page structure
  const generateCss = () => {
    if (!state.currentPage?.rootNode) return "/* No page content */";

    const parts: string[] = [];

    // Add design system variables
    if (designSystem) {
      parts.push("/* Design System Variables */");
      parts.push(designSystemToStyleTag(designSystem));
      parts.push("");
    }

    // Add page styles
    parts.push("/* Page Styles */");
    parts.push(generatePageCSS(state.currentPage.rootNode, breakpointConfig));

    return parts.join("\n");
  };

  const handleCopyJson = () => {
    if (!state.currentPage) return;
    const json = JSON.stringify(state.currentPage, null, 2);
    navigator.clipboard.writeText(json);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const handleCopyCss = () => {
    const css = generateCss();
    navigator.clipboard.writeText(css);
    setCopiedCss(true);
    setTimeout(() => setCopiedCss(false), 2000);
  };

  const handlePublish = () => {
    if (!state.currentPage?.rootNode || !projectId || !state.currentPage?.id) {
      toast({
        title: "Cannot publish",
        description: "Missing page data or project information.",
        variant: "destructive",
      });
      return;
    }

    savePageNodeMutation.mutate({
      nodeData: state.currentPage.rootNode as unknown as LayerNode,
      styleSheet: generateCss(),
      versionComment: "Published from builder",
    });
  };

  return (
    <>
      <header className="editor-toolbar">
        <div className="flex items-center gap-4">
          <Link
            to="/website/projects"
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft size={16} />
            <span className="text-sm">Back</span>
          </Link>
          <div className="h-6 w-px bg-border" />
          <div className="font-semibold text-lg">
            <span className="text-primary">Pente</span>
            <span className="text-muted-foreground ml-1">Builder</span>
          </div>
          <div className="h-6 w-px bg-border" />
          <span className="text-sm text-muted-foreground">
            {state.currentWebsite?.name || "Untitled Website"}
          </span>
          <span className="text-xs px-2 py-0.5 bg-accent rounded">
            {state.currentPage?.name || "Untitled Page"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Undo/Redo */}
          <button
            onClick={undo}
            disabled={state.history.past.length === 0}
            className="btn-icon disabled:opacity-30"
            title="Undo"
          >
            <Undo2 size={18} />
          </button>
          <button
            onClick={redo}
            disabled={state.history.future.length === 0}
            className="btn-icon disabled:opacity-30"
            title="Redo"
          >
            <Redo2 size={18} />
          </button>

          <div className="h-6 w-px bg-border mx-2" />

          {/* Breakpoint switcher */}
          <div className="flex items-center gap-1">
            <div className="flex bg-secondary rounded-lg p-1">
              {breakpoints.map(({ key, icon, label }) => (
                <button
                  key={key}
                  onClick={() => setBreakpoint(key)}
                  className={`btn-icon ${state.breakpoint === key ? "active" : ""}`}
                  title={`${label} (${breakpointConfig[key]}px)`}
                >
                  {icon}
                </button>
              ))}
            </div>

            {/* Breakpoint width display */}
            <span className="text-xs text-muted-foreground ml-1 min-w-[50px]">
              {breakpointConfig[state.breakpoint]}px
            </span>

            {/* Breakpoint settings */}
            <Popover>
              <PopoverTrigger asChild>
                <button className="btn-icon" title="Edit Breakpoints">
                  <Settings2 size={16} />
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-64" align="end">
                <div className="space-y-4">
                  <div className="font-medium text-sm">Breakpoint Settings</div>

                  <div className="space-y-3">
                    {breakpoints.map(({ key, icon, label }) => (
                      <div key={key} className="flex items-center gap-2">
                        <div className="flex items-center gap-2 min-w-[80px]">
                          {icon}
                          <Label className="text-sm">{label}</Label>
                        </div>
                        <div className="flex items-center gap-1">
                          <Input
                            type="number"
                            value={localBreakpoints[key]}
                            onChange={(e) =>
                              handleBreakpointValueChange(key, e.target.value)
                            }
                            className="h-8 w-20 text-sm"
                            min={1}
                          />
                          <span className="text-xs text-muted-foreground">
                            px
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2 pt-2 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleResetBreakpoints}
                      className="flex-1"
                      disabled={updateBreakpointsMutation.isPending}
                    >
                      Reset
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleApplyBreakpoints}
                      className="flex-1"
                      disabled={updateBreakpointsMutation.isPending}
                    >
                      {updateBreakpointsMutation.isPending
                        ? "Saving..."
                        : "Apply"}
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          <div className="h-6 w-px bg-border mx-2" />

          {/* Preview toggle */}
          <button
            onClick={togglePreview}
            className={`btn-icon ${state.isPreviewMode ? "active" : ""}`}
            title={state.isPreviewMode ? "Exit Preview" : "Preview"}
          >
            {state.isPreviewMode ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>

          {/* View JSON/CSS */}
          <button
            onClick={() => setShowJsonModal(true)}
            className="btn-icon"
            title="View JSON"
          >
            <Code size={18} />
          </button>

          {/* Publish */}
          <button
            onClick={handlePublish}
            disabled={savePageNodeMutation.isPending}
            className="ml-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium text-sm hover:bg-primary-hover transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <Upload size={16} />
            {savePageNodeMutation.isPending ? "Publishing..." : "Publish"}
          </button>
        </div>
      </header>

      {/* JSON/CSS Modal */}
      <Dialog open={showJsonModal} onOpenChange={setShowJsonModal}>
        <DialogContent className="max-w-4xl max-h-[85vh] flex flex-col overflow-hidden">
          <DialogHeader>
            <DialogTitle>Page Structure & Styles</DialogTitle>
          </DialogHeader>
          <Tabs
            defaultValue="json"
            className="flex-1 flex flex-col overflow-hidden min-h-0"
          >
            <TabsList className="grid w-full grid-cols-2 shrink-0">
              <TabsTrigger value="json">JSON Structure</TabsTrigger>
              <TabsTrigger value="css">Generated CSS</TabsTrigger>
            </TabsList>
            <TabsContent
              value="json"
              className="flex-1 flex flex-col mt-2 overflow-hidden min-h-0"
            >
              <div className="flex justify-end mb-2 shrink-0">
                <Button variant="outline" size="sm" onClick={handleCopyJson}>
                  {copiedJson ? (
                    <Check size={16} className="mr-1" />
                  ) : (
                    <Copy size={16} className="mr-1" />
                  )}
                  {copiedJson ? "Copied!" : "Copy"}
                </Button>
              </div>
              <div className="flex-1 overflow-auto bg-muted rounded-lg p-4 min-h-0">
                <pre className="text-xs font-mono text-foreground whitespace-pre-wrap">
                  {state.currentPage &&
                    JSON.stringify(state.currentPage, null, 2)}
                </pre>
              </div>
            </TabsContent>
            <TabsContent
              value="css"
              className="flex-1 flex flex-col mt-2 overflow-hidden min-h-0"
            >
              <div className="flex justify-end mb-2 shrink-0">
                <Button variant="outline" size="sm" onClick={handleCopyCss}>
                  {copiedCss ? (
                    <Check size={16} className="mr-1" />
                  ) : (
                    <Copy size={16} className="mr-1" />
                  )}
                  {copiedCss ? "Copied!" : "Copy"}
                </Button>
              </div>
              <div className="flex-1 overflow-auto bg-muted rounded-lg p-4 min-h-0">
                <pre className="text-xs font-mono text-foreground whitespace-pre-wrap">
                  {generateCss()}
                </pre>
              </div>
            </TabsContent>
          </Tabs>
          <p className="text-xs text-muted-foreground mt-2 shrink-0">
            Use this data to export your page structure and styles.
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TopToolbar;
