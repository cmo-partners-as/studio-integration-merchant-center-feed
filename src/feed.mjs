// Google Merchant Center product feed (RSS 2.0 with the g: namespace). No dependencies.
// Spec: https://support.google.com/merchants/answer/7052112

/** XML escaping. Product text often has & and quotes, and one raw & makes Google reject the whole feed. */
export const xe = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

const AVAILABILITY = new Set(['in_stock', 'out_of_stock', 'preorder', 'backorder']);

/**
 * @param {{store:object, items:object[]}} data
 * @returns {string} XML
 */
export function googleFeed(data) {
  const { store } = data;
  const price = (n) => `${Number(n).toFixed(2)} ${store.currency}`;

  const items = data.items.map((it) => {
    const availability = AVAILABILITY.has(it.availability) ? it.availability : 'out_of_stock';
    const fields = [
      ['g:id', it.id], // the same id goes into GA4 as item_id
      ['g:title', it.title],
      ['g:description', it.description],
      ['g:link', it.link],
      ['g:image_link', it.image_link],
      ...(it.additional_image_link || []).map((u) => ['g:additional_image_link', u]),
      ['g:availability', availability],
      ...(availability === 'preorder' && it.availability_date ? [['g:availability_date', it.availability_date]] : []),
      ['g:price', price(it.price)],
      ['g:brand', it.brand || store.brand],
      ['g:condition', 'new'],
      ['g:identifier_exists', 'no'], // no GTIN or MPN: say so, or the product can be disapproved
      ['g:google_product_category', it.google_product_category],
      ['g:product_type', it.product_type],
      ['g:color', it.color],
      ['g:material', it.material],
      ...(it.item_group_id ? [['g:item_group_id', it.item_group_id]] : []),
    ].filter(([, v]) => v !== undefined && v !== null && v !== '');

    const ship = store.shipping
      ? `<g:shipping><g:country>${xe(store.shipping.country)}</g:country><g:service>${xe(store.shipping.service)}</g:service><g:price>${price(store.shipping.price)}</g:price></g:shipping>`
      : '';
    return `<item>${fields.map(([k, v]) => `<${k}>${xe(v)}</${k}>`).join('')}${ship}</item>`;
  });

  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>` +
    `<title>${xe(store.name)}</title><link>${xe(store.link)}</link><description>${xe(store.description)}</description>\n` +
    `${items.join('\n')}\n</channel></rss>\n`
  );
}
