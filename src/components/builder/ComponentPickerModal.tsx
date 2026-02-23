import React, { useState, useMemo } from "react";
import {
  Search,
  LayoutGrid,
  Component,
  X,
  Filter,
  Loader2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useListComponents } from "@/hooks/api";
import { ComponentEntity } from "@/types/api-contract";
import { Node } from "@/types/builder";
import { cn } from "@/lib/utils";

interface ComponentPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (component: ComponentEntity) => void;
}

/**
 * Deep clone a node tree and regenerate all IDs to prevent conflicts.
 * Preserves all properties including responsive overrides, animations,
 * keyframes, visibility, and custom classes for full compatibility
 * with both Component Builder and Project Builder.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function cloneNodeWithNewIds(node: Node): Node {
  const newId = `${node.nodeType}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 11)}`;

  // Deep clone the node to prevent mutation and preserve all properties
  const clonedNode: Node = {
    id: newId,
    nodeType: node.nodeType,
    // Deep clone children recursively
    children: node.children?.map((child) => cloneNodeWithNewIds(child)),
    // Deep clone layout properties
    layout: node.layout ? { ...node.layout } : undefined,
    // Deep clone style properties
    style: node.style ? { ...node.style } : undefined,
    // Deep clone content properties
    content: node.content ? { ...node.content } : undefined,
    // Deep clone events
    events: node.events ? { ...node.events } : undefined,
    // Deep clone visibility (including breakpoints array)
    visibility: node.visibility
      ? {
          ...node.visibility,
          breakpoints: node.visibility.breakpoints
            ? [...node.visibility.breakpoints]
            : undefined,
        }
      : undefined,
    // Deep clone responsive overrides (tablet and mobile)
    responsive: node.responsive
      ? {
          tablet: node.responsive.tablet
            ? { ...node.responsive.tablet }
            : undefined,
          mobile: node.responsive.mobile
            ? { ...node.responsive.mobile }
            : undefined,
        }
      : undefined,
    // Deep clone metadata
    meta: node.meta
      ? {
          ...node.meta,
          tags: node.meta.tags ? [...node.meta.tags] : undefined,
        }
      : undefined,
    // Deep clone keyframes (for CSS animations)
    keyframes: node.keyframes
      ? JSON.parse(JSON.stringify(node.keyframes))
      : undefined,
    // Preserve custom class names
    className: node.className,
    // Deep clone library animations (GSAP, AOS, Motion.dev)
    animations: node.animations?.map((anim) => ({
      ...anim,
      options: anim.options ? { ...anim.options } : undefined,
      breakpoints: anim.breakpoints ? [...anim.breakpoints] : undefined,
    })),
  };

  // Remove undefined properties for cleaner output
  (Object.keys(clonedNode) as (keyof Node)[]).forEach((key) => {
    if (clonedNode[key] === undefined) {
      delete clonedNode[key];
    }
  });

  return clonedNode;
}

/**
 * Extract all animation plugins used in a node tree
 */
// eslint-disable-next-line react-refresh/only-export-components
export function extractAnimationPlugins(
  node: Node,
): Set<"gsap" | "aos" | "motion"> {
  const plugins = new Set<"gsap" | "aos" | "motion">();

  const traverse = (n: Node) => {
    if (n.animations && Array.isArray(n.animations)) {
      n.animations.forEach((anim) => {
        if (anim.library === "gsap") plugins.add("gsap");
        if (anim.library === "aos") plugins.add("aos");
        if (anim.library === "motion") plugins.add("motion");
      });
    }
    n.children?.forEach(traverse);
  };

  traverse(node);
  return plugins;
}

