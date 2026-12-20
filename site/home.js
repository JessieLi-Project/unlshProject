// UN/SH front page (15 Dec: ADPList-style homepage with three options) and the student page: layout C, match first (Jessie, 9 and 11 Dec 2026).
// site.js passes its helpers in as `u`. Content follows JESSIE-MESSAGES.md.
const HomeView = (u) => {
  const { esc, ic, person, photo, routeLine, matchRow, sessionsOf, fmt, countdown, match, rankPeople, readWords } = u;

  const upcoming = () => {
    const all = [...WEBINARS].sort((a, b) => a.start.localeCompare(b.start));
    const now = Date.now();
    const ahead = all.filter((w) => new Date(w.start).getTime() + (w.len || 60) * 60000 > now);
    return ahead.length ? ahead : all;
  };

  /* Match first (Jessie, 11 Dec: a dialogue box like ADPList's instead of a self-assessment).
     Question 1 of "Find your mentors" sits on the home page: each tick updates who fits; the rest are on their own page (#match). */
  const started = () => Boolean(match.a.topics.length || match.a.looking || match.a.who.length || match.a.stage || match.a.words);
  const heroDone = () => Boolean(match.result) && (match.fin || !started());
  const personRow = (m) => {
    const p = person(m.id);
    const set = p.route.find((r) => r.set);
    const line = m.why && m.why.length ? m.why[0] : (set ? set.t : '');
    return `<div class="match hm-person"><img src="${photo(p.id)}" alt=""><div><strong>${esc(p.name)}</strong><small>${esc(p.job)}${line ? ` · ${esc(line)}` : ''}</small></div><a class="btn btn-quiet btn-sm" href="#mentor-${p.id}" aria-label="View ${esc(p.name)}">View</a></div>`;
  };
  const heroPeople = () => (heroDone() ? match.result.people : rankPeople(match.a).people).slice(0, 2);
  const picked = () => match.a.topics.filter((t) => t !== 'unsure').length;
  const heroLabel = () => (heroDone() ? 'Your mentors' : picked() ? 'Who fits so far' : 'Mentors you could meet');
  const goLabel = () => (!match.a.topics.length ? 'Find my mentors' : match.i > 1 ? 'Carry on where you left off' : 'Next: three quick questions');
  const liveText = () => `${heroLabel()}: ${heroPeople().map((m) => person(m.id).name).join(', ')}.`;
  const heroMatch = () => {
    const done = heroDone();
    const ask = done
      ? `<div class="hq-done"><p class="muted">You have three mentors and webinars to join.</p>
          <div class="actions"><a class="btn btn-primary btn-sm" href="#matches">See your matches ${ic('arrow')}</a><button class="btn btn-quiet btn-sm" type="button" id="hmReset">Start again</button></div></div>`
      : `<div class="hq-q"><p class="hq-text" id="hmText">What are you curious about?</p>
          <div class="ticks-grid hm-ticks" role="group" aria-labelledby="hmText">${[...TOPICS.map((t) => [t.id, t.name]), ['unsure', 'Not sure yet']].map(([id, t]) => `<button class="tick" type="button" data-id="${id}" aria-pressed="${match.a.topics.includes(id)}"><span>${esc(t)}</span><span class="box" aria-hidden="true">${ic('check')}</span></button>`).join('')}</div></div>`;
    return `<div class="mix hm" id="heroMatch" data-done="${done}">
      <div class="mix-head"><p class="h-sm">Find your mentors</p><span>${done ? 'Matched' : '1 of 4<span class="hm-any"> · Tick any</span>'}</span></div>
      ${ask}
      <div class="matches hm-people"><p class="matches-label">${heroLabel()}</p>${heroPeople().map(personRow).join('')}</div>
      ${done ? '' : `<a class="btn btn-primary hm-go" href="#match">${goLabel()} ${ic('arrow')}</a>`}
      <p class="sr" id="hmLive" aria-live="polite"></p>
    </div>`;
  };

  // Draw the card again (when it flips between questions and matches); the live region stays.
  const redrawHero = (focusId) => {
    const box = document.getElementById('heroMatch');
    if (!box) return;
    const live = box.querySelector('#hmLive');
    const tpl = document.createElement('template');
    tpl.innerHTML = heroMatch();
    const fresh = tpl.content.firstElementChild;
    fresh.querySelector('#hmLive').replaceWith(live);
    box.replaceWith(fresh);
    bindHeroMatch();
    const f = focusId && (fresh.querySelector(`.tick[data-id="${focusId}"]`) || fresh.querySelector('.tick, a.btn'));
    if (f) f.focus({ preventScroll: true });
  };
  const bindHeroMatch = () => {
    const box = document.getElementById('heroMatch');
    if (!box) return;
    box.addEventListener('click', (e) => {
      const t = e.target.closest('.tick');
      if (t) {
        match.a.topics = u.toggleIn(match.a.topics, t.dataset.id);
        const live = box.querySelector('#hmLive');
        if (String(heroDone()) !== box.dataset.done) { redrawHero(t.dataset.id); live.textContent = liveText(); return; }
        box.querySelectorAll('.tick').forEach((b) => b.setAttribute('aria-pressed', String(match.a.topics.includes(b.dataset.id))));
        // Update the people and the button in place, so focus stays on the tick.
        const tpl = document.createElement('template');
        tpl.innerHTML = heroMatch();
        const was = [...box.querySelectorAll('.hm-person strong')].map((x) => x.textContent).join();
        const fresh = tpl.content.querySelector('.hm-people');
        if ([...fresh.querySelectorAll('.hm-person strong')].map((x) => x.textContent).join() !== was) fresh.classList.add('swap');
        box.querySelector('.hm-people').replaceWith(fresh);
        const go = box.querySelector('.hm-go');
        if (go) go.innerHTML = tpl.content.querySelector('.hm-go').innerHTML;
        live.textContent = liveText();
        return;
      }
      // Ticks given here answer question 1: the questions page carries on from question 2; with none, it starts at 1.
      if (e.target.closest('.hm-go')) match.i = match.a.topics.length ? Math.max(match.i, 1) : 0;
      if (e.target.closest('#hmReset')) {
        u.resetMatch();
        redrawHero('first');
      }
    });
  };

  /* ---------- Sections ---------- */
  const heroSection = () => {
    const next = upcoming()[0];
    const t = fmt(next);
    return `<section class="hero"><div class="wrap">
      <div class="hero-top">
        <h1>Your next step starts with one good conversation.</h1>
        <div class="hero-side"><p class="lead">Tell us what you’re curious about and we match you with mentors. Hear their real route in a live webinar, then ask your questions in small rooms.</p>
          <div class="actions"><a class="btn btn-primary" href="#match">Find your mentors ${ic('arrow')}</a><a class="btn btn-quiet" href="#webinars">Browse webinars</a></div></div>
      </div>
      <div class="hero-demo">${heroMatch()}
        <figure class="photo hero-photo" style="margin:0"><img src="img/student.jpg" alt="A student smiling, waiting for a webinar to start">
          <figcaption class="caption"><span class="badge"><span class="dot"></span>Next live</span><span>${esc(next.title)}, <span class="num">${t.day} ${t.date}</span></span><span class="muted">${countdown(next)}</span></figcaption></figure>
      </div></div></section>`;
  };

  // How your own words become key points: one example, read by the same reader the matching uses.
  const DEMO_WORDS = 'I love maths, but I’m not sure university is for me. Maybe a gap year?';
  const wordsDemo = () => {
    const r = readWords(DEMO_WORDS);
    return `<figure class="words-demo"><figcaption class="matches-label">How your own words become key points</figcaption>
      <blockquote>“${r.html}”</blockquote>
      <ul class="kps">${r.kps.map((k) => `<li class="kp">${esc(k)}</li>`).join('')}</ul>
      <p class="muted">An AI picks out the key points. We match them with mentors who took that route.</p></figure>`;
  };

  const journeySection = () => `<section class="section field steps" id="how"><div class="wrap">
    <div class="section-head"><div><h2>Discover, explore, ask</h2></div><p class="lead">Three steps from not knowing what you like to asking someone who does the job.</p></div>
    <div class="tabs" role="tablist" aria-label="How it works">
      <button class="tab" role="tab" id="t1" aria-controls="p1" aria-selected="true"><i>1</i>Discover</button>
      <button class="tab" role="tab" id="t2" aria-controls="p2" aria-selected="false" tabindex="-1"><i>2</i>Explore</button>
      <button class="tab" role="tab" id="t3" aria-controls="p3" aria-selected="false" tabindex="-1"><i>3</i>Ask</button>
    </div>
    <div class="panel" role="tabpanel" id="p1" aria-labelledby="t1">
      <div><h3>Tell us what you’re after.</h3><p class="muted">Four quick questions: what you’re curious about, what you’re looking for, where you are and who you’d like to hear from. Add a line in your own words if you like. You get mentors and webinars that fit.</p><a class="link" href="#match">Find your mentors ${ic('arrow')}</a></div>
      ${wordsDemo()}
    </div>
    <div class="panel" role="tabpanel" id="p2" aria-labelledby="t2" hidden>
      <div><h3>Explore jobs through live webinars.</h3><p class="muted">Your matches point you to webinars on the topics you want to hear about. Each one is an hour with someone who does the job.</p><a class="link" href="#webinars">See all webinars ${ic('arrow')}</a></div>
      <div class="matches">${upcoming().filter((w) => !nextLive().includes(w)).slice(0, 3).map((w) => matchRow(w, true)).join('')}</div>
    </div>
    <div class="panel" role="tabpanel" id="p3" aria-labelledby="t3" hidden>
      <div><h3>Ask in a small breakout room.</h3><p class="muted">After the talk you move to a small room with a host. That is where you ask what you really want to know. The host checks every question first.</p><a class="link" href="#safety">How we keep sessions safe ${ic('arrow')}</a></div>
      <div class="live"><div class="photo"><img src="img/coding.jpg" alt="Students in a breakout room with their host"></div><div class="ask">How did you pick your first job?<span>${ic('check')}Approved</span></div></div>
    </div></div></section>`;

  /* Who appears where on home (user, 11 Dec: no person or line twice): Next live shows the first three sessions not by Aisha,
     whose story follows it; the Explore tab shows the sessions after those; the story is Aisha's, the preview takes the next host not shown, and the mentor cards are a row, not a second photo-left split. */
  // 15 Dec: the story and the session preview left the student page; mentor cards show people not in Next live first.
  const nextLive = () => upcoming().slice(0, 3);
  const cast = () => {
    const shown = nextLive().map((w) => w.host);
    const pv = upcoming().find((w) => !shown.includes(w.host)) || upcoming()[0];
    const cards = [...PEOPLE].sort((a, b) => shown.includes(a.id) - shown.includes(b.id)).slice(0, 4);
    return { pv, cards };
  };

  /* Live session preview: four steps drawn as product screens. */
  const STEPS = [
    ['The talk', 'The mentor presents to the whole group.'],
    ['Breakout rooms', 'Everyone moves to a small room with a host.'],
    ['Your question', 'You ask your question. It goes to the host first.'],
    ['Approved', 'The host approves it and it is asked. Anything unsuitable never reaches the room.'],
  ];
  // Shown on the schools page since 15 Dec (tint band there).
  const previewSection = () => {
    const w = cast().pv;
    const h = person(w.host);
    return `<section class="section tint" id="preview-sec"><div class="wrap">
    <div class="section-head"><div><h2>See a session before you join</h2></div><p class="lead">Every webinar runs the same way, so students, parents and staff know what to expect.</p></div>
    <div class="pv" id="preview">
      <div class="pv-stage" aria-live="polite">
        <div class="pv-pane" data-step="1">
          <div class="pv-bar"><span class="badge"><span class="dot"></span>Live</span><span>${esc(w.title)}</span></div>
          <div class="pv-talk"><img src="${photo(h.id)}" alt=""><div><p class="h-sm">${esc(h.name)}</p><p class="pv-job">${esc(h.job)}</p></div></div>
          <p class="pv-note">${ic('users')}Questions wait for the breakout rooms.</p>
        </div>
        <div class="pv-pane" data-step="2" hidden>
          <div class="pv-bar"><span class="badge plain">Breakout rooms</span><span>Small groups</span></div>
          <div class="pv-rooms">${['A', 'B', 'C', 'D'].map((r, i) => `<div class="pv-room${i === 1 ? ' on' : ''}"><b>Room ${r}</b><span>Host on</span>${i === 1 ? '<em>You are here</em>' : ''}</div>`).join('')}</div>
        </div>
        <div class="pv-pane" data-step="3" hidden>
          <div class="pv-bar"><span class="badge plain">Room B</span><span>Ask the mentor</span></div>
          <div class="pv-ask"><p class="pv-msg">What would you do differently if you started again?</p><p class="pv-status">${ic('clock')}Waiting for the host</p></div>
        </div>
        <div class="pv-pane" data-step="4" hidden>
          <div class="pv-bar"><span class="badge plain">Room B</span><span>Ask the mentor</span></div>
          <div class="pv-ask"><p class="pv-msg">What would you do differently if you started again?</p><p class="pv-status ok">${ic('check')}Approved by the host</p>
            <p class="pv-reply"><b>${esc(h.name.split(' ')[0])}:</b> Good question. I would ask for help much sooner…</p></div>
        </div>
      </div>
      <div class="pv-side">
        <ol class="pv-steps">${STEPS.map(([t, d], i) => `<li><button type="button" data-go="${i + 1}" aria-current="${i === 0 ? 'step' : 'false'}"><i>${i + 1}</i><span><b>${t}</b><small>${d}</small></span></button></li>`).join('')}</ol>
        <div class="pv-ctrl"><button class="btn btn-quiet btn-sm" type="button" id="pvBack" aria-label="Previous step">${ic('right')}</button><button class="btn btn-primary btn-sm" type="button" id="pvPlay">Play</button><button class="btn btn-quiet btn-sm" type="button" id="pvNext" aria-label="Next step">${ic('right')}</button></div>
        
      </div>
    </div></div></section>`;
  };

  const bindPreview = () => {
    const root = document.getElementById('preview');
    if (!root) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let step = 1;
    let timer = null;
    let touched = false;
    const STEP_MS = 4200;
    const play = document.getElementById('pvPlay');
    const stage = root.querySelector('.pv-stage');
    const show = (n) => {
      step = ((n - 1 + 4) % 4) + 1;
      root.querySelectorAll('.pv-pane').forEach((p) => { p.hidden = Number(p.dataset.step) !== step; });
      root.querySelectorAll('[data-go]').forEach((b) => b.setAttribute('aria-current', Number(b.dataset.go) === step ? 'step' : 'false'));
    };
    const stop = () => { clearInterval(timer); timer = null; play.textContent = 'Play'; stage.setAttribute('aria-live', 'polite'); };
    // Plays through once and stops on the last step; quiet for screen readers while it plays.
    const start = () => {
      stop();
      if (step === 4) show(1);
      stage.setAttribute('aria-live', 'off');
      play.textContent = 'Pause';
      timer = setInterval(() => { show(step + 1); if (step === 4) stop(); }, STEP_MS);
    };
    const manual = (n) => { touched = true; stop(); show(n); };
    play.addEventListener('click', () => { touched = true; if (timer) stop(); else start(); });
    document.getElementById('pvNext').addEventListener('click', () => manual(step + 1));
    document.getElementById('pvBack').addEventListener('click', () => manual(step - 1));
    root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => manual(Number(b.dataset.go))));
    // Autoplay once when it first scrolls into view (unless the visitor already took over), pause when it leaves the screen.
    if (!reduce && 'IntersectionObserver' in window) {
      let played = false;
      const io = new IntersectionObserver((entries) => {
        const e = entries[entries.length - 1];
        if (e.intersectionRatio >= 0.35 && !played && !touched) { played = true; start(); }
        if (!e.isIntersecting && timer) stop();
      }, { threshold: [0, 0.35] });
      io.observe(root);
      u.onLeave(() => { io.disconnect(); stop(); });
    } else {
      u.onLeave(stop);
    }
  };

  const sessionsSection = () => `<section class="section tint"><div class="wrap">
    <div class="section-head"><div><h2>Next live webinars</h2><p class="muted" style="margin-top:8px">Times are shown in your time zone.</p></div><a class="link" href="#webinars">All webinars ${ic('arrow')}</a></div>
    <ul class="sched">${nextLive().map(u.slot).join('')}</ul></div></section>`;

  /* Mentors (user, 11 Dec): one row of portrait cards, so it never repeats the preview's photo-left layout. */
  const mentorCard = (p) => {
    const n = sessionsOf(p.id)[0];
    const t = n && fmt(n);
    const sb = p.route.find((r) => r.set);
    return `<li class="cr-card"><img class="cr-photo" src="${photo(p.id)}" alt="">
        <div class="cr-body"><h3><a href="#mentor-${p.id}">${esc(p.name)}</a></h3><p class="person-job">${esc(p.job)}</p>
          ${sb ? `<p class="cr-set"><span class="sr">Setback: </span>${esc(sb.t)}</p>` : ''}<p class="cr-next num">${t ? `Next: ${t.day} ${t.date}` : 'No date yet'}</p></div></li>`;
  };
  const peopleSection = () => `<section class="section"><div class="wrap">
    <div class="section-head"><div><h2>Meet more mentors</h2></div><a class="link" href="#mentors">All mentors ${ic('arrow')}</a></div>
    <ul class="cast-row">${cast().cards.map(mentorCard).join('')}</ul>
  </div></section>`;

  const moreSection = () => `<section class="section tint close"><div class="wrap">
    <div class="cta-card">
      <div><h2>Not sure where to start?</h2><p class="lead">Four quick questions and a line in your own words. See who fits you straight away.</p></div>
      <a class="btn btn-light" href="#match">Find your mentors ${ic('arrow')}</a></div>
    <p class="become-line"><b>Took a route nobody planned?</b> Students want to hear it. <a class="link" href="#for-mentors">Become a mentor ${ic('arrow')}</a></p></div></section>`;

  const ORDER = {
    // Students (user, 11 Dec): three chapters. Discover (matching, how it works, what is on) -> Meet people (one story, more mentors) -> Trust (a session, safety, questions).
    // Jessie, 15 Dec ("very chaotic", "too much content"): five sections. Safety, the session preview and questions live on the schools and safety pages.
    student: [heroSection, journeySection, sessionsSection, peopleSection, moreSection],
  };

  const bindTabs = () => {
    const tabs = [...document.querySelectorAll('#how [role="tab"]')];
    const show = (tab) => tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !on;
      panel.classList.toggle('enter', on);
    });
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(t));
      t.addEventListener('keydown', (e) => {
        const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
        if (!(e.key in keys)) return;
        e.preventDefault();
        const next = tabs[(keys[e.key] + tabs.length) % tabs.length];
        show(next);
        next.focus();
      });
    });
  };

  // Students only (15 Dec): school staff have their own page (#schools), so there is no audience switch any more.
  const html = () => ORDER.student.map((f) => f()).join('');
  const bind = () => {
    bindHeroMatch();
    bindTabs();
    u.bindSaves();
  };

  /* Front page. Jessie, 15 Dec: say we are a mentorship platform for youth, then 3 options, each to its own page.
     User, 15 Dec: a real homepage (about, how it works, mentors, webinars, safety, FAQ), in our own identity, not ADPList's.
     Critique, 15 Dec (user chose "route hero"): the three options are the hero's own actions, so they sit on the first
     screen at every size, and a real mentor's route, setback marked in yellow, stands where a stock photo would.
     The hero mentor is not repeated in the mentor row or the webinar list below it. */
  /* 17 Dec (user: "too AI-ish, not corporate, not interactive, no movement"; references ADPList, Pathful, haziqdafren.web.id).
     Kept: white, ReliefX navy + yellow, Funnel fonts, Jessie's three options first, the copy. New: one screen per section with
     section dots and a "next" line (haziqdafren.web.id); a big tight headline (ADPList); navy and white take turns; motion that
     explains (the route draws, About fills in as it is read, each step plays once), never loops, and is off for reduced motion. */
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frontCast = () => {
    const host = person('daniel') || person(upcoming()[0].host);
    const web = upcoming().find((w) => w.host === host.id);
    const row = PEOPLE.filter((p) => p.id !== host.id);
    const list = upcoming().filter((w) => w.host !== host.id).slice(0, 3);
    return { host, web, row, list };
  };
  // [section class, dot label, the line at its foot that leads to the next one]
  const SECS = [
    ['fr-hero', 'Top', 'Why the real route matters'],
    ['fr-about', 'About UN/SH', 'How UN/SH works'],
    ['front-how', 'How it works', 'Meet the mentors'],
    ['fr-mentors', 'Mentors', 'See the next webinars'],
    ['fr-sessions', 'Webinars', 'How we keep under‑18s safe'],
    ['fr-safe', 'Safety', 'Questions people ask'],
    ['fr-faq', 'Questions', 'Where would you like to start?'],
    ['fr-close', 'Start', ''],
  ];
  const nextLine = (i) => (SECS[i][2] ? `<button class="fr-next" type="button" data-to="${i + 1}">${SECS[i][2]}<span class="fr-next-i">${ic('down')}</span></button>` : '');
  const dotsNav = () => `<nav class="fr-dots" aria-label="Sections of this page">${SECS.map(([, label], i) => `<button type="button" data-to="${i}" aria-label="${label}"${i ? '' : ' aria-current="true"'}><span>${label}</span></button>`).join('')}</nav>`;
  const DOORS = [
    ['#students', 'student', "I'm a student", 'Find mentors whose route fits you.', 'img/student.jpg'],
    ['#schools', 'school', 'I work at a school', 'Live mentor sessions for schools and universities.', 'img/group.jpg'],
    ['#for-mentors', 'mentor', 'I am, or want to be, a mentor', 'Share the route you really took.', 'img/grace.jpg'],
  ];
  // The three ways in, as even rows: a real picture, the words, an arrow. Used in the hero and again at the end.
  const ways = (id, label, delay = 0) => `${label ? `<p class="fr-ask" id="${id}" data-reveal style="--d:${delay}ms">${label}</p>` : ''}
    <ul class="fr-ways" role="list" aria-labelledby="${id}">${DOORS.map(([href, kind, title, text, img], k) => `<li data-reveal style="--d:${delay + 60 + k * 70}ms"><a class="door door-${kind}" href="${href}">
      <span class="door-vis"><img src="${img}" alt="" draggable="false"></span><span class="door-text"><b>${title}</b><span>${text}</span></span>${ic('arrow')}</a></li>`).join('')}</ul>`;
  // The headline, word by word, so it can rise in on arrival; "real route." keeps the yellow highlight.
  const heroTitle = () => {
    let k = 0;
    const wd = (s) => s.split(' ').map((w) => `<span class="hw" style="--i:${k++}">${esc(w)}</span>`).join(' ');
    return `<h1 tabindex="-1" aria-label="Mentors who share the real route."><span aria-hidden="true">${wd('Mentors who share the')} <span class="hl">${wd('real route.')}</span></span></h1>`;
  };
  // A real mentor (user 17 Dec: a real photo, not a drawn glow): the photo, and beside it a plain note with their route on
  // one straight line, the setback in yellow, and their next webinar.
  const routeCard = (c) => {
    const p = c.host;
    const i = p.route.findIndex((r) => r.set);
    const set = p.route[i] || {};
    const t = c.web && fmt(c.web);
    return `<figure class="fr-route" aria-label="${esc(p.name)}'s route" style="--n:${p.route.length}">
      <div class="rt-photo"><img src="${photo(p.id)}" alt="" width="533" height="800" draggable="false"></div>
      <figcaption class="rt-card">
        <p class="rt-head"><a class="fr-who" href="#mentor-${p.id}">${esc(p.name)}</a><small>${esc(p.job)}</small></p>
        <ol class="rt-stops">${p.route.map((r) => `<li class="rt-stop${r.set ? ' set' : ''}"><span class="rt-dot"></span>${r.set ? '<span class="sr">Setback: </span>' : ''}<span class="rt-t">${esc(r.t)}</span></li>`).join('')}</ol>
        <p class="rt-note">${esc(set.d || '')}</p>
        ${t ? `<a class="rt-web" href="#webinar-${c.web.id}"><span><small>Next webinar, ${t.day} ${t.date} · ${esc(countdown(c.web))}</small><b>${esc(c.web.title)}</b></span>${ic('arrow')}</a>` : ''}
      </figcaption>
    </figure>`;
  };
  // Mentors (ADPList's row you can swipe): each card carries its own route, the setback stop in yellow.
  const frMentor = (p, k) => {
    const nx = sessionsOf(p.id)[0];
    const t = nx && fmt(nx);
    const sb = p.route.find((r) => r.set);
    return `<li class="cr-card" data-reveal style="--d:${Math.min(k, 3) * 70}ms"><div class="cr-ph"><img class="cr-photo" src="${photo(p.id)}" alt="" draggable="false"></div>
      <div class="cr-body"><h3><a href="#mentor-${p.id}" draggable="false">${esc(p.name)}</a></h3><p class="person-job">${esc(p.job)}</p>
        <p class="cr-route" aria-hidden="true">${p.route.map((r) => `<i${r.set ? ' class="set"' : ''}></i>`).join('')}</p>
        ${sb ? `<p class="cr-set"><span class="sr">Setback: </span>${esc(sb.t)}</p>` : ''}<p class="cr-next num">${t ? `Next: ${t.day} ${t.date}` : 'No date yet'}</p></div></li>`;
  };
  // Webinars as an agenda: the date first, the whole row opens the webinar.
  const sessionRow = (w, k) => {
    const h = person(w.host);
    const t = fmt(w);
    const [dd, mm] = t.date.split(' ');
    return `<li class="fs-card" data-reveal style="--d:${k * 80}ms"><p class="fs-date num" aria-hidden="true"><b>${dd}</b><span>${mm}</span></p>
      <div class="fs-main"><p class="fs-when num"><span class="sr">${t.date}, </span>${t.day}, ${t.time} <span class="tz">${esc(t.tz)}</span><span class="fs-in">${esc(countdown(w))}</span></p>
        <h3><a href="#webinar-${w.id}">${esc(w.title)}</a></h3></div>
      <p class="slot-host"><img src="${photo(h.id)}" alt="">${esc(h.name)}, ${esc(h.job.toLowerCase())}</p><span class="fs-go">${ic('arrow')}</span></li>`;
  };
  // The safety rules in the order a session runs: sign-up, the talk, the rooms, each question.
  const RULES = [
    ['Parent approval', 'A parent or guardian approves sign-up.'],
    ['Groups only', 'Under-18s join group webinars, never one-to-one.'],
    ['Safe rooms', 'Each breakout room has a host.'],
    ['Every question checked', 'A host checks every question before it is asked.'],
  ];
  // Critique, 15 Dec: the safety rules live in one place (the section above the FAQ); answers point there instead of repeating them.
  const FAQ = [
    ['Who can join?', 'Students from 16 up to university. Under-18s take part under the four safety rules above.'],
    ['Is there one-to-one mentoring?', 'Not yet. It comes later, for university students. Until then, every session is a group webinar.'],
    ['How do I find the right mentor?', 'Answer four quick questions and add a line in your own words. You then see the mentors whose route fits you.'],
    ['What happens in a webinar?', 'A mentor talks to the whole group about their route. Then everyone moves to small breakout rooms to ask questions.'],
    ['How can my school or university take part?', 'Send us a message from the For schools page. Tell us about your students and the jobs they ask about.'],
    ['How do I become a mentor?', 'Apply on the For mentors page. Tell us about your route, setbacks included. The next steps are listed there.'],
  ];
  const faqCol = (list) => `<div class="faq">${list.map(([q, ans]) => `<details><summary>${q} ${ic('down')}</summary><p>${ans}</p></details>`).join('')}</div>`;
  // About: the statement fills in word by word as it is read; "wrong turns too." ends in yellow.
  const SAY = [['Careers talks show the finished job. On UN/SH, mentors share the whole route,', ''], ['wrong turns too.', ' y']];
  const sayWords = () => SAY.map(([s, cls]) => s.split(' ').map((w) => `<span class="w${cls}">${esc(w)}</span>`).join(' ')).join(' ');
  // How it works (user 17 Dec: the drawn mock screens looked AI-made): real screens of our own pages, one at a time in a
  // single frame, chosen from the three steps beside it. Phone screens on a phone.
  const HOW = [
    ['discover', 'Discover', 'Four quick questions point each student to mentors whose route fits what they are curious about.', 'The UN/SH questions page: What are you curious about? Coding and tech and Design are ticked, and the mentors who fit so far are shown.'],
    ['explore', 'Explore', 'A mentor tells the whole group how they really got there, in a live online session.', 'A UN/SH webinar page: A day in product design, with Maya Chen, product designer.'],
    ['ask', 'Ask', 'Students ask their questions in a small room, where a host checks each one first.', 'A question in a breakout room, approved by the host before it is asked.'],
  ];
  const howShow = () => `<div class="fh-show">
      <div class="fh-steps" role="tablist" aria-orientation="vertical" aria-label="How UN/SH works">${HOW.map(([id, t, d], k) => `<button class="fh-step" type="button" role="tab" id="fhTab-${id}" aria-controls="fhPan-${id}" aria-selected="${k === 0}" tabindex="${k ? -1 : 0}" data-reveal style="--d:${k * 80}ms"><span class="fh-n">${k + 1}</span><span class="fh-tx"><b>${t}</b><span>${d}</span></span></button>`).join('')}</div>
      <div class="fh-frame" data-reveal style="--d:120ms">${HOW.map(([id, , , alt], k) => `<div class="fh-pan" role="tabpanel" id="fhPan-${id}" aria-labelledby="fhTab-${id}" tabindex="0"${k ? ' hidden' : ''}><picture><source media="(max-width: 600px)" srcset="img/how-${id}-phone.jpg"><img src="img/how-${id}-wide.jpg" alt="${esc(alt)}" width="1536" height="960" loading="lazy" decoding="async" draggable="false"></picture></div>`).join('')}</div>
    </div>`;
  const front = () => {
    const c = frontCast();
    // Hidden-until-reached styles only when motion is on, set before the page is drawn so nothing flashes.
    document.documentElement.classList.toggle('fr-js', !reduceMotion());
    const sec = (i, cls, inner) => `<section class="fr-sec ${cls}">${inner}${nextLine(i)}</section>`;
    return [
      sec(0, 'fr-hero', `<div class="wrap fr-body fr-hero-in">${heroTitle()}
        <div class="fr-text">
          <p class="lead" data-reveal style="--d:380ms">UN/SH is a mentorship platform for youth. Mentors share how they really got there, setbacks included.</p>
          ${ways('frAsk', 'Where would you like to start?', 480)}</div>
        <div class="fr-hero-vis" data-reveal style="--d:260ms">${routeCard(c)}</div></div>`),
      sec(1, 'fr-about field', `<div class="wrap fr-body fa-in">
        <div class="fa-text"><p class="fa-k2">About UN/SH</p><h2 class="fa-say" tabindex="-1">${sayWords()}</h2>
          <p class="fa-more">For students from 16 up to university. Schools and universities bring the sessions to their students, and mentors join from around the world, so every student can unleash their untapped potential.</p></div>
        <figure class="fa-route">
          <div class="fa-col fa-usual"><p class="fa-k">A usual careers talk</p><ol><li>The job today</li></ol></div>
          <div class="fa-col fa-ours"><p class="fa-k">A UN/SH session</p><ol><li>The subject they chose</li><li class="set"><span class="hl">The setback</span></li><li>What they did next</li><li>The job today</li></ol></div>
          <figcaption>The part most careers talks leave out is the part students need.</figcaption>
        </figure></div>`),
      sec(2, 'front-how', `<div class="wrap fr-body">
        <div class="fh-head"><h2 tabindex="-1">Discover, explore, ask</h2><p class="lead">How UN/SH works: three steps from not knowing what you like to asking someone who does the job.</p></div>
        ${howShow()}</div>`),
      sec(3, 'fr-mentors tint', `<div class="wrap fr-body">
        <div class="section-head"><div><h2 tabindex="-1">Meet the mentors</h2><p class="lead">Every route includes the part that went wrong, marked in yellow.</p></div>
          <div class="fm-ctrl"><a class="link" href="#mentors">All mentors ${ic('arrow')}</a>
            <button class="fm-prev" type="button" aria-label="Previous mentors" disabled>${ic('left')}</button><button class="fm-next" type="button" aria-label="Next mentors">${ic('right')}</button></div></div>
        <ul class="fm-track" role="list">${c.row.map(frMentor).join('')}</ul></div>`),
      sec(4, 'fr-sessions', `<div class="wrap fr-body">
        <div class="section-head"><div><h2 tabindex="-1">Upcoming webinars</h2><p class="muted">Times are shown in your time zone.</p></div><a class="link" href="#webinars">All webinars ${ic('arrow')}</a></div>
        <ul class="fs-list">${c.list.map(sessionRow).join('')}</ul></div>`),
      sec(5, 'fr-safe field', `<div class="wrap fr-body safe">
        <div><h2 tabindex="-1">How we keep under‑18s safe</h2><p class="lead">Four rules for every session, from sign-up to the last question.</p>
          <div class="actions"><a class="btn btn-light" href="#safety">Safety and parents ${ic('arrow')}</a></div></div>
        <div class="rs"><div class="rs-line" aria-hidden="true"><i></i></div>
          <dl class="rules">${RULES.map(([dt, dd], k) => `<div class="rule" data-reveal style="--d:${150 + k * 160}ms"><dt>${dt}</dt><dd>${dd}</dd></div>`).join('')}</dl></div></div>`),
      sec(6, 'fr-faq', `<div class="wrap fr-body">
        <h2 tabindex="-1">Questions people ask</h2>
        <div class="faq2">${faqCol(FAQ.slice(0, 3))}${faqCol(FAQ.slice(3))}</div></div>`),
      sec(7, 'fr-close close field', `<div class="wrap fr-body fr-end">
        <div><h2 id="frAskEnd" tabindex="-1">Start where you are</h2><p class="lead">Each way in opens a page made for you.</p></div>
        <div class="fr-end-ways">${ways('frAskEnd')}</div></div>
        <p class="fr-mark" aria-hidden="true">UN<span>/</span>SH</p>`),
      dotsNav(),
    ].join('');
  };

  /* ---------- Front page behaviour ---------- */
  const bindFront = () => {
    const view = document.querySelector('main .view');
    if (!view) return;
    const reduce = reduceMotion();
    const timers = [];
    const later = (ms, fn) => timers.push(setTimeout(fn, ms));
    u.onLeave(() => { timers.forEach(clearTimeout); document.documentElement.classList.remove('fr-js'); });

    // Section dots and "next" lines are bound by site.js (story), the same on every story page.

    // Reveal on arrival (motion on only; with reduced motion everything is simply there).
    const fill = view.querySelector('.fa-ours ol');
    const stops = [...view.querySelectorAll('.fa-ours li')];
    const showStops = () => stops.forEach((li, k) => (reduce ? li.classList.add('in') : later(200 + k * 260, () => li.classList.add('in'))));
    if (reduce) { showStops(); view.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('in')); }
    else {
      const rv = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { threshold: 0.12 });
      view.querySelectorAll('[data-reveal]').forEach((el) => rv.observe(el));
      const so = new IntersectionObserver(([e]) => { if (e.isIntersecting) { showStops(); so.disconnect(); } }, { threshold: 0.5 });
      if (fill) so.observe(fill);
      u.onLeave(() => { rv.disconnect(); so.disconnect(); });
    }

    // About: words fill in as the statement moves up the screen (scroll-linked, both ways).
    const ws = [...view.querySelectorAll('.fa-say .w')];
    const say = view.querySelector('.fa-say');
    const mk = view.querySelector('.fr-mark');
    const close = view.querySelector('.fr-close');
    const onScroll = () => {
      const vh = innerHeight;
      if (say) { const r = say.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (vh * 0.92 - r.top) / (vh * 0.5))); const n = Math.round(p * ws.length); ws.forEach((w, k) => w.classList.toggle('on', k < n)); }
      if (mk && close) { const r = close.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (vh - r.top) / vh)); mk.style.setProperty('--rise', `${Math.round((1 - p) * 60)}px`); }
    };
    if (reduce) ws.forEach((w) => w.classList.add('on'));
    else {
      let tick = 0;
      const sc = () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; onScroll(); }); };
      addEventListener('scroll', sc, { passive: true });
      addEventListener('resize', sc, { passive: true });
      u.onLeave(() => { removeEventListener('scroll', sc); removeEventListener('resize', sc); cancelAnimationFrame(tick); });
      onScroll();
    }

    // How it works: the steps are tabs; choosing one shows its screen in the frame (arrows, Home and End move between them).
    const tabs = [...view.querySelectorAll('.front-how [role="tab"]')];
    const pans = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    const pick = (k, focus) => {
      tabs.forEach((t, j) => { const on = j === k; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; pans[j].hidden = !on; });
      if (focus) tabs[k].focus();
    };
    // On a phone the screens are site screenshots at full size, a page inside the page (owner, 20 Dec): there the frame is
    // hidden (pages.css) and the steps are a plain list, not tabs. Wider screens get the tabs back, also after a resize.
    const phone = matchMedia('(max-width: 600px)');
    const list = view.querySelector('.front-how .fh-steps');
    const mode = () => {
      const p = phone.matches;
      list.setAttribute('role', p ? 'list' : 'tablist');
      if (p) list.removeAttribute('aria-orientation'); else list.setAttribute('aria-orientation', 'vertical');
      tabs.forEach((t, j) => {
        if (p) { t.setAttribute('role', 'listitem'); t.removeAttribute('aria-selected'); t.removeAttribute('aria-controls'); t.removeAttribute('tabindex'); t.disabled = true; }
        else { t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', pans[j].id); t.disabled = false; }
      });
      if (!p) pick(Math.max(0, pans.findIndex((x) => !x.hidden)));
    };
    mode();
    phone.addEventListener('change', mode);
    u.onLeave(() => phone.removeEventListener('change', mode));
    // The other two screens load lazily, then early once the page is quiet, so a tab never opens on an empty frame.
    later(1500, () => { if (!phone.matches) pans.forEach((p) => { const im = p.querySelector('img'); if (im) im.loading = 'eager'; }); });
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => pick(k));
      t.addEventListener('keydown', (e) => {
        const n = { ArrowDown: k + 1, ArrowRight: k + 1, ArrowUp: k - 1, ArrowLeft: k - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault(); pick((n + tabs.length) % tabs.length, true);
      });
    });

    // Mentors: Previous and Next step one card; a mouse can drag the row; touch swipes it natively.
    const track = view.querySelector('.fm-track');
    const prev = view.querySelector('.fm-prev');
    const next = view.querySelector('.fm-next');
    if (track && prev && next) {
      const step = () => { const c = track.querySelector('.cr-card'); return c.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 0); };
      const upd = () => {
        const atStart = track.scrollLeft < 4, atEnd = track.scrollLeft > track.scrollWidth - track.clientWidth - 4;
        // Keyboard focus never drops to the page: move it to the other button before this one is disabled.
        if (atEnd && document.activeElement === next && !atStart) prev.focus({ preventScroll: true });
        if (atStart && document.activeElement === prev && !atEnd) next.focus({ preventScroll: true });
        prev.disabled = atStart; next.disabled = atEnd;
      };
      prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduce ? 'instant' : 'smooth' }));
      next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduce ? 'instant' : 'smooth' }));
      let t2 = 0;
      track.addEventListener('scroll', () => { if (!t2) t2 = requestAnimationFrame(() => { t2 = 0; upd(); }); }, { passive: true });
      const ro = new ResizeObserver(upd); ro.observe(track);
      u.onLeave(() => ro.disconnect());
      let down = null, dragged = false;
      track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = { x: e.clientX, l: track.scrollLeft }; dragged = false; });
      const mv = (e) => { if (!down) return; const dx = e.clientX - down.x; if (!dragged && Math.abs(dx) < 6) return; dragged = true; track.classList.add('drag'); track.scrollLeft = down.l - dx; };
      const upE = () => { if (!down) return; down = null; track.classList.remove('drag'); };
      addEventListener('pointermove', mv); addEventListener('pointerup', upE);
      u.onLeave(() => { removeEventListener('pointermove', mv); removeEventListener('pointerup', upE); });
      // A drag is not a click on the card it ended on.
      track.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
      upd();
    }

    // The safety line draws when the rules are reached.
    const rs = view.querySelector('.rs');
    if (rs) {
      if (reduce) rs.classList.add('in');
      else { const ro2 = new IntersectionObserver(([e]) => { if (e.isIntersecting) { rs.classList.add('in'); ro2.disconnect(); } }, { threshold: 0.4 }); ro2.observe(rs); u.onLeave(() => ro2.disconnect()); }
    }

  };
  return { html, bind, front, bindFront, previewSection, bindPreview, refresh: () => redrawHero() };
};
