import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Layers, ArrowLeft, FileText, Layout, Briefcase, BookOpen, ShoppingBag, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { allTemplates } from '@/types/templates';
import { Template } from '@/types/builder';
import { CreateProjectDialog } from '@/components/builder/CreateProjectDialog';
import { useCreateProject } from '@/hooks/api';
import { projectsService } from '@/services/projects.service';

const categoryIcons: Record<string, React.ReactNode> = {
  landing: <Layout className="h-8 w-8" />,
  portfolio: <Briefcase className="h-8 w-8" />,
  blog: <BookOpen className="h-8 w-8" />,
  ecommerce: <ShoppingBag className="h-8 w-8" />,
  blank: <FileText className="h-8 w-8" />,
};

const categoryColors: Record<string, string> = {
  landing: 'from-blue-500/20 to-blue-600/20 text-blue-400',
  portfolio: 'from-purple-500/20 to-purple-600/20 text-purple-400',
  blog: 'from-amber-500/20 to-amber-600/20 text-amber-400',
  ecommerce: 'from-green-500/20 to-green-600/20 text-green-400',
  blank: 'from-slate-500/20 to-slate-600/20 text-slate-400',
};

const TemplatesPage = () => {
  const [loading, setLoading] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [pendingTemplate, setPendingTemplate] = useState<Template | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleTemplateClick = (template: Template | null) => {
    setPendingTemplate(template);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    if (!loading) {
      setIsDialogOpen(false);
      setPendingTemplate(null);
    }
  };

  // Create project mutation
  const createProjectMutation = useCreateProject({
    onSuccess: async (response) => {
      if (response.success) {
        const projectId = response.data.project.id;
        
        // If template is selected, create the page
        if (pendingTemplate) {
          try {
            await projectsService.createPage(projectId, {
              name: pendingTemplate.pageStructure.name,
              slug: pendingTemplate.pageStructure.slug,
            });
            
            toast({
              title: 'Project created!',
              description: 'Opening the editor...',
            });
            navigate(`/website/create/${projectId}/edit`);
          } catch (error) {
            console.error('Error creating page:', error);
            toast({
              title: 'Warning',
              description: 'Project created but failed to add template page.',
              variant: 'destructive',
            });
            navigate(`/website/create/${projectId}/edit`);
          }
        } else {
          // No template, just navigate
          toast({
            title: 'Project created!',
            description: 'Opening the editor...',
          });
          navigate(`/website/create/${projectId}/edit`);
        }
        
        setLoading(false);
        setIsDialogOpen(false);
      }
    },
    onError: (error) => {
      console.error('Error creating project:', error);
      toast({
        title: 'Error',
        description: 'Failed to create project. Please try again.',
        variant: 'destructive',
      });
      setLoading(false);
      setSelectedTemplate(null);
      setIsDialogOpen(false);
    },
  });

  const handleConfirmCreate = async (projectName: string) => {
    setLoading(true);
    setSelectedTemplate(pendingTemplate);

    createProjectMutation.mutate({
      name: projectName,
      slug: projectName.toLowerCase().replace(/\s+/g, '-'),
      description: pendingTemplate?.description || 'A new website project',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700/50 bg-slate-900/50 backdrop-blur sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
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
              <span className="font-semibold text-white">Choose a Template</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">Start with a Template</h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto">
            Choose a pre-built template to get started quickly, or start from scratch with a blank canvas.
          </p>
        </div>

        {/* Blank Template Option */}
        <div className="mb-12">
          <Card 
            className={`bg-slate-800/50 border-slate-700/50 hover:border-blue-500/50 transition-all cursor-pointer ${
              loading && selectedTemplate === null && isDialogOpen ? 'ring-2 ring-blue-500' : ''
            }`}
            onClick={() => !loading && handleTemplateClick(null)}
          >
            <CardContent className="flex items-center gap-6 p-8">
              <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-slate-600/20 to-slate-700/20 flex items-center justify-center">
                <Sparkles className="h-10 w-10 text-slate-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-white mb-2">Start from Scratch</h3>
                <p className="text-slate-400">
                  Begin with a blank canvas and build your website from the ground up with complete creative freedom.
                </p>
              </div>
              <Button 
                className="bg-slate-700 hover:bg-slate-600 text-white"
                disabled={loading}
              >
                {loading && selectedTemplate === null ? 'Creating...' : 'Create Blank'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Template Grid */}
        <h2 className="text-2xl font-bold text-white mb-6">Pre-built Templates</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allTemplates.map((template) => (
            <Card
              key={template.id}
              className={`bg-slate-800/50 border-slate-700/50 hover:border-blue-500/50 transition-all cursor-pointer overflow-hidden group ${
                loading && selectedTemplate?.id === template.id ? 'ring-2 ring-blue-500' : ''
              }`}
              onClick={() => !loading && handleTemplateClick(template)}
            >
              <div className={`h-40 bg-gradient-to-br ${categoryColors[template.category] || categoryColors.blank} flex items-center justify-center`}>
                {categoryIcons[template.category] || categoryIcons.blank}
              </div>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-semibold text-white">{template.name}</h3>
                  <span className="px-2 py-1 rounded-full bg-slate-700 text-slate-300 text-xs capitalize">
                    {template.category}
                  </span>
                </div>
                <p className="text-slate-400 text-sm mb-4 line-clamp-2">{template.description}</p>
                <div className="flex flex-wrap gap-2">
                  {template.tags?.slice(0, 3).map((tag) => (
                    <span key={tag} className="px-2 py-1 rounded bg-slate-900/50 text-slate-500 text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      {/* Create Project Dialog */}
      <CreateProjectDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        onConfirm={handleConfirmCreate}
        template={pendingTemplate}
        isLoading={loading}
      />
    </div>
  );
};

export default TemplatesPage;
