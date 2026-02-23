import React, {
  useState,
  useMemo,
  useRef,
  useCallback,
  useEffect,
} from "react";
import {
  Node,
  StyleProps,
  LayoutProps,
  KeyframeDefinition,
  Breakpoint,
  ResponsiveOverrides,
} from "@/types/builder";
import { Button } from "@/components/ui/button";
import MediaGallery from "./MediaGallery";
import GradientAnimationPanel from "./GradientAnimationPanel";
import { DesignTokenPicker } from "./DesignTokenPicker";
import {
  Palette,
  Type,
  Square,
  BoxSelect,
  Move,
  Layers,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Image as ImageIcon,
  Code,
  Smartphone,
  Tablet,
  Monitor,
  RotateCcw,
  Grid as GridIcon,
} from "lucide-react";

interface StylePanelProps {
  node: Node;
  onStyleChange: (field: string, value: string) => void;
  onLayoutChange: (field: string, value: string) => void;
  onClassNameChange?: (className: string) => void;
  onKeyframesChange?: (keyframes: Record<string, KeyframeDefinition>) => void;
  projectId?: string;
  sourceType?: 'project' | 'component';
  // New: responsive editing support
  breakpoint?: Breakpoint;
  onResponsiveStyleChange?: (
    breakpoint: "tablet" | "mobile",
    field: string,
    value: string,
  ) => void;
  onResponsiveLayoutChange?: (
    breakpoint: "tablet" | "mobile",
    field: string,
    value: string,
  ) => void;
  onClearResponsiveOverride?: (
    breakpoint: "tablet" | "mobile",
    field: string,
    type: "style" | "layout",
  ) => void;
  // Parent node for grid child detection
  parentNode?: Node | null;
}