export const ComponentPickerModal: React.FC<ComponentPickerModalProps> = ({
  isOpen,
  onClose,
  onSelect,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "layout" | "component">(
    "all",
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  // Fetch components using React Query
  const { data: componentsResponse, isLoading: loading } = useListComponents(
    {
      q: searchQuery,
      type: typeFilter !== "all" ? typeFilter : undefined,
    },
    {
      enabled: isOpen,
    },
  );

  const components = useMemo(
    () => (componentsResponse?.success ? componentsResponse.data.items : []),
    [componentsResponse],
  );

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set<string>();
    components.forEach((c) => {
      if (c.category) cats.add(c.category);
    });
    return Array.from(cats).sort();
  }, [components]);

  // Filter components
  const filteredComponents = useMemo(() => {
    return components.filter((c) => {
      // Type filter
      if (typeFilter !== "all" && c.type !== typeFilter) return false;

      // Category filter
      if (
        selectedCategories.length > 0 &&
        (!c.category || !selectedCategories.includes(c.category))
      ) {
        return false;
      }

      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = c.name.toLowerCase().includes(query);
        const matchesCategory = c.category?.toLowerCase().includes(query);
        const matchesDescription = c.description?.toLowerCase().includes(query);
        if (!matchesName && !matchesCategory && !matchesDescription)
          return false;
      }

      return true;
    });
  }, [components, typeFilter, selectedCategories, searchQuery]);

  const handleToggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category],
    );
  };

  const handleSelect = (component: ComponentEntity) => {
    onSelect(component);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Component size={20} />
            Insert Layout / Component
          </DialogTitle>
        </DialogHeader>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 pb-2 border-b">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search components..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 h-9"
            />
          </div>

          {/* Type filter buttons */}
          <div className="flex gap-1">
            <Button
              variant={typeFilter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setTypeFilter("all")}
            >
              All
            </Button>
            <Button
              variant={typeFilter === "layout" ? "default" : "outline"}
              size="sm"
              onClick={() => setTypeFilter("layout")}
              className="flex items-center gap-1"
            >
              <LayoutGrid size={14} />
              Layouts
            </Button>
            <Button
              variant={typeFilter === "component" ? "default" : "outline"}
              size="sm"
              onClick={() => setTypeFilter("component")}
              className="flex items-center gap-1"
            >
              <Component size={14} />
              Components
            </Button>
          </div>

          {/* Category filter */}
          {categories.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1"
                >
                  <Filter size={14} />
                  Categories
                  {selectedCategories.length > 0 && (
                    <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                      {selectedCategories.length}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {categories.map((category) => (
                  <DropdownMenuCheckboxItem
                    key={category}
                    checked={selectedCategories.includes(category)}
                    onCheckedChange={() => handleToggleCategory(category)}
                  >
                    {category}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Active category badges */}
        {selectedCategories.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {selectedCategories.map((category) => (
              <Badge
                key={category}
                variant="secondary"
                className="cursor-pointer flex items-center gap-1"
                onClick={() => handleToggleCategory(category)}
              >
                {category}
                <X size={12} />
              </Badge>
            ))}
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs"
              onClick={() => setSelectedCategories([])}
            >
              Clear all
            </Button>
          </div>
        )}

        {/* Components grid */}
        <ScrollArea className="flex-1 -mx-6 px-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredComponents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Component size={48} className="text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">
                {components.length === 0
                  ? "No components created yet"
                  : "No components match your filters"}
              </p>
              {components.length === 0 && (
                <p className="text-sm text-muted-foreground/75 mt-1">
                  Create components in the Component Builder first
                </p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 py-2">
              {filteredComponents.map((component) => (
                <button
                  key={component.id}
                  onClick={() => handleSelect(component)}
                  className={cn(
                    "group relative flex flex-col items-start p-4 rounded-lg border border-border",
                    "bg-card hover:bg-accent/50 hover:border-primary/50 transition-colors text-left",
                  )}
                >
                  {/* Thumbnail or placeholder */}
                  <div className="w-full aspect-video mb-3 rounded-md bg-muted flex items-center justify-center overflow-hidden">
                    {component.thumbnail ? (
                      <img
                        src={component.thumbnail}
                        alt={component.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-muted-foreground/50">
                        {component.type === "layout" ? (
                          <LayoutGrid size={32} />
                        ) : (
                          <Component size={32} />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="w-full">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge
                        variant={
                          component.type === "layout" ? "default" : "secondary"
                        }
                        className="text-[10px] h-5"
                      >
                        {component.type}
                      </Badge>
                      {component?.category && (
                        <span className="text-[10px] text-muted-foreground truncate">
                          {component?.category}
                        </span>
                      )}
                    </div>
                    <h4 className="font-medium text-sm truncate">
                      {component.name}
                    </h4>
                    {component.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                        {component.description}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default ComponentPickerModal;
