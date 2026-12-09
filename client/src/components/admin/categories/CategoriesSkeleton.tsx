export function CategoriesSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
      <div className="divide-y divide-[#E5E7EB]">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="flex items-center gap-4 px-4 py-4">
            <div className="h-4 w-44 animate-pulse rounded bg-[#E5E7EB]" />
            <div className="h-4 w-24 animate-pulse rounded bg-[#F3F4F6]" />
            <div className="hidden h-4 w-20 animate-pulse rounded bg-[#F3F4F6] sm:block" />
            <div className="ml-auto h-4 w-24 animate-pulse rounded bg-[#E5E7EB]" />
          </div>
        ))}
      </div>
    </div>
  );
}
