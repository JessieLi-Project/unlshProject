// "Talk to us" (schools) and "Apply to be a mentor": one endpoint, one Airtable table "Enquiries" (user, 17 Dec 2026).
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { enquiry, validateEnquiry } from '../api/_lib/enquiry.js';

const env = { AIRTABLE_TOKEN: 'patTEST', AIRTABLE_BASE_ID: 'appTEST' };
const headers = { origin: 'https://www.un-lsh.com', 'content-type': 'application/json' };
const school = { Name: 'Sam Lee', 'School or university': 'Hill School', Email: 'sam@hill.edu', Message: 'Do you run sessions in March?' };
const mentor = { Name: 'Ana Silva', Email: 'ana@example.com', Job: 'Nurse', 'Route in one line': 'Biology / failed exam / nursing / nurse' };
let ipN = 0;
const send = (over = {}, opts = {}) => {
  const calls = [];
  const fetchImpl = opts.fetchImpl || (async (url, o) => { calls.push({ url, o }); return { ok: true, json: async () => ({ records: [{ id: 'rec1' }] }) }; });
  const body = { type: 'School', fields: school, hp: '', t: 9000, id: randomUUID(), ...over };
  return enquiry({ method: 'POST', headers, body, ip: opts.ip || `10.0.0.${++ipN}`, env, fetchImpl, log: opts.log || (() => {}), timeoutMs: opts.timeoutMs }).then((r) => ({ ...r, calls }));
};

test('a school enquiry is saved to Enquiries with Type School and only its own fields', async () => {
  const r = await send();
  assert.equal(r.status, 200);
  assert.equal(r.calls.length, 1);
  assert.match(r.calls[0].url, /\/v0\/appTEST\/Enquiries$/);
  const sent = JSON.parse(r.calls[0].o.body);
  assert.equal(sent.typecast, false);
  assert.deepEqual(sent.records[0].fields, { Type: 'School', Status: 'New', ...school }); // Status set here: Airtable AI could not set its default
});

test('a mentor application is saved with Type Mentor', async () => {
  const r = await send({ type: 'Mentor', fields: mentor });
  assert.equal(r.status, 200);
  assert.deepEqual(JSON.parse(r.calls[0].o.body).records[0].fields, { Type: 'Mentor', Status: 'New', ...mentor });
});

test('required fields, email shape, lengths and unknown fields are checked per type', () => {
  assert.deepEqual(validateEnquiry('School', { ...school, Message: '' }).ok, true); // message optional
  assert.deepEqual(Object.keys(validateEnquiry('School', { Name: '', Email: 'nope' }).errors).sort(), ['Email', 'Name', 'School or university']);
  assert.deepEqual(Object.keys(validateEnquiry('Mentor', { Name: 'A', Email: 'a@b.co' }).errors).sort(), ['Job', 'Route in one line']);
  assert.equal(validateEnquiry('School', { ...school, Job: 'Teacher' }).errors.Job, 'unknown'); // a mentor field on a school form
  assert.equal(validateEnquiry('School', { ...school, Message: 'x'.repeat(2001) }).errors.Message, 'too_long');
  assert.equal(validateEnquiry('School', { ...school, Name: '   \u200b ' }).errors.Name, 'required');
  assert.equal(validateEnquiry('Admin', school).ok, false);
  assert.equal(validateEnquiry('School', { ...school, Name: 'Sam\u0000 Lee' }).fields.Name, 'Sam Lee');
  assert.equal(validateEnquiry('School', { ...school, Message: 'Hi <3, see >50%' }).fields.Message, 'Hi <3, see >50%');
});

test('invalid answers come back with field codes and nothing is saved', async () => {
  const r = await send({ fields: { ...school, Email: 'bad' } });
  assert.deepEqual([r.status, r.json.error, r.json.codes.Email, r.calls.length], [400, 'invalid', 'email', 0]);
});

test('wrong method, origin, content type, size and id are refused', async () => {
  const base = { headers, body: { type: 'School', fields: school, hp: '', t: 9000, id: randomUUID() }, env, ip: '9.9.9.9', fetchImpl: async () => assert.fail('no save') };
  assert.equal((await enquiry({ ...base, method: 'GET' })).status, 405);
  assert.equal((await enquiry({ ...base, method: 'POST', headers: { ...headers, origin: 'https://evil.test' } })).status, 403);
  assert.equal((await enquiry({ ...base, method: 'POST', headers: { ...headers, 'content-type': 'text/plain' } })).status, 415);
  assert.equal((await enquiry({ ...base, method: 'POST', body: 'x'.repeat(20001) })).status, 413);
  assert.equal((await enquiry({ ...base, method: 'POST', body: '{bad' })).status, 400);
  assert.equal((await enquiry({ ...base, method: 'POST', body: { ...base.body, id: 'nope' } })).status, 400);
});

