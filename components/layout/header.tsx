"use client";

import { useRouter } from "next/navigation";
import { LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/hooks/use-auth";
import { useLogout } from "@/lib/services/auth";

export function Header() {
  const router = useRouter();
  const { user } = useAuth();
  const logoutMutation = useLogout();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="w-full">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center">
            <div className="mr-4 flex">
              <button
                onClick={() => router.push("/gallery")}
                className="mr-6 flex items-center space-x-2 cursor-pointer transition-opacity hover:opacity-80"
              >
                <span className="font-bold text-xl">Media Playback</span>
              </button>
            </div>
            <div className="flex flex-1 items-center justify-between space-x-2">
              <nav className="flex items-center space-x-6">
                <button
                  onClick={() => router.push("/gallery")}
                  className="text-sm font-medium transition-colors hover:text-primary cursor-pointer"
                >
                  Gallery
                </button>
                {user?.role === "ADMIN" && (
                  <>
                    <button
                      onClick={() => router.push("/admin")}
                      className="text-sm font-medium transition-colors hover:text-primary cursor-pointer"
                    >
                      Admin
                    </button>
                    <button
                      onClick={() => router.push("/admin/upload")}
                      className="text-sm font-medium transition-colors hover:text-primary cursor-pointer"
                    >
                      Upload
                    </button>
                    <button
                      onClick={() => router.push("/admin/sessions")}
                      className="text-sm font-medium transition-colors hover:text-primary cursor-pointer"
                    >
                      Sessions
                    </button>
                  </>
                )}
              </nav>
              <div className="flex items-center space-x-2">
                <ThemeToggle />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="cursor-pointer"
                    >
                      <User className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">
                          {user?.email}
                        </p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user?.role}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
