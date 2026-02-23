import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { EditorProvider, useEditor } from "@/context/EditorContext";
import {
  AnimationProvider,
  useAnimationContext,
} from "@/context/AnimationContext";
import TopToolbar from "@/components/builder/TopToolbar";
import LeftSidebar from "@/components/builder/LeftSidebar";
import RightSidebar from "@/components/builder/RightSidebar";
import EditorCanvas from "@/components/builder/EditorCanvas";
import TemplatesGallery from "@/components/builder/TemplatesGallery";
import { Template, PageStructure, Node } from "@/types/builder";
import { DesignSystemVariables } from "@/components/builder/DesignSystemPanel";
import { useToast } from "@/hooks/use-toast";
import { useAIContent } from "@/hooks/useAIContent";
import { useAnimationLibraries } from "@/hooks/useAnimationLibraries";
import { useAnimationInitializer } from "@/hooks/useAnimationInitializer";
import { useBuilderKeyboard } from "@/hooks/useBuilderKeyboard";
import { useGetProject, useGetProjectPages, useUpdateDesignSystem } from "@/hooks/api";

interface EditorWithProjectProps {
  projectId: string;
}

const EditorWithProject = ({ projectId }: EditorWithProjectProps) => {
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [designSystemVariables, setDesignSystemVariables] =
    useState<DesignSystemVariables>({
      colors: {},
      typography: {},
      spacing: {},
    });
  const {
    dispatch,
    state,
    deleteNode,
    addNode,
    findNodeParent,
    getSelectedNode,
    undo,
    redo,
  } = useEditor();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { enabledPlugins, pluginSettings } = useAnimationContext();

  // Load project info
  const {
    data: projectResponse,
    isLoading: isLoadingProject,
    error: projectError,
  } = useGetProject(projectId);

  // Load project pages
  const {
    data: pagesResponse,
    isLoading: isLoadingPages,
    error: pagesError,
  } = useGetProjectPages(projectId, { includePageData: true });

  // Update design system mutation
  const updateDesignSystemMutation = useUpdateDesignSystem(projectId, {
    onSuccess: () => {
      toast({
        title: "Design system saved",
        description: "Design system has been updated successfully.",
      });
    },
    onError: (error) => {
      console.error("Error saving design system:", error);
      toast({
        title: "Save failed",
        description: "Failed to save design system. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Keyboard shortcuts for delete, copy, paste, undo, redo
  useBuilderKeyboard({
    selectedNodeId: state.selectedNodeId,
    rootNode: state.currentPage?.rootNode ?? null,
    isPreviewMode: state.isPreviewMode,
    deleteNode,
    addNode,
    findNodeParent,
    getSelectedNode,
    undo,
    redo,
  });

  // Load animation libraries based on enabled plugins
  const { isGSAPLoaded, isAOSLoaded, isMotionLoaded } = useAnimationLibraries({
    enabledPlugins,
    pluginSettings,
    onLibraryLoaded: (library) => {
      console.log(`${library.toUpperCase()} library loaded`);
    },
  });

  // Initialize and run animations when libraries are loaded
  const { reinitialize } = useAnimationInitializer({
    rootNode: state.currentPage?.rootNode || null,
    enabledPlugins,
    pluginSettings,
    isGSAPLoaded,
    isAOSLoaded,
    isMotionLoaded,
  });

  // Reinitialize animations when page content changes or preview mode is toggled
  useEffect(() => {
    if (state.currentPage?.rootNode && state.isPreviewMode) {
      // Delay to ensure DOM has fully updated with data-aos attributes before reinitializing
      const timeoutId = setTimeout(() => {
        reinitialize();
      }, 100);
      return () => clearTimeout(timeoutId);
    } else if (!state.isPreviewMode) {
      // When exiting preview mode, perform complete AOS state cleanup
      const editorCanvas = document.querySelector(".editor-canvas");
      editorCanvas?.classList.remove("aos-ready");

      const aosElements = document.querySelectorAll(
        "[data-aos], .aos-init, .aos-animate",
      );
      aosElements.forEach((el) => {
        el.classList.remove("aos-init", "aos-animate");
        const htmlEl = el as HTMLElement;
        // Complete reset of all animation-related inline styles
        htmlEl.style.removeProperty("opacity");
        htmlEl.style.removeProperty("transform");
        htmlEl.style.removeProperty("transition");
        htmlEl.style.removeProperty("visibility");
        htmlEl.style.removeProperty("backface-visibility");
        htmlEl.style.removeProperty("transform-origin");
        // Also clear any forced styles
        htmlEl.style.opacity = "";
        htmlEl.style.transform = "";
        htmlEl.style.transition = "";
      });
    }
  }, [state.currentPage?.rootNode, state.isPreviewMode, reinitialize]);

  const currentPageId = state.currentPage?.id || null;
  const aiContent = useAIContent(currentPageId);

  // Load project info and set breakpoints when project is fetched
  useEffect(() => {
    if (projectResponse?.success && projectResponse.data.project) {
      const project = projectResponse.data.project;
      
      // Set breakpoints from project settings if available
      if (project.settings?.breakpoints) {
        dispatch({
          type: "SET_BREAKPOINT_CONFIG",
          payload: project.settings.breakpoints,
        });
      }

      // Map project status to website status (exclude 'maintenance')
      const websiteStatus = project.status === 'maintenance' ? 'draft' : project.status;

      // Update website info with project details
      dispatch({
        type: "SET_WEBSITE",
        payload: {
          id: projectId,
          name: project.name,
          description: project.description || "",
          status: websiteStatus,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
        },
      });
    }
  }, [projectResponse, projectId, dispatch]);

  // Load all pages when pages are fetched
  useEffect(() => {
    if (pagesResponse?.success && pagesResponse.data.pages.length > 0) {
      const pages = pagesResponse.data.pages;

      // Create a default page structure for the editor
      const defaultRootNode = {
        id: "root",
        nodeType: "container" as const,
        layout: {
          display: "flex" as const,
          flexDirection: "column" as const,
          minHeight: "100vh",
        },
        style: { backgroundColor: "#ffffff" },
        children: [],
      };

      // Store all pages in the sidebar list
      const savedPages = pages.map((page) => ({
        id: page.id || page._id,
        name: page.title,
        slug: page.slug,
      }));

      dispatch({ type: "SET_SAVED_PAGES", payload: savedPages });

      // Store all pages data in a map for quick lookup when switching pages
      const pagesDataMap = new Map<string, PageStructure>();
      pages.forEach((page) => {
        const pageStructure: PageStructure = {
          id: page.id || page._id,
          websiteId: projectId,
          name: page.title,
          slug: page.slug,
          rootNode: (page.rootNode as unknown as Node) ?? defaultRootNode,
          seo: { title: page.title, description: "", keywords: [] },
          createdAt: page.createdAt,
          updatedAt: page.updatedAt,
        };
        pagesDataMap.set(pageStructure.id, pageStructure);
      });

      dispatch({ type: "SET_ALL_PAGES_DATA", payload: pagesDataMap });

      // Set the first page as the current page
      const firstPage = pages[0];
      const currentPage: PageStructure = {
        id: firstPage.id || firstPage._id,
        websiteId: projectId,
        name: firstPage.title,
        slug: firstPage.slug,
        rootNode: (firstPage.rootNode as unknown as Node) ?? defaultRootNode,
        seo: { title: firstPage.title, description: "", keywords: [] },
        createdAt: firstPage.createdAt,
        updatedAt: firstPage.updatedAt,
      };

      dispatch({ type: "SET_PAGE", payload: currentPage });
    }
  }, [pagesResponse, projectId, dispatch]);

  // Handle errors
  useEffect(() => {
    if (projectError) {
      console.error("Error loading project:", projectError);
      toast({
        title: "Error",
        description: "Failed to load project details",
        variant: "destructive",
      });
    }
    if (pagesError) {
      console.error("Error loading project pages:", pagesError);
      toast({
        title: "Error",
        description: "Failed to load project pages",
        variant: "destructive",
      });
    }
  }, [projectError, pagesError, toast]);

  const handleSelectTemplate = (template: Template) => {
    const newPage: PageStructure = {
      id: `page-${Date.now()}`,
      websiteId: projectId,
      name: template.pageStructure.name,
      slug: template.pageStructure.slug,
      rootNode: template.pageStructure.rootNode,
      seo: template.pageStructure.seo,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    dispatch({ type: "SET_PAGE", payload: newPage });
    setIsTemplatesOpen(false);
  };

  const handleApplyDesignSystem = async (variables: DesignSystemVariables) => {
    setDesignSystemVariables(variables);

    updateDesignSystemMutation.mutate({
      variables: variables as unknown, // Cast to any to handle type mismatch between DesignSystemVariables and API contract
    });
  };

  if (isLoadingProject || isLoadingPages) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-900">
        <div className="text-slate-400">Loading editor...</div>
      </div>
    );
  }

  return (
    <div className="editor-layout">
      <TopToolbar projectId={projectId} designSystem={designSystemVariables} />
      <div className="editor-main">
        <LeftSidebar
          projectId={projectId}
          onOpenTemplates={() => setIsTemplatesOpen(true)}
          onApplyDesignSystem={handleApplyDesignSystem}
          designSystemVariables={designSystemVariables}
          aiEnabledNodes={aiContent.state.aiEnabledNodes}
          onOpenAIContentModal={aiContent.actions.handleOpenAIContentModal}
          onToggleAI={aiContent.actions.handleToggleAI}
        />
        <EditorCanvas
          designSystemVariables={designSystemVariables}
          aiContent={aiContent}
        />
        <RightSidebar />
      </div>
      <TemplatesGallery
        isOpen={isTemplatesOpen}
        onClose={() => setIsTemplatesOpen(false)}
        onSelectTemplate={handleSelectTemplate}
      />
    </div>
  );
};

const BuilderEditor = () => {
  const { projectId } = useParams<{ projectId: string }>();

  if (!projectId) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-900">
        <div className="text-red-400">Invalid project ID</div>
      </div>
    );
  }

  return (
    <AnimationProvider projectId={projectId}>
      <EditorProvider>
        <EditorWithProject projectId={projectId} />
      </EditorProvider>
    </AnimationProvider>
  );
};

export default BuilderEditor;
