import React from "react";
import Link from "next/link";
import { Button } from "@kpi/ui";
import { AuthCenteredLayout } from "./AuthCenteredLayout";
import { Check } from "lucide-react";
import { LOGIN_PATH } from "@/lib/constants";

export const PasswordResetSuccess = () => {
  return (
    <AuthCenteredLayout>
      <div className="bg-[#111] rounded-lg p-8 border border-[#FFFFFF1A]">
        <div className="mb-7 flex gap-3">
          <div className="w-12 h-12 rounded-lg border border-[#81DF2366] bg-[#1C2512] flex items-center justify-center flex-shrink-0">
            <Check size={24} className="text-[#81DF23]" />
          </div>
          <div>
            <h1 className="mb-1">Password updated!</h1>
            <p className="text-light text-sm">
              Your password has been successfully updated. You can now sign in
              with your new password.
            </p>
          </div>
        </div>

        <div className="mb-7 p-4 rounded-lg border border-[#FFFFFF21] bg-[#0A0A0A] flex gap-3">
          <div className="flex justify-center flex-shrink-0">
            <Check size={24} className="text-[#81DF23]" />
          </div>
          <div>
            <span className="text-white text-sm font-medium block mb-2">
              Security Enhanced
            </span>
            <p className="text-light text-sm">
              Your account is now more secure with the new password.
            </p>
          </div>
        </div>

        <Button
          asChild
          className="w-full bg-[#365BD7] hover:bg-[#365BD7]/90 text-white h-10"
        >
          <Link href={LOGIN_PATH}>Continue to login</Link>
        </Button>
      </div>
    </AuthCenteredLayout>
  );
};
