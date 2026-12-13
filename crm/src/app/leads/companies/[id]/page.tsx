import { CompanyFile } from "@/components/leads/CompanyFile";
import { requirePageOrgContext } from "@/lib/auth/context";

export const dynamic = "force-dynamic";
export const metadata = { title: "Company" };

export default async function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePageOrgContext();
  const { id } = await params;
  return <CompanyFile companyId={id} />;
}
