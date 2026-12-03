# Google setup for Insight worker (Editor write access)

The Next.js site keeps **readonly** scopes. The worker needs **write** access with the same service account.

## Service account

```
opopa-blog-reader@opopa-blog-cms.iam.gserviceaccount.com
```

Copy `GOOGLE_CLIENT_EMAIL` + `GOOGLE_PRIVATE_KEY` from Vercel Production into the Dokploy worker `.env`.

## Share as Editor (required)

In Google Drive (account that owns the CMS):

1. Spreadsheet **OPOPA Blog Index** → Share → add SA email → **Editor**
2. Folder **Articles** (`18KNlx6QEcBCqBQWF5shvlTl_zrnVDtyA`) → Share → SA → **Editor**
3. Folder **Images** (`1dc6cYYDFl9yatjxBiXSDZ7kwOdt9BmVc`) → Share → SA → **Editor**

Verify:

```bash
cd scripts/insight-worker
npm run check:google
```

## Optional analytics

1. Enable **Search Console API** + **Google Analytics Data API** on GCP project `opopa-blog-cms`
2. GSC: Settings → Users → add SA on `sc-domain:opopa-partners.com` (Full or Restricted)
3. GA4: Admin → Property access → add SA as Viewer on property `560091484`

If analytics fails, the worker falls back to rotating OPOPA themes (`SKIP_ANALYTICS=1` forces that).
