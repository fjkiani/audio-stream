import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { scribeFetch } from "../lib/scribe.js";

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
    const result = await scribeFetch(`/transcripts/${id}/summarize`, {
      method: "POST",
      body: JSON.stringify({ mode, save: save ?? true }),
    });
    if (!result.ok) {
      return {
        ok: false,
        status: result.status,
        error: result.error ?? "summarize failed",
        id,
        mode,
        summary: null,
        bullets: null,
      };
    }
    const body = result.body;
    const record =
      typeof body === "object" && body !== null && !Array.isArray(body)
        ? body
        : null;
    const summary =
      record && typeof record.summary === "string" ? record.summary : null;
    const bullets =
      record && Array.isArray(record.bullets)
        ? record.bullets.filter((b): b is string => typeof b === "string")
        : null;
    return {
      ok: true,
      status: result.status,
      id,
      mode,
      summary,
      bullets,
    };
  },
});
