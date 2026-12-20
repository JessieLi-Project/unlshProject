// "Your Story, Their Next Chapter": checks a role model's answers and saves them as one Airtable record.
// Field names and options match the "Role models" table exactly (docs/questionnaire-airtable-fields.md).
// Files under api/_lib are not served as functions; api/your-story.js is the endpoint.

const LINE = 200; // single line text
const LONG = 3000; // long text

const text = (req = false) => ({ kind: 'text', req });
const email = () => ({ kind: 'email', req: true });
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/; // the same rule as the site's other forms (api/_lib/enquiry.js)
const HIDDEN = /[\u0085\u200b-\u200d\u2060\ufeff]/; // invisible marks \s misses: refused, so Airtable never rejects a 'valid' email
const long = (req = false) => ({ kind: 'long', req });
const int = (min, max) => ({ kind: 'int', min, max });
const many = (opts, { req = false, max = 0, alone = '' } = {}) => ({ kind: 'many', opts, req, max, alone });
const one = (opts, req = false) => ({ kind: 'one', opts, req });

const SCALE = int(1, 5);
const YNM = ['Yes', 'No', 'Maybe'];

export const FIELDS = {
  // 01 The basics
  'Full name': text(true),
  Email: email(), // added by the owner, 18 Dec: so the team can reach whoever sends a story
  'Job title': text(true),
  Organisation: text(),
  Industry: text(true),
  'Country and city': text(true),
  'Country of origin': text(),
  Languages: text(true),
  'Years of experience': int(0, 70),
  Education: text(),
  'University or college': text(),
  'Field of study': text(),
  Expertise: long(true),
  'Past industries': long(),
  'Explain to a 15-year-old': long(),
  // 02 The road that got you here
  Road: many(['Studied abroad', 'Student exchange', 'Internship', 'Worked while studying', 'Gap year', 'Postgraduate degree', 'Changed field of study',
    'Worked outside degree field', 'Lived or worked abroad', 'Relocated for career', 'Changed industries', 'Significant career pivot', 'Started own business',
    'Start-up', 'Multinational', 'Family business', 'Career break', 'Returned after career break', 'Individual contributor to leader', 'Non-traditional path',
    'Volunteering or social impact', 'First-generation university student', 'Other'], { req: true }),
  'Road, other': text(),
  'Road, deeper': long(),
  // 03 The plot twists (optional; their own consent)
  'Plot twists': many(['Not knowing career path', 'Choosing between opportunities', 'University or job rejection', 'Struggling for first job',
    'Self-doubt or imposter syndrome', 'Financial challenges as student', 'Family or societal expectations', 'Fear of failure', 'Professional setback',
    'Job loss or redundancy', 'Cultural differences', 'Adapting to new country', 'Building a network from scratch', 'Male- or female-dominated industry',
    'Work-life balance', 'Burnout', 'Starting over', 'Leap of faith', 'Finding purpose', 'Other']),
  'Plot twists, other': text(),
  'Plot twists, deeper': long(),
  'Consent: plot twists used for matching': { kind: 'bool' },
  // 04 What makes you, you (open box)
  'What makes you, you': long(true),
  'What makes you, you: more': long(),
  // 05 Your inner compass (open box)
  'Inner compass': long(true),
  'Inner compass: more': long(),
  // 06 Mentorship superpowers (up to five)
  Superpowers: many(['Discovering interests', 'Understanding industries', 'Choosing a degree', 'Non-traditional paths', 'Career uncertainty',
    'Strengths and transferable skills', 'CV', 'Interviews', 'Internship applications', 'Job search', 'Personal branding or LinkedIn', 'Networking',
    'Workplace etiquette', 'University to work', 'Confidence', 'Communication', 'Public speaking or storytelling', 'Decision-making', 'Goal setting',
    'Time management', 'Resilience', 'Self-doubt', 'Leadership', 'Emotional intelligence', 'Studying abroad', 'International careers',
    'Cultural differences', 'Independence', 'Managing expectations', 'Purpose and passion', 'Balancing personal and professional', 'Business idea',
    'Starting a business', 'Start-up ecosystem', 'Creative problem-solving', 'Calculated risks'], { req: true, max: 5 }),
  'One skill or mindset': long(),
  // 07 Mentoring vibe (up to three)
  Vibe: many(['Cheerleader', 'Challenger', 'Listener', 'Strategist', 'Storyteller', 'Connector', 'Coach', 'Accountability Partner', 'Explorer',
    'Straight Talker'], { max: 3 }),
  'Structured to flexible': SCALE,
  'Direct to gentle': SCALE,
  'Practical to reflective': SCALE,
  'Goals to exploring': SCALE,
  'Advice to questions': SCALE,
  'Formal to casual': SCALE,
  // 08 Ideal match
  'Ideal student': many(['Unsure about future', 'Curious about paths', 'Clear goals, unsure how', 'Preparing for first internship or job',
    'Considering abroad', 'Into entrepreneurship', 'Building confidence', 'Not seeing own potential', 'Wants new perspective', 'Personal development',
    'Highly ambitious', 'Interested in my field', 'In a transition', 'On a path like mine', 'Open to something new', 'No preference'],
  { req: true, alone: 'No preference' }),
  'Student stage': text(),
  'Outside my field': one(YNM),
  'Different backgrounds': one(YNM),
  'Topics to avoid': long(),
  'Qualities in a mentee': long(),
  // 09 Let's make it work
  'Mentoring languages': text(),
  Format: one(['Virtual', 'In person', 'Hybrid'], true),
  'Session length': one(['30 min', '45 min', '60 min']),
  Frequency: text(),
  'Days and times': long(true),
  'Time zone': text(true),
  Duration: text(),
  'Number of students': int(1, 50),
  'One-to-one or group': one(['One-to-one', 'Group', 'Either']),
  'Communication channels': long(),
  'Contact between sessions': one(['Yes', 'No']),
  'Start date': { kind: 'date' },
  // Consent
  'Consent: used for matching': { kind: 'bool', req: true },
};

