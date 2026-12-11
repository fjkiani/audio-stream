import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { api } from "../lib/scribe.js";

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
    try {
      const { transcripts } = await api.list();
      const capped = transcripts.slice(0, limit ?? 20);
      return {
        ok: true,
        count: capped.length,
        total: transcripts.length,
        transcripts: capped,
      };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
        transcripts: [],
      };
    }
  },
});
