"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import type { Media } from "@/lib/services/media";
import { mediaService } from "@/lib/services/media";

// Dynamically import ReactPlayer to avoid SSR issues
// ReactPlayer uses browser APIs (video elements, window, etc.) that don't exist during server-side rendering
// By setting ssr: false, we ensure it only renders on the client side
// This prevents "window is not defined" errors during server-side rendering
const ReactPlayerDynamic = dynamic(() => import("react-player"), {
  ssr: false,
});

interface VideoPlayerProps {
  media: Media;
  autoPlay?: boolean;
  autoFullscreen?: boolean;
  onControlRef?: (controls: {
    play: () => void;
    pause: () => void;
    seek: (position: number) => void;
    setVolume: (volume: number) => void;
    mute: () => void;
    unmute: () => void;
    toggleFullscreen: () => void;
  }) => void;
}

export function VideoPlayer({
  media,
  autoPlay = true,
  autoFullscreen = true,
  onControlRef,
}: Readonly<VideoPlayerProps>) {
  // react-player@3.x forwards ref to the underlying <video> element
  const playerRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const hideControlsTimerRef = useRef<number | null>(null);

  const [reloadKey, setReloadKey] = useState(0);
  const [playing, setPlaying] = useState(() => autoPlay);
  const [volume, setVolume] = useState(1);
  // Autoplay is often blocked unless muted. Start muted when autoPlay is enabled.
  const [muted, setMuted] = useState(() => autoPlay);
  const [played, setPlayed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [seeking, setSeeking] = useState(false);
  // Only used for fullscreen auto-hide behavior. When not fullscreen, controls are always visible.
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Direct backend URL with JWT in query for auth (video element cannot send headers)
  const src = mediaService.getFileUrl(media.id);

  const handlePlayPause = () => {
    setPlaying(!playing);
  };

  const handleVolumeChange = (value: number[]) => {
    setVolume(value[0]);
    setMuted(value[0] === 0);
  };

  const setPlayerRef = useCallback((player: HTMLVideoElement | null) => {
    if (!player) return;
    playerRef.current = player;
  }, []);

  const clearHideTimer = useCallback(() => {
    if (hideControlsTimerRef.current) {
      window.clearTimeout(hideControlsTimerRef.current);
      hideControlsTimerRef.current = null;
    }
  }, []);

  const scheduleHideControls = useCallback(() => {
    if (!isFullscreen) return;
    clearHideTimer();
    hideControlsTimerRef.current = window.setTimeout(() => {
      setShowControls(false);
    }, 2000);
  }, [clearHideTimer, isFullscreen]);

  const registerActivity = useCallback(() => {
    if (!isFullscreen) return;
    setShowControls(true);
    scheduleHideControls();
  }, [isFullscreen, scheduleHideControls]);

  // Track fullscreen + manage hide timer lifecycle
  useEffect(() => {
    const onFullscreenChange = () => {
      const nowFullscreen = !!document.fullscreenElement;
      setIsFullscreen(nowFullscreen);
      setShowControls(true);
      if (nowFullscreen) {
        // Start hiding after a short grace period.
        scheduleHideControls();
      } else {
        clearHideTimer();
      }
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      clearHideTimer();
    };
  }, [clearHideTimer, scheduleHideControls]);

  // Attempt fullscreen on mount if requested (may be blocked by browser without user gesture).
  useEffect(() => {
    if (!autoFullscreen) return;
    if (!containerRef.current) return;
    if (document.fullscreenElement) return;
    containerRef.current.requestFullscreen();
  }, [autoFullscreen]);

  const handleReady = useCallback(() => {
    setError(null);
  }, []);

  const handleError = useCallback((err: unknown) => {
    console.error("Video player error:", err);
    setError("Failed to load video. Please try again.");
    setPlaying(false);
  }, []);

  const handleStart = useCallback(() => {
    // no-op (kept for parity / debug)
  }, []);

  const handleDurationChange = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    if (!Number.isFinite(player.duration) || player.duration <= 0) return;
    setDuration(player.duration);
  }, []);

  const handleLoadedMetadata = useCallback(() => {
    // This is the most reliable signal that the browser actually parsed the media
    handleDurationChange();
    setError(null);
  }, [handleDurationChange]);

  const handleCanPlay = useCallback(() => {
    setError(null);
  }, []);

  const handleWaiting = useCallback(() => {
    // no-op (buffering indicator removed)
  }, []);

  const handlePlayingEvent = useCallback(() => {
    setError(null);
  }, []);

  const handleTimeUpdate = useCallback(() => {
    const player = playerRef.current;
    if (!player || seeking) return;
    if (!Number.isFinite(player.currentTime)) return;

    const dur = Number.isFinite(player.duration) ? player.duration : duration;
    if (!dur || dur <= 0) return;
    setPlayed(player.currentTime / dur);
  }, [duration, seeking]);

  const handleFullscreen = () => {
    if (!containerRef.current) return;

    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      containerRef.current.requestFullscreen();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Expose control methods for remote control
  useEffect(() => {
    if (!onControlRef) return;

    onControlRef({
      play: () => {
        setPlaying(true);
      },
      pause: () => setPlaying(false),
      seek: (position: number) => {
        const player = playerRef.current;
        if (player && Number.isFinite(player.duration) && player.duration > 0) {
          player.currentTime = position * player.duration;
          setPlayed(position);
        }
      },
      setVolume: (vol: number) => {
        setVolume(vol);
        setMuted(vol === 0);
      },
      mute: () => setMuted(true),
      unmute: () => setMuted(false),
      toggleFullscreen: () => {
        handleFullscreen();
      },
    });
  }, [onControlRef, duration]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-black overflow-hidden"
      onMouseMove={registerActivity}
      onMouseDown={registerActivity}
      onKeyDown={registerActivity}
      onTouchStart={registerActivity}
      onClick={(e) => {
        // If the click is on controls, don't toggle playback.
        if (
          controlsRef.current &&
          e.target instanceof Node &&
          controlsRef.current.contains(e.target)
        ) {
          return;
        }

        handlePlayPause();
      }}
    >
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-10">
          <div className="text-center p-4">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-2" />
            <p className="text-white text-sm">{error}</p>
            <Button
              onClick={() => {
                setError(null);
                setPlaying(false);
                setReloadKey((k) => k + 1);
              }}
              className="mt-4"
              variant="outline"
            >
              Retry
            </Button>
          </div>
        </div>
      )}

      <ReactPlayerDynamic
        // Ensure the underlying <video> remounts if the source changes
        key={`${src}:${reloadKey}`}
        ref={setPlayerRef}
        src={src}
        playing={playing}
        volume={volume}
        muted={muted}
        playbackRate={playbackRate}
        onLoadStart={() => {
          setError(null);
          setPlayed(0);
          setDuration(0);
          setSeeking(false);
        }}
        onReady={handleReady}
        onStart={handleStart}
        onError={handleError}
        onLoadedMetadata={handleLoadedMetadata}
        onCanPlay={handleCanPlay}
        onWaiting={handleWaiting}
        onPlaying={handlePlayingEvent}
        onTimeUpdate={handleTimeUpdate}
        onDurationChange={handleDurationChange}
        controls={false}
        pip={false}
        playsInline
        preload="metadata"
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
      />

      {(!isFullscreen || showControls) && (
        <div
          ref={controlsRef}
          className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/80 to-transparent p-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-2">
            <Slider
              value={[played]}
              max={1}
              step={0.001}
              onValueChange={(value) => {
                setSeeking(true);
                setPlayed(value[0]);
              }}
              onValueCommit={(value) => {
                const player = playerRef.current;
                const v = value[0];
                if (
                  player &&
                  Number.isFinite(player.duration) &&
                  player.duration > 0
                ) {
                  player.currentTime = v * player.duration;
                }
                setSeeking(false);
              }}
              className="w-full"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={handlePlayPause}
                className="text-white hover:text-white"
              >
                {playing ? (
                  <Pause className="h-5 w-5" />
                ) : (
                  <Play className="h-5 w-5" />
                )}
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMuted(!muted)}
                  className="text-white hover:text-white"
                >
                  {muted ? (
                    <VolumeX className="h-5 w-5" />
                  ) : (
                    <Volume2 className="h-5 w-5" />
                  )}
                </Button>
                <div className="w-24">
                  <Slider
                    value={[muted ? 0 : volume]}
                    max={1}
                    step={0.01}
                    onValueChange={handleVolumeChange}
                  />
                </div>
              </div>

              <div className="text-sm text-white">
                {formatTime(played * duration)} / {formatTime(duration)}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={playbackRate}
                onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                className="bg-black/50 text-white rounded px-2 py-1 text-sm"
              >
                <option value={0.5}>0.5x</option>
                <option value={0.75}>0.75x</option>
                <option value={1}>1x</option>
                <option value={1.25}>1.25x</option>
                <option value={1.5}>1.5x</option>
                <option value={2}>2x</option>
              </select>

              <Button
                variant="ghost"
                size="icon"
                onClick={handleFullscreen}
                className="text-white hover:text-white"
              >
                <Maximize className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
