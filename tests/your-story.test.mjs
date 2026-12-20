// Tests for the "Your Story, Their Next Chapter" save function. Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { validate, handle, FIELDS } from '../api/_lib/story.js';

const good = () => ({
  'Full name': 'Test Person',
  Email: 'test@example.com',
  'Job title': 'Engineer',
  Industry: 'Energy',
  'Country and city': 'Somewhere, Some city',
  Languages: 'English',
  Expertise: 'Wind turbines',
  Road: ['Internship', 'Changed industries'],
  'What makes you, you': 'Hiking and cooking',
  'Inner compass': 'Honesty, curiosity',
  Superpowers: ['CV', 'Confidence'],
  'Ideal student': ['Curious about paths'],
  Format: 'Virtual',
  'Days and times': 'Weekday evenings',
  'Time zone': 'UTC+8',
  'Consent: used for matching': true,
});

const env = { AIRTABLE_TOKEN: 'test-token', AIRTABLE_BASE_ID: 'appTEST' };
const req = (body, extra = {}) => ({
  method: 'POST',
  headers: { origin: 'https://www.un-lsh.com', 'content-type': 'application/json' },
  body: { answers: good(), hp: '', t: 300000, id: randomUUID(), ...body },
  ip: `ip-${Math.random()}`,
  env,
  ...extra,
});
const okFetch = () => {
  const calls = [];
  const f = async (url, init) => { calls.push({ url, init }); return { ok: true, status: 200, json: async () => ({ records: [{ id: 'rec1' }] }) }; };
  f.calls = calls;
  return f;
};

/* ---------- validate ---------- */
test('a complete, honest answer passes and keeps only real fields', () => {
  const v = validate(good());
  assert.equal(v.ok, true);
  assert.equal(v.fields['Full name'], 'Test Person');
  assert.deepEqual(v.fields.Road, ['Internship', 'Changed industries']);
});

test('every required field is reported when missing', () => {
  const v = validate({});
  assert.equal(v.ok, false);
  for (const k of ['Full name', 'Job title', 'Industry', 'Country and city', 'Languages', 'Expertise', 'Road', 'What makes you, you',
    'Inner compass', 'Superpowers', 'Ideal student', 'Format', 'Days and times', 'Time zone', 'Consent: used for matching']) {
    assert.ok(v.errors[k], `missing error for ${k}`);
  }
});

test('blank text counts as missing', () => {
  const v = validate({ ...good(), 'Full name': '   ' });
  assert.equal(v.errors['Full name'], 'required');
});

test('unknown fields are refused, so nothing else reaches Airtable', () => {
  const v = validate({ ...good(), Status: 'Matched' });
  assert.equal(v.ok, false);
  assert.equal(v.errors.Status, 'unknown');
  assert.equal(validate({ ...good(), 'Show on website': true }).errors['Show on website'], 'unknown');
});

test('options must come from the list', () => {
  assert.equal(validate({ ...good(), Road: ['Internship', 'Moon landing'] }).errors.Road, 'option');
  assert.equal(validate({ ...good(), Format: 'Telepathy' }).errors.Format, 'option');
});

test('limits: up to five superpowers, up to three vibes', () => {
  const six = FIELDS.Superpowers.opts.slice(0, 6);
  assert.equal(validate({ ...good(), Superpowers: six }).errors.Superpowers, 'too_many');
  assert.equal(validate({ ...good(), Superpowers: six.slice(0, 5) }).ok, true);
  assert.equal(validate({ ...good(), Vibe: FIELDS.Vibe.opts.slice(0, 4) }).errors.Vibe, 'too_many');
});

test('a ticked option sent twice is kept once', () => {
  assert.deepEqual(validate({ ...good(), Road: ['Internship', 'Internship'] }).fields.Road, ['Internship']);
});

test('text is capped and control characters removed; real text like "<3" or ">50%" is kept', () => {
  assert.equal(validate({ ...good(), 'Full name': 'x'.repeat(201) }).errors['Full name'], 'too_long');
  assert.equal(validate({ ...good(), Expertise: 'x'.repeat(3001) }).errors.Expertise, 'too_long');
  const v = validate({ ...good(), 'Job title': 'Lead\u0007 engineer', Expertise: 'I love A <3 B\nand >50% of my time' });
  assert.equal(v.fields['Job title'], 'Lead engineer');
  assert.equal(v.fields.Expertise, 'I love A <3 B\nand >50% of my time');
  assert.equal(validate({ ...good(), 'Full name': '<none>' }).fields['Full name'], '<none>');
});

