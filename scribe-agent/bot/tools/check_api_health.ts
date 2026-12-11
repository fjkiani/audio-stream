import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import { scribeApiBase, scribeFetch } from "../lib/scribe.js";

export default defineTool({
  description: prompt`
    Check whether the Scribe (audio-stream) API is reachable.
    Call this first when the user asks if the service is up, or after
    another tool fails with a network or HTTP error.
  `,
  effect: "read",
  async execute() {
    const base = scribeApiBase();
    const result = await scribeFetch("/healthz");
    return {
      base,
      healthy: result.ok,
      status: result.status,
      body: result.body,
      error: result.error ?? null,
    };
  },
});
