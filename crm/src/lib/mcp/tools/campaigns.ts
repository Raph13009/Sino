import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/server";
import { CAMPAIGN_PRIORITIES } from "@/lib/campaigns/priority";
import {
  assignSubcategorySequence,
  createSequence,
  getSequence,
  listSequences,
  pauseSequence,
  publishSequence,
  resumeSequence,
  skipCurrentSequenceStep,
  snoozeSequence,
  updateSequence,
} from "@/lib/crm/sequences";
import { addPeopleToEmailCampaign } from "@/lib/leads/campaignAssignments";
import {
  createCampaign,
  getCampaign,
  getCampaignStats,
  listCampaigns,
  setCampaignStatus,
  updateCampaignName,
  updateCampaignPriority,
  updateCampaignSequence,
} from "@/lib/outreach/campaigns";
import { listMailboxes } from "@/lib/outreach/mailboxes";
import { requestSameDayQueueRefresh } from "@/lib/outreach/queueRefresh";
import type { CampaignStatus, SequenceStep } from "@/lib/outreach/schema";
import type { ApiScope } from "@/lib/publicApi/scopes";
import { appBaseUrl } from "../oauth";
import { CrmToolError, run } from "./crm";

/**
 * Email campaigns (Outreach → Email → Campaigns) are the first contact.
 * CRM sequences (CRM → Sequences) run only after someone has replied.
 * Creating, editing, adding people, publishing and pausing never send.
 * Launching a campaign, and turning a sequence's automatic send on, do.
 */

const NO_SEND = "This does not send email, LinkedIn or WhatsApp.";

export const CAMPAIGN_TOOL_SCOPES = {
  crm_list_campaigns: "crm:read",
  crm_get_campaign: "crm:read",
  crm_save_campaign: "crm:write",
  crm_add_campaign_leads: "crm:write",
  crm_set_campaign_status: "crm:write",
  crm_list_sequences: "crm:read",
  crm_get_sequence: "crm:read",
  crm_save_sequence: "crm:write",
  crm_set_sequence_autosend: "crm:write",
  crm_publish_sequence: "crm:write",
  crm_assign_sequence: "crm:write",
  crm_control_record_sequence: "crm:write",
} as const satisfies Record<string, ApiScope>;

export function registerCampaignTools(server: McpServer, granted: readonly ApiScope[]) {
  const registered = registerAll(server);
  for (const [name, tool] of Object.entries(registered)) {
    if (!granted.includes(CAMPAIGN_TOOL_SCOPES[name as keyof typeof CAMPAIGN_TOOL_SCOPES])) tool.remove();
  }
}

const uuid = (label: string) => z.string().uuid(`${label} must be a UUID`);
const campaignStatus = z.enum(["draft", "active", "paused", "completed"]);
const priority = z.enum(CAMPAIGN_PRIORITIES);

const emailStep = z.object({
  subject: z.string().trim().min(1).max(500),
  body: z.string().trim().min(1).max(20_000),
  waitDays: z.number().int().min(0).max(365),
});

const sequenceStep = z.object({
  name: z.string().trim().min(1).max(120),
  delayMinutes: z.number().int().min(0),
  aiInstructions: z.string().trim().min(1).max(8_000),
  subjectTemplate: z.string().trim().max(500).nullable().optional(),
  bodyTemplate: z.string().trim().max(20_000).nullable().optional(),
  knowledgeTags: z.array(z.string().trim().min(1).max(80)).max(50).optional(),
  timing: z.enum(["after_previous", "before_meeting"]).optional(),
  channel: z.enum(["same", "other"]).optional(),
});

function emailSteps(steps: z.infer<typeof emailStep>[]): SequenceStep[] {
  if (!steps.length) throw new CrmToolError("A campaign sequence needs at least one email.");
  if (steps.length > 20) throw new CrmToolError("A campaign sequence can have at most 20 emails.");
  return steps.map((step, index) => {
    if (index === 0 && step.waitDays !== 0) throw new CrmToolError("The first email must have waitDays 0.");
    if (index > 0 && step.waitDays < 1) throw new CrmToolError(`Email ${index + 1} must wait at least 1 day after the previous one.`);
    return { stepNumber: index + 1, subject: step.subject, body: step.body, waitDays: step.waitDays };
  });
}

function publicMailbox(row: Awaited<ReturnType<typeof listMailboxes>>[number]) {
  return {
    mailboxId: row.id,
    email: row.emailAddress,
    displayName: row.displayName,
    status: row.status,
    dailySendLimit: row.dailySendLimit,
    sentToday: row.todayEmailsSent,
  };
}

