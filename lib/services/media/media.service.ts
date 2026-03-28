import apiClient, { API_BASE_URL_WITH_PATH } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { storage, STORAGE_KEYS } from "@/lib/utils/storage";
import type {
  Media,
  MediaListParams,
  MediaListResponse,
  UploadMediaDto,
  UpdateMediaDto,
  ListMediaTagsResponseDto,
  SetMediaTagsDto,
  CreateMediaTagDto,
  UpdateMediaTagDto,
  MediaTagResponse,
  DeleteMediaResponse,
} from "./media.types";

export const mediaService = {
  getMediaList: async (
    params?: MediaListParams
  ): Promise<MediaListResponse> => {
    const cleanParams: Record<string, string | number | boolean | undefined> =
      {};
    if (params?.page != null) cleanParams.page = params.page;
    if (params?.limit != null) cleanParams.limit = params.limit;
    if (params?.type) cleanParams.type = params.type;
    if (params?.purpose) cleanParams.purpose = params.purpose;
    // API expects sector_ids and field_of_play_ids as comma-separated or repeated query params
    if (params?.sector_ids?.length)
      cleanParams.sector_ids = params.sector_ids.join(",");
    if (params?.field_of_play_ids?.length)
      cleanParams.field_of_play_ids = params.field_of_play_ids.join(",");

    const response = await apiClient.get<MediaListResponse>(
      API_ENDPOINTS.MEDIA.LIST,
      { params: cleanParams }
    );
    const data = response.data;

    if (data?.items && data?.meta) {
      return data;
    }

    return {
      items: Array.isArray(data?.items) ? data.items : [],
      meta: data?.meta ?? {
        itemCount: 0,
        totalItems: 0,
        itemsPerPage: params?.limit ?? 20,
        totalPages: 0,
        currentPage: params?.page ?? 1,
      },
    };
  },

  getMedia: async (id: string): Promise<Media> => {
    const response = await apiClient.get<Media>(API_ENDPOINTS.MEDIA.GET(id));
    return response.data;
  },

  updateMedia: async (id: string, data: UpdateMediaDto): Promise<Media> => {
    const response = await apiClient.patch<Media>(
      API_ENDPOINTS.MEDIA.GET(id),
      data
    );
    return response.data;
  },

  uploadMedia: async (data: UploadMediaDto): Promise<Media> => {
    const formData = new FormData();
    formData.append("file", data.file);
    formData.append("title", data.title);
    formData.append("type", data.type);
    if (data.description) {
      formData.append("description", data.description);
    }
    if (data.purpose) {
      formData.append("purpose", data.purpose);
    }
    // Append tag IDs as repeated form fields (multipart array)
    data.sector_ids?.forEach((id) => formData.append("sector_ids", id));
    data.field_of_play_ids?.forEach((id) =>
      formData.append("field_of_play_ids", id)
    );

    const response = await apiClient.post<Media>(
      API_ENDPOINTS.MEDIA.UPLOAD,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  },

  deleteMedia: async (
    id: string,
    hard: boolean = false
  ): Promise<DeleteMediaResponse> => {
    const response = await apiClient.delete<DeleteMediaResponse>(
      API_ENDPOINTS.MEDIA.DELETE(id),
      { params: hard ? { hard: "true" } : undefined }
    );
    return response.data;
  },

  getStreamUrl: (id: string): string => {
    const url = `${API_BASE_URL_WITH_PATH}${API_ENDPOINTS.MEDIA.STREAM(id)}`;
    const token = storage.get<string>(STORAGE_KEYS.AUTH_TOKEN);
    return token ? `${url}?token=${encodeURIComponent(token)}` : url;
  },

  getFileUrl: (id: string): string => {
    const url = `${API_BASE_URL_WITH_PATH}${API_ENDPOINTS.MEDIA.FILE(id)}`;
    const token = storage.get<string>(STORAGE_KEYS.AUTH_TOKEN);
    return token ? `${url}?token=${encodeURIComponent(token)}` : url;
  },

  listTags: async (id: string): Promise<ListMediaTagsResponseDto> => {
    const response = await apiClient.get<ListMediaTagsResponseDto>(
      API_ENDPOINTS.MEDIA.TAGS(id)
    );
    return response.data;
  },

  setTags: async (
    id: string,
    data: SetMediaTagsDto
  ): Promise<ListMediaTagsResponseDto> => {
    const response = await apiClient.put<ListMediaTagsResponseDto>(
      API_ENDPOINTS.MEDIA.TAGS(id),
      data
    );
    return response.data;
  },

  createTag: async (
    id: string,
    data: CreateMediaTagDto
  ): Promise<ListMediaTagsResponseDto> => {
    const response = await apiClient.post<ListMediaTagsResponseDto>(
      API_ENDPOINTS.MEDIA.TAGS(id),
      data
    );
    return response.data;
  },

  updateTag: async (
    id: string,
    tagId: string,
    data: UpdateMediaTagDto
  ): Promise<MediaTagResponse> => {
    const response = await apiClient.patch<MediaTagResponse>(
      API_ENDPOINTS.MEDIA.TAG(id, tagId),
      data
    );
    return response.data;
  },

  deleteTag: async (id: string, tagId: string): Promise<void> => {
    await apiClient.delete(API_ENDPOINTS.MEDIA.TAG(id, tagId));
  },
};
