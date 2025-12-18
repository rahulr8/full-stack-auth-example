"use client";

import React from "react";
import { Logo, Separator } from "@kpi/ui";
import { Check } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";
import { VerifyEmail } from "@/components/auth/VerifyEmail";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const { login, user, isLoading } = useAuth();

  const handleLoginSuccess = async (token: string) => {
    login(token);
  };

  // Show loading state while determining auth status
  if (isLoading) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <div className="flex items-center gap-2 text-white">
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  // Show verify email screen if user exists but email is not verified
  if (user && user.emailVerified === false) {
    return <VerifyEmail email={user.email} />;
  }

  return (
    <div className="h-screen bg-black flex">
      {/* Left side - Branding */}
      <div className="w-1/2 flex flex-col justify-center items-center px-8 lg:px-16 bg-[#111111]">
        <div className="max-w-md">
          <div className="mb-7">
            <Logo />
          </div>

          <div>
            <h1 className="mb-3">Welcome to Your Dashboard</h1>

            <p className="text-light text-sm mb-6">
              Magna ut scelerisque sollicitudin et tellus ipsum diam etiam
              adipiscing. Et est diam habitasse suspendisse.
            </p>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Check size={16} color="#365BD7" className="flex-shrink-0" />
                <span className="text-light text-sm">
                  Id morbi at viverra sed neque nisl nullam. Viverra integer.
                </span>
              </div>

              <div className="flex items-center gap-3">
                <Check size={16} color="#365BD7" className="flex-shrink-0" />
                <span className="text-light text-sm">
                  Netus egestas arcu anim blandit arcu ornare sed.
                </span>
              </div>

              <div className="flex items-center gap-3">
                <Check size={16} color="#365BD7" className="flex-shrink-0" />
                <span className="text-light text-sm">
                  Odio et scelerisque mollis sit ut non sit. Ultricies urna.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-1/2 flex flex-col justify-center px-8 bg-[#0A0A0A]">
        <div className="w-full max-w-sm mx-auto">
          <div className="mb-6">
            <h1 className="mb-6">Sign In</h1>
            <p className="text-light text-sm mb-6">
              Enter your credentials to access your accounts
            </p>
            <Separator className="my-2 bg-white/10" />
          </div>

          <LoginForm onSuccess={handleLoginSuccess} />
        </div>
      </div>
    </div>
  );
}
