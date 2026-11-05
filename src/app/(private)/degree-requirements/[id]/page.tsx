import { RecordWorkspace } from "@/features/records/workspace";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <RecordWorkspace
      resource="degree-requirements"
      mode="detail"
      id={(await params).id}
    />
  );
}
