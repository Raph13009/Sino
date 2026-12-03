import { JWT } from "google-auth-library";
import type { WorkerConfig } from "./config.js";
import { WRITE_SCOPES } from "./config.js";

export type SheetRow = Record<string, string>;

function normalizeHeader(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, "_");
}

export function rowsFromValues(values: string[][]): SheetRow[] {
  if (values.length < 2) return [];
  const headers = values[0].map(normalizeHeader);
  const rows: SheetRow[] = [];
  for (let i = 1; i < values.length; i += 1) {
    const raw = values[i] ?? [];
    if (raw.every((cell) => !String(cell ?? "").trim())) continue;
    const row: SheetRow = {};
    headers.forEach((header, index) => {
      if (!header) return;
      row[header] = String(raw[index] ?? "").trim();
    });
    rows.push(row);
  }
  return rows;
}

export function createGoogleClient(config: WorkerConfig) {
  return new JWT({
    email: config.GOOGLE_CLIENT_EMAIL,
    key: config.privateKey,
    scopes: [...WRITE_SCOPES],
  });
}

export async function googleFetch(
  client: JWT,
  url: string,
  init: RequestInit = {},
): Promise<Response> {
  const token = await client.getAccessToken();
  const access =
    typeof token === "string" ? token : token && "token" in token ? token.token : null;
  if (!access) throw new Error("Google access token was empty");

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${access}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, { ...init, headers });
  return response;
}

export async function fetchBlogIndex(
  client: JWT,
  config: WorkerConfig,
): Promise<SheetRow[]> {
  const range = encodeURIComponent(`${config.GOOGLE_BLOG_SHEET_NAME}!A:Z`);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${config.GOOGLE_BLOG_SHEET_ID}/values/${range}?valueRenderOption=FORMATTED_VALUE`;
  const response = await googleFetch(client, url);
  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Sheets read failed (${response.status}). Share the Blog Index spreadsheet as Editor with ${config.GOOGLE_CLIENT_EMAIL}. Body: ${body.slice(0, 300)}`,
    );
  }
  const data = (await response.json()) as { values?: string[][] };
  return rowsFromValues(data.values ?? []);
}

export async function appendBlogRows(
  client: JWT,
  config: WorkerConfig,
  rows: string[][],
): Promise<void> {
  const range = encodeURIComponent(`${config.GOOGLE_BLOG_SHEET_NAME}!A:P`);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${config.GOOGLE_BLOG_SHEET_ID}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;
  const response = await googleFetch(client, url, {
    method: "POST",
    body: JSON.stringify({ values: rows }),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Sheets append failed (${response.status}). Confirm Editor access. Body: ${body.slice(0, 400)}`,
    );
  }
}

/** Create a Google Doc from plain text in the Articles folder. */
export async function createGoogleDocFromText(
  client: JWT,
  config: WorkerConfig,
  title: string,
  body: string,
): Promise<{ id: string; webViewLink: string }> {
  const boundary = `opopa_${Date.now()}`;
  const metadata = {
    name: title,
    mimeType: "application/vnd.google-apps.document",
    parents: [config.GOOGLE_ARTICLES_FOLDER_ID],
  };
  const multipart = [
    `--${boundary}`,
    "Content-Type: application/json; charset=UTF-8",
    "",
    JSON.stringify(metadata),
    `--${boundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "",
    body,
    `--${boundary}--`,
    "",
  ].join("\r\n");

  const token = await client.getAccessToken();
  const access =
    typeof token === "string" ? token : token && "token" in token ? token.token : null;
  if (!access) throw new Error("Google access token was empty");

  const response = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${access}`,
        "Content-Type": `multipart/related; boundary=${boundary}`,
      },
      body: multipart,
    },
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Drive Doc create failed (${response.status}). Share Articles folder as Editor with ${config.GOOGLE_CLIENT_EMAIL}. Body: ${text.slice(0, 400)}`,
    );
  }

  const data = (await response.json()) as { id: string; webViewLink?: string };
  return {
    id: data.id,
    webViewLink:
      data.webViewLink ??
      `https://docs.google.com/document/d/${data.id}/edit`,
  };
}

