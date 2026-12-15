# AI Fashion Photoshoot & Virtual Try-On API (AdBanana)

**AI photoshoots for fashion and e-commerce brands.** Turn product photos, flat lays, ghost-mannequin shots and store links into on-model catalogue pictures, AI product photography and ad creatives, without a studio shoot. Every finished picture lands in this run's dataset with its download link.

Use it for: AI fashion model photoshoots · virtual try-on (clothes on a model) · flat lay to model · mannequin to model · AI product photos for Shopify, WooCommerce, Amazon, Flipkart, Myntra, Ajio and Meesho · AI catalogue and lookbook shoots · AI ad creatives and marketing images · product pictures from a text prompt · bulk product photos for a whole catalogue.

Works for kurtas, sarees, lehengas and ethnic wear, dresses, tops, shirts, menswear, womenswear, kidswear, jewellery and footwear.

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

## FAQ

**Is this a virtual try-on?** Yes. You give the garment photo (flat lay, mannequin or packshot) and AdBanana dresses a model in it, front, back, side and detail shots, keeping the print, embroidery and logo.

**Can I use my own model face?** Yes. Pick a model from your AdBanana workspace or keep one face across a whole catalogue.

**Which marketplaces are supported?** Pictures come in any frame (4:5, 3:4, 1:1, 9:16 and more) and 1K to 4K. In the AdBanana app you can also resize for free to the exact sizes Amazon, Flipkart, Myntra and Ajio ask for.

**Can it make ads and creatives?** This Actor makes photoshoots and pictures from words. AI ads, banners, product films and model changes are in the AdBanana app, its API and its MCP server for AI assistants: https://adbanana.co/developers?ref=apify

**What does it cost?** Your AdBanana credits (2K picture = 2 credits, 4K = 4), plus a small Apify fee per delivered picture. Failed pictures are never charged. Run without a key to see the setup steps for free.