function campaignSummary(campaign: NonNullable<Awaited<ReturnType<typeof getCampaign>>> & { leadCount?: number }, baseUrl: string) {
  return {
    campaignId: campaign.id,
    name: campaign.name,
    status: campaign.status,
    priority: campaign.priority,
    leadCount: campaign.leadCount ?? null,
    steps: campaign.sequence.length,
    url: `${baseUrl}/outreach/campaigns/${campaign.id}`,
  };
}

function registerAll(server: McpServer) {
  const baseUrl = appBaseUrl();
  const tools: Record<string, { remove: () => void }> = {};

  tools["crm_list_campaigns"] = server.registerTool(
    "crm_list_campaigns",
    {
      title: "List email campaigns",
      description: "Email campaigns (Outreach → Email → Campaigns): the first contact. status draft has not been launched. active is sending. paused is stopped. This is not a CRM sequence.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (_input, ctx) => run(ctx, "crm:read", async () => {
      const campaigns = await listCampaigns();
      return { campaigns: campaigns.map((campaign) => campaignSummary(campaign, baseUrl)) };
    }),
  );

  tools["crm_get_campaign"] = server.registerTool(
    "crm_get_campaign",
    {
      title: "Read an email campaign",
      description: "One email campaign: its messages (subject, body, waitDays), status, priority, who it may send from, and how many leads are pending, in sequence, or replied. Read this before editing or launching.",
      inputSchema: z.object({ campaignId: uuid("campaignId") }),
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:read", async () => {
      const campaign = await getCampaign(input.campaignId);
      if (!campaign) throw new CrmToolError("Email campaign not found.");
      const [stats, mailboxes] = await Promise.all([getCampaignStats(input.campaignId), listMailboxes()]);
      const allowed = campaign.mailboxIds;
      return {
        ...campaignSummary({ ...campaign, leadCount: stats.totalLeads }, baseUrl),
        sequence: campaign.sequence,
        mailboxIds: allowed,
        mailboxes: mailboxes
          .filter((mailbox) => !allowed || allowed.includes(mailbox.id))
          .map(publicMailbox),
        stats,
      };
    }),
  );

  tools["crm_save_campaign"] = server.registerTool(
    "crm_save_campaign",
    {
      title: "Create or edit an email campaign",
      description: [
        "Creates an email campaign as a draft, or edits the name, priority and emails of an existing one.",
        "Omit campaignId to create. steps replace the whole sequence: the first email has waitDays 0, each later email waits at least 1 day.",
        "Saving never launches and never sends. Use crm_set_campaign_status to launch or pause.",
        NO_SEND,
      ].join(" "),
      inputSchema: z.object({
        campaignId: uuid("campaignId").optional(),
        name: z.string().trim().min(1).max(200).optional(),
        priority: priority.optional(),
        steps: z.array(emailStep).max(20).optional(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:write", async () => {
      if (!input.campaignId && !input.name) throw new CrmToolError("A new campaign needs a name.");
      let campaignId = input.campaignId;
      if (!campaignId) {
        const created = await createCampaign({ name: input.name!, priority: input.priority });
        campaignId = created.id;
      } else if (!(await getCampaign(campaignId))) {
        throw new CrmToolError("Email campaign not found.");
      }
      if (input.campaignId && input.name) await updateCampaignName(campaignId, input.name);
      if (input.campaignId && input.priority) await updateCampaignPriority(campaignId, input.priority);
      if (input.steps) await updateCampaignSequence(campaignId, emailSteps(input.steps));
      const campaign = await getCampaign(campaignId);
      if (!campaign) throw new CrmToolError("Email campaign not found.");
      return { ...campaignSummary(campaign, baseUrl), sequence: campaign.sequence, launched: false, sent: false };
    }),
  );

  tools["crm_add_campaign_leads"] = server.registerTool(
    "crm_add_campaign_leads",
    {
      title: "Add people to an email campaign",
      description: [
        "Enrolls prospects in an email campaign by personId (from crm_search_leads). People without an email, already in the campaign, or on the suppression list are skipped.",
        "On a draft or paused campaign this only adds them. On an active campaign they become eligible for the next send: pass confirm true only after the user agreed.",
        "Importing someone on the Leads page does not enroll them. This tool does.",
      ].join(" "),
      inputSchema: z.object({
        campaignId: uuid("campaignId"),
        personIds: z.array(uuid("personId")).min(1).max(100),
        confirm: z.boolean().optional(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:write", async (caller) => {
      const campaign = await getCampaign(input.campaignId);
      if (!campaign) throw new CrmToolError("Email campaign not found.");
      if (campaign.status === "active") {
        if (!caller.scopes.includes("crm:send")) {
          throw new CrmToolError("This connection was not given permission to send (scope crm:send). Reconnect and allow it before adding people to a campaign that is already sending.");
        }
        if (input.confirm !== true) {
          throw new CrmToolError("This campaign is already sending. Adding people can email them. Call again with confirm: true only after the user agreed.");
        }
      }
      return enroll(input.campaignId, input.personIds, campaign.status === "active");
    }),
  );

  tools["crm_set_campaign_status"] = server.registerTool(
    "crm_set_campaign_status",
    {
      title: "Launch or pause an email campaign",
      description: [
        "draft keeps it stopped. paused stops further sends. completed closes it. active launches it: real email goes out on the connected mailbox, inside its daily limit and sending hours.",
        "Launch needs at least one email, one enrolled lead, and a connected mailbox. Pass confirm true only after the user agreed to launch.",
        "Paused and draft do not send.",
      ].join(" "),
      inputSchema: z.object({
        campaignId: uuid("campaignId"),
        status: campaignStatus,
        confirm: z.boolean().optional(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
    },
    async (input, ctx) => run(ctx, input.status === "active" ? "crm:send" : "crm:write", async () => {
      if (input.status === "active" && input.confirm !== true) {
        throw new CrmToolError("Launching sends real email. Call again with confirm: true only after the user agreed.");
      }
      const campaign = await getCampaign(input.campaignId);
      if (!campaign) throw new CrmToolError("Email campaign not found.");
      if (input.status === "active") {
        if (!campaign.sequence.length) throw new CrmToolError("Write at least one email with crm_save_campaign before launching.");
        const stats = await getCampaignStats(input.campaignId);
        if (stats.totalLeads < 1) throw new CrmToolError("Add at least one person with crm_add_campaign_leads before launching.");
        const mailboxes = await listMailboxes();
        const connected = mailboxes.filter((mailbox) => mailbox.status === "connected" && (!campaign.mailboxIds || campaign.mailboxIds.includes(mailbox.id)));
        if (!connected.length) throw new CrmToolError("Connect a mailbox, and leave it selected on this campaign, before launching.");
      }
      const starting = input.status === "active" && campaign.status !== "active";
      await setCampaignStatus(input.campaignId, input.status as CampaignStatus);
      if (starting) await requestSameDayQueueRefresh([input.campaignId]);
      const updated = await getCampaign(input.campaignId);
      if (!updated) throw new CrmToolError("Email campaign not found.");
      return { ...campaignSummary(updated, baseUrl), launched: input.status === "active", sent: false };
    }),
  );

  tools["crm_list_sequences"] = server.registerTool(
    "crm_list_sequences",
    {
      title: "List CRM sequences",
      description: "CRM sequences (CRM → Sequences). They run after a person has replied, on the pipeline stage they are assigned to. autoSendFollowUps and autoSendReply say whether later messages go out alone. This is not an email campaign.",
      inputSchema: z.object({ includeArchived: z.boolean().optional() }),
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:read", async () => {
      const sequences = await listSequences({ includeArchived: input.includeArchived === true });
      return {
        sequences: sequences.map((sequence) => ({
          sequenceId: sequence.id,
          name: sequence.name,
          status: sequence.status,
          autoSendFollowUps: sequence.autoSendFollowUps,
          autoSendReply: sequence.autoSendReply,
          draftStepCount: sequence.draftStepCount,
          published: Boolean(sequence.latestPublishedVersionId),
          assignedSubcategoryIds: sequence.assignedSubcategoryIds,
          url: `${baseUrl}/crm/sequences/${sequence.id}`,
        })),
      };
    }),
  );

  tools["crm_get_sequence"] = server.registerTool(
    "crm_get_sequence",
    {
      title: "Read a CRM sequence",
      description: "One CRM sequence: draft steps (delay, channel, instructions, subject and body), whether it is published, and which pipeline stages it is assigned to. The first step is the reply to their message. Later steps are follow-ups.",
      inputSchema: z.object({ sequenceId: uuid("sequenceId") }),
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:read", async () => {
      const sequence = await getSequence(input.sequenceId);
      return {
        sequenceId: sequence.id,
        name: sequence.name,
        description: sequence.description,
        status: sequence.status,
        autoSendFollowUps: sequence.autoSendFollowUps,
        autoSendReply: sequence.autoSendReply,
        thenSequenceId: sequence.thenSequenceId,
        publishedVersionId: sequence.latestPublishedVersionId,
        steps: sequence.draftSteps.map((step) => ({
          position: step.position,
          stepType: step.stepType,
          name: step.name,
          delayMinutes: step.delayMinutes,
          timing: step.timing,
          channel: step.channel,
          subjectTemplate: step.subjectTemplate,
          bodyTemplate: step.bodyTemplate,
          aiInstructions: step.aiInstructions,
          knowledgeTags: step.knowledgeTags,
        })),
        assignedSubcategoryIds: sequence.assignments.map((assignment) => assignment.subcategoryId),
        url: `${baseUrl}/crm/sequences/${sequence.id}`,
      };
    }),
  );

  tools["crm_save_sequence"] = server.registerTool(
    "crm_save_sequence",
    {
      title: "Create or edit a CRM sequence",
      description: [
        "Creates a CRM sequence, or replaces its name, description, status (active or archived) and draft steps.",
        "Step 1 is the reply: delayMinutes 0, timing after_previous, channel same. Each later step is a follow-up and needs a positive delayMinutes.",
        "Editing the draft does not publish it and does not send. Publish with crm_publish_sequence. Automatic sending is crm_set_sequence_autosend.",
        NO_SEND,
      ].join(" "),
      inputSchema: z.object({
        sequenceId: uuid("sequenceId").optional(),
        name: z.string().trim().min(1).max(160).optional(),
        description: z.string().trim().max(4_000).nullable().optional(),
        status: z.enum(["active", "archived"]).optional(),
        thenSequenceId: uuid("thenSequenceId").nullable().optional(),
        steps: z.array(sequenceStep).max(30).optional(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:write", async () => {
      if (!input.sequenceId) {
        if (!input.name) throw new CrmToolError("A new sequence needs a name.");
        const created = await createSequence({
          name: input.name,
          description: input.description ?? null,
          steps: (input.steps ?? []).map(sequenceStepPayload),
        });
        return { sequenceId: created.id, name: created.name, published: false, sent: false, url: `${baseUrl}/crm/sequences/${created.id}` };
      }
      const patch: Record<string, unknown> = {};
      if (input.name !== undefined) patch.name = input.name;
      if (input.description !== undefined) patch.description = input.description;
      if (input.status !== undefined) patch.status = input.status;
      if (input.thenSequenceId !== undefined) patch.thenSequenceId = input.thenSequenceId;
      if (input.steps !== undefined) patch.steps = input.steps.map(sequenceStepPayload);
      if (!Object.keys(patch).length) throw new CrmToolError("Pass a field to change.");
      const updated = await updateSequence(input.sequenceId, patch);
      return { sequenceId: updated.id, name: updated.name, status: updated.status, published: Boolean(updated.latestPublishedVersionId), sent: false, url: `${baseUrl}/crm/sequences/${updated.id}` };
    }),
  );

  tools["crm_set_sequence_autosend"] = server.registerTool(
    "crm_set_sequence_autosend",
    {
      title: "Turn a sequence's automatic sending on or off",
      description: [
        "autoSendFollowUps: after the reply to their message has been sent, later steps are drafted and sent on their own.",
        "autoSendReply: the first reply to their message is sent on its own after a 15-minute hold.",
        "Turning either one on can send real email later. Pass confirm true only after the user agreed. Turning both off moves waiting automatic messages back to Action required and sends nothing.",
      ].join(" "),
      inputSchema: z.object({
        sequenceId: uuid("sequenceId"),
        autoSendFollowUps: z.boolean().optional(),
        autoSendReply: z.boolean().optional(),
        confirm: z.boolean().optional(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
    },
    async (input, ctx) => {
      const turningOn = input.autoSendFollowUps === true || input.autoSendReply === true;
      return run(ctx, turningOn ? "crm:send" : "crm:write", async () => {
        if (input.autoSendFollowUps === undefined && input.autoSendReply === undefined) {
          throw new CrmToolError("Pass autoSendFollowUps, autoSendReply, or both.");
        }
        if (turningOn && input.confirm !== true) {
          throw new CrmToolError("Turning automatic sending on can email people without another confirmation. Call again with confirm: true only after the user agreed.");
        }
        const patch: Record<string, unknown> = {};
        if (input.autoSendFollowUps !== undefined) patch.autoSendFollowUps = input.autoSendFollowUps;
        if (input.autoSendReply !== undefined) patch.autoSendReply = input.autoSendReply;
        const updated = await updateSequence(input.sequenceId, patch);
        return {
          sequenceId: updated.id,
          autoSendFollowUps: updated.autoSendFollowUps,
          autoSendReply: updated.autoSendReply,
          sent: false,
        };
      });
    },
  );

  tools["crm_publish_sequence"] = server.registerTool(
    "crm_publish_sequence",
    {
      title: "Publish a CRM sequence",
      description: `Publishes the current draft so a pipeline stage can use it. Publishing does not assign it and does not send. ${NO_SEND}`,
      inputSchema: z.object({ sequenceId: uuid("sequenceId") }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:write", async () => {
      const published = await publishSequence(input.sequenceId);
      return { sequenceId: input.sequenceId, publishedVersion: published.publishedVersion, sent: false };
    }),
  );

  tools["crm_assign_sequence"] = server.registerTool(
    "crm_assign_sequence",
    {
      title: "Assign a sequence to a pipeline stage",
      description: "Attaches a published CRM sequence to a subcategory (a stage from crm_list_stages), or clears it with sequenceId null. The sequence runs when a reply is classified into that stage. Assigning does not send by itself.",
      inputSchema: z.object({
        subcategoryId: uuid("subcategoryId"),
        sequenceId: uuid("sequenceId").nullable(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, "crm:write", async () => {
      const assignment = await assignSubcategorySequence(input.subcategoryId, { sequenceId: input.sequenceId });
      return { ...assignment, sent: false };
    }),
  );

  tools["crm_control_record_sequence"] = server.registerTool(
    "crm_control_record_sequence",
    {
      title: "Pause, resume, skip or snooze a record's sequence",
      description: [
        "Controls the CRM sequence already running on one record (an opportunity), not an email campaign.",
        "pause stops it. skip drops the current step and schedules the next one. snooze moves the current step to until (an ISO date in the future).",
        "resume continues a paused run. If that sequence has automatic sending on, later steps can go out on their own: pass confirm true only after the user agreed.",
      ].join(" "),
      inputSchema: z.object({
        recordId: uuid("recordId"),
        action: z.enum(["pause", "resume", "skip", "snooze"]),
        until: z.string().min(4).optional(),
        confirm: z.boolean().optional(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async (input, ctx) => run(ctx, input.action === "resume" ? "crm:send" : "crm:write", async (caller) => {
      if (input.action === "resume" && input.confirm !== true) {
        throw new CrmToolError("Resuming can let an automatic sequence send. Call again with confirm: true only after the user agreed.");
      }
      if (input.action === "snooze" && !input.until) throw new CrmToolError("snooze needs until, an ISO date in the future.");
      const actorRef = caller.actorRef;
      if (input.action === "pause") {
        const runRow = await pauseSequence({ recordId: input.recordId, actorRef });
        return { action: "pause", recordId: input.recordId, sequenceRunId: runRow.id, status: runRow.status, sent: false };
      }
      if (input.action === "resume") {
        const runRow = await resumeSequence({ recordId: input.recordId, actorRef });
        return { action: "resume", recordId: input.recordId, sequenceRunId: runRow.id, status: runRow.status, sent: false };
      }
      if (input.action === "skip") {
        const skipped = await skipCurrentSequenceStep({ recordId: input.recordId, actorRef });
        return { action: "skip", recordId: input.recordId, ...skipped, sent: false };
      }
      const until = new Date(input.until!);
      const record = await snoozeSequence({ recordId: input.recordId, until, actorRef });
      return { action: "snooze", recordId: record.id, nextActionAt: record.nextActionAt, workflowState: record.workflowState, sent: false };
    }),
  );

  return tools;
}

function sequenceStepPayload(step: z.infer<typeof sequenceStep>) {
  return {
    name: step.name,
    delayMinutes: step.delayMinutes,
    aiInstructions: step.aiInstructions,
    ...(step.subjectTemplate !== undefined ? { subjectTemplate: step.subjectTemplate } : {}),
    ...(step.bodyTemplate !== undefined ? { bodyTemplate: step.bodyTemplate } : {}),
    ...(step.knowledgeTags !== undefined ? { knowledgeTags: step.knowledgeTags } : {}),
    ...(step.timing !== undefined ? { timing: step.timing } : {}),
    ...(step.channel !== undefined ? { channel: step.channel } : {}),
  };
}

async function enroll(campaignId: string, personIds: string[], live: boolean) {
  const result = await addPeopleToEmailCampaign(campaignId, personIds);
  return { campaignId, ...result, eligibleToSend: live && result.added > 0, sent: false };
}
