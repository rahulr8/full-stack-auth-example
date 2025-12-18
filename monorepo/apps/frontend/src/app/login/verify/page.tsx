"use client";

import { useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { verifyEmailMutation, getCurrentUserOptions } from "@kpi/api";
import { Loader2 } from "lucide-react";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const verificationAttemptedRef = useRef(false);

  const verifyMutation = useMutation({
    ...verifyEmailMutation(),
    onSuccess: async () => {
      // Invalidate and refetch the user query to get updated email verification status
      await queryClient.invalidateQueries({
        queryKey: getCurrentUserOptions().queryKey,
      });

      // Wait for the user query to refetch with updated data
      await queryClient.refetchQueries({
        queryKey: getCurrentUserOptions().queryKey,
      });

      // Now navigate to home page
      router.push("/");
    },
    onError: () => {
      // On error, redirect back to login
      router.push("/login");
    },
  });

  useEffect(() => {
    const token = searchParams.get("token");
    if (token && !verificationAttemptedRef.current) {
      verificationAttemptedRef.current = true;
      verifyMutation.mutate({
        query: { token },
      });
    } else if (!token) {
      // No token provided, redirect to login
      router.push("/login");
    }
  }, [searchParams, router, verifyMutation.mutate]);

  // Show loading state while processing
  if (verifyMutation.isPending) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <div className="flex items-center gap-2 text-white">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Verifying your email...</span>
        </div>
      </div>
    );
  }

  // Show success state briefly before redirect
  if (verifyMutation.isSuccess) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <div className="flex items-center gap-2 text-white">
          <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
            <span className="text-xs">✓</span>
          </div>
          <span>Email verified! Redirecting...</span>
        </div>
      </div>
    );
  }

  // Show error state if verification failed
  if (verifyMutation.isError) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-white max-w-md text-center">
          <div className="w-12 h-12 rounded-full bg-red-500 flex items-center justify-center">
            <span className="text-xl">✗</span>
          </div>
          <div>
            <h1 className="mb-2 text-xl">Verification Failed</h1>
            <p className="text-gray-400 mb-4">
              The verification link is invalid or has expired.
            </p>
            <button
              onClick={() => router.push("/login")}
              className="bg-[#365BD7] hover:bg-[#365BD7]/90 text-white px-4 py-2 rounded"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="h-screen bg-black flex items-center justify-center">
          <div className="flex items-center gap-2 text-white">
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            <span>Loading...</span>
          </div>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