const PLOT = ['Plot twists', 'Plot twists, other', 'Plot twists, deeper'];

// Plain text: control characters removed (new lines kept in long text). Text is stored as typed, so "<3" or ">50%"
// survive; anything that later shows these answers must escape them (the site's esc() does).
const clean = (s, multi) => {
  let v = s.replace(/\r\n?/g, '\n');
  v = multi ? v.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '') : v.replace(/\s*\n\s*/g, ' ').replace(/[\u0000-\u001F\u007F]/g, '');
  return v.replace(/[ \t]+/g, ' ').trim();
};
const realDate = (s) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d && y >= 2020 && y <= 2040;
};
const empty = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);

// Returns { ok, fields } with only filled answers, or { ok: false, errors: { field: code } }.
export function validate(answers) {
  const errors = {};
  const fields = {};
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return { ok: false, errors: { _: 'type' } };
  for (const k of Object.keys(answers)) if (!Object.hasOwn(FIELDS, k)) errors[k] = 'unknown';

  for (const [name, f] of Object.entries(FIELDS)) {
    const raw = answers[name];
    if (f.kind === 'bool') {
      if (raw !== undefined && typeof raw !== 'boolean') { errors[name] = 'type'; continue; }
      if (raw === true) fields[name] = true;
      else if (f.req) errors[name] = 'required';
      continue;
    }
    if (empty(raw) || (typeof raw === 'string' && !raw.trim())) {
      if (f.req) errors[name] = 'required';
      continue;
    }
    if (f.kind === 'email') {
      if (typeof raw !== 'string') { errors[name] = 'type'; continue; }
      const v = clean(raw, false);
      if (!v) { errors[name] = 'required'; continue; }
      if (v.length > LINE) { errors[name] = 'too_long'; continue; }
      if (!EMAIL.test(v) || HIDDEN.test(v)) { errors[name] = 'email'; continue; }
      fields[name] = v;
    } else if (f.kind === 'text' || f.kind === 'long') {
      if (typeof raw !== 'string') { errors[name] = 'type'; continue; }
      const v = clean(raw, f.kind === 'long');
      if (v.length > (f.kind === 'long' ? LONG : LINE)) { errors[name] = 'too_long'; continue; }
      if (!v) { if (f.req) errors[name] = 'required'; continue; }
      fields[name] = v;
    } else if (f.kind === 'int') {
      const n = typeof raw === 'string' && /^\d+$/.test(raw.trim()) ? Number(raw) : raw;
      if (typeof n !== 'number' || !Number.isInteger(n) || n < f.min || n > f.max) { errors[name] = 'number'; continue; }
      fields[name] = n;
    } else if (f.kind === 'one') {
      if (typeof raw !== 'string') { errors[name] = 'type'; continue; }
      if (!f.opts.includes(raw)) { errors[name] = 'option'; continue; }
      fields[name] = raw;
    } else if (f.kind === 'many') {
      if (!Array.isArray(raw) || raw.some((x) => typeof x !== 'string')) { errors[name] = 'type'; continue; }
      const v = [...new Set(raw)];
      if (v.some((x) => !f.opts.includes(x)) || (f.alone && v.includes(f.alone) && v.length > 1)) { errors[name] = 'option'; continue; }
      if (f.max && v.length > f.max) { errors[name] = 'too_many'; continue; }
      fields[name] = v;
    } else if (f.kind === 'date') {
      if (typeof raw !== 'string' || !realDate(raw)) { errors[name] = 'date'; continue; }
      fields[name] = raw;
    }
  }
  // Sharing plot twists needs its own tick; without any, the tick is not asked for.
  const shared = PLOT.some((k) => k in fields);
  if (shared && !fields['Consent: plot twists used for matching']) errors['Consent: plot twists used for matching'] = 'required';
  if (!shared) delete fields['Consent: plot twists used for matching'];

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, fields };
}

