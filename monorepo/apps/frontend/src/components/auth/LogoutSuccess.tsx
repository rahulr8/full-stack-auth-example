import React from "react";
import Link from "next/link";
import { Button } from "@kpi/ui";
import { AuthCenteredLayout } from "./AuthCenteredLayout";
import { LogOut, Mail } from "lucide-react";
import { LOGIN_PATH } from "@/lib/constants";

export const LogoutSuccess = () => {
  return (
    <AuthCenteredLayout>
      <div className="bg-[#111] rounded-lg p-8 border border-[#FFFFFF1A]">
        <div className="mb-7 flex gap-3">
          <div className="w-12 h-12 rounded-lg border border-[#365BD766] bg-[#365BD730] flex items-center justify-center flex-shrink-0">
            <Mail size={24} className="text-[#365BD7]" />
          </div>
          <div>
            <h1 className="mb-1">You've been logged out</h1>
            <p className="text-light text-sm">
              Thanks for using KPI Sight. You have been successfully logged out
              of your account.
            </p>
          </div>
        </div>

        <div className="mb-7 p-4 rounded-lg border border-[#FFFFFF21] bg-[#0A0A0A] flex gap-3">
          <div className="flex justify-center flex-shrink-0">
            <LogOut size={24} />
          </div>
          <div>
            <span className="text-white text-sm font-medium block mb-2">
              Session Ended
            </span>
            <p className="text-light text-sm">
              Your session has been securely terminated.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <Button
            asChild
            className="w-full bg-[#365BD7] hover:bg-[#365BD7]/90 text-white h-10"
          >
            <Link href={LOGIN_PATH}>Continue to login</Link>
          </Button>
        </div>
      </div>
    </AuthCenteredLayout>
  );
};
