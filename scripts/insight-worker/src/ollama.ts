import { Agent } from "undici";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

/** Slow CPU Ollama on a shared host can take a long time — allow multi-hour runs. */
const ollamaAgent = new Agent({
  headersTimeout: 0,
  bodyTimeout: 0,
  connectTimeout: 120_000,
});

async function fetchOllama(
  url: string,
  body: unknown,
  signal: AbortSignal,
): Promise<Response> {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    // @ts-expect-error Node fetch accepts undici dispatcher
    dispatcher: ollamaAgent,
    body: JSON.stringify(body),
  });
}

export async function ollamaChat(options: {
  baseUrl: string;
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  numCtx?: number;
  numPredict?: number;
  timeoutMs?: number;
}): Promise<string> {
  const {
    baseUrl,
    model,
    messages,
    temperature = 0.4,
    // Keep context modest so small models fit alongside other BoostAI services.
    numCtx = 2048,
    numPredict = 1024,
    timeoutMs = 4 * 60 * 60 * 1000, // 4h — fine if the host is slow
  } = options;

  const url = `${baseUrl.replace(/\/$/, "")}/api/chat`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    // Stream so headers return immediately (CPU Ollama can take minutes to finish).
    const response = await fetchOllama(
      url,
      {
        model,
        messages,
        stream: true,
        keep_alive: "10m",
        options: {
          temperature,
          num_ctx: numCtx,
          num_predict: numPredict,
        },
      },
      controller.signal,
    );

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Ollama chat failed (${response.status}): ${text.slice(0, 400)}`);
    }

    if (!response.body) throw new Error("Ollama returned empty body");

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let content = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const chunk = JSON.parse(trimmed) as {
            message?: { content?: string };
            response?: string;
            done?: boolean;
          };
          content += chunk.message?.content ?? chunk.response ?? "";
        } catch {
          // ignore partial JSON lines
        }
      }
    }

    if (!content.trim()) throw new Error("Ollama returned empty content");
    return content.trim();
  } finally {
    clearTimeout(timer);
  }
}

export async function ollamaChatWithFallback(options: {
  baseUrl: string;
  model: string;
  fallbackModel?: string;
  messages: ChatMessage[];
}): Promise<{ content: string; modelUsed: string }> {
  const models = [options.model];
  if (options.fallbackModel && options.fallbackModel !== options.model) {
    models.push(options.fallbackModel);
  }

  let lastError: unknown;
  for (const model of models) {
    try {
      // Warm-up: tiny completion so weights load before the long article call.
      await ollamaChat({
        baseUrl: options.baseUrl,
        model,
        messages: [{ role: "user", content: "Reply with OK only." }],
        numPredict: 8,
        numCtx: 512,
        timeoutMs: 60 * 60 * 1000,
      });
      const content = await ollamaChat({
        baseUrl: options.baseUrl,
        model,
        messages: options.messages,
      });
      return { content, modelUsed: model };
    } catch (error) {
      lastError = error;
      console.warn(`[ollama] model ${model} failed:`, error instanceof Error ? error.message : error);
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("All Ollama models failed");
}

export async function checkOllama(baseUrl: string): Promise<{
  ok: boolean;
  models: string[];
  error?: string;
}> {
  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/api/tags`, {
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      return { ok: false, models: [], error: `HTTP ${response.status}` };
    }
    const data = (await response.json()) as {
      models?: Array<{ name?: string }>;
    };
    const models = (data.models ?? [])
      .map((m) => m.name ?? "")
      .filter(Boolean);
    return { ok: true, models };
  } catch (error) {
    return {
      ok: false,
      models: [],
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
