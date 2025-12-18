import React, { ReactNode } from "react";
import { Check, AlertCircle, HelpCircle } from "lucide-react";
import { cn } from "@kpi/ui";

export type ActionMessageVariant = "success" | "warning" | "error";

export type ActionMessageData = {
  message: string | ReactNode;
  variant: ActionMessageVariant;
} | null;

interface ActionMessageProps {
  message: string | ReactNode;
  variant: ActionMessageVariant;
  className?: string;
  onDismiss?: () => void;
}

const getVariantStyles = (variant: ActionMessageVariant) => {
  switch (variant) {
    case "success":
      return {
        container: "bg-[#1C2512] border-[#81DF2366]",
        icon: Check,
        iconColor: "text-[#81DF23]",
        dismissColor: "text-[#81DF23]",
      };
    case "warning":
      return {
        container: "bg-[#251F12] border-[#DF9D2366]",
        icon: HelpCircle,
        iconColor: "text-[#DF9D23]",
        dismissColor: "text-[#DF9D23]",
      };
    case "error":
      return {
        container: "bg-[#251512] border-[#DF402366]",
        icon: AlertCircle,
        iconColor: "text-[#DF4023]",
        dismissColor: "text-[#DF4023]",
      };
  }
};

export const ActionMessage = ({
  message,
  variant,
  className,
  onDismiss,
}: ActionMessageProps) => {
  const {
    container,
    icon: Icon,
    iconColor,
    dismissColor,
  } = getVariantStyles(variant);

  return (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-lg border text-white text-sm font-medium",
        container,
        className
      )}
    >
      <Icon className={cn("h-4 w-4 flex-shrink-0", iconColor)} />
      <p className="text-sm flex-1">{message}</p>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className={cn(
            dismissColor,
            "text-sm font-medium hover:opacity-80 transition-opacity"
          )}
        >
          Dismiss
        </button>
      )}
    </div>
  );
};
