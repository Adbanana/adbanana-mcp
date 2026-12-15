<img src="logo.png" alt="AdBanana" width="96" />

# AdBanana MCP server

[![AdBanana MCP connector](https://glama.ai/mcp/connectors/co.adbanana/adbanana/badges/score.svg)](https://glama.ai/mcp/connectors/co.adbanana/adbanana)

[AdBanana](https://adbanana.co/?ref=github) makes on-model fashion photoshoots, marketing pictures, banners, ads, marketplace-ready sizes for Myntra, Ajio, Amazon and Flipkart, and short product films from your product photos. This MCP server lets any AI assistant do all of that in your AdBanana workspace.

- **Server URL:** `https://api.adbanana.co/v1/mcp` (Streamable HTTP, remote; nothing to install)
- **Sign in:** OAuth. The assistant opens AdBanana, you sign in and press **Allow**, and there is no key to copy. Clients that only take a header can send `Authorization: Bearer <AdBanana API key>` instead. Keys are under [Settings → Developers](https://adbanana.co/settings?tab=developers&ref=github).
- **Official MCP Registry:** `co.adbanana/adbanana`
- **Docs:** https://adbanana.co/developers?ref=github · Guide for agents: https://adbanana.co/llms.txt · Terms: https://adbanana.co/api-terms

## Connect

| Client | How |
|---|---|
| Claude (claude.ai, Desktop) | Settings → Connectors → Add custom connector → `https://api.adbanana.co/v1/mcp` |
| Claude Code | `claude mcp add --transport http adbanana https://api.adbanana.co/v1/mcp`, then `/mcp` to sign in |
| Cursor | `~/.cursor/mcp.json`: `{"mcpServers": {"adbanana": {"url": "https://api.adbanana.co/v1/mcp"}}}`, or [one-click install](cursor://anysphere.cursor-deeplink/mcp/install?name=AdBanana&config=eyJ1cmwiOiJodHRwczovL2FwaS5hZGJhbmFuYS5jby92MS9tY3AifQ%3D%3D) |
| ChatGPT | Settings → Apps / Plugins → add a custom MCP server → `https://api.adbanana.co/v1/mcp`, OAuth |
| VS Code | `.vscode/mcp.json`: `{"servers": {"adbanana": {"type": "http", "url": "https://api.adbanana.co/v1/mcp"}}}` |
| Gemini CLI | `gemini extensions install https://github.com/Adbanana/adbanana-mcp` |
| Cline | See [llms-install.md](llms-install.md) |
| Kiro | [![Add to Kiro](https://kiro.dev/images/add-to-kiro.svg)](https://kiro.dev/launch/mcp/add?name=adbanana&config=%7B%22url%22%3A%22https%3A%2F%2Fapi.adbanana.co%2Fv1%2Fmcp%22%2C%22disabled%22%3Afalse%2C%22autoApprove%22%3A%5B%5D%7D) or `~/.kiro/settings/mcp.json`: `{"mcpServers": {"adbanana": {"url": "https://api.adbanana.co/v1/mcp"}}}` |

## Try it on Glama

AdBanana is listed on [Glama](https://glama.ai/mcp/connectors/co.adbanana/adbanana). There you can:

- browse all the tools and see the server's quality score and health;
- try the server online in the [MCP Inspector](https://glama.ai/mcp/inspector) before connecting it to your assistant.

## Short tool list

Clients that cap how many tools they load (Cursor, for example) can connect to `https://api.adbanana.co/v1/mcp?tools=core` instead. It lists 23 core tools (photoshoots, pictures, ads, films, resizes, credits), and every other tool can still be called by name.

Server card (SEP-2127): https://api.adbanana.co/v1/mcp/server-card · Every tool with its inputs: https://adbanana.co/llms-full.txt

## Tools (53)

- **Before spending:** `get_account`, `get_prices`, `get_capabilities`, `get_balance`, `estimate_cost`
- **Catalogue and photos:** `list_products`, `import_product_from_link`, `upload_photo`, `get_upload_link` (a link a person drops photos into), `get_uploaded_photos`, `list_pose_kits`, `list_model_faces`, `list_accessories`, `list_lighting_presets`
- **Photoshoots:** `create_photoshoot` (free draft), `start_photoshoot`, `continue_photoshoot`, `get_photoshoot`, `get_photoshoot_pictures`, `list_photoshoots`, `remake_picture`, `edit_picture`, `enlarge_picture`, `start_catalogue_shoot`, `change_model`
- **Pictures from words:** `generate_picture`, `get_generated_pictures`, `cancel_picture`
- **Studio jobs** (banners, ads in every size, packshots, listing sets, recolour, background, model face, restyle and more): `run_studio_job`, `get_studio_run`
- **Marketplace sizes (free):** `resize_for_platforms`
- **Films:** `create_film`, `get_film`, `list_films`, `list_film_templates`
- **Ads:** `make_ads`, `make_ads_from_recipe`, `list_ad_recipes`, `list_ad_runs`, `get_ad_run`
- **Brand and publishing:** `get_brand`, `update_brand`, `get_stats`, `get_publishing_status`, `push_picture_to_shopify`, `sync_meta_catalog`, `send_ads_to_meta`
- **Marketing agent:** `marketing_agent_chat`, `get_marketing_agent`, `approve_marketing_brief`, `run_marketing_agent_step`
- **Billing:** `top_up_link`, `list_invoices`

**Spending is always confirmed.** Every tool that spends credits needs `confirmed_credits`: the number from `estimate_cost` that you agreed to. It is also a hard cap, and work that would cost more is refused before it starts. Every such tool also needs an `idempotency_key`, so a retry never charges twice.

## Prices

A picture costs its size in credits: 1K is 1, 2K is 2, 4K is 4 and 8K is 8. Ultra photoshoot pictures are 6. Films are 30 credits for 15 seconds. Resizing and estimates are free, and failed pictures are never charged.

## Plugins in this repository

**Claude Code plugin** (adds the server plus a skill that prices work first, asks, then spends):

```
/plugin marketplace add Adbanana/adbanana-mcp
/plugin install adbanana@adbanana
```

Then run `/mcp` and sign in to AdBanana.

**Gemini CLI extension:**

```
gemini extensions install https://github.com/Adbanana/adbanana-mcp
```

Gemini CLI opens AdBanana's sign-in on first use; `/mcp auth adbanana` signs in again.

## Support

Support: abhishek@adbanana.co or [GitHub issues](https://github.com/Adbanana/adbanana-mcp/issues) · [Privacy policy](https://adbanana.co/privacy) · [API terms](https://adbanana.co/api-terms)

This repository holds documentation and client configuration only. The server itself is hosted by AdBanana.
