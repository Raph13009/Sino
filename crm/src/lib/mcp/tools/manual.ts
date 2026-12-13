import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/server";
import {
  addManualTask,
  addOpportunityContact,
  assertManualCategory,
  listPersonInteractions,
  loadCompanyDossier,
  logManualInteraction,
  mergeCompanies,
  openManualOpportunity,
  setManualStage,
  syncLinkedinHistory,
  updateCompanyDetails,
} from "@/lib/crm/manual";
import type { ApiScope } from "@/lib/publicApi/scopes";
import { appBaseUrl } from "../oauth";
import { run } from "./crm";

const NO_SEND = "This never enrolls a campaign and never sends email, LinkedIn, WhatsApp or any other message.";

export const MANUAL_TOOL_SCOPES = {
  crm_get_company: "crm:read",
  crm_list_interactions: "crm:read",
  crm_create_opportunity: "crm:write",
  crm_add_opportunity_contact: "crm:write",
  crm_set_opportunity_stage: "crm:write",
  crm_log_interaction: "crm:write",
  crm_add_follow_up: "crm:write",
  crm_update_company: "crm:write",
  crm_merge_companies: "crm:write",
  crm_sync_linkedin: "crm:write",
} as const satisfies Record<string, ApiScope>;

export function registerManualTools(server: McpServer, granted: readonly ApiScope[]) {
  const registered = registerAll(server);
  for (const [name, tool] of Object.entries(registered)) {
    if (!granted.includes(MANUAL_TOOL_SCOPES[name as keyof typeof MANUAL_TOOL_SCOPES])) tool.remove();
  }
}

