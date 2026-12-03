import { loadConfig } from "../src/config.js";
import { createGoogleClient, fetchBlogIndex } from "../src/google.js";

const config = loadConfig();
const client = createGoogleClient(config);
const rows = await fetchBlogIndex(client, config);
const published = rows.filter(
  (r) => (r.status || "").toLowerCase() === "published",
);
console.log(
  `Google Sheets OK — ${rows.length} rows (${published.length} published)`,
);
console.log(`SA: ${config.GOOGLE_CLIENT_EMAIL}`);
console.log(
  "Next: ensure Articles + Images folders are shared as Editor with this SA for writes.",
);
