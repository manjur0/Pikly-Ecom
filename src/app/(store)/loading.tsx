import { Skeleton } from "@/components/ui/skeleton";

export default function StoreLoading() {
  return (
    <div className="pikly-container space-y-8 py-12">
      <Skeleton className="h-64 w-full rounded-2xl" />
      <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
        {Array.from({ length: 6 }, (_, idx) => (
          <Skeleton key={idx} className="h-72 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
