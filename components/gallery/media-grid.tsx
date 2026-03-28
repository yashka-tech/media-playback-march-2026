"use client";

import { MediaCard } from "@/components/common/media-card";
import type { Media } from "@/lib/services/media";

interface MediaGridProps {
  media: Media[];
}

export function MediaGrid({ media }: Readonly<MediaGridProps>) {
  if (media.length === 0) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-semibold">No media found</p>
          <p className="text-sm text-muted-foreground mt-2">
            Upload some media to get started
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
      {media.map((item) => (
        <MediaCard key={item.id} media={item} />
      ))}
    </div>
  );
}
