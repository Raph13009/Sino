/**
 * A CRM record opened by hand: no campaign, no detected reply, no send.
 *
 * The record is still a native crm_records row (src/lib/crm/records.ts). Extra
 * people sit in crm_record_participants. Past conversations sit in
 * manual_interactions and never enter the outreach sender.
 */
import { and, asc, desc, eq, inArray, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import { normalizeCompanyDomain } from "@/lib/leads/identity";
import { companies, people } from "@/lib/leads/schema";
import { PlatformNotConnectedError } from "@/lib/platform/credentials";
import { currentOrganizationId, inOrg } from "@/lib/tenancy/scope";
import { findChatIdWithAttendee, getLinkedInAccounts, getProfile, listChatMessages } from "@/services/unipile.service";
import { getOrCreateCrmRecordForCall, lockCrmRecord } from "./records";
import { CrmConflictError, CrmNotFoundError, withCrmTransaction } from "./repository";
import { setStageWithoutReplyInTransaction } from "./stageSet";
import { crmRecordParticipants, crmRecords, crmSubcategories, manualInteractions } from "./schema";
import { createRecordTask, listTasksForRecord } from "./tasks";
import type { CrmCategoryKey } from "./schema";

const CATEGORIES = new Set<CrmCategoryKey>(["customer", "interested", "not_interested", "other"]);
const CHANNELS = new Set(["linkedin", "email", "phone", "meeting"]);
const DIRECTIONS = new Set(["inbound", "outbound"]);

export function assertManualCategory(value: string): CrmCategoryKey {
  if (!CATEGORIES.has(value as CrmCategoryKey)) {
    throw new CrmConflictError("categoryKey must be one of: customer, interested, not_interested, other");
  }
  return value as CrmCategoryKey;
}

function cleanTitle(value: string): string {
  const title = value.trim();
  if (!title) throw new CrmConflictError("An opportunity needs a name");
  if (title.length > 200) throw new CrmConflictError("An opportunity name is at most 200 characters");
  return title;
}

async function personInOrg(personId: string) {
  const [person] = await db.select().from(people).where(and(inOrg(people), eq(people.id, personId))).limit(1);
  if (!person) throw new CrmNotFoundError("Person", personId);
  return person;
}

async function companyInOrg(companyId: string) {
  const [company] = await db.select().from(companies).where(and(inOrg(companies), eq(companies.id, companyId))).limit(1);
  if (!company) throw new CrmNotFoundError("Company", companyId);
  return company;
}

async function attachPerson(recordId: string, personId: string, role: "primary" | "participant") {
  await personInOrg(personId);
  await db.insert(crmRecordParticipants).values({
    organizationId: currentOrganizationId(),
    recordId,
    personId,
    role,
  }).onConflictDoNothing({ target: [crmRecordParticipants.recordId, crmRecordParticipants.personId] });
}

/**
 * Opens (or reuses) the person's CRM record, names it, sets the stage, and
 * attaches the other people. Nothing is enrolled and nothing is sent.
 */
export async function openManualOpportunity(input: {
  personId: string;
  title: string;
  categoryKey?: CrmCategoryKey;
  subcategoryId?: string | null;
  participantIds?: string[];
}) {
  const title = cleanTitle(input.title);
  const categoryKey = input.categoryKey ?? "interested";
  assertManualCategory(categoryKey);
  await personInOrg(input.personId);

  const opened = await withCrmTransaction(async (tx) => {
    const result = await getOrCreateCrmRecordForCall(tx, {
      personId: input.personId,
      cause: "manual",
      actorType: "authenticated_operator",
      actorRef: "manual",
    });
    const [named] = await tx.update(crmRecords).set({ title, updatedAt: new Date() })
      .where(eq(crmRecords.id, result.record.id)).returning();
    return { record: named ?? result.record, created: result.created };
  });

  await attachPerson(opened.record.id, input.personId, "primary");
  for (const personId of input.participantIds ?? []) {
    if (personId !== input.personId) await attachPerson(opened.record.id, personId, "participant");
  }

  const record = opened.record.latestInboundMessageId
    ? opened.record
    : await setManualStage(opened.record.id, {
      categoryKey,
      subcategoryId: input.subcategoryId ?? null,
    });
  return { recordId: record.id, created: opened.created, title: record.title, categoryKey: record.categoryKey, contextVersion: record.contextVersion };
}

/** Puts the record in a stage and leaves it idle. Does not start a sequence. */
export async function setManualStage(recordId: string, input: { categoryKey: CrmCategoryKey; subcategoryId?: string | null }) {
  assertManualCategory(input.categoryKey);
  return withCrmTransaction(async (tx) => {
    const before = await lockCrmRecord(tx, recordId);
    if (before.latestInboundMessageId) {
      throw new CrmConflictError("This record already has a reply in AgentSDR. Move it from the record page so its sequence stays in charge.");
    }
    const subcategoryId = input.subcategoryId ?? null;
    if (before.categoryKey === input.categoryKey && before.subcategoryId === subcategoryId) return before;
    let doNotContact = false;
    if (subcategoryId) {
      const [subcategory] = await tx.select().from(crmSubcategories).where(eq(crmSubcategories.id, subcategoryId)).limit(1);
      if (!subcategory || subcategory.pipelineId !== before.pipelineId || subcategory.categoryKey !== input.categoryKey) {
        throw new CrmConflictError("That stage does not belong to this pipeline");
      }
      doNotContact = subcategory.key === "do_not_contact";
    }
    await setStageWithoutReplyInTransaction(tx, before, {
      categoryKey: input.categoryKey,
      subcategoryId,
      doNotContact,
      source: "human",
      actorType: "authenticated_operator",
      actorRef: "manual",
      reason: "Stage set by hand",
      doNotContactReason: "Marked do not contact by hand",
      eventMeta: { via: "manual" },
      interruptReason: "stage_set_manually",
      workflowReason: "Stage set by hand",
    });
    return lockCrmRecord(tx, recordId);
  });
}

export async function addOpportunityContact(recordId: string, personId: string) {
  const [record] = await db.select({ id: crmRecords.id, personId: crmRecords.personId })
    .from(crmRecords).where(and(inOrg(crmRecords), eq(crmRecords.id, recordId))).limit(1);
  if (!record) throw new CrmNotFoundError("CRM record", recordId);
  await attachPerson(recordId, personId, personId === record.personId ? "primary" : "participant");
  return { recordId, personId };
}

export async function logManualInteraction(input: {
  personId: string;
  recordId?: string | null;
  channel: string;
  direction: string;
  body: string;
  occurredAt: Date;
  source?: "manual" | "unipile";
  externalId?: string | null;
}) {
  if (!CHANNELS.has(input.channel)) throw new CrmConflictError("channel must be one of: linkedin, email, phone, meeting");
  if (!DIRECTIONS.has(input.direction)) throw new CrmConflictError("direction must be inbound or outbound");
  const body = input.body.trim();
  if (!body) throw new CrmConflictError("An interaction needs some content");
  if (body.length > 8000) throw new CrmConflictError("An interaction is at most 8000 characters");
  if (Number.isNaN(input.occurredAt.getTime())) throw new CrmConflictError("occurredAt must be a date");
  if (input.occurredAt.getTime() > Date.now() + 60_000) throw new CrmConflictError("An interaction cannot be dated in the future");
  await personInOrg(input.personId);
  if (input.recordId) {
    const [record] = await db.select({ id: crmRecords.id }).from(crmRecords)
      .where(and(inOrg(crmRecords), eq(crmRecords.id, input.recordId))).limit(1);
    if (!record) throw new CrmNotFoundError("CRM record", input.recordId);
  }
  if (input.externalId) {
    const [existing] = await db.select().from(manualInteractions).where(and(
      inOrg(manualInteractions),
      eq(manualInteractions.externalId, input.externalId),
    )).limit(1);
    if (existing) return existing;
  }
  const [created] = await db.insert(manualInteractions).values({
    organizationId: currentOrganizationId(),
    personId: input.personId,
    recordId: input.recordId ?? null,
    channel: input.channel,
    direction: input.direction,
    body,
    occurredAt: input.occurredAt,
    source: input.source ?? "manual",
    externalId: input.externalId ?? null,
  }).returning();
  if (!created) throw new Error("The interaction was not saved");
  if (input.recordId) {
    await db.update(crmRecords).set({
      lastInteractionAt: input.occurredAt,
      updatedAt: new Date(),
    }).where(and(inOrg(crmRecords), eq(crmRecords.id, input.recordId)));
  }
  return created;
}

export async function addManualTask(recordId: string, input: { title: string; dueAt: Date; notes?: string | null }) {
  return createRecordTask(recordId, {
    title: input.title,
    dueAt: input.dueAt,
    notes: input.notes ?? null,
  }, { actorType: "authenticated_operator", actorRef: "manual" });
}

export async function listPersonInteractions(personId: string) {
  await personInOrg(personId);
  return db.select().from(manualInteractions)
    .where(and(inOrg(manualInteractions), eq(manualInteractions.personId, personId)))
    .orderBy(desc(manualInteractions.occurredAt));
}

function personName(person: { fullName: string | null; firstName: string | null; lastName: string | null; email: string | null }) {
  return person.fullName?.trim()
    || `${person.firstName ?? ""} ${person.lastName ?? ""}`.trim()
    || person.email
    || "Unnamed person";
}

export async function loadPersonDossier(personId: string) {
  const person = await personInOrg(personId);
  const [company] = person.companyId
    ? await db.select().from(companies).where(and(inOrg(companies), eq(companies.id, person.companyId))).limit(1)
    : [];
  const ownRecords = await db.select().from(crmRecords).where(and(inOrg(crmRecords), eq(crmRecords.personId, personId)));
  const memberships = await db.select().from(crmRecordParticipants)
    .where(and(inOrg(crmRecordParticipants), eq(crmRecordParticipants.personId, personId)));
  const extraIds = memberships.map((row) => row.recordId).filter((id) => !ownRecords.some((record) => record.id === id));
  const extraRecords = extraIds.length
    ? await db.select().from(crmRecords).where(and(inOrg(crmRecords), inArray(crmRecords.id, extraIds)))
    : [];
  const records = [...ownRecords, ...extraRecords];
  const recordIds = records.map((record) => record.id);
  const participants = recordIds.length
    ? await db.select({
      recordId: crmRecordParticipants.recordId,
      role: crmRecordParticipants.role,
      personId: people.id,
      fullName: people.fullName,
      firstName: people.firstName,
      lastName: people.lastName,
      email: people.email,
      title: people.title,
    }).from(crmRecordParticipants)
      .innerJoin(people, eq(people.id, crmRecordParticipants.personId))
      .where(and(inOrg(crmRecordParticipants), inArray(crmRecordParticipants.recordId, recordIds)))
    : [];
  const interactions = await listPersonInteractions(personId);
  const tasks = [];
  for (const record of records) tasks.push(...await listTasksForRecord(record.id));
  const raw = (person.raw ?? {}) as Record<string, unknown>;
  return {
    person: {
      id: person.id,
      firstName: person.firstName,
      lastName: person.lastName,
      fullName: personName(person),
      email: person.email,
      linkedinUrl: person.linkedinUrl,
      phone: person.phone,
      title: person.title,
      status: typeof raw.status === "string" ? raw.status : "",
      notes: typeof raw.notes === "string" ? raw.notes : "",
    },
    company: company ? { id: company.id, name: company.name, domain: company.domain, linkedinUrl: company.linkedinUrl } : null,
    opportunities: records.map((record) => ({
      id: record.id,
      title: record.title,
      categoryKey: record.categoryKey,
      subcategoryId: record.subcategoryId,
      workflowState: record.workflowState,
      contextVersion: record.contextVersion,
      people: participants.filter((row) => row.recordId === record.id).map((row) => ({
        personId: row.personId,
        name: personName(row),
        title: row.title,
        role: row.role,
      })),
    })),
    interactions: interactions.map((row) => ({
      id: row.id,
      channel: row.channel,
      direction: row.direction,
      body: row.body,
      occurredAt: row.occurredAt.toISOString(),
      source: row.source,
      recordId: row.recordId,
    })),
    tasks: tasks.map((task) => ({
      id: task.id,
      recordId: task.crmRecordId,
      title: task.title,
      notes: task.notes,
      dueAt: task.dueAt,
      status: task.status,
    })),
  };
}

export async function loadRecordSide(recordId: string) {
  const [record] = await db.select().from(crmRecords).where(and(inOrg(crmRecords), eq(crmRecords.id, recordId))).limit(1);
  if (!record) throw new CrmNotFoundError("CRM record", recordId);
  const participants = await db.select({
    personId: people.id,
    fullName: people.fullName,
    firstName: people.firstName,
    lastName: people.lastName,
    email: people.email,
    title: people.title,
    role: crmRecordParticipants.role,
  }).from(crmRecordParticipants)
    .innerJoin(people, eq(people.id, crmRecordParticipants.personId))
    .where(and(inOrg(crmRecordParticipants), eq(crmRecordParticipants.recordId, recordId)));
  const interactions = await db.select().from(manualInteractions)
    .where(and(inOrg(manualInteractions), eq(manualInteractions.recordId, recordId)))
    .orderBy(desc(manualInteractions.occurredAt));
  return {
    title: record.title,
    categoryKey: record.categoryKey,
    workflowState: record.workflowState,
    people: participants.map((row) => ({
      personId: row.personId,
      name: personName(row),
      title: row.title,
      role: row.role,
    })),
    interactions: interactions.map((row) => ({
      id: row.id,
      personId: row.personId,
      channel: row.channel,
      direction: row.direction,
      body: row.body,
      occurredAt: row.occurredAt.toISOString(),
      source: row.source,
    })),
  };
}

export async function loadCompanyDossier(companyId: string) {
  const company = await companyInOrg(companyId);
  const staff = await db.select().from(people)
    .where(and(inOrg(people), eq(people.companyId, companyId)))
    .orderBy(asc(people.fullName));
  const personIds = staff.map((person) => person.id);
  const ownRecords = personIds.length
    ? await db.select().from(crmRecords).where(and(inOrg(crmRecords), inArray(crmRecords.personId, personIds)))
    : [];
  const memberships = personIds.length
    ? await db.select().from(crmRecordParticipants).where(and(inOrg(crmRecordParticipants), inArray(crmRecordParticipants.personId, personIds)))
    : [];
  const extraIds = [...new Set(memberships.map((row) => row.recordId))].filter((id) => !ownRecords.some((record) => record.id === id));
  const extraRecords = extraIds.length
    ? await db.select().from(crmRecords).where(and(inOrg(crmRecords), inArray(crmRecords.id, extraIds)))
    : [];
  const records = [...ownRecords, ...extraRecords];
  const recordIds = records.map((record) => record.id);
  const participants = recordIds.length
    ? await db.select({
      recordId: crmRecordParticipants.recordId,
      personId: people.id,
      fullName: people.fullName,
      firstName: people.firstName,
      lastName: people.lastName,
      email: people.email,
    }).from(crmRecordParticipants)
      .innerJoin(people, eq(people.id, crmRecordParticipants.personId))
      .where(and(inOrg(crmRecordParticipants), inArray(crmRecordParticipants.recordId, recordIds)))
    : [];
  return {
    company: { id: company.id, name: company.name, domain: company.domain, linkedinUrl: company.linkedinUrl },
    people: staff.map((person) => ({
      id: person.id,
      name: personName(person),
      title: person.title,
      email: person.email,
      linkedinUrl: person.linkedinUrl,
    })),
    opportunities: records.map((record) => ({
      id: record.id,
      title: record.title,
      categoryKey: record.categoryKey,
      workflowState: record.workflowState,
      people: participants.filter((row) => row.recordId === record.id).map((row) => ({
        personId: row.personId,
        name: personName(row),
      })),
    })),
  };
}

export async function updateCompanyDetails(companyId: string, input: { name?: string | null; domain?: string | null }) {
  await companyInOrg(companyId);
  const patch: { name?: string | null; domain?: string; updatedAt: Date } = { updatedAt: new Date() };
  if (input.name !== undefined) patch.name = input.name?.trim() || null;
  if (input.domain !== undefined) {
    const domain = normalizeCompanyDomain(input.domain);
    if (!domain) throw new CrmConflictError("That domain is not usable");
    const [other] = await db.select({ id: companies.id }).from(companies).where(and(
      inOrg(companies),
      eq(companies.domain, domain),
      ne(companies.id, companyId),
    )).limit(1);
    if (other) throw new CrmConflictError("That domain already belongs to another company. Merge them instead.");
    patch.domain = domain;
  }
  const [updated] = await db.update(companies).set(patch).where(and(inOrg(companies), eq(companies.id, companyId))).returning();
  if (!updated) throw new CrmNotFoundError("Company", companyId);
  return { id: updated.id, name: updated.name, domain: updated.domain };
}

/** Moves every contact from the source company onto the target, then removes the empty source. */
export async function mergeCompanies(sourceCompanyId: string, targetCompanyId: string) {
  if (sourceCompanyId === targetCompanyId) throw new CrmConflictError("Choose two different companies");
  await companyInOrg(sourceCompanyId);
  const target = await companyInOrg(targetCompanyId);
  await db.update(people).set({ companyId: targetCompanyId, updatedAt: new Date() })
    .where(and(inOrg(people), eq(people.companyId, sourceCompanyId)));
  await db.delete(companies).where(and(inOrg(companies), eq(companies.id, sourceCompanyId)));
  return { companyId: target.id, domain: target.domain };
}

type ChatMessage = { id: string | null; text: string; at: Date; direction: "inbound" | "outbound" };

function readChatMessage(value: unknown): ChatMessage | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const text = typeof row.text === "string" ? row.text.trim() : "";
  if (!text) return null;
  const at = new Date(String(row.timestamp ?? row.created_at ?? ""));
  if (Number.isNaN(at.getTime())) return null;
  const outbound = row.is_sender === true || row.is_sender === 1;
  return {
    id: typeof row.id === "string" ? row.id : null,
    text,
    at,
    direction: outbound ? "outbound" : "inbound",
  };
}

