import { useQuery } from "@tanstack/react-query";
import { orgsService } from "./orgs.service";

export function useOrganizations() {
  return useQuery({
    queryKey: ["organizations"],
    queryFn: () => orgsService.getOrganizations(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
