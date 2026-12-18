// "Your Story, Their Next Chapter" (request #9): Jessie's role model questionnaire, sections 1 to 9 as she shared them.
// One section per screen, answers kept on this device until sent, then saved to Airtable by /api/your-story.
// Field names and options must match api/_lib/story.js and the Airtable table (a test compares them).

/* The questions. [Airtable field, kind, label, options] ; kinds: text, long, int, date, many, one, scale, bool. */
var YS_SECTIONS = [
  { n: '01', t: 'Let’s start with the basics', f: [
    { k: 'Full name', type: 'text', req: true, label: 'Full name', ac: 'name' },
    { k: 'Job title', type: 'text', req: true, label: 'Current job title', ac: 'organization-title' },
    { k: 'Organisation', type: 'text', label: 'Company or organisation', ac: 'organization' },
    { k: 'Industry', type: 'text', req: true, label: 'Industry' },
    { k: 'Country and city', type: 'text', req: true, label: 'Country and city where you live' },
    { k: 'Country of origin', type: 'text', label: 'Country of origin' },
    { k: 'Languages', type: 'text', req: true, label: 'Languages you speak' },
    { k: 'Years of experience', type: 'int', min: 0, max: 70, label: 'Years of professional experience' },
    { k: 'Education', type: 'text', label: 'Educational background' },
    { k: 'University or college', type: 'text', label: 'University or college' },
    { k: 'Field of study', type: 'text', label: 'Field of study' },
    { k: 'Expertise', type: 'long', req: true, label: 'Your areas of professional expertise' },
    { k: 'Past industries', type: 'long', label: 'Industries you have worked in before' },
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
    { k: 'Consent: plot twists used for matching', type: 'bool', label: 'I’m happy for UN/SH to use what I share in this section to match me with students.', hint: 'Only needed if you share something here.' },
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
    { k: 'Student stage', type: 'text', label: 'Preferred student stage' },
    { k: 'Outside my field', type: 'one', label: 'Are you comfortable mentoring students interested in fields outside yours?', opts: ['Yes', 'No', 'Maybe'] },
    { k: 'Different backgrounds', type: 'one', label: 'Are you comfortable mentoring students from backgrounds different from yours?', opts: ['Yes', 'No', 'Maybe'] },
    { k: 'Topics to avoid', type: 'long', label: 'Any topics you’d rather not discuss?' },
    { k: 'Qualities in a mentee', type: 'long', label: 'What qualities do you value in a mentee?' },
  ] },
  { n: '09', t: 'Let’s make it work', f: [
    { k: 'Mentoring languages', type: 'text', label: 'Which language or languages would you mentor in?' },
    { k: 'Format', type: 'one', req: true, label: 'Format', opts: ['Virtual', 'In person', 'Hybrid'] },
    { k: 'Session length', type: 'one', label: 'Session length', opts: ['30 min', '45 min', '60 min'] },
    { k: 'Frequency', type: 'text', label: 'How often could you meet?' },
    { k: 'Days and times', type: 'long', req: true, label: 'Which days and times usually suit you?' },
    { k: 'Time zone', type: 'text', req: true, label: 'Your time zone' },
    { k: 'Duration', type: 'text', label: 'How long would you like a mentorship to last?' },
    { k: 'Number of students', type: 'int', min: 1, max: 50, label: 'How many students could you mentor at a time?' },
    { k: 'One-to-one or group', type: 'one', label: 'One-to-one or group?', opts: ['One-to-one', 'Group', 'Either'] },
    { k: 'Communication channels', type: 'long', label: 'How would you like to keep in touch?' },
    { k: 'Contact between sessions', type: 'one', label: 'Happy for students to contact you between sessions?', opts: ['Yes', 'No'] },
    { k: 'Start date', type: 'date', label: 'When could you start?' },
  ] },
];

