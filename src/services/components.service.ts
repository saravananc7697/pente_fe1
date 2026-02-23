import apiClient from '@/lib/api-client';
import type {
  ListComponentsRequest,
  ListComponentsResponse,
  CreateComponentRequest,
  CreateComponentResponse,
  UpdateComponentNodeRequest,
  UpdateComponentNodeResponse,
  UpdateComponentRequest,
  UpdateComponentResponse,
  GetComponentByIdRequest,
  GetComponentByIdResponse,
  CreateCategoryRequest,
  CreateCategoryResponse,
  ListCategoriesRequest,
  ListCategoriesResponse,
  GetCategoryByIdRequest,
  GetCategoryByIdResponse,
  UpdateCategoryRequest,
  UpdateCategoryResponse,
  RemoveCategoryRequest,
  RemoveCategoryResponse,
} from '@/types/api-contract';

export const componentsService = {
  // List all components
  async listComponents(params?: ListComponentsRequest['query']): Promise<ListComponentsResponse> {
    const response = await apiClient.get<ListComponentsResponse>('/components/list', { params });
    return response.data;
  },

  // Create a new component
  async createComponent(data: CreateComponentRequest['body']): Promise<CreateComponentResponse> {
    const response = await apiClient.post<CreateComponentResponse>('/components/create', data);
    return response.data;
  },

  // Update component node structure
  async updateComponentNode(
    componentId: string,
    data: UpdateComponentNodeRequest['body']
  ): Promise<UpdateComponentNodeResponse> {
    const response = await apiClient.put<UpdateComponentNodeResponse>(
      `/components/savenode/${componentId}/`,
      data
    );
    return response.data;
  },

  // Update component metadata
  async updateComponent(
    componentId: string,
    data: UpdateComponentRequest['body']
  ): Promise<UpdateComponentResponse> {
    const response = await apiClient.put<UpdateComponentResponse>(
      `/components/${componentId}`,
      data
    );
    return response.data;
  },

  // Get component by ID
  async getComponentById(componentId: string): Promise<GetComponentByIdResponse> {
    const response = await apiClient.get<GetComponentByIdResponse>(`/components/${componentId}`);
    return response.data;
  },

  // Delete a component (not in API contract, but used in code)
  async deleteComponent(componentId: string): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete<{ success: boolean; message: string }>(
      `/components/${componentId}`
    );
    return response.data;
  },
};

export const categoriesService = {
  // Create a new category
  async createCategory(data: CreateCategoryRequest['body']): Promise<CreateCategoryResponse> {
    const response = await apiClient.post<CreateCategoryResponse>('/category', data);
    return response.data;
  },

  // List all categories
  async listCategories(params?: ListCategoriesRequest['query']): Promise<ListCategoriesResponse> {
    const response = await apiClient.get<ListCategoriesResponse>('/category', { params });
    return response.data;
  },

  // Get category by ID
  async getCategoryById(id: string): Promise<GetCategoryByIdResponse> {
    const response = await apiClient.get<GetCategoryByIdResponse>(`/category/${id}`);
    return response.data;
  },

  // Update category
  async updateCategory(
    id: string,
    data: UpdateCategoryRequest['body']
  ): Promise<UpdateCategoryResponse> {
    const response = await apiClient.put<UpdateCategoryResponse>(`/category/${id}`, data);
    return response.data;
  },

  // Remove category
  async removeCategory(id: string): Promise<RemoveCategoryResponse> {
    const response = await apiClient.delete<RemoveCategoryResponse>(`/category/${id}`);
    return response.data;
  },
};
