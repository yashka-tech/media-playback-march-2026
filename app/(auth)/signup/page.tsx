"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SignupForm } from "@/components/auth/signup-form";
import { useAuth } from "@/lib/hooks/use-auth";
import { UserRole } from "@/lib/services/auth";

export default function SignupPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, user } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      // Redirect VIEWER role users to /view, others to /gallery
      if (user?.role === UserRole.DISPLAY) {
        router.push("/view");
      } else {
        router.push("/gallery");
      }
    }
  }, [isAuthenticated, isLoading, router, user]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <SignupForm />
    </div>
  );
}
