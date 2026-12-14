import { PodcastForm } from "@/components/admin/podcasts/PodcastForm";

export default async function EditPodcastPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PodcastForm podcastId={id} />;
}
