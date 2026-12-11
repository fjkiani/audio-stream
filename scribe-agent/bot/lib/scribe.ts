/** Shared Scribe (audio-stream) HTTP helpers. Read env inside callers. */

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export type ScribeHttpResult = {
  ok: boolean;
  status: number;
  url: string;
  body: JsonValue;
  error?: string;
};

function asJsonValue(value: unknown): JsonValue {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(asJsonValue);
  }
  if (typeof value === "object") {
    const out: { [key: string]: JsonValue } = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = asJsonValue(v);
    }
    return out;
  }
  return String(value);
}

export function scribeApiBase(): string {
  const raw = process.env.SCRIBE_API_BASE?.trim();
  const base = (raw && raw.length > 0
    ? raw
    : "https://audio-stream-r4e6.onrender.com/api"
  ).replace(/\/+$/, "");
  return base;
}

export async function scribeFetch(
  path: string,
  init?: RequestInit,
): Promise<ScribeHttpResult> {
  const base = scribeApiBase();
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;
  try {
    const res = await fetch(url, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...(init?.headers ?? {}),
      },
    });
    const text = await res.text();
    let body: JsonValue = null;
    if (text.length > 0) {
      try {
        body = asJsonValue(JSON.parse(text));
      } catch {
        body = text.slice(0, 2000);
      }
    }
    const errorFromBody =
      typeof body === "object" &&
      body !== null &&
      !Array.isArray(body) &&
      typeof body.error === "string"
        ? body.error
        : undefined;
    return {
      ok: res.ok,
      status: res.status,
      url,
      body,
      error: res.ok ? undefined : errorFromBody ?? `HTTP ${res.status}`,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      status: 0,
      url,
      body: null,
      error: message,
    };
  }
}
