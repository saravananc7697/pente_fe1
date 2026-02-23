import { useMutation, useQuery, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import { mediaService } from '@/services/media.service';
import type {
  ListMediaRequest,
  ListMediaResponse,
  UploadMediaRequest,
  UploadMediaResponse,
} from '@/types/api-contract';
import { AxiosError } from 'axios';

// Query keys
export const mediaKeys = {
  all: ['media'] as const,
  lists: () => [...mediaKeys.all, 'list'] as const,
  list: (projectId: string, query?: ListMediaRequest['query']) => 
    [...mediaKeys.lists(), projectId, query] as const,
};

// List media
export function useListMedia(
  projectId: string,
  sourceType: 'project' | 'component',
  query?: Omit<ListMediaRequest['query'], 'sourceType'>,
  options?: Omit<UseQueryOptions<ListMediaResponse, AxiosError>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: mediaKeys.list(projectId, { ...query, sourceType }),
    queryFn: () => mediaService.listMedia(projectId, { ...query, sourceType }),
    ...options,
  });
}

// Upload media
export function useUploadMedia(
  options?: UseMutationOptions<
    UploadMediaResponse,
    AxiosError,
    { file: File; metadata?: UploadMediaRequest['body'] }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ file, metadata }) => mediaService.uploadMedia(file, metadata),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: mediaKeys.lists() });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}

// Delete media
export function useDeleteMedia(
  options?: UseMutationOptions<{ success: boolean; message: string }, AxiosError, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (mediaId) => mediaService.deleteMedia(mediaId),
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: mediaKeys.lists() });
      options?.onSuccess?.(data, variables, context);
    },
    ...options,
  });
}
