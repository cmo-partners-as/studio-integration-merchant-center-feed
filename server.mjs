// Serves the feed at /feed/google.xml. Merchant Center fetches it on a schedule.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { googleFeed } from './src/feed.mjs';

const PORT = Number(process.env.PORT || 8000);
const DATA = fileURLToPath(new URL('./data/products.json', import.meta.url));

createServer(async (req, res) => {
  const path = (req.url || '/').split('?')[0];
  if (path === '/feed/google.xml') {
    try {
      const data = JSON.parse(await readFile(DATA, 'utf8'));
      // Environment variables override the file, so the same code serves any shop.
      if (process.env.STORE_NAME) data.store.name = process.env.STORE_NAME;
      if (process.env.SITE_URL) data.store.link = process.env.SITE_URL;
      if (process.env.CURRENCY) data.store.currency = process.env.CURRENCY;
      res.writeHead(200, { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=300' });
      res.end(googleFeed(data));
    } catch (e) {
      console.error('feed failed:', e.message);
      res.writeHead(500).end('feed error');
    }
    return;
  }
  if (path === '/' || path === '/health') { res.writeHead(200, { 'content-type': 'text/plain' }).end('Feed is at /feed/google.xml'); return; }
  res.writeHead(404).end();
}).listen(PORT, () => console.log(`Feed on :${PORT}/feed/google.xml`));