test('a single-line field keeps one line', () => {
  assert.equal(validate({ ...good(), Industry: 'Energy\nand water' }).fields.Industry, 'Energy and water');
});

test('numbers must be whole and in range', () => {
  assert.equal(validate({ ...good(), 'Years of experience': 12 }).fields['Years of experience'], 12);
  assert.equal(validate({ ...good(), 'Years of experience': '12' }).fields['Years of experience'], 12);
  assert.equal(validate({ ...good(), 'Years of experience': 2.5 }).errors['Years of experience'], 'number');
  assert.equal(validate({ ...good(), 'Years of experience': -1 }).errors['Years of experience'], 'number');
  assert.equal(validate({ ...good(), 'Structured to flexible': 6 }).errors['Structured to flexible'], 'number');
  assert.equal(validate({ ...good(), 'Structured to flexible': 1 }).fields['Structured to flexible'], 1);
  assert.equal(validate({ ...good(), 'Number of students': 0 }).errors['Number of students'], 'number');
});

test('dates must be real calendar dates', () => {
  assert.equal(validate({ ...good(), 'Start date': '2027-02-01' }).fields['Start date'], '2027-02-01');
  assert.equal(validate({ ...good(), 'Start date': '2027-02-30' }).errors['Start date'], 'date');
  assert.equal(validate({ ...good(), 'Start date': 'soon' }).errors['Start date'], 'date');
});

test('empty optional answers are left out of the record', () => {
  const v = validate({ ...good(), Organisation: '', Vibe: [], 'Years of experience': '' });
  assert.equal(v.ok, true);
  assert.ok(!('Organisation' in v.fields));
  assert.ok(!('Vibe' in v.fields));
  assert.ok(!('Years of experience' in v.fields));
});

test('the matching consent must be ticked', () => {
  assert.equal(validate({ ...good(), 'Consent: used for matching': false }).errors['Consent: used for matching'], 'required');
});

test('plot twists need their own consent; without any, no consent is needed', () => {
  assert.equal(validate({ ...good(), 'Plot twists': ['Burnout'] }).errors['Consent: plot twists used for matching'], 'required');
  assert.equal(validate({ ...good(), 'Plot twists, deeper': 'A story' }).errors['Consent: plot twists used for matching'], 'required');
  const yes = validate({ ...good(), 'Plot twists': ['Burnout'], 'Consent: plot twists used for matching': true });
  assert.equal(yes.ok, true);
  assert.equal(yes.fields['Consent: plot twists used for matching'], true);
  const none = validate({ ...good(), 'Consent: plot twists used for matching': false });
  assert.equal(none.ok, true);
  assert.ok(!('Consent: plot twists used for matching' in none.fields));
});

test('"No preference" cannot be mixed with other students', () => {
  assert.equal(validate({ ...good(), 'Ideal student': ['No preference', 'Highly ambitious'] }).errors['Ideal student'], 'option');
});

test('wrong types are refused, never coerced into something else', () => {
  assert.equal(validate({ ...good(), Road: 'Internship' }).errors.Road, 'type');
  assert.equal(validate({ ...good(), 'Full name': { a: 1 } }).errors['Full name'], 'type');
  assert.equal(validate(null).ok, false);
  assert.equal(validate([]).ok, false);
});

test('the field list matches the Airtable table (54 answer fields, no team fields)', () => {
  const names = Object.keys(FIELDS);
  assert.equal(names.length, 54);
  for (const team of ['Status', 'Submitted', 'Show on website', 'Photo', 'Photo consent', 'Area', 'Webinars']) assert.ok(!names.includes(team));
});

/* ---------- handle ---------- */
test('a good answer is saved as one record and says ok', async () => {
  const f = okFetch();
  const r = await handle({ ...req(), fetchImpl: f });
  assert.equal(r.status, 200);
  assert.deepEqual(r.json, { ok: true });
  assert.equal(f.calls.length, 1);
  assert.equal(f.calls[0].url, 'https://api.airtable.com/v0/appTEST/Role%20models');
  const sent = JSON.parse(f.calls[0].init.body);
  assert.equal(sent.records.length, 1);
  assert.equal(sent.typecast, false);
  assert.equal(sent.records[0].fields['Full name'], 'Test Person');
  assert.equal(f.calls[0].init.headers.Authorization, 'Bearer test-token');
});

test('only POST is accepted', async () => {
  const r = await handle({ ...req(), method: 'GET', fetchImpl: okFetch() });
  assert.equal(r.status, 405);
});

