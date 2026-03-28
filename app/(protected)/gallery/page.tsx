"use client";

import { useState } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { MediaGrid } from "@/components/gallery/media-grid";
import { MediaFilters } from "@/components/gallery/media-filters";
import { Pagination } from "@/components/gallery/pagination";
import { useMediaList } from "@/lib/services/media";
import { useRemoteVideoControl } from "@/lib/hooks/use-remote-video-control";
import type { MediaType } from "@/lib/services/media";
import { Loader2 } from "lucide-react";
import { ConnectedUsersCard } from "@/components/socket/connected-users-card";

export default function GalleryPage() {
  const [page, setPage] = useState(1);
  const [type, setType] = useState<MediaType | undefined>(undefined);
  const [sectorIds, setSectorIds] = useState<string[]>([]);
  const [fieldOfPlayIds, setFieldOfPlayIds] = useState<string[]>([]);

  // Handle remote video control commands (for receiving play commands)
  useRemoteVideoControl({});

  const { data, isLoading, error } = useMediaList({
    page,
    limit: 20,
    type,
    purpose: "MEDIA_PLAYER",
    sector_ids: sectorIds.length > 0 ? sectorIds : undefined,
    field_of_play_ids:
      fieldOfPlayIds.length > 0 ? fieldOfPlayIds : undefined,
  });

  if (isLoading) {
    return (
      <MainLayout>
        <div className="w-full">
          <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center min-h-[400px]">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <div className="w-full">
          <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <p className="text-lg font-semibold text-destructive">
                  Error loading media
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  {error instanceof Error ? error.message : "Unknown error"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="w-full">
        <div className="w-full px-4 py-8 sm:px-6 lg:px-8">
          {/* Connected Users Card */}
          <div className="mb-6">
            <ConnectedUsersCard />
          </div>

          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-3xl font-bold">Gallery</h1>
          </div>

          <div className="mb-6">
            <MediaFilters
              type={type}
              onTypeChange={setType}
              sectorIds={sectorIds}
              fieldOfPlayIds={fieldOfPlayIds}
              onSectorIdsChange={setSectorIds}
              onFieldOfPlayIdsChange={setFieldOfPlayIds}
            />
          </div>

          <MediaGrid media={data?.items ?? []} />

          {data?.items?.length === 0 && (
            <div className="mt-8 text-center text-muted-foreground">
              <p>No media items found. Try adjusting your filters.</p>
            </div>
          )}

          {(data?.meta?.totalPages ?? 0) > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={page}
                totalPages={data?.meta?.totalPages ?? 1}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
