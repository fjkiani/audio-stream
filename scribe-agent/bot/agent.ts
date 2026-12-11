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
    // Scribe API host from render.yaml (override via SCRIBE_API_BASE).
    egressDomains: ["audio-stream-r4e6.onrender.com"],
    secretNames: ["SCRIBE_API_BASE"],
  },
});
