export function HomeSkeleton() {
  return (
    <div className="w-full bg-[#F3F4F6] dark:bg-[#0B1220]">
      {/* Section 1: Hero + Trending */}
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-4 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 lg:gap-[32px]">
          <div className="min-w-0 space-y-4">
            <div className="h-6 w-24 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
            <div className="aspect-[613/345] w-full animate-pulse rounded-lg bg-[#E5E7EB] dark:bg-[#1E293B]" />
            <div className="h-7 w-4/5 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
            <div className="h-5 w-3/5 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
          </div>
          <div className="space-y-3">
            <div className="h-6 w-28 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
            <div className="h-[340px] w-full animate-pulse rounded-lg bg-[#E5E7EB] dark:bg-[#1E293B]" />
          </div>
        </div>
      </div>

      {/* Section 2: Two columns */}
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-18">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-x-20">
            {[0, 1].map((col) => (
              <div key={col} className="space-y-4">
                <div className="aspect-[297/205] w-full animate-pulse bg-[#E5E7EB] dark:bg-[#1E293B]" />
                {[0, 1, 2].map((row) => (
                  <div
                    key={row}
                    className="h-16 w-full animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]"
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="h-[420px] w-full animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
        </div>
      </div>

      {/* Section 3: Carousel */}
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8">
        <div className="h-6 w-32 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[0, 1, 2, 3].map((card) => (
            <div
              key={card}
              className="h-[290px] animate-pulse rounded-lg bg-[#E5E7EB] dark:bg-[#1E293B]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
