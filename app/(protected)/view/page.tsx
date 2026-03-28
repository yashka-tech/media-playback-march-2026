"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { VideoPlayer } from "@/components/video/video-player";
import { WallpaperVideoPlayer } from "@/components/video/wallpaper-video-player";
import { StartModal } from "@/components/view/start-modal";
import {
  useMedia,
  useActiveSessionIdleMedia,
  mediaService,
} from "@/lib/services/media";
import type { Media } from "@/lib/services/media";
import { useRemoteVideoControl } from "@/lib/hooks/use-remote-video-control";
import { Loader2 } from "lucide-react";

const PLACEHOLDER_IMAGE_URL =
  "https://images.unsplash.com/photo-1499678329028-101435549a4e?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";

export default function ViewPage() {
  // Show modal on every page load - initialize to true
  const [showStartModal, setShowStartModal] = useState(true);
  const [currentMediaId, setCurrentMediaId] = useState<string | null>(null);
  
  // Fetch active session's idle media for idle screen
  const {
    idleMedia: idleScreenMedia,
    isLoading: isLoadingIdleMedia,
  } = useActiveSessionIdleMedia();
  const playerControlsRef = useRef<{
    play: () => void;
    pause: () => void;
    seek: (position: number) => void;
    setVolume: (volume: number) => void;
    mute: () => void;
    unmute: () => void;
    toggleFullscreen: () => void;
  } | null>(null);
  
  // Use refs to track current state for callbacks
  const currentMediaIdRef = useRef<string | null>(null);
  const mediaRef = useRef<Media | null>(null);

  const { data: media, isLoading } = useMedia(currentMediaId || "");

  // Keep refs in sync with state
  useEffect(() => {
    currentMediaIdRef.current = currentMediaId;
  }, [currentMediaId]);

  useEffect(() => {
    mediaRef.current = media || null;
  }, [media]);

  // Handle remote video control
  useRemoteVideoControl({
    onPlay: (receivedMediaId: string) => {
      const currentId = currentMediaIdRef.current;
      const currentMedia = mediaRef.current;
      
      if (receivedMediaId === currentId && currentMedia) {
        // Same media already loaded - just play it (for videos)
        if (currentMedia.type === "VIDEO" && playerControlsRef.current) {
          playerControlsRef.current.play();
        }
        // For images, they're already displayed, so no action needed
      } else {
        // Different media or not loaded yet - set the media ID to load it
        setCurrentMediaId(receivedMediaId);
        // Play will be handled once the media is loaded (for videos)
      }
    },
    onPause: () => {
      // Only pause if we have a video player
      const currentMedia = mediaRef.current;
      if (currentMedia?.type === "VIDEO" && playerControlsRef.current) {
        playerControlsRef.current.pause();
      }
    },
    onSeek: (position: number) => {
      // Only seek if we have a video player
      const currentMedia = mediaRef.current;
      if (currentMedia?.type === "VIDEO" && playerControlsRef.current) {
        playerControlsRef.current.seek(position);
      }
    },
    onVolume: (vol: number) => {
      // Only set volume if we have a video player
      const currentMedia = mediaRef.current;
      if (currentMedia?.type === "VIDEO" && playerControlsRef.current) {
        playerControlsRef.current.setVolume(vol);
      }
    },
    onMute: () => {
      // Only mute if we have a video player
      const currentMedia = mediaRef.current;
      if (currentMedia?.type === "VIDEO" && playerControlsRef.current) {
        playerControlsRef.current.mute();
      }
    },
    onUnmute: () => {
      // Only unmute if we have a video player
      const currentMedia = mediaRef.current;
      if (currentMedia?.type === "VIDEO" && playerControlsRef.current) {
        playerControlsRef.current.unmute();
      }
    },
    onToggleFullscreen: () => {
      // Fullscreen is not needed for viewer page, but we'll handle it gracefully
      // Only toggle fullscreen if we have a video player
      const currentMedia = mediaRef.current;
      if (currentMedia?.type === "VIDEO" && playerControlsRef.current) {
        playerControlsRef.current.toggleFullscreen();
      }
    },
    onNavigateBack: () => {
      // Clear the current media and show placeholder
      setCurrentMediaId(null);
      playerControlsRef.current?.pause();
    },
  });

  // Auto-play when media is loaded
  const handleControlRef = (controls: typeof playerControlsRef.current) => {
    playerControlsRef.current = controls;
  };

  // Auto-play when media is loaded and ready (only for VIDEO type)
  useEffect(() => {
    if (playerControlsRef.current && media?.type === "VIDEO") {
      // Small delay to ensure video element is ready
      const timer = setTimeout(() => {
        playerControlsRef.current?.play();
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [media]);

  const handleStart = () => {
    // Close modal on Start button click - this registers user interaction
    setShowStartModal(false);
  };

  // Show idle media or placeholder when no media is playing
  if (!currentMediaId) {
    // Show loading state while fetching idle media
    if (isLoadingIdleMedia) {
      return (
        <>
          <div className="fixed inset-0 w-full h-full bg-black flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
          <StartModal
            open={showStartModal}
            onOpenChange={setShowStartModal}
            onStart={handleStart}
          />
        </>
      );
    }

    // Show active session's idle media if available
    if (idleScreenMedia) {
      if (idleScreenMedia.type === "VIDEO") {
        return (
          <>
            <WallpaperVideoPlayer media={idleScreenMedia} />
            <StartModal
              open={showStartModal}
              onOpenChange={setShowStartModal}
              onStart={handleStart}
            />
          </>
        );
      } else {
        // Idle media is an image
        return (
          <>
            <div className="fixed inset-0 w-full h-full bg-black">
              <div className="relative w-full h-full">
                <Image
                  src={mediaService.getStreamUrl(idleScreenMedia.id)}
                  alt={idleScreenMedia.title}
                  fill
                  className="object-contain"
                  unoptimized
                  priority
                />
              </div>
            </div>
            <StartModal
              open={showStartModal}
              onOpenChange={setShowStartModal}
              onStart={handleStart}
            />
          </>
        );
      }
    }

    // Fallback to placeholder if no idle media is set
    return (
      <>
        <div className="fixed inset-0 w-full h-full">
          <Image
            src={PLACEHOLDER_IMAGE_URL}
            alt="Waiting for media"
            fill
            className="object-cover"
            unoptimized
            priority
          />
        </div>
        <StartModal
          open={showStartModal}
          onOpenChange={setShowStartModal}
          onStart={handleStart}
        />
      </>
    );
  }

  // Show loading state while fetching media
  if (isLoading || !media) {
    return (
      <>
        <div className="fixed inset-0 w-full h-full bg-black flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-white" />
        </div>
        <StartModal
          open={showStartModal}
          onOpenChange={setShowStartModal}
          onStart={handleStart}
        />
      </>
    );
  }

  // Render IMAGE type media edge-to-edge
  if (media.type === "IMAGE") {
    return (
      <>
        <div className="fixed inset-0 w-full h-full bg-black">
          <div className="relative w-full h-full">
            <Image
              src={mediaService.getStreamUrl(media.id)}
              alt={media.title}
              fill
              className="object-contain"
              unoptimized
              priority
            />
          </div>
        </div>
        <StartModal
          open={showStartModal}
          onOpenChange={setShowStartModal}
          onStart={handleStart}
        />
      </>
    );
  }

  // Render VIDEO type media edge-to-edge
  return (
    <>
      <div className="fixed inset-0 w-full h-full bg-black">
        <div className="w-full h-full">
          <VideoPlayer
            media={media}
            autoPlay={true}
            autoFullscreen={false}
            onControlRef={handleControlRef}
          />
        </div>
      </div>
      <StartModal
        open={showStartModal}
        onOpenChange={setShowStartModal}
        onStart={handleStart}
      />
    </>
  );
}
