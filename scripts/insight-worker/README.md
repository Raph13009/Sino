# OPOPA Insight worker (Dokploy + Ollama)

Autonomous Insight publisher: research → Ollama draft EN+zh-CN → Drive CMS → notify.
**Zero Cursor tokens.** LLM is local Ollama on the Dokploy host.

## Quick start (host)

```bash
# 1) Ollama
chmod +x scripts/bootstrap-ollama.sh
./scripts/bootstrap-ollama.sh

# 2) Env
cp .env.example .env
# fill GOOGLE_* + RESEND_* from Vercel production

# 3) Run once
npm install
npm run publish-once
```

## Google prerequisites

Share with `GOOGLE_CLIENT_EMAIL` as **Editor**:

- Blog Index spreadsheet
- Articles folder `18KNlx6QEcBCqBQWF5shvlTl_zrnVDtyA`
- Images folder `1dc6cYYDFl9yatjxBiXSDZ7kwOdt9BmVc`

Optional: add the SA to GSC property `sc-domain:opopa-partners.com` and GA4 `560091484`. If missing, worker uses fallback themes (`SKIP_ANALYTICS=1` forces that).

Site read scopes stay readonly in Next.js. This worker uses write scopes separately.

## Dokploy deploy

1. Project **BoostAI** → create Compose (or Application) `opopa-insight-worker`
2. Git: `Raph13009/Sino`, path / compose file `scripts/insight-worker/docker-compose.yml`
3. Paste all env vars from `.env.example` (full set)
4. Ensure `network_mode: host` so `127.0.0.1:11434` reaches Ollama
5. Schedule:
   - name: `OPOPA Insight MonWedFri`
   - cron: `0 9 * * 1,3,5`
   - timezone: `Europe/Paris`
   - command: `docker compose -f scripts/insight-worker/docker-compose.yml run --rm insight-worker`
     (or Application CMD `node dist/index.js` if built as app)
6. Run schedule manually once; check logs + live URLs

### dokploy-server alternative

If the container cannot reach Ollama, use schedule type **dokploy-server**:

```bash
cd /etc/dokploy/…/opopa-insight-worker   # or clone path
./scripts/bootstrap-ollama.sh
node dist/index.js
```

## Cutover from Cursor

1. Cursor → Automations → **OPOPA Insight auto-publish** → Disable
2. Confirm no cloud agent runs remain
3. Keep this cron only

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run publish-once` | Full pipeline |
| `npm run check:ollama` | Ping Ollama + list models |
| `npm run check:google` | Read Blog Index via SA |
| `DRY_RUN=1 npm run publish-once` | Research + write only (no Drive write) |

## Editorial rules (enforced in prompts)

- Paragraphs only in `body` (no `-` / `•` list lines)
- No invented metrics or clients
- H2s as questions
- Author `OPOPA Partners`
