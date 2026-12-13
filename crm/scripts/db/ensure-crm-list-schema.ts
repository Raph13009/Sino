/**
 * Creates the tables and columns the CRM list query reads that are missing
 * from the fresh-install snapshot.
 *
 * db/schema.sql is the fresh-install snapshot and does not include these
 * tables; they were added later by scripts/create-crm-whatsapp-groups.ts.
 * An install created from the snapshot then fails every pipeline read with
 * `relation "crm_whatsapp_groups" does not exist`.
 *
 * Same statements as that script. Additive and re-runnable. Uses Bun's
 * built-in PostgreSQL client so the Docker image can run it on startup
 * (docker/entrypoint.sh) without the `pg` package.
 *
 *   bun scripts/db/ensure-crm-list-schema.ts
 */
import { SQL } from "bun";

const STATEMENTS = [
  `ALTER TABLE calling_stations ADD COLUMN IF NOT EXISTS purpose text NOT NULL DEFAULT 'outreach'`,
  `ALTER TABLE calling_stations ADD COLUMN IF NOT EXISTS group_admins jsonb NOT NULL DEFAULT '[]'::jsonb`,
  `DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'calling_stations_purpose_chk') THEN
      ALTER TABLE calling_stations ADD CONSTRAINT calling_stations_purpose_chk CHECK (purpose IN ('outreach', 'customer'));
    END IF;
  END $$`,
  `CREATE TABLE IF NOT EXISTS crm_whatsapp_groups (
     organization_id uuid NOT NULL REFERENCES organizations(id),
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     crm_record_id uuid NOT NULL REFERENCES crm_records(id) ON DELETE CASCADE,
     station_id uuid REFERENCES calling_stations(id) ON DELETE SET NULL,
     name text NOT NULL,
     provider_chat_id text,
     invite_code text,
     status text NOT NULL DEFAULT 'queued',
     error text,
     created_by_user_id text,
     created_at timestamptz NOT NULL DEFAULT now(),
     updated_at timestamptz NOT NULL DEFAULT now(),
     CONSTRAINT crm_whatsapp_groups_status_chk
       CHECK (status IN ('queued', 'creating', 'active', 'failed', 'uncertain', 'skipped'))
   )`,
  `CREATE INDEX IF NOT EXISTS crm_whatsapp_groups_organization_idx ON crm_whatsapp_groups (organization_id)`,
  `CREATE INDEX IF NOT EXISTS crm_whatsapp_groups_record_idx ON crm_whatsapp_groups (crm_record_id)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS crm_whatsapp_groups_provider_chat_uq
     ON crm_whatsapp_groups (provider_chat_id) WHERE provider_chat_id IS NOT NULL`,
  `CREATE UNIQUE INDEX IF NOT EXISTS crm_whatsapp_groups_record_live_uq
     ON crm_whatsapp_groups (crm_record_id) WHERE status <> 'failed'`,
  `CREATE TABLE IF NOT EXISTS crm_whatsapp_group_members (
     organization_id uuid NOT NULL REFERENCES organizations(id),
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     group_id uuid NOT NULL REFERENCES crm_whatsapp_groups(id) ON DELETE CASCADE,
     phone text NOT NULL,
     name text,
     person_id uuid REFERENCES people(id) ON DELETE SET NULL,
     side text NOT NULL,
     admin boolean NOT NULL DEFAULT false,
     status text NOT NULL DEFAULT 'pending',
     code integer,
     created_at timestamptz NOT NULL DEFAULT now(),
     updated_at timestamptz NOT NULL DEFAULT now(),
     CONSTRAINT crm_whatsapp_group_members_group_phone_uq UNIQUE (group_id, phone),
     CONSTRAINT crm_whatsapp_group_members_side_chk CHECK (side IN ('ours', 'theirs')),
     CONSTRAINT crm_whatsapp_group_members_status_chk
       CHECK (status IN ('pending', 'added', 'invite_needed', 'not_on_whatsapp', 'failed', 'left', 'removed'))
   )`,
  `CREATE INDEX IF NOT EXISTS crm_whatsapp_group_members_organization_idx ON crm_whatsapp_group_members (organization_id)`,
  `CREATE TABLE IF NOT EXISTS station_group_jobs (
     organization_id uuid NOT NULL REFERENCES organizations(id),
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     station_id uuid NOT NULL,
     group_id uuid NOT NULL REFERENCES crm_whatsapp_groups(id) ON DELETE CASCADE,
     kind text NOT NULL,
     payload jsonb NOT NULL,
     status text NOT NULL DEFAULT 'queued',
     attempts integer NOT NULL DEFAULT 0,
     claimed_by text,
     claimed_at timestamptz,
     done_at timestamptz,
     error text,
     created_at timestamptz NOT NULL DEFAULT now(),
     CONSTRAINT station_group_jobs_station_fk FOREIGN KEY (station_id) REFERENCES calling_stations(id) ON DELETE CASCADE,
     CONSTRAINT station_group_jobs_kind_chk CHECK (kind IN ('create', 'add')),
     CONSTRAINT station_group_jobs_status_chk CHECK (status IN ('queued', 'claimed', 'done', 'failed'))
   )`,
  `CREATE INDEX IF NOT EXISTS station_group_jobs_organization_idx ON station_group_jobs (organization_id)`,
  `CREATE INDEX IF NOT EXISTS station_group_jobs_queue_idx
     ON station_group_jobs (station_id, created_at) WHERE status IN ('queued', 'claimed')`,
  // The pipeline list joins meetings to calendar events and recordings, and
  // selects every draft column, including meeting_action. None of that is in
  // the fresh-install snapshot. Same DDL as scripts/create-meeting-integrations.ts
  // and scripts/add-crm-draft-meeting-action.ts, with the current provider check.
  `CREATE TABLE IF NOT EXISTS member_connections (
     organization_id uuid NOT NULL REFERENCES organizations(id),
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     provider text NOT NULL,
     account_email text,
     credentials text NOT NULL,
     status text NOT NULL DEFAULT 'active',
     last_error text,
     connected_at timestamptz NOT NULL DEFAULT now(),
     last_synced_at timestamptz,
     sync_state jsonb NOT NULL DEFAULT '{}'::jsonb,
     created_at timestamptz NOT NULL DEFAULT now(),
     updated_at timestamptz NOT NULL DEFAULT now(),
     CONSTRAINT member_connections_provider_chk CHECK (provider IN ('google_calendar', 'fathom')),
     CONSTRAINT member_connections_status_chk CHECK (status IN ('active', 'error', 'revoked'))
   )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS member_connections_org_user_provider_uq
     ON member_connections (organization_id, user_id, provider)`,
  `CREATE INDEX IF NOT EXISTS member_connections_provider_status_idx
     ON member_connections (provider, status)`,
  `CREATE TABLE IF NOT EXISTS calendar_events (
     organization_id uuid NOT NULL REFERENCES organizations(id),
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     connection_id uuid NOT NULL REFERENCES member_connections(id) ON DELETE CASCADE,
     google_event_id text NOT NULL,
     ical_uid text,
     title text,
     start_at timestamptz NOT NULL,
     end_at timestamptz NOT NULL,
     all_day boolean NOT NULL DEFAULT false,
     status text NOT NULL DEFAULT 'confirmed',
     organizer_email text,
     attendees jsonb NOT NULL DEFAULT '[]'::jsonb,
     external_emails text[] NOT NULL DEFAULT '{}'::text[],
     meeting_url text,
     html_link text,
     google_updated_at timestamptz,
     person_id uuid REFERENCES people(id) ON DELETE SET NULL,
     crm_meeting_id uuid,
     review_state text NOT NULL DEFAULT 'none',
     historical boolean NOT NULL DEFAULT false,
     created_at timestamptz NOT NULL DEFAULT now(),
     updated_at timestamptz NOT NULL DEFAULT now(),
     CONSTRAINT calendar_events_status_chk CHECK (status IN ('confirmed', 'tentative', 'cancelled')),
     CONSTRAINT calendar_events_review_state_chk CHECK (review_state IN ('none', 'pending', 'ignored', 'added'))
   )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS calendar_events_connection_event_uq
     ON calendar_events (connection_id, google_event_id)`,
  `CREATE INDEX IF NOT EXISTS calendar_events_org_start_idx ON calendar_events (organization_id, start_at)`,
  `CREATE TABLE IF NOT EXISTS call_recordings (
     organization_id uuid NOT NULL REFERENCES organizations(id),
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     connection_id uuid REFERENCES member_connections(id) ON DELETE SET NULL,
     provider text NOT NULL DEFAULT 'fathom',
     provider_recording_id text NOT NULL,
     title text,
     scheduled_start_at timestamptz,
     scheduled_end_at timestamptz,
     recording_start_at timestamptz,
     recording_end_at timestamptz,
     url text,
     share_url text,
     meeting_url text,
     recorded_by_email text,
     invitees jsonb NOT NULL DEFAULT '[]'::jsonb,
     external_emails text[] NOT NULL DEFAULT '{}'::text[],
     summary_markdown text,
     action_items jsonb NOT NULL DEFAULT '[]'::jsonb,
     person_id uuid REFERENCES people(id) ON DELETE SET NULL,
     crm_record_id uuid REFERENCES crm_records(id) ON DELETE SET NULL,
     crm_meeting_id uuid REFERENCES crm_meetings(id) ON DELETE SET NULL,
     calendar_event_id uuid REFERENCES calendar_events(id) ON DELETE SET NULL,
     historical boolean NOT NULL DEFAULT false,
     processed_at timestamptz,
     created_at timestamptz NOT NULL DEFAULT now(),
     updated_at timestamptz NOT NULL DEFAULT now(),
     CONSTRAINT call_recordings_provider_chk CHECK (provider IN ('fathom'))
   )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS call_recordings_org_provider_recording_uq
     ON call_recordings (organization_id, provider, provider_recording_id)`,
  `ALTER TABLE crm_meetings DROP CONSTRAINT IF EXISTS crm_meetings_provider_chk`,
  `ALTER TABLE crm_meetings ADD CONSTRAINT crm_meetings_provider_chk
     CHECK (provider IN ('calcom', 'google_calendar', 'fathom'))`,
  `ALTER TABLE crm_meetings ADD COLUMN IF NOT EXISTS calendar_event_id uuid`,
  `ALTER TABLE crm_meetings ADD COLUMN IF NOT EXISTS recording_id uuid`,
  `ALTER TABLE crm_meetings ADD COLUMN IF NOT EXISTS outcome_source text`,
  `DO $$ BEGIN
     IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'crm_meetings_calendar_event_fk') THEN
       ALTER TABLE crm_meetings ADD CONSTRAINT crm_meetings_calendar_event_fk
         FOREIGN KEY (calendar_event_id) REFERENCES calendar_events(id) ON DELETE SET NULL;
     END IF;
     IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'crm_meetings_recording_fk') THEN
       ALTER TABLE crm_meetings ADD CONSTRAINT crm_meetings_recording_fk
         FOREIGN KEY (recording_id) REFERENCES call_recordings(id) ON DELETE SET NULL;
     END IF;
     IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'calendar_events_crm_meeting_fk') THEN
       ALTER TABLE calendar_events ADD CONSTRAINT calendar_events_crm_meeting_fk
         FOREIGN KEY (crm_meeting_id) REFERENCES crm_meetings(id) ON DELETE SET NULL;
     END IF;
   END $$`,
  `CREATE UNIQUE INDEX IF NOT EXISTS crm_meetings_calendar_event_uq
     ON crm_meetings (calendar_event_id) WHERE calendar_event_id IS NOT NULL`,
  `ALTER TABLE crm_meetings DROP CONSTRAINT IF EXISTS crm_meetings_outcome_source_chk`,
  `ALTER TABLE crm_meetings ADD CONSTRAINT crm_meetings_outcome_source_chk
     CHECK (outcome_source IS NULL OR outcome_source IN ('person', 'fathom'))`,
  // Opening a record reads crm_meetings.answer. The column arrived in
  // scripts/add-meeting-answers.ts after this database was created.
  `ALTER TABLE crm_meetings ADD COLUMN IF NOT EXISTS answer text`,
  `ALTER TABLE crm_meetings ADD COLUMN IF NOT EXISTS answer_notes text`,
  `ALTER TABLE crm_meetings DROP CONSTRAINT IF EXISTS crm_meetings_answer_chk`,
  `ALTER TABLE crm_meetings ADD CONSTRAINT crm_meetings_answer_chk CHECK (answer IS NULL OR answer IN
     ('next_step', 'no_show', 'rescheduled', 'not_interested', 'not_now', 'undecided', 'will_install', 'app_installed'))`,
  `ALTER TABLE call_recordings ADD COLUMN IF NOT EXISTS review_state text NOT NULL DEFAULT 'none'`,
  `ALTER TABLE call_recordings DROP CONSTRAINT IF EXISTS call_recordings_review_state_chk`,
  `ALTER TABLE call_recordings ADD CONSTRAINT call_recordings_review_state_chk CHECK (review_state IN ('none', 'ignored'))`,
  `ALTER TABLE crm_drafts ADD COLUMN IF NOT EXISTS meeting_action jsonb`,
  `ALTER TABLE crm_records ADD COLUMN IF NOT EXISTS title text`,
  `CREATE TABLE IF NOT EXISTS crm_record_participants (
     organization_id uuid NOT NULL REFERENCES organizations(id),
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     record_id uuid NOT NULL REFERENCES crm_records(id) ON DELETE CASCADE,
     person_id uuid NOT NULL REFERENCES people(id) ON DELETE CASCADE,
     role text NOT NULL DEFAULT 'participant',
     created_at timestamptz NOT NULL DEFAULT now(),
     CONSTRAINT crm_record_participants_role_chk CHECK (role IN ('primary', 'participant'))
   )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS crm_record_participants_record_person_uq
     ON crm_record_participants (record_id, person_id)`,
  `CREATE INDEX IF NOT EXISTS crm_record_participants_org_idx ON crm_record_participants (organization_id)`,
  `CREATE INDEX IF NOT EXISTS crm_record_participants_person_idx ON crm_record_participants (person_id)`,
  `CREATE TABLE IF NOT EXISTS manual_interactions (
     organization_id uuid NOT NULL REFERENCES organizations(id),
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     person_id uuid NOT NULL REFERENCES people(id) ON DELETE CASCADE,
     record_id uuid REFERENCES crm_records(id) ON DELETE SET NULL,
     channel text NOT NULL,
     direction text NOT NULL,
     body text NOT NULL,
     occurred_at timestamptz NOT NULL,
     source text NOT NULL DEFAULT 'manual',
     external_id text,
     created_at timestamptz NOT NULL DEFAULT now(),
     CONSTRAINT manual_interactions_channel_chk CHECK (channel IN ('linkedin', 'email', 'phone', 'meeting')),
     CONSTRAINT manual_interactions_direction_chk CHECK (direction IN ('inbound', 'outbound')),
     CONSTRAINT manual_interactions_source_chk CHECK (source IN ('manual', 'unipile'))
   )`,
  `CREATE INDEX IF NOT EXISTS manual_interactions_person_idx
     ON manual_interactions (organization_id, person_id, occurred_at)`,
  `CREATE INDEX IF NOT EXISTS manual_interactions_record_idx ON manual_interactions (record_id)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS manual_interactions_external_uq
     ON manual_interactions (organization_id, external_id) WHERE external_id IS NOT NULL`,
];

