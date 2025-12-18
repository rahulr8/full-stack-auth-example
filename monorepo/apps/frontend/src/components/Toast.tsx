"use client";

import { sonner, cn } from "@kpi/ui";
import { CheckCircle2, MessageCircleQuestion, CircleAlert } from "lucide-react";

const variants = {
  success: {
    bg: "bg-[#1C2512]",
    border: "border-[#81DF2366]",
    color: "text-[#81DF23]",
    icon: CheckCircle2,
  },
  warning: {
    bg: "bg-[#251F12]",
    border: "border-[#DF9D2366]",
    color: "text-[#DF9D23]",
    icon: MessageCircleQuestion,
  },
  error: {
    bg: "bg-[#251512]",
    border: "border-[#DF402366]",
    color: "text-[#DF4023]",
    icon: CircleAlert,
  },
} as const;

type Variant = keyof typeof variants;
type ToastOptions = { description?: string; duration?: number; };
type ToastProps = {
  id: string | number;
  variant: Variant;
  title: string;
  description?: string;
};

const Toast = ({
  id,
  variant,
  title,
  description,
}: ToastProps) => {
  const { bg, border, color, icon: Icon } = variants[variant];
  return (
    <div
      className={cn(
        "flex w-full md:max-w-[364px] items-center rounded-lg shadow-lg p-4 border",
        bg,
        border
      )}
    >
      <Icon size={20} className={cn("flex-shrink-0", color)} />
      <div className="flex-1 ml-3">
        <p className="text-sm font-medium text-white">{title}</p>
        {description && (
          <p className="mt-1 text-sm text-white/80">{description}</p>
        )}
      </div>
      <button
        onClick={() => sonner.dismiss(id)}
        className={cn("ml-4 text-sm font-semibold hover:text-white", color)}
      >
        Dismiss
      </button>
    </div>
  );
};

const makeToast =
  (variant: Variant) =>
    (title: string, opts: ToastOptions = {}) =>
      sonner.custom(
        (id) => <Toast id={id} variant={variant} title={title} {...opts} />,
        { duration: opts.duration }
      );

export const toast = {
  success: makeToast("success"),
  warning: makeToast("warning"),
  error: makeToast("error"),
};
