import test from 'node:test';
import assert from 'node:assert/strict';
import { content, mapPeople, mapWebinars } from '../api/_lib/content.js';

const NOW = Date.parse('2027-01-01T00:00:00Z');
const env = { AIRTABLE_TOKEN: 'patTEST', AIRTABLE_BASE_ID: 'appTEST' };
const quiet = { error() {} };
const img = { type: 'image/jpeg', url: 'https://v5.airtableusercontent.com/full.jpg', thumbnails: { large: { url: 'https://v5.airtableusercontent.com/large.jpg' } } };

const person = (id, extra = {}) => ({ id, fields: {
  'Show on website': true, 'Full name': 'Ana Silva', 'Job title': 'Nurse', Industry: 'Health', Area: ['People and ideas'],
  'Route 1': 'Biology', 'Route 1 detail': 'Liked science.', 'Route 2': 'Failed exam', 'Route 2 detail': 'Retook it.', 'Route 3': 'Nursing degree',
  'Route 4': 'Nurse', 'Setback step': '2', 'Ask me about': '- Retakes\n- Night shifts\n\nNursing degrees\nFourth line',
  Photo: [img], 'Photo consent': true, Road: ['Gap year', 'Changed industries'], ...extra } });
const webinar = (id, extra = {}) => ({ id, fields: {
  'Show on website': true, Title: 'Nursing, honestly', Mentor: ['recA'], Start: '2027-01-10T12:00:00.000Z', Length: '45 min',
  Area: [], Audience: ['University students'], Summary: 'A real week.', 'What you will learn': 'One\nTwo\nThree\nFour',
  'Join link': 'https://zoom.us/j/secret', ...extra } });

test('a role model maps to the site shape, setback marked, photo only with consent', () => {
  const { people, byRec } = mapPeople([person('recA')]);
  assert.equal(people.length, 1);
  const p = people[0];
  assert.equal(p.id, 'ana-silva'); assert.equal(byRec.recA, 'ana-silva');
  assert.deepEqual(p.areas, ['p']);
  assert.deepEqual(p.route.map((s) => !!s.set), [false, true, false, false]);
  assert.deepEqual(p.asks, ['Retakes', 'Night shifts', 'Nursing degrees']);
  assert.equal(p.img, 'https://v5.airtableusercontent.com/large.jpg');
  assert.deepEqual(p.hear, ['setback', 'change', 'own-route']);
  assert.equal(mapPeople([person('recA', { 'Photo consent': false })]).people[0].img, '');
});

test('private questionnaire answers are never sent on', () => {
  const { people } = mapPeople([person('recA', { Road: ['Started own business'], 'Inner compass': 'private', 'Plot twists': ['Burnout'] })]);
  const out = JSON.stringify(people);
  for (const w of ['Started own business', 'private', 'Burnout', 'Road']) assert.ok(!out.includes(w), w);
  assert.deepEqual(people[0].hear, ['setback', 'own-thing']);
});

test('rows not ticked, or too thin to show, are left out', () => {
  const { people } = mapPeople([
    person('r1', { 'Show on website': false }), person('r2', { 'Show on website': 'yes' }), person('r3', { 'Job title': '' }),
    person('r4', { 'Route 2': '', 'Route 3': '', 'Route 4': '' }), { id: 'r5' }, null]);
  assert.equal(people.length, 0);
});

test('same names get different ids; odd names still get one', () => {
  const { people } = mapPeople([person('r1'), person('r2'), person('r3', { 'Full name': 'Zoë  Ng\u0007' }), person('r4', { 'Full name': '李明' })]);
  assert.deepEqual(people.map((p) => p.id), ['ana-silva', 'ana-silva-2', 'zoe-ng', 'x']);
  assert.equal(people[2].name, 'Zoë Ng');
});

test('a photo that is not an https image is ignored', () => {
  assert.equal(mapPeople([person('r', { Photo: [{ type: 'application/pdf', url: 'https://x/y.pdf' }] })]).people[0].img, '');
  assert.equal(mapPeople([person('r', { Photo: [{ type: 'image/png', url: 'javascript:alert(1)' }] })]).people[0].img, '');
});

test('a webinar maps, keeps its length, falls back to the host area, never includes the join link', () => {
  const { people, byRec } = mapPeople([person('recA')]);
  const w = mapWebinars([webinar('w1')], byRec, people, NOW);
  assert.equal(w.length, 1);
  assert.deepEqual({ host: w[0].host, start: w[0].start, len: w[0].len, areas: w[0].areas, aud: w[0].aud, learn: w[0].learn.length },
    { host: 'ana-silva', start: '2027-01-10T12:00:00Z', len: 45, areas: ['p'], aud: ['uni'], learn: 3 });
  assert.ok(!JSON.stringify(w).includes('zoom'));
});

test('webinars that are hidden, over, undated or whose mentor is not shown are left out; the rest sorted', () => {
  const { people, byRec } = mapPeople([person('recA')]);
  const w = mapWebinars([
    webinar('a', { Start: '2027-02-01T09:00:00Z', Title: 'Later' }), webinar('b', { 'Show on website': false }),
    webinar('c', { Start: '2026-12-31T22:00:00Z' }), webinar('d', { Start: 'soon' }), webinar('e', { Mentor: ['recHidden'] }),
    webinar('f', { Start: '2027-01-05T09:00:00Z', Title: 'Sooner', Audience: [] })], byRec, people, NOW);
  assert.deepEqual(w.map((x) => x.title), ['Sooner', 'Later']);
  assert.deepEqual(w[0].aud, ['school', 'uni']);
});

