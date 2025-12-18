import React, { ReactNode } from "react";
import { Input } from "@kpi/ui";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@kpi/ui";

type InputProps = React.ComponentPropsWithoutRef<typeof Input> & {
  label: string;
  fullWidth?: boolean;
};

type SelectProps = {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: { value: string; label: string }[];
  fullWidth?: boolean;
  type: "select";
};

type FormInputProps = (InputProps | SelectProps) & {
  children?: ReactNode;
};

export const FormInput = (props: FormInputProps) => {
  const { label, fullWidth, children } = props;

  return (
    <div className={`${fullWidth ? "col-span-2" : ""}`}>
      <label className="form-label">{label}</label>

      {props.type === "select" ? (
        <Select
          value={props.value as string}
          onValueChange={(props as SelectProps).onValueChange}
        >
          <SelectTrigger className="form-input">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(props as SelectProps).options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input {...props} className="form-input" />
      )}

      {children}
    </div>
  );
};
