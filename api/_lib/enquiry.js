// "Talk to us" (schools) and "Apply to be a mentor": both save a row to the Airtable table "Enquiries", which emails
// Jessie (user, 17 Dec 2026: one inbox). Same safeguards as the questionnaire (api/_lib/story.js).

// Previews only from Jessie's own Vercel team: anyone can create a project called unlsh-project-something.
const ORIGINS = [/^https:\/\/(www\.)?un-lsh\.com$/, /^https:\/\/unlsh-project(-[a-z0-9-]+)?-hello-57073076s-projects\.vercel\.app$/, /^https:\/\/unlsh-project\.vercel\.app$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_BODY = 20000;
const MIN_MS = 1500; // bots send at once; with browser autofill a real person can send in about 2 seconds
const LIMIT = 5; const HOUR = 3600000;
const ALL_LIMIT = 30; // saves per hour per server, from everyone: each save emails Jessie

// The fields of each form: [max length, required]. Names are the Airtable field names exactly.
const FORMS = {
  School: { Name: [100, true], 'School or university': [150, true], Email: [200, true], Message: [2000, false] },
  Mentor: { Name: [100, true], Email: [200, true], Job: [100, true], 'Route in one line': [200, true] },
};

// Control characters out (new lines kept in Message); text kept as typed otherwise. Invisible-only text counts as empty.
// U+0085, U+2028 and U+2029 are line breaks too: out, so nothing typed can split the email subject Airtable sends.
const clean = (v, long) => String(v).replace(long ? /[\u0000-\u0009\u000b-\u001f\u007f\u0085\u2028\u2029]/g : /[\u0000-\u001f\u007f\u0085\u2028\u2029]/g, '').trim();
const blank = (s) => !s.replace(/[\s\u200b-\u200d\u2060\ufeff]/g, '');

export function validateEnquiry(type, input) {
  const form = FORMS[type];
  if (!form || !input || typeof input !== 'object' || Array.isArray(input)) return { ok: false, errors: { type: 'invalid' } };
  const errors = {}; const fields = {};
  for (const k of Object.keys(input)) if (!(k in form)) errors[k] = 'unknown';
  for (const [k, [max, req]] of Object.entries(form)) {
    const raw = input[k];
    if (raw !== undefined && raw !== null && typeof raw !== 'string') { errors[k] = 'invalid'; continue; }
    const v = clean(raw || '', k === 'Message');
    if (blank(v)) { if (req) errors[k] = 'required'; continue; }
    if (v.length > max) { errors[k] = 'too_long'; continue; }
    if (k === 'Email' && !EMAIL.test(v)) { errors[k] = 'email'; continue; }
    fields[k] = v;
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, fields };
}

const done = new Map(); // send id -> time saved
const recent = new Map(); // ip -> times of saves in the last hour
const everyone = []; // times of all saves in the last hour
const prune = (now) => {
  for (const [k, t] of done) if (now - t > HOUR) done.delete(k);
  while (everyone.length && now - everyone[0] >= HOUR) everyone.shift();
  for (const [ip, ts] of recent) { const keep = ts.filter((t) => now - t < HOUR); if (keep.length) recent.set(ip, keep); else recent.delete(ip); }
};
const unCount = (ip, t) => { const ts = recent.get(ip) || []; const k = ts.lastIndexOf(t); if (k >= 0) ts.splice(k, 1); const j = everyone.lastIndexOf(t); if (j >= 0) everyone.splice(j, 1); };
const out = (status, json) => ({ status, json });

export async function enquiry({ method, headers = {}, body, ip = '', env = {}, fetchImpl = fetch, now = Date.now(), timeoutMs = 8000, log = console.error }) {
  if (method !== 'POST') return out(405, { error: 'method' });
  if (!ORIGINS.some((re) => re.test(headers.origin || ''))) return out(403, { error: 'origin' });
  if (!String(headers['content-type'] || '').toLowerCase().startsWith('application/json')) return out(415, { error: 'json_only' });
  let b = body;
  if (typeof b === 'string') {
    if (b.length > MAX_BODY) return out(413, { error: 'too_large' });
    try { b = JSON.parse(b); } catch (e) { return out(400, { error: 'bad_json' }); }
  }
  if (!b || typeof b !== 'object') return out(400, { error: 'bad_json' });
  if (JSON.stringify(b).length > MAX_BODY) return out(413, { error: 'too_large' });

  // Spam trap and a too-fast send: answer as if saved, so a bot learns nothing.
  if (b.hp || typeof b.t !== 'number' || b.t < MIN_MS) return out(200, { ok: true });
  if (typeof b.id !== 'string' || !ID.test(b.id)) return out(400, { error: 'bad_id' });

  prune(now);
  if (done.has(b.id)) return out(200, { ok: true }); // the same send again: already saved
  const mine = recent.get(ip) || [];
  if (mine.length >= LIMIT) return out(429, { error: 'too_many' });
  if (everyone.length >= ALL_LIMIT) { log('enquiry: hourly cap reached'); return out(429, { error: 'busy' }); }

  const v = validateEnquiry(b.type, b.fields);
  if (!v.ok) return out(400, { error: 'invalid', fields: Object.keys(v.errors), codes: v.errors });

  if (!env.AIRTABLE_TOKEN || !env.AIRTABLE_BASE_ID) { log('enquiry: Airtable settings missing'); return out(500, { error: 'not_configured' }); }

  recent.set(ip, [...mine, now]); everyone.push(now);
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(Object.assign(new Error('Airtable timed out'), { name: 'TimeoutError' })), timeoutMs);
  try {
    const r = await fetchImpl(`https://api.airtable.com/v0/${encodeURIComponent(env.AIRTABLE_BASE_ID)}/Enquiries`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.AIRTABLE_TOKEN}`, 'Content-Type': 'application/json' },
      // Status set here, not left to the field default (Airtable AI could not set it), so every row shows in "New enquiries".
      body: JSON.stringify({ records: [{ fields: { Type: b.type, Status: 'New', ...v.fields } }], typecast: false }),
      signal: stop.signal,
    });
    if (!r.ok) {
      let type = '';
      try { const j = await r.json(); type = String((j && j.error && (j.error.type || j.error)) || '').slice(0, 60); } catch (e) { /* no body */ }
      log(`enquiry: Airtable said ${r.status} ${type}`); // status and error type only: never what people typed
      unCount(ip, now);
      return out(502, { error: 'save_failed' });
    }
    done.set(b.id, now);
    return out(200, { ok: true });
  } catch (e) {
    const slow = stop.signal.aborted;
    log(`enquiry: ${slow ? 'Airtable timed out' : 'could not reach Airtable'}`);
    unCount(ip, now);
    return out(slow ? 504 : 502, { error: slow ? 'timeout' : 'save_failed' });
  } finally {
    clearTimeout(timer);
  }
}
