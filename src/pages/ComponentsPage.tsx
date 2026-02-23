import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Layers,
  Plus,
  Search,
  ArrowLeft,
  LayoutTemplate,
  Box,
  Trash2,
  Pencil,
  Loader2,
  Filter,
  X,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ComponentClassification } from "@/types/builder";
import { useListComponents, useDeleteComponent } from "@/hooks/api";
import type { ComponentEntity } from "@/types/api-contract";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

type FilterType = "all" | "layout" | "component";

const ComponentsPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(
    new Set(),
  );
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [componentToDelete, setComponentToDelete] =
    useState<ComponentEntity | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Fetch components using React Query
  const { data: componentsResponse, isLoading: loading } = useListComponents(
    { q: searchQuery, type: filterType !== "all" ? filterType : undefined },
    {
      onError: (error) => {
        console.error("Error fetching components:", error);
        toast({
          title: "Error",
          description: "Failed to load components.",
          variant: "destructive",
        });
      },
    },
  );

  const components = componentsResponse?.success
    ? componentsResponse.data.items
    : [];

  // Delete component mutation
  const deleteComponentMutation = useDeleteComponent({
    onSuccess: () => {
      toast({
        title: "Deleted",
        description: "Component deleted successfully.",
      });
      setDeleteDialogOpen(false);
      setComponentToDelete(null);
    },
    onError: (error) => {
      console.error("Error deleting component:", error);
      toast({
        title: "Error",
        description: "Failed to delete component.",
        variant: "destructive",
      });
    },
  });

  // Extract unique categories from components
  const categories = useMemo(() => {
    const cats = new Set<string>();
    components.forEach((c) => {
      if (c.category) cats.add(c.category);
    });
    return Array.from(cats).sort();
  }, [components]);

  const handleDelete = async () => {
    if (!componentToDelete) return;
    deleteComponentMutation.mutate(componentToDelete.id);
  };

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  const clearCategoryFilters = () => {
    setSelectedCategories(new Set());
  };

  const filteredComponents = components.filter((component) => {
    const matchesSearch =
      component.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      component.category?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || component.type === filterType;
    const matchesCategory =
      selectedCategories.size === 0 ||
      (component.category && selectedCategories.has(component.category));
    return matchesSearch && matchesType && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700/50 bg-slate-900/50 backdrop-blur sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/website" className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <Layers className="h-4 w-4 text-white" />
                </div>
                <span className="text-lg font-bold text-white">WebBuilder</span>
              </Link>
              <span className="text-slate-600">/</span>
              <span className="text-slate-400">Components</span>
            </div>

            <Link to="/components/create">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
                <Plus className="h-4 w-4" />
                New Component
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-10">
        {/* Back link */}
        <Link
          to="/website"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        {/* Filters */}
        <div className="flex flex-col gap-4 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Type filters */}
            <div className="flex gap-2">
              <Button
                variant={filterType === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType("all")}
                className={
                  filterType === "all"
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "border-slate-600 text-slate-300"
                }
              >
                All
              </Button>
              <Button
                variant={filterType === "layout" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType("layout")}
                className={
                  filterType === "layout"
                    ? "bg-purple-600 hover:bg-purple-700"
                    : "border-slate-600 text-slate-300"
                }
              >
                <LayoutTemplate className="h-4 w-4 mr-1" />
                Layouts
              </Button>
              <Button
                variant={filterType === "component" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType("component")}
                className={
                  filterType === "component"
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "border-slate-600 text-slate-300"
                }
              >
                <Box className="h-4 w-4 mr-1" />
                Components
              </Button>
            </div>

            {/* Category filter dropdown */}
            {categories.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className={`border-slate-600 text-slate-300 gap-2 ${
                      selectedCategories.size > 0
                        ? "border-blue-500 text-blue-400"
                        : ""
                    }`}
                  >
                    <Filter className="h-4 w-4" />
                    Categories
                    {selectedCategories.size > 0 && (
                      <Badge
                        variant="secondary"
                        className="ml-1 h-5 px-1.5 bg-blue-500/20 text-blue-400"
                      >
                        {selectedCategories.size}
                      </Badge>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 bg-slate-800 border-slate-700">
                  <DropdownMenuLabel className="text-slate-400">
                    Filter by Category
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-slate-700" />
                  {categories.map((category) => (
                    <DropdownMenuCheckboxItem
                      key={category}
                      checked={selectedCategories.has(category)}
                      onCheckedChange={() => toggleCategory(category)}
                      className="text-slate-300 focus:bg-slate-700 focus:text-white"
                    >
                      {category}
                    </DropdownMenuCheckboxItem>
                  ))}
                  {selectedCategories.size > 0 && (
                    <>
                      <DropdownMenuSeparator className="bg-slate-700" />
                      <button
                        onClick={clearCategoryFilters}
                        className="w-full text-left px-2 py-1.5 text-sm text-red-400 hover:bg-slate-700 rounded"
                      >
                        Clear filters
                      </button>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <Input
                placeholder="Search components..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          {/* Active category filters display */}
          {selectedCategories.size > 0 && (
            <div className="flex flex-wrap gap-2">
              {Array.from(selectedCategories).map((category) => (
                <Badge
                  key={category}
                  variant="secondary"
                  className="bg-blue-500/20 text-blue-400 gap-1 cursor-pointer hover:bg-blue-500/30"
                  onClick={() => toggleCategory(category)}
                >
                  {category}
                  <X className="h-3 w-3" />
                </Badge>
              ))}
              <button
                onClick={clearCategoryFilters}
                className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Components Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
          </div>
        ) : filteredComponents.length === 0 ? (
          <Card className="bg-slate-800/50 border-slate-700/50 border-dashed">
            <CardContent className="p-12 text-center">
              <Box className="h-12 w-12 text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">
                {components.length === 0
                  ? "No Components Yet"
                  : "No Matching Components"}
              </h3>
              <p className="text-slate-400 mb-6">
                {components.length === 0
                  ? "Create reusable layouts and components to use across your projects."
                  : "Try adjusting your search or filters to find what you're looking for."}
              </p>
              {components.length === 0 && (
                <Link to="/components/create">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
                    <Plus className="h-4 w-4" />
                    Create Component
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredComponents.map((component) => (
              <Card
                key={component.id}
                className="bg-slate-800/50 border-slate-700/50 hover:border-blue-500/50 transition-colors group"
              >
                <CardContent className="p-6">
                  {/* Preview area */}
                  <div className="aspect-video bg-slate-900/50 rounded-lg mb-4 flex items-center justify-center border border-slate-700/50 overflow-hidden">
                    {component.thumbnail_url ? (
                      <img
                        src={component.thumbnail_url}
                        alt={component.name}
                        className="w-full h-full object-cover"
                      />
                    ) : component.type === "layout" ? (
                      <LayoutTemplate className="h-12 w-12 text-slate-600" />
                    ) : (
                      <Box className="h-12 w-12 text-slate-600" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-white">
                        {component.name}
                      </h3>
                      {component.category && (
                        <p className="text-sm text-slate-500">
                          {component.category}
                        </p>
                      )}
                    </div>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        component.type === "layout"
                          ? "bg-purple-500/20 text-purple-400"
                          : "bg-blue-500/20 text-blue-400"
                      }`}
                    >
                      {component.type === "layout" ? "Layout" : "Component"}
                    </span>
                  </div>

                  <p className="text-sm text-slate-500 mb-4">
                    Updated{" "}
                    {new Date(component.updated_at).toLocaleDateString()}
                  </p>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Link
                      to={`/components/${component.id}/edit`}
                      className="flex-1"
                    >
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full border-slate-600 text-slate-300 hover:bg-slate-700"
                      >
                        <Pencil className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-slate-600 text-red-400 hover:bg-red-500/10 hover:border-red-500/50"
                      onClick={() => {
                        setComponentToDelete(component);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-slate-800 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">
              Delete Component
            </AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Are you sure you want to delete "{componentToDelete?.name}"? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-slate-600 text-slate-300 hover:bg-slate-700">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ComponentsPage;
