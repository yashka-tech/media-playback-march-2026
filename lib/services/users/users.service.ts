import apiClient from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type {
  User,
  ListUsersParams,
  UpdateUserDto,
  DeleteUserResponse,
} from "./users.types";

export const usersService = {
  getUsers: async (params?: ListUsersParams): Promise<User[]> => {
    const response = await apiClient.get<User[]>(API_ENDPOINTS.USERS.LIST, {
      params,
    });
    return response.data;
  },

  getUser: async (id: string): Promise<User> => {
    const response = await apiClient.get<User>(API_ENDPOINTS.USERS.GET(id));
    return response.data;
  },

  updateUser: async (id: string, data: UpdateUserDto): Promise<User> => {
    const response = await apiClient.patch<User>(
      API_ENDPOINTS.USERS.UPDATE(id),
      data,
    );
    return response.data;
  },

  deleteUser: async (
    id: string,
    hard: boolean = false,
  ): Promise<DeleteUserResponse> => {
    const response = await apiClient.delete<DeleteUserResponse>(
      API_ENDPOINTS.USERS.DELETE(id),
      { params: hard ? { hard: "true" } : undefined },
    );
    return response.data;
  },
};
