/**
 * Local round-trip for a hand-opened opportunity.
 * Refuses any database that is not on this machine.
 *
 *   bun --conditions=react-server --env-file=.env.local scripts/manual-crm-smoke.ts
 */
import { SQL } from "bun";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { organizations } from "@/lib/auth/schema";
import { upsertManualPerson } from "@/lib/leads/manualImport";
import {
  addManualTask,
  listPersonInteractions,
  loadCompanyDossier,
  loadPersonDossier,
  logManualInteraction,
  mergeCompanies,
  openManualOpportunity,
  updateCompanyDetails,
} from "@/lib/crm/manual";
import { runInOrganization } from "@/lib/tenancy/scope";

const url = process.env.DATABASE_URL ?? "";
if (!url) throw new Error("DATABASE_URL is not set");
if (!/localhost|127\.0\.0\.1/.test(url)) throw new Error("Refusing to run against a database that is not local");

const token = crypto.randomUUID().slice(0, 8);

async function wipe(organizationId: string) {
  const sql = new SQL(url, { max: 1, tls: false });
  try {
    await sql.unsafe("set session_replication_role = replica");
    const tables = await sql<{ table_name: string }[]>`
      select table_name from information_schema.columns
      where table_schema = 'public' and column_name = 'organization_id'`;
    for (let pass = 0; pass < 8; pass += 1) {
      for (const table of tables) {
        if (!/^[a-z0-9_]+$/.test(table.table_name)) continue;
        try {
          await sql.unsafe(`delete from "${table.table_name}" where organization_id = '${organizationId}'`);
        } catch (error) {
          if (pass === 7) console.error(table.table_name, error instanceof Error ? error.message : error);
        }
      }
    }
    await sql`delete from organizations where id = ${organizationId}`;
    await sql.unsafe("set session_replication_role = origin");
  } finally {
    await sql.close();
  }
}

const leftovers = await db.select({ id: organizations.id }).from(organizations).where(eq(organizations.name, organizations.name));
for (const row of leftovers) {
  const [named] = await db.select({ id: organizations.id, slug: organizations.slug }).from(organizations).where(eq(organizations.id, row.id)).limit(1);
  if (named?.slug.startsWith("manual-crm-smoke-")) await wipe(named.id);
}

const [org] = await db.insert(organizations).values({
  name: `Manual CRM smoke ${token}`,
  slug: `manual-crm-smoke-${token}`,
}).returning();
if (!org) throw new Error("Could not create the smoke organization");

try {
  await runInOrganization(org.id, async () => {
    const aude = await upsertManualPerson({
      firstName: "Aude-Ysoline",
      lastName: "Errien",
      email: `aude-${token}@pole-emc2.test`,
      linkedinUrl: `aude-ysoline-errien-${token}`,
      companyName: "Pôle EMC2",
      companyDomain: "pole-emc2.fr",
      source: "manual-crm-smoke",
    });
    const landry = await upsertManualPerson({
      firstName: "Landry",
      lastName: "Chiron",
      email: `landry-${token}@pole-emc2.test`,
      linkedinUrl: `landry-chiron-${token}`,
      companyName: "Pôle EMC2",
      companyDomain: "pole-emc2.fr",
      source: "manual-crm-smoke",
    });
    const opened = await openManualOpportunity({
      personId: aude.personId,
      title: "EMC2 × OPOPA — China Delegations",
      categoryKey: "interested",
      participantIds: [landry.personId],
    });
    if (opened.categoryKey !== "interested") throw new Error(`stage was ${opened.categoryKey}`);
    await logManualInteraction({
      personId: aude.personId,
      recordId: opened.recordId,
      channel: "linkedin",
      direction: "inbound",
      occurredAt: new Date("2026-12-10T09:00:00.000Z"),
      body: "Aude replied on LinkedIn and recommended Landry.",
    });
    await logManualInteraction({
      personId: landry.personId,
      recordId: opened.recordId,
      channel: "linkedin",
      direction: "outbound",
      occurredAt: new Date("2026-12-11T09:00:00.000Z"),
      body: "Landry was contacted on 11 December 2026. A reply is expected.",
    });
    await addManualTask(opened.recordId, {
      title: "Wait for Landry's reply",
      dueAt: new Date("2026-12-18T09:00:00.000Z"),
      notes: "Reply expected after the 11 December message.",
    });

    const dossier = await loadPersonDossier(aude.personId);
    const deal = dossier.opportunities.find((item) => item.id === opened.recordId);
    if (!deal) throw new Error("opportunity missing from the contact");
    if (deal.title !== "EMC2 × OPOPA — China Delegations") throw new Error("title was not saved");
    if (deal.categoryKey !== "interested") throw new Error("pipeline stage was not interested");
    const names = deal.people.map((person) => person.name).sort();
    if (names.length !== 2) throw new Error(`expected 2 contacts, got ${names.join(", ")}`);
    const audeHistory = await listPersonInteractions(aude.personId);
    const landryHistory = await listPersonInteractions(landry.personId);
    if (audeHistory.length !== 1 || landryHistory.length !== 1) throw new Error("history was not saved on both contacts");
    if (dossier.tasks.length < 1) throw new Error("follow-up task was not saved");

    const companyId = dossier.company?.id;
    if (!companyId || dossier.company?.domain !== "pole-emc2.fr") throw new Error("company domain was not normalized");
    const duplicate = await upsertManualPerson({
      firstName: "Duplicate",
      lastName: "Only",
      email: `dup-${token}@emc2-duplicate.test`,
      companyName: "EMC2 duplicate",
      companyDomain: `emc2-duplicate-${token}.test`,
      source: "manual-crm-smoke",
    });
    const duplicateCompany = (await loadPersonDossier(duplicate.personId)).company;
    if (!duplicateCompany) throw new Error("duplicate company was not created");
    await updateCompanyDetails(companyId, { name: "Pôle EMC2" });
    await mergeCompanies(duplicateCompany.id, companyId);
    const merged = await loadCompanyDossier(companyId);
    if (!merged.people.some((person) => person.id === duplicate.personId)) throw new Error("merge did not move the contact");
    if (!merged.opportunities.some((item) => item.id === opened.recordId)) throw new Error("company is missing the opportunity");
    console.log("manual_crm_ok", opened.recordId);
  });
} finally {
  await wipe(org.id);
  await db.delete(organizations).where(eq(organizations.id, org.id));
}
