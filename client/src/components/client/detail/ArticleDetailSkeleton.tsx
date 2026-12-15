export function ArticleDetailSkeleton() {
  return (
    <div className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-8">
          <div className="min-w-0 space-y-4">
            <div className="h-8 w-11/12 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
            <div className="h-8 w-3/4 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
            <div className="w-full aspect-[455/267] animate-pulse rounded-[6px] bg-[#E5E7EB] dark:bg-[#1E293B]" />
            <div className="space-y-3 pt-2">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-4 w-full animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]"
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="w-full max-w-[280px] mx-auto lg:max-w-none aspect-[280/440] animate-pulse bg-[#E5E7EB] dark:bg-[#1E293B]" />
            <div className="space-y-3">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-14 w-full animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]"
                />
              ))}
            </div>
            <div className="w-full max-w-[280px] mx-auto lg:max-w-none aspect-[280/220] animate-pulse bg-[#E5E7EB] dark:bg-[#1E293B]" />
          </div>
        </div>
      </div>
    </div>
  );
}