test('other websites cannot post', async () => {
  const f = okFetch();
  const r = await handle({ ...req({}, { headers: { origin: 'https://evil.example', 'content-type': 'application/json' } }), fetchImpl: f });
  assert.equal(r.status, 403);
  assert.equal(f.calls.length, 0);
});

test('the live site, its previews and a local copy may post', async () => {
  for (const origin of ['https://un-lsh.com', 'https://www.un-lsh.com', 'https://unlsh-project-git-feat-your-story-hello-57073076s-projects.vercel.app', 'https://unlsh-project-nfgwjwcvy-hello-57073076s-projects.vercel.app', 'https://unlsh-project.vercel.app', 'http://127.0.0.1:8765', 'http://localhost:3000']) {
    const r = await handle({ ...req({}, { headers: { origin, 'content-type': 'application/json' } }), fetchImpl: okFetch() });
    assert.equal(r.status, 200, origin);
  }
  for (const origin of ['https://un-lsh.com.evil.example', 'https://other-project.vercel.app', 'https://xun-lsh.com']) {
    const r = await handle({ ...req({}, { headers: { origin, 'content-type': 'application/json' } }), fetchImpl: okFetch() });
    assert.equal(r.status, 403, origin);
  }
});

test('JSON only', async () => {
  const r = await handle({ ...req({}, { headers: { origin: 'https://un-lsh.com', 'content-type': 'text/plain' } }), fetchImpl: okFetch() });
  assert.equal(r.status, 415);
});

test('a filled spam trap or a too-fast send looks fine but saves nothing', async () => {
  for (const body of [{ hp: 'http://spam' }, { t: 3000 }, { t: 'x' }]) {
    const f = okFetch();
    const r = await handle({ ...req(body), fetchImpl: f });
    assert.equal(r.status, 200);
    assert.equal(f.calls.length, 0);
  }
});

test('bad answers come back with the fields to fix, and nothing is saved', async () => {
  const f = okFetch();
  const r = await handle({ ...req({ answers: { ...good(), 'Full name': '' } }), fetchImpl: f });
  assert.equal(r.status, 400);
  assert.equal(r.json.error, 'invalid');
  assert.deepEqual(r.json.fields, ['Full name']);
  assert.deepEqual(r.json.codes, { 'Full name': 'required' });
  assert.equal(f.calls.length, 0);
});

test('a missing token is a server error, without saving', async () => {
  const r = await handle({ ...req({}, { env: {} }), fetchImpl: okFetch() });
  assert.equal(r.status, 500);
  assert.equal(r.json.error, 'not_configured');
});

test('the same send twice saves once', async () => {
  const f = okFetch();
  const one = req({ id: 'f0e1d2c3-b4a5-4968-8776-655443322110' });
  const a = await handle({ ...one, fetchImpl: f });
  const b = await handle({ ...one, fetchImpl: f });
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.equal(f.calls.length, 1);
});

test('a send without a proper id is refused', async () => {
  const r = await handle({ ...req({ id: 'nope' }), fetchImpl: okFetch() });
  assert.equal(r.status, 400);
});

test('too many sends from one address are slowed down', async () => {
  const ip = 'same-ip';
  const codes = [];
  for (let k = 0; k < 7; k += 1) {
    const id = `0000000${k}-0000-4000-8000-000000000000`;
    const r = await handle({ ...req({ id }, { ip }), fetchImpl: okFetch() });
    codes.push(r.status);
  }
  assert.deepEqual(codes, [200, 200, 200, 200, 200, 429, 429]);
});

test('an Airtable failure is a clear error with no Airtable details, and is logged without answers', async () => {
  const logs = [];
  const f = async () => ({ ok: false, status: 422, json: async () => ({ error: { type: 'INVALID_VALUE_FOR_COLUMN', message: 'Field "Full name" cannot accept "Test Person"' } }) });
  const r = await handle({ ...req(), fetchImpl: f, log: (...a) => logs.push(a.join(' ')) });
  assert.equal(r.status, 502);
  assert.deepEqual(r.json, { error: 'save_failed' });
  assert.equal(logs.length, 1);
  assert.match(logs[0], /422/);
  assert.match(logs[0], /INVALID_VALUE_FOR_COLUMN/);
  assert.doesNotMatch(logs[0], /Test Person/);
});

test('failed saves do not use up the hourly limit', async () => {
  const ip = 'flaky-ip';
  const down = async () => ({ ok: false, status: 503, json: async () => ({}) });
  for (let k = 0; k < 6; k += 1) assert.equal((await handle({ ...req({}, { ip }), fetchImpl: down, log: () => {} })).status, 502);
  assert.equal((await handle({ ...req({}, { ip }), fetchImpl: okFetch() })).status, 200);
});

