import { useMutation, useQuery, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import { projectsService } from '@/services/projects.service';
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
import { AxiosError } from 'axios';

// Query keys
export const projectKeys = {
  all: ['projects'] as const,
  lists: () => [...projectKeys.all, 'list'] as const,
  list: (params?: ListProjectsRequest['query']) => [...projectKeys.lists(), params] as const,
  details: () => [...projectKeys.all, 'detail'] as const,
  detail: (id: string) => [...projectKeys.details(), id] as const,
  pages: (projectId: string) => [...projectKeys.detail(projectId), 'pages'] as const,
};

// List projects
export function useListProjects(
  params?: ListProjectsRequest['query'],
  options?: Omit<UseQueryOptions<ListProjectsResponse, AxiosError>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: projectKeys.list(params),
    queryFn: () => projectsService.listProjects(params),
    ...options,
  });
}

// Get project by ID
export function useGetProject(
  projectId: string,
  options?: Omit<UseQueryOptions<GetProjectByIdResponse, AxiosError>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: projectKeys.detail(projectId),
    queryFn: () => projectsService.getProjectById(projectId),
    enabled: !!projectId,
    ...options,
  });
}

// Get project pages
export function useGetProjectPages(
  projectId: string,
  params?: GetProjectPagesRequest['query'],
  options?: Omit<UseQueryOptions<GetProjectPagesResponse, AxiosError>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: projectKeys.pages(projectId),
    queryFn: () => projectsService.getProjectPages(projectId, params),
    enabled: !!projectId,
    ...options,
  });
}

// Create project
export function useCreateProject(
  options?: UseMutationOptions<CreateProjectResponse, AxiosError, CreateProjectRequest['body']>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => projectsService.createProject(data),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

// Create page
export function useCreatePage(
  projectId: string,
  options?: UseMutationOptions<CreatePageResponse, AxiosError, CreatePageRequest['body']>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => projectsService.createPage(projectId, data),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.pages(projectId) });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

// Update page
export function useUpdatePage(
  projectId: string,
  pageId: string,
  options?: UseMutationOptions<UpdatePageResponse, AxiosError, UpdatePageRequest['body']>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => projectsService.updatePage(projectId, pageId, data),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.pages(projectId) });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

// Update breakpoints
export function useUpdateBreakpoints(
  projectId: string,
  options?: UseMutationOptions<UpdateBreakpointsResponse, AxiosError, UpdateBreakpointsRequest['body']>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => projectsService.updateBreakpoints(projectId, data),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

// Save page node
export function useSavePageNode(
  projectId: string,
  pageId: string,
  options?: UseMutationOptions<SavePageNodeResponse, AxiosError, SavePageNodeRequest['body']>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => projectsService.savePageNode(projectId, pageId, data),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.pages(projectId) });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

// Update plugins
export function useUpdatePlugins(
  projectId: string,
  options?: UseMutationOptions<UpdatePluginsResponse, AxiosError, UpdatePluginsRequest['body']>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => projectsService.updatePlugins(projectId, data),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

// Toggle project template
export function useToggleProjectTemplate(
  projectId: string,
  options?: UseMutationOptions<ToggleProjectTemplateResponse, AxiosError, ToggleProjectTemplateRequest['body']>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => projectsService.toggleProjectTemplate(projectId, data),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

// Delete project
export function useDeleteProject(
  options?: UseMutationOptions<{ success: boolean; message: string }, AxiosError, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectId) => projectsService.deleteProject(projectId),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}
