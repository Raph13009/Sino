import assert from "node:assert/strict";
import Module from "node:module";
import { afterEach, beforeEach, describe, mock, test } from "node:test";

// Next aliases `server-only` to an empty module on the server; tsx does not.
const moduleWithLoad = Module as typeof Module & {
  _load: (request: string, parent: unknown, isMain: boolean) => unknown;
};
const originalLoad = moduleWithLoad._load;
moduleWithLoad._load = function (request, parent, isMain) {
  if (request === "server-only") return {};
  return originalLoad.call(this, request, parent, isMain);
};

describe("verifyTurnstileToken", () => {
  const originalFetch = globalThis.fetch;
  const originalSecret = process.env.TURNSTILE_SECRET;
  const originalHostnames = process.env.TURNSTILE_HOSTNAMES;

  beforeEach(() => {
    process.env.TURNSTILE_SECRET = "test-secret";
    process.env.TURNSTILE_HOSTNAMES = "www.opopa-partners.com,localhost";
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    mock.restoreAll();
    if (originalSecret === undefined) delete process.env.TURNSTILE_SECRET;
    else process.env.TURNSTILE_SECRET = originalSecret;
    if (originalHostnames === undefined) delete process.env.TURNSTILE_HOSTNAMES;
    else process.env.TURNSTILE_HOSTNAMES = originalHostnames;
  });

  async function loadVerify() {
    const mod = await import("./turnstile");
    return mod.verifyTurnstileToken;
  }

  test("rejects missing or oversized tokens without calling siteverify", async () => {
    let called = 0;
    globalThis.fetch = (async () => {
      called += 1;
      return new Response("{}");
    }) as typeof fetch;

    const verify = await loadVerify();
    assert.equal(await verify({ token: "", action: "contact" }), false);
    assert.equal(await verify({ token: null, action: "contact" }), false);
    assert.equal(
      await verify({ token: "x".repeat(2049), action: "contact" }),
      false,
    );
    assert.equal(called, 0);
  });

  test("rejects when TURNSTILE_SECRET is unset", async () => {
    delete process.env.TURNSTILE_SECRET;
    const verify = await loadVerify();
    assert.equal(
      await verify({ token: "valid-looking-token", action: "contact" }),
      false,
    );
  });

  test("accepts a successful siteverify response for the expected action and host", async () => {
    globalThis.fetch = (async () =>
      Response.json({
        success: true,
        action: "contact",
        hostname: "www.opopa-partners.com",
      })) as typeof fetch;

    const verify = await loadVerify();
    assert.equal(
      await verify({
        token: "fresh-token",
        action: "contact",
        remoteip: "203.0.113.10",
      }),
      true,
    );
  });

  test("rejects wrong action, wrong hostname, or success:false", async () => {
    const verify = await loadVerify();

    globalThis.fetch = (async () =>
      Response.json({
        success: true,
        action: "expedition",
        hostname: "www.opopa-partners.com",
      })) as typeof fetch;
    assert.equal(
      await verify({ token: "token-a", action: "contact" }),
      false,
    );

    globalThis.fetch = (async () =>
      Response.json({
        success: true,
        action: "contact",
        hostname: "evil.example",
      })) as typeof fetch;
    assert.equal(
      await verify({ token: "token-b", action: "contact" }),
      false,
    );

    globalThis.fetch = (async () =>
      Response.json({
        success: false,
        "error-codes": ["timeout-or-duplicate"],
      })) as typeof fetch;
    assert.equal(
      await verify({ token: "token-c", action: "contact" }),
      false,
    );
  });

  test("fails closed when siteverify throws or returns non-2xx", async () => {
    const verify = await loadVerify();

    globalThis.fetch = (async () => {
      throw new Error("network");
    }) as typeof fetch;
    assert.equal(
      await verify({ token: "token-d", action: "contact" }),
      false,
    );

    globalThis.fetch = (async () =>
      new Response("nope", { status: 502 })) as typeof fetch;
    assert.equal(
      await verify({ token: "token-e", action: "contact" }),
      false,
    );
  });
});
