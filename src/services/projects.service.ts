import apiClient from '@/lib/api-client';
import type {
  ListProjectsRequest,
  ListProjectsResponse,
  CreateProjectRequest,
  CreateProjectResponse,
  GetProjectByIdRequest,
  GetProjectByIdResponse,
  GetProjectPagesRequest,
  GetProjectPagesResponse,
  CreatePageRequest,
  CreatePageResponse,
  UpdatePageRequest,
  UpdatePageResponse,
  UpdateBreakpointsRequest,
  UpdateBreakpointsResponse,
  SavePageNodeRequest,
  SavePageNodeResponse,
  UpdatePluginsRequest,
  UpdatePluginsResponse,
  ToggleProjectTemplateRequest,
  ToggleProjectTemplateResponse,
} from '@/types/api-contract';

export const projectsService = {
  // List all projects
  async listProjects(params?: ListProjectsRequest['query']): Promise<ListProjectsResponse> {
    const response = await apiClient.get<ListProjectsResponse>('/projects', { params });
    return response.data;
  },

  // Create a new project
  async createProject(data: CreateProjectRequest['body']): Promise<CreateProjectResponse> {
    const response = await apiClient.post<CreateProjectResponse>('/projects', data);
    return response.data;
  },

  // Get project by ID
  async getProjectById(projectId: string): Promise<GetProjectByIdResponse> {
    const response = await apiClient.get<GetProjectByIdResponse>(`/projects/${projectId}`);
    return response.data;
  },

  // Get project pages
  async getProjectPages(
    projectId: string,
    params?: GetProjectPagesRequest['query']
  ): Promise<GetProjectPagesResponse> {
    const response = await apiClient.get<GetProjectPagesResponse>(
      `/projects/${projectId}/pages`,
      { params }
    );
    return response.data;
  },

  // Create a new page for a project
  async createPage(
    projectId: string,
    data: CreatePageRequest['body']
  ): Promise<CreatePageResponse> {
    const response = await apiClient.post<CreatePageResponse>(
      `/projects/${projectId}/pages`,
      data
    );
    return response.data;
  },

  // Update an existing page
  async updatePage(
    projectId: string,
    pageId: string,
    data: UpdatePageRequest['body']
  ): Promise<UpdatePageResponse> {
    const response = await apiClient.put<UpdatePageResponse>(
      `/projects/${projectId}/pages/${pageId}`,
      data
    );
    return response.data;
  },

  // Update project breakpoints
  async updateBreakpoints(
    projectId: string,
    data: UpdateBreakpointsRequest['body']
  ): Promise<UpdateBreakpointsResponse> {
    const response = await apiClient.put<UpdateBreakpointsResponse>(
      `/projects/${projectId}/breakpoints`,
      data
    );
    return response.data;
  },

  // Save page node structure
  async savePageNode(
    projectId: string,
    pageId: string,
    data: SavePageNodeRequest['body']
  ): Promise<SavePageNodeResponse> {
    const response = await apiClient.put<SavePageNodeResponse>(
      `/projects/${projectId}/pages/${pageId}/node`,
      data
    );
    return response.data;
  },

  // Update project plugins
  async updatePlugins(
    projectId: string,
    data: UpdatePluginsRequest['body']
  ): Promise<UpdatePluginsResponse> {
    const response = await apiClient.put<UpdatePluginsResponse>(
      `/projects/${projectId}/plugins`,
      data
    );
    return response.data;
  },

  // Toggle project template status
  async toggleProjectTemplate(
    projectId: string,
    data: ToggleProjectTemplateRequest['body']
  ): Promise<ToggleProjectTemplateResponse> {
    const response = await apiClient.post<ToggleProjectTemplateResponse>(
      `/projects/${projectId}/template`,
      data
    );
    return response.data;
  },

  // Delete a project (not in API contract, but used in code)
  async deleteProject(projectId: string): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete<{ success: boolean; message: string }>(
      `/projects/${projectId}`
    );
    return response.data;
  },
};
