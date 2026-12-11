import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description: "Agent calls check_api_health when asked if Scribe is up.",
  async test(t) {
    await t.send("Is the Scribe API healthy right now?");
    t.succeeded();
    t.calledTool("check_api_health");
  },
});
