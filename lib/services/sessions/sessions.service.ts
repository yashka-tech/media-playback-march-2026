import apiClient from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type {
  Session,
  SessionListParams,
  SessionListResponse,
  CreateSessionDto,
  UpdateSessionDto,
  ActivateSessionDto,
} from "./sessions.types";

export const sessionsService = {
  getSessionList: async (
    params?: SessionListParams
  ): Promise<SessionListResponse> => {
    const cleanParams: Record<string, string | number | undefined> = {};
    if (params?.name != null) cleanParams.name = params.name;
    if (params?.page != null) cleanParams.page = params.page;
    if (params?.limit != null) cleanParams.limit = params.limit;

    const response = await apiClient.get<SessionListResponse>(
      API_ENDPOINTS.SESSIONS.LIST,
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

  getSession: async (id: string): Promise<Session> => {
    const response = await apiClient.get<Session>(
      API_ENDPOINTS.SESSIONS.GET(id)
    );
    return response.data;
  },

  createSession: async (data: CreateSessionDto): Promise<Session> => {
    const payload = {
      name: data.name,
      idle_media_id: data.idle_media_id ?? null,
      session_logo_media_id: data.session_logo_media_id ?? null,
      app_background_media_id: data.app_background_media_id ?? null,
      is_active: data.is_active ?? false,
    };
    const response = await apiClient.post<Session>(
      API_ENDPOINTS.SESSIONS.CREATE,
      payload
    );
    return response.data;
  },

  updateSession: async (
    id: string,
    data: UpdateSessionDto
  ): Promise<Session> => {
    const response = await apiClient.patch<Session>(
      API_ENDPOINTS.SESSIONS.UPDATE(id),
      data
    );
    return response.data;
  },

  deleteSession: async (id: string): Promise<void> => {
    await apiClient.delete(API_ENDPOINTS.SESSIONS.DELETE(id));
  },

  setActive: async (
    id: string,
    data: ActivateSessionDto
  ): Promise<Session> => {
    const response = await apiClient.patch<Session>(
      API_ENDPOINTS.SESSIONS.ACTIVATE(id),
      data
    );
    return response.data;
  },
};