const EXPECTED_TABLES = [
  "crm_whatsapp_groups",
  "crm_whatsapp_group_members",
  "station_group_jobs",
  "crm_record_participants",
  "manual_interactions",
] as const;

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set — check .env.local");
  const sql = new SQL(url, {
    max: 1,
    tls: process.env.DATABASE_SSL === "disable" ? false : { rejectUnauthorized: false },
  });
  try {
    await sql.unsafe("SET lock_timeout = '5s'");
    await sql.unsafe("SET statement_timeout = '2min'");
    await sql.begin(async (tx) => {
      for (const statement of STATEMENTS) await tx.unsafe(statement);
    });
    const rows = await sql<{ table_name: string }[]>`
      select table_name from information_schema.tables
      where table_schema = 'public' and table_name in (
        'crm_whatsapp_groups', 'crm_whatsapp_group_members', 'station_group_jobs',
        'crm_record_participants', 'manual_interactions'
      )`;
    const present = new Set(rows.map((row) => row.table_name));
    const missing = EXPECTED_TABLES.filter((table) => !present.has(table));
    if (missing.length) throw new Error(`Missing after migration: ${missing.join(", ")}`);
    const columns = await sql<{ column_name: string }[]>`
      select column_name from information_schema.columns
      where table_schema = 'public' and table_name = 'crm_meetings'
        and column_name in ('answer', 'answer_notes')`;
    const presentColumns = new Set(columns.map((row) => row.column_name));
    const missingColumns = ["answer", "answer_notes"].filter((column) => !presentColumns.has(column));
    if (missingColumns.length) throw new Error(`Missing after migration: crm_meetings.${missingColumns.join(", crm_meetings.")}`);
    console.log("crm list schema present");
  } finally {
    await sql.close();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
