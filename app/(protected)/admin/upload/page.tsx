"use client";

import { MainLayout } from "@/components/layout/main-layout";
import { UploadForm } from "@/components/admin/upload-form";
import { useAuth } from "@/lib/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function UploadPage() {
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
            <h1 className="text-3xl font-bold">Upload Media</h1>
            <p className="text-muted-foreground mt-2">
              Upload new video or image files
            </p>
          </div>

          <div className="max-w-2xl">
            <UploadForm />
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
