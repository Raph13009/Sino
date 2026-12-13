"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as Button from "@/components/alignui/button";
import * as Input from "@/components/alignui/input";
import { Frame, FrameHeader, FramePanel } from "@/components/analytics/kit/Frame";
import { Badge, ErrorState } from "@/components/crm/CrmLayout";
import { PageContainer, PageHeader } from "@/components/page/PageHeader";

type Person = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  fullName: string;
  email: string | null;
  linkedinUrl: string | null;
  phone: string | null;
  title: string | null;
  status: string;
  notes: string;
};

type Opportunity = {
  id: string;
  title: string | null;
  categoryKey: string | null;
  workflowState: string;
  people: { personId: string; name: string; title: string | null; role: string }[];
};

type Interaction = {
  id: string;
  channel: string;
  direction: string;
  body: string;
  occurredAt: string;
  source: string;
};

type Task = { id: string; recordId: string; title: string; notes: string | null; dueAt: string; status: string };

type Dossier = {
  person: Person;
  company: { id: string; name: string | null; domain: string; linkedinUrl: string | null } | null;
  opportunities: Opportunity[];
  interactions: Interaction[];
  tasks: Task[];
};

const STAGES = [
  { value: "interested", label: "Interested" },
  { value: "customer", label: "Customer" },
  { value: "not_interested", label: "Not interested" },
  { value: "other", label: "Other" },
] as const;

const fieldClass = "w-full rounded-lg bg-transparent px-3 py-2 text-paragraph-sm text-text-strong-950 outline-none placeholder:text-text-soft-400";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-label-xs text-text-sub-600">{label}</span>
      <Input.Root size="medium"><Input.Wrapper>{children}</Input.Wrapper></Input.Root>
    </label>
  );
}

function stageLabel(value: string | null) {
  return STAGES.find((stage) => stage.value === value)?.label ?? "Not in a pipeline";
}

