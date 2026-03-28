import apiClient from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type {
  LoginDto,
  RegisterDto,
  LoginResponse,
  RefreshDto,
  RefreshResponse,
  ValidateDto,
  ValidateResponse,
} from "./auth.types";

export const authService = {
  login: async (data: LoginDto): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>(
      API_ENDPOINTS.AUTH.LOGIN,
      data
    );
    return response.data;
  },

  register: async (data: RegisterDto): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>(
      API_ENDPOINTS.AUTH.REGISTER,
      data
    );
    return response.data;
  },

  refresh: async (data: RefreshDto): Promise<RefreshResponse> => {
    const response = await apiClient.post<RefreshResponse>(
      API_ENDPOINTS.AUTH.REFRESH,
      data
    );
    return response.data;
  },

  validate: async (data: ValidateDto): Promise<ValidateResponse> => {
    const response = await apiClient.post<ValidateResponse>(
      API_ENDPOINTS.AUTH.VALIDATE,
      data
    );
    return response.data;
  },

  logout: async (): Promise<void> => {
    // Client-side logout - clear storage; JWT is stateless
    return;
  },
};
