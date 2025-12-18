"use client";

/**
 * AuthGuard - Pure Rendering Guard
 *
 * This component ONLY handles rendering logic.
 * Navigation/redirects are handled by AuthContext (single source of truth).
 * This prevents race conditions and duplicate redirect logic.
 */

import React from "react";
import { useAuth } from "@/contexts/AuthContext";

interface AuthGuardProps {
  children: React.ReactNode;
}

export const AuthGuard = ({ children }: AuthGuardProps) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  // Show loading while checking auth status
  if (isLoading) {
    return (
      <div className="h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="flex items-center gap-2 text-white">
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  // Only render protected content if fully authenticated and email verified
  // AuthContext handles all navigation/redirects
  if (isAuthenticated && user && user.emailVerified) {
    return <>{children}</>;
  }

  // Return nothing while AuthContext handles navigation (prevents flash)
  return null;
};
