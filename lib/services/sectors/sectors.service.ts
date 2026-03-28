import apiClient from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type {
  Sector,
  SectorListParams,
  SectorListResponse,
} from "./sectors.types";

export const sectorsService = {
  getSectorList: async (
    params?: SectorListParams
  ): Promise<SectorListResponse> => {
    const cleanParams: Record<string, string | number | undefined> = {};
    if (params?.name != null) cleanParams.name = params.name;
    if (params?.page != null) cleanParams.page = params.page;
    if (params?.limit != null) cleanParams.limit = params.limit;

    const response = await apiClient.get<SectorListResponse>(
      API_ENDPOINTS.SECTORS.LIST,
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

  getSector: async (id: string): Promise<Sector> => {
    const response = await apiClient.get<Sector>(
      API_ENDPOINTS.SECTORS.GET(id)
    );
    return response.data;
  },
};
