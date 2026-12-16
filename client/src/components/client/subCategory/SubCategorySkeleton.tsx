export function SubCategorySkeleton() {
  return (
    <section className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-8 lg:gap-12">
        {/* List column skeleton */}
        <div className="min-w-0">
          <div className="h-[34px] w-60 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />

          <div className="mt-4">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="flex gap-3 sm:gap-4 py-4 border-b border-[#E3E5E9] dark:border-[#1E293B] first:pt-1"
              >
                <div className="shrink-0 w-[110px] h-[78px] sm:w-[202px] sm:h-[106px] animate-pulse rounded-[6px] bg-[#E5E7EB] dark:bg-[#1E293B]" />
                <div className="flex flex-col flex-1 min-w-0 justify-between">
                  <div>
                    <div className="h-4 w-full animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
                    <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
                    <div className="mt-2 hidden sm:block h-3 w-3/4 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
                  </div>
                  <div className="mt-2 h-3 w-24 animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 hidden md:block h-[130px] w-full animate-pulse rounded-[4px] bg-[#E5E7EB] dark:bg-[#1E293B]" />
        </div>

        {/* Sidebar skeleton */}
        <aside className="flex flex-col gap-8 min-w-0 lg:pt-[18px]">
          <div className="w-full aspect-[280/220] animate-pulse rounded-[4px] bg-[#E5E7EB] dark:bg-[#1E293B]" />
          <div className="h-40 w-full animate-pulse rounded-[4px] bg-[#E5E7EB] dark:bg-[#1E293B]" />
          <div className="border-t-[3px] border-[#E3E5E9] dark:border-[#1E293B]" />
          <div className="w-full aspect-[280/440] animate-pulse rounded-[4px] bg-[#E5E7EB] dark:bg-[#1E293B]" />
        </aside>
      </div>
    </section>
  );
}
