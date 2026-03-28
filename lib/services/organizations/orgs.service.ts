import apiClient from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type { Organization } from "./orgs.types";

export const orgsService = {
  getOrganizations: async (): Promise<Organization[]> => {
    const response = await apiClient.get<Organization[]>(
      API_ENDPOINTS.ORGANIZATIONS.LIST
    );
    return response.data;
  },
};
