/**
 * Scribe HTTP client for the agent.
 * Mirrors artifacts/interview-copilot/src/lib/api.ts — same shapes and
 * endpoints — with an absolute base from SCRIBE_API_BASE (required).
 */

export type TranscriptListItem = {
  id: string;
  title: string;
  original_filename: string;
  audio_duration: number | null;
  language_code: string | null;
  word_count: number;
  summary_excerpt: string | null;
  text_excerpt: string;
  created_at: string;
};

export type TranscriptRelation = {
  id: string;
  direction: "outgoing" | "incoming";
  kind: string;
  note: string | null;
  other_id: string;
  other_title: string;
  created_at: string;
};

export type TranscriptDetail = {
  id: string;
  title: string;
  text: string;
  original_filename: string;
  audio_duration: number | null;
  language_code: string | null;
  word_count: number;
  summary: string | null;
  bullets: string[] | null;
  created_at: string;
  updated_at: string;
  relations: TranscriptRelation[];
};

export function scribeApiBase(): string {
  const raw = process.env.SCRIBE_API_BASE?.trim();
  if (!raw) {
    throw new Error(
      "SCRIBE_API_BASE is not set. Set the deployment secret to the Scribe API base (…/api).",
    );
  }
  return raw.replace(/\/+$/, "");
}

async function jsonOrThrow<T>(p: Promise<Response>): Promise<T> {
  const res = await p;
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(text || `HTTP ${res.status}`);
  }
  if (!res.ok) {
    const errMsg =
      typeof data === "object" && data && "error" in data
        ? String((data as { error: unknown }).error)
        : `HTTP ${res.status}`;
    throw new Error(errMsg);
  }
  return data as T;
}

function url(path: string): string {
  const base = scribeApiBase();
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export const api = {
  health: () => jsonOrThrow<{ status: string }>(fetch(url("/healthz"))),

  list: () =>
    jsonOrThrow<{ transcripts: TranscriptListItem[] }>(
      fetch(url("/transcripts")),
    ),

  get: (id: string) =>
    jsonOrThrow<TranscriptDetail>(fetch(url(`/transcripts/${id}`))),

  summarize: (
    id: string,
    mode: "summary" | "bullets",
    save = true,
  ) =>
    jsonOrThrow<{ summary?: string; bullets?: string[] }>(
      fetch(url(`/transcripts/${id}/summarize`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, save }),
      }),
    ),
};
