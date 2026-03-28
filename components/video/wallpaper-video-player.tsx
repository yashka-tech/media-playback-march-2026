"use client";

import { useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import type { Media } from "@/lib/services/media";
import { mediaService } from "@/lib/services/media";

// Dynamically import ReactPlayer to avoid SSR issues
const ReactPlayerDynamic = dynamic(() => import("react-player"), {
  ssr: false,
});

interface WallpaperVideoPlayerProps {
  media: Media;
}

export function WallpaperVideoPlayer({
  media,
}: Readonly<WallpaperVideoPlayerProps>) {
  const playerRef = useRef<HTMLVideoElement | null>(null);

  // Direct backend URL (public or private with token in query)
  const src = mediaService.getFileUrl(media.id);

  const setPlayerRef = useCallback((player: HTMLVideoElement | null) => {
    if (!player) return;
    playerRef.current = player;
    
    // Set video properties for wallpaper
    player.loop = true;
    player.muted = true;
    player.playsInline = true;
  }, []);

  // Auto-play when video is ready
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    const handleCanPlay = () => {
      player.play().catch(() => {
        // Ignore autoplay errors
      });
    };
    
    player.addEventListener("canplay", handleCanPlay);
    
    // Try to play immediately if already loaded
    if (player.readyState >= 3) {
      player.play().catch(() => {
        // Ignore autoplay errors
      });
    }
    
    return () => {
      player.removeEventListener("canplay", handleCanPlay);
    };
  }, []);

  return (
    <div className="fixed inset-0 w-full h-full bg-black">
      <ReactPlayerDynamic
        ref={setPlayerRef}
        src={src}
        playing={true}
        loop={true}
        muted={true}
        volume={0}
        controls={false}
        pip={false}
        playsInline
        width="100%"
        height="100%"
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    </div>
  );
}
