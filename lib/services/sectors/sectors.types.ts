export interface Sector {
  id: string;
  organization_id: string;
  name: string;
  description?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SectorListParams {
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

export interface SectorListResponse {
  items: Sector[];
  meta: PaginationMeta;
}
