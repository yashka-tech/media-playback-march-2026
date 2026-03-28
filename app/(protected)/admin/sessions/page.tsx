"use client";

import { MainLayout } from "@/components/layout/main-layout";
import { SessionsTable } from "@/components/admin/sessions-table";
import { useAuth } from "@/lib/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function SessionsPage() {
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    if (user && user.role !== "ADMIN") {
      router.push("/gallery");
    }
  }, [user, router]);

  if (user?.role !== "ADMIN") {
    return null;
  }

  return (
    <MainLayout>
      <div className="w-full">
        <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Session Manager</h1>
              <p className="mt-2 text-muted-foreground">
                Create and manage sessions
              </p>
            </div>
            <Button onClick={() => router.push("/admin/sessions/new")}>
              <Plus className="mr-2 h-4 w-4" />
              Create session
            </Button>
          </div>

          <SessionsTable />
        </div>
      </div>
    </MainLayout>
  );
}
