"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { mediaService, useMediaList } from "@/lib/services/media";
import {
  useCreateSession,
  useUpdateSession,
  useDeleteSession,
} from "@/lib/services/sessions";
import type { Session } from "@/lib/services/sessions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DeleteSessionDialog } from "@/components/admin/delete-session-dialog";
import { Loader2, Trash2, X } from "lucide-react";
import { toast } from "@/lib/hooks/use-toast";

const ACCEPT_IMAGE = "image/*";
const ACCEPT_IDLE = "image/*,video/*";
/** Sentinel value for "None" in media Selects (Radix disallows empty string). */
const MEDIA_SELECT_NONE = "__none__";

async function uploadIdleMediaFile(file: File, sessionName: string) {
  const type = file.type.startsWith("video/") ? "VIDEO" : "IMAGE";
  const uploaded = await mediaService.uploadMedia({
    file,
    title: `Idle media: ${sessionName}`,
    type,
    purpose: "WALLPAPER",
  });
  return uploaded.id;
}

async function uploadAppBackgroundFile(file: File, sessionName: string) {
  const uploaded = await mediaService.uploadMedia({
    file,
    title: `App background: ${sessionName}`,
    type: "IMAGE",
    purpose: "WALLPAPER",
  });
  return uploaded.id;
}

export interface SessionFormProps {
  sessionId?: string;
  session?: Session | null;
  initialName?: string;
  initialIsActive?: boolean;
}