test('a failed save can be tried again with the same id', async () => {
  let n = 0;
  const f = async () => { n += 1; return n === 1 ? { ok: false, status: 503, json: async () => ({}) } : { ok: true, status: 200, json: async () => ({}) }; };
  const one = req({ id: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee' });
  assert.equal((await handle({ ...one, fetchImpl: f, log: () => {} })).status, 502);
  assert.equal((await handle({ ...one, fetchImpl: f })).status, 200);
  assert.equal(n, 2);
});

test('a slow Airtable times out with a clear error', async () => {
  const f = (url, init) => new Promise((resolve, reject) => { init.signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'TimeoutError' }))); });
  const r = await handle({ ...req(), fetchImpl: f, timeoutMs: 50, log: () => {} });
  assert.equal(r.status, 504);
  assert.deepEqual(r.json, { error: 'timeout' });
});

test('a huge body is refused', async () => {
  const r = await handle({ ...req({ answers: { ...good(), Expertise: 'x'.repeat(200000) } }), fetchImpl: okFetch() });
  assert.equal(r.status, 413);
});

/* ---------- The page and the server ask for the same things ---------- */
test('the questionnaire page uses exactly the server’s fields and options', async () => {
  const { readFile } = await import('node:fs/promises');
  const vm = await import('node:vm');
  const src = await readFile(new URL('../site/story.js', import.meta.url), 'utf8');
  const ctx = vm.createContext({});
  vm.runInContext(`${src}\nthis.S = YS_SECTIONS;`, ctx);
  const sections = JSON.parse(JSON.stringify(ctx.S));
  const page = sections.flatMap((s) => s.f).filter((f) => f.k);
  const server = { ...FIELDS };
  delete server['Consent: used for matching']; // asked on the check page, not in a section
  assert.deepEqual(page.map((f) => f.k).sort(), Object.keys(server).sort());
  for (const f of page) {
    const s = server[f.k];
    const opts = f.opts || (f.groups && f.groups.flatMap((g) => g[1]));
    if (s.opts) assert.deepEqual([...opts].sort(), [...s.opts].sort(), f.k);
    if (s.req) assert.equal(f.req, true, `${f.k} should be required on the page too`);
    if (s.kind === 'many') assert.equal(f.max || 0, s.max, f.k);
    if (s.kind === 'int' && f.type === 'scale') assert.deepEqual([1, 5], [s.min, s.max], f.k);
    else if (s.kind === 'int') assert.deepEqual([f.min, f.max], [s.min, s.max], f.k);
    assert.ok({ email: ['email'], text: ['text'], long: ['long'], int: ['int', 'scale'], many: ['many'], one: ['one'], bool: ['bool'], date: ['date'] }[s.kind].includes(f.type), `${f.k}: page ${f.type}, server ${s.kind}`);
  }
  assert.equal(sections.length, 9);
});

test("a look-alike Vercel project cannot send: only previews in Jessie's own team", async () => {
  for (const origin of ['https://unlsh-project-evil.vercel.app', 'https://unlsh-project-x-hello-57073076s-projects.vercel.app.evil.com', 'https://unlsh-project-git-x-someone-else.vercel.app']) {
    const r = await handle({ ...req({}, { headers: { origin, 'content-type': 'application/json' } }), fetchImpl: async () => assert.fail('no save') });
    assert.equal(r.status, 403, origin);
  }
});

test('email: required, checked like the other forms, saved trimmed', () => {
  const { Email, ...noEmail } = good();
  assert.equal(validate(noEmail).errors.Email, 'required');
  assert.equal(validate({ ...good(), Email: '   ' }).errors.Email, 'required');
  for (const bad of ['test', 'test@', '@example.com', 'a b@example.com', 'test@example', 'test@example.c']) assert.equal(validate({ ...good(), Email: bad }).errors.Email, 'email', bad);
  assert.equal(validate({ ...good(), Email: `${'a'.repeat(200)}@example.com` }).errors.Email, 'too_long');
  assert.equal(validate({ ...good(), Email: ' test@example.com ' }).fields.Email, 'test@example.com');
  // hidden characters (review 20 Dec): a line break or zero-width mark inside an email is refused, never saved
  for (const bad of ['a\u0085b@example.com', 'a\u200bb@example.com', 'a\u2060b@example.com', 'a\ufeffb@example.com']) assert.equal(validate({ ...good(), Email: bad }).errors.Email, 'email', JSON.stringify(bad));
});
