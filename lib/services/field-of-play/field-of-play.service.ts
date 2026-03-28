import apiClient from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type {
  FieldOfPlay,
  FieldOfPlayListParams,
  FieldOfPlayListResponse,
} from "./field-of-play.types";

export const fieldOfPlayService = {
  getFieldOfPlayList: async (
    params?: FieldOfPlayListParams
  ): Promise<FieldOfPlayListResponse> => {
    const cleanParams: Record<string, string | number | undefined> = {};
    if (params?.name != null) cleanParams.name = params.name;
    if (params?.page != null) cleanParams.page = params.page;
    if (params?.limit != null) cleanParams.limit = params.limit;

    const response = await apiClient.get<FieldOfPlayListResponse>(
      API_ENDPOINTS.FIELD_OF_PLAY.LIST,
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

  getFieldOfPlay: async (id: string): Promise<FieldOfPlay> => {
    const response = await apiClient.get<FieldOfPlay>(
      API_ENDPOINTS.FIELD_OF_PLAY.GET(id)
    );
    return response.data;
  },
};
