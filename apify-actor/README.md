# AdBanana Fashion Photoshoot

Turn product photos and store links into on-model catalogue pictures, or make product pictures from a description. Every finished picture lands in this run's dataset with its download link.

## What it does

- **Photoshoot:** give product page links (Shopify, WooCommerce, Myntra, Amazon and most stores) or AdBanana product IDs. The Actor imports the products, puts them on a model in a pose kit of catalogue shots (front, back, side, detail) and saves every picture.
- **Generate:** describe the picture you want, add reference photos if you like, and choose the frame, size and number of pictures.

## What you need

An AdBanana account and an API key from [Settings → Developers](https://adbanana.co/settings?tab=developers&ref=apify). Pictures use the credits on your AdBanana account: a 2K picture is 2 credits, 4K is 4 (pictures from words can also be 1K for 1 credit). Failed pictures are never charged. A free `ab_test_` key lets you try the Actor without making or spending anything.

Your key is stored encrypted by Apify and is never logged.

## Input

| Field | What it is |
|---|---|
| AdBanana API key | `ab_live_…` to make pictures, `ab_test_…` to try it for free |
| What to make | `photoshoot` or `generate` |
| Product page links / AdBanana product IDs | The products to shoot |
| Pose kit ID, Background, Note | Optional photoshoot settings |
| Preview only | Make one picture per product first |
| What to make (prompt), Reference photo links, Frame, Number of pictures, Size | Generate settings |
| Max AdBanana credits | The run refuses work that would cost more |
| Wait for pictures | How long the run waits before it stops (pictures keep being made in AdBanana) |

## Output

One dataset item per picture: product, shot, size and the picture's download link. A re-run of the same run never pays twice.

## More

- Full API and MCP server for AI assistants: [adbanana.co/developers](https://adbanana.co/developers?ref=apify)
- Help: abhishek@adbanana.co
