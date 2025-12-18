"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@kpi/ui";
import { AuthCenteredLayout } from "@/components/auth/AuthCenteredLayout";
import { AuthFormInput } from "@/components/auth/AuthFormInput";
import { ActionMessage } from "@/components/ActionMessage";
import { forgotPasswordMutation } from "@kpi/api";
import { Mail, ChevronLeft } from "lucide-react";
import { LOGIN_PATH } from "@/lib/constants";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const mutation = useMutation({
    ...forgotPasswordMutation(),
    onSuccess: () => {
      setErrorMessage(null);
      setSuccessMessage("Password reset email sent!");
    },
    onError: () => {
      setSuccessMessage(null);
      setErrorMessage("Failed to reset password.");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    mutation.mutate({
      query: { email },
    });
  };

  return (
    <AuthCenteredLayout>
      <div className="bg-[#1a1a1a] rounded-lg p-8 border border-gray-800">
        <div className="mb-9">
          <h1 className="mb-6">Forgot password?</h1>
          <p className="text-light text-sm">
            Enter your email address and we'll send you a link to reset your
            password
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <AuthFormInput
            label="Email"
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            icon={<Mail size={20} />}
          />

          {successMessage && (
            <ActionMessage
              message={successMessage}
              variant="success"
              className="mb-4"
            />
          )}

          {errorMessage && (
            <ActionMessage
              message={errorMessage}
              variant="error"
              className="mb-4"
            />
          )}

          {!successMessage && (
            <Button
              type="submit"
              className="w-full bg-[#365BD7] hover:bg-[#365BD7]/90 text-white h-10"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? "Sending reset link..." : "Send reset link"}
            </Button>
          )}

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
