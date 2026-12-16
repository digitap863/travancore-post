import { Suspense } from "react";
import EventsPage from "@/components/client/events/EventsPage";

export const metadata = {
  title: "Events – Travancore Post",
  description: "Events covered and organised by Travancore Post – News 24×7.",
};

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[273/142] animate-pulse rounded bg-[#E5E7EB] dark:bg-[#1E293B]"
              />
            ))}
          </div>
        </div>
      }
    >
      <EventsPage />
    </Suspense>
  );
}
