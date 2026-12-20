// UN/SH prototype: hash routes, views and form logic. Content lives in data.js.
{
  const main = document.getElementById('main');
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ic = (n) => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const toDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  // Session times are stored in UTC and shown in the visitor's own time zone.
  const zoneAt = (d) => { try { return new Intl.DateTimeFormat('en-GB', { timeZoneName: 'short' }).formatToParts(d).find((x) => x.type === 'timeZoneName').value; } catch (e) { return ''; } };
  const tzLabel = () => zoneAt(WEBINARS[0] ? new Date(WEBINARS[0].start) : new Date());
  const fmt = (w) => {
    const d = new Date(w.start);
    return {
      day: d.toLocaleDateString('en-GB', { weekday: 'short' }),
      date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
      time: d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }),
      tz: zoneAt(d),
    };
  };
  const DAY_MS = 86400000;
  const countdown = (w) => {
    const d = new Date(w.start); const now = new Date();
    const days = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / DAY_MS);
    const end = new Date(d.getTime() + (w.len || 60) * 60000);
    if (now >= d && now < end) return 'Live now';
    if (now >= end) return 'Took place';
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return `In ${days} days`;
  };
  const byStart = (a, b) => a.start.localeCompare(b.start);
  // Memory first; browser storage only remembers between visits when it is allowed.
  const mem = {};
  const store = {
    get: (k) => { if (k in mem) return mem[k]; try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) { /* blocked: kept for this visit */ } },
  };
  // Only sessions that still exist count (sample ids saved before the real content came in drop out).
  const saved = () => { let l; try { l = JSON.parse(store.get('unsh-saved') || '[]'); } catch (e) { l = []; } return Array.isArray(l) ? l.filter((id) => WEBINARS.some((w) => w.id === id)) : []; };
  const setSaved = (list) => store.set('unsh-saved', JSON.stringify(list));
  const person = (id) => PEOPLE.find((p) => p.id === id);
  const firstName = (p) => p.name.replace(/^Dr /, '').split(' ')[0];
  const sessionsOf = (id) => WEBINARS.filter((w) => w.host === id).sort(byStart);
  // A real role model shows their photo only with consent (content.js); without one, their initials on navy.
  const initials = (n) => n.replace(/^Dr\.? /, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const photo = (id) => {
    const p = person(id);
    if (!p || !p.real) return `img/${id}.jpg`;
    if (/^https:\/\/[^"'<>\s`]+$/.test(p.img || '')) return p.img; // used inside src="": nothing that could leave the attribute
    return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#1F4476"/><text x="200" y="250" dy=".35em" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="150" fill="#F5C518">${esc(initials(p.name))}</text></svg>`)}`;
  };
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const routeLine = (p) => p.route.map((r, i) => {
    const t = esc(i ? r.t.toLowerCase() : r.t);
    return r.set ? `<mark>${t}</mark>` : t;
  }).join(' <b>/</b> ');

  const matchRow = (w, bordered) => {
    const h = person(w.host);
    return `<div class="match"${bordered ? ' style="border:1px solid var(--line)"' : ''}><img src="${photo(h.id)}" alt=""><div><strong>${esc(w.title)}</strong><small class="num">${fmt(w).day} ${fmt(w).date}, ${fmt(w).time} with ${esc(h.name)}</small></div><a class="btn btn-quiet btn-sm" href="#webinar-${w.id}" aria-label="View ${esc(w.title)}">View</a></div>`;
  };

  // A page top: title and lead, with an optional visual on the right so wide screens have no empty half.
  const head = (title, lead, extra = '', aside = '') => {
    const text = `${extra}<h1>${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}`;
    return `<section class="page-head"><div class="wrap${aside ? ' head-split' : ''}">${aside ? `<div>${text}</div>${aside}` : text}</div></section>`;
  };
  const crumb = (href, label) => `<a class="crumb" href="${href}">${ic('right')}${label}</a>`;

  /* ---------- Webinars ---------- */
  const filter = { area: 'all', aud: 'all', q: '', saved: false };
  const webinars = () => `<section class="page-head wb-head"><div class="wrap wb-top">
    <div><h1>Live webinars</h1><p class="lead">Live online, with someone who does the job. A talk, then small breakout rooms where a host checks your question. Times are in your time zone${tzLabel() ? ` (${esc(tzLabel())})` : ''}.</p></div>
    <div class="wb-search"><label class="sr" for="q">Search webinars</label>${ic('search')}<input id="q" type="search" placeholder="Search a job, a topic or a name" autocomplete="off"></div>
  </div></section>
  <section class="wrap wb">
    <div class="wbar">
      <div class="filters" role="group" aria-label="Topic">${[['all', 'All topics'], ...Object.entries(AREAS).map(([k, a]) => [k, a.name])].map(([k, n]) => `<button class="chip" type="button" data-area="${k}" aria-pressed="${filter.area === k}">${n}</button>`).join('')}</div>
      <div class="wbar-end"><label class="sr" for="aud">For</label><select id="aud" class="chip-select"><option value="all">All students</option><option value="school">${AUD.school}</option><option value="uni">${AUD.uni}</option></select>
        <button class="chip chip-saved" type="button" id="savedOnly" aria-pressed="${filter.saved}">${ic('bookmark')}<span>Saved (<span id="savedN">${saved().length}</span>)</span></button></div>
    </div>
    <p class="count" id="count" aria-live="polite"></p>
    <div id="list"></div>
  </section>`;

  // One session on the webinars page: a card under its day, with the host's photo (layout after Luma's event list).
  const wcard = (w) => {
    const h = person(w.host);
    const t = fmt(w);
    const on = saved().includes(w.id);
    return `<li class="slot wcard"><div class="wbody"><p class="wtime num">${t.time} <span class="tz">${esc(t.tz)}</span></p>
      <h3><a href="#webinar-${w.id}">${esc(w.title)}</a></h3><p class="wblurb">${esc(w.blurb)}</p>
      <div class="slot-host"><img src="${photo(h.id)}" alt="">${esc(h.name)}, ${esc(h.job.toLowerCase())}</div>
      <div class="tags">${w.aud.map((a) => `<span>${esc(AUD[a])}</span>`).join('')}${w.areas.map((a) => `<span>${esc(AREAS[a].name)}</span>`).join('')}</div>
      <div class="slot-end"><button class="save-later" type="button" data-id="${w.id}" aria-pressed="${on}" aria-label="Save ${esc(w.title)} for later">${ic('bookmark')}<span>${on ? 'Saved' : 'Save'}</span></button>
      <a class="btn btn-quiet btn-sm" href="#webinar-${w.id}" aria-label="View ${esc(w.title)}">View ${ic('right')}</a></div></div>
      <div class="wthumb"><img src="${photo(h.id)}" alt=""></div></li>`;
  };
  const byDay = (rows) => rows.reduce((days, w) => {
    const t = fmt(w);
    const last = days[days.length - 1];
    if (last && last.date === t.date) return [...days.slice(0, -1), { ...last, rows: [...last.rows, w] }];
    return [...days, { date: t.date, day: t.day, rows: [w] }];
  }, []);

  const slot = (w) => {
    const h = person(w.host);
    const t = fmt(w);
    const on = saved().includes(w.id);
    return `<li class="slot"><div class="when"><b>${t.date}</b><span>${t.day}, ${t.time} <span class="tz">${esc(t.tz)}</span></span></div>
      <div><h3><a href="#webinar-${w.id}">${esc(w.title)}</a></h3><div class="slot-host"><img src="${photo(h.id)}" alt="">${esc(h.name)}, ${esc(h.job.toLowerCase())}</div>
      <div class="tags">${w.aud.map((a) => `<span>${esc(AUD[a])}</span>`).join('')}${w.areas.map((a) => `<span>${esc(AREAS[a].name)}</span>`).join('')}</div></div>
      <div class="slot-end"><button class="save-later" type="button" data-id="${w.id}" aria-pressed="${on}" aria-label="Save ${esc(w.title)} for later">${ic('bookmark')}<span>${on ? 'Saved' : 'Save'}</span></button>
      <a class="btn btn-quiet btn-sm" href="#webinar-${w.id}" aria-label="View ${esc(w.title)}">View ${ic('right')}</a></div></li>`;
  };

  const drawList = () => {
    const q = filter.q.trim().toLowerCase();
    const keep = saved();
    const rows = [...WEBINARS].sort(byStart).filter((w) => {
      const h = person(w.host);
      return (filter.area === 'all' || w.areas.includes(filter.area))
        && (filter.aud === 'all' || w.aud.includes(filter.aud))
        && (!filter.saved || keep.includes(w.id))
        && (!q || [w.title, w.blurb, h.name, h.job, ...w.areas.map((a) => AREAS[a].name), ...w.aud.map((a) => AUD[a])].join(' ').toLowerCase().includes(q));
    });
    document.getElementById('count').textContent = `${rows.length} ${rows.length === 1 ? 'session' : 'sessions'}${filter.saved ? ' saved' : ''}`;
    document.getElementById('list').innerHTML = rows.length
      ? `<ol class="days">${byDay(rows).map((d) => `<li class="day"><h2 class="day-head"><b>${d.date}</b><span>${d.day}</span></h2><ul class="wcards">${d.rows.map(wcard).join('')}</ul></li>`).join('')}</ol>`
      : `<div class="empty"><p class="lead">${filter.saved && !keep.length ? 'Nothing saved yet. Tap Save on any session to keep it here.' : 'No sessions match. Try another topic, or clear the filters.'}</p><button class="btn btn-quiet" type="button" id="reset">Clear filters</button></div>`;
    const reset = document.getElementById('reset');
    if (reset) reset.addEventListener('click', () => { Object.assign(filter, { area: 'all', aud: 'all', q: '', saved: false }); syncFilters(); drawList(); });
    bindSaves();
  };
  // Save for later: kept in this browser only.
  const bindSaves = () => {
    main.querySelectorAll('.save-later:not([data-bound])').forEach((b) => {
      b.dataset.bound = '1';
      b.addEventListener('click', () => {
        const list = saved();
        const next = list.includes(b.dataset.id) ? list.filter((x) => x !== b.dataset.id) : [...list, b.dataset.id];
        setSaved(next);
        const on = next.includes(b.dataset.id);
        b.setAttribute('aria-pressed', String(on));
        b.querySelector('span').textContent = on ? 'Saved' : 'Save';
        const n = document.getElementById('savedN');
        if (n) n.textContent = next.length;
        if (filter.saved && document.getElementById('list') && !on) drawList();
      });
    });
  };
  const syncFilters = () => {
    main.querySelectorAll('.chip[data-area]').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.area === filter.area)));
    document.getElementById('savedOnly').setAttribute('aria-pressed', String(filter.saved));
    document.getElementById('aud').value = filter.aud;
    document.getElementById('q').value = filter.q;
  };
  const bindWebinars = () => {
    syncFilters();
    main.querySelectorAll('.chip[data-area]').forEach((c) => c.addEventListener('click', () => { filter.area = c.dataset.area; syncFilters(); drawList(); }));
    document.getElementById('savedOnly').addEventListener('click', () => { filter.saved = !filter.saved; syncFilters(); drawList(); });
    document.getElementById('aud').addEventListener('change', (e) => { filter.aud = e.target.value; drawList(); });
    document.getElementById('q').addEventListener('input', (e) => { filter.q = e.target.value; drawList(); });
    drawList();
  };

  const webinar = (w) => {
    const h = person(w.host);
    const more = sessionsOf(h.id).filter((x) => x.id !== w.id);
    const t = fmt(w);
    return `<section class="page-head"><div class="wrap">${crumb('#webinars', 'All webinars')}<h1>${esc(w.title)}</h1><p class="lead">${esc(w.blurb)}</p></div></section>
  <div class="wrap detail">
    <div>
      <a class="host-card" href="#mentor-${h.id}" style="text-decoration:none"><img src="${photo(h.id)}" alt=""><div><div class="person-name">${esc(h.name)}</div><div class="person-job">${esc(h.job)}</div><p class="route" style="margin-top:6px">${routeLine(h)}</p></div></a>
      <div class="block" style="margin-top:48px"><h2>What you will hear</h2><ul class="ticks">${w.learn.map((l) => `<li>${ic('check')}${esc(l)}</li>`).join('')}</ul></div>
      <div class="block"><h2>${(w.len || 60) === 60 ? 'How the hour runs' : 'How the session runs'}</h2><ol class="agenda">${AGENDA.map(([t, b, d]) => `<li><span class="num">${(w.len || 60) === 60 ? t : ''}</span><div><b>${b}</b><p>${esc(d.replace('{first}', firstName(h)))}</p></div></li>`).join('')}</ol></div>
      <div class="block"><h2>Safety in this session</h2><ul class="wd-safe">
        <li><b>Groups only</b>Under-18s join as a group, never one-to-one.</li>
        <li><b>Every question checked</b>Questions are asked in breakout rooms, and a host checks each one first.</li>
        <li><b>Safe rooms</b>Each breakout room has a host, and private chat is off.</li></ul>
        <a class="link" href="#safety">All safety rules ${ic('arrow')}</a></div>
    </div>
    <aside class="card" aria-label="Session details">
      <div class="when"><b>${t.date}</b><span>${t.day}, ${t.time} your time <span class="tz">${esc(t.tz)}</span></span></div>
      <p class="countdown">${ic('clock')}${countdown(w)}</p>
      <ul class="facts">
        <li>${ic('room')}${w.len || 60} minutes, live online</li>
        <li>${ic('users')}For ${w.aud.map((a) => ({ school: 'high school students aged 16 to 18', uni: 'university students' })[a]).join(' and ')}</li>
        <li>${ic('msg')}Questions in breakout rooms, checked by a host</li></ul>
      <button class="btn btn-primary" type="button" id="seat">Save a seat ${ic('arrow')}</button>
      <button class="save-later wide" type="button" data-id="${w.id}" aria-pressed="${saved().includes(w.id)}" aria-label="Save ${esc(w.title)} for later">${ic('bookmark')}<span>${saved().includes(w.id) ? 'Saved' : 'Save'}</span></button>
      ${more.length ? `<p style="font-size:15px">Also with ${esc(firstName(h))}: ${more.map((m) => `<a href="#webinar-${m.id}">${esc(m.title)}</a>, ${fmt(m).day} ${fmt(m).date}`).join('; ')}</p>` : ''}
    </aside>
  </div>
  <dialog class="sheet-dlg" id="seatSheet" aria-labelledby="seatT">
    <button class="btn btn-quiet btn-sm dlg-x" type="button" id="seatClose" aria-label="Close">${ic('close')}</button>
    <h2 id="seatT">Save your seat</h2>
    <p>Sign in to save a seat for <b>${esc(w.title)}</b>, ${t.day} ${t.date} at ${t.time} ${esc(t.tz)}.</p>
    <p class="muted">Under 18? A parent or guardian approves your account first.</p>
    <div class="actions"><a class="btn btn-primary" href="#signup">Create an account</a><a class="btn btn-quiet" href="#login">Log in</a></div>
  </dialog>`;
  };

  // Open a dialog over the page. The page's scrollbar is measured first, while it still shows.
  const openModal = (dlg) => {
    document.documentElement.style.setProperty('--lock-gap', `${Math.max(0, innerWidth - document.documentElement.clientWidth)}px`);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  };

  // A click on the dimmed backdrop, not on the dialog's own padding.
  const outside = (dlg, e) => {
    if (e.target !== dlg) return false;
    const r = dlg.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  /* ---------- Get matched (Jessie, 11 Dec; its own page from 16 Dec, after ADPList's flow) ----------
     Four short questions on a focused page, a short break before the last one, then mentors and webinars. */
  const STEPS = [
    { id: 'topics', kind: 'many', q: 'What are you curious about?', sub: 'Tick as many as you like.', opts: [...TOPICS.map((t) => [t.id, t.name]), ['unsure', 'Not sure yet']] },
    { id: 'looking', kind: 'one', q: 'What are you looking for?', opts: LOOKING.map((x) => [x.id, x.name]) },
    { id: 'stage', kind: 'one', q: 'Where are you right now?', opts: STAGES.map((x) => [x.id, x.name]) },
    { id: 'break', kind: 'break', q: 'You’re not alone.' },
    { id: 'who', kind: 'many', q: 'Who would you like to hear from?', sub: 'Someone who… Tick any, or none.', opts: HEAR_FROM.map((x) => [x.id, x.short]) },
  ];
  const ASKED = STEPS.filter((s) => s.kind !== 'break').length;
  const numOf = (i) => STEPS.slice(0, i + 1).filter((s) => s.kind !== 'break').length;
  const fresh = () => ({ topics: [], looking: null, who: [], stage: null, words: '' });
  const copy = (a) => ({ ...a, topics: [...a.topics], who: [...a.who] });
  // a = answers in progress; result = the last finished answers and their matches; fin = the last attempt was finished.
  // rev counts finished attempts. keep = "Change my answers" was used, so the questions open with the last answers.
  const match = { i: 0, a: fresh(), result: null, fin: false, keep: false, rev: 0 };

  /* Reading your own words. Contact details are taken out first and never kept. In this preview the key points come
     from word lists (data.js); the real version sends the cleaned words to an AI that answers with the same ids. */
  const CONTACT = [/[^\s@]+@[^\s@]+\.[^\s@]+/g, /https?:\/\/\S+|www\.\S+/gi, /\b[\w-]+(?:\.[\w-]+)*\.(?:com|net|org|io|co|me|ee|ly|gg|tv|app|dev|xyz|info|site|page|link|online|uk|us|au|in|sg|hk|my|ca|de|fr)\b(?:\/\S*)?/gi, /(?<![\w])@[\w.]{2,}/g];
  const PHONE = /\+?\d[\d\s().-]{6,}\d/g; // 8 digits or more, except a year range such as 2024 - 2025
  const YEARS = /^(?:19|20)\d\d\s*[-–]\s*(?:19|20)\d\d$/;
  const reEsc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const finder = (words) => new RegExp(`(?<![\\w-])(?:${words.map(reEsc).join('|')})(?![\\w-])`, 'gi');
  const readWords = (raw) => {
    let clean = String(raw || '').trim().slice(0, WORDS_MAX);
    let removed = false;
    CONTACT.forEach((re) => { clean = clean.replace(re, () => { removed = true; return '[removed]'; }); });
    clean = clean.replace(PHONE, (m) => { if (m.replace(/\D/g, '').length < 8 || YEARS.test(m.trim())) return m; removed = true; return '[removed]'; });
    const plain = clean.replace(/[‘’]/g, "'"); // read with plain apostrophes, show as typed (same length)
    const hits = [];
    const topics = []; const who = []; const kps = [];
    const listen = (words, onHit) => {
      let found = false;
      for (const m of plain.matchAll(finder(words))) { hits.push([m.index, m.index + m[0].length]); found = true; }
      if (found) onHit();
    };
    TOPICS.forEach((t) => listen(t.words, () => { topics.push(t.id); kps.push(t.name); }));
    SIGNALS.forEach((s) => listen(s.words, () => { if (!who.includes(s.who)) who.push(s.who); kps.push(s.kp); }));
    // The words to mark: overlapping finds merge into one.
    hits.sort((x, y) => x[0] - y[0]);
    const spans = hits.reduce((all, h) => {
      const last = all[all.length - 1];
      if (last && h[0] <= last[1]) { last[1] = Math.max(last[1], h[1]); return all; }
      return [...all, [...h]];
    }, []);
    let html = ''; let at = 0;
    spans.forEach(([s, e]) => { html += `${esc(clean.slice(at, s))}<mark>${esc(clean.slice(s, e))}</mark>`; at = e; });
    html += esc(clean.slice(at));
    return { clean, removed, topics, who, kps, html };
  };

  // Rank mentors for a set of answers; why = the reasons each one fits.
  const rankPeople = (a, read = { topics: [], who: [] }) => {
    // A tick counts; the same thing said in your own words counts again, as the stronger signal.
    const topics = [...new Set([...a.topics, ...read.topics])].filter((t) => t !== 'unsure');
    const who = [...new Set([...a.who, ...read.who])];
    const said = (list, id) => (list.includes(id) ? 1 : 0);
    const aud = a.stage ? STAGES.find((x) => x.id === a.stage).aud : ['school', 'uni'];
    const score = {}; const why = {};
    PEOPLE.forEach((p) => { score[p.id] = 0; why[p.id] = []; });
    TOPICS.filter((t) => topics.includes(t.id)).forEach((t) => t.people.forEach((id, k) => {
      score[id] += (k ? 2 : 3) * (said(a.topics, t.id) + said(read.topics, t.id)); why[id].push(t.name);
    }));
    HEAR_FROM.filter((w) => who.includes(w.id)).forEach((w) => w.people.forEach((id) => {
      score[id] += 2 * said(a.who, w.id) + 1.5 * said(read.who, w.id); why[id].push(w.short);
    }));
    // Sessions you can join; ones made just for your stage come first (a university student gets the university session).
    const just = (w) => (w.aud.length === 1 && aud.length === 1 && w.aud[0] === aud[0] ? 0 : 1);
    const open = (id) => sessionsOf(id).filter((w) => w.aud.some((x) => aud.includes(x))).sort((x, y) => just(x) - just(y) || byStart(x, y));
    PEOPLE.forEach((p) => { if (open(p.id).length) score[p.id] += 0.5; });
    const firstOpen = (id) => (open(id)[0] || { start: '9' }).start;
    const ranked = [...PEOPLE].sort((x, y) => score[y.id] - score[x.id] || firstOpen(x.id).localeCompare(firstOpen(y.id)));
    const any = ranked.some((p) => score[p.id] >= 2);
    const list = any ? ranked : STARTERS.map(person);
    return { any, people: list.map((p) => ({ id: p.id, why: why[p.id] })), open };
  };
  const findMatches = (a, read) => {
    const { any, people, open } = rankPeople(a, read);
    const top = people.slice(0, 3);
    // Webinars: each match's first session you can join, then other open sessions on the same topics.
    const picked = [];
    top.forEach((m) => { const w = open(m.id)[0]; if (w && !picked.includes(w)) picked.push(w); });
    const aud = a.stage ? STAGES.find((x) => x.id === a.stage).aud : ['school', 'uni'];
    const hosts = top.map((m) => m.id);
    [...WEBINARS].sort(byStart).filter((w) => w.aud.some((x) => aud.includes(x)) && !picked.includes(w))
      .sort((x, y) => Number(hosts.includes(y.host)) - Number(hosts.includes(x.host)))
      .forEach((w) => { if (picked.length < 3) picked.push(w); });
    return { any, people: top, webinars: picked.sort(byStart).map((w) => w.id) };
  };

  /* The questions page: logo and Exit, Back and the count, a route line, one big question, who fits so far. */
  const QF_STEP_MS = 320;
  const READ_MS = 1500;
  let qfTimer = null;
  let readTimer = null;
  let reading = false;
  let fitsSaid = '';
  let moving = false; // a tapped answer is about to move on
  // The Continue bar sticks to the bottom of the screen on long questions; it shows its top edge only while it floats.
  const barWatch = 'IntersectionObserver' in window ? new IntersectionObserver(([e]) => {
    const bar = document.querySelector('.mf-act');
    if (bar) bar.classList.toggle('floats', !e.isIntersecting && e.boundingClientRect.top > 0);
  }) : null;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const qEl = (id) => document.getElementById(id);
  const tickBtn = (id, t) => `<button class="tick" type="button" data-id="${id}" aria-pressed="false"><span>${esc(t)}</span><span class="box" aria-hidden="true">${ic('check')}</span></button>`;
  const matchPage = () => `<section class="mf">
    <div class="auth-top mf-top"><a class="mark" href="#home" aria-label="UN/SH home">UN<span>/</span>SH</a><a class="link back" id="mfExit" href="#${esc(backTo || 'students')}">${ic('close')}Exit</a></div>
    <div class="mf-col">
      <p class="mf-kicker">Let’s find your mentors</p>
      <div class="mf-bar"><button class="mf-back" type="button" id="back">${ic('left')}Back</button><span class="num" id="mfCount"></span></div>
      <div class="mf-route" id="mfRoute" aria-hidden="true">${STEPS.map((s) => `<i${s.kind === 'break' ? ' class="brk"' : ''}></i>`).join('')}</div>
      <div id="qbox"></div>
      <div class="mf-fits" id="mfFits"></div>
      <p class="sr" id="mfLive" aria-live="polite"></p>
    </div></section>`;

  // The break before the last question: two mentors and the part of their route that went wrong. No numbers, no reviews.
  const breakBody = () => {
    const two = rankPeople(match.a).people.slice(0, 2).map((m) => person(m.id));
    return `<ul class="mf-stories">${two.map((p, k) => {
      const set = p.route.find((r) => r.set);
      return `<li class="mf-story" style="--n:${k}"><img src="${photo(p.id)}" alt=""><div><p class="mf-who"><b>${esc(p.name)}</b> ${esc(p.job)}</p>
        ${set ? `<p class="mt-set"><mark>${esc(set.t)}</mark> ${esc(set.d)}</p>` : ''}</div></li>`;
    }).join('')}</ul>`;
  };
  // The note on what happens to the words comes before the box, so it is read before typing. The box grows as you type.
  const wordsBody = () => `<div class="words-step"><div class="mf-label"><label for="words">Anything else, in your own words? <span>(optional)</span></label><span class="num words-count" id="wordsCount">0 / ${WORDS_MAX}</span></div>
    <p class="ai-note" id="wordsNote">${ic('info')}<span>An AI picks out the key points. Please leave out your name, school and contact details.</span></p>
    <textarea id="words" maxlength="${WORDS_MAX}" rows="2" placeholder="For example: I love biology, but I’m worried my grades won’t be good enough for medicine." aria-describedby="wordsNote wordsCount"></textarea></div>`;

  const drawStep = (dir = 0) => {
    const box = qEl('qbox');
    if (!box) return;
    const st = STEPS[match.i];
    const n = numOf(match.i);
    let body = '';
    if (st.kind === 'one') {
      body = `<div class="opts" role="group" aria-labelledby="qtext">${st.opts.map(([id, t], k) => `<button class="opt" type="button" data-id="${id}" aria-pressed="false"><kbd aria-hidden="true">${k + 1}</kbd><span>${esc(t)}</span><span class="rd" aria-hidden="true"></span></button>`).join('')}</div>`;
    } else if (st.kind === 'many') {
      body = `<div class="ticks-grid" role="group" aria-labelledby="qtext">${st.opts.map(([id, t]) => tickBtn(id, t)).join('')}</div>${st.id === 'who' ? wordsBody() : ''}`;
    } else {
      body = breakBody();
    }
    const go = st.kind === 'break' ? 'Continue to the last question' : st.id === 'who' ? `See my mentors ${ic('arrow')}` : 'Continue';
    box.dataset.step = st.id;
    box.style.setProperty('--dir', String(dir));
    box.innerHTML = `<div class="q-in${dir ? ' moved' : ''}">
      <div class="q-head"><h1 id="qtext" tabindex="-1">${st.kind === 'break' ? '' : `<span class="sr">Question ${n} of ${ASKED}. </span>`}${esc(st.q)}</h1>
        ${st.kind === 'break' ? '<p class="q-sub">Every mentor here hit a setback on the way. Here are two:</p>' : st.sub ? `<p class="q-sub">${esc(st.sub)}</p>` : ''}</div>
      ${body}
      <div class="mf-act">${st.id === 'topics' ? '<p class="err q-err" id="qerr" role="alert"></p>' : ''}<button class="btn btn-primary mf-go" type="button" id="next">${go}</button></div><span class="mf-end" aria-hidden="true"></span></div>`;
    if (barWatch) { barWatch.disconnect(); barWatch.observe(box.querySelector('.mf-end')); }
    if (st.id === 'who') { qEl('words').value = match.a.words; countWords(); }
    markStep();
  };
  const countWords = () => {
    const t = qEl('words');
    if (!t) return;
    qEl('wordsCount').textContent = `${t.value.length} / ${WORDS_MAX}`;
    t.style.height = 'auto';
    t.style.height = `${Math.min(t.scrollHeight + 2, 200)}px`; // grows with the words, up to about seven lines
  };

  // Who fits so far: three faces under the question, updated as you answer; the names are read out when they change.
  const drawFits = () => {
    const box = qEl('mfFits');
    if (!box) return;
    const st = STEPS[match.i];
    box.hidden = reading || st.kind === 'break';
    if (box.hidden) return;
    const r = rankPeople(match.a);
    const top = r.people.slice(0, 3).map((m) => person(m.id));
    const label = r.any ? 'Who fits so far' : 'Mentors you could meet';
    const ids = top.map((p) => p.id).join();
    if (box.dataset.ids !== ids || box.dataset.label !== label) {
      const swap = Boolean(box.dataset.ids);
      box.dataset.ids = ids; box.dataset.label = label;
      box.innerHTML = `<span class="mf-faces">${top.map((p) => `<img src="${photo(p.id)}" alt="">`).join('')}</span><p><b>${label}:</b> ${top.map((p) => esc(firstName(p))).join(', ')}</p>`;
      box.classList.toggle('swap', swap);
    }
    const said = `${label}: ${top.map((p) => p.name).join(', ')}.`;
    if (said !== fitsSaid) { if (fitsSaid) qEl('mfLive').textContent = said; fitsSaid = said; }
  };

  const markStep = () => {
    const st = STEPS[match.i];
    const next = qEl('next');
    if (!next) return;
    const back = qEl('back');
    back.disabled = match.i === 0;
    back.classList.toggle('off', match.i === 0);
    qEl('mfCount').textContent = st.kind === 'break' ? 'Nearly there' : `${numOf(match.i)} of ${ASKED}`;
    const route = qEl('mfRoute');
    route.style.setProperty('--p', String(match.i / (STEPS.length - 1)));
    [...route.children].forEach((d, k) => { d.classList.toggle('is-done', k < match.i); d.classList.toggle('is-now', k === match.i); });
    if (st.kind === 'one') {
      document.querySelectorAll('#qbox .opt').forEach((b) => {
        const on = match.a[st.id] === b.dataset.id;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      // Tapping an answer moves on; Continue only shows to keep an earlier answer (never during the move, so nothing jumps).
      next.hidden = match.a[st.id] === null || moving;
    } else if (st.kind === 'many') {
      document.querySelectorAll('#qbox .tick').forEach((b) => b.setAttribute('aria-pressed', String(match.a[st.id].includes(b.dataset.id))));
      // Continue is never a dead grey button: pressed with nothing ticked it says what to do (advance); a tick clears that.
      const qe = qEl('qerr'); if (qe && match.a.topics.length) qe.textContent = '';
    }
    drawFits();
  };
  const focusQ = () => { jumpTo(0); const q = qEl('qtext'); if (q) q.focus({ preventScroll: true }); };
  // Only answers the question offers are kept.
  const offered = (st, id) => st.opts && st.opts.some(([x]) => x === id);
  // Tap one: choosing moves on by itself after a short beat; Back always lets you change an answer.
  const pickOne = (id) => {
    const st = STEPS[match.i];
    if (st.kind !== 'one' || !offered(st, id)) return;
    match.a[st.id] = id;
    moving = true;
    markStep();
    clearTimeout(qfTimer);
    qfTimer = setTimeout(() => { moving = false; advance(); }, QF_STEP_MS);
  };
  // "Not sure yet" stands alone: ticking it clears the topics, and a topic clears it.
  const toggleIn = (list, id) => {
    if (list.includes(id)) return list.filter((x) => x !== id);
    if (id === 'unsure') return ['unsure'];
    return [...list.filter((x) => x !== 'unsure'), id];
  };
  const keepWords = () => { const t = qEl('words'); if (t) match.a.words = t.value; };
  const advance = () => {
    clearTimeout(qfTimer);
    const st = STEPS[match.i];
    if (st.id === 'topics' && !match.a.topics.length) { const qe = qEl('qerr'); if (qe) { qe.textContent = ''; requestAnimationFrame(() => { qe.textContent = 'Tick at least one, or “Not sure yet”.'; }); } return; } // set on the next frame so a second press is announced too
    if (reading || (st.kind === 'one' && match.a[st.id] === null)) return;
    keepWords();
    if (match.i < STEPS.length - 1) { match.i += 1; drawStep(1); focusQ(); return; }
    finish();
  };
  const goBack = () => {
    clearTimeout(qfTimer);
    moving = false;
    keepWords();
    if (match.i > 0 && !reading) { match.i -= 1; drawStep(-1); focusQ(); }
  };
  // The end: read the words, show the key points for a moment, then the matches.
  const finish = () => {
    reading = true;
    const read = readWords(match.a.words);
    match.a.words = read.clean; // only the cleaned words are kept, and only for this visit
    match.result = { a: copy(match.a), read, ...findMatches(match.a, read) };
    match.fin = true;
    match.rev += 1;
    match.i = 0;
    const kps = [...new Set([...match.a.topics.filter((t) => t !== 'unsure').map((t) => TOPICS.find((x) => x.id === t).name), ...read.kps,
      ...match.a.who.filter((w) => !read.who.includes(w)).map((w) => HEAR_FROM.find((x) => x.id === w).short)])];
    qEl('back').classList.add('off'); qEl('back').disabled = true;
    qEl('mfCount').textContent = '';
    const route = qEl('mfRoute');
    route.style.setProperty('--p', '1');
    [...route.children].forEach((d) => { d.classList.add('is-done'); d.classList.remove('is-now'); });
    drawFits();
    qEl('qbox').dataset.step = 'reading';
    qEl('qbox').innerHTML = `<div class="reading" role="status">
      <h1 id="qtext" tabindex="-1">Finding your mentors</h1>
      ${kps.length ? `<p class="q-sub">${read.kps.length ? 'Key points from your answers and your own words' : 'Key points from your answers'}</p>
        <ul class="kps">${kps.map((k, n) => `<li class="kp" style="--n:${n}">${esc(k)}</li>`).join('')}</ul>`
        : '<p class="q-sub">Not sure yet is a fine place to start. Picking three very different routes.</p>'}
      <div class="reading-track"><span></span></div></div>`;
    focusQ();
    clearTimeout(readTimer);
    // Replace, so the browser's Back goes to the page before the questions, not into them again.
    // From the matches page (Change my answers): go back to that entry, so history holds one matches page.
    readTimer = setTimeout(() => { if (fromMatches) history.back(); else location.replace('#matches'); }, calm() ? 700 : READ_MS);
  };
  const stopTimers = () => { clearTimeout(qfTimer); clearTimeout(readTimer); moving = false; };
  let fromApp = false; // the questions were opened from another page of this visit (not a direct link)
  let fromMatches = false;

  const bindMatchPage = () => {
    // After a finished attempt: "Change my answers" opens with them ticked; anything else starts fresh.
    // The last matches stay until the new answers are in.
    const changing = match.keep && match.result;
    if (changing) { match.a = copy(match.result.a); match.i = 0; match.fin = false; } else if (match.fin) { match.a = fresh(); match.i = 0; match.fin = false; }
    // Topics ticked on the home card answer question 1, whichever button opened the questions.
    if (!changing && match.i === 0 && match.a.topics.length) match.i = 1;
    match.keep = false;
    fromApp = !first;
    fromMatches = fromApp && backTo === 'matches';
    reading = false;
    fitsSaid = '';
    const page = main.querySelector('.mf');
    page.addEventListener('click', (e) => {
      const st = STEPS[match.i];
      // Exit steps back in history when the questions were opened from a page of this visit, so Back never returns here.
      if (e.target.closest('#mfExit') && fromApp) { e.preventDefault(); stopTimers(); history.back(); return; }
      if (reading) return;
      if (e.target.closest('#back')) { goBack(); return; }
      if (e.target.closest('#next')) { advance(); return; }
      const o = e.target.closest('.opt');
      if (o) { pickOne(o.dataset.id); return; }
      const t = e.target.closest('.tick');
      if (t && st.kind === 'many' && offered(st, t.dataset.id)) { match.a[st.id] = toggleIn(match.a[st.id], t.dataset.id); markStep(); }
    });
    page.addEventListener('input', (e) => { if (e.target.id === 'words') countWords(); });
    const onKey = (e) => {
      const st = STEPS[match.i];
      if (reading || e.altKey || e.ctrlKey || e.metaKey || (e.target && e.target.tagName === 'TEXTAREA')) return; // typing in the box is just typing
      const k = Number(e.key) - 1;
      if (st.kind === 'one' && /^[1-9]$/.test(e.key) && k < st.opts.length) { e.preventDefault(); if (!e.repeat) pickOne(st.opts[k][0]); return; }
      // Arrow keys move between answers, as in any group of options.
      const opt = e.target.closest && e.target.closest('.opt, .tick');
      if (!opt || !['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      const all = [...page.querySelectorAll('.opt, .tick')];
      const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
      all[(all.indexOf(opt) + step + all.length) % all.length].focus();
    };
    document.addEventListener('keydown', onKey);
    onLeave(() => { document.removeEventListener('keydown', onKey); if (barWatch) barWatch.disconnect(); stopTimers(); keepWords(); reading = false; });
    drawStep();
  };

  /* ---------- Your matches ---------- */
  const nameOf = (list, id) => (list.find((x) => x.id === id) || {}).name;
  const STAGE_NOTE = {
    school: 'At high school, you meet mentors in live group webinars and ask your questions in small breakout rooms, each with a host.',
    uni: 'At university you can join every webinar open to university students. One-to-one chats with mentors are coming later.',
    between: 'You can join webinars for high school and university students, and ask your questions in small breakout rooms.',
  };
  const matchesPage = () => {
    const r = match.result;
    if (!r) {
      const steps = ['What you’re curious about', 'What you’re looking for', 'Where you are now', 'Who you’d like to hear from, and a line in your own words'];
      const aside = `<ol class="mt-steps" aria-label="The four questions">${steps.map((t) => `<li>${t}</li>`).join('')}</ol>`;
      return `<section class="page-head mt-empty"><div class="wrap head-split"><div><h1>Your mentors</h1>
        <p class="lead">Answer four quick questions and we match you with mentors and live webinars. About a minute.</p>
        <div class="actions"><a class="btn btn-primary" href="#match">Find your mentors ${ic('arrow')}</a><a class="btn btn-quiet" href="#mentors">See every mentor</a></div></div>${aside}</div></section>`;
    }
    const { a, read } = r;
    // One line of what you told us, as on ADPList's last screen: topics, what you are looking for, where you are, who.
    const sum = [...a.topics.map((t) => (t === 'unsure' ? 'Not sure yet' : nameOf(TOPICS, t))), nameOf(LOOKING, a.looking), nameOf(STAGES, a.stage),
      ...a.who.map((w) => HEAR_FROM.find((x) => x.id === w).short)].filter(Boolean);
    const heard = `<div class="heard" role="region" aria-labelledby="heardT"><h2 class="h-sm" id="heardT">What we heard</h2>
      <p class="mt-sum">${sum.map((x) => `<span>${esc(x)}</span>`).join('')}</p>
      ${read.clean ? `<figure class="words"><figcaption>In your own words</figcaption><blockquote>${read.html}</blockquote>
        ${read.kps.length ? `<p class="kps-label">${ic('info')}Key points picked out by AI</p><ul class="kps">${read.kps.map((k) => `<li class="kp">${esc(k)}</li>`).join('')}</ul>` : '<p class="kps-label">No key points found in your words, so we matched on your answers.</p>'}
        ${read.removed ? '<p class="removed-note">We removed contact details before reading.</p>' : ''}</figure>` : ''}
      <a class="link" href="#match" id="mtChange">Change my answers ${ic('arrow')}</a></div>`;
    const join = `<div class="mt-join"><h2 class="h-sm">Hear them live</h2><p>Create an account to save a seat in their webinars. Under 18? A parent or guardian approves it first.</p>
      <a class="btn btn-light" href="#signup">Sign up to join a webinar ${ic('arrow')}</a><p class="mt-login">Already have an account? <a href="#login">Log in</a></p></div>`;
    const card = (m) => {
      const p = person(m.id);
      const set = p.route.find((x) => x.set);
      return `<li class="mt-person"><img src="${photo(p.id)}" alt="">
        <div><h2 class="mt-name"><a href="#mentor-${p.id}">${esc(p.name)}</a></h2><p class="person-job">${esc(p.job)}</p>
        <p class="why">${m.why.length ? `<b>Fits:</b> ${esc(m.why.join(', '))}` : '<b>A different route</b> worth hearing'}</p>
        ${set ? `<p class="mt-set"><mark>${esc(set.t)}</mark> ${esc(set.d)}</p>` : ''}</div></li>`;
    };
    const allFit = r.people.every((m) => m.why.length);
    const lead = !r.any ? 'Not sure yet is fine. Here is a good place to start: three very different routes.'
      : allFit ? 'Three people whose routes fit what you told us. Hear them in a live webinar, then ask your questions.'
      : 'The closest routes to what you told us, and the webinars you can join.';
    return `${head('Your mentors', lead)}
    <section class="wrap mt-page">
      <ul class="mt-people" aria-label="Your three mentors">${r.people.map(card).join('')}</ul>
      <aside class="mt-side" aria-label="Your answers and next step">${heard}${join}</aside>
      <div class="mt-webinars"><h2 class="h-sm">Webinars to join</h2><div class="matches">${r.webinars.map((id) => matchRow(WEBINARS.find((w) => w.id === id), true)).join('')}</div>
        <p class="stage-note">${ic('shield')}<span>${STAGE_NOTE[a.stage] || STAGE_NOTE.between}</span></p>
        <a class="link" href="#mentors">See every mentor ${ic('arrow')}</a></div>
    </section>`;
  };
  const bindMatches = () => {
    const c = document.getElementById('mtChange');
    if (c) c.addEventListener('click', () => { match.keep = true; });
  };

  /* ---------- Forms ---------- */
  const fld = (id, label, type = 'text', extra = '', hint = '') => `<div class="fld"><label for="${id}">${label}<span class="ok-i" aria-hidden="true">${ic('check')}</span></label>${hint ? `<small id="${id}-h">${hint}</small>` : ''}
    ${type === 'textarea' ? `<textarea id="${id}"${hint ? ` aria-describedby="${id}-h"` : ''} ${extra}></textarea>` : `<input id="${id}" type="${type}"${hint ? ` aria-describedby="${id}-h"` : ''} ${extra}>`}<p class="err" id="${id}-e"></p></div>`;
  const setErr = (id, msg) => {
    const el = document.getElementById(id);
    el.setAttribute('aria-invalid', String(Boolean(msg)));
    const ids = [document.getElementById(`${id}-h`) ? `${id}-h` : '', msg ? `${id}-e` : ''].filter(Boolean).join(' ');
    if (ids) el.setAttribute('aria-describedby', ids); else el.removeAttribute('aria-describedby');
    document.getElementById(`${id}-e`).textContent = msg;
    return !msg;
  };
  // Date of birth as day, month and year (GOV.UK pattern): '' when empty, 'bad' when not a real date, else YYYY-MM-DD.
  const dobVal = () => {
    const d = (document.getElementById('dob-d') || {}).value || ''; const m = (document.getElementById('dob-m') || {}).value || ''; const y = (document.getElementById('dob-y') || {}).value || '';
    if (!d.trim() && !m && !y.trim()) return '';
    if (!/^\d{1,2}$/.test(d.trim()) || !m || !/^\d{4}$/.test(y.trim())) return 'bad';
    const iso = `${y.trim()}-${String(m).padStart(2, '0')}-${d.trim().padStart(2, '0')}`;
    const t = new Date(`${iso}T00:00:00`);
    return t.getFullYear() === Number(y) && t.getMonth() + 1 === Number(m) && t.getDate() === Number(d) ? iso : 'bad';
  };
  const val = (id) => (id === 'dob' ? dobVal() : document.getElementById(id).value.trim());
  // Focus the field, then bring its whole block (label, box, message) to the middle: Safari's own focus scroll left the label under the top bar.
  const focusIn = (id) => { const el = document.getElementById(id); (el.tagName === 'FIELDSET' ? el.querySelector('input, select') : el).focus({ preventScroll: true }); (el.closest('.fld') || el).scrollIntoView({ block: 'center' }); };
  const checkRequired = (ids, emails = []) => {
    const good = ids.map((id) => setErr(id, val(id) ? (emails.includes(id) && !EMAIL.test(val(id)) ? 'Enter an email like name@example.com.' : '') : 'Please fill this in.'));
    const firstBad = ids.find((id, i) => !good[i]);
    if (firstBad) focusIn(firstBad);
    return !firstBad;
  };
  const notSent = (html) => `<div class="note-box" role="status">${ic('check')}<p>${html}</p></div>`;
  // Accounts are not open yet (17 Dec 2026): log in and sign up say so plainly, and never claim to save, send or log in.
  const acctSoon = () => `<div class="note-box acct-soon">${ic('info')}<p><b>Accounts open soon.</b> This is a preview: nothing you type here is saved or sent.</p></div>`;
  const notOpen = (html) => `<div class="note-box" role="status">${ic('info')}<p>${html}</p></div>`;
  // Emails are checked when you leave the field; a shown error clears as soon as it is fixed.
  const bindLive = (form) => {
    const check = (el, strict, mayClear = true) => {
      const v = el.value.trim();
      const good = EMAIL.test(v);
      el.closest('.fld').classList.toggle('ok', good);
      if (good) { if (mayClear) setErr(el.id, ''); }
      else if (strict && v) setErr(el.id, 'Enter an email like name@example.com.');
    };
    // A click that moves focus finishes before an error appears, so nothing jumps under the pointer.
    let pressing = false;
    let pending = null;
    const pressed = () => { pressing = true; };
    document.addEventListener('pointerdown', pressed);
    const released = () => {
      pressing = false;
      if (!pending) return;
      const el = pending;
      pending = null;
      setTimeout(() => { if (el.isConnected) check(el, true, false); }, 0);
    };
    window.addEventListener('pointerup', released);
    window.addEventListener('pointercancel', released);
    onLeave(() => {
      document.removeEventListener('pointerdown', pressed);
      window.removeEventListener('pointerup', released);
      window.removeEventListener('pointercancel', released);
    });
    form.addEventListener('focusout', (e) => {
      if (!e.target.matches('input[type="email"]')) return;
      if (pressing) pending = e.target; else check(e.target, true, false);
    });
    form.addEventListener('input', (e) => {
      const el = e.target;
      if (el.matches('input[type="email"]')) check(el, el.getAttribute('aria-invalid') === 'true');
      else if (el.getAttribute('aria-invalid') === 'true' && el.value.trim()) setErr(el.id, '');
    });
  };
  // Schools "Talk to us" and "Apply to be a mentor" save to Airtable "Enquiries" through /api/enquiry (17 Dec 2026).
  // A hidden box bots fill in; people never see it or tab to it.
  const trap = (id) => `<div class="ys-hp" aria-hidden="true"><label for="${id}">Leave this empty</label><input id="${id}" name="${id}-x" type="text" tabindex="-1" autocomplete="off" data-1p-ignore data-lpignore="true"></div>`;
  const newId = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID()
    : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)));
  const SERVER_SAYS = { required: 'Please fill this in.', email: 'Enter an email like name@example.com.', too_long: 'This is too long. Please shorten it.' };
  const bindEnquiry = (formId, type, map, required, emails, thanks) => {
    const f = document.getElementById(formId);
    bindLive(f);
    let started = Date.now(); const id = newId(); // the same id on a retry, so a send that did arrive is not saved twice
    const btn = f.querySelector('button[type="submit"]'); const label = btn.innerHTML;
    const alertEl = f.querySelector('.form-alert');
    let sending = false;
    const busy = (on) => { sending = on; btn.disabled = on; btn.innerHTML = on ? 'Sending…' : label; };
    // Leaving midway keeps what was typed (this tab only) until it is sent.
    const KEEP = `unsh-form-${formId}`;
    try {
      const kept = JSON.parse(sessionStorage.getItem(KEEP) || '{}');
      let back = false;
      Object.keys(map).forEach((el) => { const x = document.getElementById(el); if (x && typeof kept[el] === 'string' && kept[el] && !x.value) { x.value = kept[el]; back = true; } });
      if (back) started -= 2000; // typed earlier: a send straight after coming back is a person, not a bot (server minimum 1.5 s)
    } catch (err) { /* nothing kept */ }
    f.addEventListener('input', () => { try { const o = {}; Object.keys(map).forEach((el) => { o[el] = document.getElementById(el).value; }); sessionStorage.setItem(KEEP, JSON.stringify(o)); } catch (err) { /* storage full or off */ } });
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (sending) return;
      alertEl.textContent = '';
      if (!checkRequired(required, emails)) return;
      const fields = {};
      Object.entries(map).forEach(([el, name]) => { const v = val(el); if (v) fields[name] = v; });
      busy(true);
      const stop = new AbortController(); const timer = setTimeout(() => stop.abort(), 20000);
      let r = null;
      try {
        r = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: stop.signal,
          body: JSON.stringify({ type, fields, hp: f.querySelector('.ys-hp input').value, t: Date.now() - started, id }) });
      } catch (err) { r = null; } finally { clearTimeout(timer); }
      if (r && r.ok) {
        try { sessionStorage.removeItem(KEEP); } catch (err) { /* storage off */ }
        f.outerHTML = notSent(thanks);
        const n = main.querySelector('.note-box[role="status"]'); n.tabIndex = -1; n.focus();
        return;
      }
      busy(false);
      if (r && r.status === 400) {
        let j = {}; try { j = await r.json(); } catch (err) { /* no body */ }
        const codes = (j && j.codes) || {};
        const bad = Object.entries(map).filter(([, name]) => codes[name]);
        if (bad.length) { bad.forEach(([el, name]) => setErr(el, SERVER_SAYS[codes[name]] || 'Please check this.')); document.getElementById(bad[0][0]).focus(); return; }
      }
      // No answer at all is the connection; any answer from us is our side, so say so. Focus back on the button to retry;
      // the message is set on the next frame so a screen reader announces it even when it is the same as last time.
      const msg = !r ? 'Sorry, we couldn’t send this. Please check your connection and try again. What you typed is still here.'
        : r.status === 429 ? 'We limit how many messages can be sent in an hour. Please try again in an hour. What you typed is still here.'
          : 'Sorry, we couldn’t send this on our side. Please try again in a few minutes. What you typed is still here.';
      btn.focus();
      requestAnimationFrame(() => { alertEl.textContent = msg; });
    });
  };

  /* ---------- Schools ---------- */
  const schools = () => `<section class="page-head"><div class="wrap split">
    <div><h1>Bring real career conversations to your students</h1><p class="lead">Live sessions where mentors share the real route, for careers lessons and guidance. For schools and universities, built for under-18s from the start.</p>
      <div class="actions" style="margin-top:28px"><a class="btn btn-primary" href="#schools" data-scroll="contact">Talk to us ${ic('arrow')}</a><a class="btn btn-quiet" href="#safety">See the safety rules</a></div></div>
    <div class="photo"><img src="img/group.jpg" alt="Three students talking around a table"></div></div></section>
  <section class="section" style="padding-top:clamp(40px,5vw,72px)"><div class="wrap">
    <h2 style="margin-bottom:32px">What your students get</h2>
    <ul class="icards">
      <li><b>Many jobs</b><p>Mentors from many jobs tell the real route, setbacks included.</p></li>
      <li><b>Sessions that fit</b><p>Four quick questions match each student to mentors and sessions.</p></li>
      <li><b>Groups only</b><p>Under-18s join group sessions, never one-to-one.</p></li>
      <li><b>Every question checked</b><p>A host checks every question and runs each breakout room.</p></li></ul>
  </div></section>
  ${homeView.previewSection()}
  <section class="section field"><div class="wrap">
    <div class="section-head"><div><h2>Four steps for a school</h2></div><p class="lead">Your students do most of them.</p></div>
    <ol class="plan4">
      <li><b>Talk to us</b><p>Tell us your year groups and the jobs your students ask about.</p></li>
      <li><b>Pick sessions</b><p>Choose from the schedule, or ask us for a topic.</p></li>
      <li><b>Students sign up</b><p>Each student makes an account. A parent or guardian approves under-18s.</p></li>
      <li><b>Join live</b><p>Students join on Zoom from class or home.</p></li></ol>
  </div></section>
  <section class="section"><div class="wrap">
    <div class="h-row"><h2>Questions staff ask first</h2><a class="link" href="#schools" data-scroll="contact">Ask us something else ${ic('arrow')}</a></div>
    <div class="faq2"><div class="faq">
    <details><summary>How are mentors checked? ${ic('down')}</summary><p>Every mentor is interviewed and checked before they host, including the checks needed to work with under-18s.</p></details>
    <details><summary>What does it cost? ${ic('down')}</summary><p>Tell us how many students and sessions you have in mind, and we will send a quote.</p></details>
    </div><div class="faq">
    <details><summary>What do you keep about students? ${ic('down')}</summary><p>Only what we need to run sessions: name, email, date of birth, school stage, and a parent or guardian's email for under-18s. No phone numbers or home addresses.</p></details>
    <details><summary>Which countries can join? ${ic('down')}</summary><p>Sessions are online, and times show in each student's own time zone. Tell us where your school is and we will check the times suit your timetable.</p></details>
  </div></div></div></section>
  <section class="section tint" id="contact"><div class="wrap contact">
    <div><h2>Talk to us</h2><p class="lead">Tell us about your students and the jobs they ask about.</p>
      <ol class="next-steps">
        <li><b>We reply by email</b><span>With a few questions about your year groups.</span></li>
        <li><b>We plan sessions together</b><span>From the schedule, or a topic your students ask about.</span></li>
        <li><b>Your students sign up</b><span>A parent or guardian approves each under-18.</span></li></ol></div>
    <div class="form-card"><form class="form" id="contactForm" novalidate>
      <div class="row2">${fld('cname', 'Your name', 'text', 'autocomplete="name" maxlength="100"')}
      ${fld('cschool', 'School or university', 'text', 'autocomplete="organization" maxlength="150"')}</div>
      ${fld('cemail', 'Work email', 'email', 'autocomplete="email" maxlength="200"')}
      ${fld('cmsg', 'What would you like to know? <span class="f-opt">(optional)</span>', 'textarea', 'maxlength="2000"')}
      ${trap('cTrap')}<p class="err form-alert" role="alert"></p>
      <button class="btn btn-primary" type="submit">Send</button></form></div>
  </div></section>`;

  /* ---------- For mentors (door 3 on the front page; was 'Become a role model' until 15 Dec) ---------- */
  // A mentor beside the heading: Sofia among the samples, else the first real mentor with a photo.
  const becomeAside = () => { const m = person('sofia') || PEOPLE.find((p) => p.img) || PEOPLE[0];
    return `<figure class="photo"><img src="${photo(m.id)}" alt="${esc(m.name)}, ${esc(m.job.toLowerCase())} and UN/SH mentor"${m.id === 'sofia' ? ' style="object-position:50% 22%"' : ''}>
      <figcaption class="caption"><span class="badge"><span class="dot"></span>Mentor</span><span>${esc(m.name)}, ${esc(m.job.toLowerCase())}</span></figcaption></figure>`; };
  // The first screen says what it is and the next step (15 Dec): Apply jumps to the form.
  const become = () => `<section class="page-head"><div class="wrap head-split">
    <div><h1>Share the route you really took</h1><p class="lead">One hour, online, with students who want to know how you got there. The setbacks are the most useful part.</p>
      <div class="actions" style="margin-top:28px"><a class="btn btn-primary" href="#for-mentors" data-scroll="apply">Apply to be a mentor ${ic('arrow')}</a><a class="btn btn-quiet" href="#login">Already a mentor? Log in</a></div></div>
    ${becomeAside()}</div></section>
  <section class="section" style="padding-top:clamp(40px,5vw,72px)"><div class="wrap">
    <h2 style="margin-bottom:32px">Who we are looking for</h2>
    <ul class="icards three">
      <li><b>Any job</b><p>With or without a degree. Every kind of work has a route worth hearing.</p></li>
      <li><b>Honest about setbacks</b><p>Happy to talk about what went wrong, and what you did next.</p></li>
      <li><b>One hour</b><p>Time for one live session online, with a host beside you.</p></li></ul>
    <div class="ys-cta"><div><h3>Your Story, Their Next Chapter</h3><p>A questionnaire on your journey, values and passions, so we can match you with the right students. About 10 to 12 minutes.</p></div>
      <a class="btn btn-primary" href="#your-story">Start the questionnaire ${ic('arrow')}</a></div>
  </div></section>
  <section class="section tint" id="apply"><div class="wrap contact">
    <div><h2>Apply in five minutes</h2><p class="lead">Your job and your route in one line. We take it from there.</p>
      <ol class="next-steps">
        <li><b>A short call and checks</b><span>We get to know you and run the checks needed to work with under-18s.</span></li>
        <li><b>Build your profile</b><span>Your route, step by step, and what students can ask you.</span></li>
        <li><b>Host with a moderator</b><span>A UN/SH host runs the session and checks every question.</span></li></ol></div>
    <div class="form-card"><form class="form" id="applyForm" novalidate>
      <div class="row2">${fld('aname', 'Your name', 'text', 'autocomplete="name" maxlength="100"')}
      ${fld('aemail', 'Email', 'email', 'autocomplete="email" maxlength="200"')}</div>
      ${fld('ajob', 'Your job', 'text', 'autocomplete="organization-title" maxlength="100"', 'For example: nurse, sound engineer, accountant')}
      ${fld('aroute', 'Your route in one line', 'text', 'maxlength="200"', 'For example: Sciences / retook exams / medical degree / doctor')}
      ${trap('aTrap')}<p class="err form-alert" role="alert"></p>
      <button class="btn btn-primary" type="submit">Send application</button></form></div>
  </div></section>`;

  /* Focused pages (log in, sign up): no site menu or footer, only the logo and a way back (CSS: body[data-page]) */
  /* Continue with Google (user, 11 Dec): log in and sign up. A design preview: nothing is sent to Google; the real build uses Supabase's Google sign-in. */
  const gMark = '<svg class="g-mark" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  const googleBtn = (id) => `<button class="btn-google" type="button" id="${id}">${gMark}Continue with Google</button><p class="or"><span>or</span></p>`;

  // Back to site returns to the last real page (the router sets it), so Save a seat, then Log in, then Back lands on the session again.
  // '' until a real page was seen: Exit from the questions then goes to the student page, Back to site to the front page.
  let backTo = '';
  const FOCUSED = ['login', 'signup', 'match', 'your-story'];
  const authTop = () => `<div class="auth-top"><a class="mark" href="#home" aria-label="UN/SH home">UN<span>/</span>SH</a><a class="link back" href="#${esc(backTo || 'home')}">${ic('left')}Back to site</a></div>`;

  /* ---------- Sign up (step by step) ---------- */
  const su = { step: 1, who: '', name: '', email: '', dob: '', dobParts: {}, stage: '', guardian: '', consent: false, age: null, google: false };
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dobFld = (pt = {}) => `<fieldset class="fld dob" id="dob" aria-describedby="dob-h"><legend>Date of birth</legend><small id="dob-h">UN/SH is for students aged 16 and over.</small>
    <div class="dob-row"><div class="fld"><label class="f-sub" for="dob-d">Day</label><input id="dob-d" type="text" inputmode="numeric" maxlength="2" autocomplete="bday-day" value="${esc(pt.d || '')}"></div>
    <div class="fld"><label class="f-sub" for="dob-m">Month</label><select id="dob-m" autocomplete="bday-month"><option value="">Month</option>${MONTHS.map((n, i) => `<option value="${i + 1}"${String(pt.m) === String(i + 1) ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="fld"><label class="f-sub" for="dob-y">Year</label><input id="dob-y" type="text" inputmode="numeric" maxlength="4" autocomplete="bday-year" value="${esc(pt.y || '')}"></div></div><p class="err" id="dob-e"></p></fieldset>`;
  const dobParts = () => ({ d: (document.getElementById('dob-d') || {}).value || '', m: (document.getElementById('dob-m') || {}).value || '', y: (document.getElementById('dob-y') || {}).value || '' });
  const ageOf = (s) => {
    const b = toDate(s); const n = new Date();
    let a = n.getFullYear() - b.getFullYear();
    if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a -= 1;
    return a;
  };
  // Who you are: the same photo-led choices as the front page's three ways in (user 17 Dec: match the concept).
  const WHO = [['school', 'School student', 'Aged 16 to 18', 'student'], ['uni', 'University student', 'Use your university email', 'coding'], ['staff', 'Teacher or careers staff', 'For schools and universities', 'group'], ['role', 'Mentor', 'Share the route you took', 'grace']];
  const ageLine = (a) => (Number.isNaN(a) || a < 0 || a > 100 ? '' : a < 16 ? `You are ${a}. UN/SH is for students aged 16 and over.` : a < 18 ? `You are ${a}. Next, a parent or guardian approves your account.` : `You are ${a}. No parent approval needed.`);
  const signupBody = () => {
    const names = ['Who you are', 'About you', ...(su.age === null || su.age < 18 ? ['Parent approval'] : [])];
    const top = (n) => `<ol class="steps-named" aria-label="Sign-up steps">${names.map((t, i) => `<li${i + 1 === n ? ' aria-current="step"' : ''}${i + 1 < n ? ' class="is-done"' : ''}><i class="num" aria-hidden="true">${i + 1 < n ? ic('check') : i + 1}</i><span>${t}</span></li>`).join('')}</ol>`;
    if (su.step === 1) return `${top(1)}<fieldset class="fld"><legend>Who are you?</legend><div class="picks picks-door" style="margin-top:8px">${WHO.map(([v, t, s, img]) => `<label class="pick"><input type="radio" name="who" value="${v}"${su.who === v ? ' checked' : ''}><span class="door-vis"><img src="img/${img}.jpg" alt="" draggable="false"></span><span><b>${t}</b><small>${s}</small></span></label>`).join('')}</div><p class="err" id="who-e" role="alert"></p></fieldset>`;
    // With Google, name and email come from the Google account; date of birth is still asked (age and parent rules).
    const who = su.google
      ? `<p class="who-line"><span class="g-line">${gMark}Google connected</span><button class="link-btn" type="button" id="suEmail">Use email instead</button></p>`
      : `${googleBtn('suGoogle')}
      ${fld('name', 'Your name', 'text', `autocomplete="name" value="${esc(su.name)}"`)}
      ${fld('email', su.who === 'uni' ? 'University email' : 'Your email', 'email', `autocomplete="email" value="${esc(su.email)}"`, su.who === 'uni' ? 'We check it is a university address before 1:1 mentoring opens.' : '')}`;
    if (su.step === 2) return `${top(2)}
      ${who}
      ${dobFld(su.dobParts)}<p class="age-line" id="dob-age" aria-live="polite">${su.dob && su.dob !== 'bad' ? ageLine(ageOf(su.dob)) : ''}</p>
      ${su.who === 'school' ? `<div class="fld"><label for="stage">School stage</label><select id="stage"><option value="">Choose your stage</option>${['Final year of school', 'One year before the final year', 'Two years before the final year', 'Other'].map((o) => `<option${su.stage === o ? ' selected' : ''}>${o}</option>`).join('')}</select><p class="err" id="stage-e"></p></div>` : ''}`;
    if (su.step === 3) return `${top(3)}<div class="note-box">${ic('shield')}<p>You are under 18, so a parent or guardian approves your account before you can save a seat.</p></div>
      ${fld('guardian', 'Parent or guardian email', 'email', `autocomplete="off" value="${esc(su.guardian)}"`)}
      <label class="check"><input type="checkbox" id="consent"${su.consent ? ' checked' : ''}><span>I am happy for UN/SH to email my parent or guardian about my account.</span></label><p class="err" id="consent-e" role="alert"></p>`;
    return `<div class="done" role="status">
      <h2>Thanks for trying it.</h2><p>Accounts open soon. Nothing you typed was saved or sent, and no one was emailed.</p></div>
      <div class="actions">${match.result ? '<a class="btn btn-primary" href="#matches">See your matches</a>' : '<a class="btn btn-primary" href="#match">Find your mentors</a>'}<a class="btn btn-quiet" href="#webinars">Browse webinars</a></div>`;
  };
  const signupForm = () => `${signupBody()}${su.step < 4 ? `<div class="quiz-nav">${su.step > 1 ? '<button class="btn btn-quiet" type="button" id="suBack">Back</button>' : ''}<button class="btn btn-primary" type="submit" id="go">Continue</button></div>
    <p class="muted" style="font-size:15px">Already have an account? <a href="#login">Log in</a></p>` : ''}`;
  const signup = () => `<section class="auth2">${authTop()}<div class="wrap auth2-grid">
    <div class="auth2-form"><h1>Create your account</h1><p class="lead">It takes about two minutes.</p>
      ${su.step < 4 ? acctSoon() : ''}<form class="form" id="suForm" novalidate>${signupForm()}</form></div>
    ${(() => { const m = person('maya') || PEOPLE.find((p) => p.img) || PEOPLE[0]; return `<div class="auth2-side"><p>Students join live webinars with people who took <span class="hl-y">real routes.</span></p>
      <figure class="su-m"><img src="${photo(m.id)}" alt="" draggable="false"><figcaption><b>${esc(m.name)}</b><small>${esc(m.job)}</small>
        <span class="su-route">${m.route.map((r) => r.set ? `<mark><span class="sr">Setback: </span>${esc(r.t)}</mark>` : esc(r.t)).join(' <i aria-hidden="true">/</i> ')}</span></figcaption></figure></div>`; })()}
  </div></section>`;

  const signupStep = () => {
    if (su.step === 1) {
      const pick = main.querySelector('input[name="who"]:checked');
      if (!pick) {
        document.getElementById('who-e').textContent = 'Choose one to continue.';
        const firstRadio = main.querySelector('input[name="who"]');
        main.querySelectorAll('input[name="who"]').forEach((r) => r.setAttribute('aria-describedby', 'who-e'));
        firstRadio.focus();
        return;
      }
      if (pick.value === 'staff') { location.hash = 'schools'; return; }
      if (pick.value === 'role') { location.hash = 'for-mentors'; return; }
      su.who = pick.value;
      su.step = 2;
    } else if (su.step === 2) {
      Object.assign(su, su.google ? {} : { name: val('name'), email: val('email') }, { dob: val('dob'), dobParts: dobParts(), stage: su.who === 'school' ? val('stage') : '' });
      // Every problem shows at once: a date that does not exist is named together with anything left empty.
      const filledIn = checkRequired([...(su.google ? [] : ['name', 'email']), 'dob', ...(su.who === 'school' ? ['stage'] : [])], su.google ? [] : ['email']);
      if (su.dob === 'bad') setErr('dob', 'Enter a real date, for example 27 March 2009.');
      if (!filledIn || su.dob === 'bad') { const first = document.querySelector('#suForm [aria-invalid="true"]'); if (first) focusIn(first.id); return; }
      const age = ageOf(su.dob);
      const msg = su.dob === 'bad' ? 'Enter a real date, for example 27 March 2009.' : Number.isNaN(age) || age < 0 || age > 100 ? 'Check your date of birth.' : age < 16 ? 'UN/SH is for students aged 16 and over.' : '';
      if (!setErr('dob', msg)) { focusIn('dob'); return; }
      su.age = age;
      su.step = age < 18 ? 3 : 4;
    } else if (su.step === 3) {
      su.guardian = val('guardian');
      su.consent = document.getElementById('consent').checked;
      if (!checkRequired(['guardian'], ['guardian'])) return;
      if (!setErr('guardian', su.email && su.guardian.toLowerCase() === su.email.toLowerCase() ? 'Use your parent or guardian’s own email, not yours.' : '')) { document.getElementById('guardian').focus(); return; }
      const consent = document.getElementById('consent');
      document.getElementById('consent-e').textContent = su.consent ? '' : 'Tick the box so we can contact them.';
      if (su.consent) consent.removeAttribute('aria-describedby'); else { consent.setAttribute('aria-describedby', 'consent-e'); consent.focus(); return; }
      su.step = 4;
    }
    drawSignup();
  };
  const drawSignup = () => {
    const f = document.getElementById('suForm');
    if (su.step >= 4) document.querySelectorAll('main .acct-soon').forEach((n) => n.remove()); // the finish says it itself
    f.innerHTML = signupForm();
    const firstFocus = f.querySelector('input, a.btn');
    if (firstFocus) firstFocus.focus();
  };
  const bindSignup = () => {
    const f = document.getElementById('suForm');
    bindLive(f);
    const sayAge = (e) => { if (!/^dob-[dmy]$/.test(e.target.id)) return; const line = document.getElementById('dob-age'); const v = dobVal(); if (line) line.textContent = v && v !== 'bad' ? ageLine(ageOf(v)) : ''; };
    f.addEventListener('change', sayAge);
    f.addEventListener('input', sayAge);
    // A choice that leads to another page says so on the button before it is pressed (no surprise jump).
    f.addEventListener('change', (e) => { if (e.target.name !== 'who') return; const we = document.getElementById('who-e'); if (we) we.textContent = ''; const go = document.getElementById('go'); if (go) go.textContent = { staff: 'Go to the schools page', role: 'Go to the mentor page' }[e.target.value] || 'Continue'; });
    f.addEventListener('submit', (e) => { e.preventDefault(); signupStep(); });
    f.addEventListener('click', (e) => {
      // Switching between Google and email keeps what was typed.
      const keep = () => { ['name', 'email', 'stage'].forEach((id) => { const el = document.getElementById(id); if (el) su[id] = el.value.trim(); }); if (document.getElementById('dob')) { su.dob = dobVal(); su.dobParts = dobParts(); } };
      if (e.target.closest('#suGoogle')) { keep(); su.google = true; drawSignup(); return; }
      if (e.target.closest('#suEmail')) { keep(); su.google = false; drawSignup(); return; }
      if (!e.target.closest('#suBack')) return;
      su.step = Math.max(1, su.step - 1);
      drawSignup();
    });
  };

  const notFound = () => `${head('Page not found', 'We could not find that page.')}<section class="wrap" style="padding-bottom:96px"><a class="btn btn-primary" href="#home">Go to the home page</a></section>`;

  /* ---------- Reveal: routes draw in step by step as they scroll into view ---------- */
  const leaveHooks = [];
  const onLeave = (fn) => leaveHooks.push(fn);
  const reveal = () => {
    const items = [...main.querySelectorAll('.steps-v li, .timeline li, .route.reveal')];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('in')); return; }
    main.querySelectorAll('.steps-v, .timeline').forEach((list) => list.querySelectorAll('li').forEach((li, i) => { li.style.transitionDelay = `${i * 50}ms`; }));
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -40px 0px' });
    items.forEach((el) => io.observe(el));
    onLeave(() => io.disconnect());
  };

  /* ---------- One design on every page (17 Dec, user: "apply this design concept for all the pages") ----------
     Story pages: one screen per section on a laptop, section dots, a "next" line. Every page: the headline rises in
     word by word, and blocks arrive as they scroll into view. All of it is off with reduced motion. */
  const STORY = ['home', 'students', 'schools', 'for-mentors', 'safety'];
  const story = (key) => {
    const view = main.querySelector('.view');
    if (!view || !STORY.includes(key)) return;
    const secs = [...view.querySelectorAll(':scope > section')];
    if (secs.length < 2) return;
    if (!view.querySelector('.fr-dots')) {
      const name = (s, i) => (i ? (s.querySelector('h2')?.textContent.trim() || 'More') : 'Top');
      secs.forEach((s, i) => {
        s.classList.add('fr-sec');
        if (i < secs.length - 1) s.insertAdjacentHTML('beforeend', `<button class="fr-next" type="button" data-to="${i + 1}">${esc(name(secs[i + 1], i + 1))}<span class="fr-next-i">${ic('down')}</span></button>`);
      });
      view.insertAdjacentHTML('beforeend', `<nav class="fr-dots" aria-label="Sections of this page">${secs.map((s, i) => `<button type="button" data-to="${i}" aria-label="${esc(name(s, i))}"${i ? '' : ' aria-current="true"'}><span>${esc(name(s, i))}</span></button>`).join('')}</nav>`);
    }
    const dots = [...view.querySelectorAll('.fr-dots button')];
    const headH = () => document.querySelector('header').getBoundingClientRect().height;
    // Scroll the section under the menu and move focus to its heading, without changing the #page address.
    const goTo = (i) => {
      const s = secs[i];
      if (!s) return;
      const h = s.querySelector('h1, h2');
      if (h) { if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } // focus first: focusing later cancels a smooth scroll in Chrome
      scrollTo({ top: Math.round(s.getBoundingClientRect().top + scrollY - headH()), behavior: calm() ? 'instant' : 'smooth' });
    };
    view.addEventListener('click', (e) => { const b = e.target.closest('.fr-dots button, button.fr-next'); if (b) goTo(Number(b.dataset.to)); });
    const mark = (i) => {
      dots.forEach((d, k) => { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      // Only the current section shows its "next" line, so a passed one never shows through the see-through menu.
      secs.forEach((s, k) => s.toggleAttribute('data-away', k !== i));
      view.querySelector('.fr-dots').dataset.tone = secs[i].classList.contains('field') ? 'dark' : 'light';
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) mark(secs.indexOf(e.target)); }), { rootMargin: '-49% 0px -50% 0px' });
    secs.forEach((x) => io.observe(x));
    onLeave(() => io.disconnect());
  };
  // The page headline rises in word by word (screen readers read it whole).
  const rise = () => {
    main.querySelectorAll('.view h1:not([id])').forEach((h) => {
      if (h.querySelector('.hw') || !h.textContent.trim()) return;
      let k = 0;
      const walk = (n) => [...n.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((w) => { if (!w) return; if (/^\s+$/.test(w)) f.append(w); else { const sp = document.createElement('span'); sp.className = 'hw'; sp.style.setProperty('--i', k++); sp.textContent = w; f.append(sp); } });
          c.replaceWith(f);
        } else if (c.nodeType === 1) walk(c);
      });
      h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
      walk(h);
      const inner = document.createElement('span');
      inner.setAttribute('aria-hidden', 'true');
      inner.append(...h.childNodes);
      h.append(inner);
    });
  };
  // Blocks below the first screen arrive as they come into view; repeated cards and rows arrive one after another.
  const arrive = () => {
    const view = main.querySelector('.view');
    if (!view) return;
    const skip = '[data-reveal], [role="tabpanel"], .steps-v li, .timeline li, .route.reveal, .fr-dots, .fr-next, dialog, script';
    const tag = (el, d) => { if (!el.matches(skip) && !el.closest('[data-reveal]') && getComputedStyle(el).position !== 'sticky') { el.setAttribute('data-reveal', ''); el.style.setProperty('--d', `${d}ms`); } };
    [...view.querySelectorAll(':scope > section, :scope > div')].forEach((sec, si) => {
      if (si === 0) return; // the first screen has the headline's own entrance
      const wrap = sec.querySelector(':scope > .wrap') || sec;
      [...wrap.children].forEach((el, k) => {
        const kids = [...el.querySelectorAll(':scope > li, :scope > article, :scope > .card, :scope > .cr-card, :scope > a, :scope > div')];
        if (kids.length >= 3) kids.forEach((c, j) => tag(c, 80 + Math.min(j, 6) * 90));
        else tag(el, Math.min(k, 3) * 90);
      });
    });
    const items = [...view.querySelectorAll('[data-reveal]:not(.in)')];
    if (calm() || !('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('in')); return; }
    const rv = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px -8% 0px' }); // any overlap counts, so a block taller than the screen still arrives
    items.forEach((el) => rv.observe(el));
    onLeave(() => rv.disconnect());
  };

  /* ---------- Seat sheet on a session page ---------- */
  const bindSession = () => {
    const dlg = document.getElementById('seatSheet');
    const close = () => { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); document.getElementById('seat').focus(); };
    document.getElementById('seat').addEventListener('click', () => openModal(dlg));
    document.getElementById('seatClose').addEventListener('click', close);
    dlg.addEventListener('click', (e) => { if (outside(dlg, e)) close(); });
    bindSaves();
  };

  /* ---------- Router ---------- */
  const pagesView = PagesView({ esc, ic, person, photo, routeLine, sessionsOf, fmt, head, crumb, firstName, matchRow, match, fld, checkRequired, notSent, notOpen, acctSoon, onLeave, bindLive, authTop, googleBtn });
  const homeView = HomeView({ esc, ic, person, photo, routeLine, matchRow, sessionsOf, fmt, countdown, match, rankPeople, readWords, toggleIn, slot, bindSaves, onLeave,
    resetMatch: () => { match.a = fresh(); match.i = 0; match.fin = false; match.result = null; },
    rerender: (focusSel) => { go(true); const el = document.querySelector(focusSel); if (el) el.focus(); } });
  const storyView = StoryView({ esc, ic, fld, jumpTo: (y) => jumpTo(y), watchBar: (el) => { if (barWatch && el) { barWatch.disconnect(); barWatch.observe(el); } } });
  const ROUTES = {
    home: ['A mentorship platform for youth', homeView.front, homeView.bindFront],
    students: ['For students', homeView.html, homeView.bind],
    webinars: ['Live webinars', webinars, bindWebinars],
    'mentors': ['Mentors', pagesView.roleModels, pagesView.bindRoleModels],
    match: ['Find your mentors', matchPage, bindMatchPage],
    matches: ['Your mentors', matchesPage, bindMatches],
    schools: ['For schools', schools, () => { homeView.bindPreview(); bindEnquiry('contactForm', 'School', { cname: 'Name', cschool: 'School or university', cemail: 'Email', cmsg: 'Message' }, ['cname', 'cschool', 'cemail'], ['cemail'], '<b>Thank you.</b> We have your message and will reply by email. Meanwhile, <a href="#webinars">see the upcoming webinars</a>.'); }],
    safety: ['Safety and parents', pagesView.safety, pagesView.bindSafety],
    'your-story': [storyView.title, () => storyView.page(backTo === 'your-story' ? '' : backTo), storyView.bind],
    'for-mentors': ['For mentors', become, () => bindEnquiry('applyForm', 'Mentor', { aname: 'Name', aemail: 'Email', ajob: 'Job', aroute: 'Route in one line' }, ['aname', 'aemail', 'ajob', 'aroute'], ['aemail'], '<b>Thank you.</b> We have your application and will email you to arrange a short call. While you wait, <a href="#your-story">tell us your story</a>, so we can match you with the right students.')],
    signup: ['Sign up', signup, bindSignup],
    login: ['Log in', pagesView.login, pagesView.bindLogin],
  };
  const resolve = (h) => {
    if (Object.hasOwn(ROUTES, h)) return { key: h, title: ROUTES[h][0], html: ROUTES[h][1](), after: ROUTES[h][2] };
    const w = h.startsWith('webinar-') && WEBINARS.find((x) => `webinar-${x.id}` === h);
    if (w) return { key: 'webinars', title: w.title, html: webinar(w), after: bindSession };
    const p = h.startsWith('mentor-') && person(h.slice('mentor-'.length));
    if (p) return { key: 'mentors', title: p.name, html: pagesView.profile(p), after: pagesView.bindProfile };
    return { key: '', title: 'Page not found', html: notFound() };
  };

  const sheet = document.getElementById('sheet');
  const menu = document.querySelector('.menu');
  const setMenu = (open) => {
    sheet.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  };
  menu.addEventListener('click', () => setMenu(!sheet.classList.contains('open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet.classList.contains('open')) { setMenu(false); menu.focus(); } });

  main.addEventListener('click', (e) => {
    const a = e.target.closest('[data-scroll]');
    if (!a) return;
    e.preventDefault();
    const target = document.getElementById(a.dataset.scroll);
    // Land on the form itself: on a phone the form sits below the heading and intro, so go to the form; side by side
    // (laptop), go to the section so the heading shows too. Its blocks show at once instead of fading in late.
    const card = target.querySelector('.form-card') || target;
    const stacked = card.getBoundingClientRect().top - target.getBoundingClientRect().top > 120;
    const to = stacked ? card : target;
    target.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('in'));
    const navH = document.getElementById('nav').getBoundingClientRect().height;
    const firstField = target.querySelector('input');
    if (firstField) firstField.focus({ preventScroll: true }); // focus first: focusing after a smooth scroll cancels it in Chrome
    scrollTo({ top: Math.max(0, Math.round(to.getBoundingClientRect().top + scrollY - navH - (stacked ? 16 : 0))), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  let first = true;
  let under = null; // the page on screen
  let underKey = ''; // its route key ('' for a missing page)
  // Jump without the page-wide smooth scroll, so a new page simply starts at the top.
  const jumpTo = (y) => {
    const root = document.documentElement;
    const before = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    void getComputedStyle(root).scrollBehavior; // apply the style before scrolling
    window.scrollTo(0, y);
    root.style.scrollBehavior = before;
  };
  const go = (stay = false) => {
    let h = location.hash.slice(1) || 'home';
    // Old links from the self-assessment days still work.
    const OLD = { quiz: 'match', 'quiz-result': 'matches', 'role-models': 'mentors', become: 'for-mentors' };
    // Mentor wording (15 Dec): old role model links still work.
    const alias = Object.hasOwn(OLD, h) ? OLD[h] : h.startsWith('role-model-') ? `mentor-${h.slice('role-model-'.length)}` : null;
    if (alias) { h = alias; history.replaceState(null, '', `#${h}`); }
    leaveHooks.splice(0).forEach((fn) => fn());
    const y = window.scrollY;
    if (h === 'signup' && su.step === 4) Object.assign(su, { step: 1, who: '', name: '', email: '', dob: '', dobParts: {}, stage: '', guardian: '', consent: false, age: null, google: false });
    // The page being left becomes the way back from log in and sign up: only a real page, never a focused or missing one.
    if (under && under !== h && underKey && !FOCUSED.includes(underKey)) backTo = under;
    const v = resolve(h);
    document.body.dataset.page = v.key; // log in, sign up and the matching questions are focused pages: no site menu or footer (CSS)
    main.innerHTML = `<div class="view">${v.html}</div>`;
    under = h;
    underKey = v.key;
    document.title = `UN/SH: ${v.title}`;
    document.documentElement.classList.toggle('fr-js', !calm());
    if (v.after) v.after();
    reveal();
    story(v.key);
    rise();
    if (v.key !== 'home') arrive();
    // A mentor's own page keeps "Mentors" marked in the menu (15 Dec: the menu lists the site pages again).
    const navKey = v.key.startsWith('mentor-') ? 'mentors' : v.key;
    document.querySelectorAll('.nav-links a').forEach((a) => { if (a.getAttribute('href') === `#${navKey}`) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    setMenu(false);
    if (stay === true) jumpTo(y);
    else if (!first) { jumpTo(0); (['match', 'your-story'].includes(v.key) ? document.getElementById('qtext') : main).focus({ preventScroll: true }); }
    first = false;
  };
  window.addEventListener('hashchange', () => go());

  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  // Real content first when it comes in time (content.js), otherwise the samples.
  Promise.resolve(window.UNSH_CONTENT).then(() => go(), () => go());
}
