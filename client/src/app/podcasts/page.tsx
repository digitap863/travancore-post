import type { Metadata } from "next";
import { Suspense } from "react";
import { PodcastsListClient } from "@/components/client/podcasts/PodcastsListClient";

export const metadata: Metadata = {
  title: "Podcasts – Travancore Post",
};

export default function PodcastsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-[175px] animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]"
              />
            ))}
          </div>
        </div>
      }
    >
      <PodcastsListClient />
    </Suspense>
  );
}
