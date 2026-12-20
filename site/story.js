// "Your Story, Their Next Chapter" (request #9): Jessie's role model questionnaire, sections 1 to 9 as she shared them.
// One section per screen, answers kept on this device until sent, then saved to Airtable by /api/your-story.
// Field names and options must match api/_lib/story.js and the Airtable table (a test compares them).

/* The questions. [Airtable field, kind, label, options] ; kinds: text, long, int, date, many, one, scale, bool. */
var YS_SECTIONS = [
  { n: '01', t: 'Let’s start with the basics', f: [
    { k: 'Full name', type: 'text', req: true, label: 'Full name', ac: 'name' },
    { k: 'Email', type: 'email', req: true, label: 'Email', hint: 'Only the UN/SH team sees this, to reach you about matching.' },
    { k: 'Job title', type: 'text', req: true, label: 'Current job title', ac: 'organization-title' },
    { k: 'Organisation', type: 'text', label: 'Company or organisation', ac: 'organization' },
    { k: 'Industry', type: 'text', req: true, label: 'Industry', ui: 'pick', list: 'industries', create: true },
    { k: 'Country and city', type: 'text', req: true, label: 'Country and city where you live', ui: 'place' },
    { k: 'Country of origin', type: 'text', label: 'Country of origin', ui: 'pick', list: 'countries' },
    { k: 'Languages', type: 'text', req: true, label: 'Languages you speak', ui: 'picks', list: 'languages', create: true, sugg: true, need: 'Choose at least one language.' },
    { k: 'Years of experience', type: 'int', min: 0, max: 70, label: 'Years of professional experience' },
    { k: 'Education', type: 'text', label: 'Educational background', ui: 'select', opts: ['Secondary school', 'Diploma or vocational', 'Bachelor’s degree', 'Master’s degree', 'Doctorate (PhD)', 'Professional qualification', 'Other'], otherBox: 'Which other?' },
    { k: 'University or college', type: 'text', label: 'University or college' },
    { k: 'Field of study', type: 'text', label: 'Field of study' },
    { k: 'Expertise', type: 'long', req: true, label: 'Your areas of professional expertise' },
    { k: 'Past industries', type: 'long', label: 'Industries you have worked in before', ui: 'picks', list: 'industries', create: true },
    { k: 'Explain to a 15-year-old', type: 'long', label: 'If you had to explain what you do to a 15-year-old, how would you describe it?' },
  ] },
  { n: '02', t: 'The road that got you here', sub: 'Tick all that apply.', f: [
    { k: 'Road', type: 'many', req: true, label: 'Your road so far', other: 'Road, other', opts: ['Studied abroad', 'Student exchange', 'Internship', 'Worked while studying', 'Gap year', 'Postgraduate degree', 'Changed field of study', 'Worked outside degree field', 'Lived or worked abroad', 'Relocated for career', 'Changed industries', 'Significant career pivot', 'Started own business', 'Start-up', 'Multinational', 'Family business', 'Career break', 'Returned after career break', 'Individual contributor to leader', 'Non-traditional path', 'Volunteering or social impact', 'First-generation university student', 'Other'] },
    { k: 'Road, other', type: 'text', label: 'Other, in your words', showIf: ['Road', 'Other'] },
    { k: 'Road, deeper', type: 'long', label: 'A little deeper', hint: 'Did you always know what you wanted to do? What inspired a pivot? Your biggest turning point, one decision that changed your direction, or an opportunity that took you somewhere unexpected.' },
  ] },
  { n: '03', t: 'The plot twists', sub: 'Tick only what you’re comfortable sharing. This whole section is optional.', f: [
    { k: 'Plot twists', type: 'many', label: 'Moments that shaped you', other: 'Plot twists, other', opts: ['Not knowing career path', 'Choosing between opportunities', 'University or job rejection', 'Struggling for first job', 'Self-doubt or imposter syndrome', 'Financial challenges as student', 'Family or societal expectations', 'Fear of failure', 'Professional setback', 'Job loss or redundancy', 'Cultural differences', 'Adapting to new country', 'Building a network from scratch', 'Male- or female-dominated industry', 'Work-life balance', 'Burnout', 'Starting over', 'Leap of faith', 'Finding purpose', 'Other'] },
    { k: 'Plot twists, other', type: 'text', label: 'Other, in your words', showIf: ['Plot twists', 'Other'] },
    { k: 'Plot twists, deeper', type: 'long', label: 'A little deeper', hint: 'A setback that became a lesson, a mistake you’re grateful for, or what you wish someone had told you as a student.' },
    { k: 'Consent: plot twists used for matching', type: 'bool', label: 'Yes, UN/SH can use what I shared in this section to match me with students.', hint: 'Leave this unticked and nothing from this section is sent.' },
  ] },
  { n: '04', t: 'What makes you, you?', f: [
    { k: 'What makes you, you', type: 'long', req: true, label: 'What are you passionate about outside work?', hint: 'Travel, sport, music, art, food, nature, community, anything at all. Write as much or as little as you like.' },
    { k: 'What makes you, you: more', type: 'long', label: 'A little deeper', hint: 'Something you could talk about for hours, something people are surprised to learn about you, a passion you’d pursue unpaid, three words friends use for you, or the greatest influence on who you are.' },
  ] },
  { n: '05', t: 'Your inner compass', f: [
    { k: 'Inner compass', type: 'long', req: true, label: 'Which values guide you?', hint: 'Up to five, in your own words. For example: integrity, curiosity, family, courage.' },
    { k: 'Inner compass: more', type: 'long', label: 'A little deeper', hint: 'Which value is non-negotiable? How do you define success? What gets you up in the morning? What do you turn to when a decision is hard?' },
  ] },
  { n: '06', t: 'Your mentorship superpowers', sub: 'Pick up to five.', f: [
    { k: 'Superpowers', type: 'many', req: true, max: 5, label: 'Where you can help most', groups: [
      ['Career exploration', ['Discovering interests', 'Understanding industries', 'Choosing a degree', 'Non-traditional paths', 'Career uncertainty', 'Strengths and transferable skills']],
      ['Career readiness', ['CV', 'Interviews', 'Internship applications', 'Job search', 'Personal branding or LinkedIn', 'Networking', 'Workplace etiquette', 'University to work']],
      ['Personal development', ['Confidence', 'Communication', 'Public speaking or storytelling', 'Decision-making', 'Goal setting', 'Time management', 'Resilience', 'Self-doubt', 'Leadership', 'Emotional intelligence']],
      ['Life and global', ['Studying abroad', 'International careers', 'Cultural differences', 'Independence', 'Managing expectations', 'Purpose and passion', 'Balancing personal and professional']],
      ['Entrepreneurship', ['Business idea', 'Starting a business', 'Start-up ecosystem', 'Creative problem-solving', 'Calculated risks']],
    ] },
    { k: 'One skill or mindset', type: 'long', label: 'If you could help a student develop just one skill or mindset, what would it be and why?' },
  ] },
  { n: '07', t: 'What’s your mentoring vibe?', sub: 'Pick up to three.', f: [
    { k: 'Vibe', type: 'many', max: 3, label: 'Your mentoring vibe', opts: ['Cheerleader', 'Challenger', 'Listener', 'Strategist', 'Storyteller', 'Connector', 'Coach', 'Accountability Partner', 'Explorer', 'Straight Talker'],
      notes: { Cheerleader: 'You encourage', Challenger: 'You push past the comfort zone', Listener: 'You give a safe space', Strategist: 'You make plans', Storyteller: 'You share real-life lessons', Connector: 'You open doors to people and opportunities', Coach: 'You ask guiding questions', Explorer: 'You spark curiosity', 'Straight Talker': 'You give direct feedback' } },
    { k: 'Structured to flexible', type: 'scale', ends: ['Structured', 'Flexible'] },
    { k: 'Direct to gentle', type: 'scale', ends: ['Direct feedback', 'Gentle encouragement'] },
    { k: 'Practical to reflective', type: 'scale', ends: ['Practical', 'Reflective'] },
    { k: 'Goals to exploring', type: 'scale', ends: ['Goal-focused', 'Exploring'] },
    { k: 'Advice to questions', type: 'scale', ends: ['Giving advice', 'Asking guiding questions'] },
    { k: 'Formal to casual', type: 'scale', ends: ['Formal', 'Casual'] },
  ] },
  { n: '08', t: 'Your ideal mentorship match', f: [
    { k: 'Ideal student', type: 'many', req: true, alone: 'No preference', label: 'I enjoy mentoring a student who is…', sub: 'Tick all that apply.', opts: ['Unsure about future', 'Curious about paths', 'Clear goals, unsure how', 'Preparing for first internship or job', 'Considering abroad', 'Into entrepreneurship', 'Building confidence', 'Not seeing own potential', 'Wants new perspective', 'Personal development', 'Highly ambitious', 'Interested in my field', 'In a transition', 'On a path like mine', 'Open to something new', 'No preference'] },
    { k: 'Student stage', type: 'text', label: 'Preferred student stage', ui: 'many', alone: 'No preference', opts: ['High school students, 16 to 18', 'University students', 'Finished school, deciding what’s next', 'No preference'] },
    { k: 'Outside my field', type: 'one', label: 'Are you comfortable mentoring students interested in fields outside yours?', opts: ['Yes', 'No', 'Maybe'] },
    { k: 'Different backgrounds', type: 'one', label: 'Are you comfortable mentoring students from backgrounds different from yours?', opts: ['Yes', 'No', 'Maybe'] },
    { k: 'Topics to avoid', type: 'long', label: 'Any topics you’d rather not discuss?' },
    { k: 'Qualities in a mentee', type: 'long', label: 'What qualities do you value in a mentee?' },
  ] },
  { n: '09', t: 'Let’s make it work', f: [
    { k: 'Mentoring languages', type: 'text', label: 'Which language or languages would you mentor in?', ui: 'picks', list: 'languages', create: true },
    { k: 'Format', type: 'one', req: true, label: 'Format', opts: ['Virtual', 'In person', 'Hybrid'] },
    { k: 'Session length', type: 'one', label: 'Session length', opts: ['30 min', '45 min', '60 min'] },
    { k: 'Frequency', type: 'text', label: 'How often could you meet?', ui: 'one', opts: ['Weekly', 'Every two weeks', 'Monthly', 'Flexible'] },
    { k: 'Days and times', type: 'long', req: true, label: 'Which days and times usually suit you?', ui: 'grid' },
    { k: 'Time zone', type: 'text', req: true, label: 'Your time zone', ui: 'pick', list: 'zones' },
    { k: 'Duration', type: 'text', label: 'How long would you like a mentorship to last?', ui: 'one', opts: ['1 month', '3 months', '6 months', '12 months', 'Open-ended'] },
    { k: 'Number of students', type: 'int', min: 1, max: 50, label: 'How many students could you mentor at a time?' },
    { k: 'One-to-one or group', type: 'one', label: 'One-to-one or group?', opts: ['One-to-one', 'Group', 'Either'] },
    { k: 'Communication channels', type: 'long', label: 'How would you like to keep in touch?', ui: 'many', opts: ['Email', 'WhatsApp', 'LinkedIn', 'Video call', 'Phone call', 'Other'], otherBox: 'Which other way?' },
    { k: 'Contact between sessions', type: 'one', label: 'Happy for students to contact you between sessions?', opts: ['Yes', 'No'] },
    { k: 'Start date', type: 'date', label: 'When could you start?' },
  ] },
];

