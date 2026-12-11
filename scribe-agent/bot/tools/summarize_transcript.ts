import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { api } from "../lib/scribe.js";

export default defineTool({
  description: prompt`
    Ask the Scribe API to summarize a transcript or extract bullet points.
    mode=summary returns prose; mode=bullets returns a string array.
    Saves the result on the transcript by default (save=true).
  `,
  effect: "write",
  inputSchema: z.object({
    id: z.string().uuid().describe("Transcript UUID."),
    mode: z
      .enum(["summary", "bullets"])
      .describe("summary = prose; bullets = key points array."),
    save: z
      .boolean()
      .optional()
      .describe("Persist onto the transcript (default true)."),
  }),
  dryRunResult: ({ id, mode, save }) => ({
    ok: true,
    dryRun: true,
    id,
    mode,
    save: save ?? true,
    summary: null,
    bullets: null,
  }),
  async execute({ id, mode, save }) {
    try {
      const body = await api.summarize(id, mode, save ?? true);
      return {
        ok: true,
        id,
        mode,
        summary: body.summary ?? null,
        bullets: body.bullets ?? null,
      };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
        id,
        mode,
        summary: null,
        bullets: null,
      };
    }
  },
});
