import { PersonFile } from "@/components/leads/PersonFile";
import { requirePageOrgContext } from "@/lib/auth/context";

export const dynamic = "force-dynamic";
export const metadata = { title: "Contact" };

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePageOrgContext();
  const { id } = await params;
  return <PersonFile personId={id} />;
}