function registerAll(server: McpServer) {
  const baseUrl = appBaseUrl();
  const tools: Record<string, { remove: () => void }> = {};
  const category = z.enum(["customer", "interested", "not_interested", "other"]);

  tools["crm_get_company"] = server.registerTool(
    "crm_get_company",
    {
      title: "Read a company",
      description: "The people at one company and the opportunities they are on. companyId comes from a prospect's company, or from the company page URL.",
      inputSchema: z.object({ companyId: z.string().uuid() }),
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:read", async () => ({ ...await loadCompanyDossier(input.companyId), url: `${baseUrl}/leads/companies/${input.companyId}` })),
  );

  tools["crm_list_interactions"] = server.registerTool(
    "crm_list_interactions",
    {
      title: "List a contact's history",
      description: "Past interactions logged by hand, or copied from LinkedIn. These are not messages AgentSDR sent.",
      inputSchema: z.object({ personId: z.string().uuid() }),
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:read", async () => ({ interactions: await listPersonInteractions(input.personId) })),
  );

  tools["crm_create_opportunity"] = server.registerTool(
    "crm_create_opportunity",
    {
      title: "Open an opportunity",
      description: [
        "Open a commercial opportunity for a person who has not necessarily replied inside AgentSDR.",
        "If they already have a record in the default pipeline, that record is reused and renamed. participantIds are other people on the same opportunity.",
        "categoryKey defaults to interested. The record is left idle: no sequence starts.",
        NO_SEND,
      ].join("\n"),
      inputSchema: z.object({
        personId: z.string().uuid(),
        title: z.string().trim().min(1).max(200),
        categoryKey: category.default("interested"),
        participantIds: z.array(z.string().uuid()).max(20).optional(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:write", async () => {
      const result = await openManualOpportunity({
        personId: input.personId,
        title: input.title,
        categoryKey: assertManualCategory(input.categoryKey),
        participantIds: input.participantIds,
      });
      return { ...result, enrolled: false, sent: false, url: `${baseUrl}/crm/records/${result.recordId}` };
    }),
  );

  tools["crm_add_opportunity_contact"] = server.registerTool(
    "crm_add_opportunity_contact",
    {
      title: "Add a contact to an opportunity",
      description: `Attaches another person to an existing opportunity. ${NO_SEND}`,
      inputSchema: z.object({ recordId: z.string().uuid(), personId: z.string().uuid() }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:write", async () => ({ ...await addOpportunityContact(input.recordId, input.personId), sent: false })),
  );

  tools["crm_set_opportunity_stage"] = server.registerTool(
    "crm_set_opportunity_stage",
    {
      title: "Set an opportunity's stage",
      description: [
        "Sets the commercial stage by hand and leaves the record idle.",
        "Unlike crm_move_stage, this does not start the stage's follow-up sequence and does not require a reply.",
        NO_SEND,
      ].join("\n"),
      inputSchema: z.object({
        recordId: z.string().uuid(),
        categoryKey: category,
        subcategoryId: z.string().uuid().nullable().optional(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:write", async () => {
      const record = await setManualStage(input.recordId, {
        categoryKey: assertManualCategory(input.categoryKey),
        subcategoryId: input.subcategoryId ?? null,
      });
      return { recordId: record.id, categoryKey: record.categoryKey, workflowState: record.workflowState, sent: false };
    }),
  );

  tools["crm_log_interaction"] = server.registerTool(
    "crm_log_interaction",
    {
      title: "Log a past interaction",
      description: [
        "Records an exchange that already happened: LinkedIn, email, phone or meeting.",
        "direction is inbound (they wrote) or outbound (you wrote). occurredAt is an ISO date in the past.",
        NO_SEND,
      ].join("\n"),
      inputSchema: z.object({
        personId: z.string().uuid(),
        recordId: z.string().uuid().nullable().optional(),
        channel: z.enum(["linkedin", "email", "phone", "meeting"]),
        direction: z.enum(["inbound", "outbound"]),
        occurredAt: z.string().min(4).describe("ISO date, for example 2026-12-11T09:00:00.000Z"),
        body: z.string().trim().min(1).max(8000),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:write", async () => {
      const interaction = await logManualInteraction({
        personId: input.personId,
        recordId: input.recordId,
        channel: input.channel,
        direction: input.direction,
        body: input.body,
        occurredAt: new Date(input.occurredAt),
      });
      return { id: interaction.id, sent: false };
    }),
  );

  tools["crm_add_follow_up"] = server.registerTool(
    "crm_add_follow_up",
    {
      title: "Add a follow-up task",
      description: `A task with a due date on an opportunity. It is a reminder, not a message. ${NO_SEND}`,
      inputSchema: z.object({
        recordId: z.string().uuid(),
        title: z.string().trim().min(1).max(200),
        dueAt: z.string().min(4).describe("ISO date the follow-up is due"),
        notes: z.string().trim().max(4000).nullable().optional(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:write", async () => {
      const task = await addManualTask(input.recordId, { title: input.title, dueAt: new Date(input.dueAt), notes: input.notes });
      return { id: task.id, dueAt: task.dueAt, sent: false };
    }),
  );

  tools["crm_update_company"] = server.registerTool(
    "crm_update_company",
    {
      title: "Update a company",
      description: "Changes a company's name or domain. The domain is normalized. If that domain already belongs to another company, merge them instead.",
      inputSchema: z.object({
        companyId: z.string().uuid(),
        name: z.string().trim().max(200).nullable().optional(),
        domain: z.string().trim().max(200).optional(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:write", () => updateCompanyDetails(input.companyId, { name: input.name, domain: input.domain })),
  );

  tools["crm_merge_companies"] = server.registerTool(
    "crm_merge_companies",
    {
      title: "Merge two companies",
      description: "Moves every contact from sourceCompanyId onto targetCompanyId, then deletes the source. Use this for a duplicate domain.",
      inputSchema: z.object({ sourceCompanyId: z.string().uuid(), targetCompanyId: z.string().uuid() }),
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:write", () => mergeCompanies(input.sourceCompanyId, input.targetCompanyId)),
  );

  tools["crm_sync_linkedin"] = server.registerTool(
    "crm_sync_linkedin",
    {
      title: "Copy a LinkedIn thread",
      description: [
        "When Unipile is already connected, copies the existing LinkedIn conversation onto the contact, including messages sent outside AgentSDR.",
        "If Unipile is not connected, nothing is fetched.",
        NO_SEND,
      ].join("\n"),
      inputSchema: z.object({
        personId: z.string().uuid(),
        recordId: z.string().uuid().nullable().optional(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    },
    async (input, ctx) => run(ctx, "crm:write", () => syncLinkedinHistory(input.personId, input.recordId)),
  );

  return tools;
}
