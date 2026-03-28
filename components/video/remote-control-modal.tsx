"use client";

import { useState, useEffect, startTransition } from "react";
import { useSocket } from "@/lib/hooks/use-socket";
import { useToast } from "@/lib/hooks/use-toast";
import { useMedia } from "@/lib/services/media";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  SkipForward,
  Maximize,
  Minimize,
} from "lucide-react";

interface RemoteControlModalProps {
  mediaId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RemoteControlModal({
  mediaId,
  open,
  onOpenChange,
}: Readonly<RemoteControlModalProps>) {
  const { data: media } = useMedia(mediaId);
  const { sendMessage, selectedUsers } = useSocket();
  const { toast } = useToast();
  const [isPlaying, setIsPlaying] = useState(false);
  const [played, setPlayed] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(true); // Default to muted
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      startTransition(() => {
        setIsPlaying(false);
        setPlayed(0);
        setVolume(1);
        setIsMuted(true); // Default to muted
        setIsFullscreen(false);
      });
    }
  }, [open]);

  const handlePlay = () => {
    if (selectedUsers.size === 0) {
      toast({
        title: "No clients selected",
        description: "Please select at least one remote client.",
        variant: "destructive",
      });
      return;
    }

    sendMessage({
      type: "VIDEO_CONTROL",
      mediaId: mediaId,
      action: "play",
      timestamp: Date.now(),
    });

    setIsPlaying(true);
    toast({
      title: "Playing on remote clients",
      description: `Sending play command to ${selectedUsers.size} client${selectedUsers.size === 1 ? "" : "s"}.`,
    });
  };

  const handlePause = () => {
    if (selectedUsers.size === 0) {
      toast({
        title: "No clients selected",
        description: "Please select at least one remote client.",
        variant: "destructive",
      });
      return;
    }

    sendMessage({
      type: "VIDEO_CONTROL",
      mediaId: mediaId,
      action: "pause",
      timestamp: Date.now(),
    });

    setIsPlaying(false);
    toast({
      title: "Paused on remote clients",
      description: `Sending pause command to ${selectedUsers.size} client${selectedUsers.size === 1 ? "" : "s"}.`,
    });
  };

  const handleSeek = (position: number) => {
    if (selectedUsers.size === 0) {
      toast({
        title: "No clients selected",
        description: "Please select at least one remote client.",
        variant: "destructive",
      });
      return;
    }

    sendMessage({
      type: "VIDEO_CONTROL",
      mediaId: mediaId,
      action: "seek",
      payload: { position },
      timestamp: Date.now(),
    });

    setPlayed(position);
    toast({
      title: "Seeking on remote clients",
      description: `Sending seek command to ${selectedUsers.size} client${selectedUsers.size === 1 ? "" : "s"}.`,
    });
  };

  const handleVolume = (vol: number) => {
    if (selectedUsers.size === 0) {
      toast({
        title: "No clients selected",
        description: "Please select at least one remote client.",
        variant: "destructive",
      });
      return;
    }

    sendMessage({
      type: "VIDEO_CONTROL",
      mediaId: mediaId,
      action: "volume",
      payload: { volume: vol },
      timestamp: Date.now(),
    });

    setVolume(vol);
    setIsMuted(vol === 0);
    toast({
      title: "Volume changed on remote clients",
      description: `Setting volume to ${Math.round(vol * 100)}% on ${selectedUsers.size} client${selectedUsers.size === 1 ? "" : "s"}.`,
    });
  };

  const handleMute = () => {
    if (selectedUsers.size === 0) {
      toast({
        title: "No clients selected",
        description: "Please select at least one remote client.",
        variant: "destructive",
      });
      return;
    }

    sendMessage({
      type: "VIDEO_CONTROL",
      mediaId: mediaId,
      action: "mute",
      timestamp: Date.now(),
    });

    setIsMuted(true);
    toast({
      title: "Muted on remote clients",
      description: `Sending mute command to ${selectedUsers.size} client${selectedUsers.size === 1 ? "" : "s"}.`,
    });
  };

  const handleUnmute = () => {
    if (selectedUsers.size === 0) {
      toast({
        title: "No clients selected",
        description: "Please select at least one remote client.",
        variant: "destructive",
      });
      return;
    }

    sendMessage({
      type: "VIDEO_CONTROL",
      mediaId: mediaId,
      action: "unmute",
      timestamp: Date.now(),
    });

    setIsMuted(false);
    toast({
      title: "Unmuted on remote clients",
      description: `Sending unmute command to ${selectedUsers.size} client${selectedUsers.size === 1 ? "" : "s"}.`,
    });
  };

  const handleToggleFullscreen = () => {
    if (selectedUsers.size === 0) {
      toast({
        title: "No clients selected",
        description: "Please select at least one remote client.",
        variant: "destructive",
      });
      return;
    }

    sendMessage({
      type: "VIDEO_CONTROL",
      mediaId: mediaId,
      action: "toggle_fullscreen",
      timestamp: Date.now(),
    });

    setIsFullscreen(!isFullscreen);
    toast({
      title: "Toggling fullscreen on remote clients",
      description: `Sending fullscreen toggle to ${selectedUsers.size} client${selectedUsers.size === 1 ? "" : "s"}.`,
    });
  };

  if (!media) {
    return null;
  }

  const handleClose = () => {
    // Send command to remote clients to navigate back to gallery
    if (selectedUsers.size > 0) {
      sendMessage({
        type: "VIDEO_CONTROL",
        mediaId: mediaId,
        action: "navigate_back",
        timestamp: Date.now(),
      });
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="sm:max-w-[500px]"
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>Remote Control - {media.title}</DialogTitle>
          <DialogDescription>
            Control playback on {selectedUsers.size} selected client
            {selectedUsers.size === 1 ? "" : "s"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Play/Pause Controls - Works for both VIDEO and IMAGE */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={isPlaying ? handlePause : handlePlay}
              disabled={selectedUsers.size === 0}
              className="h-10 w-10"
            >
              {isPlaying ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5" />
              )}
            </Button>
            <span className="text-sm text-muted-foreground">
              {media.type === "VIDEO"
                ? isPlaying
                  ? "Playing"
                  : "Paused"
                : isPlaying
                  ? "Displaying"
                  : "Not Displaying"}
            </span>
          </div>

          {/* Video-specific controls - Only show for VIDEO type */}
          {media.type === "VIDEO" && (
            <>
              {/* Seek Control */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Position</span>
                  <span className="font-medium">
                    {Math.round(played * 100)}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Slider
                    value={[played]}
                    max={1}
                    step={0.01}
                    onValueChange={(value) => handleSeek(value[0])}
                    className="flex-1"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleSeek(Math.min(played + 0.1, 1))}
                    disabled={selectedUsers.size === 0}
                  >
                    <SkipForward className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Volume Control */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Volume</span>
                  <span className="font-medium">
                    {Math.round(volume * 100)}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={isMuted ? handleUnmute : handleMute}
                    disabled={selectedUsers.size === 0}
                  >
                    {isMuted ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </Button>
                  <Slider
                    value={[isMuted ? 0 : volume]}
                    max={1}
                    step={0.01}
                    onValueChange={(value) => handleVolume(value[0])}
                    className="flex-1"
                  />
                </div>
              </div>

              {/* Fullscreen Toggle */}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleToggleFullscreen}
                  disabled={selectedUsers.size === 0}
                  className="h-10 w-10"
                >
                  {isFullscreen ? (
                    <Minimize className="h-5 w-5" />
                  ) : (
                    <Maximize className="h-5 w-5" />
                  )}
                </Button>
                <span className="text-sm text-muted-foreground">
                  {isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                </span>
              </div>
            </>
          )}

          {/* For images, only show fullscreen toggle */}
          {media.type === "IMAGE" && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={handleToggleFullscreen}
                disabled={selectedUsers.size === 0}
                className="h-10 w-10"
              >
                {isFullscreen ? (
                  <Minimize className="h-5 w-5" />
                ) : (
                  <Maximize className="h-5 w-5" />
                )}
              </Button>
              <span className="text-sm text-muted-foreground">
                {isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
              </span>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
