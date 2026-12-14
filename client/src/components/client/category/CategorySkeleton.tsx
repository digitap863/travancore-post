export function CategorySkeleton() {
  return (
    <div className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      {/* Hero section skeleton */}
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8">
        <div className="pb-[14px] border-b border-[#E6E7EA] dark:border-[#1E293B]">
          <div className="h-[34px] w-48 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-[340px_minmax(0,1fr)] gap-5 lg:gap-[18px]">
            <div className="w-full aspect-[4/3] md:aspect-auto md:min-h-[340px] animate-pulse rounded-[4px] bg-[#E5E7EB] dark:bg-[#1E293B]" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5 content-start">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx}>
                  <div className="w-full aspect-[16/10] animate-pulse rounded-[4px] bg-[#E5E7EB] dark:bg-[#1E293B]" />
                  <div className="mt-2.5 h-4 w-full animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
                  <div className="mt-1.5 h-4 w-3/4 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
                  <div className="mt-2 h-3 w-16 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
                </div>
              ))}
            </div>
          </div>

          <div className="w-full max-w-[280px] mx-auto lg:max-w-none aspect-[280/440] animate-pulse bg-[#E5E7EB] dark:bg-[#1E293B]" />
        </div>

        <div className="mt-8 sm:mt-10 hidden md:block w-full max-w-[1352px] mx-auto aspect-[1352/169] animate-pulse bg-[#E5E7EB] dark:bg-[#1E293B]" />
      </div>

      {/* Subcategory sections skeleton */}
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-10 sm:gap-12">
        {[0, 1].map((sectionIdx) => (
          <div key={sectionIdx}>
            <div className="flex items-center justify-between pb-[14px] border-b border-[#E6E7EA] dark:border-[#1E293B]">
              <div className="h-[30px] w-40 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
              <div className="h-[18px] w-16 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-6 mt-5">
              {[0, 1, 2, 3].map((cardIdx) => (
                <div key={cardIdx}>
                  <div className="w-full aspect-[16/10] animate-pulse rounded-[4px] bg-[#E5E7EB] dark:bg-[#1E293B]" />
                  <div className="mt-2.5 h-4 w-full animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
                  <div className="mt-1.5 h-4 w-4/5 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
                  <div className="mt-2 h-3 w-16 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