/* How each section is split into short pages: a page is one topic, one screen. [title (when not the first question), keys]. */
var YS_PAGES = [
  [{ t: 'About you and your work', k: ['Full name', 'Email', 'Job title', 'Organisation', 'Industry'] },
    { t: 'Where you live', k: ['Country and city', 'Country of origin', 'Languages'] },
    { t: 'Your studies', k: ['Education', 'University or college', 'Field of study'] },
    { t: 'Your expertise', k: ['Expertise', 'Years of experience', 'Past industries', 'Explain to a 15-year-old'] }],
  [{ k: ['Road', 'Road, other'] }, { k: ['Road, deeper'] }],
  [{ k: ['Plot twists', 'Plot twists, other'] }, { k: ['Plot twists, deeper', 'Consent: plot twists used for matching'] }],
  [{ k: ['What makes you, you', 'What makes you, you: more'] }],
  [{ k: ['Inner compass', 'Inner compass: more'] }],
  [{ k: ['Superpowers'] }, { k: ['One skill or mindset'] }],
  [{ k: ['Vibe'] }, { t: 'Your mentoring style', sub: 'Move each one towards what sounds like you.', k: ['Structured to flexible', 'Direct to gentle', 'Practical to reflective', 'Goals to exploring', 'Advice to questions', 'Formal to casual'] }],
  [{ k: ['Ideal student', 'Student stage'] }, { k: ['Outside my field'] }, { k: ['Different backgrounds'] }, { t: 'Topics and qualities', k: ['Topics to avoid', 'Qualities in a mentee'] }],
  [{ k: ['Mentoring languages'] }, { k: ['Format'] }, { k: ['Session length'] },
    { k: ['Frequency'] },
    { t: 'When you’re free', k: ['Days and times', 'Time zone'] },
    { k: ['Duration'] },
    { t: 'How many at a time', k: ['Number of students', 'One-to-one or group'] },
    { k: ['Communication channels'] },
    { t: 'Staying in touch', k: ['Contact between sessions', 'Start date'] }],
];

