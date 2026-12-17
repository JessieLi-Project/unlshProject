// POST /api/your-story: saves one "Your Story, Their Next Chapter" answer to Airtable. Logic and checks: api/_lib/story.js.
import { handle } from './_lib/story.js';

export default async function handler(req, res) {
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || (req.socket && req.socket.remoteAddress) || '';
  let body;
  try { body = req.body; } catch (e) { body = undefined; } // unreadable JSON: handle() answers 400
  const r = await handle({ method: req.method, headers: req.headers, body, ip, env: process.env });
  res.setHeader('Cache-Control', 'no-store');
  if (r.status === 405) res.setHeader('Allow', 'POST');
  res.status(r.status).json(r.json);
}
