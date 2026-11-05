import { RecordWorkspace } from "@/features/records/workspace";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <RecordWorkspace
      resource="reminders"
      mode="detail"
      id={(await params).id}
    />
  );
}
