"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { Button, Separator } from "@kpi/ui";
import { AuthCenteredLayout } from "@/components/auth/AuthCenteredLayout";
import { AuthFormInput } from "@/components/auth/AuthFormInput";
import { PasswordResetSuccess } from "@/components/auth/PasswordResetSuccess";
import { ActionMessage } from "@/components/ActionMessage";
import { resetPasswordMutation } from "@kpi/api";
import { Lock, ChevronLeft } from "lucide-react";
import { LOGIN_PATH } from "@/lib/constants";
import { isValidResetPasswordFields } from "@/lib/validators";

function ResetPasswordContent() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  // Check if form fields are valid for button enable/disable (without password matching)
  const isFormValid = isValidResetPasswordFields(newPassword, confirmPassword);

  const mutationOptions = resetPasswordMutation();
  const mutation = useMutation({
    ...mutationOptions,
    onSuccess: () => {
      setErrorMessage(null);
      setIsSuccess(true);
    },
    onError: (error: any) => {
      let message = "An error occurred while resetting your password";

      if (error && typeof error === "object" && "detail" in error) {
        if (Array.isArray(error.detail)) {
          message = error.detail.map((err: any) => err.msg).join(", ");
        } else if (typeof error.detail === "string") {
          message = error.detail;
        }
      } else if (error instanceof Error) {
        message = error.message;
      }

      setErrorMessage(message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    setErrorMessage(null);
    mutation.mutate({
      query: {
        token: token || "",
        password: newPassword,
      },
    });
  };

  if (isSuccess) {
    return <PasswordResetSuccess />;
  }

  return (
    <AuthCenteredLayout>
      <div className="bg-[#1a1a1a] rounded-lg p-8 border border-gray-800">
        <div className="mb-7">
          <h1 className="mb-2">Reset password</h1>
          <p className="text-light text-sm">Enter your new password below</p>
        </div>

        <Separator className="mb-7 bg-white/10" />

        <form onSubmit={handleSubmit} className="space-y-6">
          <AuthFormInput
            label="New Password"
            type="password"
            placeholder="Enter new password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            icon={<Lock size={20} />}
          />

          <AuthFormInput
            label="Confirm Password"
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            icon={<Lock size={20} />}
          />

          {errorMessage && (
            <ActionMessage message={errorMessage} variant="error" />
          )}

          <Button
            type="submit"
            className="w-full bg-[#365BD7] hover:bg-[#365BD7]/90 text-white h-10"
            disabled={mutation.isPending || !isFormValid}
          >
            {mutation.isPending ? "Updating Password..." : "Update Password"}
          </Button>

          <div className="text-center">
            <Link
              href={LOGIN_PATH}
              className="text-sm flex items-center justify-center gap-2 transition-colors hover:opacity-80"
            >
              <ChevronLeft size={16} />
              Back to login
            </Link>
          </div>
        </form>
      </div>
    </AuthCenteredLayout>
  );
}

export default function ResetPasswordContentPage() {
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
      <ResetPasswordContent />
    </Suspense>
  );
}
