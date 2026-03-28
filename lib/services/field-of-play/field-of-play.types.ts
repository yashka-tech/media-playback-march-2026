export interface FieldOfPlay {
  id: string;
  organization_id: string;
  name: string;
  description?: string | null;
  created_at: string;
  updated_at: string;
}

export interface FieldOfPlayListParams {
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

export interface FieldOfPlayListResponse {
  items: FieldOfPlay[];
  meta: PaginationMeta;
}
