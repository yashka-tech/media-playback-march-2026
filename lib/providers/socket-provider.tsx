"use client";

import React, {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "@/lib/hooks/use-auth";
import type { VideoControlMessage } from "@/lib/types/video-control";

export interface ConnectedSocket {
  id: string; // socket id
  platform: string; // 'web', 'android', 'ios', etc.
  nameId: string; // The nameId passed during connection (user's username)
}

interface SocketContextType {
  socket: Socket | null;
  connectedUsers: ConnectedSocket[];
  isConnected: boolean;
  isConnecting: boolean;
  selectedUsers: Set<string>; // Set of selected user IDs
  toggleUserSelection: (id: string) => void;
  clearSelection: () => void;
  sendMessage: (data: unknown) => void;
  onVideoControl: (
    callback: (message: VideoControlMessage) => void
  ) => () => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export function SocketProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { user, token, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connectedUsers, setConnectedUsers] = useState<ConnectedSocket[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const socketRef = useRef<Socket | null>(null);
  const videoControlCallbacksRef = useRef<
    Set<(message: VideoControlMessage) => void>
  >(new Set());

  // Get socket URL and platform from environment variables
  const socketUrl =
    process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000";
  const platform = process.env.NEXT_PUBLIC_SOCKET_PLATFORM || "web";

  // Connect to socket when user is authenticated
  useEffect(() => {
    let newSocket: Socket | null = null;

    // Don't create socket if not authenticated
    if (!isAuthenticated || !token || !user) {
      // Cleanup existing socket if auth is lost
      const currentSocket = socketRef.current;
      if (currentSocket) {
        currentSocket.disconnect();
        socketRef.current = null;
      }
      // Cleanup function - update state when effect runs for unauthenticated state
      return () => {
        startTransition(() => {
          setSocket(null);
          setIsConnected(false);
          setConnectedUsers([]);
        });
      };
    }

    // Don't reconnect if already connected
    if (socketRef.current?.connected) {
      return;
    }

    // Create socket connection
    newSocket = io(socketUrl, {
      auth: {
        token: token,
      },
      query: {
        nameId: user.username || user.id, // Use username as nameId
        platform: platform,
      },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: Infinity,
    });

    // Connection event handlers
    newSocket.on("connect", () => {
      console.log("Socket connected:", newSocket?.id);
      setIsConnected(true);
    });

    newSocket.on("disconnect", () => {
      console.log("Socket disconnected");
      setIsConnected(false);
    });

    newSocket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
      // isConnecting is derived from socket state, no need to set it here
    });

    // Listen for connected sockets list
    newSocket.on("connectedSockets", (socketsList: ConnectedSocket[]) => {
      console.log("Connected sockets:", socketsList);
      setConnectedUsers(socketsList);
    });

    // Listen for incoming messages
    newSocket.on(
      "receive-message",
      (message: { data: unknown; sender: string }) => {
        const data = message.data;
        console.log("Received message:", data);
        // Check if it's a video control message
        if (
          typeof data === "object" &&
          data !== null &&
          "type" in data &&
          data.type === "VIDEO_CONTROL"
        ) {
          const videoControlMessage = data as VideoControlMessage;
          // Notify all registered callbacks
          videoControlCallbacksRef.current.forEach((callback) => {
            callback(videoControlMessage);
          });
        }
      }
    );

    socketRef.current = newSocket;
    // Use startTransition to mark this as a non-urgent update
    startTransition(() => {
      setSocket(newSocket);
    });

    // Cleanup on unmount or when dependencies change
    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
      socketRef.current = null;
      startTransition(() => {
        setSocket(null);
        setIsConnected(false);
        setConnectedUsers([]);
      });
    };
  }, [isAuthenticated, token, user, socketUrl, platform]);

  // Toggle user selection
  const toggleUserSelection = useCallback((id: string) => {
    setSelectedUsers((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }, []);

  // Clear all selections
  const clearSelection = useCallback(() => {
    setSelectedUsers(new Set());
  }, []);

  // Send message to selected users
  const sendMessage = useCallback(
    (data: unknown) => {
      if (!socket?.connected) {
        console.error("Socket not connected");
        return;
      }

      const recipients = Array.from(selectedUsers);
      if (recipients.length === 0) {
        console.warn("No recipients selected");
        return;
      }

      socket.emit("send-message", {
        recipients,
        data,
      });
    },
    [socket, selectedUsers]
  );

  // Register/unregister video control callback
  const onVideoControl = useCallback(
    (callback: (message: VideoControlMessage) => void) => {
      videoControlCallbacksRef.current.add(callback);
      return () => {
        videoControlCallbacksRef.current.delete(callback);
      };
    },
    []
  );

  // Clear selection when users disconnect
  useEffect(() => {
    const connectedIds = new Set(connectedUsers.map((user) => user.id));

    if (connectedUsers.length === 0) {
      startTransition(() => {
        setSelectedUsers(new Set());
      });
      return;
    }

    // Filter out disconnected users from selection
    startTransition(() => {
      setSelectedUsers((prev) => {
        const filtered = new Set<string>();
        prev.forEach((id) => {
          if (connectedIds.has(id)) {
            filtered.add(id);
          }
        });
        // Only return new set if something was filtered out
        return filtered.size < prev.size ? filtered : prev;
      });
    });
  }, [connectedUsers]);

  const value: SocketContextType = useMemo(
    () => ({
      socket,
      connectedUsers,
      isConnected,
      isConnecting: socket !== null && !isConnected,
      selectedUsers,
      toggleUserSelection,
      clearSelection,
      sendMessage,
      onVideoControl,
    }),
    [
      socket,
      connectedUsers,
      isConnected,
      selectedUsers,
      toggleUserSelection,
      clearSelection,
      sendMessage,
      onVideoControl,
    ]
  );

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error("useSocket must be used within a SocketProvider");
  }
  return context;
}
