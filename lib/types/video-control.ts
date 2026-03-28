export type VideoControlAction =
  | "play"
  | "pause"
  | "seek"
  | "volume"
  | "mute"
  | "unmute"
  | "navigate_back"
  | "toggle_fullscreen";

export interface VideoControlMessage {
  type: "VIDEO_CONTROL";
  mediaId: string;
  action: VideoControlAction;
  payload?: {
    position?: number; // For seek action (0-1 range)
    volume?: number; // For volume action (0-1 range)
  };
  timestamp: number;
}

export interface VideoControlCallback {
  onPlay: (mediaId: string) => void;
  onPause: () => void;
  onSeek: (position: number) => void;
  onVolume: (volume: number) => void;
  onMute: () => void;
  onUnmute: () => void;
  onToggleFullscreen: () => void;
  onNavigateBack?: () => void;
}
