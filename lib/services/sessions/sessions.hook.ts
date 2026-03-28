import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { sessionsService } from "./sessions.service";
import type {
  SessionListParams,
  CreateSessionDto,
  UpdateSessionDto,
  ActivateSessionDto,
} from "./sessions.types";
import { toast } from "@/lib/hooks/use-toast";

export function useSessionList(params?: SessionListParams) {
  return useQuery({
    queryKey: ["sessions", "list", params],
    queryFn: () => sessionsService.getSessionList(params),
    staleTime: 30 * 1000,
  });
}

export function useSession(id: string) {
  return useQuery({
    queryKey: ["sessions", id],
    queryFn: () => sessionsService.getSession(id),
    enabled: !!id,
  });
}

export function useCreateSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateSessionDto) => sessionsService.createSession(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      toast({
        title: "Success",
        description: "Session created successfully",
      });
    },
    onError: (error: unknown) => {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : undefined;
      toast({
        title: "Error",
        description: message || "Failed to create session",
        variant: "destructive",
      });
    },
  });
}

export function useUpdateSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateSessionDto }) =>
      sessionsService.updateSession(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      toast({
        title: "Success",
        description: "Session updated successfully",
      });
    },
    onError: (error: unknown) => {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : undefined;
      toast({
        title: "Error",
        description: message || "Failed to update session",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => sessionsService.deleteSession(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      toast({
        title: "Success",
        description: "Session deleted successfully",
      });
    },
    onError: (error: unknown) => {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : undefined;
      toast({
        title: "Error",
        description: message || "Failed to delete session",
        variant: "destructive",
      });
    },
  });
}

export function useSetSessionActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ActivateSessionDto }) =>
      sessionsService.setActive(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sessions"] });
      toast({
        title: "Success",
        description: "Session activation updated",
      });
    },
    onError: (error: unknown) => {
      const message =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : undefined;
      toast({
        title: "Error",
        description: message || "Failed to update activation",
        variant: "destructive",
      });
    },
  });
}
