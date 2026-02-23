import apiClient from '@/lib/api-client';
import type {
  GetDesignSystemPresetsRequest,
  GetDesignSystemPresetsResponse,
  UpdateDesignSystemRequest,
  UpdateDesignSystemResponse,
} from '@/types/api-contract';

export const designSystemService = {
  // Get all design system presets
  async getPresets(): Promise<GetDesignSystemPresetsResponse> {
    const response = await apiClient.get<GetDesignSystemPresetsResponse>('/designsystem/presets');
    return response.data;
  },

  // Update design system for a project
  async updateDesignSystem(
    projectId: string,
    data: UpdateDesignSystemRequest['body']
  ): Promise<UpdateDesignSystemResponse> {
    const response = await apiClient.put<UpdateDesignSystemResponse>(
      `/designsystem/project/${projectId}`,
      data
    );
    return response.data;
  },
};
