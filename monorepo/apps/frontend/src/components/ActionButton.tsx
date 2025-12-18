import { Button, cn } from "@kpi/ui";
import { Tooltip, TooltipTrigger, TooltipContent } from "@kpi/ui";
import { LucideIcon, Loader2 } from "lucide-react";   // ← Loader2 will be the default spinner
import React from "react";

type ActionButtonProps = {
  icon: LucideIcon;
  tooltip: string;
  loading?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

export const ActionButton: React.FC<ActionButtonProps> = ({
  icon: Icon,
  tooltip,
  loading = false,
  className,
  disabled,
  ...props
}) => {
  const isDisabled = disabled ?? loading; // stay clickable only when appropriate

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          aria-busy={loading}
          disabled={isDisabled}
          className={cn(
            "w-7 h-7 px-0 text-white gap-x-2 rounded border-none bg-[#FFFFFF38]",
            loading && "cursor-not-allowed opacity-70",
            className
          )}
          {...props}
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Icon className="size-4" />
          )}
        </Button>
      </TooltipTrigger>

      {/* Hide the tooltip while loading to avoid UX oddities */}
      {!loading && (
        <TooltipContent>
          <p>{tooltip}</p>
        </TooltipContent>
      )}
    </Tooltip>
  );
};
