import { MessageDetailView } from "@/components/admin/messages/MessageDetailView";

export default async function AdminMessageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MessageDetailView messageId={id} />;
}
