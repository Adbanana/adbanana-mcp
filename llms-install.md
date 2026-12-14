# Installing the AdBanana MCP server (for Cline and other agents)

AdBanana is a **remote** MCP server. Nothing needs to be cloned, built or run locally.

1. Ask the user for an AdBanana API key. They make one at https://adbanana.co/settings?tab=developers&ref=github.
   - Keys starting `ab_test_` never spend credits and are best for trying things out.
   - Keys starting `ab_live_` spend the workspace's credits.
2. Add this to the MCP settings file (`cline_mcp_settings.json`), with the key in place of `<KEY>`:

```json
{
  "mcpServers": {
    "adbanana": {
      "type": "streamableHttp",
      "url": "https://api.adbanana.co/v1/mcp",
      "headers": { "Authorization": "Bearer <KEY>" },
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

3. If the client supports OAuth for remote servers, leave out `headers`. The client then opens AdBanana's sign-in page, the user presses **Allow**, and no key is needed.
4. Check the connection by calling `get_account` (free). It returns the workspace name and plan.

**Rules for agents:**

- Before any tool that spends credits, call `estimate_cost`, tell the user the number, and pass it as `confirmed_credits` only after they agree.
- Always send an `idempotency_key`, and reuse it on retries.
- Pictures take minutes. Start the work, then check it with the matching `get_` tool every 30–60 seconds.
- Never leave `autoApprove` containing a tool that spends credits.
