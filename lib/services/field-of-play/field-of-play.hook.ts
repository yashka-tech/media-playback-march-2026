import { useQuery } from "@tanstack/react-query";
import { fieldOfPlayService } from "./field-of-play.service";
import type { FieldOfPlayListParams } from "./field-of-play.types";

export function useFieldOfPlayList(params?: FieldOfPlayListParams) {
  return useQuery({
    queryKey: ["fieldOfPlay", "list", params],
    queryFn: () => fieldOfPlayService.getFieldOfPlayList(params),
    staleTime: 60 * 1000, // 1 minute
  });
}

export function useFieldOfPlay(id: string) {
  return useQuery({
    queryKey: ["fieldOfPlay", id],
    queryFn: () => fieldOfPlayService.getFieldOfPlay(id),
    enabled: !!id,
  });
}
