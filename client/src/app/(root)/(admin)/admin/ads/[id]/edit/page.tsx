import { AdForm } from "@/components/admin/ads/AdForm";

export default async function EditAdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdForm adId={id} />;
}
