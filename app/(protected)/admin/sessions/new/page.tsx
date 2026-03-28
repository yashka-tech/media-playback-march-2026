"use client";

import { MainLayout } from "@/components/layout/main-layout";
import { SessionForm } from "@/components/admin/session-form";
import { useAuth } from "@/lib/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function NewSessionPage() {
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
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Create session</h1>
            <p className="mt-2 text-muted-foreground">
              Add a new session with name, logo, and optional idle and
              background images
            </p>
          </div>

          <div className="max-w-xl">
            <SessionForm />
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
