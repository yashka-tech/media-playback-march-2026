"use client";

import { PropsWithChildren, useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";

// Hydration-safe "mounted" flag without using setState-in-effect (which is linted against here).
// - Server snapshot is always false.
// - Client snapshot is false for the first render, then flips to true after the component mounts.
let _mounted = false;
const _listeners = new Set<() => void>();

function _emitMounted() {
  for (const l of _listeners) l();
}

function _subscribeMounted(listener: () => void) {
  _listeners.add(listener);
  // `useSyncExternalStore` sets up subscriptions after commit (effect phase),
  // so this flips to "mounted" after the first client render — no hydration mismatch.
  if (!_mounted && typeof window !== "undefined") {
    _mounted = true;
    _emitMounted();
  }
  return () => _listeners.delete(listener);
}

function _getMountedSnapshot() {
  return _mounted;
}

function _getMountedServerSnapshot() {
  return false;
}

export function ProtectedRoute({ children }: Readonly<PropsWithChildren>) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const isMounted = useSyncExternalStore(
    _subscribeMounted,
    _getMountedSnapshot,
    _getMountedServerSnapshot
  );

  useEffect(() => {
    if (!isMounted) return;
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isLoading, isMounted, router]);

  // IMPORTANT (Hydration):
  // On the server we can't know localStorage-based auth, and on the client it may differ.
  // Render the same initial markup on server and first client render to avoid hydration mismatch.
  if (!isMounted || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
