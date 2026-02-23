import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Welcome from "./pages/Welcome";
import WebsiteDashboard from "./pages/WebsiteDashboard";
import TemplatesPage from "./pages/TemplatesPage";
import ProjectsPage from "./pages/ProjectsPage";
import BuilderEditor from "./pages/BuilderEditor";
import ComponentsPage from "./pages/ComponentsPage";
import ComponentCreatePage from "./pages/ComponentCreatePage";
import ComponentBuilder from "./pages/ComponentBuilder";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/website" element={<WebsiteDashboard />} />
          <Route path="/website/template" element={<TemplatesPage />} />
          <Route path="/website/projects" element={<ProjectsPage />} />
          <Route path="/website/create/:projectId/edit" element={<BuilderEditor />} />
          <Route path="/components" element={<ComponentsPage />} />
          <Route path="/components/create" element={<ComponentCreatePage />} />
          <Route path="/components/builder" element={<ComponentBuilder />} />
          <Route path="/components/:componentId/edit" element={<ComponentBuilder />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
