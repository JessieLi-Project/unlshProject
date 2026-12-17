import { enquiry } from './_lib/enquiry.js';

// POST /api/enquiry: "Talk to us" (schools) and "Apply to be a mentor", saved to Airtable "Enquiries".
export default async function handler(req, res) {
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || (req.socket && req.socket.remoteAddress) || '';
  let body;
  try { body = req.body; } catch (e) { body = undefined; }
  const r = await enquiry({ method: req.method, headers: req.headers, body, ip, env: process.env });
  res.setHeader('Cache-Control', 'no-store');
  if (r.status === 405) res.setHeader('Allow', 'POST');
  res.status(r.status).json(r.json);
}