/* How each section is split into short pages: a page is one topic, one screen. [title (when not the first question), keys]. */
var YS_PAGES = [
  [{ t: 'About your work', k: ['Full name', 'Job title', 'Organisation', 'Industry', 'Years of experience'] },
    { t: 'Where you live', k: ['Country and city', 'Country of origin', 'Languages'] },
    { t: 'Your studies', k: ['Education', 'University or college', 'Field of study'] },
    { t: 'Your expertise', k: ['Expertise', 'Past industries', 'Explain to a 15-year-old'] }],
  [{ k: ['Road', 'Road, other'] }, { k: ['Road, deeper'] }],
  [{ k: ['Plot twists', 'Plot twists, other'] }, { k: ['Plot twists, deeper', 'Consent: plot twists used for matching'] }],
  [{ k: ['What makes you, you', 'What makes you, you: more'] }],
  [{ k: ['Inner compass', 'Inner compass: more'] }],
  [{ k: ['Superpowers'] }, { k: ['One skill or mindset'] }],
  [{ k: ['Vibe'] }, { t: 'Your mentoring style', sub: 'Move each one towards what sounds like you.', k: ['Structured to flexible', 'Direct to gentle', 'Practical to reflective', 'Goals to exploring', 'Advice to questions', 'Formal to casual'] }],
  [{ k: ['Ideal student', 'Student stage'] }, { k: ['Outside my field'] }, { k: ['Different backgrounds'] }, { t: 'Topics and qualities', k: ['Topics to avoid', 'Qualities in a mentee'] }],
  [{ k: ['Mentoring languages'] }, { k: ['Format'] }, { k: ['Session length'] },
    { t: 'When you’re free', k: ['Frequency', 'Days and times', 'Time zone'] },
    { t: 'How long and how many', k: ['Duration', 'Number of students', 'One-to-one or group'] },
    { t: 'Staying in touch', k: ['Communication channels', 'Contact between sessions', 'Start date'] }],
];

