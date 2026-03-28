"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSocket } from "@/lib/hooks/use-socket";
import type {
  VideoControlMessage,
  VideoControlCallback,
} from "@/lib/types/video-control";

export function useRemoteVideoControl(
  callbacks: Partial<VideoControlCallback>
) {
  const { onVideoControl } = useSocket();
  const router = useRouter();
  const callbacksRef = useRef(callbacks);

  // Keep callbacks ref updated
  useEffect(() => {
    callbacksRef.current = callbacks;
  }, [callbacks]);

  useEffect(() => {
    const unsubscribe = onVideoControl((message: VideoControlMessage) => {
      const { action, mediaId, payload } = message;

      switch (action) {
        case "play":
          if (callbacksRef.current.onPlay) {
            callbacksRef.current.onPlay(mediaId);
          } else {
            // Default behavior: navigate to video page and request fullscreen
            router.push(`/gallery/${mediaId}`);
            // Request fullscreen after navigation (with a small delay)
            // Note: This may fail due to browser security policies requiring user gesture
            setTimeout(() => {
              const container = document.querySelector(
                "[data-video-container]"
              );
              if (container && !document.fullscreenElement) {
                (container as HTMLElement).requestFullscreen().catch((err) => {
                  // Silently handle permission errors - browser blocks non-gesture fullscreen
                  // This is expected behavior and not a real error
                  if (err.name !== "NotAllowedError") {
                    // Only log unexpected errors
                    console.warn("Fullscreen request failed:", err);
                  }
                });
              }
            }, 500);
          }
          break;
        case "navigate_back":
          if (callbacksRef.current.onNavigateBack) {
            callbacksRef.current.onNavigateBack();
          } else {
            // Default behavior: navigate back to gallery
            router.push("/gallery");
          }
          break;
        case "pause":
          callbacksRef.current.onPause?.();
          break;
        case "seek":
          if (payload?.position !== undefined) {
            callbacksRef.current.onSeek?.(payload.position);
          }
          break;
        case "volume":
          if (payload?.volume !== undefined) {
            callbacksRef.current.onVolume?.(payload.volume);
          }
          break;
        case "mute":
          callbacksRef.current.onMute?.();
          break;
        case "unmute":
          callbacksRef.current.onUnmute?.();
          break;
        case "toggle_fullscreen":
          if (callbacksRef.current.onToggleFullscreen) {
            callbacksRef.current.onToggleFullscreen();
          } else {
            // Fallback: Toggle fullscreen on the video container
            if (document.fullscreenElement) {
              document.exitFullscreen().catch(() => {
                // Ignore errors
              });
            } else {
              const container = document.querySelector(
                "[data-video-container]"
              );
              if (container) {
                (container as HTMLElement).requestFullscreen().catch(() => {
                  // Browser may block fullscreen without user gesture
                });
              }
            }
          }
          break;
      }
    });

    return unsubscribe;
  }, [onVideoControl, router]);
}
