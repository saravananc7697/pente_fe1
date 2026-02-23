import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Layers, Plus, FileText, Settings, FolderOpen, Globe, Box } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useListProjects } from '@/hooks/api';
import type { ProjectEntity } from '@/types/api-contract';

const WebsiteDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  // Fetch projects with published status
  const { data: projectsResponse, isLoading: loading } = useListProjects(
    { search: 'published' },
    {
      onError: (error) => {
        console.error('Error fetching data:', error);
        toast({
          title: 'Error',
          description: 'Failed to load projects',
          variant: 'destructive',
        });
      },
    }
  );

  // Get the first published/active project
  const projects = projectsResponse?.success ? projectsResponse.data.projects : [];
  const activeProject = projects.find((p) => p.status === 'published') || projects[0] || null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700/50 bg-slate-900/50 backdrop-blur sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/" className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <Layers className="h-4 w-4 text-white" />
                </div>
                <span className="text-lg font-bold text-white">WebBuilder</span>
              </Link>
              <span className="text-slate-600">/</span>
              <span className="text-slate-400">Dashboard</span>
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
        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
          <Link to="/website/projects">
            <Card className="bg-slate-800/50 border-slate-700/50 hover:border-blue-500/50 transition-colors cursor-pointer h-full">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="h-12 w-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <FolderOpen className="h-6 w-6 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Projects</h3>
                  <p className="text-sm text-slate-400">Manage all projects</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          
          <Link to="/website/template">
            <Card className="bg-slate-800/50 border-slate-700/50 hover:border-purple-500/50 transition-colors cursor-pointer h-full">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="h-12 w-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                  <Plus className="h-6 w-6 text-purple-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">New Website</h3>
                  <p className="text-sm text-slate-400">Start from template</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/components">
            <Card className="bg-slate-800/50 border-slate-700/50 hover:border-cyan-500/50 transition-colors cursor-pointer h-full">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="h-12 w-12 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                  <Box className="h-6 w-6 text-cyan-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Components</h3>
                  <p className="text-sm text-slate-400">Build reusable parts</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          
          <Card className="bg-slate-800/50 border-slate-700/50 h-full">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="h-12 w-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                <Globe className="h-6 w-6 text-green-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Live Site</h3>
                <p className="text-sm text-slate-400">
                  {activeProject ? 'Active' : 'Not published'}
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-slate-800/50 border-slate-700/50 h-full">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="h-12 w-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
                <Settings className="h-6 w-6 text-orange-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Settings</h3>
                <p className="text-sm text-slate-400">Site configuration</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Active Project Section */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Active Website</h2>
          </div>

          {loading ? (
            <Card className="bg-slate-800/50 border-slate-700/50">
              <CardContent className="p-12 text-center">
                <div className="animate-pulse text-slate-400">Loading...</div>
              </CardContent>
            </Card>
          ) : activeProject ? (
            <Card className="bg-slate-800/50 border-slate-700/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-white flex items-center gap-2">
                      {activeProject.name}
                      <span className="px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-medium">
                        Active
                      </span>
                    </CardTitle>
                    <CardDescription className="text-slate-400">
                      {pages.length} page{pages.length !== 1 ? 's' : ''} • Last updated {new Date(activeProject.updated_at).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  <Link to={`/website/create/${activeProject.id}/edit`}>
                    <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700">
                      Edit Website
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <h4 className="text-sm font-medium text-slate-400 mb-4">Pages</h4>
                <div className="grid gap-3">
                  {pages.map((page) => (
                    <div
                      key={page.id}
                      className="flex items-center justify-between p-4 rounded-lg bg-slate-900/50 border border-slate-700/50"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-slate-500" />
                        <div>
                          <p className="font-medium text-white">{page.name}</p>
                          <p className="text-sm text-slate-500">/{page.slug}</p>
                        </div>
                      </div>
                      <Link to={`/website/create/${activeProject.id}/edit`}>
                        <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
                          Edit
                        </Button>
                      </Link>
                    </div>
                  ))}
                  {pages.length === 0 && (
                    <p className="text-slate-500 text-center py-4">No pages yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-slate-800/50 border-slate-700/50 border-dashed">
              <CardContent className="p-12 text-center">
                <Globe className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">No Active Website</h3>
                <p className="text-slate-400 mb-6">
                  Create a new website or set an existing project as active to see it here.
                </p>
                <div className="flex gap-4 justify-center">
                  <Link to="/website/template">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
                      <Plus className="h-4 w-4" />
                      Create Website
                    </Button>
                  </Link>
                  <Link to="/website/projects">
                    <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700">
                      View Projects
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
};

export default WebsiteDashboard;
