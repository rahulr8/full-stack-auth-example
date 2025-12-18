import React from "react";
import { Logo } from "@kpi/ui";

interface AuthCenteredLayoutProps {
  children: React.ReactNode;
}

export const AuthCenteredLayout = ({ children }: AuthCenteredLayoutProps) => {
  return (
    <div className="h-screen bg-black flex items-center justify-center">
      <div className="w-full max-w-md">
        {children}

        {/* KPI Sight logo at bottom left */}
        <div className="fixed bottom-6 left-6">
          <Logo className="text-extra-light" />
        </div>
      </div>
    </div>
  );
};
