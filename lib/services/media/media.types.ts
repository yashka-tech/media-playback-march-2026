export type MediaType = "VIDEO" | "IMAGE";

export type MediaPurpose =
  | "MEDIA_PLAYER"
  | "COMPANY_LOGO"
  | "WALLPAPER"
  | "OTHER";

export interface Media {
  id: string;
  organization_id: string;
  uploaded_by?: string | null;
  type: MediaType;
  title: string;
  description?: string | null;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  purpose: MediaPurpose;
  metadata?: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface PaginationMeta {
  itemCount: number;
  totalItems: number;
  itemsPerPage: number;
  totalPages: number;
  currentPage: number;
}

export interface MediaListParams {
  type?: MediaType;
  purpose?: MediaPurpose;
  page?: number;
  limit?: number;
  sector_ids?: string[];
  field_of_play_ids?: string[];
}

export interface MediaListResponse {
  items: Media[];
  meta: PaginationMeta;
}

export interface UploadMediaDto {
  file: File;
  title: string;
  description?: string;
  type: MediaType;
  /** Purpose for this media (e.g. WALLPAPER for session idle screen) */
  purpose?: MediaPurpose;
  /** Optional sector UUIDs to tag the media with on upload */
  sector_ids?: string[];
  /** Optional field-of-play UUIDs to tag the media with on upload */
  field_of_play_ids?: string[];
}

export interface UpdateMediaDto {
  purpose?: MediaPurpose;
  metadata?: Record<string, unknown>;
}

export interface DeleteMediaResponse {
  message: string;
}

// Tags (sector / field of play)
export interface SectorTagItem {
  id: string;
  media_id: string;
  sector_id: string;
}

export interface FieldOfPlayTagItem {
  id: string;
  media_id: string;
  field_of_play_id: string;
}

export interface ListMediaTagsResponseDto {
  sectors: SectorTagItem[];
  field_of_play: FieldOfPlayTagItem[];
}

export interface SetMediaTagsDto {
  sector_ids: string[];
  field_of_play_ids: string[];
}

export interface CreateMediaTagDto {
  sector_ids?: string[];
  field_of_play_ids?: string[];
}

export interface UpdateMediaTagDto {
  sector_id?: string;
  field_of_play_id?: string;
}

export interface MediaTagResponse {
  id: string;
  media_id: string;
  sector_id: string | null;
  field_of_play_id: string | null;
}
