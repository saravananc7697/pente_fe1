import { useMutation, useQuery, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import { designSystemService } from '@/services/designSystem.service';
import type {
  GetDesignSystemPresetsResponse,
  UpdateDesignSystemRequest,
  UpdateDesignSystemResponse,
} from '@/types/api-contract';
import { AxiosError } from 'axios';

// Query keys
export const designSystemKeys = {
  all: ['designSystem'] as const,
  presets: () => [...designSystemKeys.all, 'presets'] as const,
  details: () => [...designSystemKeys.all, 'detail'] as const,
  detail: (projectId: string) => [...designSystemKeys.details(), projectId] as const,
};

// Get design system presets
export function useGetDesignSystemPresets(
  options?: Omit<UseQueryOptions<GetDesignSystemPresetsResponse, AxiosError>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: designSystemKeys.presets(),
    queryFn: () => designSystemService.getPresets(),
    ...options,
  });
}

// Update design system
export function useUpdateDesignSystem(
  projectId: string,
  options?: UseMutationOptions<UpdateDesignSystemResponse, AxiosError, UpdateDesignSystemRequest['body']>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => designSystemService.updateDesignSystem(projectId, data),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: designSystemKeys.detail(projectId) });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}
