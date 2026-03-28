import { useQuery } from "@tanstack/react-query";
import { sectorsService } from "./sectors.service";
import type { SectorListParams } from "./sectors.types";

export function useSectorList(params?: SectorListParams) {
  return useQuery({
    queryKey: ["sectors", "list", params],
    queryFn: () => sectorsService.getSectorList(params),
    staleTime: 60 * 1000, // 1 minute
  });
}

export function useSector(id: string) {
  return useQuery({
    queryKey: ["sectors", id],
    queryFn: () => sectorsService.getSector(id),
    enabled: !!id,
  });
}
