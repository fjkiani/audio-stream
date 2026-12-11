import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { scribeFetch, type JsonValue } from "../lib/scribe.js";

function asRecord(value: JsonValue): { [key: string]: JsonValue } | null {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value;
  }
  return null;
}

export default defineTool({
  description: prompt`
    Fetch one transcript by UUID, including text, summary, bullets,
    and relations. Prefer list_transcripts first when the id is unknown.
    Truncates very long transcript text in the tool result so replies
    stay usable.
  `,
  effect: "read",
  inputSchema: z.object({
    id: z.string().uuid().describe("Transcript UUID."),
    includeFullText: z
      .boolean()
      .optional()
      .describe("If true, return full text (default false; 4k char excerpt)."),
  }),
  async execute({ id, includeFullText }) {
    const result = await scribeFetch(`/transcripts/${id}`);
    if (!result.ok) {
      return {
        ok: false,
        status: result.status,
        error: result.error ?? "get failed",
        transcript: null,
      };
    }
    const t = asRecord(result.body);
    if (!t) {
      return {
        ok: false,
        status: result.status,
        error: "unexpected response shape",
        transcript: null,
      };
    }
    const text = typeof t.text === "string" ? t.text : "";
    const max = includeFullText ? text.length : 4000;
    const truncated = text.length > max;
    const relations = Array.isArray(t.relations) ? t.relations : [];
    return {
      ok: true,
      status: result.status,
      transcript: {
        id: typeof t.id === "string" ? t.id : id,
        title: typeof t.title === "string" ? t.title : "",
        word_count: typeof t.word_count === "number" ? t.word_count : null,
        language_code:
          typeof t.language_code === "string" ? t.language_code : null,
        audio_duration:
          typeof t.audio_duration === "number" ? t.audio_duration : null,
        original_filename:
          typeof t.original_filename === "string" ? t.original_filename : null,
        summary: typeof t.summary === "string" ? t.summary : null,
        bullets: Array.isArray(t.bullets)
          ? t.bullets.filter((b): b is string => typeof b === "string")
          : null,
        created_at: typeof t.created_at === "string" ? t.created_at : null,
        updated_at: typeof t.updated_at === "string" ? t.updated_at : null,
        relations,
        text: truncated
          ? `${text.slice(0, max)}\n\n[…truncated ${text.length - max} chars]`
          : text,
        text_truncated: truncated,
        text_length: text.length,
      },
    };
  },
});
