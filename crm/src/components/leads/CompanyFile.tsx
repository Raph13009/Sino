"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as Button from "@/components/alignui/button";
import * as Input from "@/components/alignui/input";
import { Frame, FrameHeader, FramePanel } from "@/components/analytics/kit/Frame";
import { ErrorState } from "@/components/crm/CrmLayout";
import { PageContainer, PageHeader } from "@/components/page/PageHeader";

type Dossier = {
  company: { id: string; name: string | null; domain: string; linkedinUrl: string | null };
  people: { id: string; name: string; title: string | null; email: string | null }[];
  opportunities: { id: string; title: string | null; categoryKey: string | null; people: { personId: string; name: string }[] }[];
};

type CompanyOption = { company: { id: string; name: string | null; domain: string } };

const fieldClass = "w-full rounded-lg bg-transparent px-3 py-2 text-paragraph-sm text-text-strong-950 outline-none";

export function CompanyFile({ companyId }: { companyId: string }) {
  const router = useRouter();
  const [data, setData] = useState<Dossier | null>(null);
  const [others, setOthers] = useState<CompanyOption[]>([]);
  const [targetId, setTargetId] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const [companyResponse, listResponse] = await Promise.all([
      fetch(`/api/leads/companies/${companyId}`),
      fetch("/api/leads/companies?limit=100"),
    ]);
    const body = await companyResponse.json().catch(() => ({}));
    if (!companyResponse.ok) {
      setError(typeof body.error === "string" ? body.error : "This company could not be opened");
      return;
    }
    setData(body as Dossier);
    const list = await listResponse.json().catch(() => ({ companies: [] }));
    setOthers((list.companies ?? []).filter((row: CompanyOption) => row.company.id !== companyId));
    setError("");
  }

  useEffect(() => { void load(); }, [companyId]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch(`/api/leads/companies/${companyId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: form.get("name"), domain: form.get("domain") }),
    });
    const body = await response.json().catch(() => ({}));
    setSaving(false);
    if (!response.ok) {
      setError(typeof body.error === "string" ? body.error : "The company could not be saved");
      return;
    }
    setData(body as Dossier);
  }

  async function merge() {
    if (!targetId) return;
    setSaving(true);
    setError("");
    const response = await fetch(`/api/leads/companies/${companyId}/merge`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ targetCompanyId: targetId }),
    });
    const body = await response.json().catch(() => ({}));
    setSaving(false);
    if (!response.ok) {
      setError(typeof body.error === "string" ? body.error : "The companies could not be merged");
      return;
    }
    router.push(`/leads/companies/${targetId}`);
  }

  if (!data && !error) return <PageContainer><p className="text-paragraph-sm text-text-sub-600">Loading company…</p></PageContainer>;
  if (!data) return <PageContainer><ErrorState message={error} onRetry={() => void load()} /></PageContainer>;

  return (
    <PageContainer>
      <PageHeader
        back={{ href: "/leads?tab=companies", label: "Companies" }}
        title={data.company.name || data.company.domain}
        description={data.company.domain}
      />
      {error && <div className="mt-4"><ErrorState message={error} /></div>}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Frame>
          <FrameHeader title="Company" description="The domain is the identity. A duplicate with the same domain is the same company." />
          <FramePanel>
            <form className="grid gap-3" onSubmit={(event) => void save(event)}>
              <label className="block">
                <span className="mb-1.5 block text-label-xs text-text-sub-600">Name</span>
                <Input.Root><Input.Wrapper><Input.Input name="name" defaultValue={data.company.name ?? ""} className={fieldClass} /></Input.Wrapper></Input.Root>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-label-xs text-text-sub-600">Domain</span>
                <Input.Root><Input.Wrapper><Input.Input name="domain" defaultValue={data.company.domain} className={fieldClass} /></Input.Wrapper></Input.Root>
              </label>
              <Button.Root type="submit" variant="primary" mode="filled" size="small" disabled={saving}>Save company</Button.Root>
            </form>
          </FramePanel>
        </Frame>
        <Frame>
          <FrameHeader title="Merge a duplicate" description="Every contact moves onto the company you keep. This company is then removed." />
          <FramePanel>
            <div className="flex flex-wrap items-center gap-2">
              <select aria-label="Company to keep" value={targetId} onChange={(event) => setTargetId(event.target.value)} className="h-10 min-w-0 flex-1 rounded-lg bg-bg-white-0 px-3 text-paragraph-sm ring-1 ring-inset ring-stroke-soft-200">
                <option value="">Choose the company to keep</option>
                {others.map((row) => <option key={row.company.id} value={row.company.id}>{row.company.name || row.company.domain} · {row.company.domain}</option>)}
              </select>
              <Button.Root type="button" variant="neutral" mode="stroke" size="small" disabled={saving || !targetId} onClick={() => void merge()}>Merge into it</Button.Root>
            </div>
          </FramePanel>
        </Frame>
        <Frame>
          <FrameHeader title="People" description={`${data.people.length} at this company`} />
          <FramePanel>
            <ul className="space-y-2">
              {data.people.length === 0 && <li className="text-paragraph-sm text-text-soft-400">No contacts yet.</li>}
              {data.people.map((person) => (
                <li key={person.id}>
                  <Link href={`/leads/people/${person.id}`} className="text-label-sm text-text-strong-950 hover:underline">{person.name}</Link>
                  <p className="text-paragraph-xs text-text-sub-600">{[person.title, person.email].filter(Boolean).join(" · ")}</p>
                </li>
              ))}
            </ul>
          </FramePanel>
        </Frame>
        <Frame>
          <FrameHeader title="Opportunities" />
          <FramePanel>
            <ul className="space-y-3">
              {data.opportunities.length === 0 && <li className="text-paragraph-sm text-text-soft-400">No opportunity yet.</li>}
              {data.opportunities.map((deal) => (
                <li key={deal.id}>
                  <Link href={`/crm/records/${deal.id}`} className="text-label-sm text-text-strong-950 hover:underline">{deal.title || "Untitled opportunity"}</Link>
                  <p className="text-paragraph-xs text-text-sub-600">{deal.categoryKey ?? "no stage"} · {deal.people.map((person) => person.name).join(", ")}</p>
                </li>
              ))}
            </ul>
          </FramePanel>
        </Frame>
      </div>
    </PageContainer>
  );
}