export async function uploadImageFromUrl(
  client: JWT,
  config: WorkerConfig,
  imageUrl: string,
  filename: string,
): Promise<{ id: string; webViewLink: string }> {
  const imageResponse = await fetch(imageUrl);
  if (!imageResponse.ok) {
    throw new Error(`Cover download failed (${imageResponse.status}) for ${imageUrl}`);
  }
  const bytes = Buffer.from(await imageResponse.arrayBuffer());
  const contentType = imageResponse.headers.get("content-type") || "image/jpeg";
  const boundary = `opopa_img_${Date.now()}`;
  const metadata = {
    name: filename,
    parents: [config.GOOGLE_IMAGES_FOLDER_ID],
  };

  const metaPart = Buffer.from(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n`,
  );
  const fileHeader = Buffer.from(
    `--${boundary}\r\nContent-Type: ${contentType}\r\n\r\n`,
  );
  const closing = Buffer.from(`\r\n--${boundary}--\r\n`);
  const body = Buffer.concat([metaPart, fileHeader, bytes, closing]);

  const token = await client.getAccessToken();
  const access =
    typeof token === "string" ? token : token && "token" in token ? token.token : null;
  if (!access) throw new Error("Google access token was empty");

  const response = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${access}`,
        "Content-Type": `multipart/related; boundary=${boundary}`,
      },
      body,
    },
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(
      `Drive image upload failed (${response.status}). Share Images folder as Editor. Body: ${text.slice(0, 400)}`,
    );
  }

  const data = (await response.json()) as { id: string; webViewLink?: string };
  return {
    id: data.id,
    webViewLink:
      data.webViewLink ??
      `https://drive.google.com/file/d/${data.id}/view?usp=drive_link`,
  };
}

export async function queryGsc(
  client: JWT,
  config: WorkerConfig,
  startDate: string,
  endDate: string,
  dimensions: string[],
): Promise<Array<{ keys: string[]; clicks: number; impressions: number; position: number }>> {
  const site = encodeURIComponent(config.GSC_SITE_URL);
  const url = `https://www.googleapis.com/webmasters/v3/sites/${site}/searchAnalytics/query`;
  const response = await googleFetch(client, url, {
    method: "POST",
    body: JSON.stringify({
      startDate,
      endDate,
      dimensions,
      rowLimit: 50,
      dataState: "final",
      searchType: "web",
    }),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GSC query failed (${response.status}): ${text.slice(0, 300)}`);
  }
  const data = (await response.json()) as {
    rows?: Array<{
      keys: string[];
      clicks: number;
      impressions: number;
      position: number;
    }>;
  };
  return data.rows ?? [];
}

export async function queryGa4Landings(
  client: JWT,
  config: WorkerConfig,
  startDate: string,
  endDate: string,
): Promise<Array<{ landing: string; sessions: number }>> {
  const url = `https://analyticsdata.googleapis.com/v1beta/properties/${config.GA4_PROPERTY_ID}:runReport`;
  const response = await googleFetch(client, url, {
    method: "POST",
    body: JSON.stringify({
      dateRanges: [{ startDate, endDate }],
      dimensions: [{ name: "landingPage" }],
      metrics: [{ name: "sessions" }],
      limit: 30,
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
    }),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GA4 query failed (${response.status}): ${text.slice(0, 300)}`);
  }
  const data = (await response.json()) as {
    rows?: Array<{ dimensionValues?: Array<{ value?: string }>; metricValues?: Array<{ value?: string }> }>;
  };
  return (data.rows ?? []).map((row) => ({
    landing: row.dimensionValues?.[0]?.value ?? "",
    sessions: Number(row.metricValues?.[0]?.value ?? 0),
  }));
}
