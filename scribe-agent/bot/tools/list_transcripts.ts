import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { scribeFetch, type JsonValue } from "../lib/scribe.js";

export default defineTool({
  description: prompt`
    List transcripts in the Scribe library (newest first).
    Returns id, title, word count, summary excerpt, and created_at.
    Use before get_transcript or summarize_transcript when the user
    has not given a transcript id.
  `,
  effect: "read",
  inputSchema: z.object({
    limit: z
      .number()
      .int()
      .min(1)
      .max(50)
      .optional()
      .describe("Max transcripts to return (default 20)."),
  }),
  async execute({ limit }) {
    const result = await scribeFetch("/transcripts");
    if (!result.ok) {
      return {
        ok: false,
        status: result.status,
        error: result.error ?? "list failed",
        transcripts: [] as JsonValue[],
      };
    }
    const body = result.body;
    const rows: JsonValue[] =
      typeof body === "object" &&
      body !== null &&
      !Array.isArray(body) &&
      Array.isArray(body.transcripts)
        ? body.transcripts
        : [];
    const capped = rows.slice(0, limit ?? 20);
    return {
      ok: true,
      status: result.status,
      count: capped.length,
      total: rows.length,
      transcripts: capped,
    };
  },
});
