import { RecordWorkspace } from "@/features/records/workspace";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <RecordWorkspace resource="mcat-plans" mode="edit" id={(await params).id} />
  );
}
