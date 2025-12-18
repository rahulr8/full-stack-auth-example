export const EmptyState = ({ message }: { message?: string }) => {
  return (
    <div className="px-4 py-4 text-center text-gray-400">
      {message || "No data found."}
    </div>
  );
};
