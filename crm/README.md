# CRM — Twenty

Le CRM public de OPOPA est [Twenty](https://github.com/twentyhq/twenty) v2.70.0, auto-hébergé.

Adresse : https://crm.opopa-partners.com

Twenty est publié sous AGPLv3, avec des fichiers marqués `/* @license Enterprise */` (licence commerciale, non utilisés ici) et quelques paquets MIT. Le texte complet est dans [`LICENSE`](./LICENSE). Rien dans ce dossier ne contourne cette licence.

## Pourquoi le code Twenty n'est pas dans ce dépôt

Le dépôt upstream pèse environ 3,8 Go. Le coller ici (subtree ou submodule) dupliquerait un arbre que nous ne compilons pas : le site OPOPA est déjà à la racine, et le serveur a déjà manqué de mémoire en compilant Next.js. La production utilise donc l'image officielle `twentycrm/twenty:v2.70.0`.

Pour modifier le frontend React ou le backend TypeScript, travailler dans le fork :

https://github.com/Raph13009/twenty

C'est un fork de `twentyhq/twenty`. Cursor ouvre ce dépôt à part. Ce dossier `crm/` ne contient que le contrat de déploiement : le Compose officiel, l'exemple de variables sans secret, la licence, et la procédure de mise à jour.

`crm/` reste à la racine, et non dans `apps/crm`, parce que le site vit déjà à la racine et que `vercel.json` ignore déjà tout changement limité à `crm/`.

## Ce qui tourne

Dokploy, projet OPOPA, Compose `twenty` :

- `server` et `worker` : `twentycrm/twenty:v2.70.0`
- `db` : `postgres:16` (aucun port publié)
- `redis` : `redis:8`, `--maxmemory 256mb --maxmemory-policy noeviction` (aucun port publié)
- `db-backup` : `pg_dump` quotidien dans un volume, conservation 14 jours

Le serveur rejoint le réseau Docker `dokploy-network` sous l'alias `twenty-server`. L'application Dokploy `crm-proxy` (image Caddy) est la seule chose que le tunnel Cloudflare connaît. Ne pas la supprimer et ne pas renommer son service Swarm : le tunnel pointe dessus. Caddy envoie `X-Forwarded-Proto: https`, et Twenty a `TRUST_PROXY=true`, sinon les URLs OAuth et MCP s'annoncent en `http://`.

Postgres, Redis et les volumes ne sont pas exposés sur Internet. Les secrets (`ENCRYPTION_KEY`, mot de passe Postgres) restent dans Dokploy. Ils ne vont pas dans Git.

[`docker-compose.yml`](./docker-compose.yml) est le fichier officiel de Twenty v2.70.0, sans mot de passe. Le Compose réellement déployé y ajoute l'alias réseau, la limite mémoire Redis, l'absence de ports publiés, et la sauvegarde. Ne pas le remplacer par le fichier officiel tel quel : cela republierait le port 3000 et retirerait la sauvegarde.

La mise à jour est décrite dans [`UPGRADE.md`](./UPGRADE.md).
