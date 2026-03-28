export interface Session {
  id: string;
  organization_id: string;
  name: string;
  idle_media_id: string | null;
  session_logo_media_id: string | null;
  app_background_media_id: string | null;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface SessionListParams {
  name?: string;
  page?: number;
  limit?: number;
}

export interface PaginationMeta {
  itemCount: number;
  totalItems: number;
  itemsPerPage: number;
  totalPages: number;
  currentPage: number;
}

export interface SessionListResponse {
  items: Session[];
  meta: PaginationMeta;
}

export interface CreateSessionDto {
  name: string;
  idle_media_id?: string | null;
  session_logo_media_id?: string | null;
  app_background_media_id?: string | null;
  is_active?: boolean;
}

export interface UpdateSessionDto {
  name?: string;
  idle_media_id?: string | null;
  session_logo_media_id?: string | null;
  app_background_media_id?: string | null;
  is_active?: boolean;
}

export interface ActivateSessionDto {
  is_active: boolean;
}
