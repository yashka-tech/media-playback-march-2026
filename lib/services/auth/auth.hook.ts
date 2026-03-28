import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authService } from "./auth.service";
import type { LoginDto, RegisterDto } from "./auth.types";
import { storage, STORAGE_KEYS } from "@/lib/utils/storage";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";

export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { setUser, setToken } = useAuth();

  return useMutation({
    mutationFn: (data: LoginDto) => authService.login(data),
    onSuccess: (response) => {
      // Store in localStorage
      storage.set(STORAGE_KEYS.AUTH_TOKEN, response.accessToken);
      storage.set(STORAGE_KEYS.USER, response.user);

      // Update auth provider state immediately (before navigation)
      setToken(response.accessToken);
      setUser(response.user);

      // Set cookie for API routes
      if (typeof document !== "undefined") {
        document.cookie = `auth_token=${response.accessToken}; path=/; max-age=86400; SameSite=Lax`;
      }

      queryClient.invalidateQueries();

      // Use replace to avoid adding to history and ensure navigation happens
      router.replace("/gallery");
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { setUser, setToken } = useAuth();

  return useMutation({
    mutationFn: (data: RegisterDto) => authService.register(data),
    onSuccess: (response) => {
      storage.set(STORAGE_KEYS.AUTH_TOKEN, response.accessToken);
      storage.set(STORAGE_KEYS.USER, response.user);

      // Update auth provider state immediately (before navigation)
      setToken(response.accessToken);
      setUser(response.user);

      // Set cookie for API routes
      if (typeof document !== "undefined") {
        document.cookie = `auth_token=${response.accessToken}; path=/; max-age=86400; SameSite=Lax`;
      }

      queryClient.invalidateQueries();

      // Use replace to avoid adding to history and ensure navigation happens
      router.replace("/gallery");
    },
  });
}

/** @deprecated Use useRegister. Kept for backward compatibility. */
export function useSignup() {
  return useRegister();
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { setUser, setToken } = useAuth();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      // Clear from localStorage
      storage.remove(STORAGE_KEYS.AUTH_TOKEN);
      storage.remove(STORAGE_KEYS.USER);
      // Update auth provider state immediately
      setUser(null);
      setToken(null);

      // Remove cookie
      if (typeof document !== "undefined") {
        document.cookie = "auth_token=; path=/; max-age=0";
      }
      queryClient.clear();
      router.push("/login");
    },
  });
}
