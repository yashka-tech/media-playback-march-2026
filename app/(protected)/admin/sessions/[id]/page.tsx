"use client";

import { MainLayout } from "@/components/layout/main-layout";
import { SessionForm } from "@/components/admin/session-form";
import { useAuth } from "@/lib/hooks/use-auth";
import { useSession } from "@/lib/services/sessions";
import { useRouter, useParams } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

export default function EditSessionPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const id = typeof params.id === "string" ? params.id : "";
  const { data: session, isLoading } = useSession(id);

  useEffect(() => {
    if (user && user.role !== "ADMIN") {
      router.push("/gallery");
    }
  }, [user, router]);

  if (user?.role !== "ADMIN") {
    return null;
  }

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </MainLayout>
    );
  }

  if (!session) {
    return (
      <MainLayout>
        <p className="py-8 text-muted-foreground">Session not found.</p>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="w-full">
        <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Edit session</h1>
            <p className="mt-2 text-muted-foreground">
              Update session name, logo, idle and app background, and active
              status
            </p>
          </div>

          <div className="max-w-xl">
            <SessionForm
              key={session.id}
              sessionId={session.id}
              session={session}
              initialName={session.name}
              initialIsActive={session.is_active}
            />
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
