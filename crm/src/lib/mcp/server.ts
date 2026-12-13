import "server-only";

import { createMcpHandler, McpServer, type McpRequestContext } from "@modelcontextprotocol/server";
import type { McpCaller } from "./caller";
import { appBaseUrl } from "./oauth";
import { registerCampaignTools } from "./tools/campaigns";
import { registerCrmTools } from "./tools/crm";
import { registerLeadTools } from "./tools/leads";
import { registerManualTools } from "./tools/manual";

/**
 * AgentSDR's MCP server: AI assistants (Claude, Claude Desktop, Claude Code,
 * any MCP client) work the CRM's Action required queue as a person on the
 * team would. Served statelessly at /api/mcp (src/app/api/mcp/route.ts): each
 * request gets a fresh McpServer from this factory, so nothing is held between
 * requests and any instance can answer.
 *
 * Tools live in ./tools/ by area — `crm_*` today; campaigns and the rest of
 * the app can follow as their own files registered here.
 */

export const MCP_SERVER_VERSION = "1.1.0";

/** What every connected assistant is told up front: how the CRM works and how to act in it safely. */
export const MCP_INSTRUCTIONS = `AgentSDR is a sales outreach platform. These tools work its CRM, where every lead who replied to outreach (email, LinkedIn, WhatsApp) has a record. The "Action required" queue is what the team has to do next.

Prospects (people you have not written to yet) are separate from CRM records. Use crm_search_leads, crm_create_lead, crm_update_lead and crm_delete_lead for them. Creating a prospect does not start a campaign and does not send anything. crm_list_records only lists people who already have a CRM record.

A person can also be opened by hand, with no campaign and no reply detected in AgentSDR: crm_create_opportunity, crm_add_opportunity_contact, crm_set_opportunity_stage, crm_log_interaction, crm_add_follow_up. Companies are crm_get_company, crm_update_company and crm_merge_companies. crm_sync_linkedin only copies an existing thread when Unipile is already connected. None of these send a message. crm_move_stage is the other stage tool: it continues a reply's sequence. Use crm_set_opportunity_stage when the user is updating the pipeline by hand and must not send anything.

Who works a lead: crm_list_members lists the team. crm_assign_leads sets the Assigned column for one or more prospects. crm_set_record_owner sets the owner of an opportunity. Pass a name, an email, a user id, \`me\`, or \`unassigned\`. People you do not pass are left unchanged. Neither tool enrolls a campaign or sends a message.

An email campaign and a CRM sequence are different. A campaign (crm_list_campaigns, crm_get_campaign, crm_save_campaign, crm_add_campaign_leads, crm_set_campaign_status) is the first contact: Outreach → Email → Campaigns. It stays a draft until crm_set_campaign_status sets status active, and that launch sends real email. A CRM sequence (crm_list_sequences, crm_get_sequence, crm_save_sequence, crm_publish_sequence, crm_assign_sequence, crm_set_sequence_autosend, crm_control_record_sequence) runs only after someone has replied. Publishing or assigning a sequence does not send. Turning autoSendFollowUps or autoSendReply on, or resuming a record's sequence, can send later.

Typical flow:
1. crm_list_records — the Action required queue by default (counts per group, newest first). To find leads in a stage ("the interested ones") or a person who already replied, use view \`open\` with \`stage\` / \`search\`; closed records are view \`closed\`. To find or add a prospect who has not replied, use crm_search_leads and crm_create_lead.
2. crm_get_record — read the whole conversation, the lead's details and the AI's draft before deciding anything.
3. Before writing or rewriting any message, call crm_get_writing_guide with the recordId: the team's rules, instructions, who it goes out as and the Knowledge to ground it in. crm_get_knowledge reads any other Knowledge document.
4. Act: review the AI's draft (crm_update_draft / crm_regenerate_draft) and send it (crm_send_draft), or write one (crm_write_draft); confirm or correct the AI's reading of a reply (crm_review_classification); move the stage when something happened (crm_move_stage); snooze, close, or mark Do Not Contact.

Rules:
- Sending is real and cannot be undone. Unless the user explicitly asked you to send without checking, show them the exact text (and who it goes to) and wait for a yes before crm_send_draft. Launching a campaign, turning a sequence's automatic send on, adding people to a campaign that is already active, and resuming a record's sequence are the same: wait for a yes, then pass confirm true.
- Write as the sender, in the thread's language and tone. Never invent facts, prices, meetings or promises that are not in the thread, the record, Knowledge or what the user told you.
- Ids come only from these tools. Drafts carry a \`revision\` and records a \`contextVersion\`; if a call says the record or draft changed, read it again and retry with the new value — do not guess.
- Stage = category (customer, interested, not_interested, other) plus an optional sub-stage from crm_list_stages. Sending a reply or moving a stage starts that stage's follow-up sequence automatically.
- "Do Not Contact" stops every channel for that person; only set it when they asked to stop or the user says so.
- Each record has a \`url\` that opens it in AgentSDR; share it when the user may want to look themselves.`;

/** Each request's server lists only what its caller's scopes allow (src/lib/publicApi/scopes.ts). */
function buildServer(context: McpRequestContext): McpServer {
  const caller = context.authInfo?.extra?.caller as McpCaller | undefined;
  const server = new McpServer(
    {
      name: "agentsdr",
      title: "AgentSDR",
      version: MCP_SERVER_VERSION,
      description:
        "Work your AgentSDR CRM from chat: the Action required queue, lead threads across email, LinkedIn and WhatsApp, AI drafts, stages and follow-ups.",
      websiteUrl: "https://agentsdr.ai/mcp",
      // Clients that show an app icon (ChatGPT, Claude) read these; served by this app.
      icons: [
        { src: `${appBaseUrl()}/icon.svg`, mimeType: "image/svg+xml", sizes: ["any"] },
        { src: `${appBaseUrl()}/apple-icon.png`, mimeType: "image/png", sizes: ["180x180"] },
      ],
    },
    { instructions: MCP_INSTRUCTIONS },
  );
  const scopes = caller?.scopes ?? [];
  registerCrmTools(server, scopes);
  registerLeadTools(server, scopes);
  registerManualTools(server, scopes);
  registerCampaignTools(server, scopes);
  return server;
}

/**
 * One handler for the process. It serves both the 2026-07-28 protocol and
 * 2025-era clients (`legacy: "stateless"`, the default), since MCP clients in
 * the wild still speak both.
 */
export const mcpHandler = createMcpHandler(buildServer, {
  onerror: (error) => console.error("[mcp] request error:", error),
});
