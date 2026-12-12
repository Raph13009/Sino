# OPOPA CRM

AgentSDR 0.4.0, imported under `crm/` as a Git subtree of
[Kandid-ai/AgentSDR](https://github.com/Kandid-ai/AgentSDR)
(commit `0d80001`). The MIT license in `LICENSE` stays in force.
Copyright (c) 2026 Kandid.

This folder is the CRM. The website at the repository root stays on Vercel.
Dokploy builds only this folder. Do not put secrets in Git.

## Update from upstream

```sh
git subtree pull --prefix=crm agentsdr-upstream main --squash
```

The remote `agentsdr-upstream` points at the official repository.
Review the upstream changelog before pulling. Do not change
`INTEGRATION_CREDENTIALS_KEY` or `BETTER_AUTH_SECRET` during an upgrade.

## Local development

Requires Bun 1.2+ and PostgreSQL 16+.

```sh
cd crm
cp .env.example .env.local
# Fill DATABASE_URL, BETTER_AUTH_SECRET, INTEGRATION_CREDENTIALS_KEY,
# UNSUBSCRIBE_SECRET. Generate each secret with: openssl rand -hex 32
bun install
bun run db:setup
bun run dev
```

Other commands: `bun run typecheck`, `bun run test`, `bun run build`.

The first visit creates the administrator and the organization.
`AUTH_SIGNUP` stays `invite-only`. Unipile, Gmail, and the AI provider
are connected later inside the app, not in the environment.

## Deploy

GitHub Actions builds `crm/Dockerfile` and pushes `ghcr.io/raph13009/opopa-crm:main`.
Dokploy pulls that image and does not compile on the server: an on-server
`next build` was killed with exit 137. One replica only.
PostgreSQL stays on the Docker network and is not published.
Production origin, once the hostname is validated: `https://crm.opopa-partners.com`.