/**
 * Copies an existing LinkedIn thread into the contact's history. Reads only.
 * When Unipile is not connected, nothing is fetched and nothing is sent.
 */
export async function syncLinkedinHistory(personId: string, recordId?: string | null) {
  const person = await personInOrg(personId);
  if (!person.linkedinUrl) {
    return { connected: false, synced: 0, message: "This contact has no LinkedIn profile to look up." };
  }
  let accounts;
  try {
    accounts = await getLinkedInAccounts();
  } catch (error) {
    if (error instanceof PlatformNotConnectedError) {
      return { connected: false, synced: 0, message: "Unipile is not connected. Nothing was sent." };
    }
    throw error;
  }
  const connected = accounts.filter((account) => account.status === "CONNECTED");
  if (!connected.length) {
    return { connected: false, synced: 0, message: "No LinkedIn account is connected. Nothing was sent." };
  }
  let synced = 0;
  for (const account of connected) {
    let profile;
    try {
      profile = await getProfile(person.linkedinUrl, account.linkedinId);
    } catch {
      continue;
    }
    if (!profile.providerId) continue;
    const chatId = await findChatIdWithAttendee(profile.providerId, account.linkedinId);
    if (!chatId) continue;
    let messages: unknown[] = [];
    try {
      messages = await listChatMessages(chatId, 40);
    } catch {
      continue;
    }
    for (const item of messages) {
      const message = readChatMessage(item);
      if (!message) continue;
      const before = message.id
        ? await db.select({ id: manualInteractions.id }).from(manualInteractions).where(and(
          inOrg(manualInteractions),
          eq(manualInteractions.externalId, `unipile:${message.id}`),
        )).limit(1)
        : [];
      if (before.length) continue;
      await logManualInteraction({
        personId,
        recordId,
        channel: "linkedin",
        direction: message.direction,
        body: message.text,
        occurredAt: message.at,
        source: "unipile",
        externalId: message.id ? `unipile:${message.id}` : null,
      });
      synced += 1;
    }
    if (synced) break;
  }
  return {
    connected: true,
    synced,
    message: synced
      ? `Copied ${synced} LinkedIn message${synced === 1 ? "" : "s"} already in the thread. Nothing was sent.`
      : "No LinkedIn thread was found for this contact. Nothing was sent.",
  };
}
