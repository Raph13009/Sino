import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/server";
import { listPeoplePage } from "@/lib/leads/records";
import { deleteManualPerson, loadManualPerson, updateManualPerson, upsertManualPerson } from "@/lib/leads/manualImport";
import type { ApiScope } from "@/lib/publicApi/scopes";
import { personName } from "../format";
import { appBaseUrl } from "../oauth";
import { CrmToolError, run } from "./crm";

/**
 * Prospects are People rows. Creating one does not open a CRM record, enroll
 * a campaign, or send anything — a CRM record starts later, after a reply.
 * crm_list_records only sees people who already have that record.
 */

const PROSPECT_NOTE =
  "This writes a prospect (a person on the Leads page) only. It does not open a CRM record, enroll a campaign, or send email, LinkedIn or WhatsApp.";

type PersonRow = NonNullable<Awaited<ReturnType<typeof loadManualPerson>>>["person"];
type CompanyRow = NonNullable<Awaited<ReturnType<typeof loadManualPerson>>>["company"];

function rawText(raw: Record<string, unknown> | null | undefined, key: string): string | null {
  const value = raw?.[key];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function shapeProspect(person: PersonRow, company: CompanyRow | null, baseUrl: string) {
  const raw = (person.raw ?? {}) as Record<string, unknown>;
  return {
    personId: person.id,
    firstName: person.firstName ?? null,
    lastName: person.lastName ?? null,
    name: personName(person),
    email: person.email ?? null,
    linkedinUrl: person.linkedinUrl ?? null,
    phone: person.phone ?? null,
    title: person.title ?? null,
    company: company?.name ?? rawText(raw, "company") ?? rawText(raw, "companyName"),
    companyDomain: company?.domain ?? rawText(raw, "companyDomain"),
    status: rawText(raw, "status"),
    source: person.source,
    notes: rawText(raw, "notes"),
    url: `${baseUrl}/leads/people/${person.id}`,
  };
}

const optionalText = (max: number) => z.string().trim().max(max).nullable().optional();

export const LEAD_TOOL_SCOPES = {
  crm_search_leads: "crm:read",
  crm_create_lead: "crm:write",
  crm_update_lead: "crm:write",
  crm_delete_lead: "crm:write",
} as const satisfies Record<string, ApiScope>;

export function registerLeadTools(server: McpServer, granted: readonly ApiScope[]) {
  const registered = registerAllLeadTools(server);
  for (const [name, tool] of Object.entries(registered)) {
    if (!granted.includes(LEAD_TOOL_SCOPES[name as keyof typeof LEAD_TOOL_SCOPES])) tool.remove();
  }
}

function registerAllLeadTools(server: McpServer) {
  const baseUrl = appBaseUrl();
  const tools: Record<string, { remove: () => void }> = {};

  tools["crm_search_leads"] = server.registerTool(
    "crm_search_leads",
    {
      title: "Search prospects",
      description: [
        "Find prospects (people) by name, company or email. These are the people on the Leads page, including those who have never replied.",
        "crm_list_records does not list them: it only lists people who already have a CRM record (a reply or a call).",
        "Omit `query` to list the most recently updated prospects.",
        PROSPECT_NOTE,
      ].join("\n"),
      inputSchema: z.object({
        query: z.string().trim().min(1).max(200).optional().describe("Name, company or email. Omit to list the newest prospects."),
        limit: z.number().int().min(1).max(50).default(20),
        offset: z.number().int().min(0).default(0),
      }),
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (input, ctx) =>
      run(ctx, "crm:read", async () => {
        const page = await listPeoplePage({ q: input.query, limit: input.limit, offset: input.offset, sort: "updated", direction: "desc" });
        return {
          total: page.total,
          items: page.rows.map((row) => ({
            ...shapeProspect(row.person, row.company, baseUrl),
            crmRecordId: row.crm?.recordId ?? null,
          })),
          nextOffset: input.offset + page.rows.length < page.total ? input.offset + page.rows.length : null,
        };
      }),
  );

  tools["crm_create_lead"] = server.registerTool(
    "crm_create_lead",
    {
      title: "Create a prospect",
      description: [
        "Create a prospect. An email or a LinkedIn URL is required.",
        "If that email or LinkedIn URL already belongs to someone in this organization, that person is updated and `created` is false. A second person is never created.",
        "`status` is a label you choose (for example \"to contact\"). It is not a pipeline stage.",
        "`source` records where they came from (default \"mcp\").",
        PROSPECT_NOTE,
      ].join("\n"),
      inputSchema: z.object({
        firstName: optionalText(120),
        lastName: optionalText(120),
        company: optionalText(200).describe("Company name."),
        companyDomain: optionalText(200).describe("Company website, if you have it."),
        title: optionalText(200).describe("Job title."),
        email: optionalText(320),
        linkedinUrl: optionalText(500),
        phone: optionalText(40),
        status: optionalText(80),
        source: optionalText(80),
        notes: optionalText(4000),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (input, ctx) =>
      run(ctx, "crm:write", async () => {
        const result = await upsertManualPerson({
          email: input.email,
          linkedinUrl: input.linkedinUrl,
          firstName: input.firstName,
          lastName: input.lastName,
          title: input.title,
          companyName: input.company,
          companyDomain: input.companyDomain,
          phone: input.phone,
          notes: input.notes,
          status: input.status,
          source: input.source ?? "mcp",
        });
        const loaded = await loadManualPerson(result.personId);
        if (!loaded) throw new CrmToolError("The prospect was written but could not be read back.");
        return {
          created: result.created,
          enrolled: false,
          sent: false,
          ...(result.created
            ? {}
            : { message: "This email or LinkedIn URL already belonged to a prospect. Their details were updated. No duplicate was created." }),
          prospect: shapeProspect(loaded.person, loaded.company, baseUrl),
        };
      }),
  );

  tools["crm_update_lead"] = server.registerTool(
    "crm_update_lead",
    {
      title: "Update a prospect",
      description: [
        "Change a prospect's details. Only the fields you pass are changed. `personId` comes from crm_search_leads or crm_create_lead.",
        "A new email or LinkedIn URL that already belongs to a different person is refused, so two people are not merged by accident.",
        PROSPECT_NOTE,
      ].join("\n"),
      inputSchema: z.object({
        personId: z.string().uuid("personId must be a UUID"),
        firstName: optionalText(120),
        lastName: optionalText(120),
        company: optionalText(200),
        companyDomain: optionalText(200),
        title: optionalText(200),
        email: optionalText(320),
        linkedinUrl: optionalText(500),
        phone: optionalText(40),
        status: optionalText(80),
        source: optionalText(80),
        notes: optionalText(4000),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (input, ctx) =>
      run(ctx, "crm:write", async () => {
        const { personId, company, ...rest } = input;
        await updateManualPerson(personId, { ...rest, companyName: company });
        const loaded = await loadManualPerson(personId);
        if (!loaded) throw new CrmToolError("The prospect was updated but could not be read back.");
        return { updated: true, enrolled: false, sent: false, prospect: shapeProspect(loaded.person, loaded.company, baseUrl) };
      }),
  );

  tools["crm_delete_lead"] = server.registerTool(
    "crm_delete_lead",
    {
      title: "Delete a prospect",
      description: [
        "Delete a prospect. Ask the user first, then call again with `confirm: true`. Without that confirmation nothing is deleted.",
        "Refuses when the person is in a campaign, has a CRM record, a call or a meeting. Those stay in the app.",
        PROSPECT_NOTE,
      ].join("\n"),
      inputSchema: z.object({
        personId: z.string().uuid("personId must be a UUID"),
        confirm: z.boolean().describe("Must be true, and only after the user agreed to delete this prospect."),
      }),
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false },
    },
    async (input, ctx) =>
      run(ctx, "crm:write", async () => {
        if (input.confirm !== true) {
          throw new CrmToolError("Refusing to delete. Ask the user, then call crm_delete_lead again with confirm: true.");
        }
        const result = await deleteManualPerson(input.personId);
        return { deleted: true, personId: result.personId };
      }),
  );

  return tools;
}
