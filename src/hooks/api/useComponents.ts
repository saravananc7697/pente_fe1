import { useMutation, useQuery, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import { componentsService, categoriesService } from '@/services/components.service';
import type {
  ListComponentsRequest,
  ListComponentsResponse,
  CreateComponentRequest,
  CreateComponentResponse,
  UpdateComponentNodeRequest,
  UpdateComponentNodeResponse,
  UpdateComponentRequest,
  UpdateComponentResponse,
  GetComponentByIdResponse,
  CreateCategoryRequest,
  CreateCategoryResponse,
  ListCategoriesRequest,
  ListCategoriesResponse,
  GetCategoryByIdResponse,
  UpdateCategoryRequest,
  UpdateCategoryResponse,
  RemoveCategoryResponse,
} from '@/types/api-contract';
import { AxiosError } from 'axios';

// Query keys for components
export const componentKeys = {
  all: ['components'] as const,
  lists: () => [...componentKeys.all, 'list'] as const,
  list: (params?: ListComponentsRequest['query']) => [...componentKeys.lists(), params] as const,
  details: () => [...componentKeys.all, 'detail'] as const,
  detail: (id: string) => [...componentKeys.details(), id] as const,
};

// Query keys for categories
export const categoryKeys = {
  all: ['categories'] as const,
  lists: () => [...categoryKeys.all, 'list'] as const,
  list: (params?: ListCategoriesRequest['query']) => [...categoryKeys.lists(), params] as const,
  details: () => [...categoryKeys.all, 'detail'] as const,
  detail: (id: string) => [...categoryKeys.details(), id] as const,
};

// ==================== COMPONENT HOOKS ====================

// List components
export function useListComponents(
  params?: ListComponentsRequest['query'],
  options?: Omit<UseQueryOptions<ListComponentsResponse, AxiosError>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: componentKeys.list(params),
    queryFn: () => componentsService.listComponents(params),
    ...options,
  });
}

// Get component by ID
export function useGetComponentById(
  componentId: string,
  options?: Omit<UseQueryOptions<GetComponentByIdResponse, AxiosError>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: componentKeys.detail(componentId),
    queryFn: () => componentsService.getComponentById(componentId),
    enabled: !!componentId,
    ...options,
  });
}

// Create component
export function useCreateComponent(
  options?: UseMutationOptions<CreateComponentResponse, AxiosError, CreateComponentRequest['body']>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => componentsService.createComponent(data),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: componentKeys.lists() });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

// Update component node
export function useUpdateComponentNode(
  componentId: string,
  options?: UseMutationOptions<UpdateComponentNodeResponse, AxiosError, UpdateComponentNodeRequest['body']>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => componentsService.updateComponentNode(componentId, data),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: componentKeys.detail(componentId) });
      queryClient.invalidateQueries({ queryKey: componentKeys.lists() });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

// Update component metadata
export function useUpdateComponent(
  componentId: string,
  options?: UseMutationOptions<UpdateComponentResponse, AxiosError, UpdateComponentRequest['body']>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => componentsService.updateComponent(componentId, data),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: componentKeys.detail(componentId) });
      queryClient.invalidateQueries({ queryKey: componentKeys.lists() });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

// Delete component
export function useDeleteComponent(
  options?: UseMutationOptions<{ success: boolean; message: string }, AxiosError, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (componentId) => componentsService.deleteComponent(componentId),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: componentKeys.lists() });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

// ==================== CATEGORY HOOKS ====================

// List categories
export function useListCategories(
  params?: ListCategoriesRequest['query'],
  options?: Omit<UseQueryOptions<ListCategoriesResponse, AxiosError>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: categoryKeys.list(params),
    queryFn: () => categoriesService.listCategories(params),
    ...options,
  });
}

// Get category by ID
export function useGetCategoryById(
  categoryId: string,
  options?: Omit<UseQueryOptions<GetCategoryByIdResponse, AxiosError>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: categoryKeys.detail(categoryId),
    queryFn: () => categoriesService.getCategoryById(categoryId),
    enabled: !!categoryId,
    ...options,
  });
}

// Create category
export function useCreateCategory(
  options?: UseMutationOptions<CreateCategoryResponse, AxiosError, CreateCategoryRequest['body']>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => categoriesService.createCategory(data),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

// Update category
export function useUpdateCategory(
  categoryId: string,
  options?: UseMutationOptions<UpdateCategoryResponse, AxiosError, UpdateCategoryRequest['body']>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => categoriesService.updateCategory(categoryId, data),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.detail(categoryId) });
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

// Remove category
export function useRemoveCategory(
  options?: UseMutationOptions<RemoveCategoryResponse, AxiosError, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (categoryId) => categoriesService.removeCategory(categoryId),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: categoryKeys.lists() });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}
