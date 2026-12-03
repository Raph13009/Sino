import { Agent } from "undici";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

/** Local Ollama loads can exceed undici's default 300s headers timeout. */
const ollamaAgent = new Agent({
  headersTimeout: 900_000,
  bodyTimeout: 900_000,
  connectTimeout: 60_000,
});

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
    numPredict = 1536,
    timeoutMs = 900_000,
  } = options;

  const url = `${baseUrl.replace(/\/$/, "")}/api/chat`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      // @ts-expect-error Node fetch accepts undici dispatcher
      dispatcher: ollamaAgent,
      body: JSON.stringify({
        model,
        messages,
        stream: false,
        keep_alive: "10m",
        options: {
          temperature,
          num_ctx: numCtx,
          num_predict: numPredict,
        },
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Ollama chat failed (${response.status}): ${text.slice(0, 400)}`);
    }

    const data = (await response.json()) as {
      message?: { content?: string };
      response?: string;
    };
    const content = data.message?.content ?? data.response ?? "";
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
