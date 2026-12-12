import { and, eq, or, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { companies, people } from "./schema";
import { normalizeEmail, normalizeLinkedinSlug } from "./identity";
import { inOrg } from "@/lib/tenancy/scope";
import { enrichPersonById, upsertPerson, withLeadTransaction, type LeadTransaction } from "./records";
import { normalizePhone } from "@/lib/calls/phone";
import { organizationPhoneCountry } from "@/lib/calls/phone.server";
import { crmMeetings, crmPersonContactPolicies, crmRecords } from "@/lib/crm/schema";
import { outreachLeads } from "@/lib/outreach/schema";
import { leads as linkedinLeads } from "@/lib/linkedin/schema";
import { callSessions } from "@/lib/calls/schema";
import { whatsappCampaignLeads } from "@/lib/whatsapp/schema";

export type ManualPersonInput = {
  email?: string | null;
  linkedinUrl?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  fullName?: string | null;
  title?: string | null;
  companyName?: string | null;
  companyDomain?: string | null;
  notes?: string | null;
  /** Free-form ("+91 98765 43210", "0091…"). Invalid input is dropped, not rejected — see normalizeManualPersonInput. */
  phone?: string | null;
  /** A label the team chose ("to contact", "imported"). Not a pipeline stage, and it never starts outreach. */
  status?: string | null;
  /** Where the row came from. Defaults to the manual import source. */
  source?: string | null;
};

const clean = (value: string | null | undefined) => value?.trim() || null;

/** `phoneCountry`: assumed for a number typed without a + (the organization's default phone country). */
export function normalizeManualPersonInput(input: ManualPersonInput, phoneCountry?: string) {
  const email = normalizeEmail(input.email);
  const linkedinUrl = normalizeLinkedinSlug(input.linkedinUrl);
  if (input.email && !email) throw new Error(`Invalid email address: ${input.email}`);
  if (input.linkedinUrl && !linkedinUrl) throw new Error(`Invalid LinkedIn profile URL: ${input.linkedinUrl}`);
  if (!email && !linkedinUrl) throw new Error("An Email or LinkedIn URL is required");
  return {
    email,
    linkedinUrl,
    firstName: clean(input.firstName),
    lastName: clean(input.lastName),
    fullName: clean(input.fullName),
    title: clean(input.title),
    companyName: clean(input.companyName),
    companyDomain: clean(input.companyDomain),
    notes: clean(input.notes),
    status: clean(input.status),
    source: clean(input.source),
    // A malformed phone number shouldn't fail the whole row — it's less
    // load-bearing than an email or LinkedIn identity, so it's just dropped.
    phone: input.phone ? normalizePhone(input.phone, phoneCountry) : null,
  };
}

/** Person-only manual import. It intentionally never writes any CRM table. */
export async function upsertManualPerson(input: ManualPersonInput) {
  const normalized = normalizeManualPersonInput(input, await organizationPhoneCountry());
  return withLeadTransaction(async (tx) => {
    const existing = await tx.select({ id: people.id }).from(people).where(and(inOrg(people), or(
      normalized.email ? sql`lower(${people.email}) = ${normalized.email}` : undefined,
      normalized.linkedinUrl ? eq(people.linkedinUrl, normalized.linkedinUrl) : undefined,
    )));
    const person = await upsertPerson(tx, {
      email: normalized.email,
      linkedinUrl: normalized.linkedinUrl,
      firstName: normalized.firstName,
      lastName: normalized.lastName,
      fullName: normalized.fullName,
      title: normalized.title,
      phone: normalized.phone,
      company: normalized.companyName || normalized.companyDomain ? {
        name: normalized.companyName,
        domain: normalized.companyDomain,
      } : null,
      raw: prospectRaw(normalized),
      source: normalized.source ?? "manual-people-import",
    });
    return { personId: person.id, created: existing.length === 0, person };
  });
}

const SOURCE_MAX = 80;

function prospectRaw(input: { notes: string | null; status: string | null }): Record<string, unknown> | undefined {
  const raw: Record<string, unknown> = {};
  if (input.notes) raw.notes = input.notes;
  if (input.status) raw.status = input.status;
  return Object.keys(raw).length ? raw : undefined;
}

function cleanSource(value: string | null | undefined): string | null {
  const source = clean(value);
  if (!source) return null;
  if (source.length > SOURCE_MAX) throw new Error(`Source must be at most ${SOURCE_MAX} characters`);
  return source;
}

export type ManualPersonPatch = {
  email?: string | null;
  linkedinUrl?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  fullName?: string | null;
  title?: string | null;
  companyName?: string | null;
  companyDomain?: string | null;
  notes?: string | null;
  status?: string | null;
  source?: string | null;
  phone?: string | null;
};

/** Updates one person by id. Omitted fields stay as they are. Never enrolls them or sends anything. */
export async function updateManualPerson(personId: string, patch: ManualPersonPatch) {
  const source = cleanSource(patch.source);
  const phoneCountry = patch.phone !== undefined ? await organizationPhoneCountry() : undefined;
  return withLeadTransaction(async (tx) => {
    const [existing] = await tx.select().from(people).where(and(inOrg(people), eq(people.id, personId))).limit(1);
    if (!existing) throw new Error("No prospect with that id in this organization");
    const raw: Record<string, unknown> = {};
    if (patch.notes !== undefined) raw.notes = clean(patch.notes) ?? "";
    if (patch.status !== undefined) raw.status = clean(patch.status) ?? "";
    const email = patch.email !== undefined ? normalizeEmail(patch.email) : existing.email;
    const linkedinUrl = patch.linkedinUrl !== undefined ? normalizeLinkedinSlug(patch.linkedinUrl) : existing.linkedinUrl;
    if (patch.email && !email) throw new Error(`Invalid email address: ${patch.email}`);
    if (patch.linkedinUrl && !linkedinUrl) throw new Error(`Invalid LinkedIn profile URL: ${patch.linkedinUrl}`);
    if (!email && !linkedinUrl) throw new Error("A prospect needs an email or a LinkedIn URL");
    const companyGiven = patch.companyName !== undefined || patch.companyDomain !== undefined;
    const person = await enrichPersonById(tx, personId, {
      email,
      linkedinUrl,
      firstName: patch.firstName,
      lastName: patch.lastName,
      fullName: patch.fullName,
      title: patch.title,
      phone: patch.phone !== undefined ? (patch.phone ? normalizePhone(patch.phone, phoneCountry) : null) : existing.phone,
      company: companyGiven ? {
        name: patch.companyName !== undefined ? patch.companyName : null,
        domain: patch.companyDomain !== undefined ? patch.companyDomain : null,
      } : null,
      raw: Object.keys(raw).length ? raw : undefined,
      source: source ?? existing.source,
    });
    if (source && source !== person.source) {
      const [updated] = await tx.update(people).set({ source, updatedAt: new Date() }).where(and(inOrg(people), eq(people.id, personId))).returning();
      return updated;
    }
    return person;
  });
}

function postgresCode(error: unknown): string | undefined {
  const current = error as { code?: string; cause?: unknown } | null;
  if (!current || typeof current !== "object") return undefined;
  if (typeof current.code === "string" && /^[0-9A-Z]{5}$/.test(current.code)) return current.code;
  return postgresCode(current.cause);
}

async function hasRow(query: Promise<{ id: string }[]>): Promise<boolean> {
  try {
    const rows = await query;
    return rows.length > 0;
  } catch (error) {
    if (postgresCode(error) === "42P01") return false;
    throw error;
  }
}

async function blockerLabels(tx: LeadTransaction, personId: string): Promise<string[]> {
  const checks: [string, () => Promise<{ id: string }[]>][] = [
    ["a CRM record", () => tx.select({ id: crmRecords.id }).from(crmRecords).where(eq(crmRecords.personId, personId)).limit(1)],
    ["an email campaign", () => tx.select({ id: outreachLeads.id }).from(outreachLeads).where(eq(outreachLeads.personId, personId)).limit(1)],
    ["a LinkedIn campaign", () => tx.select({ id: linkedinLeads.id }).from(linkedinLeads).where(eq(linkedinLeads.personId, personId)).limit(1)],
    ["a call", () => tx.select({ id: callSessions.id }).from(callSessions).where(eq(callSessions.personId, personId)).limit(1)],
    ["a meeting", () => tx.select({ id: crmMeetings.id }).from(crmMeetings).where(eq(crmMeetings.personId, personId)).limit(1)],
    ["a WhatsApp campaign", () => tx.select({ id: whatsappCampaignLeads.id }).from(whatsappCampaignLeads).where(eq(whatsappCampaignLeads.personId, personId)).limit(1)],
  ];
  const labels: string[] = [];
  for (const [label, query] of checks) {
    if (await hasRow(query())) labels.push(label);
  }
  return labels;
}

/**
 * Deletes a prospect who has never been put in a campaign or a CRM record.
 * Refuses when a row elsewhere still points at them, so history and sends
 * stay put. The caller must already have confirmed with the user.
 */
export async function deleteManualPerson(personId: string) {
  return withLeadTransaction(async (tx) => {
    const [existing] = await tx.select({ id: people.id, email: people.email, fullName: people.fullName }).from(people).where(and(inOrg(people), eq(people.id, personId))).limit(1);
    if (!existing) throw new Error("No prospect with that id in this organization");
    const blockers = await blockerLabels(tx, personId);
    if (blockers.length) {
      throw new Error(`This prospect was not deleted. They still have ${blockers.join(", ")}. Remove that first, in the app.`);
    }
    await tx.delete(crmPersonContactPolicies).where(eq(crmPersonContactPolicies.personId, personId));
    const [deleted] = await tx.delete(people).where(and(inOrg(people), eq(people.id, personId))).returning({ id: people.id });
    if (!deleted) throw new Error("No prospect with that id in this organization");
    return { personId: deleted.id };
  });
}

export async function loadManualPerson(personId: string) {
  const [row] = await db.select({ person: people, company: companies }).from(people)
    .leftJoin(companies, and(eq(companies.id, people.companyId), inOrg(companies)))
    .where(and(inOrg(people), eq(people.id, personId)))
    .limit(1);
  return row ?? null;
}