const StoryView = (h) => {
  const { esc, ic, fld } = h;
  const KEY = 'unsh-your-story';
  const SENT_KEY = 'unsh-your-story-sent';
  const LINE = 200;
  const LONG = 3000;
  const COUNT = YS_SECTIONS.length; // 9
  const REVIEW = COUNT + 1;
  const DONE = COUNT + 2;
  const ALL = YS_SECTIONS.flatMap((s) => s.f);
  const byKey = Object.fromEntries(ALL.map((f) => [f.k, f]));
  const optsOf = (f) => f.opts || f.groups.flatMap((g) => g[1]);
  const idOf = (k) => `ys${ALL.findIndex((f) => f.k === k)}`;
  const opt = '<span class="ys-opt">(optional)</span>';
  const pagesOf = (i) => YS_PAGES[i - 1] || [];
  const pageFields = (i, p) => ((pagesOf(i)[p] || { k: [] }).k).map((k) => byKey[k]);
  const lastPage = (i) => pagesOf(i).length - 1;
  // A page with one question that has a few fixed answers: tap one and it moves on.
  const isTap = (fs) => fs.length === 1 && fs[0].type === 'one';
  // Time left, in step with the welcome's "10 to 12 minutes": each kind of question weighs what it takes to answer.
  const WEIGH = { text: 15, long: 45, int: 8, date: 10, many: 30, one: 4, scale: 5, bool: 3 };
  const PAGE_LIST = YS_PAGES.flatMap((ps, s) => ps.map((pg, p) => ({ i: s + 1, p, w: pg.k.reduce((n, k) => n + WEIGH[byKey[k].type], 0) })));
  const TOTAL_W = PAGE_LIST.reduce((n, x) => n + x.w, 0);
  const minsLeft = () => { const at = PAGE_LIST.findIndex((x) => x.i === ys.i && x.p === ys.p); const w = PAGE_LIST.slice(Math.max(at, 0)).reduce((n, x) => n + x.w, 0); return Math.max(1, Math.round((11 * w) / TOTAL_W)); };

  const uuid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (crypto.getRandomValues(new Uint8Array(1))[0] & 15); return (c === 'x' ? r : (r & 3) | 8).toString(16); }));
  // Your time zone, filled in for you (you can change it).
  const myZone = () => {
    try {
      const name = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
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
  const started = () => Object.keys(ys.a).length > 0;

  /* ---------- Drawing ---------- */
  const label = (f) => (f.asTitle ? `<span class="sr">${esc(f.label)}</span>` : `${esc(f.label)}${f.req ? '' : ` ${opt}`}`);
  const fieldHtml = (f) => {
    const id = idOf(f.k);
    const hidden = f.showIf && !(ys.a[f.showIf[0]] || []).includes(f.showIf[1]);
    const wrap = (html) => `<div class="ys-f" data-k="${esc(f.k)}"${hidden ? ' hidden' : ''}>${html}</div>`;
    if (f.type === 'text') return wrap(fld(id, label(f), 'text', `maxlength="${LINE}" autocomplete="${f.ac || 'off'}"`, f.hint ? esc(f.hint) : ''));
    if (f.type === 'long') return wrap(fld(id, label(f), 'textarea', `maxlength="${LONG}" rows="2"`, f.hint ? esc(f.hint) : ''));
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
    const lim = f.max ? `Up to ${f.max === 5 ? 'five' : 'three'}` : '';
    if (f.type === 'one' && f.tap) {
      return wrap(`<fieldset class="fld ys-tap" id="${id}" aria-describedby="${id}-e"><legend class="sr">${esc(f.label)}</legend><div class="opts">${f.opts.map((o, k) => `<button class="opt" type="button" data-v="${esc(o)}" aria-pressed="false"><span>${esc(o)}</span><span class="rd" aria-hidden="true"></span></button>`).join('')}</div><p class="err" id="${id}-e" role="alert"></p></fieldset>`);
    }
    if (f.type === 'one') {
      return wrap(`<fieldset class="fld" id="${id}" aria-describedby="${id}-e"><legend>${label(f)}</legend><div class="ys-radios">${f.opts.map((o) => `<label class="tick ys-radio"><input type="radio" name="${id}" value="${esc(o)}"><span>${esc(o)}</span><span class="rd" aria-hidden="true"></span></label>`).join('')}</div><p class="err" id="${id}-e" role="alert"></p></fieldset>`);
    }
    // many: tap cards, grouped for superpowers
    const tick = (o) => `<button class="tick" type="button" data-v="${esc(o)}" aria-pressed="false"><span>${esc(o)}${f.notes && f.notes[o] ? `<small>${esc(f.notes[o])}</small>` : ''}</span><span class="box" aria-hidden="true">${ic('check')}</span></button>`;
    const grid = f.groups
      ? f.groups.map(([g, os]) => `<p class="ys-group">${esc(g)}</p><div class="ticks-grid">${os.map(tick).join('')}</div>`).join('')
      : `<div class="ticks-grid">${f.opts.map(tick).join('')}</div>`;
    return wrap(`<fieldset class="fld ys-many" id="${id}" data-max="${f.max || 0}" aria-describedby="${id}-c ${id}-e"><legend>${label(f)}</legend>
      ${f.sub ? `<small>${esc(f.sub)}</small>` : ''}${grid}${f.max ? '' : `<p class="ys-count num" id="${id}-c" aria-live="polite">${lim}</p>`}<p class="err" id="${id}-e" role="alert"></p></fieldset>`);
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
    ? `<button class="btn btn-primary mf-go" type="button" id="ysGo">Continue where you left off ${ic('arrow')}</button><button class="link-btn" type="button" id="ysReset">Start again</button>`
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
  const shown = (k) => { const v = ys.a[k]; return Array.isArray(v) ? v.join(', ') : v === true ? 'Yes' : String(v ?? ''); };
  const summary = (s) => {
    const bits = s.f.filter((f) => f.type !== 'scale' && f.type !== 'bool' && filled(f.k) && !(f.showIf && !(ys.a[f.showIf[0]] || []).includes(f.showIf[1])))
      .map((f) => shown(f.k)).filter(Boolean);
    const scales = s.f.filter((f) => f.type === 'scale' && filled(f.k)).length;
    const text = bits.join(' · ');
    return text ? esc(text.length > 160 ? `${text.slice(0, 157)}…` : text) + (scales ? ' · style set' : '') : scales ? 'Style set' : '<i>Nothing yet</i>';
  };
  const review = () => `<div class="mf-bar"><button class="mf-back" type="button" id="ysBack">${ic('left')}Back</button><span class="num">Last step</span></div>
    ${dots()}
    <div class="q-in"><div class="ys-head"><h1 id="qtext" tabindex="-1">Check your answers</h1><p class="q-sub">Change anything you like, then send your story.</p></div>
      ${ys.err ? `<div class="ys-alert" role="alert">${ys.err}</div>` : ''}
      <ol class="ys-review">${YS_SECTIONS.map((s, k) => `<li${ys.bad.includes(k + 1) ? ' class="is-bad"' : ''}><div><b><span class="num">${s.n}</span> ${esc(s.t)}</b>${ys.bad.includes(k + 1) ? '<span class="ys-flag">Needs a look</span>' : ''}<p>${summary(s)}</p></div><button class="btn btn-quiet btn-sm" type="button" data-edit="${k + 1}" aria-label="Change ${esc(s.t)}">Change</button></li>`).join('')}</ol>
      <div class="fld"><label class="check"><input type="checkbox" id="ysOk"${ys.a['Consent: used for matching'] ? ' checked' : ''}><span>I agree that UN/SH may keep these answers and use them to match me with students.</span></label><p class="err" id="ysOk-e" role="alert"></p></div>
      <div class="ys-hp" aria-hidden="true"><label for="ysHp">Leave this empty</label><input id="ysHp" name="ys-trap-x" type="text" tabindex="-1" autocomplete="off" data-1p-ignore data-lpignore="true"></div>
      <div class="mf-act"><button class="btn btn-primary mf-go" type="button" id="ysSend"${ys.sending ? ' disabled' : ''}>${ys.sending ? 'Sending…' : `Send my story ${ic('arrow')}`}</button></div><span class="mf-end" aria-hidden="true"></span></div>`;

  const doneView = () => `<div class="ys-hero" role="status"><svg class="done-mark" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/><path d="M15 27l7 7 15-15"/></svg>
    <h1 id="qtext" tabindex="-1">Thank you${ys.name ? `, ${esc(ys.name)}` : ''}.</h1>
    <p class="lead">Your story is with the UN/SH team. We read every answer before matching you with students. There is nothing else you need to do.</p>
    <div class="actions"><a class="btn btn-primary" href="#for-mentors">Back to For mentors</a><a class="btn btn-quiet" href="#home">Go to the home page</a></div></div>`;

  const body = () => (ys.i === 0 ? welcome() : ys.i <= COUNT ? section() : ys.i === REVIEW ? review() : doneView());
  const page = (back) => `<section class="mf ys">${top(back || 'for-mentors')}<div class="mf-col ys-col" id="ysBox">${body()}</div></section>`;

  /* ---------- Answers ---------- */
  const filled = (k) => { const v = ys.a[k]; return !(v === undefined || v === null || v === '' || v === false || (Array.isArray(v) && !v.length)); };
  const box = () => document.getElementById('ysBox');
  // Put saved answers back into the fields on screen.
  const fillIn = () => {
    if (ys.i < 1 || ys.i > COUNT) return;
    pageFields(ys.i, ys.p).forEach((f) => {
      const id = idOf(f.k);
      const v = ys.a[f.k];
      if (f.type === 'many') {
        document.querySelectorAll(`#${id} .tick`).forEach((b) => b.setAttribute('aria-pressed', String((v || []).includes(b.dataset.v))));
        countMany(f);
      } else if (f.type === 'one') {
        document.querySelectorAll(`#${id} input`).forEach((r) => { r.checked = r.value === v; });
        document.querySelectorAll(`#${id} .opt`).forEach((b) => { const on = b.dataset.v === v; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); });
      } else if (f.type === 'bool') {
        document.getElementById(id).checked = v === true;
      } else if (f.type === 'scale') {
        const el = document.getElementById(id);
        el.value = String(v || 3);
        sayScale(el, f);
      } else {
        const el = document.getElementById(id);
        if (f.k === 'Time zone' && v === undefined) { ys.a[f.k] = myZone(); }
        // Never ask twice: the languages you mentor in start as the languages you speak.
        if (f.k === 'Mentoring languages' && v === undefined && filled('Languages')) { ys.a[f.k] = ys.a.Languages; }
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
      const el = document.getElementById(idOf(f.k));
      if (!el || f.type === 'many' || f.type === 'one') return;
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
    if (f.showIf && !(ys.a[f.showIf[0]] || []).includes(f.showIf[1])) return '';
    if (f.type === 'bool') {
      if (f.k === 'Consent: plot twists used for matching') return plotShared() && v !== true ? 'Tick this to share these, or leave the section empty.' : '';
      return '';
    }
    if (blank) return f.req ? (f.type === 'many' || f.type === 'one' ? 'Choose at least one.' : 'Please fill this in.') : '';
    if (f.type === 'many' && f.max && v.length > f.max) return `Pick up to ${f.max === 5 ? 'five' : 'three'}.`;
    if (f.type === 'int') { const n = Number(v); if (!/^\d+$/.test(String(v).trim()) || n < f.min || n > f.max) return `Enter a whole number from ${f.min} to ${f.max}.`; }
    if (f.type === 'date' && (!/^\d{4}-\d{2}-\d{2}$/.test(v) || +v.slice(0, 4) < 2020 || +v.slice(0, 4) > 2040 || Number.isNaN(Date.parse(v)))) return 'Enter a date between 2020 and 2040.';
    if (f.type === 'text' && String(v).trim().length > LINE) return `Keep this under ${LINE} characters.`;
    if (f.type === 'long' && String(v).trim().length > LONG) return `Keep this under ${LONG} characters.`;
    // The server's checks run again on send; an answer it refused is marked here until it is changed.
    const sv = ys.server[f.k];
    if (sv) return { too_long: 'This answer is too long.', too_many: 'Too many picked.', number: 'Enter a whole number in the range shown.', date: 'Enter a real date.', required: 'Please fill this in.' }[sv] || 'Please check this answer.';
    return '';
  };
  const plotShared = () => ['Plot twists', 'Plot twists, deeper'].some(filled) || ((ys.a['Plot twists'] || []).includes('Other') && filled('Plot twists, other'));
  const checkSection = (n) => YS_SECTIONS[n - 1].f.every((f) => !problem(f));
  // The first page of a section with something to fix (the first page when all is well).
  const badPage = (n) => Math.max(0, pagesOf(n).findIndex((pg) => pg.k.some((k) => problem(byKey[k]))));
  const showErrors = () => {
    let first = null;
    pageFields(ys.i, ys.p).forEach((f) => { const msg = problem(f); setErr(idOf(f.k), msg); if (msg && !first) first = f; });
    if (first) {
      const el = document.getElementById(idOf(first.k));
      const target = el.tagName === 'FIELDSET' ? el.querySelector('button, input') : el;
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      if (target) target.focus({ preventScroll: true });
    }
    return !first;
  };

  // What is sent: only Airtable's fields, only answers that count.
  const payload = () => {
    const out = {};
    ALL.forEach((f) => {
      if (!filled(f.k) && f.type !== 'bool') return;
      if (f.showIf && !(ys.a[f.showIf[0]] || []).includes(f.showIf[1])) return;
      let v = ys.a[f.k];
      if (f.type === 'bool') { if (v === true) out[f.k] = true; return; }
      if (f.type === 'int') v = Number(v);
      if (typeof v === 'string') v = v.trim();
      if (v === '') return;
      out[f.k] = v;
    });
    if (!plotShared()) delete out['Consent: plot twists used for matching'];
    // The matching consent is asked on the check page, not in a section.
    if (ys.a['Consent: used for matching'] === true) out['Consent: used for matching'] = true;
    return out;
  };

  /* ---------- Moving ---------- */
  const draw = (focus = true) => {
    const b = box();
    if (!b) return;
    b.innerHTML = body();
    b.dataset.step = ys.i === 0 ? 'welcome' : ys.i <= COUNT ? `s${ys.i}p${ys.p + 1}` : ys.i === REVIEW ? 'review' : 'done';
    fillIn();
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
    h.watchBar(box().querySelector('.mf-end'));
    const b = box();
    b.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('#ysGo')) { if (!ys.startedAt) ys.startedAt = Date.now(); if (started()) goTo(ys.resume, ys.resume <= COUNT ? Math.min(ys.resumeP, lastPage(ys.resume)) : 0); else goTo(1); return; }
      if (t.closest('#ysReset')) { forget(); ys = fresh(); draw(); return; }
      if (t.closest('#ysBack')) { clearTimeout(tapping); tapping = 0; back(); return; }
      if (t.closest('#ysNext')) { clearTimeout(tapping); tapping = 0; next(); return; }
      if (t.closest('#ysMore')) { readIn(); if (showErrors()) goTo(ys.i, ys.p + 1); return; }
      const op = t.closest('.ys-tap .opt');
      if (op) { tapOne(op); return; }
      if (t.closest('#ysSend')) { send(); return; }
      const ed = t.closest('[data-edit]');
      if (ed) { const n = Number(ed.dataset.edit); ys.back = true; ys.err = ''; goTo(n, badPage(n)); if (ys.bad.includes(ys.i)) showErrors(); return; }
      const tk = t.closest('.ys-many .tick');
      if (tk) {
        const fs = tk.closest('fieldset');
        const f = ALL[Number(fs.id.slice(2))];
        let list = ys.a[f.k] || [];
        const v = tk.dataset.v;
        if (list.includes(v)) list = list.filter((x) => x !== v);
        else if (f.alone && v === f.alone) list = [v];
        else {
          if (f.max && list.length >= f.max) { const lim = document.getElementById('ysLimit'); if (lim) lim.textContent = `You can pick up to ${f.max}. Untick one to choose another.`; setErr(fs.id, `You can pick up to ${f.max === 5 ? 'five' : 'three'}. Untick one to choose another.`); return; }
          list = [...list.filter((x) => x !== f.alone), v];
        }
        ys.a[f.k] = list;
        delete ys.server[f.k];
        { const lim = document.getElementById('ysLimit'); if (lim) lim.textContent = ''; }
        fs.querySelectorAll('.tick').forEach((x) => x.setAttribute('aria-pressed', String(list.includes(x.dataset.v))));
        countMany(f);
        if (!problem(f)) setErr(fs.id, '');
        // "Other" opens its own box.
        if (f.other) { const o = b.querySelector(`.ys-f[data-k="${CSS.escape(f.other)}"]`); if (o) o.hidden = !list.includes('Other'); }
        save();
      }
    });
    b.addEventListener('change', (e) => {
      const t = e.target;
      if (t.type === 'radio') { const f = ALL[Number(t.name.slice(2))]; ys.a[f.k] = t.value; delete ys.server[f.k]; setErr(t.name, ''); save(); return; }
      if (t.id === 'ysOk') { ys.a['Consent: used for matching'] = t.checked; if (t.checked) document.getElementById('ysOk-e').textContent = ''; save(); return; }
      readIn();
      const f = ALL[Number((t.id || '').slice(2))];
      if (f && t.getAttribute('aria-invalid') === 'true' && !problem(f)) setErr(t.id, '');
    });
    b.addEventListener('input', (e) => {
      const t = e.target;
      if (t.tagName === 'TEXTAREA') grow(t);
      if (t.type === 'range') { const f = ALL[Number(t.id.slice(2))]; sayScale(t, f); }
      if (/^ys\d+$/.test(t.id)) { const f = ALL[Number(t.id.slice(2))]; if (f) delete ys.server[f.k]; readIn(); }
    });
  };

  return { page, bind, title: 'Your Story, Their Next Chapter', _fields: ALL, _optsOf: optsOf, _byKey: byKey };
};