export function SessionForm({
  sessionId,
  session,
  initialName = "",
  initialIsActive = false,
}: Readonly<SessionFormProps>) {
  const router = useRouter();
  const isEdit = !!sessionId && !!session;
  const createSession = useCreateSession();
  const updateSession = useUpdateSession();
  const deleteSession = useDeleteSession();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [name, setName] = useState(initialName);
  const [isActive, setIsActive] = useState(initialIsActive);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [idleMediaId, setIdleMediaId] = useState<string | null>(
    session?.idle_media_id ?? null,
  );
  const [idleMediaFile, setIdleMediaFile] = useState<File | null>(null);
  const [appBackgroundMediaId, setAppBackgroundMediaId] = useState<
    string | null
  >(session?.app_background_media_id ?? null);
  const [appBackgroundFile, setAppBackgroundFile] = useState<File | null>(null);

  const { data: wallpaperMediaData } = useMediaList({
    purpose: "WALLPAPER",
    limit: 50,
  });
  const wallpaperMediaItems = wallpaperMediaData?.items ?? [];

  const currentLogoId = session?.session_logo_media_id ?? null;
  const showCurrentLogo = isEdit && currentLogoId && !logoFile;
  const resolvedIdleMediaId = idleMediaFile ? null : idleMediaId;
  const resolvedAppBackgroundId = appBackgroundFile
    ? null
    : appBackgroundMediaId;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      let finalIdleMediaId: string | null = resolvedIdleMediaId;
      if (idleMediaFile) {
        finalIdleMediaId = await uploadIdleMediaFile(idleMediaFile, name);
      }

      let finalAppBackgroundId: string | null = resolvedAppBackgroundId;
      if (appBackgroundFile) {
        finalAppBackgroundId = await uploadAppBackgroundFile(
          appBackgroundFile,
          name,
        );
      }

      if (isEdit && session) {
        let newLogoId: string | null = currentLogoId;
        if (logoFile) {
          if (currentLogoId) {
            await mediaService.deleteMedia(currentLogoId, true);
          }
          const uploaded = await mediaService.uploadMedia({
            file: logoFile,
            title: `Session logo: ${name}`,
            type: "IMAGE",
          });
          newLogoId = uploaded.id;
        }
        await updateSession.mutateAsync({
          id: session.id,
          data: {
            name: name.trim(),
            session_logo_media_id: newLogoId,
            idle_media_id: finalIdleMediaId,
            app_background_media_id: finalAppBackgroundId,
            is_active: isActive,
          },
        });
        router.push("/admin/sessions");
      } else {
        if (!logoFile) return;
        const uploaded = await mediaService.uploadMedia({
          file: logoFile,
          title: `Session logo: ${name}`,
          type: "IMAGE",
        });
        await createSession.mutateAsync({
          name: name.trim(),
          session_logo_media_id: uploaded.id,
          idle_media_id: finalIdleMediaId,
          app_background_media_id: finalAppBackgroundId,
          is_active: isActive,
        });
        router.push("/admin/sessions");
      }
    } catch (error) {
      console.error("Failed to create session: ", error);
      toast({
        title: "Error",
        description: isEdit
          ? "Failed to save session. Please try again."
          : "Failed to create session. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!isEdit || !session) return;
    try {
      await deleteSession.mutateAsync(session.id);
      setDeleteDialogOpen(false);
      router.push("/admin/sessions");
    } catch (error) {
      console.error("Failed to delete session: ", error);
      toast({
        title: "Error",
        description: "Failed to delete session. Please try again.",
        variant: "destructive",
      });
    }
  };

  const isPending = createSession.isPending || updateSession.isPending;
  const isDeletePending = deleteSession.isPending;

  const submitButtonLabel = isEdit ? "Save changes" : "Create session";

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{isEdit ? "Edit session" : "Create session"}</CardTitle>
          <CardDescription>
            {isEdit
              ? "Update session name, logo, idle media for the web viewer, background image for the mobile app, and active status."
              : "Create a session with name and logo. Optionally add idle media for the web viewer and a background image for the mobile app."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium">
                Name
              </label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Morning briefing"
                required
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="idle-media-select"
                className="text-sm font-medium"
              >
                Idle media
              </label>
              <p className="text-xs text-muted-foreground">
                Shown on the web viewer when no content is playing. Upload a new
                file or pick existing wallpaper media.
              </p>
              {(resolvedIdleMediaId || idleMediaFile) && (
                <div className="flex items-center gap-2">
                  {resolvedIdleMediaId && !idleMediaFile && (
                    <div className="flex items-center gap-2 rounded border bg-muted p-2">
                      <div className="relative h-12 w-20 overflow-hidden rounded bg-black">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={mediaService.getFileUrl(resolvedIdleMediaId)}
                          alt="Idle media"
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <span className="text-sm">Current idle media</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => {
                          setIdleMediaId(null);
                          setIdleMediaFile(null);
                        }}
                        aria-label="Clear idle media"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                  {idleMediaFile && (
                    <div className="flex items-center gap-2 rounded border bg-muted px-2 py-1 text-sm">
                      <span className="truncate">{idleMediaFile.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 shrink-0"
                        onClick={() => setIdleMediaFile(null)}
                        aria-label="Clear file"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <Select
                  value={resolvedIdleMediaId ?? MEDIA_SELECT_NONE}
                  onValueChange={(v) => {
                    setIdleMediaId(v === MEDIA_SELECT_NONE ? null : v);
                    setIdleMediaFile(null);
                  }}
                >
                  <SelectTrigger id="idle-media-select" className="w-[220px]">
                    <SelectValue placeholder="Choose existing wallpaper media" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={MEDIA_SELECT_NONE}>None</SelectItem>
                    {wallpaperMediaItems.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.title} ({m.type})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-1">
                  <Input
                    type="file"
                    accept={ACCEPT_IDLE}
                    className="max-w-[200px]"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setIdleMediaFile(file);
                        setIdleMediaId(null);
                      }
                    }}
                  />
                  <span className="text-xs text-muted-foreground">
                    Or upload new
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="app-background-select"
                className="text-sm font-medium"
              >
                Mobile app background
              </label>
              <p className="text-xs text-muted-foreground">
                Background image for the native mobile app only; Images
                only—choose existing wallpaper media or upload a new image.
              </p>
              {(resolvedAppBackgroundId || appBackgroundFile) && (
                <div className="flex items-center gap-2">
                  {resolvedAppBackgroundId && !appBackgroundFile && (
                    <div className="flex items-center gap-2 rounded border bg-muted p-2">
                      <div className="relative h-12 w-20 overflow-hidden rounded bg-black">
                        <Image
                          src={mediaService.getFileUrl(resolvedAppBackgroundId)}
                          alt="App background"
                          fill
                          className="object-cover"
                          unoptimized
                          sizes="80px"
                        />
                      </div>
                      <span className="text-sm">Current background</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => {
                          setAppBackgroundMediaId(null);
                          setAppBackgroundFile(null);
                        }}
                        aria-label="Clear app background"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                  {appBackgroundFile && (
                    <div className="flex items-center gap-2 rounded border bg-muted px-2 py-1 text-sm">
                      <span className="truncate">{appBackgroundFile.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 shrink-0"
                        onClick={() => setAppBackgroundFile(null)}
                        aria-label="Clear file"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <Select
                  value={resolvedAppBackgroundId ?? MEDIA_SELECT_NONE}
                  onValueChange={(v) => {
                    setAppBackgroundMediaId(v === MEDIA_SELECT_NONE ? null : v);
                    setAppBackgroundFile(null);
                  }}
                >
                  <SelectTrigger
                    id="app-background-select"
                    className="w-[220px]"
                  >
                    <SelectValue placeholder="Choose existing wallpaper media" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={MEDIA_SELECT_NONE}>None</SelectItem>
                    {wallpaperMediaItems.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.title} ({m.type})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-1">
                  <Input
                    type="file"
                    accept={ACCEPT_IMAGE}
                    className="max-w-[200px]"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setAppBackgroundFile(file);
                        setAppBackgroundMediaId(null);
                      }
                    }}
                  />
                  <span className="text-xs text-muted-foreground">
                    Or upload new
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Logo {isEdit ? "(optional – replace)" : ""}
              </label>
              {showCurrentLogo && currentLogoId && (
                <div className="flex items-center gap-3">
                  <div className="relative h-16 w-16 overflow-hidden rounded border bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={mediaService.getFileUrl(currentLogoId)}
                      alt="Current logo"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <span className="text-sm text-muted-foreground">
                    Current logo
                  </span>
                </div>
              )}
              <Input
                type="file"
                accept={ACCEPT_IMAGE}
                onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
              />
              {!isEdit && (
                <p className="text-xs text-muted-foreground">
                  Upload an image for the session logo (required for new
                  sessions).
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_active"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-input"
                aria-label="Active"
              />
              <label htmlFor="is_active" className="text-sm font-medium">
                Active
              </label>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button
                type="submit"
                disabled={isPending || (!isEdit && !logoFile)}
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  submitButtonLabel
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/admin/sessions")}
                disabled={isPending}
              >
                Cancel
              </Button>
              {isEdit && session && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => setDeleteDialogOpen(true)}
                  disabled={isPending || isDeletePending}
                  className="ml-auto"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete session
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
      {isEdit && session && (
        <DeleteSessionDialog
          sessionName={session.name}
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          onConfirm={handleDeleteConfirm}
          isPending={isDeletePending}
        />
      )}
    </>
  );
}
