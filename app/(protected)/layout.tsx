import { ProtectedRoute } from "@/components/common/protected-route";
import { SocketProvider } from "@/lib/providers/socket-provider";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <SocketProvider>{children}</SocketProvider>
    </ProtectedRoute>
  );
}
