"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import {
  Play,
  Image as ImageIcon,
  MoreVertical,
  Radio,
} from "lucide-react";
import type { Media } from "@/lib/services/media";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/hooks/use-auth";
import { useSocket } from "@/lib/hooks/use-socket";
import { useDeleteMedia } from "@/lib/services/media";
import { useToast } from "@/lib/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState } from "react";
import { RemoteControlModal } from "@/components/video/remote-control-modal";

interface MediaCardProps {
  media: Media;
}

export function MediaCard({ media }: Readonly<MediaCardProps>) {
  const router = useRouter();
  const { user } = useAuth();
  const { selectedUsers } = useSocket();
  const { toast } = useToast();
  const deleteMutation = useDeleteMedia();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showRemoteControlModal, setShowRemoteControlModal] = useState(false);

  const handleClick = () => {
    if (media.type === "VIDEO") {
      router.push(`/gallery/${media.id}`);
    } else {
      // For images, we could show a modal or navigate to a detail page
      // router.push(`/gallery/${media.id}`);
    }
  };

  const handleDelete = () => {
    deleteMutation.mutate({ id: media.id, hard: false });
    setShowDeleteDialog(false);
  };

  const handlePlayOnRemote = () => {
    if (selectedUsers.size === 0) {
      toast({
        title: "No clients selected",
        description:
          "Please select at least one remote client to play the media.",
        variant: "destructive",
      });
      return;
    }

    // Open the remote control modal (works for both videos and images)
    setShowRemoteControlModal(true);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <>
      <Card
        onClick={handleClick}
        className="group cursor-pointer overflow-hidden transition-shadow hover:shadow-lg"
      >
        <div className="relative aspect-video bg-muted">
          {media.type === "VIDEO" ? (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <Play className="h-12 w-12 text-white" />
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <ImageIcon className="h-12 w-12 text-muted-foreground" />
            </div>
          )}
          <div className="absolute top-2 left-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button variant="secondary" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlayOnRemote();
                  }}
                >
                  <Radio className="mr-2 h-4 w-4" />
                  Play on Remote
                </DropdownMenuItem>
                {user?.role === "ADMIN" && (
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowDeleteDialog(true);
                    }}
                    className="text-destructive"
                  >
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold line-clamp-1">{media.title}</h3>
          {media.description && (
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
              {media.description}
            </p>
          )}
          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
            <span className="rounded bg-secondary px-2 py-1">{media.type}</span>
            <span>{formatFileSize(media.size_bytes)}</span>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Media</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{media.title}&quot;? This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <RemoteControlModal
        mediaId={media.id}
        open={showRemoteControlModal}
        onOpenChange={setShowRemoteControlModal}
      />
    </>
  );
}
