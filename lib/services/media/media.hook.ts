import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { mediaService } from "./media.service";
import type {
  Media,
  MediaListParams,
  UploadMediaDto,
  SetMediaTagsDto,
} from "./media.types";
import { toast } from "@/lib/hooks/use-toast";
import { sessionsService } from "@/lib/services/sessions/sessions.service";

export function useMediaList(params?: MediaListParams) {
  return useQuery({
    queryKey: ["media", "list", params],
    queryFn: async () => {
      try {
        const result = await mediaService.getMediaList(params);
        console.log("Media list result:", result);
        return result;
      } catch (error) {
        console.error("Error fetching media list:", error);
        throw error;
      }
    },
    retry: 1,
    staleTime: 30000, // 30 seconds
  });
}

export function useMedia(id: string) {
  return useQuery({
    queryKey: ["media", id],
    queryFn: () => mediaService.getMedia(id),
    enabled: !!id,
  });
}

export function useUploadMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UploadMediaDto) => mediaService.uploadMedia(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["media"] });
      toast({
        title: "Success",
        description: "Media uploaded successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to upload media",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, hard }: { id: string; hard?: boolean }) =>
      mediaService.deleteMedia(id, hard),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["media"] });
      toast({
        title: "Success",
        description: "Media deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete media",
        variant: "destructive",
      });
    },
  });
}

/** Resolves the active session's idle media for the viewer (idle screen). */
export function useActiveSessionIdleMedia(): {
  idleMedia: Media | null;
  isLoading: boolean;
  error: Error | null;
} {
  const sessionsQuery = useQuery({
    queryKey: ["sessions", "list", { limit: 100 }],
    queryFn: () => sessionsService.getSessionList({ limit: 100 }),
    staleTime: 30000,
  });

  const activeSession = sessionsQuery.data?.items?.find(
    (s) => s.is_active && s.idle_media_id,
  );
  const idleMediaId = activeSession?.idle_media_id ?? null;

  const mediaQuery = useQuery({
    queryKey: ["media", idleMediaId],
    queryFn: () => mediaService.getMedia(idleMediaId!),
    enabled: !!idleMediaId,
  });

  const isLoading =
    sessionsQuery.isLoading || (!!idleMediaId && mediaQuery.isLoading);
  const error = sessionsQuery.error || mediaQuery.error;

  let errorValue: Error | null = null;
  if (error instanceof Error) errorValue = error;
  else if (error) errorValue = new Error(String(error));

  return {
    idleMedia: idleMediaId && mediaQuery.data ? mediaQuery.data : null,
    isLoading,
    error: errorValue,
  };
}

export function useMediaTags(id: string) {
  return useQuery({
    queryKey: ["media", id, "tags"],
    queryFn: () => mediaService.listTags(id),
    enabled: !!id,
  });
}

export function useSetMediaTags() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: SetMediaTagsDto }) =>
      mediaService.setTags(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["media"] });
      queryClient.invalidateQueries({ queryKey: ["media", id, "tags"] });
      toast({
        title: "Success",
        description: "Tags updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to update tags",
        variant: "destructive",
      });
    },
  });
}

export interface UploadMediaWithTagsDto extends UploadMediaDto {
  sector_ids: string[];
  field_of_play_ids: string[];
}

export function useUploadMediaWithTags() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UploadMediaWithTagsDto) =>
      mediaService.uploadMedia({
        ...data,
        sector_ids: data.sector_ids,
        field_of_play_ids: data.field_of_play_ids,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["media"] });
      toast({
        title: "Success",
        description: "Media uploaded with tags successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to upload media",
        variant: "destructive",
      });
    },
  });
}
