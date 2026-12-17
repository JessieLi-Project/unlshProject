// Website content from Airtable: role models and webinars that Jessie's team ticked "Show on website".
// Only public fields are requested from Airtable, so questionnaire answers never reach this function. The one
// exception is "Road" (consented for matching): it is turned into matching tags here and never sent on.

const AREA = { 'People and ideas': 'p', 'Making things': 'm', Data: 'd', 'Stories and media': 's' };
const AUD = { 'High school students (16 to 18)': 'school', 'University students': 'uni' };
const LEN = { '30 min': 30, '45 min': 45, '60 min': 60 };

const PEOPLE_FIELDS = ['Full name', 'Job title', 'Industry', 'Area', 'Route 1', 'Route 1 detail', 'Route 2', 'Route 2 detail', 'Route 3',
  'Route 3 detail', 'Route 4', 'Route 4 detail', 'Setback step', 'Ask me about', 'Photo', 'Photo consent', 'Road', 'Show on website'];
const WEBINAR_FIELDS = ['Title', 'Mentor', 'Start', 'Length', 'Area', 'Audience', 'Summary', 'What you will learn', 'Show on website'];

// "Who would you like to hear from?" ids (data.js HEAR_FROM) from the road they ticked.
const HEAR = {
  change: ['Changed field of study', 'Worked outside degree field', 'Changed industries', 'Significant career pivot'],
  'own-route': ['Gap year', 'Non-traditional path'],
  'own-thing': ['Started own business', 'Start-up'],
};

const str = (v, max = 400) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '');
const lines = (v, n = 3) => (typeof v === 'string' ? v.split(/\r?\n/).map((l) => str(l.replace(/^[-*•\d.)\s]+/, ''), 160)).filter(Boolean).slice(0, n) : []);
const list = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'x';
const uniq = (base, used) => { let id = base; for (let n = 2; used.has(id); n++) id = `${base}-${n}`; used.add(id); return id; };

// Airtable photo links expire after about two hours; the response is cached for far less than that.
const photoOf = (f) => {
  if (f['Photo consent'] !== true) return '';
  const a = Array.isArray(f.Photo) ? f.Photo.find((x) => x && /^image\//.test(x.type || '')) : null;
  const url = a && ((a.thumbnails && a.thumbnails.large && a.thumbnails.large.url) || a.url);
  return typeof url === 'string' && /^https:\/\//.test(url) ? url : '';
};

export function mapPeople(records) {
  const used = new Set(); const byRec = {}; const people = [];
  for (const r of records) {
    const f = (r && r.fields) || {};
    if (f['Show on website'] !== true) continue;
    const name = str(f['Full name'], 80); const job = str(f['Job title'], 80);
    const set = Number(f['Setback step']) || 0;
    const route = [1, 2, 3, 4].map((n) => ({ t: str(f[`Route ${n}`], 60), d: str(f[`Route ${n} detail`], 200), n }))
      .filter((s) => s.t).map((s) => (s.n === set ? { t: s.t, d: s.d, set: true } : { t: s.t, d: s.d }));
    if (!name || !job || route.length < 2) continue; // not enough to show a profile
    const road = list(f.Road);
    const hear = Object.keys(HEAR).filter((k) => HEAR[k].some((x) => road.includes(x)));
    if (route.some((s) => s.set)) hear.unshift('setback');
    const id = uniq(slug(name), used);
    byRec[r.id] = id;
    people.push({ id, name, job, industry: str(f.Industry, 80), areas: list(f.Area).map((a) => AREA[a]).filter(Boolean), route,
      asks: lines(f['Ask me about']), img: photoOf(f), hear });
  }
  return { people, byRec };
}

export function mapWebinars(records, byRec, people, now = Date.now()) {
  const used = new Set(); const out = [];
  for (const r of records) {
    const f = (r && r.fields) || {};
    if (f['Show on website'] !== true) continue;
    const title = str(f.Title, 120); const host = byRec[list(f.Mentor)[0]];
    const t = Date.parse(f.Start); const len = LEN[f.Length] || 60;
    if (!title || !host || !Number.isFinite(t) || t + len * 60000 < now) continue; // incomplete, hidden host, or over
    const p = people.find((x) => x.id === host);
    let areas = list(f.Area).map((a) => AREA[a]).filter(Boolean); if (!areas.length) areas = p.areas;
    let aud = list(f.Audience).map((a) => AUD[a]).filter(Boolean); if (!aud.length) aud = ['school', 'uni'];
    const start = new Date(t).toISOString().replace(/\.000Z$/, 'Z');
    out.push({ id: uniq(slug(`${title}-${start.slice(0, 10)}`), used), title, host, start, len, areas, aud,
      blurb: str(f.Summary, 600), learn: lines(f['What you will learn']) });
  }
  return out.sort((a, b) => a.start.localeCompare(b.start));
}

async function readAll(fetchImpl, base, token, table, fields, signal, log) {
  const out = []; let offset = '';
  for (let page = 0; page < 5; page++) { // at most 500 rows
    const q = new URLSearchParams({ filterByFormula: '{Show on website}', pageSize: '100' });
    fields.forEach((x) => q.append('fields[]', x));
    if (offset) q.set('offset', offset);
    const res = await fetchImpl(`https://api.airtable.com/v0/${base}/${encodeURIComponent(table)}?${q}`, { headers: { Authorization: `Bearer ${token}` }, signal });
    if (!res.ok) { const e = new Error('airtable'); e.status = res.status; throw e; }
    const j = await res.json();
    out.push(...(Array.isArray(j.records) ? j.records : []));
    if (!j.offset) return out; offset = j.offset;
  }
  log.error(`content: ${table} has more than 500 rows shown; the rest were left out`);
  return out;
}

export async function content({ method, query = '', env, fetchImpl = fetch, now = Date.now(), timeoutMs = 8000, log = console }) {
  if (method !== 'GET' && method !== 'HEAD') return { status: 405, json: { error: 'method' } };
  // Each query string would be its own cache entry, so any one of them could push Airtable past its rate limit.
  if (query) return { status: 400, json: { error: 'no_query' } };
  if (!env.AIRTABLE_TOKEN || !env.AIRTABLE_BASE_ID) return { status: 503, json: { error: 'not_configured' } };
  const ac = new AbortController(); const timer = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const [pr, wr] = await Promise.all([
      readAll(fetchImpl, env.AIRTABLE_BASE_ID, env.AIRTABLE_TOKEN, 'Role models', PEOPLE_FIELDS, ac.signal, log),
      readAll(fetchImpl, env.AIRTABLE_BASE_ID, env.AIRTABLE_TOKEN, 'Webinars', WEBINAR_FIELDS, ac.signal, log),
    ]);
    const { people, byRec } = mapPeople(pr);
    return { status: 200, cache: true, json: { people, webinars: mapWebinars(wr, byRec, people, now) } };
  } catch (e) {
    if (e && e.name === 'AbortError') { log.error('content: airtable timeout'); return { status: 504, json: { error: 'timeout' } }; }
    log.error('content: airtable failed', e && e.status ? e.status : (e && e.name) || 'error');
    return { status: 502, json: { error: 'read_failed' } };
  } finally { clearTimeout(timer); }
}
