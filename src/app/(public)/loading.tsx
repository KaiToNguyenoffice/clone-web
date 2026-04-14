import { Ship } from "lucide-react";

export default function PublicLoading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <Ship className="h-10 w-10 animate-pulse text-teal-600" />
      <div className="h-1.5 w-40 overflow-hidden rounded-full bg-gray-200">
        <div className="h-full w-1/2 animate-[shimmer_1.2s_ease-in-out_infinite] rounded-full bg-teal-500" />
      </div>
    </div>
  );
}
