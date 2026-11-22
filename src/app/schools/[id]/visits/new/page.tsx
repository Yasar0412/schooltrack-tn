import AddVisit from "@/screens/AddVisit";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AddVisit id={id} />;
}
