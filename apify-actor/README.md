# AdBanana Fashion Photoshoot: Apify Actor

This Actor makes on-model fashion photoshoots, or pictures from words, with the user's own AdBanana account. It saves one dataset item per finished picture, with its download link.

**Layout** (Apify's current format, checked against apify/actor-templates on 2026-12-14):

```
.actor/actor.json          actorSpecification 1, inputSchema, dataset schema, Dockerfile
.actor/input_schema.json   apiKey is "isSecret": true (Apify encrypts it); photoshoot and generate sections
.actor/dataset_schema.json a "Pictures" table view with image previews
.actor/pay_per_event.json  reference copy of the suggested events (Apify does not read it; set them in Console)
Dockerfile                 apify/actor-node:24
package.json               "apify": "^4.0.0", no other dependencies (built-in fetch)
src/main.js
```

## What a run does

1. **Photoshoot mode:**
   1. Each product page link goes through `POST /products/import-url`. A 409 "already in the catalogue" is fine.
   2. `POST /photoshoots` creates the shoot.
   3. `POST /photoshoots/{id}/generate` starts it.
   4. The Actor polls `GET /photoshoots/{id}` every 45 s.
   5. It reads `GET /photoshoots/{id}/images` and pushes each picture to the dataset.
2. **Generate mode:** `POST /generate`, then poll each picture with `GET /generate/assets/{id}`.
3. **Idempotency:** each spending call sends `Idempotency-Key: apify-<Apify run ID>-<step>`. A restarted or migrated run therefore never pays twice. `AdBanana-Max-Credits` is set from the input.
4. **Test keys:** an `ab_test_` key makes nothing and charges nothing, on either side. The run saves the test answer.
5. **The key:** never logged or stored. It lives only in the encrypted input.

## Pricing (owner decision)

The user pays AdBanana credits on their own AdBanana account, so the Apify fee should be small. It pays for convenience; it is not the picture price.

| Event | Suggested price | Why |
|---|---|---|
| `apify-actor-start` | Apify default ($0.00005) | Charged automatically by Apify |
| `picture-delivered` | **$0.01** a finished picture | Small next to the credit price; still earns from heavy use |
| `apify-default-dataset-item` | **Remove it** in Console | Otherwise every picture is charged twice |

Apify keeps 20%: creator profit is 0.8 × revenue − platform costs. Platform costs here are tiny, because the Actor only waits on the network. Payout to an Indian company is by Apify's supported methods; I did not confirm that India is among them.

**Alternative, if the owner wants Apify to bill the whole picture.** Run the Actor on an AdBanana-owned key, with no user key, and charge `picture-delivered` at the full price (for example 2K at $0.30). That needs:

- an AdBanana workspace funded for Apify use;
- a per-run cap;
- abuse limits.

Do not ship it without them.

## How to publish

**Accounts:** an Apify account for the company (free to create). To get paid, set up payout details in Console → Settings → Payouts. There is no listing fee; Apify takes 20% of pay-per-event revenue.

1. Push the code. Either:
   - on a machine with space, `npm i -g apify-cli`, `apify login`, then `apify push` in this folder; or
   - in Console (https://console.apify.com/actors) → **Create new** → **Link Git repository**, pointing at a repo holding this folder; or
   - upload the folder as a zip ("Source files").
2. Console → the Actor → **Publication**:
   - **Title:** AdBanana Fashion Photoshoot
   - **Categories:** AI, E-commerce
   - **Icon:** `../assets/adbanana-logo-512.png`
   - **Description:** the medium description in `../LISTINGS.md`
   - **README:** below this line, or the long description
   - **SEO title:** "Fashion photoshoot API: on-model pictures from product photos"
3. **Monetization:** pricing model "Pay per event". Add `picture-delivered` at $0.01 and remove the default dataset-item event.
   - Apify asks for a short notice before a price can rise later.
   - Monetization settings may need Apify to confirm identity and payout details first.
4. Run it once with an `ab_test_` key, then once with a live key at 1K and **Preview only** (1 credit). Check the dataset view.
5. Make it **Public**. Store listing is automatic, with no manual review; Apify may run quality checks later.

**Docs:**
- https://docs.apify.com/platform/actors/publishing
- https://docs.apify.com/platform/actors/publishing/monetize

## Checked here, and not checked

- **Checked:** all JSON files parse, and `src/main.js` passes `node --check`.
- **Not checked:** the Actor has not been run. Apify CLI and the `apify` package were not installed, to save disk space. Run `apify run` locally with an `ab_test_` key in `storage/key_value_stores/default/INPUT.json` before pushing, and do not commit that file.
