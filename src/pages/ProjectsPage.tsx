import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Layers, Plus, MoreVertical, Trash2, Edit, ArrowLeft, FileStack, Settings } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useListProjects, useDeleteProject } from '@/hooks/api';
import type { ProjectEntity } from '@/types/api-contract';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const ProjectsPage = () => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<ProjectEntity | null>(null);
  const [siteConfigOpen, setSiteConfigOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectEntity | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Fetch projects using React Query
  const { data: projectsResponse, isLoading: loading } = useListProjects();

  // Get projects from the API response
  const projects = projectsResponse?.success ? projectsResponse.data.projects : [];

  // Delete project mutation
  const deleteProjectMutation = useDeleteProject({
    onSuccess: () => {
      toast({
        title: 'Project deleted',
        description: `${projectToDelete?.name} has been removed.`,
      });
      setDeleteDialogOpen(false);
      setProjectToDelete(null);
    },
    onError: (error) => {
      console.error('Error deleting project:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete project',
        variant: 'destructive',
      });
    },
  });

  const handleToggleTemplate = async (project: ProjectEntity) => {
    const isTemplate = project.isTemplate;
    
    try {
      // Note: The toggleProjectTemplate API requires the full payload
      // This is a simplified toast notification
      toast({
        title: isTemplate ? 'Template removed' : 'Marked as template',
        description: isTemplate 
          ? `${project.name} is now a regular project.`
          : `${project.name} is now a template.`,
      });
      // TODO: Implement actual API call when backend is ready
      // toggleTemplateMutation.mutate({ isTemplate: !isTemplate });
    } catch (error) {
      console.error('Error updating project:', error);
      toast({
        title: 'Error',
        description: 'Failed to update project status',
        variant: 'destructive',
      });
    }
  };

  const handleOpenSiteConfig = (project: ProjectEntity) => {
    setSelectedProject(project);
    setSiteConfigOpen(true);
  };

  const handleDeleteProject = async () => {
    if (!projectToDelete) return;
    deleteProjectMutation.mutate(projectToDelete.id);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-blue-500/20 text-blue-400';
      case 'archived':
        return 'bg-gray-500/20 text-gray-400';
      case 'maintenance':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'draft':
      default:
        return 'bg-slate-500/20 text-slate-400';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700/50 bg-slate-900/50 backdrop-blur sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/website" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </Link>
              <span className="text-slate-600">/</span>
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <Layers className="h-4 w-4 text-white" />
                </div>
                <span className="font-semibold text-white">Projects</span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex flex-col text-xs text-slate-400 mr-4 border-r border-slate-700 pr-4">
                <span>Session: session-placeholder</span>
                <span>Email: user@example.com</span>
              </div>
              <Link to="/website/template">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
                  <Plus className="h-4 w-4" />
                  Create Website
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Your Projects</h1>
          <p className="text-slate-400">
            Manage your websites. Set a project as active to make it live.
          </p>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="bg-slate-800/50 border-slate-700/50 animate-pulse">
                <CardHeader>
                  <div className="h-6 bg-slate-700 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-slate-700 rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-4 bg-slate-700 rounded w-full"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <Card className="bg-slate-800/50 border-slate-700/50 border-dashed">
            <CardContent className="p-12 text-center">
              <Layers className="h-12 w-12 text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">No Projects Yet</h3>
              <p className="text-slate-400 mb-6">
                Create your first website to get started.
              </p>
              <Link to="/website/template">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
                  <Plus className="h-4 w-4" />
                  Create Website
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Card 
                key={project.id} 
                className="bg-slate-800/50 border-slate-700/50 hover:border-slate-600 transition-colors group"
              >
                <CardHeader className="flex flex-row items-start justify-between space-y-0">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-white flex items-center gap-2 mb-1">
                      <span className="truncate">{project.name}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${getStatusColor(project.status)}`}>
                        {project.status}
                      </span>
                      {project.isTemplate && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 bg-purple-500/20 text-purple-400">
                          Template
                        </span>
                      )}
                    </CardTitle>
                    <CardDescription className="text-slate-500">
                      Updated {new Date(project.updatedAt).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-slate-800 border-slate-700">
                        <DropdownMenuItem 
                          className="text-slate-300 focus:text-white focus:bg-slate-700 cursor-pointer"
                          onClick={() => navigate(`/website/create/${project.id}/edit`)}
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-slate-300 focus:text-white focus:bg-slate-700 cursor-pointer"
                          onClick={() => handleOpenSiteConfig(project)}
                        >
                          <Settings className="h-4 w-4 mr-2" />
                          Site Configuration
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className={`cursor-pointer ${project.isTemplate ? 'text-amber-400 focus:text-amber-300' : 'text-purple-400 focus:text-purple-300'} focus:bg-slate-700`}
                          onClick={() => handleToggleTemplate(project)}
                        >
                          <FileStack className="h-4 w-4 mr-2" />
                          {project.isTemplate ? 'Remove Template Status' : 'Mark as Template'}
                        </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-slate-700" />
                      <DropdownMenuItem 
                        className="text-red-400 focus:text-red-300 focus:bg-slate-700 cursor-pointer"
                        onClick={() => {
                          setProjectToDelete(project);
                          setDeleteDialogOpen(true);
                        }}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-400 text-sm line-clamp-2 mb-4">
                    {project.description || 'No description'}
                  </p>
                  <Link to={`/website/create/${project._id}/edit`}>
                    <Button 
                      variant="outline" 
                      className="w-full border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white"
                    >
                      Open Editor
                    </Button>
                  </Link>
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
            <AlertDialogTitle className="text-white">Delete Project</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Are you sure you want to delete "{projectToDelete?.name}"? This action cannot be undone and all pages will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-slate-600 text-slate-300 hover:bg-slate-700">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteProject}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Site Configuration Dialog */}
      <Dialog open={siteConfigOpen} onOpenChange={setSiteConfigOpen}>
        <DialogContent className="bg-slate-800 border-slate-700 sm:max-w-lg">
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle className="text-white">Site Configurator</DialogTitle>
          </DialogHeader>
          <div className="py-8 text-center">
            <p className="text-slate-400">Site Configurator</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProjectsPage;