test('the spam trap and a too-fast send look saved but save nothing', async () => {
  assert.deepEqual(((r) => [r.status, r.calls.length])(await send({ hp: 'http://spam' })), [200, 0]);
  assert.deepEqual(((r) => [r.status, r.calls.length])(await send({ t: 1000 })), [200, 0]);
  assert.deepEqual(((r) => [r.status, r.calls.length])(await send({ t: 1600 })), [200, 1]); // browser autofill: a real person can send in under 2 s
});

test('the same send twice saves once; five an hour per IP, and failed saves do not count', async () => {
  const id = randomUUID();
  const a = await send({ id }, { ip: '7.7.7.7' }); const b = await send({ id }, { ip: '7.7.7.7' });
  assert.deepEqual([a.calls.length, b.status, b.calls.length], [1, 200, 0]);
  const failing = async () => ({ ok: false, status: 500, json: async () => ({ error: { type: 'SERVER' } }) });
  for (let k = 0; k < 6; k++) assert.equal((await send({}, { ip: '8.8.8.8', fetchImpl: failing })).status, 502);
  for (let k = 0; k < 5; k++) assert.equal((await send({}, { ip: '8.8.8.8' })).status, 200);
  assert.equal((await send({}, { ip: '8.8.8.8' })).status, 429);
});

test('Airtable errors and timeouts give short errors and never log what people typed', async () => {
  const logged = [];
  const log = (m) => logged.push(m);
  const r = await send({}, { log, fetchImpl: async () => ({ ok: false, status: 422, json: async () => ({ error: { type: 'UNKNOWN_FIELD_NAME' } }) }) });
  assert.deepEqual([r.status, r.json.error], [502, 'save_failed']);
  const slow = await send({}, { log, timeoutMs: 30, fetchImpl: (u, o) => new Promise((_, rej) => o.signal.addEventListener('abort', () => rej(o.signal.reason))) });
  assert.deepEqual([slow.status, slow.json.error], [504, 'timeout']);
  const all = logged.join(' | ');
  assert.match(all, /422 UNKNOWN_FIELD_NAME/);
  for (const v of [...Object.values(school), 'patTEST']) assert.ok(!all.includes(v), v);
});

test('missing settings give not_configured without saving', async () => {
  const r = await enquiry({ method: 'POST', headers, body: { type: 'School', fields: school, hp: '', t: 9000, id: randomUUID() }, ip: '6.6.6.6', env: {}, fetchImpl: async () => assert.fail('no save'), log: () => {} });
  assert.deepEqual([r.status, r.json.error], [500, 'not_configured']);
});

test("only un-lsh.com and previews in Jessie's own Vercel team may send", async () => {
  for (const [origin, want] of [['https://un-lsh.com', 200], ['https://unlsh-project-abc123-hello-57073076s-projects.vercel.app', 200], ['https://unlsh-project.vercel.app', 200],
    ['https://unlsh-project-evil.vercel.app', 403], ['https://unlsh-project-git-x-someone-else.vercel.app', 403]]) {
    const r = await enquiry({ method: 'POST', headers: { ...headers, origin }, body: { type: 'School', fields: school, hp: '', t: 9000, id: randomUUID() }, ip: `5.5.${++ipN}.1`, env,
      fetchImpl: async () => ({ ok: true, json: async () => ({}) }), log: () => {} });
    assert.equal(r.status, want, origin);
  }
});

test('invisible line breaks that could reach the email subject are removed', () => {
  assert.equal(validateEnquiry('School', { ...school, Name: 'Sam\u2028Bcc: x\u2029\u0085Lee' }).fields.Name, 'SamBcc: xLee');
  assert.equal(validateEnquiry('School', { ...school, Message: 'a\u2028b\nc' }).fields.Message, 'ab\nc');
});

test('at most 30 saves an hour per server in total, so a flood from many addresses cannot bury Jessie in email', async () => {
  const { enquiry: fresh } = await import(`../api/_lib/enquiry.js?cap=${Date.now()}`);
  const okF = async () => ({ ok: true, json: async () => ({}) });
  const go = (k, now) => fresh({ method: 'POST', headers, body: { type: 'School', fields: school, hp: '', t: 9000, id: randomUUID() }, ip: `4.4.4.${k}`, env, fetchImpl: okF, log: () => {}, now });
  const t0 = Date.parse('2027-01-01T00:00:00Z');
  for (let k = 0; k < 30; k++) assert.equal((await go(k, t0 + k)).status, 200, String(k));
  const busy = await go(99, t0 + 100);
  assert.deepEqual([busy.status, busy.json.error], [429, 'busy']);
  assert.equal((await go(98, t0 + 3600001 + 50)).status, 200); // an hour later it opens again
});