export const StylePanel: React.FC<StylePanelProps> = ({
  node,
  onStyleChange,
  onLayoutChange,
  onClassNameChange,
  onKeyframesChange,
  projectId,
  sourceType,
  breakpoint = "desktop",
  onResponsiveStyleChange,
  onResponsiveLayoutChange,
  onClearResponsiveOverride,
  parentNode,
}) => {
  // Compute effective style/layout based on breakpoint
  const isResponsiveMode = breakpoint !== "desktop";
  const responsiveKey = breakpoint as "tablet" | "mobile";

  // Check if this node is a child of a grid container
  const isGridChild = parentNode?.layout?.display === "grid";

  // Get the effective values (base + responsive override)
  const baseStyle = useMemo(() => node.style || {}, [node.style]);
  const baseLayout = useMemo(() => node.layout || {}, [node.layout]);
  const responsiveOverrides = useMemo(
    () => node.responsive?.[responsiveKey] || {},
    [node.responsive, responsiveKey],
  );

  // Local state for debounced inputs
  const [localStyle, setLocalStyle] = useState<Record<string, string>>({});
  const [localLayout, setLocalLayout] = useState<Record<string, string>>({});
  const debounceTimers = useRef<Record<string, NodeJS.Timeout>>({});

  // Sync local state when node changes
  useEffect(() => {
    setLocalStyle({});
    setLocalLayout({});
  }, [node.id, breakpoint]);

  // Merged values for display
  const style = useMemo(
    () => ({ ...baseStyle, ...responsiveOverrides }),
    [baseStyle, responsiveOverrides],
  );
  const layout = useMemo(() => {
    const overrideLayout: Partial<LayoutProps> = {};
    Object.entries(responsiveOverrides).forEach(([key, val]) => {
      if (
        key in baseLayout ||
        [
          "display",
          "flexDirection",
          "justifyContent",
          "alignItems",
          "gap",
          "padding",
          "margin",
          "width",
          "height",
          "minWidth",
          "maxWidth",
          "minHeight",
          "maxHeight",
          "gridTemplateColumns",
          "gridTemplateRows",
          "position",
          "overflow",
        ].includes(key)
      ) {
        (overrideLayout as any)[key] = val;
      }
    });
    return { ...baseLayout, ...overrideLayout };
  }, [baseLayout, responsiveOverrides]);

  // Track which fields have overrides
  const hasOverride = useCallback(
    (field: string) =>
      isResponsiveMode &&
      Object.prototype.hasOwnProperty.call(responsiveOverrides, field),
    [isResponsiveMode, responsiveOverrides],
  );

  const handleClearOverride = useCallback(
    (field: string, type: "style" | "layout") => {
      onClearResponsiveOverride?.(responsiveKey, field, type);
    },
    [onClearResponsiveOverride, responsiveKey],
  );

  const ClearOverrideButton = useMemo(
    () =>
      React.memo(function ClearOverrideButtonComponent({
        field,
        type,
      }: {
        field: string;
        type: "style" | "layout";
      }) {
        if (!hasOverride(field) || !onClearResponsiveOverride) return null;
        return (
          <button
            type="button"
            className="p-1 text-xs text-amber-600 hover:text-amber-700 hover:bg-amber-50 rounded"
            onClick={() => handleClearOverride(field, type)}
            title="Clear override, inherit from desktop"
          >
            <RotateCcw size={12} />
          </button>
        );
      }),
    [hasOverride, handleClearOverride, onClearResponsiveOverride],
  );

  const FieldWrapper = useMemo(
    () =>
      React.memo(function FieldWrapperComponent({
        field,
        type,
        children,
      }: {
        field: string;
        type: "style" | "layout";
        children: React.ReactNode;
      }) {
        const isOverridden = hasOverride(field);
        return (
          <div
            className={
              isOverridden
                ? "relative ring-1 ring-amber-400 rounded p-1 -m-1"
                : ""
            }
          >
            {children}
            {isOverridden && (
              <div className="absolute -top-2 -right-2">
                <ClearOverrideButton field={field} type={type} />
              </div>
            )}
          </div>
        );
      }),
    [ClearOverrideButton, hasOverride],
  );

  const [mediaGalleryOpen, setMediaGalleryOpen] = useState(false);

  const handleBackgroundImageSelect = (url: string) => {
    handleStyleChange("backgroundImage", `url(${url})`);
  };

  const handleKeyframesChange = (
    keyframes: Record<string, KeyframeDefinition>,
  ) => {
    onKeyframesChange?.(keyframes);
  };

  // Unified style change handler (immediate, for selects and non-text inputs)
  const handleStyleChange = useCallback(
    (field: string, value: string) => {
      if (isResponsiveMode && onResponsiveStyleChange) {
        onResponsiveStyleChange(responsiveKey, field, value);
      } else {
        onStyleChange(field, value);
      }
    },
    [isResponsiveMode, onResponsiveStyleChange, onStyleChange, responsiveKey],
  );

  // Unified layout change handler (immediate, for selects and non-text inputs)
  const handleLayoutChange = useCallback(
    (field: string, value: string) => {
      if (isResponsiveMode && onResponsiveLayoutChange) {
        onResponsiveLayoutChange(responsiveKey, field, value);
      } else {
        onLayoutChange(field, value);
      }
    },
    [isResponsiveMode, onResponsiveLayoutChange, onLayoutChange, responsiveKey],
  );

  // Debounced style change handler (for text inputs)
  const handleDebouncedStyleChange = useCallback(
    (field: string, value: string) => {
      // Update local state immediately for UI responsiveness
      setLocalStyle((prev) => ({ ...prev, [field]: value }));

      // Clear existing timer
      if (debounceTimers.current[`style-${field}`]) {
        clearTimeout(debounceTimers.current[`style-${field}`]);
      }

      // Set new timer
      debounceTimers.current[`style-${field}`] = setTimeout(() => {
        handleStyleChange(field, value);
        // Clear local state after applying
        setLocalStyle((prev) => {
          const newState = { ...prev };
          delete newState[field];
          return newState;
        });
      }, 1500);
    },
    [handleStyleChange],
  );

  // Debounced layout change handler (for text inputs)
  const handleDebouncedLayoutChange = useCallback(
    (field: string, value: string) => {
      // Update local state immediately for UI responsiveness
      setLocalLayout((prev) => ({ ...prev, [field]: value }));

      // Clear existing timer
      if (debounceTimers.current[`layout-${field}`]) {
        clearTimeout(debounceTimers.current[`layout-${field}`]);
      }

      // Set new timer
      debounceTimers.current[`layout-${field}`] = setTimeout(() => {
        handleLayoutChange(field, value);
        // Clear local state after applying
        setLocalLayout((prev) => {
          const newState = { ...prev };
          delete newState[field];
          return newState;
        });
      }, 1500);
    },
    [handleLayoutChange],
  );

  // Cleanup timers on unmount
  useEffect(() => {
    const timers = debounceTimers.current;
    return () => {
      Object.values(timers).forEach((timer) => clearTimeout(timer));
    };
  }, []);

  // Get display value (local state takes precedence)
  const getStyleValue = (field: string) => {
    return localStyle[field] !== undefined
      ? localStyle[field]
      : style[field as keyof typeof style] || "";
  };

  const getLayoutValue = (field: string) => {
    return localLayout[field] !== undefined
      ? localLayout[field]
      : layout[field as keyof typeof layout] || "";
  };

  return (
    <div className="space-y-4">
      {/* Responsive Mode Indicator */}
      {isResponsiveMode && (
        <div className="flex items-center gap-2 p-2 bg-amber-50 border border-amber-200 rounded-md text-amber-800">
          {breakpoint === "tablet" ? (
            <Tablet size={14} />
          ) : (
            <Smartphone size={14} />
          )}
          <span className="text-xs font-medium">
            Editing {breakpoint} overrides
          </span>
          <span className="text-xs text-amber-600 ml-auto">
            Changes only apply to {breakpoint}
          </span>
        </div>
      )}

      {/* Custom CSS Classes - Only on desktop */}
      {!isResponsiveMode && (
        <div className="property-group">
          <div className="flex items-center gap-2 mb-3">
            <Code size={14} className="text-muted-foreground" />
            <span className="text-xs font-semibold uppercase text-muted-foreground">
              CSS Classes
            </span>
          </div>

          <div>
            <label className="property-label">Custom Classes</label>
            <input
              className="property-input font-mono text-xs"
              value={node.className || ""}
              onChange={(e) => onClassNameChange?.(e.target.value)}
              placeholder="text-lg font-bold my-custom-class"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Add Tailwind utilities or custom class names
            </p>
          </div>
        </div>
      )}
      {/* Typography */}
      <div className="property-group">
        <div className="flex items-center gap-2 mb-3">
          <Type size={14} className="text-muted-foreground" />
          <span className="text-xs font-semibold uppercase text-muted-foreground">
            Typography
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <FieldWrapper field="fontSize" type="style">
            <label className="property-label">Font Size</label>
            <input
              className="property-input"
              value={getStyleValue("fontSize")}
              onChange={(e) =>
                handleDebouncedStyleChange("fontSize", e.target.value)
              }
              placeholder="16px"
            />
          </FieldWrapper>
          <FieldWrapper field="fontWeight" type="style">
            <label className="property-label">Font Weight</label>
            <select
              className="property-input"
              value={style.fontWeight?.toString() || ""}
              onChange={(e) => handleStyleChange("fontWeight", e.target.value)}
            >
              <option value="">Default</option>
              <option value="300">Light (300)</option>
              <option value="400">Normal (400)</option>
              <option value="500">Medium (500)</option>
              <option value="600">Semibold (600)</option>
              <option value="700">Bold (700)</option>
              <option value="800">Extra Bold (800)</option>
            </select>
          </FieldWrapper>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-2">
          <FieldWrapper field="lineHeight" type="style">
            <label className="property-label">Line Height</label>
            <input
              className="property-input"
              value={getStyleValue("lineHeight")}
              onChange={(e) =>
                handleDebouncedStyleChange("lineHeight", e.target.value)
              }
              placeholder="1.5"
            />
          </FieldWrapper>
          <FieldWrapper field="letterSpacing" type="style">
            <label className="property-label">Letter Spacing</label>
            <input
              className="property-input"
              value={getStyleValue("letterSpacing")}
              onChange={(e) =>
                handleDebouncedStyleChange("letterSpacing", e.target.value)
              }
              placeholder="0.5px"
            />
          </FieldWrapper>
        </div>

        <FieldWrapper field="textAlign" type="style">
          <div className="mt-2">
            <label className="property-label">Text Align</label>
            <div className="flex gap-1">
              {[
                { value: "left", icon: AlignLeft },
                { value: "center", icon: AlignCenter },
                { value: "right", icon: AlignRight },
                { value: "justify", icon: AlignJustify },
              ].map(({ value, icon: Icon }) => (
                <button
                  key={value}
                  className={`flex-1 p-2 rounded border transition-colors ${
                    style.textAlign === value
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border hover:bg-accent"
                  }`}
                  onClick={() => handleStyleChange("textAlign", value)}
                >
                  <Icon size={14} className="mx-auto" />
                </button>
              ))}
            </div>
          </div>
        </FieldWrapper>

        <FieldWrapper field="textTransform" type="style">
          <div className="mt-2">
            <label className="property-label">Text Transform</label>
            <select
              className="property-input"
              value={style.textTransform || ""}
              onChange={(e) =>
                handleStyleChange("textTransform", e.target.value)
              }
            >
              <option value="">None</option>
              <option value="uppercase">UPPERCASE</option>
              <option value="lowercase">lowercase</option>
              <option value="capitalize">Capitalize</option>
            </select>
          </div>
        </FieldWrapper>

        <FieldWrapper field="whiteSpace" type="style">
          <div className="mt-2">
            <label className="property-label">Whitespace</label>
            <select
              className="property-input"
              value={style.whiteSpace || ""}
              onChange={(e) => handleStyleChange("whiteSpace", e.target.value)}
            >
              <option value="">Normal</option>
              <option value="nowrap">No Wrap</option>
              <option value="pre">Preserve</option>
              <option value="pre-wrap">Pre-Wrap</option>
              <option value="pre-line">Pre-Line</option>
              <option value="break-spaces">Break Spaces</option>
            </select>
          </div>
        </FieldWrapper>

        <FieldWrapper field="wordBreak" type="style">
          <div className="mt-2">
            <label className="property-label">Word Break</label>
            <select
              className="property-input"
              value={style.wordBreak || ""}
              onChange={(e) => handleStyleChange("wordBreak", e.target.value)}
            >
              <option value="">Default</option>
              <option value="break-word">Break Word</option>
              <option value="break-all">Break All</option>
              <option value="keep-all">Keep All</option>
              <option value="normal">Normal</option>
            </select>
          </div>
        </FieldWrapper>

        <FieldWrapper field="textOverflow" type="style">
          <div className="mt-2">
            <label className="property-label">Text Overflow</label>
            <select
              className="property-input"
              value={style.textOverflow || ""}
              onChange={(e) =>
                handleStyleChange("textOverflow", e.target.value)
              }
            >
              <option value="">Clip</option>
              <option value="ellipsis">Ellipsis</option>
            </select>
          </div>
        </FieldWrapper>

        <FieldWrapper field="fontFamily" type="style">
          <div className="mt-2">
            <label className="property-label">Font Family</label>
            <input
              className="property-input"
              value={getStyleValue("fontFamily")}
              onChange={(e) =>
                handleDebouncedStyleChange("fontFamily", e.target.value)
              }
              placeholder="Inter, sans-serif"
            />
          </div>
        </FieldWrapper>
      </div>

      {/* Colors */}
      <div className="property-group">
        <div className="flex items-center gap-2 mb-3">
          <Palette size={14} className="text-muted-foreground" />
          <span className="text-xs font-semibold uppercase text-muted-foreground">
            Colors
          </span>
        </div>

        <div className="space-y-2">
          <FieldWrapper field="color" type="style">
            <label className="property-label">Text Color</label>
            <div className="flex gap-2">
              <input
                type="color"
                className="w-10 h-8 rounded border border-border cursor-pointer"
                value={
                  style.color?.startsWith("hsl")
                    ? "#000000"
                    : style.color || "#000000"
                }
                onChange={(e) => handleStyleChange("color", e.target.value)}
              />
              <input
                className="property-input flex-1"
                value={getStyleValue("color")}
                onChange={(e) =>
                  handleDebouncedStyleChange("color", e.target.value)
                }
                placeholder="#000000 or hsl(var(--foreground))"
              />
              <DesignTokenPicker
                value={style.color || ""}
                onChange={(val) => handleStyleChange("color", val)}
                tokenType="color"
              />
            </div>
          </FieldWrapper>
          <FieldWrapper field="backgroundColor" type="style">
            <label className="property-label">Background</label>
            <div className="flex gap-2">
              <input
                type="color"
                className="w-10 h-8 rounded border border-border cursor-pointer"
                value={
                  style.backgroundColor?.startsWith("hsl")
                    ? "#ffffff"
                    : style.backgroundColor || "#ffffff"
                }
                onChange={(e) =>
                  handleStyleChange("backgroundColor", e.target.value)
                }
              />
              <input
                className="property-input flex-1"
                value={getStyleValue("backgroundColor")}
                onChange={(e) =>
                  handleDebouncedStyleChange("backgroundColor", e.target.value)
                }
                placeholder="transparent or hsl(var(--background))"
              />
              <DesignTokenPicker
                value={style.backgroundColor || ""}
                onChange={(val) => handleStyleChange("backgroundColor", val)}
                tokenType="color"
              />
              {style.backgroundColor && (
                <button
                  type="button"
                  className="px-2 py-1 text-xs rounded border border-border hover:bg-muted"
                  onClick={() => handleStyleChange("backgroundColor", "")}
                  title="Clear background color"
                >
                  ✕
                </button>
              )}
            </div>
            {style.backgroundImage && style.backgroundColor && (
              <p className="text-xs text-amber-500 mt-1">
                ⚠️ Background color may hide gradient. Consider clearing it.
              </p>
            )}
          </FieldWrapper>
          <FieldWrapper field="opacity" type="style">
            <label className="property-label">Opacity</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              className="w-full"
              value={style.opacity ?? 1}
              onChange={(e) => handleStyleChange("opacity", e.target.value)}
            />
            <span className="text-xs text-muted-foreground">
              {style.opacity ?? 1}
            </span>
          </FieldWrapper>
        </div>
      </div>

      {/* Border */}
      <div className="property-group">
        <div className="flex items-center gap-2 mb-3">
          <Square size={14} className="text-muted-foreground" />
          <span className="text-xs font-semibold uppercase text-muted-foreground">
            Border
          </span>
        </div>

        <div className="space-y-2">
          <FieldWrapper field="border" type="style">
            <label className="property-label">Border</label>
            <input
              className="property-input"
              value={getStyleValue("border")}
              onChange={(e) =>
                handleDebouncedStyleChange("border", e.target.value)
              }
              placeholder="1px solid #e2e8f0"
            />
          </FieldWrapper>
          <div className="grid grid-cols-2 gap-2">
            <FieldWrapper field="borderRadius" type="style">
              <label className="property-label">Border Radius</label>
              <input
                className="property-input"
                value={getStyleValue("borderRadius")}
                onChange={(e) =>
                  handleDebouncedStyleChange("borderRadius", e.target.value)
                }
                placeholder="8px"
              />
            </FieldWrapper>
            <FieldWrapper field="boxShadow" type="style">
              <label className="property-label">Box Shadow</label>
              <input
                className="property-input"
                value={getStyleValue("boxShadow")}
                onChange={(e) =>
                  handleDebouncedStyleChange("boxShadow", e.target.value)
                }
                placeholder="0 4px 6px rgba(0,0,0,0.1)"
              />
            </FieldWrapper>
          </div>
        </div>
      </div>

      {/* Spacing */}
      <div className="property-group">
        <div className="flex items-center gap-2 mb-3">
          <BoxSelect size={14} className="text-muted-foreground" />
          <span className="text-xs font-semibold uppercase text-muted-foreground">
            Spacing
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <FieldWrapper field="padding" type="layout">
            <label className="property-label">Padding</label>
            <div className="flex gap-1">
              <input
                className="property-input flex-1"
                value={getLayoutValue("padding")}
                onChange={(e) =>
                  handleDebouncedLayoutChange("padding", e.target.value)
                }
                placeholder="16px"
              />
              <DesignTokenPicker
                value={layout.padding || ""}
                onChange={(val) => handleLayoutChange("padding", val)}
                tokenType="spacing"
              />
            </div>
          </FieldWrapper>
          <FieldWrapper field="margin" type="layout">
            <label className="property-label">Margin</label>
            <div className="flex gap-1">
              <input
                className="property-input flex-1"
                value={getLayoutValue("margin")}
                onChange={(e) =>
                  handleDebouncedLayoutChange("margin", e.target.value)
                }
                placeholder="0 auto"
              />
              <DesignTokenPicker
                value={layout.margin || ""}
                onChange={(val) => handleLayoutChange("margin", val)}
                tokenType="spacing"
              />
            </div>
          </FieldWrapper>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <FieldWrapper field="gap" type="layout">
            <label className="property-label">Gap</label>
            <div className="flex gap-1">
              <input
                className="property-input flex-1"
                value={getLayoutValue("gap")}
                onChange={(e) =>
                  handleDebouncedLayoutChange("gap", e.target.value)
                }
                placeholder="16px"
              />
              <DesignTokenPicker
                value={layout.gap || ""}
                onChange={(val) => handleLayoutChange("gap", val)}
                tokenType="spacing"
              />
            </div>
          </FieldWrapper>
        </div>
      </div>

      {/* Size */}
      <div className="property-group">
        <div className="flex items-center gap-2 mb-3">
          <Move size={14} className="text-muted-foreground" />
          <span className="text-xs font-semibold uppercase text-muted-foreground">
            Size
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <FieldWrapper field="width" type="layout">
            <label className="property-label">Width</label>
            <input
              className="property-input"
              value={getLayoutValue("width")}
              onChange={(e) =>
                handleDebouncedLayoutChange("width", e.target.value)
              }
              placeholder="auto"
            />
          </FieldWrapper>
          <FieldWrapper field="height" type="layout">
            <label className="property-label">Height</label>
            <input
              className="property-input"
              value={getLayoutValue("height")}
              onChange={(e) =>
                handleDebouncedLayoutChange("height", e.target.value)
              }
              placeholder="auto"
            />
          </FieldWrapper>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <FieldWrapper field="minWidth" type="layout">
            <label className="property-label">Min Width</label>
            <input
              className="property-input"
              value={getLayoutValue("minWidth")}
              onChange={(e) =>
                handleDebouncedLayoutChange("minWidth", e.target.value)
              }
              placeholder="0"
            />
          </FieldWrapper>
          <FieldWrapper field="maxWidth" type="layout">
            <label className="property-label">Max Width</label>
            <input
              className="property-input"
              value={getLayoutValue("maxWidth")}
              onChange={(e) =>
                handleDebouncedLayoutChange("maxWidth", e.target.value)
              }
              placeholder="none"
            />
          </FieldWrapper>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <FieldWrapper field="minHeight" type="layout">
            <label className="property-label">Min Height</label>
            <input
              className="property-input"
              value={getLayoutValue("minHeight")}
              onChange={(e) =>
                handleDebouncedLayoutChange("minHeight", e.target.value)
              }
              placeholder="0"
            />
          </FieldWrapper>
          <FieldWrapper field="maxHeight" type="layout">
            <label className="property-label">Max Height</label>
            <input
              className="property-input"
              value={getLayoutValue("maxHeight")}
              onChange={(e) =>
                handleDebouncedLayoutChange("maxHeight", e.target.value)
              }
              placeholder="none"
            />
          </FieldWrapper>
        </div>
      </div>

      {/* Layout */}
      <div className="property-group">
        <div className="flex items-center gap-2 mb-3">
          <Layers size={14} className="text-muted-foreground" />
          <span className="text-xs font-semibold uppercase text-muted-foreground">
            Layout
          </span>
        </div>

        <div className="space-y-2">
          <FieldWrapper field="display" type="layout">
            <label className="property-label">Display</label>
            <select
              className="property-input"
              value={layout.display || ""}
              onChange={(e) => handleLayoutChange("display", e.target.value)}
            >
              <option value="">Default</option>
              <option value="block">Block</option>
              <option value="flex">Flex</option>
              <option value="grid">Grid</option>
              <option value="inline">Inline</option>
              <option value="inline-block">Inline Block</option>
              <option value="none">None</option>
            </select>
          </FieldWrapper>

          {layout.display === "flex" && (
            <>
              <FieldWrapper field="flexDirection" type="layout">
                <label className="property-label">Flex Direction</label>
                <select
                  className="property-input"
                  value={layout.flexDirection || ""}
                  onChange={(e) =>
                    handleLayoutChange("flexDirection", e.target.value)
                  }
                >
                  <option value="">Row</option>
                  <option value="row">Row</option>
                  <option value="column">Column</option>
                  <option value="row-reverse">Row Reverse</option>
                  <option value="column-reverse">Column Reverse</option>
                </select>
              </FieldWrapper>
              <FieldWrapper field="justifyContent" type="layout">
                <label className="property-label">Justify Content</label>
                <select
                  className="property-input"
                  value={layout.justifyContent || ""}
                  onChange={(e) =>
                    handleLayoutChange("justifyContent", e.target.value)
                  }
                >
                  <option value="">Default</option>
                  <option value="flex-start">Start</option>
                  <option value="flex-end">End</option>
                  <option value="center">Center</option>
                  <option value="space-between">Space Between</option>
                  <option value="space-around">Space Around</option>
                  <option value="space-evenly">Space Evenly</option>
                </select>
              </FieldWrapper>
              <FieldWrapper field="alignItems" type="layout">
                <label className="property-label">Align Items</label>
                <select
                  className="property-input"
                  value={layout.alignItems || ""}
                  onChange={(e) =>
                    handleLayoutChange("alignItems", e.target.value)
                  }
                >
                  <option value="">Default</option>
                  <option value="flex-start">Start</option>
                  <option value="flex-end">End</option>
                  <option value="center">Center</option>
                  <option value="stretch">Stretch</option>
                  <option value="baseline">Baseline</option>
                </select>
              </FieldWrapper>
            </>
          )}

          {layout.display === "grid" && (
            <>
              <FieldWrapper field="gridTemplateColumns" type="layout">
                <label className="property-label">Grid Columns</label>
                <input
                  className="property-input"
                  value={getLayoutValue("gridTemplateColumns")}
                  onChange={(e) =>
                    handleDebouncedLayoutChange(
                      "gridTemplateColumns",
                      e.target.value,
                    )
                  }
                  placeholder="repeat(3, 1fr)"
                />
              </FieldWrapper>
              <FieldWrapper field="gridTemplateRows" type="layout">
                <label className="property-label">Grid Rows</label>
                <input
                  className="property-input"
                  value={getLayoutValue("gridTemplateRows")}
                  onChange={(e) =>
                    handleDebouncedLayoutChange(
                      "gridTemplateRows",
                      e.target.value,
                    )
                  }
                  placeholder="auto"
                />
              </FieldWrapper>
            </>
          )}
        </div>
      </div>

      {/* Position */}
      <div className="property-group">
        <div className="flex items-center gap-2 mb-3">
          <Move size={14} className="text-muted-foreground" />
          <span className="text-xs font-semibold uppercase text-muted-foreground">
            Position
          </span>
        </div>

        <div className="space-y-2">
          <FieldWrapper field="position" type="layout">
            <label className="property-label">Position</label>
            <select
              className="property-input"
              value={layout.position || ""}
              onChange={(e) => handleLayoutChange("position", e.target.value)}
            >
              <option value="">Static</option>
              <option value="relative">Relative</option>
              <option value="absolute">Absolute</option>
              <option value="fixed">Fixed</option>
              <option value="sticky">Sticky</option>
            </select>
          </FieldWrapper>

          {layout.position && layout.position !== "static" && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <FieldWrapper field="top" type="layout">
                  <label className="property-label">Top</label>
                  <input
                    className="property-input"
                    value={getLayoutValue("top")}
                    onChange={(e) =>
                      handleDebouncedLayoutChange("top", e.target.value)
                    }
                    placeholder="auto"
                  />
                </FieldWrapper>
                <FieldWrapper field="right" type="layout">
                  <label className="property-label">Right</label>
                  <input
                    className="property-input"
                    value={getLayoutValue("right")}
                    onChange={(e) =>
                      handleDebouncedLayoutChange("right", e.target.value)
                    }
                    placeholder="auto"
                  />
                </FieldWrapper>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <FieldWrapper field="bottom" type="layout">
                  <label className="property-label">Bottom</label>
                  <input
                    className="property-input"
                    value={getLayoutValue("bottom")}
                    onChange={(e) =>
                      handleDebouncedLayoutChange("bottom", e.target.value)
                    }
                    placeholder="auto"
                  />
                </FieldWrapper>
                <FieldWrapper field="left" type="layout">
                  <label className="property-label">Left</label>
                  <input
                    className="property-input"
                    value={getLayoutValue("left")}
                    onChange={(e) =>
                      handleDebouncedLayoutChange("left", e.target.value)
                    }
                    placeholder="auto"
                  />
                </FieldWrapper>
              </div>
              <FieldWrapper field="zIndex" type="layout">
                <label className="property-label">Z-Index</label>
                <input
                  type="number"
                  className="property-input"
                  value={layout.zIndex || ""}
                  onChange={(e) => handleLayoutChange("zIndex", e.target.value)}
                  placeholder="auto"
                />
              </FieldWrapper>
            </>
          )}
        </div>
      </div>

      {/* Grid Item - Only show if parent is a grid container */}
      {isGridChild && (
        <div className="property-group">
          <div className="flex items-center gap-2 mb-3">
            <GridIcon size={14} className="text-muted-foreground" />
            <span className="text-xs font-semibold uppercase text-muted-foreground">
              Grid Item
            </span>
          </div>

          <div className="space-y-2">
            <FieldWrapper field="gridColumn" type="layout">
              <label className="property-label">Grid Column</label>
              <input
                className="property-input"
                value={getLayoutValue("gridColumn")}
                onChange={(e) =>
                  handleDebouncedLayoutChange("gridColumn", e.target.value)
                }
                placeholder="span 2 or 1 / 3"
              />
              <p className="text-xs text-muted-foreground mt-1">
                e.g., "span 2", "1 / 3", "1 / -1" for full width
              </p>
            </FieldWrapper>
            <FieldWrapper field="gridRow" type="layout">
              <label className="property-label">Grid Row</label>
              <input
                className="property-input"
                value={getLayoutValue("gridRow")}
                onChange={(e) =>
                  handleDebouncedLayoutChange("gridRow", e.target.value)
                }
                placeholder="span 2 or 1 / 3"
              />
              <p className="text-xs text-muted-foreground mt-1">
                e.g., "span 2", "1 / 3", "1 / -1" for full height
              </p>
            </FieldWrapper>

            {/* Quick span buttons for common values */}
            <div className="mt-2">
              <label className="property-label">Quick Column Span</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((span) => (
                  <button
                    key={span}
                    className={`flex-1 px-2 py-1 text-xs rounded border transition-colors ${
                      layout.gridColumn === `span ${span}`
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border hover:bg-accent"
                    }`}
                    onClick={() =>
                      handleLayoutChange("gridColumn", `span ${span}`)
                    }
                  >
                    {span}
                  </button>
                ))}
                <button
                  className={`flex-1 px-2 py-1 text-xs rounded border transition-colors ${
                    layout.gridColumn === "1 / -1"
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border hover:bg-accent"
                  }`}
                  onClick={() => handleLayoutChange("gridColumn", "1 / -1")}
                  title="Span full width"
                >
                  Full
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Transform */}
      <div className="property-group">
        <div className="flex items-center gap-2 mb-3">
          <Move size={14} className="text-muted-foreground" />
          <span className="text-xs font-semibold uppercase text-muted-foreground">
            Transform
          </span>
        </div>

        <div className="space-y-2">
          <FieldWrapper field="transform" type="style">
            <label className="property-label">Transform</label>
            <input
              className="property-input"
              value={getStyleValue("transform")}
              onChange={(e) =>
                handleDebouncedStyleChange("transform", e.target.value)
              }
              placeholder="rotate(0deg) scale(1)"
            />
          </FieldWrapper>
          <FieldWrapper field="transition" type="style">
            <label className="property-label">Transition</label>
            <input
              className="property-input"
              value={getStyleValue("transition")}
              onChange={(e) =>
                handleDebouncedStyleChange("transition", e.target.value)
              }
              placeholder="all 0.3s ease"
            />
          </FieldWrapper>
          <FieldWrapper field="cursor" type="style">
            <label className="property-label">Cursor</label>
            <select
              className="property-input"
              value={style.cursor || ""}
              onChange={(e) => handleStyleChange("cursor", e.target.value)}
            >
              <option value="">Default</option>
              <option value="pointer">Pointer</option>
              <option value="move">Move</option>
              <option value="text">Text</option>
              <option value="not-allowed">Not Allowed</option>
              <option value="grab">Grab</option>
              <option value="crosshair">Crosshair</option>
            </select>
          </FieldWrapper>
          <FieldWrapper field="overflow" type="layout">
            <label className="property-label">Overflow</label>
            <select
              className="property-input"
              value={layout.overflow || ""}
              onChange={(e) => handleLayoutChange("overflow", e.target.value)}
            >
              <option value="">Visible</option>
              <option value="hidden">Hidden</option>
              <option value="scroll">Scroll</option>
              <option value="auto">Auto</option>
            </select>
          </FieldWrapper>
          <FieldWrapper field="overflowX" type="style">
            <label className="property-label">Overflow X</label>
            <select
              className="property-input"
              value={style.overflowX || ""}
              onChange={(e) => handleStyleChange("overflowX", e.target.value)}
            >
              <option value="">Inherit</option>
              <option value="visible">Visible</option>
              <option value="hidden">Hidden</option>
              <option value="scroll">Scroll</option>
              <option value="auto">Auto</option>
            </select>
          </FieldWrapper>
          <FieldWrapper field="overflowY" type="style">
            <label className="property-label">Overflow Y</label>
            <select
              className="property-input"
              value={style.overflowY || ""}
              onChange={(e) => handleStyleChange("overflowY", e.target.value)}
            >
              <option value="">Inherit</option>
              <option value="visible">Visible</option>
              <option value="hidden">Hidden</option>
              <option value="scroll">Scroll</option>
              <option value="auto">Auto</option>
            </select>
          </FieldWrapper>
        </div>
      </div>

      {/* Background */}
      <div className="property-group">
        <div className="flex items-center gap-2 mb-3">
          <Palette size={14} className="text-muted-foreground" />
          <span className="text-xs font-semibold uppercase text-muted-foreground">
            Background
          </span>
        </div>

        <div className="space-y-2">
          <FieldWrapper field="backgroundAttachment" type="style">
            <label className="property-label">Attachment</label>
            <select
              className="property-input"
              value={style.backgroundAttachment || ""}
              onChange={(e) =>
                handleStyleChange("backgroundAttachment", e.target.value)
              }
            >
              <option value="">Scroll</option>
              <option value="fixed">Fixed</option>
              <option value="local">Local</option>
            </select>
          </FieldWrapper>

          <FieldWrapper field="backgroundImage" type="style">
            <label className="property-label">Background Image</label>
            <div className="flex gap-2">
              <input
                className="property-input flex-1"
                value={getStyleValue("backgroundImage")}
                onChange={(e) =>
                  handleDebouncedStyleChange("backgroundImage", e.target.value)
                }
                placeholder="url(...) or linear-gradient(...)"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() => setMediaGalleryOpen(true)}
                title="Choose from gallery"
              >
                <ImageIcon size={14} />
              </Button>
            </div>
          </FieldWrapper>
          <div className="grid grid-cols-2 gap-2">
            <FieldWrapper field="backgroundSize" type="style">
              <label className="property-label">Size</label>
              <select
                className="property-input"
                value={style.backgroundSize || ""}
                onChange={(e) =>
                  handleStyleChange("backgroundSize", e.target.value)
                }
              >
                <option value="">Auto</option>
                <option value="cover">Cover</option>
                <option value="contain">Contain</option>
                <option value="100% 100%">Stretch</option>
                <option value="200% 200%">200% (for animation)</option>
                <option value="400% 400%">400% (for animation)</option>
              </select>
            </FieldWrapper>
            <FieldWrapper field="backgroundPosition" type="style">
              <label className="property-label">Position</label>
              <select
                className="property-input"
                value={style.backgroundPosition || ""}
                onChange={(e) =>
                  handleStyleChange("backgroundPosition", e.target.value)
                }
              >
                <option value="">Default</option>
                <option value="center">Center</option>
                <option value="top">Top</option>
                <option value="bottom">Bottom</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
                <option value="0% 50%">0% 50% (animation start)</option>
              </select>
            </FieldWrapper>
          </div>
          <FieldWrapper field="backgroundRepeat" type="style">
            <label className="property-label">Repeat</label>
            <select
              className="property-input"
              value={style.backgroundRepeat || ""}
              onChange={(e) =>
                handleStyleChange("backgroundRepeat", e.target.value)
              }
            >
              <option value="">Repeat</option>
              <option value="no-repeat">No Repeat</option>
              <option value="repeat-x">Repeat X</option>
              <option value="repeat-y">Repeat Y</option>
            </select>
          </FieldWrapper>
        </div>
      </div>

      <div className="property-group">
        <div className="flex items-center gap-2 mb-3">
          <ImageIcon size={14} className="text-muted-foreground" />
          <span className="text-xs font-semibold uppercase text-muted-foreground">
            Media Rendering
          </span>
        </div>

        <div className="space-y-2">
          <FieldWrapper field="objectFit" type="style">
            <label className="property-label">Object Fit</label>
            <select
              className="property-input"
              value={style.objectFit || ""}
              onChange={(e) => handleStyleChange("objectFit", e.target.value)}
            >
              <option value="">Default</option>
              <option value="fill">Fill</option>
              <option value="contain">Contain</option>
              <option value="cover">Cover</option>
              <option value="none">None</option>
              <option value="scale-down">Scale Down</option>
            </select>
          </FieldWrapper>

          <FieldWrapper field="objectPosition" type="style">
            <label className="property-label">Object Position</label>
            <input
              className="property-input"
              value={getStyleValue("objectPosition")}
              onChange={(e) =>
                handleDebouncedStyleChange("objectPosition", e.target.value)
              }
              placeholder="center center"
            />
          </FieldWrapper>
        </div>
      </div>

      {/* Gradient Animation - Only on desktop mode */}
      {!isResponsiveMode && (
        <GradientAnimationPanel
          node={node}
          onStyleChange={onStyleChange}
          onKeyframesChange={handleKeyframesChange}
        />
      )}

      {projectId && sourceType && (
        <MediaGallery
          open={mediaGalleryOpen}
          onClose={() => setMediaGalleryOpen(false)}
          onSelect={handleBackgroundImageSelect}
          mediaType="image"
          projectId={projectId}
          sourceType={sourceType}
        />
      )}
    </div>
  );
};

export default StylePanel;
