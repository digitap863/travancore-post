import { Suspense } from "react";
import Footer from "@/components/client/Footer";
import Navbar from "@/components/client/Navbar";
import { SearchResults } from "@/components/client/search/SearchResults";

export default function SearchPage() {
  return (
    <>
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-8">
            <div className="h-[93px] w-full animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]" />
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-[154px] animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]"
                />
              ))}
            </div>
          </div>
        }
      >
        <SearchResults />
      </Suspense>
      <Footer />
    </>
  );
}
