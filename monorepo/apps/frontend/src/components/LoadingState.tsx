import { Loader2 } from "lucide-react";

export const LoadingState = ({ message }: { message?: string }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-2 p-4 w-full">
      <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      <span className="text-sm text-gray-400">{message || "Loading..."}</span>
    </div>
  );
};