export function PersonFile({ personId, variant = "page", onOpenPerson }: { personId: string; variant?: "page" | "panel"; onOpenPerson?: (personId: string) => void }) {
  const [data, setData] = useState<Dossier | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [dealTitle, setDealTitle] = useState("");
  const [stage, setStage] = useState("interested");
  const [colleagues, setColleagues] = useState<{ id: string; name: string; title: string | null }[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [interaction, setInteraction] = useState({ channel: "linkedin", direction: "inbound", occurredAt: "", body: "" });
  const [task, setTask] = useState({ title: "", dueAt: "", notes: "" });

  async function load() {
    const response = await fetch(`/api/leads/people/${personId}`);
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(typeof body.error === "string" ? body.error : "This contact could not be opened");
      return;
    }
    setData(body as Dossier);
    setError("");
    const current = (body as Dossier).opportunities[0];
    if (current?.title) setDealTitle(current.title);
    if (current?.categoryKey) setStage(current.categoryKey);
    const companyId = (body as Dossier).company?.id;
    if (companyId) {
      const companyResponse = await fetch(`/api/leads/companies/${companyId}`);
      const companyBody = await companyResponse.json().catch(() => ({}));
      const people = Array.isArray(companyBody.people) ? companyBody.people as { id: string; name: string; title: string | null }[] : [];
      setColleagues(people.filter((person) => person.id !== personId));
    }
  }

  useEffect(() => { void load(); }, [personId]);

  async function saveContact(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!data) return;
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch(`/api/leads/people/${personId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        firstName: form.get("firstName"),
        lastName: form.get("lastName"),
        title: form.get("title"),
        email: form.get("email"),
        linkedinUrl: form.get("linkedinUrl"),
        phone: form.get("phone"),
        company: form.get("company"),
        companyDomain: form.get("companyDomain"),
        status: form.get("status"),
        notes: form.get("notes"),
      }),
    });
    const body = await response.json().catch(() => ({}));
    setSaving(false);
    if (!response.ok) {
      setError(typeof body.error === "string" ? body.error : "The contact could not be saved");
      return;
    }
    setData(body as Dossier);
  }

  async function openDeal(event: React.FormEvent) {
    event.preventDefault();
    if (!data) return;
    setSaving(true);
    setError("");
    const others = selected;
    const response = await fetch("/api/crm/opportunities", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ personId, title: dealTitle, categoryKey: stage, participantIds: others }),
    });
    const body = await response.json().catch(() => ({}));
    setSaving(false);
    if (!response.ok) {
      setError(typeof body.error === "string" ? body.error : "The opportunity could not be opened");
      return;
    }
    await load();
  }

  async function changeStage(recordId: string, categoryKey: string) {
    setError("");
    const response = await fetch(`/api/crm/records/${recordId}/manual-stage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ categoryKey }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(typeof body.error === "string" ? body.error : "The stage could not be changed");
      return;
    }
    await load();
  }

  async function addInteraction(event: React.FormEvent) {
    event.preventDefault();
    const recordId = data?.opportunities[0]?.id;
    if (!recordId) {
      setError("Open an opportunity first, then log the exchange on it.");
      return;
    }
    setSaving(true);
    setError("");
    const response = await fetch(`/api/crm/records/${recordId}/interactions`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ personId, ...interaction }),
    });
    const body = await response.json().catch(() => ({}));
    setSaving(false);
    if (!response.ok) {
      setError(typeof body.error === "string" ? body.error : "The interaction could not be saved");
      return;
    }
    setInteraction({ channel: "linkedin", direction: "inbound", occurredAt: "", body: "" });
    await load();
  }

  async function addTask(event: React.FormEvent) {
    event.preventDefault();
    const recordId = data?.opportunities[0]?.id;
    if (!recordId) {
      setError("Open an opportunity first, then add the follow-up on it.");
      return;
    }
    setSaving(true);
    setError("");
    const response = await fetch(`/api/crm/records/${recordId}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: task.title, dueAt: new Date(task.dueAt).toISOString(), notes: task.notes || null }),
    });
    const body = await response.json().catch(() => ({}));
    setSaving(false);
    if (!response.ok) {
      setError(typeof body.error === "string" ? body.error : "The follow-up could not be saved");
      return;
    }
    setTask({ title: "", dueAt: "", notes: "" });
    await load();
  }

  async function syncLinkedin() {
    setSaving(true);
    setError("");
    const response = await fetch(`/api/leads/people/${personId}/linkedin`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ recordId: data?.opportunities[0]?.id ?? null }),
    });
    const body = await response.json().catch(() => ({}));
    setSaving(false);
    if (!response.ok) {
      setError(typeof body.error === "string" ? body.error : "LinkedIn could not be read");
      return;
    }
    setError(typeof body.message === "string" ? body.message : "");
    await load();
  }

  const panel = variant === "panel";
  const frame = (node: React.ReactNode) => panel ? <div className="px-4 py-4">{node}</div> : <PageContainer>{node}</PageContainer>;

  if (!data && !error) {
    return frame(<p className="text-paragraph-sm text-text-sub-600">Loading contact…</p>);
  }
  if (!data) {
    return frame(<ErrorState message={error} onRetry={() => void load()} />);
  }

  const person = data.person;
  const linkedinHref = person.linkedinUrl ? `https://www.linkedin.com/in/${person.linkedinUrl}` : null;

  const body = (
    <>
      {panel ? (
        <div className="mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="min-w-0 truncate text-label-md text-text-strong-950">{person.fullName}</h2>
            <Badge tone={data.opportunities[0]?.categoryKey === "interested" ? "success" : "neutral"}>{stageLabel(data.opportunities[0]?.categoryKey ?? null)}</Badge>
          </div>
          <p className="mt-0.5 truncate text-paragraph-xs text-text-sub-600">{person.title || "No job title yet"}</p>
        </div>
      ) : (
        <PageHeader
          back={{ href: "/leads", label: "Leads" }}
          title={person.fullName}
          description={person.title || "No job title yet"}
          badge={<Badge tone={data.opportunities[0]?.categoryKey === "interested" ? "success" : "neutral"}>{stageLabel(data.opportunities[0]?.categoryKey ?? null)}</Badge>}
        />
      )}
      {error && <div className={panel ? "mb-4" : "mt-4"}><ErrorState message={error} /></div>}
      <div className={panel ? "grid gap-4" : "mt-6 grid gap-4 lg:grid-cols-2"}>
        <Frame>
          <FrameHeader title="Contact" description="Saved on the person. Nothing here sends a message." />
          <FramePanel>
            <form className={panel ? "grid gap-3" : "grid gap-3 sm:grid-cols-2"} onSubmit={(event) => void saveContact(event)}>
              <Field label="First name"><Input.Input name="firstName" defaultValue={person.firstName ?? ""} className={fieldClass} /></Field>
              <Field label="Last name"><Input.Input name="lastName" defaultValue={person.lastName ?? ""} className={fieldClass} /></Field>
              <Field label="Job title"><Input.Input name="title" defaultValue={person.title ?? ""} className={fieldClass} /></Field>
              <Field label="Status label"><Input.Input name="status" defaultValue={person.status} className={fieldClass} /></Field>
              <Field label="Email"><Input.Input name="email" type="email" defaultValue={person.email ?? ""} className={fieldClass} /></Field>
              <Field label="Phone"><Input.Input name="phone" defaultValue={person.phone ?? ""} className={fieldClass} /></Field>
              <Field label="LinkedIn"><Input.Input name="linkedinUrl" defaultValue={person.linkedinUrl ?? ""} className={fieldClass} /></Field>
              <Field label="Company"><Input.Input name="company" defaultValue={data.company?.name ?? ""} className={fieldClass} /></Field>
              <Field label="Domain"><Input.Input name="companyDomain" defaultValue={data.company?.domain ?? ""} className={fieldClass} /></Field>
              <div className={panel ? undefined : "sm:col-span-2"}>
                <label className="block">
                  <span className="mb-1.5 block text-label-xs text-text-sub-600">Notes</span>
                  <textarea name="notes" defaultValue={person.notes} rows={4} className="w-full rounded-lg bg-bg-white-0 px-3 py-2 text-paragraph-sm text-text-strong-950 shadow-regular-xs outline-none ring-1 ring-inset ring-stroke-soft-200 focus:ring-stroke-strong-950" />
                </label>
              </div>
              <div className={panel ? "flex flex-wrap items-center gap-3" : "flex flex-wrap items-center gap-3 sm:col-span-2"}>
                <Button.Root type="submit" variant="primary" mode="filled" size="small" disabled={saving}>Save contact</Button.Root>
                {data.company && <Link href={`/leads/companies/${data.company.id}`} className="text-label-sm text-text-sub-600 underline-offset-2 hover:underline">{data.company.name || data.company.domain}</Link>}
                {linkedinHref && <a href={linkedinHref} target="_blank" rel="noreferrer" className="text-label-sm text-text-sub-600 underline-offset-2 hover:underline">LinkedIn profile</a>}
              </div>
            </form>
          </FramePanel>
        </Frame>

        <Frame>
          <FrameHeader title="Opportunity" description="One deal, several people. Opening it does not start a campaign." />
          <FramePanel>
            {data.opportunities.map((deal) => (
              <div key={deal.id} className="mb-4 rounded-xl bg-bg-white-0 p-3 ring-1 ring-inset ring-stroke-soft-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link href={`/crm/records/${deal.id}`} className="text-label-sm text-text-strong-950 hover:underline">{deal.title || "Untitled opportunity"}</Link>
                  <select
                    aria-label="Pipeline stage"
                    value={deal.categoryKey ?? "other"}
                    onChange={(event) => void changeStage(deal.id, event.target.value)}
                    className="rounded-lg bg-bg-white-0 px-2 py-1 text-label-xs text-text-strong-950 ring-1 ring-inset ring-stroke-soft-200"
                  >
                    {STAGES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                  </select>
                </div>
                <ul className="mt-2 space-y-1">
                  {deal.people.map((contact) => (
                    <li key={contact.personId} className="text-paragraph-xs text-text-sub-600">
                      {onOpenPerson ? <button type="button" onClick={() => onOpenPerson(contact.personId)} className="hover:underline">{contact.name}</button> : <Link href={`/leads/people/${contact.personId}`} className="hover:underline">{contact.name}</Link>}
                      {contact.role === "primary" ? " · primary" : ""}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <form className="grid gap-3" onSubmit={(event) => void openDeal(event)}>
              <Field label="Opportunity name"><Input.Input value={dealTitle} onChange={(event) => setDealTitle(event.target.value)} required className={fieldClass} /></Field>
              <label className="block">
                <span className="mb-1.5 block text-label-xs text-text-sub-600">Stage</span>
                <select value={stage} onChange={(event) => setStage(event.target.value)} className="h-10 w-full rounded-lg bg-bg-white-0 px-3 text-paragraph-sm ring-1 ring-inset ring-stroke-soft-200">
                  {STAGES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </label>
              {colleagues.length > 0 && (
                <fieldset>
                  <legend className="mb-1.5 text-label-xs text-text-sub-600">Also on this opportunity</legend>
                  <ul className="space-y-1.5">
                    {colleagues.map((colleague) => (
                      <li key={colleague.id}>
                        <label className="flex items-center gap-2 text-paragraph-sm text-text-strong-950">
                          <input
                            type="checkbox"
                            checked={selected.includes(colleague.id)}
                            onChange={(event) => setSelected((current) => event.target.checked ? [...current, colleague.id] : current.filter((id) => id !== colleague.id))}
                          />
                          {colleague.name}{colleague.title ? ` · ${colleague.title}` : ""}
                        </label>
                      </li>
                    ))}
                  </ul>
                </fieldset>
              )}
              <Button.Root type="submit" variant="primary" mode="filled" size="small" disabled={saving || !dealTitle.trim()}>
                {data.opportunities.length ? "Update opportunity" : "Open opportunity"}
              </Button.Root>
            </form>
          </FramePanel>
        </Frame>

        <Frame>
          <FrameHeader title="History" description="A past exchange. Saving it does not send anything." actions={<Button.Root type="button" variant="neutral" mode="stroke" size="xsmall" disabled={saving} onClick={() => void syncLinkedin()}>Sync LinkedIn</Button.Root>} />
          <FramePanel>
            <ul className="mb-4 space-y-3">
              {data.interactions.length === 0 && <li className="text-paragraph-sm text-text-soft-400">No exchanges yet.</li>}
              {data.interactions.map((item) => (
                <li key={item.id} className="rounded-xl bg-bg-white-0 p-3 ring-1 ring-inset ring-stroke-soft-200">
                  <p className="text-label-xs text-text-sub-600">{new Date(item.occurredAt).toLocaleString()} · {item.channel} · {item.direction}{item.source === "unipile" ? " · LinkedIn" : ""}</p>
                  <p className="mt-1 whitespace-pre-wrap text-paragraph-sm text-text-strong-950">{item.body}</p>
                </li>
              ))}
            </ul>
            <form className="grid gap-3" onSubmit={(event) => void addInteraction(event)}>
              <div className={panel ? "grid gap-3" : "grid gap-3 sm:grid-cols-3"}>
                <label className="block">
                  <span className="mb-1.5 block text-label-xs text-text-sub-600">Channel</span>
                  <select value={interaction.channel} onChange={(event) => setInteraction({ ...interaction, channel: event.target.value })} className="h-10 w-full rounded-lg bg-bg-white-0 px-3 text-paragraph-sm ring-1 ring-inset ring-stroke-soft-200">
                    <option value="linkedin">LinkedIn</option>
                    <option value="email">Email</option>
                    <option value="phone">Phone</option>
                    <option value="meeting">Meeting</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-label-xs text-text-sub-600">Direction</span>
                  <select value={interaction.direction} onChange={(event) => setInteraction({ ...interaction, direction: event.target.value })} className="h-10 w-full rounded-lg bg-bg-white-0 px-3 text-paragraph-sm ring-1 ring-inset ring-stroke-soft-200">
                    <option value="inbound">Inbound</option>
                    <option value="outbound">Outbound</option>
                  </select>
                </label>
                <Field label="Date"><Input.Input type="datetime-local" required value={interaction.occurredAt} onChange={(event) => setInteraction({ ...interaction, occurredAt: event.target.value })} className={fieldClass} /></Field>
              </div>
              <textarea required value={interaction.body} onChange={(event) => setInteraction({ ...interaction, body: event.target.value })} rows={3} placeholder="What was said" className="w-full rounded-lg bg-bg-white-0 px-3 py-2 text-paragraph-sm shadow-regular-xs outline-none ring-1 ring-inset ring-stroke-soft-200" />
              <Button.Root type="submit" variant="neutral" mode="stroke" size="small" disabled={saving}>Log interaction</Button.Root>
            </form>
          </FramePanel>
        </Frame>

        <Frame>
          <FrameHeader title="Follow-ups" description="A task with a date. It does not send the message for you." />
          <FramePanel>
            <ul className="mb-4 space-y-2">
              {data.tasks.length === 0 && <li className="text-paragraph-sm text-text-soft-400">No follow-ups yet.</li>}
              {data.tasks.map((item) => (
                <li key={item.id} className="flex items-baseline justify-between gap-3 text-paragraph-sm">
                  <span className="text-text-strong-950">{item.title}</span>
                  <span className="shrink-0 text-text-sub-600">{item.status} · {new Date(item.dueAt).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
            <form className="grid gap-3" onSubmit={(event) => void addTask(event)}>
              <Field label="Task"><Input.Input required value={task.title} onChange={(event) => setTask({ ...task, title: event.target.value })} className={fieldClass} /></Field>
              <Field label="Follow-up date"><Input.Input type="date" required value={task.dueAt} onChange={(event) => setTask({ ...task, dueAt: event.target.value })} className={fieldClass} /></Field>
              <Button.Root type="submit" variant="neutral" mode="stroke" size="small" disabled={saving}>Add follow-up</Button.Root>
            </form>
          </FramePanel>
        </Frame>
      </div>
    </>
  );

  return frame(body);
}
