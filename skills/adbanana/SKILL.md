---
name: adbanana
description: Make on-model fashion photoshoots, product pictures, banners and ads, marketplace sizes (Myntra, Ajio, Amazon, Flipkart) or short product films with AdBanana. Use when the user asks for catalogue or model photos of their products, product pictures from a description, resized marketplace images, or a product film, and the AdBanana MCP tools are available.
---

# Working with AdBanana

The AdBanana MCP server (`mcp__plugin_adbanana_adbanana__*` tools) works in the user's own AdBanana workspace and spends its credits. The first call opens AdBanana's sign-in. If tools fail with an authorization error, ask the user to run `/mcp` and sign in.

## Always price first

1. Call `estimate_cost` and tell the user the number of credits.
2. Start the work only after they agree. Pass that number as `confirmed_credits`; it is also a hard cap.
3. Every spending tool needs an `idempotency_key`. Make one, such as `shoot-<product>-<date>`, and reuse it if you retry. A retry with the same key is never charged twice.

Prices: a picture costs its size in credits (1K is 1, 2K is 2, 4K is 4, 8K is 8). Ultra photoshoot pictures are 6. Films are 30 credits per 15 s. Resizing is free, and failed pictures are not charged.

## Usual flows

- **Photoshoot:**
  1. `list_products` (or `import_product_from_link` with a store page)
  2. optionally `list_pose_kits`
  3. `create_photoshoot` with `preview_only: true` and size `1K` (free)
  4. `estimate_cost`, ask, then `start_photoshoot`
  5. `get_photoshoot` until done, then `get_photoshoot_pictures`
  6. if the user likes the preview, `continue_photoshoot`
- **Pictures from words:** `generate_picture` (prompt plus optional `reference_image_urls`), then `get_generated_pictures`.
- **Banners, ads, packshots, recolour and other ready-made jobs:**
  1. `get_capabilities` lists the jobs and their exact fields.
  2. `run_studio_job` with `job_id` and `values`.
  3. `get_studio_run` to collect the files.
- **Marketplace sizes (free):** `resize_for_platforms` with the formats values (sources, platforms, fit, naming), then `get_studio_run`.
- **Film:** `create_film` with 1–7 picture links (30 credits per 15 s, paid plans only), then `get_film`.
- **Local photos:** `upload_photo` first, then use the returned link.

## Waiting

Pictures take minutes. Do not poll faster than every 30–60 seconds. Tell the user the work has started and check back.
