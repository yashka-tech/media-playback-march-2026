"use client";

import { MainLayout } from "@/components/layout/main-layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useMediaList } from "@/lib/services/media";
import { useUsers } from "@/lib/services/users";
import { useAuth } from "@/lib/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AdminPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: mediaData, isLoading: mediaLoading } = useMediaList({
    limit: 5,
  });
  const { data: galleryMediaData, isLoading: galleryMediaLoading } =
    useMediaList({ purpose: "MEDIA_PLAYER", limit: 1 });
  const { data: usersData, isLoading: usersLoading } = useUsers();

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
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-2">Manage media and users</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Total Media</CardTitle>
                <CardDescription>All media files</CardDescription>
              </CardHeader>
              <CardContent>
                {mediaLoading ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <div className="text-3xl font-bold">
                    {mediaData?.meta?.totalItems ?? 0}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Total Users</CardTitle>
                <CardDescription>All users in organization</CardDescription>
              </CardHeader>
              <CardContent>
                {usersLoading ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <div className="text-3xl font-bold">
                    {usersData?.length || 0}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Gallery Media</CardTitle>
                <CardDescription>Media with purpose MEDIA_PLAYER</CardDescription>
              </CardHeader>
              <CardContent>
                {galleryMediaLoading ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <div className="text-3xl font-bold">
                    {galleryMediaData?.meta?.totalItems ?? 0}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
