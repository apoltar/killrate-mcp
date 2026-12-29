#!/usr/bin/env node
import * as readline from "node:readline";

const DEFAULT_API_URL = "https://api.killrate.wiki";
const ALLOWED_HOSTS = new Set(["api.killrate.wiki", "killrate.wiki", "www.killrate.wiki", "localhost", "127.0.0.1"]);

function resolveSafeApiUrl(): string {
  const raw = (process.env.KILLRATE_API_URL || DEFAULT_API_URL).trim().replace(/\/$/, "");
  const parsed = new URL(raw);
  const host = parsed.hostname.toLowerCase();
  const isLocal = host === "localhost" || host === "127.0.0.1";
  if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && isLocal)) {
    throw new Error(`Refusing insecure KILLRATE_API_URL protocol: ${parsed.protocol}`);
  }
  if (process.env.KILLRATE_ALLOW_CUSTOM_API_URL !== "1" && !ALLOWED_HOSTS.has(host)) {
    throw new Error(
      `Refusing untrusted KILLRATE_API_URL host '${host}'. Set KILLRATE_ALLOW_CUSTOM_API_URL=1 to override.`
    );
  }
  return raw;
}

const API_URL = resolveSafeApiUrl();
const API_KEY = (process.env.KILLRATE_API_KEY || "").trim();

async function forwardJsonRpc(message: Record<string, unknown>): Promise<Record<string, unknown> | null> {
  const method = String(message.method || "");
  const isNotification = message.id === undefined || message.id === null;
  if (method === "notifications/initialized") {
    return null;
  }

  if (!API_KEY) {
    if (isNotification) return null;
    return {
      jsonrpc: "2.0",
      id: message.id,
      error: {
        code: -32001,
        message: "KILLRATE_API_KEY is not set. Generate a Pro Radar key at https://killrate.wiki/mcp",
      },
    };
  }

  try {
    const res = await fetch(`${API_URL}/mcp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify(message),
      redirect: "error",
      signal: AbortSignal.timeout(30_000),
    });
    const text = await res.text();
    if (isNotification) return null;
    if (!res.ok) {
      return {
        jsonrpc: "2.0",
        id: message.id,
        error: {
          code: -32000 - res.status,
          message: `KillRate.wiki MCP HTTP ${res.status}: ${text.slice(0, 400)}`,
        },
      };
    }
    const parsed: unknown = JSON.parse(text);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return {
        jsonrpc: "2.0",
        id: message.id,
        error: {
          code: -32603,
          message: "Invalid JSON-RPC response envelope from upstream.",
        },
      };
    }
    return parsed as Record<string, unknown>;
  } catch (err) {
    if (isNotification) return null;
    return {
      jsonrpc: "2.0",
      id: message.id,
      error: {
        code: -32603,
        message: `Network error calling ${API_URL}/mcp: ${err instanceof Error ? err.message : String(err)}`,
      },
    };
  }
}

const MAX_LINE_BYTES = 4 * 1024 * 1024;
const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on("line", async (line) => {
  if (Buffer.byteLength(line, "utf8") > MAX_LINE_BYTES) {
    process.stdout.write(
      JSON.stringify({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32600, message: "Request exceeds 4 MB stdin line limit." },
      }) + "\n"
    );
    return;
  }
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const msg = JSON.parse(trimmed) as Record<string, unknown>;
    const reply = await forwardJsonRpc(msg);
    if (reply) {
      process.stdout.write(JSON.stringify(reply) + "\n");
    }
  } catch (err) {
    process.stdout.write(
      JSON.stringify({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: `Parse error: ${err instanceof Error ? err.message : String(err)}` },
      }) + "\n"
    );
  }
});
