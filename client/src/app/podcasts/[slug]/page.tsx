import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdSlot from "@/components/client/ads/AdSlot";
import { AdsProvider } from "@/components/client/ads/AdsProvider";
import Footer from "@/components/client/Footer";
import Navbar from "@/components/client/Navbar";
import { fetchPublicPodcastBySlug } from "@/services/client/podcast.service";

async function PodcastDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const podcast = await fetchPublicPodcastBySlug(slug);
  if (!podcast) {
    notFound();
  }

  return (
    <main className="w-full bg-[#F4F5F7] dark:bg-[#0B1220]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[160px_minmax(0,1fr)_160px] gap-6 items-start">
          <aside className="hidden lg:block lg:sticky lg:top-28">
            <AdSlot
              slotKey="podcast-sidebar-left"
              fallbackWidth={160}
              fallbackHeight={600}
              eager
            />
          </aside>

          <div className="mx-auto w-full max-w-[960px] min-w-0">
            <Link
              href="/podcasts"
              className="inline-block text-[13px] font-medium text-[#14306E] hover:underline dark:text-[#60A5FA]"
            >
              ← Back to Podcasts
            </Link>

            <div className="mt-4 overflow-hidden rounded-lg bg-black shadow-sm">
              <div className="aspect-video w-full">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${podcast.youtubeVideoId}`}
                  title={podcast.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            </div>

            <div className="mt-6 rounded-lg border border-[#E6E7EA] bg-white p-6 dark:border-[#1E293B] dark:bg-[#111827]">
              {podcast.guestName && (
                <p className="font-malayalam text-[13px] font-medium text-[#6B7280] dark:text-[#9CA3AF]">
                  Guest: {podcast.guestName}
                </p>
              )}
              <h1 className="font-malayalam mt-1 text-[22px] sm:text-[26px] font-bold leading-snug text-[#111827] dark:text-white">
                {podcast.title}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-3 text-[13px] text-[#4B5563] dark:text-[#CBD5E1]">
                <span className="font-medium">{podcast.podcasterName}</span>
                {podcast.durationMinutes && (
                  <>
                    <span>•</span>
                    <span>{podcast.durationMinutes} Minutes</span>
                  </>
                )}
              </div>

              {podcast.description && (
                <p className="font-malayalam mt-5 whitespace-pre-line text-[15px] leading-relaxed text-[#374151] dark:text-[#E5E7EB]">
                  {podcast.description}
                </p>
              )}
            </div>
          </div>

          <aside className="hidden lg:block lg:sticky lg:top-28">
            <AdSlot
              slotKey="podcast-sidebar-right"
              fallbackWidth={160}
              fallbackHeight={600}
              eager
            />
          </aside>
        </div>
      </div>
    </main>
  );
}

export default function PodcastDetailPage(props: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  return (
    <AdsProvider layout="podcast">
      <Suspense fallback={null}>
        <Navbar />
      </Suspense>
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-[160px_minmax(0,1fr)_160px] gap-6 items-start">
              <div className="hidden lg:block h-[600px] w-[160px] animate-pulse bg-[#E5E7EB] dark:bg-[#1E293B]" />
              <div className="mx-auto w-full max-w-[960px]">
                <div className="aspect-video w-full animate-pulse rounded-lg bg-[#E5E7EB] dark:bg-[#1E293B]" />
              </div>
              <div className="hidden lg:block h-[600px] w-[160px] animate-pulse bg-[#E5E7EB] dark:bg-[#1E293B]" />
            </div>
          </div>
        }
      >
        <PodcastDetailContent {...props} />
      </Suspense>
      <Footer />
    </AdsProvider>
  );
}
