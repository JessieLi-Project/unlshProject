import { content } from './_lib/content.js';

// GET /api/content: the role models and webinars ticked "Show on website". Cached at Vercel's edge for 5 minutes, then
// served stale for at most 1 more while it refreshes: a mentor unticked in Airtable leaves the site within about 6 minutes.
export default async function handler(req, res) {
  const q = String(req.url || '').indexOf('?');
  const r = await content({ method: req.method, query: q < 0 ? '' : String(req.url).slice(q + 1), env: process.env });
  if (r.status === 405) res.setHeader('Allow', 'GET');
  res.setHeader('Cache-Control', r.cache ? 'public, s-maxage=300, stale-while-revalidate=60' : 'no-store');
  res.status(r.status).json(r.json);
}