/* ---------- The request ---------- */
// Previews only from Jessie's own Vercel team: anyone can create a project called unlsh-project-something.
const ORIGINS = [/^https:\/\/(www\.)?un-lsh\.com$/, /^https:\/\/unlsh-project(-[a-z0-9-]+)?-hello-57073076s-projects\.vercel\.app$/, /^https:\/\/unlsh-project\.vercel\.app$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const MAX_BODY = 60000; // characters of JSON; a full answer is well under this
const MIN_MS = 20000; // nobody answers nine sections in under 20 seconds
const LIMIT = 5; // saves per address per hour, per server instance
const HOUR = 3600000;

// Kept in memory per server instance: a light guard, not a promise (a new instance starts empty).
const recent = new Map(); // ip -> [times]
const done = new Map(); // send id -> time saved

const prune = (now) => {
  for (const [k, t] of done) if (now - t > HOUR) done.delete(k);
  for (const [k, ts] of recent) { const keep = ts.filter((t) => now - t < HOUR); if (keep.length) recent.set(k, keep); else recent.delete(k); }
};

const out = (status, json) => ({ status, json });
const unCount = (ip, t) => { const ts = recent.get(ip) || []; const k = ts.lastIndexOf(t); if (k >= 0) ts.splice(k, 1); };

export async function handle({ method, headers = {}, body, ip = '', env = {}, fetchImpl = fetch, now = Date.now(), timeoutMs = 8000, log = console.error }) {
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

  const v = validate(b.answers);
  if (!v.ok) return out(400, { error: 'invalid', fields: Object.keys(v.errors), codes: v.errors });

  if (!env.AIRTABLE_TOKEN || !env.AIRTABLE_BASE_ID) { log('your-story: Airtable settings missing'); return out(500, { error: 'not_configured' }); }

  recent.set(ip, [...mine, now]);
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(Object.assign(new Error('Airtable timed out'), { name: 'TimeoutError' })), timeoutMs);
  try {
    const r = await fetchImpl(`https://api.airtable.com/v0/${encodeURIComponent(env.AIRTABLE_BASE_ID)}/${encodeURIComponent('Role models')}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.AIRTABLE_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ records: [{ fields: v.fields }], typecast: false }),
      signal: stop.signal,
    });
    if (!r.ok) {
      let type = '';
      try { const j = await r.json(); type = String((j && j.error && (j.error.type || j.error)) || '').slice(0, 60); } catch (e) { /* no body */ }
      log(`your-story: Airtable said ${r.status} ${type}`); // status and error type only: never the answers
      unCount(ip, now);
      return out(502, { error: 'save_failed' });
    }
    done.set(b.id, now);
    return out(200, { ok: true });
  } catch (e) {
    const slow = stop.signal.aborted;
    log(`your-story: ${slow ? 'Airtable timed out' : 'could not reach Airtable'}`);
    unCount(ip, now); // a save that failed on our side does not use up the person's limit
    return out(slow ? 504 : 502, { error: slow ? 'timeout' : 'save_failed' });
  } finally {
    clearTimeout(timer);
  }
}
