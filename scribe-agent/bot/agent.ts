import { defineAgent } from "@grok/agent-sdk";

export default defineAgent({
  model: {
    id: "grok-4.7",
    params: [
      { id: "reasoning_effort", value: "high" },
      { id: "fast", value: "true" },
    ],
  },
  hosting: {
    // Render hosts the Scribe API (see repo render.yaml). SCRIBE_API_BASE
    // must point at a host under this allowlist.
    egressDomains: ["*.onrender.com"],
    secretNames: ["SCRIBE_API_BASE"],
  },
});
