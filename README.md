# Google Merchant Center product feed

A valid product feed for Google Merchant Center: RSS 2.0 with `g:` fields, built from one JSON file and served at `/feed/google.xml`. No dependencies. Node 22 or newer.

## When to use it

- You run a web shop and want your products in Google Shopping and free product listings.
- Your shop has no feed export of its own, or you want full control over the fields.

## Setup

1. Edit `data/products.json`. The two sample products show an in-stock item and a preorder item. Replace them with yours.
2. Optional: copy `.env.example` to `.env` to override store name, address and currency.
3. Deploy (below) or run locally.
4. In Merchant Center open **Products > Feeds > Add feed**, choose **Scheduled fetch** and paste `https://<your-address>/feed/google.xml`.

## Run locally

```bash
npm run dev
curl http://localhost:8000/feed/google.xml
```

## Fields

Per product: `id`, `title`, `description`, `link`, `image_link`, `price`, `availability` (`in_stock`, `out_of_stock`, `preorder`, `backorder`), `google_product_category`, `product_type`, `color`, `material`. Optional: `additional_image_link`, `availability_date` (needed for preorder), `item_group_id`, `brand`.

Store level (`store` block): name, link, description, currency, brand, and one shipping rule.

- `g:identifier_exists` is `no` because the samples have no GTIN or MPN. If your products have GTINs, add `g:gtin` and remove that line.
- Price is written as `29.00 USD`: number with two decimals, a space, the currency.
- Every `&` in text is escaped (`xe()`). One raw `&` and Google rejects the file.

## Same id as GA4

`g:id` is the product id. Use the same value as `item_id` in GA4 events (see the ga4-ecommerce example). Then Merchant Center, Google Ads and Analytics describe the same product.

## Deploy on CMO Studio

Templates and the Deploy button: https://studio.cmopartners.co/templates/

Deploy as a Node project. The feed address is `https://<slug>.madebycmo.com/feed/google.xml`, or your own domain.

## For AI agents

- Files to adapt: `data/products.json` (the catalogue), `src/feed.mjs` (fields), `server.mjs` (where products come from: replace the file read with your database or shop API).
- Env vars (all optional): `STORE_NAME`, `SITE_URL`, `CURRENCY`. None is secret.
- Pitfalls:
  - Product links and images must be on the domain verified in Merchant Center, and publicly reachable.
  - Currency must match the shop's real checkout currency, or Merchant Center flags a price mismatch.
  - A preorder needs `availability_date`.
  - Availability should reflect real stock. Compute it on each request if stock changes often.
  - Keep ids stable. Changing an id makes it a new product and loses its history.

## License

MIT, CMO Partners AS.

## Credit

Built by CMO Partners. **Used in:** [Badstueshop](https://badstueshop.no/).
