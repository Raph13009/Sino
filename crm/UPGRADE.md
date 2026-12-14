# Mettre à jour Twenty

La version en production est le tag Docker `v2.70.0` (release Git `twenty/v2.70.0`, 7 décembre 2026). Le même tag est vérifié par `.github/workflows/crm.yml`. Ce workflow ne construit pas le site et ne déploie rien d'autre.

1. Lire les notes de https://github.com/twentyhq/twenty/releases et la doc https://docs.twenty.com/developers/self-host/self-host.
2. Dans le fork https://github.com/Raph13009/twenty, récupérer le tag sans enregistrer de remote :

   ```bash
   git fetch https://github.com/twentyhq/twenty.git tag twenty/vX.Y.Z
   git merge FETCH_HEAD
   ```

3. Remplacer `v2.70.0` par le nouveau tag dans `.github/workflows/crm.yml`, puis recopier depuis ce tag :
   - `LICENSE` vers `crm/LICENSE`
   - `packages/twenty-docker/docker-compose.yml` vers `crm/docker-compose.yml`
   - `packages/twenty-docker/.env.example` vers `crm/.env.example`
4. Dans Dokploy, changer `TAG` du Compose `twenty` et redéployer **sans** recréer les volumes. Les migrations partent au démarrage du serveur (`DISABLE_DB_MIGRATIONS` reste vide sur `server`, et `true` sur `worker`).
5. Vérifier `https://crm.opopa-partners.com/healthz`, une fiche existante, puis une sauvegarde récente dans le volume `db-backups`.

Ne pas passer `TAG` à `latest` : un redémarrage prendrait une version non relue.

Les fichiers `/* @license Enterprise */` restent soumis à la licence commerciale de Twenty. Ne pas les activer sans licence.
