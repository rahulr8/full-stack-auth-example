export const ErrorState = ({ error }: { error: Error }) => {
  return (
    <div className="px-4 py-4 text-center text-red-500">
      Error: {error instanceof Error ? error.message : "Unknown error"}
    </div>
  );
};
