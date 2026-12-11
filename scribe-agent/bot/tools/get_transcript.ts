import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { api } from "../lib/scribe.js";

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
    try {
      const t = await api.get(id);
      const max = includeFullText ? t.text.length : 4000;
      const truncated = t.text.length > max;
      return {
        ok: true,
        transcript: {
          ...t,
          text: truncated
            ? `${t.text.slice(0, max)}\n\n[…truncated ${t.text.length - max} chars]`
            : t.text,
          text_truncated: truncated,
          text_length: t.text.length,
        },
      };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
        transcript: null,
      };
    }
  },
});
