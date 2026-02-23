import apiClient from "@/lib/api-client";
import type {
  ListMediaRequest,
  ListMediaResponse,
  UploadMediaRequest,
  UploadMediaResponse,
} from "@/types/api-contract";

export const mediaService = {
  // List all media items
  async listMedia(
    projectId: string,
    query?: ListMediaRequest["query"],
  ): Promise<ListMediaResponse> {
    const response = await apiClient.get<ListMediaResponse>(
      `/media/${projectId}`,
      { params: query },
    );
    return response.data;
  },

  // Upload media file
  async uploadMedia(
    file: File,
    metadata?: UploadMediaRequest["body"],
  ): Promise<UploadMediaResponse> {
    const formData = new FormData();

    // Append metadata fields if provided
    if (metadata) {
      if (metadata.projectId) formData.append("projectId", metadata.projectId);
      if (metadata.sourceType) formData.append("sourceType", metadata.sourceType);
      if (metadata.description)
        formData.append("description", metadata.description);
      if (metadata.altText) formData.append("altText", metadata.altText);
      if (metadata.folder) formData.append("folder", metadata.folder);
      if (metadata.isPublic !== undefined)
        formData.append("isPublic", String(metadata.isPublic));
      if (metadata.tags) formData.append("tags", JSON.stringify(metadata.tags));
    }

    // Append the file
    formData.append("file", file);

    const response = await apiClient.post<UploadMediaResponse>(
      "/media/upload",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return response.data;
  },

  // Delete media item (not in API contract, but used in code)
  async deleteMedia(
    mediaId: string,
  ): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete<{
      success: boolean;
      message: string;
    }>(`/media/${mediaId}`);
    return response.data;
  },
};
