"use client";

import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@kpi/ui";
import { AuthCenteredLayout } from "./AuthCenteredLayout";
import { ActionMessage } from "@/components/ActionMessage";
import { resendEmailVerificationMutation } from "@kpi/api";
import { Check, Mail, ChevronLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface VerifyEmailProps {
  email?: string;
}

export const VerifyEmail = ({
  email = "user@example.com",
}: VerifyEmailProps) => {
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [buttonClicked, setButtonClicked] = useState(false);
  const [isManualResend, setIsManualResend] = useState(false);
  const { clearAuthState } = useAuth();

  const resendMutation = useMutation({
    ...resendEmailVerificationMutation(),
    onSuccess: () => {
      setErrorMessage(null);
      setShowSuccessMessage(true);
      setIsManualResend(false);
    },
    onError: () => {
      setShowSuccessMessage(false);
      setErrorMessage("Failed to resend verification email");
      setIsManualResend(false);
    },
  });

  const handleResendEmail = () => {
    setErrorMessage(null);
    setShowSuccessMessage(false);
    setButtonClicked(true);
    setIsManualResend(true);
    resendMutation.mutate({});
  };

  const handleBackToLogin = () => {
    // Clear the auth state to return to login form
    // This will cause the user state to become null, which will make
    // the login page show the LoginForm instead of VerifyEmail
    clearAuthState();
  };

  return (
    <AuthCenteredLayout>
      <div className="bg-[#111] rounded-lg p-8 border border-[#FFFFFF1A]">
        <div className="mb-7 flex gap-3">
          <div className="w-12 h-12 rounded-lg border border-[#365BD766] bg-[#365BD730] flex items-center justify-center flex-shrink-0">
            <Mail size={24} className="text-[#365BD7]" />
          </div>
          <div>
            <h1 className="mb-1">Verify your email</h1>
            <p className="text-light text-sm">
              We&apos;ve sent a verification link to {email}
            </p>
          </div>
        </div>

        <div className="mb-7 p-4 rounded-lg border border-[#FFFFFF21] bg-[#0A0A0A] flex gap-3">
          <div className="flex justify-center flex-shrink-0">
            <Check size={24} className="text-[#365BD7]" />
          </div>
          <div>
            <span className="text-white text-sm font-medium block mb-2">
              Check your email
            </span>
            <p className="text-light text-sm">
              Click the verification link in the email to activate your account.
            </p>
          </div>
        </div>

        <p className="text-light text-sm text-center mb-6">
          Didn&apos;t receive the email? Check your spam folder.
        </p>

        <div className="space-y-4">
          {!buttonClicked && (
            <Button
              onClick={handleResendEmail}
              disabled={resendMutation.isPending && isManualResend}
              className="w-full bg-[#FFFFFF26] hover:bg-gray-500 text-white h-10 disabled:opacity-50"
            >
              <Mail size={16} className="mr-2" />
              {resendMutation.isPending && isManualResend
                ? "Sending..."
                : "Resend email"}
            </Button>
          )}

          {showSuccessMessage && (
            <ActionMessage
              message={
                <span>
                  Sent a confirmation <span className="text-white">email</span>
                </span>
              }
              variant="success"
              className="mb-4"
              onDismiss={() => setShowSuccessMessage(false)}
            />
          )}

          {errorMessage && (
            <ActionMessage
              message={errorMessage}
              variant="error"
              className="mb-4"
            />
          )}

          <div className="text-center">
            <button
              onClick={handleBackToLogin}
              className="text-sm flex items-center justify-center gap-2 transition-colors hover:opacity-80 mx-auto"
            >
              <ChevronLeft size={16} />
              Back to login
            </button>
          </div>
        </div>
      </div>
    </AuthCenteredLayout>
  );
};
