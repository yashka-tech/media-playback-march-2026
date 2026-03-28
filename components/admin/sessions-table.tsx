"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { mediaService } from "@/lib/services/media";
import {
  useSessionList,
  useDeleteSession,
  useSetSessionActive,
} from "@/lib/services/sessions";
import type { Session } from "@/lib/services/sessions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, Pencil, Trash2 } from "lucide-react";

function LogoCell({ mediaId }: Readonly<{ mediaId: string | null }>) {
  if (!mediaId) return <span className="text-muted-foreground text-sm">—</span>;
  const url = mediaService.getFileUrl(mediaId);
  return (
    <div className="relative h-10 w-10 overflow-hidden rounded border bg-muted">
      <Image
        src={url}
        alt="Logo"
        fill
        className="object-contain"
        unoptimized
        sizes="40px"
      />
    </div>
  );
}

export function SessionsTable() {
  const router = useRouter();
  const { data, isLoading } = useSessionList({ limit: 1000 });
  const deleteSession = useDeleteSession();
  const setActive = useSetSessionActive();
  const [sessionToDelete, setSessionToDelete] = useState<Session | null>(null);

  const sessions = data?.items ?? [];

  const handleDeleteConfirm = async () => {
    if (!sessionToDelete) return;
    try {
      await deleteSession.mutateAsync(sessionToDelete.id);
      setSessionToDelete(null);
      router.push("/admin/sessions");
    } catch {
      // toast handled by mutation
    }
  };

  const handleToggleActive = (session: Session) => {
    setActive.mutate({
      id: session.id,
      data: { is_active: !session.is_active },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        No sessions yet. Create one to get started.
      </p>
    );
  }

  return (
    <>
      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-medium">Logo</th>
              <th className="px-4 py-3 font-medium">Background</th>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Active</th>
              <th className="px-4 py-3 font-medium">Created</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <tr
                key={session.id}
                className="border-b last:border-0 hover:bg-muted/30"
              >
                <td className="px-4 py-3">
                  <LogoCell mediaId={session.session_logo_media_id} />
                </td>
                <td className="px-4 py-3">
                  <LogoCell mediaId={session.app_background_media_id} />
                </td>
                <td className="px-4 py-3 font-medium">{session.name}</td>
                <td className="px-4 py-3">
                  <Button
                    variant={session.is_active ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleToggleActive(session)}
                    disabled={setActive.isPending}
                  >
                    {session.is_active ? "Active" : "Inactive"}
                  </Button>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {new Date(session.created_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() =>
                        router.push(`/admin/sessions/${session.id}`)
                      }
                      aria-label="Edit session"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setSessionToDelete(session)}
                      aria-label="Delete session"
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog
        open={!!sessionToDelete}
        onOpenChange={(open) => !open && setSessionToDelete(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete session</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{sessionToDelete?.name}
              &quot;? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setSessionToDelete(null)}
              disabled={deleteSession.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={deleteSession.isPending}
            >
              {deleteSession.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
