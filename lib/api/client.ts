import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";
import { storage, STORAGE_KEYS } from "@/lib/utils/storage";

/** Backend API base URL (no path). Set NEXT_PUBLIC_API_URL to your backend origin. */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
/** Full backend base URL including /api/v1 path. Use for direct backend calls. */
export const API_BASE_URL_WITH_PATH = `${API_BASE_URL}/api/v1`;

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL_WITH_PATH,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - Add JWT token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = storage.get<string>(STORAGE_KEYS.AUTH_TOKEN);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor - Handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear auth and redirect to login
      storage.remove(STORAGE_KEYS.AUTH_TOKEN);
      storage.remove(STORAGE_KEYS.USER);
      if (globalThis.window !== undefined) {
        globalThis.window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export default apiClient;
