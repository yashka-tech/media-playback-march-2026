"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Check, Loader2, Wifi, WifiOff } from "lucide-react";
import { useSocket } from "@/lib/hooks/use-socket";
import { ConnectedSocket } from "@/lib/providers/socket-provider";
import { cn } from "@/lib/utils/cn";

interface UserCardProps {
  user: ConnectedSocket;
  isSelected: boolean;
  onToggle: (id: string) => void;
}

function UserCard({ user, isSelected, onToggle }: Readonly<UserCardProps>) {
  return (
    <button
      type="button"
      onClick={() => onToggle(user.id)}
      className={cn(
        "relative flex flex-col items-center gap-2 rounded-lg border p-4 transition-all hover:bg-accent focus:outline-none min-w-30",
        isSelected && "border-primary"
      )}
    >
      {isSelected && (
        <div className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="h-3 w-3" />
        </div>
      )}
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-base font-medium text-primary">
        {user.nameId ? user.nameId.charAt(0).toUpperCase() : "?"}
      </div>
      <div className="text-center">
        <p className="text-sm font-medium">{user.nameId || user.id}</p>
        <p className="text-xs text-muted-foreground">{user.platform}</p>
      </div>
    </button>
  );
}

function renderCardDescription(
  isConnecting: boolean,
  isConnected: boolean,
  connectedUsersCount: number
): string {
  if (isConnecting) {
    return "Connecting...";
  }
  if (isConnected) {
    const userText = connectedUsersCount === 1 ? "" : "s";
    return `${connectedUsersCount} user${userText} connected`;
  }
  return "Not connected";
}

function renderCardContent(
  isConnecting: boolean,
  isConnected: boolean,
  connectedUsers: ConnectedSocket[],
  selectedUsers: Set<string>,
  toggleUserSelection: (nameId: string) => void
) {
  if (isConnecting) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        <span className="ml-2 text-sm text-muted-foreground">
          Connecting to socket service...
        </span>
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        Socket connection unavailable
      </div>
    );
  }

  if (connectedUsers.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        No other clients connected
      </div>
    );
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {connectedUsers.map((socketUser) => (
        <UserCard
          key={socketUser.id}
          user={socketUser}
          isSelected={selectedUsers.has(socketUser.id)}
          onToggle={toggleUserSelection}
        />
      ))}
    </div>
  );
}

export function ConnectedUsersCard() {
  const {
    connectedUsers,
    isConnected,
    isConnecting,
    selectedUsers,
    toggleUserSelection,
    socket,
  } = useSocket();

  // Filter out the current client from the connected users list
  const otherUsers = connectedUsers.filter(
    (socketUser) => socketUser.id !== socket?.id
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {isConnected ? (
                <Wifi className="h-5 w-5 text-green-500" />
              ) : (
                <WifiOff className="h-5 w-5 text-gray-400" />
              )}
              Connected Clients
            </CardTitle>
            <CardDescription>
              {renderCardDescription(
                isConnecting,
                isConnected,
                otherUsers.length
              )}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {renderCardContent(
          isConnecting,
          isConnected,
          otherUsers,
          selectedUsers,
          toggleUserSelection
        )}
      </CardContent>
    </Card>
  );
}
