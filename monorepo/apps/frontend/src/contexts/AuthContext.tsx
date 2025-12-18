"use client";

/**
 * AuthContext - Single Source of Truth for Authentication
 *
 * Architecture:
 * - Middleware: Handles basic token presence (server-side)
 * - AuthContext: Handles ALL navigation/redirects (client-side)
 * - AuthGuard: Pure rendering guard, NO navigation logic
 *
 * This prevents race conditions and duplicate redirect logic.
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getCurrentUserOptions,
  UserReadable,
  logoutMutation,
  refreshAccessTokenMutation,
} from "@kpi/api";
import { isBrowser } from "../lib/local-storage";
import { LOGIN_PATH, LOGOUT_PATH } from "@/lib/constants";

interface AuthContextType {
  user: UserReadable | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string) => void;
  logout: () => void;
  clearAuthState: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  // Helper functions for cookie management
  const setTokenCookie = (token: string) => {
    if (isBrowser()) {
      // eslint-disable-next-line no-undef
      document.cookie = `access_token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; samesite=strict`;
    }
  };

  const clearTokenCookie = () => {
    if (isBrowser()) {
      // eslint-disable-next-line no-undef
      document.cookie =
        "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";
    }
  };

  const handleLogout = (clearCache = true) => {
    setAccessToken(null);
    clearTokenCookie();
    if (clearCache) queryClient.clear();
    router.push(LOGIN_PATH);
  };

  // Initialize auth state from cookies
  useEffect(() => {
    if (isBrowser()) {
      // eslint-disable-next-line no-undef
      const cookies = document.cookie.split(";");
      const tokenCookie = cookies.find((cookie) =>
        cookie.trim().startsWith("access_token=")
      );

      if (tokenCookie) {
        const token = tokenCookie.split("=")[1];
        setAccessToken(token);
      }
    }
    // Mark initialization as complete regardless of whether token was found
    setIsInitializing(false);
  }, []);

  // Refresh token mutation
  const refreshTokenMut = useMutation({
    ...refreshAccessTokenMutation(),
    onSuccess: (data: any) => {
      if (data?.access_token) {
        setTokenCookie(data.access_token);
        setAccessToken(data.access_token);
      }
    },
    onError: () => handleLogout(),
  });

  // Fetch user data when token is available
  const { data: user, isLoading } = useQuery({
    ...getCurrentUserOptions(),
    enabled: !!accessToken,
    retry: (failureCount, error: any) => {
      const isUnauthorized =
        error?.status === 401 ||
        error?.detail === "Could not validate credentials" ||
        error?.status === 403;
      const shouldRetry =
        !!accessToken && !isLoggingOut && isUnauthorized && failureCount === 0;

      if (shouldRetry) {
        refreshTokenMut.mutate({});
        return true;
      } else if (isUnauthorized) {
        handleLogout();
      }

      return false;
    },
    retryDelay: 1000,
  });

  // Handle basic auth-based navigation (SINGLE SOURCE OF TRUTH)
  // This is the only place that should handle auth-based redirects
  useEffect(() => {
    if (!isBrowser() || isInitializing) return;

    // eslint-disable-next-line no-undef
    const currentPath = window.location.pathname;
    const isLoginPath = currentPath === LOGIN_PATH;
    const isLogoutPath = currentPath === LOGOUT_PATH;
    const isVerifyPath = currentPath.startsWith("/login/");
    const isAuthRoute = isLoginPath || isLogoutPath || isVerifyPath;

    if (!accessToken && !isAuthRoute) {
      // No token and on protected route -> redirect to login
      router.push(LOGIN_PATH);
    }
    // Note: Wait for user data to load before handling login page redirects
    // This prevents race conditions and ensures proper email verification checks
  }, [accessToken, router, isInitializing]);

  // Handle user-data-based navigation (email verification logic)
  // This runs after user data loads and handles email verification redirects
  useEffect(() => {
    if (!isBrowser() || !accessToken || !user || isLoading) return;

    // eslint-disable-next-line no-undef
    const currentPath = window.location.pathname;
    const isLoginPath = currentPath === LOGIN_PATH;
    const isAuthRoute =
      currentPath.startsWith("/login/") || currentPath === LOGOUT_PATH;

    if (user.emailVerified) {
      // Email verified - redirect to dashboard if still on login page
      if (isLoginPath) {
        router.push("/");
      }
    } else {
      // Email not verified - redirect to login if on protected route
      // Login page will show VerifyEmail component for unverified users
      if (!isAuthRoute) {
        router.push(LOGIN_PATH);
      }
    }
  }, [user, isLoading, accessToken, router]);

  const login = (token: string) => {
    setTokenCookie(token);
    setIsLoggingOut(false);
    setIsInitializing(false);
    setAccessToken(token);
  };

  const logoutMut = useMutation({
    ...logoutMutation(),
    onMutate: () => setIsLoggingOut(true),
    onSettled: () => {
      setIsLoggingOut(false);
      // Clear token and cache, but don't redirect - let logout() handle it
      setAccessToken(null);
      clearTokenCookie();
      queryClient.clear();
    },
  });

  const logout = () => {
    logoutMut.mutate({});
    // Route to logout page for user-initiated logout
    router.push(LOGOUT_PATH);
  };

  const clearAuthState = () => {
    // Clear token and cache without calling the logout API or redirecting
    setAccessToken(null);
    setIsInitializing(false);
    clearTokenCookie();
    queryClient.clear();
  };

  const refreshUser = async () => {
    // Just invalidate and refetch user query (don't clear all queries)
    await queryClient.invalidateQueries({
      queryKey: getCurrentUserOptions().queryKey,
    });
    await queryClient.refetchQueries({
      queryKey: getCurrentUserOptions().queryKey,
    });
  };

  const value: AuthContextType = {
    user: user || null,
    isAuthenticated: !!accessToken && !!user,
    isLoading: isInitializing || isLoading,
    login,
    logout,
    clearAuthState,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