test('the handler asks Airtable only for public fields, follows pages, and is cacheable', async () => {
  const urls = [];
  const fetchImpl = async (url, opts) => {
    urls.push(url); assert.equal(opts.headers.Authorization, 'Bearer patTEST');
    const u = new URL(url);
    if (u.pathname.endsWith('/Role%20models')) {
      return u.searchParams.get('offset') ? { ok: true, json: async () => ({ records: [person('recB', { 'Full name': 'Ben Lee' })] }) }
        : { ok: true, json: async () => ({ records: [person('recA')], offset: 'next' }) };
    }
    return { ok: true, json: async () => ({ records: [webinar('w1')] }) };
  };
  const r = await content({ method: 'GET', env, fetchImpl, now: NOW, log: quiet });
  assert.equal(r.status, 200); assert.equal(r.cache, true);
  assert.equal(r.json.people.length, 2); assert.equal(r.json.webinars.length, 1);
  const fields = new URL(urls[0]).searchParams.getAll('fields[]');
  for (const f of ['Inner compass', 'Plot twists', 'Days and times', 'Join link', 'Email']) assert.ok(!urls.some((u) => new URL(u).searchParams.getAll('fields[]').includes(f)), f);
  assert.ok(fields.includes('Photo consent'));
  assert.equal(new URL(urls[0]).searchParams.get('filterByFormula'), '{Show on website}');
});

test('wrong method, missing settings, Airtable errors and timeouts give short errors, not cached', async () => {
  assert.equal((await content({ method: 'POST', env, log: quiet })).status, 405);
  assert.equal((await content({ method: 'GET', env: {}, log: quiet })).status, 503);
  const logged = [];
  const bad = await content({ method: 'GET', env, fetchImpl: async () => ({ ok: false, status: 403, json: async () => ({}) }), log: { error: (...a) => logged.push(a.join(' ')) } });
  assert.deepEqual([bad.status, bad.json.error, !!bad.cache], [502, 'read_failed', false]);
  assert.ok(!logged.join().includes('patTEST'));
  const slow = await content({ method: 'GET', env, timeoutMs: 30, log: quiet,
    fetchImpl: (u, o) => new Promise((_, rej) => o.signal.addEventListener('abort', () => rej(Object.assign(new Error('a'), { name: 'AbortError' })))) });
  assert.equal(slow.status, 504);
});

test('only the agreed keys leave the function, for people and webinars', () => {
  const { people, byRec } = mapPeople([person('recA')]);
  assert.deepEqual(Object.keys(people[0]).sort(), ['areas', 'asks', 'hear', 'id', 'img', 'industry', 'job', 'name', 'route']);
  assert.deepEqual(Object.keys(mapWebinars([webinar('w')], byRec, people, NOW)[0]).sort(), ['areas', 'aud', 'blurb', 'host', 'id', 'learn', 'len', 'start', 'title']);
});

test('webinars are requested without the join link; a query string is refused; a long table is logged', async () => {
  const urls = []; const logged = [];
  const fetchImpl = async (url) => { urls.push(url); return { ok: true, json: async () => ({ records: [], offset: 'more' }) }; };
  const r = await content({ method: 'GET', env, fetchImpl, now: NOW, log: { error: (m) => logged.push(m) } });
  assert.equal(r.status, 200);
  const wf = new URL(urls.find((u) => u.includes('/Webinars?'))).searchParams.getAll('fields[]');
  assert.ok(wf.includes('Title') && !wf.includes('Join link'));
  assert.equal(urls.length, 10);
  assert.equal(logged.length, 2);
  assert.equal((await content({ method: 'GET', query: 'x=1', env, fetchImpl, log: quiet })).status, 400);
});

test('the endpoint sets the cache header on success and no-store on errors', async () => {
  const { default: handler } = await import('../api/content.js');
  const call = async (url, env2) => {
    const saved = { ...process.env }; Object.assign(process.env, env2);
    const h = {}; let status = 0;
    const res = { setHeader: (k, v) => { h[k] = v; }, status(s) { status = s; return this; }, json() {} };
    const realFetch = globalThis.fetch;
    globalThis.fetch = async () => ({ ok: true, json: async () => ({ records: [] }) });
    try { await handler({ method: 'GET', url }, res); } finally { globalThis.fetch = realFetch; for (const k of Object.keys(env2)) { if (k in saved) process.env[k] = saved[k]; else delete process.env[k]; } }
    return { status, cache: h['Cache-Control'] };
  };
  assert.deepEqual(await call('/api/content', env), { status: 200, cache: 'public, s-maxage=300, stale-while-revalidate=60' });
  assert.deepEqual(await call('/api/content?bust=1', env), { status: 400, cache: 'no-store' });
  assert.deepEqual(await call('/api/content', { AIRTABLE_TOKEN: '', AIRTABLE_BASE_ID: '' }), { status: 503, cache: 'no-store' });
});
