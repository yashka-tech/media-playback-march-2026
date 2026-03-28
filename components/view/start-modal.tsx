"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/lib/services/auth";
import { LogOut } from "lucide-react";

interface StartModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStart: () => void;
}

export function StartModal({
  open,
  onOpenChange,
  onStart,
}: Readonly<StartModalProps>) {
  const logoutMutation = useLogout();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ready to View</DialogTitle>
          <DialogDescription>
            Click Start to begin viewing media. This action registers your
            interaction with the browser.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
          <Button
            variant="outline"
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
            className="w-full sm:w-auto"
          >
            {logoutMutation.isPending ? (
              <span className="flex items-center gap-2">
                <LogOut className="h-4 w-4 animate-pulse" />
                Logging out...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <LogOut className="h-4 w-4" />
                Logout
              </span>
            )}
          </Button>
          <Button onClick={onStart} className="w-full sm:w-auto">
            Start
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
