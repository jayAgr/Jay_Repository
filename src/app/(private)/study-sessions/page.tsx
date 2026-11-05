import { RecordWorkspace, type Filters } from "@/features/records/workspace";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Filters>;
}) {
  return (
    <RecordWorkspace resource="study-sessions" filters={await searchParams} />
  );
}
