"use client";

import { useParams, useRouter } from "next/navigation";
import { useRef } from "react";
import Image from "next/image";
import { MainLayout } from "@/components/layout/main-layout";
import { VideoPlayer } from "@/components/video/video-player";
import { useMedia, mediaService } from "@/lib/services/media";
import { useRemoteVideoControl } from "@/lib/hooks/use-remote-video-control";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function MediaPlayerPage() {
  const params = useParams();
  const router = useRouter();
  const mediaId = params.id as string;
  const containerRef = useRef<HTMLDivElement>(null);
  const playerControlsRef = useRef<{
    play: () => void;
    pause: () => void;
    seek: (position: number) => void;
    setVolume: (volume: number) => void;
    mute: () => void;
    unmute: () => void;
    toggleFullscreen: () => void;
  } | null>(null);

  const { data: media, isLoading, error } = useMedia(mediaId);

  // Handle remote video control
  useRemoteVideoControl({
    onPlay: (receivedMediaId: string) => {
      if (receivedMediaId === mediaId) {
        // Same video - just play
        playerControlsRef.current?.play();
        // Request fullscreen
        // Note: This may fail due to browser security policies requiring user gesture
        if (containerRef.current && !document.fullscreenElement) {
          containerRef.current.requestFullscreen().catch((err) => {
            // Silently handle permission errors - browser blocks non-gesture fullscreen
            // This is expected behavior and not a real error
            if (err.name !== "NotAllowedError") {
              // Only log unexpected errors
              console.warn("Fullscreen request failed:", err);
            }
          });
        }
      } else {
        // Different video - navigate to it
        router.push(`/gallery/${receivedMediaId}`);
      }
    },
    onPause: () => {
      playerControlsRef.current?.pause();
    },
    onSeek: (position: number) => {
      playerControlsRef.current?.seek(position);
    },
    onVolume: (vol: number) => {
      playerControlsRef.current?.setVolume(vol);
    },
    onMute: () => {
      playerControlsRef.current?.mute();
    },
    onUnmute: () => {
      // Unmute directly without confirmation
      playerControlsRef.current?.unmute();
    },
    onToggleFullscreen: () => {
      // Use the video player's toggleFullscreen method
      playerControlsRef.current?.toggleFullscreen();
    },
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

  if (error || !media) {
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
                  {error instanceof Error ? error.message : "Media not found"}
                </p>
                <Button
                  onClick={() => router.push("/gallery")}
                  className="mt-4"
                >
                  Back to Gallery
                </Button>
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
          <Button
            variant="ghost"
            onClick={() => router.push("/gallery")}
            className="mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Gallery
          </Button>

          <div className="space-y-6">
            <div
              ref={containerRef}
              data-video-container
              className="aspect-video w-full"
            >
              {media.type === "VIDEO" ? (
                <VideoPlayer
                  media={media}
                  onControlRef={(controls) => {
                    playerControlsRef.current = controls;
                  }}
                />
              ) : (
                <div className="relative flex h-full items-center justify-center bg-muted overflow-hidden">
                  <Image
                    src={mediaService.getStreamUrl(media.id)}
                    alt={media.title}
                    fill
                    className="object-contain"
                    unoptimized
                  />
                </div>
              )}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>{media.title}</CardTitle>
                {media.description && (
                  <CardDescription>{media.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <div>
                    <span className="font-medium">Type:</span> {media.type}
                  </div>
                  <div>
                    <span className="font-medium">Size:</span>{" "}
                    {(media.size_bytes / (1024 * 1024)).toFixed(2)} MB
                  </div>
                  <div>
                    <span className="font-medium">Uploaded:</span>{" "}
                    {new Date(media.created_at).toLocaleDateString()}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
