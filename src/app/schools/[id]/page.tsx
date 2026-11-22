import SchoolDetails from "@/screens/SchoolDetails";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SchoolDetails id={id} />;
}
