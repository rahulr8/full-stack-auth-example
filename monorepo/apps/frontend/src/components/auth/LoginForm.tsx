"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@kpi/ui";
import { AuthFormInput } from "./AuthFormInput";
import { ActionMessage } from "@/components/ActionMessage";
import { Lock, Mail } from "lucide-react";
import { loginMutation, LoginError } from "@kpi/api";
import { isValidLoginForm } from "@/lib/validators";
import { FORGOT_PASSWORD_PATH } from "@/lib/constants";

interface LoginFormProps {
  onSuccess?: (token: string) => void;
  onError?: (error: string) => void;
}

export const LoginForm = ({ onSuccess, onError }: LoginFormProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Check if form is valid using imported validator
  const isFormValid = isValidLoginForm(email, password);

  const mutation = useMutation({
    ...loginMutation(),
    onSuccess: (data) => {
      setErrorMessage(null);
      if (onSuccess) {
        onSuccess(data.access_token);
      }
    },
    onError: (error: LoginError) => {
      let message = "An error occurred during login";

      if (error && typeof error === "object" && "detail" in error) {
        // Handle validation errors
        if (Array.isArray(error.detail)) {
          message = error.detail.map((err) => err.msg).join(", ");
        } else if (typeof error.detail === "string") {
          message = error.detail;
        }
      } else if (error instanceof Error) {
        message = error.message;
      }

      setErrorMessage(message);
      onError?.(message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isFormValid) return;

    mutation.mutate({
      body: {
        username: email,
        password: password,
      },
    });
  };

  return (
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

      <AuthFormInput
        label="Password"
        type="password"
        placeholder="Enter your password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        icon={<Lock size={20} />}
      />

      {errorMessage && (
        <ActionMessage
          variant="error"
          message={errorMessage}
          onDismiss={() => setErrorMessage(null)}
        />
      )}

      <div>
        <Link
          href={FORGOT_PASSWORD_PATH}
          className="text-sm font-medium text-[#587FFF] hover:text-[#587FFF]/80 transition-colors"
        >
          Forgot Password?
        </Link>
      </div>

      <Button
        type="submit"
        className="w-full bg-[#365BD7] hover:bg-[#365BD7]/90 text-white h-10"
        disabled={mutation.isPending || !isFormValid}
      >
        {mutation.isPending ? "Signing In..." : "Sign In"}
      </Button>
    </form>
  );
};