const StoryView = (h) => {
  const { esc, ic, fld } = h;
  const KEY = 'unsh-your-story';
  const SENT_KEY = 'unsh-your-story-sent';
  const LINE = 200;
  const LONG = 3000;
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/; // the same rule as the other forms and the server
  const COUNT = YS_SECTIONS.length; // 9
  const REVIEW = COUNT + 1;
  const DONE = COUNT + 2;
  const ALL = YS_SECTIONS.flatMap((s) => s.f);
  const byKey = Object.fromEntries(ALL.map((f) => [f.k, f]));
  const optsOf = (f) => f.opts || f.groups.flatMap((g) => g[1]);
  const idOf = (k) => `ys${ALL.findIndex((f) => f.k === k)}`;
  const opt = '<span class="f-opt">(optional)</span>';
  const pagesOf = (i) => YS_PAGES[i - 1] || [];
  const pageFields = (i, p) => ((pagesOf(i)[p] || { k: [] }).k).map((k) => byKey[k]);
  const lastPage = (i) => pagesOf(i).length - 1;
  // A page with one question that has a few fixed answers: tap one and it moves on.
  // How a field is answered on screen (ui) can differ from what is sent (type): a list picked on screen is sent as plain text.
  const kind = (f) => f.ui || f.type;
  const isTap = (fs) => fs.length === 1 && kind(fs[0]) === 'one';
  const sendsText = (f) => f.type === 'text' || f.type === 'long';
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const TIMES = ['morning', 'afternoon', 'evening'];
  // Today's offset of a time zone, e.g. UTC+5:30 (summer time included). Null where the browser cannot say.
  const offsetOf = (z, now) => {
    try {
      const n = new Intl.DateTimeFormat('en-US', { timeZone: z, timeZoneName: 'shortOffset' }).formatToParts(now).find((x) => x.type === 'timeZoneName').value;
      const m = /^GMT(?:([+-])(\d{1,2})(?::(\d{2}))?)?$/.exec(n);
      if (!m) return null;
      const sign = m[1] === '-' ? -1 : 1; const hh = Number(m[2] || 0); const mm = Number(m[3] || 0);
      return { label: `UTC${sign < 0 ? '-' : '+'}${hh}${mm ? `:${String(mm).padStart(2, '0')}` : ''}`, mins: sign * (hh * 60 + mm) };
    } catch (e) { return null; }
  };
  let zoneCache = null;
  const zoneOpts = () => {
    if (zoneCache) return zoneCache;
    const now = new Date();
    zoneCache = (window.YS_ZONES || []).map((z) => {
      const o = offsetOf(z, now);
      const nice = z.replace(/_/g, ' ');
      const city = nice.split('/').pop();
      return { v: o ? `${nice} (${o.label})` : nice, t: o ? `${city} (${o.label})` : city, also: `${nice} ${o ? o.label : ''}`, m: o ? o.mins : 0 };
    }).sort((a, b) => a.m - b.m || a.t.localeCompare(b.t));
    return zoneCache;
  };
  // The options of a list: v = saved and sent, t = shown, also = other words that find it ("UK", "Turkey").
  const listOf = (f) => {
    if (f.list === 'zones') return zoneOpts();
    if (f.list === 'countries' || kind(f) === 'place') return (window.YS_COUNTRIES || []).map((c) => ({ v: c, t: c, also: (window.YS_COUNTRY_ALSO || {})[c] || '' }));
    return ((f.list === 'languages' ? window.YS_LANGUAGES : window.YS_INDUSTRIES) || []).map((x) => ({ v: x, t: x, also: '' }));
  };
  const sameZone = (a, b) => String(a).split(' (')[0] === String(b).split(' (')[0];
  const findOpt = (f, list, v) => list.find((o) => o.v === v) || (f.list === 'zones' ? list.find((o) => sameZone(o.v, v)) : null);
  const splitList = (v) => String(v || '').split(', ').map((x) => x.trim()).filter(Boolean);
  // "City, Country": the last part is the country when it is on the list; otherwise all of it stays in the city box.
  const splitPlace = (v) => {
    const t = String(v || '').trim();
    const at = t.lastIndexOf(', ');
    const c = at >= 0 ? t.slice(at + 2) : t;
    return at >= 0 && (window.YS_COUNTRIES || []).includes(c) ? [t.slice(0, at), c] : [t, ''];
  };
  // Multi-pick limits: an answer sent as one line (200 characters on the server) holds up to 6 short picks.
  const capOf = (f) => (f.type === 'text' ? 30 : 60);
  const maxOf = (f) => (f.type === 'text' ? 6 : 12);
  // An answer typed before the list existed that does not read as a list stays whole until something is picked.
  const keepWhole = (f, v) => { const parts = splitList(v); return parts.length > maxOf(f) || parts.some((x) => x.length > capOf(f)); };
  const cleanBit = (x) => String(x || '').replace(/[,;]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
  // Chips kept and sent as text: in the list's own order, "Other" with its words ("Email, Other: Signal").
  const textOf = (f, list, other = '') => f.opts.filter((o) => list.includes(o)).map((o) => (o === 'Other' && f.otherBox && cleanBit(other) ? `Other: ${cleanBit(other)}` : o)).join(', ');
  // Read chips back from that text; null when the text was typed before the chips existed.
  const manyOf = (f, v) => {
    if (Array.isArray(v)) return { list: v, other: '' };
    if (!v) return { list: [], other: '' };
    const t = `, ${v}, `;
    const list = f.opts.filter((o) => t.includes(`, ${o}, `) || (o === 'Other' && f.otherBox && t.includes(', Other: ')));
    const m = f.otherBox && /, Other: (.*?), $/.exec(t);
    const other = m ? m[1] : '';
    return textOf(f, list, other) === v ? { list, other } : null;
  };
  const gridOf = (v) => {
    const out = {};
    const okAll = String(v || '').split('; ').filter(Boolean).every((part) => {
      const m = /^(\w+): (.+)$/.exec(part);
      if (!m || !DAYS.includes(m[1])) return false;
      const ts = m[2].split(', ');
      if (!ts.every((x) => TIMES.includes(x))) return false;
      out[m[1]] = ts;
      return true;
    });
    return okAll ? out : null;
  };
  const gridText = (sel) => DAYS.filter((d) => sel[d] && sel[d].length).map((d) => `${d}: ${TIMES.filter((x) => sel[d].includes(x)).join(', ')}`).join('; ');
  // What is sent and shown for an answer.
  const sendOf = (f) => { const v = ys.a[f.k]; return Array.isArray(v) && sendsText(f) ? textOf(f, v) : v; };
  // Time left, in step with the welcome's "10 to 12 minutes": each kind of question weighs what it takes to answer.
  const WEIGH = { email: 10, text: 15, long: 45, int: 8, date: 10, many: 30, one: 4, scale: 5, bool: 3, pick: 6, picks: 8, place: 12, select: 4, grid: 10 };
  const PAGE_LIST = YS_PAGES.flatMap((ps, s) => ps.map((pg, p) => ({ i: s + 1, p, w: pg.k.reduce((n, k) => n + (byKey[k].ui === 'many' ? 6 : WEIGH[kind(byKey[k])]), 0) })));
  const TOTAL_W = PAGE_LIST.reduce((n, x) => n + x.w, 0);
  const minsLeft = () => { const at = PAGE_LIST.findIndex((x) => x.i === ys.i && x.p === ys.p); const w = PAGE_LIST.slice(Math.max(at, 0)).reduce((n, x) => n + x.w, 0); return Math.max(1, Math.round((11 * w) / TOTAL_W)); };

  const uuid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (crypto.getRandomValues(new Uint8Array(1))[0] & 15); return (c === 'x' ? r : (r & 3) | 8).toString(16); }));
  // Your time zone, filled in for you (you can change it).
  const myZone = () => {
    try {
      let name = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      name = (window.YS_ZONE_OLD || {})[name] || name;
      const hit = name && zoneOpts().find((o) => sameZone(o.v, name.replace(/_/g, ' ')));
      if (hit) return hit.v;
      const off = -new Date().getTimezoneOffset();
      const utc = `UTC${off >= 0 ? '+' : '-'}${Math.floor(Math.abs(off) / 60)}${Math.abs(off) % 60 ? `:${String(Math.abs(off) % 60).padStart(2, '0')}` : ''}`;
      return name ? `${name.replace(/_/g, ' ')} (${utc})` : utc;
    } catch (e) { return ''; }
  };
  const fresh = () => ({ i: 0, p: 0, resume: 1, resumeP: 0, a: {}, id: uuid(), startedAt: 0, back: false, err: '', bad: [], sending: false, server: {} });
  // Kept on this device so a refresh or a closed tab loses nothing; cleared once sent.
  const load = () => {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (d && d.a && typeof d.a === 'object') return { ...fresh(), a: d.a, id: d.id || uuid(), startedAt: d.startedAt || 0, resume: Math.min(Math.max(Number(d.i) || 1, 1), REVIEW), resumeP: Math.max(Number(d.p) || 0, 0) };
    } catch (e) { /* storage blocked or broken: start fresh */ }
    return fresh();
  };
  const save = () => { if (ys.i >= 1 && ys.i <= REVIEW) { ys.resume = ys.i; ys.resumeP = ys.i <= COUNT ? ys.p : 0; } try { localStorage.setItem(KEY, JSON.stringify({ a: ys.a, id: ys.id, startedAt: ys.startedAt, i: ys.resume, p: ys.resumeP })); } catch (e) { /* kept for this visit only */ } };
  const forget = () => { try { localStorage.removeItem(KEY); } catch (e) { /* nothing to clear */ } };
  let ys = load();
  let askReset = false; // "Start again" pressed: ask before erasing
  const started = () => Object.keys(ys.a).length > 0;

  /* ---------- Drawing ---------- */
  const label = (f) => (f.asTitle ? `<span class="sr">${esc(f.label)}</span>` : `${esc(f.label)}${f.req ? '' : ` ${opt}`}`);
  const fieldHtml = (f) => {
    const id = idOf(f.k);
    const hidden = off(f);
    const wrap = (html) => `<div class="ys-f" data-k="${esc(f.k)}"${hidden ? ' hidden' : ''}>${html}</div>`;
    if (!f.ui && f.type === 'text') return wrap(fld(id, label(f), 'text', `maxlength="${LINE}" autocomplete="${f.ac || 'off'}"`, f.hint ? esc(f.hint) : ''));
    if (!f.ui && f.type === 'long') return wrap(fld(id, label(f), 'textarea', `maxlength="${LONG}" rows="2"`, f.hint ? esc(f.hint) : ''));
    if (f.type === 'email') return wrap(fld(id, label(f), 'email', 'maxlength="200" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false"', f.hint ? esc(f.hint) : ''));
    if (f.type === 'int') return wrap(fld(id, label(f), 'number', `inputmode="numeric" min="${f.min}" max="${f.max}" step="1"`));
    if (f.type === 'date') return wrap(fld(id, label(f), 'date', ''));
    if (f.type === 'bool') {
      return wrap(`<div class="fld"><label class="check"><input type="checkbox" id="${id}"${f.hint ? ` aria-describedby="${id}-h"` : ''}><span>${esc(f.label)}</span></label>${f.hint ? `<small id="${id}-h" class="ys-under">${esc(f.hint)}</small>` : ''}<p class="err" id="${id}-e" role="alert"></p></div>`);
    }
    if (f.type === 'scale') {
      return wrap(`<div class="ys-scale"><label for="${id}" class="sr">${esc(f.ends[0])} to ${esc(f.ends[1])}</label>
        <input type="range" id="${id}" min="1" max="5" step="1" value="3" aria-valuetext="3 of 5, in the middle">
        <div class="ys-ends" aria-hidden="true"><span>${esc(f.ends[0])}</span><span>${esc(f.ends[1])}</span></div></div>`);
    }
    const k = kind(f);
    const v = ys.a[f.k];
    const was = (old) => (old ? `<p class="ys-was" id="${id}-w">You wrote earlier: “${esc(String(old).slice(0, 200))}”. Choose below to replace it.</p>` : '');
    const choose = '<option value="">Choose one</option>';
    const optHtml = (o) => `<option value="${esc(o.v)}"${o.also ? ` data-also="${esc(o.also)}"` : ''}>${esc(o.t)}</option>`;
    if (k === 'select') {
      return wrap(`<div class="fld"><label for="${id}">${label(f)}</label><select id="${id}" aria-describedby="${id}-e">${choose}${f.opts.map((o) => `<option>${esc(o)}</option>`).join('')}</select>${f.otherBox ? `<div class="fld ys-otherf" hidden><label for="${id}-o" class="f-sub">${esc(f.otherBox)}</label><input id="${id}-o" class="ys-other" type="text" maxlength="60"></div>` : ''}<p class="err" id="${id}-e" role="alert"></p></div>`);
    }
    if (k === 'pick' || k === 'picks') {
      const many = k === 'picks';
      const old = many && v && keepWhole(f, v);
      return wrap(`<div class="fld ys-pickf"><label for="${id}">${label(f)}</label>${old ? was(v) : ''}<select id="${id}" class="ys-pick" data-pick="${many ? 'many' : 'one'}"${many ? ' multiple' : ''}${old ? ' data-keep="1"' : ''} aria-describedby="${id}-e">${many ? '' : choose}${listOf(f).map(optHtml).join('')}</select><p class="err" id="${id}-e" role="alert"></p>${f.sugg ? `<div class="ys-sugg" id="${id}-s" role="group" aria-label="Suggestions"></div>` : ''}</div>`);
    }
    if (k === 'place') {
      return wrap(`<fieldset class="fld ys-place" id="${id}" aria-describedby="${id}-e"><legend>${label(f)}</legend><div class="ys-two">
        <div class="fld ys-pickf"><label class="f-sub" for="${id}-c">Country</label><select id="${id}-c" class="ys-pick" data-pick="one" autocomplete="country-name">${choose}${listOf(f).map(optHtml).join('')}</select></div>
        <div class="fld"><label class="f-sub" for="${id}-t">City</label><input id="${id}-t" class="ys-city" type="text" maxlength="100" autocomplete="address-level2"></div></div><p class="err" id="${id}-e" role="alert"></p></fieldset>`);
    }
    if (k === 'grid') {
      const sel = gridOf(v);
      return wrap(`<fieldset class="fld ys-grid" id="${id}" aria-describedby="${id}-e"><legend>${label(f)}</legend>${sel ? '' : was(v)}<div class="ys-gt">
        <span aria-hidden="true"></span>${TIMES.map((x) => `<span class="ys-gh" aria-hidden="true">${x[0].toUpperCase()}${x.slice(1)}</span>`).join('')}
        ${DAYS.map((d) => `<span class="ys-gd" aria-hidden="true">${d.slice(0, 3)}</span>${TIMES.map((x) => `<button class="ys-cell" type="button" data-d="${d}" data-t="${x}" aria-pressed="false" aria-label="${d} ${x}">${ic('check')}</button>`).join('')}`).join('')}
      </div><p class="err" id="${id}-e" role="alert"></p></fieldset>`);
    }
    const oldOne = k === 'one' && v && !f.opts.includes(v) ? was(v) : '';
    const oldMany = k === 'many' && sendsText(f) && typeof v === 'string' && v && !manyOf(f, v) ? was(v) : '';
    const lim = f.max ? `Up to ${f.max === 5 ? 'five' : 'three'}` : '';
    if (k === 'one' && f.tap) {
      return wrap(`<fieldset class="fld ys-tap" id="${id}" aria-describedby="${id}-e"><legend class="sr">${esc(f.label)}</legend>${oldOne}<div class="opts">${f.opts.map((o, k) => `<button class="opt" type="button" data-v="${esc(o)}" aria-pressed="false"><span>${esc(o)}</span><span class="rd" aria-hidden="true"></span></button>`).join('')}</div><p class="err" id="${id}-e" role="alert"></p></fieldset>`);
    }
    if (k === 'one') {
      return wrap(`<fieldset class="fld" id="${id}" aria-describedby="${id}-e"><legend>${label(f)}</legend>${oldOne}<div class="ys-radios">${f.opts.map((o) => `<label class="tick ys-radio"><input type="radio" name="${id}" value="${esc(o)}"><span>${esc(o)}</span><span class="rd" aria-hidden="true"></span></label>`).join('')}</div><p class="err" id="${id}-e" role="alert"></p></fieldset>`);
    }
    // many: tap cards, grouped for superpowers
    const tick = (o) => `<button class="tick" type="button" data-v="${esc(o)}" aria-pressed="false"><span>${esc(o)}${f.notes && f.notes[o] ? `<small>${esc(f.notes[o])}</small>` : ''}</span><span class="box" aria-hidden="true">${ic('check')}</span></button>`;
    const grid = f.groups
      ? f.groups.map(([g, os]) => `<p class="ys-group">${esc(g)}</p><div class="ticks-grid">${os.map(tick).join('')}</div>`).join('')
      : `<div class="ticks-grid">${f.opts.map(tick).join('')}</div>`;
    return wrap(`<fieldset class="fld ys-many" id="${id}" data-max="${f.max || 0}" aria-describedby="${id}-c ${id}-e"><legend>${label(f)}</legend>
      ${f.sub ? `<small>${esc(f.sub)}</small>` : ''}${oldMany}<p class="err" id="${id}-e" role="alert"></p>${grid}${f.otherBox ? `<div class="fld ys-otherf" hidden><label for="${id}-o" class="f-sub">${esc(f.otherBox)}</label><input id="${id}-o" class="ys-other" type="text" maxlength="60"></div>` : ''}${f.max ? '' : `<p class="ys-count num" id="${id}-c" aria-live="polite">${lim}</p>`}</fieldset>`);
  };

  const top = (back) => `<div class="auth-top mf-top"><a class="mark" href="#home" aria-label="UN/SH home">UN<span>/</span>SH</a><a class="link back" href="#${esc(back)}">${ic('close')}Exit</a></div>`;
  // Dots evenly spaced, one per section; the line moves a step on every page, and after the last dot it runs on to the end (the check page).
  const atPage = () => (ys.i > COUNT ? 1 : (ys.i - 1 + ys.p / (lastPage(ys.i) + 1)) / COUNT);
  const DOT_AT = YS_SECTIONS.map((_, k) => k / COUNT);
  let shownP = 0; // where the line was, so it can grow from there
  const dots = () => `<div class="mf-route ys-route" id="ysRoute" aria-hidden="true" style="--p:${shownP.toFixed(4)}">${YS_SECTIONS.map((s, k) => `<i style="--x:${DOT_AT[k].toFixed(4)}" class="${k + 1 < ys.i || ys.i > COUNT ? 'is-done' : k + 1 === ys.i ? 'is-now' : ''}"></i>`).join('')}</div>`;

  const welcome = () => `<div class="ys-hero">
      <p class="mf-kicker">For mentors</p>
      <h1 id="qtext" tabindex="-1">Your Story, Their Next Chapter</h1>
      <p class="lead">You are so much more than your job title. Help us get to know the person behind the professional, so we can connect you with students who could benefit most from your unique journey. There are no right or wrong answers.</p>
      <ul class="ys-facts"><li>${ic('clock')}About 10 to 12 minutes</li><li>${ic('check')}9 short sections</li><li>${ic('shield')}Your answers are saved on this device until you send them</li></ul>
      <div class="ys-start">${started()
    ? (askReset
      ? `<p class="ys-ask" role="alert">Erase all your answers and start again? This cannot be undone.</p><div class="ys-ask-act"><button class="btn btn-primary" type="button" id="ysResetNo">Keep my answers</button><button class="btn btn-quiet" type="button" id="ysResetYes">Erase and start again</button></div>`
      : `<button class="btn btn-primary mf-go" type="button" id="ysGo">Continue where you left off ${ic('arrow')}</button><button class="link-btn" type="button" id="ysReset">Start again</button>`)
    : `<button class="btn btn-primary mf-go" type="button" id="ysGo">Start ${ic('arrow')}</button>`}</div>
      <p class="ys-small">Your answers go to the UN/SH team, who use them to match you with students.</p></div>`;

  // The fields on the current page, with the page's own title: a page without one is titled by its first question.
  const onPage = () => {
    const pg = pagesOf(ys.i)[ys.p];
    const fs = pageFields(ys.i, ys.p).map((f) => ({ ...f }));
    if (!pg.t) fs[0].asTitle = true;
    if (isTap(fs)) fs[0].tap = true;
    return { title: pg.t || fs[0].label, fs, opt: !pg.t && !fs[0].req };
  };
  const section = () => {
    const s = YS_SECTIONS[ys.i - 1];
    const { title, fs, opt: optional } = onPage();
    const n = lastPage(ys.i) + 1;
    const tap = isTap(fs);
    const max = fs.find((f) => f.type === 'many' && f.max);
    const answered = tap && filled(fs[0].k);
    const go = ys.back ? 'Back to your answers' : tap && !answered && !fs[0].req ? 'Skip' : ys.i === COUNT && ys.p === n - 1 ? 'Check your answers' : 'Continue';
    const pg = pagesOf(ys.i)[ys.p];
    const parts = ys.p === 0 && s.sub ? [s.sub] : [];
    if (optional && !/optional/i.test(parts.join(' '))) parts.push(parts.length ? 'Optional.' : 'Optional');
    const sub = pg.sub || parts.join(' ');
    return `<div class="mf-bar"><button class="mf-back" type="button" id="ysBack">${ic('left')}Back</button><span class="ys-where"><span class="ys-left" id="ysLeft">About ${minsLeft()} min left</span><span class="num">${ys.i} of ${COUNT}</span></span></div>
      ${dots()}
      <div class="q-in"><div class="ys-head q-head"><p class="ys-kick">${esc(s.t)}${n > 1 ? ` · ${ys.p + 1} of ${n}` : ''}</p><h1 id="qtext" tabindex="-1"><span class="sr">Section ${ys.i} of ${COUNT}${n > 1 ? `, page ${ys.p + 1} of ${n}` : ''}: </span>${esc(title)}</h1>${sub ? `<p class="q-sub">${esc(sub)}</p>` : ''}</div>
      <div class="form ys-form">${fs.map(fieldHtml).join('')}</div>
      <div class="mf-act">${max ? '<p class="err ys-limit" id="ysLimit" role="alert"></p>' : ''}<div class="ys-go">${max ? `<p class="ys-count num" id="${idOf(max.k)}-c" aria-live="polite"></p>` : ''}<button class="btn ${go === 'Skip' ? 'btn-quiet' : 'btn-primary'} mf-go" type="button" id="ysNext"${tap && fs[0].req && !answered && !ys.back ? ' hidden' : ''}>${go}</button></div>${ys.back && ys.p < n - 1 ? '<button class="link-btn" type="button" id="ysMore">Next page</button>' : ''}</div><span class="mf-end" aria-hidden="true"></span></div>`;
  };

  // A short line per section for the check page.
  const shown = (k) => { const v = sendOf(byKey[k]); return Array.isArray(v) ? v.join(', ') : v === true ? 'Yes' : String(v ?? ''); };
  const summary = (s) => {
    const bits = s.f.filter((f) => f.type !== 'scale' && f.type !== 'bool' && filled(f.k) && !off(f))
      .map((f) => shown(f.k)).filter(Boolean);
    const scales = s.f.filter((f) => f.type === 'scale' && filled(f.k)).length;
    const text = bits.join(' · ');
    if (s.n === '03' && plotHeld()) return `${esc(text.length > 110 ? `${text.slice(0, 107)}…` : text)} · <i>Not sent, as the permission is not ticked</i>`;
    return text ? esc(text.length > 160 ? `${text.slice(0, 157)}…` : text) + (scales ? ' · style set' : '') : scales ? 'Style set' : '<i>Nothing yet</i>';
  };
  // Marked when the server refused something, or an answer is missing (a draft saved before a question was added).
  const needsLook = (n) => !checkSection(n); // problem() includes a server refusal until that answer is changed, so a fixed section loses its mark
  const review = () => `<div class="mf-bar"><button class="mf-back" type="button" id="ysBack">${ic('left')}Back</button><span class="num">Last step</span></div>
    ${dots()}
    <div class="q-in"><div class="ys-head"><h1 id="qtext" tabindex="-1">Check your answers</h1><p class="q-sub">Change anything you like, then send your story.</p></div>
      ${ys.err ? `<div class="ys-alert" role="alert">${ys.err}</div>` : ''}
      <ol class="ys-review">${YS_SECTIONS.map((s, k) => `<li${needsLook(k + 1) ? ' class="is-bad"' : ''}><div><b><span class="num">${s.n}</span> ${esc(s.t)}</b>${needsLook(k + 1) ? '<span class="ys-flag">Needs a look</span>' : ''}<p>${summary(s)}</p></div><button class="btn btn-quiet btn-sm" type="button" data-edit="${k + 1}" aria-label="Change ${esc(s.t)}">Change</button></li>`).join('')}</ol>
      <div class="fld"><label class="check"><input type="checkbox" id="ysOk"${ys.a['Consent: used for matching'] ? ' checked' : ''}><span>I agree that UN/SH may keep these answers and use them to match me with students.</span></label><p class="err" id="ysOk-e" role="alert"></p></div>
      <div class="ys-hp" aria-hidden="true"><label for="ysHp">Leave this empty</label><input id="ysHp" name="ys-trap-x" type="text" tabindex="-1" autocomplete="off" data-1p-ignore data-lpignore="true"></div>
      <div class="mf-act"><button class="btn btn-primary mf-go" type="button" id="ysSend"${ys.sending ? ' disabled' : ''}>${ys.sending ? 'Sending…' : `Send my story ${ic('arrow')}`}</button></div><span class="mf-end" aria-hidden="true"></span></div>`;

  const doneView = () => `<div class="ys-hero" role="status"><svg class="done-mark" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/><path d="M15 27l7 7 15-15"/></svg>
    <h1 id="qtext" tabindex="-1">Thank you${ys.name ? `, ${esc(ys.name)}` : ''}.</h1>
    <p class="lead">Your story is with the UN/SH team. We read every answer before matching you with students. There is nothing else you need to do.</p>
    <div class="actions"><a class="btn btn-primary" href="#for-mentors">Back to For mentors</a><a class="btn btn-quiet" href="#home">Go to the home page</a></div></div>`;

  const body = () => (ys.i === 0 ? welcome() : ys.i <= COUNT ? section() : ys.i === REVIEW ? review() : doneView());
  const page = (back) => { askReset = false; return pageHtml(back); }; // arriving afresh closes a Start again question left open
  const pageHtml = (back) => `<section class="mf ys">${top(back || 'for-mentors')}<div class="mf-col ys-col" id="ysBox">${body()}</div></section>`;

  /* ---------- Answers ---------- */
  const filled = (k) => { const v = ys.a[k]; return !(v === undefined || v === null || v === '' || v === false || (Array.isArray(v) && !v.length)); };
  const box = () => document.getElementById('ysBox');
  // Put saved answers back into the fields on screen.
  const fillIn = () => {
    if (ys.i < 1 || ys.i > COUNT) return;
    pageFields(ys.i, ys.p).forEach((f) => {
      const id = idOf(f.k);
      // Never ask twice: the time zone comes from the device, and the languages you mentor in start as the ones you speak.
      if (f.k === 'Time zone' && ys.a[f.k] === undefined) ys.a[f.k] = myZone();
      if (f.k === 'Mentoring languages' && ys.a[f.k] === undefined && filled('Languages')) ys.a[f.k] = ys.a.Languages;
      let v = ys.a[f.k];
      const k = kind(f);
      if (k === 'many') {
        const m = sendsText(f) ? manyOf(f, v) || { list: [], other: '' } : { list: v || [], other: '' };
        document.querySelectorAll(`#${id} .tick`).forEach((b) => b.setAttribute('aria-pressed', String(m.list.includes(b.dataset.v))));
        if (f.otherBox) { const o = document.getElementById(`${id}-o`); o.value = m.other; o.parentElement.hidden = !m.list.includes('Other'); }
        countMany(f);
      } else if (k === 'grid') {
        const sel = gridOf(v) || {};
        document.querySelectorAll(`#${id} .ys-cell`).forEach((b) => b.setAttribute('aria-pressed', String((sel[b.dataset.d] || []).includes(b.dataset.t))));
      } else if (k === 'select' || k === 'pick' || k === 'picks' || k === 'place') {
        const [city, country] = k === 'place' ? splitPlace(v) : ['', ''];
        const el = document.getElementById(k === 'place' ? `${id}-c` : id);
        const otherOf = k === 'select' && f.otherBox && /^Other(: |$)/.test(v || '') ? String(v).replace(/^Other:? ?/, '') : null;
        const want = k === 'picks' ? (el.dataset.keep ? [] : splitList(v)) : k === 'place' ? (country ? [country] : []) : otherOf !== null ? ['Other'] : v ? [String(v)] : [];
        const list = k === 'select' ? f.opts.map((o) => ({ v: o })) : listOf(f);
        // An answer typed before the list existed stays, as its own option.
        const vals = want.map((w) => { const hit = k === 'select' ? list.find((o) => o.v === w) : findOpt(f, list, w); if (hit) return hit.v; const o = document.createElement('option'); o.value = w; o.textContent = w; el.appendChild(o); return w; });
        [...el.options].forEach((o) => { o.selected = vals.includes(o.value); });
        if (k === 'pick' && vals[0] && vals[0] !== v) ys.a[f.k] = vals[0]; // a time zone saved in another season gets today's offset
        if (k === 'picks') el.dataset.order = JSON.stringify(vals);
        if (k === 'place') document.getElementById(`${id}-t`).value = city;
        if (k === 'select' && f.otherBox) { const o = document.getElementById(`${id}-o`); o.value = otherOf || ''; o.parentElement.hidden = el.value !== 'Other'; }
      } else if (k === 'one') {
        document.querySelectorAll(`#${id} input`).forEach((r) => { r.checked = r.value === v; });
        document.querySelectorAll(`#${id} .opt`).forEach((b) => { const on = b.dataset.v === v; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); });
      } else if (k === 'bool') {
        document.getElementById(id).checked = v === true;
      } else if (f.type === 'scale') {
        const el = document.getElementById(id);
        el.value = String(v || 3);
        sayScale(el, f);
      } else {
        const el = document.getElementById(id);
        el.value = ys.a[f.k] ?? '';
        if (f.type === 'long') grow(el);
      }
    });
  };
  const grow = (t) => { t.style.height = 'auto'; t.style.height = `${Math.min(t.scrollHeight + 2, 320)}px`; };
  const sayScale = (el, f) => {
    const n = Number(el.value);
    el.setAttribute('aria-valuetext', n === 3 ? '3 of 5, in the middle' : `${n} of 5, closer to ${n < 3 ? f.ends[0] : f.ends[1]}`);
  };
  const countMany = (f) => {
    const n = (ys.a[f.k] || []).length;
    const c = document.getElementById(`${idOf(f.k)}-c`);
    if (c && f.max) c.textContent = `${n} of ${f.max} picked`;
  };
  // Read what is on screen into the answers.
  const readIn = () => {
    if (ys.i < 1 || ys.i > COUNT) return;
    pageFields(ys.i, ys.p).forEach((f) => {
      const k = kind(f);
      const id = idOf(f.k);
      if (k === 'many' && f.otherBox) { const o = document.getElementById(`${id}-o`); const m = manyOf(f, ys.a[f.k]); if (o && m) ys.a[f.k] = textOf(f, m.list, o.value); return; }
      if (k === 'place') {
        const c = document.getElementById(`${id}-c`); const t = document.getElementById(`${id}-t`);
        // "City, Country"; with no city yet it is ", Country", so a lone city is never read back as a country.
        const city = t.value.replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
        if (c && t) ys.a[f.k] = c.value ? `${city}, ${c.value}` : city;
        return;
      }
      const el = document.getElementById(id);
      if (!el || k === 'many' || k === 'one' || k === 'grid') return;
      if (k === 'picks') {
        const vals = el.tomselect ? el.tomselect.getValue() : [...el.selectedOptions].map((o) => o.value);
        if (el.dataset.keep && !vals.length) return; // the earlier typed answer stays until something is picked
        delete el.dataset.keep;
        const note = document.getElementById(`${id}-w`); if (note) note.remove();
        ys.a[f.k] = vals.join(', ');
        return;
      }
      if (k === 'select' && f.otherBox && el.value === 'Other') { const x = cleanBit(document.getElementById(`${id}-o`).value); ys.a[f.k] = x ? `Other: ${x}` : 'Other'; return; }
      if (f.type === 'bool') ys.a[f.k] = el.checked;
      else if (f.type === 'scale') ys.a[f.k] = Number(el.value);
      else ys.a[f.k] = el.value;
    });
    save();
  };

  /* ---------- Checks (the server checks the same again) ---------- */
  const setErr = (id, msg) => {
    const el = document.getElementById(id);
    const e = document.getElementById(`${id}-e`);
    if (!el || !e) return !msg;
    e.textContent = msg;
    if (el.tagName === 'FIELDSET') el.classList.toggle('is-bad', Boolean(msg));
    else el.setAttribute('aria-invalid', String(Boolean(msg)));
    return !msg;
  };
  const problem = (f) => {
    const v = ys.a[f.k];
    const blank = typeof v === 'string' ? !v.replace(/[\u0000-\u001F\u007F]/g, '').trim() : !filled(f.k);
    if (f.type === 'scale') return '';
    const el = document.getElementById(idOf(f.k));
    if (f.type === 'int' && el && el.validity && el.validity.badInput) return `Enter a whole number from ${f.min} to ${f.max}.`;
    if (off(f)) return '';
    if (f.type === 'bool') return ''; // a permission tick is a choice, never a gate
    if (kind(f) === 'place' && f.req) {
      const [city, country] = splitPlace(v);
      if (!country || !city) return !country && !city ? 'Choose your country and add your city.' : !country ? 'Choose your country from the list.' : 'Add your city.';
    }
    if (blank) return f.req ? f.need || (['many', 'one', 'grid', 'picks'].includes(kind(f)) ? 'Choose at least one.' : kind(f) === 'pick' ? 'Choose one from the list.' : 'Please fill this in.') : '';
    if (kind(f) === 'many' && f.max && v.length > f.max) return `Pick up to ${f.max === 5 ? 'five' : 'three'}.`;
    if (f.type === 'int') { const n = Number(v); if (!/^\d+$/.test(String(v).trim()) || n < f.min || n > f.max) return `Enter a whole number from ${f.min} to ${f.max}.`; }
    if (f.type === 'date' && (!/^\d{4}-\d{2}-\d{2}$/.test(v) || +v.slice(0, 4) < 2020 || +v.slice(0, 4) > 2040 || Number.isNaN(Date.parse(v)))) return 'Enter a date between 2020 and 2040.';
    if (f.type === 'email' && !EMAIL.test(String(v).trim())) return 'Enter an email like name@example.com.';
    if (f.type === 'text' && String(sendOf(f)).trim().length > LINE) return `Keep this under ${LINE} characters.`;
    if (f.type === 'long' && String(sendOf(f)).trim().length > LONG) return `Keep this under ${LONG} characters.`;
    // The server's checks run again on send; an answer it refused is marked here until it is changed.
    const sv = ys.server[f.k];
    if (sv) return { email: 'Enter an email like name@example.com.', too_long: 'This answer is too long.', too_many: 'Too many picked.', number: 'Enter a whole number in the range shown.', date: 'Enter a real date.', required: 'Please fill this in.' }[sv] || 'Please check this answer.';
    return '';
  };
  // Section 3's permission tick shows only once something in the section is shared; unticked, the section is not sent.
  const PLOT_OK = 'Consent: plot twists used for matching';
  const PLOT = ['Plot twists', 'Plot twists, other', 'Plot twists, deeper'];
  const off = (f) => Boolean((f.showIf && !(ys.a[f.showIf[0]] || []).includes(f.showIf[1])) || (f.k === PLOT_OK && !plotShared()));
  const plotHeld = () => plotShared() && ys.a[PLOT_OK] !== true;
  const syncPlot = () => { const w = box() && box().querySelector(`.ys-f[data-k="${CSS.escape(PLOT_OK)}"]`); if (w) w.hidden = !plotShared(); };
  const said = (k) => filled(k) && !(typeof ys.a[k] === 'string' && !ys.a[k].trim()); // spaces alone are not sharing
  const plotShared = () => ['Plot twists', 'Plot twists, deeper'].some(said) || ((ys.a['Plot twists'] || []).includes('Other') && said('Plot twists, other'));
  const checkSection = (n) => YS_SECTIONS[n - 1].f.every((f) => !problem(f));
  // The first page of a section with something to fix (the first page when all is well).
  const badPage = (n) => Math.max(0, pagesOf(n).findIndex((pg) => pg.k.some((k) => problem(byKey[k]))));
  const showErrors = () => {
    let first = null;
    pageFields(ys.i, ys.p).forEach((f) => { const msg = problem(f); setErr(idOf(f.k), msg); if (msg && !first) first = f; });
    if (first) {
      const id = idOf(first.k);
      const el = document.getElementById(id);
      // A list gets the focus without opening, so the first tap on it opens it (instead of closing a list that popped up).
      const focusOf = (x) => {
        const ts = x && x.tomselect;
        if (!ts) return x;
        const was = ts.settings.openOnFocus;
        ts.settings.openOnFocus = false;
        setTimeout(() => { ts.settings.openOnFocus = was; }, 60);
        return ts.control_input;
      };
      let target;
      if (kind(first) === 'place') { const c = document.getElementById(`${id}-c`); target = focusOf(c.value ? document.getElementById(`${id}-t`) : c); }
      else target = el.tagName === 'FIELDSET' ? el.querySelector('button, input') : focusOf(el);
      { const fb = el.closest('.ys-f'); fb.scrollIntoView({ block: fb.offsetHeight > window.innerHeight * 0.55 ? 'start' : 'center', behavior: 'instant' }); } // a tall list starts at the top, with its message
      if (target) target.focus({ preventScroll: true });
    }
    return !first;
  };

  // What is sent: only Airtable's fields, only answers that count.
  const payload = () => {
    const out = {};
    ALL.forEach((f) => {
      if (!filled(f.k) && f.type !== 'bool') return;
      if (off(f)) return;
      let v = sendOf(f);
      if (f.type === 'bool') { if (v === true) out[f.k] = true; return; }
      if (f.type === 'int') v = Number(v);
      if (typeof v === 'string') v = v.trim();
      if (v === '') return;
      out[f.k] = v;
    });
    if (!plotShared()) delete out[PLOT_OK];
    else if (plotHeld()) [...PLOT, PLOT_OK].forEach((k) => delete out[k]); // no permission: none of it is sent
    // The matching consent is asked on the check page, not in a section.
    if (ys.a['Consent: used for matching'] === true) out['Consent: used for matching'] = true;
    return out;
  };

  /* ---------- Searchable lists: Tom Select 2.7.0 (vendor/, Apache-2.0), loaded only for this questionnaire ---------- */
  // Plain drop-downs are drawn first and work on their own; the library turns them into search boxes once it arrives.
  const VENDOR = 'vendor/tom-select-2.7.0/';
  let tsLoad = null;
  const loadLists = () => {
    if (window.TomSelect) return Promise.resolve(true);
    if (!tsLoad) {
      tsLoad = new Promise((res) => {
        const css = document.createElement('link');
        css.rel = 'stylesheet'; css.href = `${VENDOR}tom-select.min.css`;
        document.head.prepend(css);
        const js = document.createElement('script');
        js.src = `${VENDOR}tom-select.popular.min.js`;
        js.onload = () => res(Boolean(window.TomSelect));
        js.onerror = () => res(false);
        document.head.appendChild(js);
      });
    }
    return tsLoad;
  };
  // Languages: a few one-tap suggestions, the device's own languages first.
  const SUGG = ['English', 'Mandarin Chinese', 'Spanish', 'Hindi', 'Arabic', 'French'];
  const sugg = () => {
    document.querySelectorAll('#ysBox .ys-sugg').forEach((sb) => {
      const sel = sb.parentElement.querySelector('select.ys-pick');
      const chosen = sel.tomselect ? sel.tomselect.getValue() : [...sel.selectedOptions].map((o) => o.value);
      const dev = [...(navigator.languages || [navigator.language || ''])].map((c) => (window.YS_LANG_CODE || {})[String(c).toLowerCase().split('-')[0]]).filter(Boolean);
      const list = [...new Set([...dev, ...SUGG])].filter((x) => !chosen.includes(x)).slice(0, 3); // three fit two rows on a phone
      sb.innerHTML = list.length ? `<span aria-hidden="true">Suggestions</span>${list.map((x) => `<button type="button" data-v="${esc(x)}" aria-label="Add ${esc(x)}"><span aria-hidden="true">+</span> ${esc(x)}</button>`).join('')}` : '';
    });
  };
  // Phones: an open list moves its box up, so the list is not hidden behind the keyboard or the Continue bar.
  const roomFor = (ts) => {
    if (window.innerWidth > 600) return;
    const r = ts.wrapper.getBoundingClientRect();
    const bar = document.querySelector('#ysBox .mf-act');
    if ((bar ? bar.getBoundingClientRect().top : window.innerHeight) - r.bottom >= 240) return;
    document.body.classList.add('ys-listing');
    window.scrollBy({ top: r.top - 84, behavior: 'instant' });
  };
  // Search order: a word that is exactly what you typed ("UK"), then names starting with it, then a word inside starting
  // with it ("ch" finds Mandarin Chinese), then anywhere; ties keep the list's own order (cities biggest first). Accents ignored.
  const plain = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const rankBy = (search) => {
    const q = plain(search).trim();
    return (item) => {
      if (!q) return 1;
      let best = 0;
      [item.text, item.also].forEach((v) => {
        const t = plain(v);
        const i = t.indexOf(q);
        if (i < 0) return;
        const word = new RegExp(`(^|[\\s(/-])${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[\\s)/-])`).test(t);
        const s = word ? 4 : i === 0 ? 3 : /[\s(/-]/.test(t[i - 1]) ? 2 : 1;
        if (s > best) best = s;
      });
      return best;
    };
  };
  const SORT = [{ field: '$score', direction: 'desc' }, { field: '$order', direction: 'asc' }];
  // City: once a country is chosen, a search over that country's towns (GeoNames, 15,000+ people, biggest first).
  // A town not on the list is added in your own words, also when you just type it and move on.
  const CITY = new Map();
  const cityList = (country) => {
    const code = (window.YS_CITY_CODE || {})[country];
    if (!code) return Promise.resolve([]);
    if (!CITY.has(code)) CITY.set(code, fetch(`cities/${code}.json`).then((r) => (r.ok ? r.json() : Promise.reject())).catch(() => { CITY.delete(code); return []; }));
    return CITY.get(code);
  };
  const cityLoad = (ts, country) => {
    const ph = country ? 'Type to search' : 'Choose your country first';
    ts.settings.placeholder = ph; ts.control_input.placeholder = ph;
    cityList(country).then((list) => {
      if (!document.body.contains(ts.input)) return;
      ts.addOptions(list.map((x) => { const [t, a] = String(x).split('|'); return { value: t, text: t, also: a || '' }; }));
      if (ts.isOpen) ts.refreshOptions(false);
    });
  };
  const cityBox = (f, csel) => {
    const id = idOf(f.k);
    const inp = document.getElementById(`${id}-t`);
    if (!inp || inp.tagName !== 'INPUT') return;
    const cur = inp.value.trim();
    const s = document.createElement('select');
    s.id = inp.id; s.setAttribute('autocomplete', 'address-level2');
    s.appendChild(new Option('', ''));
    if (cur) s.appendChild(new Option(cur, cur, true, true));
    inp.replaceWith(s);
    const ts = new window.TomSelect(s, {
      maxItems: 1, maxOptions: 60, persist: false, closeAfterSelect: true, refreshThrottle: 0,
      create: (input) => { const v = cleanBit(input).slice(0, 60).trim(); return v ? { value: v, text: v } : false; },
      createOnBlur: true,
      searchField: ['text', 'also'], score: rankBy, sortField: SORT,
      placeholder: 'Type to search',
      render: { option_create: (d, e) => `<div class="create">Add “${e(d.input)}”</div>`, no_results: () => '<div class="no-results">Type your town and press Enter.</div>' },
      onItemAdd: () => { ts.pickedAt = performance.now(); },
      onDropdownOpen: () => roomFor(ts),
      onDropdownClose: () => document.body.classList.remove('ys-listing'),
      onChange: () => { delete ys.server[f.k]; readIn(); if (!problem(f)) setErr(id, ''); },
    });
    lateGuard(ts);
    ts.control_input.setAttribute('aria-describedby', `${id}-e`);
    cityLoad(ts, csel.value);
  };
  const lateGuard = (ts) => {
    // Tom Select finishes a focus on a timer; if an answer was picked before that timer ran (a quick tap on a slow phone),
    // the timer would open the list again over the page. Skip that one late reopen, nothing else.
    const lateFocus = ts.onFocus;
    ts.hook('before', 'focus', () => { ts.focusAt = performance.now(); });
    ts.hook('instead', 'onFocus', (e) => {
      if (!e && (ts.pickedAt || -1) >= (ts.focusAt || 0)) { ts.isFocused = true; ts.refreshState(); return; }
      lateFocus.call(ts, e);
    });
  };
  const enhance = () => {
    sugg();
    const sels = [...document.querySelectorAll('#ysBox select.ys-pick')].filter((x) => !x.tomselect);
    if (!sels.length) return;
    loadLists().then((ready) => {
      if (!ready) return;
      sels.forEach((sel) => {
        if (!document.body.contains(sel) || sel.tomselect) return;
        const f = byKey[sel.closest('.ys-f').dataset.k];
        const many = sel.dataset.pick === 'many';
        const ts = new window.TomSelect(sel, {
          maxOptions: null,
          maxItems: many ? maxOf(f) : 1,
          create: f.create ? (input) => { const v = cleanBit(input).slice(0, capOf(f)).trim(); return v ? { value: v, text: v } : false; } : false,
          createOnBlur: false,
          persist: false,
          plugins: many ? ['remove_button'] : [],
          searchField: ['text', 'also'], score: rankBy, sortField: SORT, // "UK" finds United Kingdom before Ukraine
          refreshThrottle: 0, // short lists: filter on every key, so a quick Enter picks what you typed
          closeAfterSelect: true,
          hideSelected: many,
          placeholder: 'Type to search',
          render: {
            option_create: (d, e) => `<div class="create">Add “${e(d.input)}”</div>`,
            no_results: () => '<div class="no-results">Not on the list. Check the spelling.</div>',
          },
          onItemAdd: () => { ts.pickedAt = performance.now(); },
          onDropdownOpen: () => roomFor(ts),
          onDropdownClose: () => document.body.classList.remove('ys-listing'),
          onChange: () => {
            // A new country clears the city, so the two always match, and brings that country's towns.
            if (kind(f) === 'place') { const c = document.getElementById(`${idOf(f.k)}-t`); if (c && c.tomselect) { c.tomselect.clear(true); c.tomselect.clearOptions(); cityLoad(c.tomselect, sel.value); } }
            delete ys.server[f.k]; readIn(); if (!problem(f)) setErr(kind(f) === 'place' ? idOf(f.k) : sel.id, ''); sugg();
          },
        });
        lateGuard(ts);
        // Errors are read out from the box people actually type in.
        ts.control_input.setAttribute('aria-describedby', `${idOf(f.k)}-e`);
        if (kind(f) === 'place') cityBox(f, sel);
        if (many && sel.dataset.order) { try { ts.setValue(JSON.parse(sel.dataset.order), true); } catch (e) { /* keep the list order */ } }
      });
    });
  };

  /* ---------- Moving ---------- */
  const draw = (focus = true) => {
    const b = box();
    if (!b) return;
    b.innerHTML = body();
    b.dataset.step = ys.i === 0 ? 'welcome' : ys.i <= COUNT ? `s${ys.i}p${ys.p + 1}` : ys.i === REVIEW ? 'review' : 'done';
    document.body.classList.remove('ys-listing');
    fillIn();
    enhance();
    const route = document.getElementById('ysRoute');
    const to = atPage();
    if (route) requestAnimationFrame(() => requestAnimationFrame(() => route.style.setProperty('--p', to.toFixed(4))));
    shownP = to;
    h.watchBar(b.querySelector('.mf-end'));
    if (focus) { h.jumpTo(0); const q = document.getElementById('qtext'); if (q) q.focus({ preventScroll: true }); }
  };
  const goTo = (i, p = 0) => { readIn(); ys.i = i; ys.p = p; save(); draw(); };
  const next = () => {
    readIn();
    if (!showErrors()) return;
    if (ys.back) { ys.back = false; goTo(REVIEW); return; }
    if (ys.p < lastPage(ys.i)) { goTo(ys.i, ys.p + 1); return; }
    if (ys.i === COUNT) { goTo(REVIEW); return; }
    goTo(ys.i + 1, 0);
  };
  const back = () => {
    if (ys.i === REVIEW) { goTo(COUNT, lastPage(COUNT)); return; }
    // Changing a section from the check page: Back moves within it, and from its first page returns to the check page.
    if (ys.back) { readIn(); if (ys.p > 0) goTo(ys.i, ys.p - 1); else { ys.back = false; goTo(REVIEW); } return; }
    readIn();
    if (ys.p > 0) { goTo(ys.i, ys.p - 1); return; }
    if (ys.i > 1) { goTo(ys.i - 1, lastPage(ys.i - 1)); return; }
    goTo(0);
  };
  // Tap one answer: it is marked, then the next page opens by itself.
  let tapping = 0;
  let drawnAt = 0;
  const tapOne = (btn) => {
    // One tap per page: a second tap while moving on, or one landing just after the next page opened by a tap, is ignored.
    if (tapping || Date.now() - drawnAt < 400) return;
    const fs = btn.closest('fieldset');
    const f = ALL[Number(fs.id.slice(2))];
    ys.a[f.k] = btn.dataset.v;
    delete ys.server[f.k];
    setErr(fs.id, '');
    fs.querySelectorAll('.opt').forEach((x) => { const on = x === btn; x.setAttribute('aria-pressed', String(on)); x.classList.toggle('on', on); });
    save();
    const go = () => { tapping = 0; if (document.body.contains(btn)) { next(); drawnAt = Date.now(); } }; // left the page meanwhile: stay put
    tapping = setTimeout(go, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260);
  };

  const send = async () => {
    if (ys.sending) return;
    ys.a['Consent: used for matching'] = document.getElementById('ysOk').checked;
    save();
    if (!ys.a['Consent: used for matching']) { document.getElementById('ysOk-e').textContent = 'Tick the box to send your story.'; document.getElementById('ysOk').focus(); return; }
    document.getElementById('ysOk-e').textContent = '';
    // Every section must pass its checks before sending; the first one that does not opens.
    const bad = YS_SECTIONS.map((s, k) => k + 1).filter((n) => !checkSection(n));
    if (bad.length) { ys.i = bad[0]; ys.p = badPage(bad[0]); ys.back = true; save(); draw(); showErrors(); return; }
    ys.sending = true; ys.err = ''; ys.bad = [];
    const btn = document.getElementById('ysSend');
    btn.disabled = true; btn.textContent = 'Sending…';
    const hp = document.getElementById('ysHp').value;
    let r = null;
    try {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 20000);
      r = await fetch('/api/your-story', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: payload(), hp, t: Date.now() - (ys.startedAt || Date.now()), id: ys.id }), signal: ctl.signal });
      clearTimeout(timer);
    } catch (e) { r = null; }
    let j = {};
    try { j = r ? await r.json() : {}; } catch (e) { j = {}; }
    ys.sending = false;
    if (r && r.ok && j.ok) {
      ys.name = String(ys.a['Full name'] || '').trim().split(/\s+/)[0] || '';
      forget();
      try { sessionStorage.setItem(SENT_KEY, ys.name); } catch (e) { /* fine */ }
      const name = ys.name;
      ys = { ...fresh(), i: DONE, name };
      draw();
      return;
    }
    if (r && r.status === 400 && j.error === 'invalid' && Array.isArray(j.fields)) {
      ys.server = j.codes && typeof j.codes === 'object' ? j.codes : Object.fromEntries(j.fields.map((k) => [k, 'check']));
      ys.bad = [...new Set(j.fields.map((k) => YS_SECTIONS.findIndex((s) => s.f.some((f) => f.k === k)) + 1).filter((n) => n > 0))];
      ys.err = 'Some answers need another look. The sections to check are marked below.';
    } else if (r && r.status === 429) {
      ys.err = 'Too many stories were sent from this connection. Your answers are still here: please try again in an hour.';
    } else {
      ys.err = 'We couldn’t send your story just now. Your answers are still here, so please try again in a moment.';
    }
    draw(false);
    const alert = box().querySelector('.ys-alert');
    if (alert) { alert.setAttribute('tabindex', '-1'); alert.focus(); }
  };

  const bind = () => {
    // After a send, a refresh shows the thank-you once more instead of an empty start.
    if (ys.i === 0 && !started()) {
      try { const n = sessionStorage.getItem(SENT_KEY); if (n !== null) { ys = { ...fresh(), i: DONE, name: n }; sessionStorage.removeItem(SENT_KEY); draw(false); } } catch (e) { /* fine */ }
    }
    fillIn();
    enhance();
    loadLists(); // fetched early, so the lists are ready by the first page that needs them
    h.watchBar(box().querySelector('.mf-end'));
    const b = box();
    b.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('#ysGo')) { if (!ys.startedAt) ys.startedAt = Date.now(); if (started()) goTo(ys.resume, ys.resume <= COUNT ? Math.min(ys.resumeP, lastPage(ys.resume)) : 0); else goTo(1); return; }
      // Start again asks first (on the page, not a pop-up); the safe choice has the focus.
      if (t.closest('#ysReset')) { askReset = true; draw(); document.getElementById('ysResetNo').focus(); return; }
      if (t.closest('#ysResetNo')) { askReset = false; draw(); document.getElementById('ysReset').focus(); return; }
      if (t.closest('#ysResetYes')) { askReset = false; forget(); ys = fresh(); draw(); document.getElementById('ysGo').focus(); return; }
      if (t.closest('#ysBack')) { clearTimeout(tapping); tapping = 0; back(); return; }
      if (t.closest('#ysNext')) { clearTimeout(tapping); tapping = 0; next(); return; }
      if (t.closest('#ysMore')) { readIn(); if (showErrors()) goTo(ys.i, ys.p + 1); return; }
      const op = t.closest('.ys-tap .opt');
      if (op) { tapOne(op); return; }
      if (t.closest('#ysSend')) { send(); return; }
      const ed = t.closest('[data-edit]');
      if (ed) { const n = Number(ed.dataset.edit); ys.back = true; ys.err = ''; goTo(n, badPage(n)); if (needsLook(n)) showErrors(); return; } // a marked section opens with its messages showing
      const sg = t.closest('.ys-sugg button');
      if (sg) {
        const sel = sg.closest('.fld').querySelector('select.ys-pick');
        if (sel.tomselect) sel.tomselect.addItem(sg.dataset.v);
        else { [...sel.options].forEach((o) => { if (o.value === sg.dataset.v) o.selected = true; }); readIn(); sugg(); }
        return;
      }
      const cell = t.closest('.ys-cell');
      if (cell) {
        const fs = cell.closest('fieldset');
        const f = ALL[Number(fs.id.slice(2))];
        const sel = gridOf(ys.a[f.k]) || {};
        const was = sel[cell.dataset.d] || [];
        sel[cell.dataset.d] = was.includes(cell.dataset.t) ? was.filter((x) => x !== cell.dataset.t) : [...was, cell.dataset.t];
        ys.a[f.k] = gridText(sel);
        cell.setAttribute('aria-pressed', String(sel[cell.dataset.d].includes(cell.dataset.t)));
        const note = document.getElementById(`${fs.id}-w`);
        if (note) note.remove();
        delete ys.server[f.k];
        if (!problem(f)) setErr(fs.id, '');
        save();
        return;
      }
      const tk = t.closest('.ys-many .tick');
      if (tk) {
        const fs = tk.closest('fieldset');
        const f = ALL[Number(fs.id.slice(2))];
        const asText = sendsText(f);
        const otherIn = f.otherBox ? document.getElementById(`${fs.id}-o`) : null;
        let list = asText ? (manyOf(f, ys.a[f.k]) || { list: [] }).list : ys.a[f.k] || [];
        { const note = document.getElementById(`${fs.id}-w`); if (note) note.remove(); }
        const v = tk.dataset.v;
        if (list.includes(v)) list = list.filter((x) => x !== v);
        else if (f.alone && v === f.alone) list = [v];
        else {
          if (f.max && list.length >= f.max) { const lim = document.getElementById('ysLimit'); if (lim) lim.textContent = `You can pick up to ${f.max}. Untick one to choose another.`; setErr(fs.id, `You can pick up to ${f.max === 5 ? 'five' : 'three'}. Untick one to choose another.`); return; }
          list = [...list.filter((x) => x !== f.alone), v];
        }
        ys.a[f.k] = asText ? textOf(f, list, otherIn ? otherIn.value : '') : list;
        delete ys.server[f.k];
        { const lim = document.getElementById('ysLimit'); if (lim) lim.textContent = ''; }
        fs.querySelectorAll('.tick').forEach((x) => x.setAttribute('aria-pressed', String(list.includes(x.dataset.v))));
        countMany(f);
        if (!problem(f)) setErr(fs.id, '');
        // "Other" opens its own box.
        if (f.other) { const o = b.querySelector(`.ys-f[data-k="${CSS.escape(f.other)}"]`); if (o) o.hidden = !list.includes('Other'); }
        if (otherIn) { otherIn.parentElement.hidden = !list.includes('Other'); if (v === 'Other' && list.includes('Other')) otherIn.focus(); }
        save();
      }
    });
    b.addEventListener('change', (e) => {
      const t = e.target;
      if (t.type === 'radio') { const f = ALL[Number(t.name.slice(2))]; ys.a[f.k] = t.value; delete ys.server[f.k]; setErr(t.name, ''); save(); return; }
      if (t.id === 'ysOk') { ys.a['Consent: used for matching'] = t.checked; if (t.checked) document.getElementById('ysOk-e').textContent = ''; save(); return; }
      readIn();
      if (/^ys\d+-c$/.test(t.id)) { const fc = ALL[Number(t.id.slice(2, -2))]; if (fc && document.getElementById(`${idOf(fc.k)}-e`)?.textContent) setErr(idOf(fc.k), problem(fc)); return; }
      const f = ALL[Number((t.id || '').slice(2))];
      if (f && f.otherBox && kind(f) === 'select') { const o = document.getElementById(`${t.id}-o`); o.parentElement.hidden = t.value !== 'Other'; if (t.value === 'Other') o.focus(); }
      // A shown message follows the answer: cleared when fixed, reworded when half fixed (country picked, city still missing). Typed boxes do this on input.
      if (f && t.type !== 'text' && t.type !== 'email' && t.type !== 'number' && t.tagName !== 'TEXTAREA' && t.getAttribute('aria-invalid') === 'true') setErr(t.id, problem(f));
    });
    b.addEventListener('input', (e) => {
      const t = e.target;
      if (t.tagName === 'TEXTAREA') grow(t);
      if (t.type === 'range') { const f = ALL[Number(t.id.slice(2))]; sayScale(t, f); }
      // A fixed answer loses its message while typing, not on blur: a message vanishing on blur moves Continue away from the tap that caused the blur.
      if (/^ys\d+$/.test(t.id)) { const f = ALL[Number(t.id.slice(2))]; if (f) delete ys.server[f.k]; readIn(); syncPlot(); if (f && t.getAttribute('aria-invalid') === 'true' && !problem(f)) setErr(t.id, ''); }
      // The city box and an "Other" box save as you type too.
      if (/^ys\d+-[to]$/.test(t.id)) { const f = ALL[Number(t.id.slice(2).split('-')[0])]; delete ys.server[f.k]; readIn(); if (t.id.endsWith('-t') && !problem(f)) setErr(idOf(f.k), ''); }
    });
  };

  return { page, bind, title: 'Your Story, Their Next Chapter', _fields: ALL, _optsOf: optsOf, _byKey: byKey };
};
