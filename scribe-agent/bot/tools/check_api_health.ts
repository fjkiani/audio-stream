import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import { api, scribeApiBase } from "../lib/scribe.js";

export default defineTool({
  description: prompt`
    Check whether the Scribe (audio-stream) API is reachable.
    Call this first when the user asks if the service is up, or after
    another tool fails with a network or HTTP error.
  `,
  effect: "read",
  async execute() {
    try {
      const base = scribeApiBase();
      const body = await api.health();
      return { ok: true, base, body };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  },
});
