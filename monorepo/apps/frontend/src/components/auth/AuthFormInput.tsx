import React from "react";
import { Input } from "@kpi/ui";

interface AuthFormInputProps
  extends React.ComponentPropsWithoutRef<typeof Input> {
  label: string;
  icon?: React.ReactNode;
}

export const AuthFormInput = ({
  label,
  icon,
  ...props
}: AuthFormInputProps) => {
  return (
    <div>
      <label className="form-label mb-2 block">{label}</label>
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-light">
            {icon}
          </div>
        )}
        <Input
          {...props}
          className={`form-input bg-[#2a2a2a] border-[#404040] placeholder:text-light h-12 ${
            icon ? "pl-10" : ""
          }`}
        />
      </div>
    </div>
  );
};
