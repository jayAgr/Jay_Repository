import { RecordWorkspace, type Filters } from "@/features/records/workspace";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Filters>;
}) {
  return (
    <RecordWorkspace
      resource="degree-requirements"
      filters={await searchParams}
    />
  );
}
