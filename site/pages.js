/* Mentors, profile, safety and log in: the interactive versions (9 Dec). Loaded before site.js, which passes its helpers in. */
// eslint-disable-next-line no-unused-vars
const PagesView = (u) => {
  const { esc, ic, person, photo, routeLine, sessionsOf, fmt, head, crumb, firstName, matchRow, match, fld, checkRequired, notSent, notOpen, acctSoon, onLeave, authTop, googleBtn } = u;

  // Matched for you: one of the three mentors from "Find your mentors".
  const mine = (p) => Boolean(match.result) && match.result.people.some((m) => m.id === p.id);

  /* Arrow-key tabs: one pattern for the profile route and the safety audiences. */
  const bindTabs = (tabs, onPick) => {
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => onPick(i));
      t.addEventListener('keydown', (e) => {
        const keys = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 };
        if (!(e.key in keys)) return;
        e.preventDefault();
        const n = (keys[e.key] + tabs.length) % tabs.length;
        onPick(n);
        tabs[n].focus();
      });
    });
  };
  const selectTab = (tabs, panels, n) => tabs.forEach((t, i) => {
    const on = i === n;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    panels[i].hidden = !on;
  });

  /* ---------- Mentors: a grid of route cards (picked 10 Dec) ---------- */
  const rm = { area: '' };
  const visible = () => PEOPLE.filter((p) => !rm.area || (rm.area === 'mine' ? mine(p) : p.areas.includes(rm.area)));

  // One card: photo, the whole route with the setback marked, and the next session. The name opens the full story.
  const card = (p) => {
    const n = sessionsOf(p.id)[0];
    const t = n && fmt(n);
    return `<li class="rm-card" data-id="${p.id}"><img class="rm-photo" src="${photo(p.id)}" alt="">
      <div class="rm-card-body">
        <h2><a href="#mentor-${p.id}">${esc(p.name)}</a></h2><p class="person-job">${esc(p.job)}</p>${mine(p) ? '<span class="badge">Matched for you</span>' : ''}
        <ol class="rm-route" aria-label="${esc(firstName(p))}'s route">${p.route.map((r) => `<li${r.set ? ' class="set"' : ''}>${r.set ? `<mark><span class="sr">Setback: </span>${esc(r.t)}</mark><small>${esc(r.d)}</small>` : `<span>${esc(r.t)}</span>`}</li>`).join('')}</ol>
        ${n ? `<a class="rm-next" href="#webinar-${n.id}"><span class="num">${t.day} ${t.date}</span><b>${esc(n.title)}</b>${ic('arrow')}</a>` : '<p class="rm-next none">No session booked yet</p>'}
      </div></li>`;
  };

  const rows = () => {
    const list = visible();
    if (!list.length) return `<li class="rm-empty"><p>No mentors in this area yet.</p><button class="btn btn-quiet" type="button" id="rmReset">Show everyone</button></li>`;
    return list.map(card).join('');
  };

  const chips = () => `<button class="chip" type="button" data-area="" aria-pressed="${!rm.area}">Everyone</button>
    ${Object.entries(AREAS).map(([k, a]) => `<button class="chip" type="button" data-area="${k}" aria-pressed="${rm.area === k}">${a.name}</button>`).join('')}
    ${match.result ? `<button class="chip" type="button" data-area="mine" aria-pressed="${rm.area === 'mine'}">My matches</button>` : `<a class="chip chip-link" href="#match">Get matched ${ic('arrow')}</a>`}`;

  // If the matches were cleared (Start again), the "My matches" filter goes back to everyone.
  const dropOldFilter = () => { if (rm.area === 'mine' && !match.result) rm.area = ''; return ''; };
  const roleModels = () => `${dropOldFilter()}${head('Mentors and the routes they took', 'Every route includes the part that went wrong, marked in yellow. Open a card for the full story and what to ask.')}
  <section class="wrap rm">
    <div class="rm-filters" role="group" aria-label="Filter by interest">${chips()}</div>
    <p class="count" id="rmCount" aria-live="polite"></p>
    <ul class="rm-grid" id="rmList">${rows()}</ul>
    <p class="become-line"><b>Took a route nobody planned?</b> Students want to hear it. <a class="link" href="#for-mentors">Become a mentor ${ic('arrow')}</a></p>
  </section>`;

  const bindRoleModels = () => {
    const list = document.getElementById('rmList');
    const redraw = () => {
      list.innerHTML = rows();
      document.querySelectorAll('.rm-filters .chip[data-area]').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.area === rm.area)));
      const n = visible().length;
      document.getElementById('rmCount').textContent = `${n} mentor${n === 1 ? '' : 's'}`;
    };
    document.querySelector('.rm-filters').addEventListener('click', (e) => {
      const c = e.target.closest('.chip[data-area]');
      if (!c) return;
      rm.area = c.dataset.area;
      redraw();
    });
    list.addEventListener('click', (e) => {
      if (!e.target.closest('#rmReset')) return;
      rm.area = '';
      redraw();
      document.querySelector('.rm-filters .chip[data-area=""]').focus();
    });
    redraw();
  };

  /* ---------- Profile: the route, one step at a time ---------- */
  const profile = (p) => {
    const next = sessionsOf(p.id);
    const n = p.route.length;
    return `<section class="page-head"><div class="wrap">${crumb('#mentors', 'All mentors')}
    <div class="profile-top" style="padding-bottom:0"><div class="photo"><img src="${photo(p.id)}" alt="${esc(p.name)}"></div>
      <div><h1>${esc(p.name)}</h1><p class="lead" style="margin-top:8px">${esc(p.job)}</p><p class="route big">${routeLine(p)}</p>
      <div class="tags">${p.areas.map((a) => `<span>${AREAS[a].name}</span>`).join('')}</div></div></div></div></section>
  <div class="wrap detail">
    <div>
      <div class="block"><h2>The route, step by step</h2>
        <div class="stepper">
          <div class="stepper-tabs" role="tablist" aria-label="${esc(firstName(p))}'s route" style="--n:${n}">${p.route.map((r, i) => `<button role="tab" type="button" id="st-${i}" aria-controls="sp-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"${r.set ? ' class="is-set"' : ''}><i class="num">${i + 1}</i><span>${esc(r.t)}</span></button>`).join('')}</div>
          ${p.route.map((r, i) => `<div class="stepper-panel" role="tabpanel" id="sp-${i}" aria-labelledby="st-${i}"${i ? ' hidden' : ''}>${r.set ? '<span class="badge">The setback</span>' : ''}<p>${esc(r.d)}</p></div>`).join('')}
          <div class="stepper-ctrl"><button class="btn btn-quiet btn-sm st-prev" type="button" id="stPrev" aria-label="Previous step">${ic('right')}</button><span class="num" id="stCount">Step 1 of ${n}</span><button class="btn btn-quiet btn-sm" type="button" id="stNext" aria-label="Next step">${ic('right')}</button></div>
        </div></div>
      <div class="block"><h2>Ask ${esc(firstName(p))} about</h2><ul class="ticks">${p.asks.map((a) => `<li>${ic('msg')}${esc(a)}</li>`).join('')}</ul></div>
    </div>
    <aside class="card" aria-label="Upcoming sessions"><p class="h-sm">Upcoming sessions</p>
      ${next.length ? `<div class="matches">${next.map((w) => matchRow(w)).join('')}</div>` : '<p class="muted">No date yet.</p>'}
      <a class="btn btn-quiet" href="#webinars">All webinars</a></aside>
  </div>`;
  };

  const bindProfile = () => {
    const tabs = [...document.querySelectorAll('.stepper [role="tab"]')];
    if (!tabs.length) return;
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    let cur = 0;
    const show = (i) => {
      cur = Math.max(0, Math.min(tabs.length - 1, i));
      selectTab(tabs, panels, cur);
      document.getElementById('stCount').textContent = `Step ${cur + 1} of ${tabs.length}`;
      document.getElementById('stPrev').disabled = cur === 0;
      document.getElementById('stNext').disabled = cur === tabs.length - 1;
    };
    bindTabs(tabs, show);
    document.getElementById('stPrev').addEventListener('click', () => show(cur - 1));
    document.getElementById('stNext').addEventListener('click', () => show(cur + 1));
    show(0);
  };

  /* ---------- Safety: by audience, every rule explained ---------- */
  const RULES = [
    ['Groups only', 'Under-18s join group sessions only. One-to-one mentoring comes later, for university students.'],
    ['Parent approval', 'A parent or guardian approves every under-18 by email before they can join.'],
    ['Every question checked', 'A host approves each question before it is asked.'],
    ['Safe rooms', 'Waiting room on, private chat off, no recording unless agreed. Each breakout room has a host.'],
    ['Personal links', 'Each session link belongs to one student and is sent only to them.'],
    ['Least data', 'No student phone numbers or home addresses. Mentor contact details are seen by admins only.'],
    ['Checked by the system', 'Age, parent approval and seat limits are enforced by the system, not just shown on screen.'],
    ['Reports', 'Anyone signed in can report a session, question or person. Admins are alerted at once and every action is recorded.'],
    ['Checked mentors', 'Every mentor is interviewed and checked before hosting.'],
  ];
  // Safety A (picked 10 Dec): the student's path, each stop with the rule that applies there.
  const PATH = [
    ['Signs up', 'They enter their date of birth. Under-16s cannot join.', 'Checked by the system'],
    ['Parent says yes', 'Under-18s need a parent or guardian to approve by email.', 'Parent approval'],
    ['Saves a seat', 'The session link is personal and sent only to them.', 'Personal links'],
    ['Joins the talk', 'A group webinar with the waiting room on.', 'Groups only'],
    ['Breakout room', 'A small room with a host. Private chat off.', 'Safe rooms'],
    ['Asks a question', 'The host reads it first, then it is asked.', 'Every question checked'],
  ];
  const BEHIND = ['Checked mentors', 'Least data', 'Reports'];
  const rule = (name) => RULES.find(([t]) => t === name);
  const ruleDl = (names) => names.map((n) => `<div><dt>${esc(n)}</dt><dd>${esc(rule(n)[1])}</dd></div>`).join('');
  const stopPanel = (i) => `<p class="stop-n">Stop ${i + 1} of ${PATH.length}: ${PATH[i][0]}</p>
    <dl>${ruleDl([PATH[i][2]])}</dl>${i === 1 ? `<a class="link" href="#safety" data-scroll="parent-email">See the email parents get ${ic('arrow')}</a>` : ''}`;
  const safety = () => `<section class="page-head"><div class="wrap top-row">
    <h1>How we keep students safe</h1>
    <div><p class="lead">The same rules run every session, from the day a student signs up to the last question they ask.</p>
      <div class="actions"><a class="btn btn-primary" href="#safety" data-scroll="parent-email">See the parent email ${ic('arrow')}</a><a class="btn btn-quiet" href="#schools">For schools</a></div></div>
  </div></section>
  <section class="section field"><div class="wrap">
    <div class="h-row"><h2>From sign-up to the last question</h2><p class="path-hint">Choose a stop to see the rule behind it.</p></div>
    <ol class="path" role="tablist" aria-label="Stops from sign-up to a question">${PATH.map(([t, d, r], i) => `<li role="presentation"${i ? '' : ' class="on"'}><button role="tab" type="button" id="stop-${i}" aria-label="${i + 1}. ${t}" aria-controls="stopPanel" aria-selected="${!i}" tabindex="${i ? -1 : 0}"><b>${t}</b><span>${d}</span><mark>${r}</mark></button></li>`).join('')}</ol>
    <div class="stop-panel" id="stopPanel" role="tabpanel" aria-labelledby="stop-0" tabindex="0">${stopPanel(0)}</div>
  </div></section>
  <section class="section" id="parent-email"><div class="wrap pair">
    <div><h2>Nothing happens until a parent says yes</h2>
      <ol class="steps3">
        <li><b>We email the parent</b><span>It explains UN/SH and what their child will join.</span></li>
        <li><b>They approve or say no</b><span>With one button. Try it in the email.</span></li>
        <li><b>They can change their mind</b><span>Withdraw approval at any time and the account is closed.</span></li></ol></div>
    <figure class="mail" aria-labelledby="mailT">
      <figcaption class="mail-head"><small>From UN/SH, to you</small><b id="mailT">Sam would like to join UN/SH</b></figcaption>
      <div class="mail-body"><p>Hello,</p><p>Sam, aged 17, has signed up to join live career webinars on UN/SH. Sessions are in groups, every breakout room has a host, and each question is checked before it is asked.</p>
        <div class="mail-actions" id="mailActions"><button class="btn btn-primary btn-sm" type="button" data-mail="yes">Approve</button><button class="btn btn-quiet btn-sm" type="button" data-mail="no">Say no</button></div>
        <p class="mail-result" id="mailResult" tabindex="-1"></p></div>
    </figure>
  </div></section>
  <section class="section tint"><div class="wrap">
    <div class="h-row"><h2>Behind every session</h2><a class="link" href="#schools">How it works for schools ${ic('arrow')}</a></div>
    <dl class="behind">${ruleDl(BEHIND)}</dl>
    <div class="limits"><b>Two honest limits</b><p>Students type in their own date of birth. We cannot prove it.</p><p>We cannot prove the person who approves is really the parent. A school can confirm for its own class.</p></div>
  </div></section>`;

  const MAIL = {
    yes: '<b>Approved.</b> Sam can now save seats. You can withdraw approval at any time.',
    no: '<b>You said no.</b> Sam cannot save seats, and we will not email you again about this account.',
  };
  const bindSafety = () => {
    const tabs = [...document.querySelectorAll('.path [role="tab"]')];
    const panel = document.getElementById('stopPanel');
    bindTabs(tabs, (i) => {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; t.parentElement.classList.toggle('on', k === i); });
      panel.innerHTML = stopPanel(i);
      panel.setAttribute('aria-labelledby', `stop-${i}`);
      // On a phone the stops are one long column: bring the answer into view.
      if (matchMedia('(max-width: 600px)').matches) panel.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    const actions = document.getElementById('mailActions');
    const out = document.getElementById('mailResult');
    actions.addEventListener('click', (e) => {
      const b = e.target.closest('[data-mail]');
      if (!b) return;
      actions.hidden = true;
      out.innerHTML = `${MAIL[b.dataset.mail]} <button class="link-btn" type="button" id="mailAgain">Try again</button>`;
      out.focus();
    });
    out.addEventListener('click', (e) => {
      if (!e.target.closest('#mailAgain')) return;
      out.textContent = '';
      actions.hidden = false;
      actions.querySelector('button').focus();
    });
  };

  /* ---------- Log in: two even columns ---------- */
  const login = () => `<section class="auth-b">
    ${authTop()}
    <div class="auth-card">
      <h1>Welcome back</h1><p class="sub">Log in to see your saved sessions.</p>
      ${acctSoon()}${googleBtn('googleIn')}
      <form class="form" id="loginForm" novalidate>
        <div id="step1">${fld('lemail', 'Email', 'email', 'autocomplete="username"')}
          <button class="btn btn-primary" type="submit">Continue ${ic('arrow')}</button></div>
        <div id="step2" hidden>
          <p class="who-line"><span id="emailShown"></span><button class="link-btn" type="button" id="changeEmail">Change</button></p>
          <div class="fld"><div class="fld-row"><label for="lpass">Password</label><button class="link-btn" type="button" id="forgot" aria-controls="forgotNote" aria-expanded="false">Forgot it?</button></div>
            <div class="pw"><input id="lpass" type="password" autocomplete="current-password"><button class="pw-toggle" type="button" id="pwToggle" aria-label="Show password">Show</button></div>
            <p class="err" id="lpass-e"></p>
            <p class="note-inline" id="forgotNote" hidden>We can email you a link to reset it. <button class="link-btn" type="button" id="sendReset">Send the link</button></p></div>
          <button class="btn btn-primary" type="submit">Log in</button></div>
      </form>
      <p class="auth-alt">New here? <a href="#signup">Create an account</a></p>
    </div>
  </section>`;

  const bindLogin = () => {
    const f = document.getElementById('loginForm');
    const step1 = document.getElementById('step1');
    const step2 = document.getElementById('step2');
    const pass = document.getElementById('lpass');
    const tog = document.getElementById('pwToggle');
    const note = document.getElementById('forgotNote');
    const forgot = document.getElementById('forgot');
    // Email first, then the password, as most sign-in pages do.
    const showStep = (two) => {
      step1.hidden = two;
      step2.hidden = !two;
      if (two) { document.getElementById('emailShown').textContent = document.getElementById('lemail').value.trim(); pass.focus(); } else document.getElementById('lemail').focus();
    };
    const noteStart = note.innerHTML;
    // Change starts the reset note fresh, so a link can be sent for the new email.
    const resetNote = () => { note.hidden = true; note.removeAttribute('role'); note.innerHTML = noteStart; forgot.setAttribute('aria-expanded', 'false'); };
    document.getElementById('changeEmail').addEventListener('click', () => { resetNote(); showStep(false); });
    tog.addEventListener('click', () => {
      const show = pass.type === 'password';
      pass.type = show ? 'text' : 'password';
      tog.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      tog.textContent = show ? 'Hide' : 'Show';
    });
    forgot.addEventListener('click', () => {
      note.hidden = !note.hidden;
      forgot.setAttribute('aria-expanded', String(!note.hidden));
    });
    note.addEventListener('click', (e) => {
      if (!e.target.closest('#sendReset')) return;
      note.setAttribute('role', 'status');
      note.textContent = 'Accounts are not open yet, so there is no password to reset. Nothing was sent.';
    });
    // The clicked control is replaced, so move keyboard focus to the result instead of losing it to the page.
    const SOON = '<b>Accounts are not open yet,</b> so you can’t log in. Nothing was sent. Meanwhile you can <a href="#match">get matched</a> or <a href="#webinars">browse webinars</a>.';
    const focusResult = () => { const r = document.querySelector('.auth-card .note-box'); if (r) { r.tabIndex = -1; r.focus(); } };
    // Design preview: Google shows the same result as the email path; nothing is sent to Google.
    document.getElementById('googleIn').addEventListener('click', (e) => {
      const or = e.currentTarget.nextElementSibling;
      e.currentTarget.remove();
      if (or) or.remove();
      document.querySelectorAll('.auth-card .acct-soon').forEach((n) => n.remove());
      f.outerHTML = notOpen(SOON);
      focusResult();
    });
    u.bindLive(f);
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!step1.hidden) { if (checkRequired(['lemail'], ['lemail'])) showStep(true); return; }
      if (checkRequired(['lpass'], [])) { document.querySelectorAll('.auth-card .acct-soon').forEach((n) => n.remove()); f.outerHTML = notOpen(SOON); focusResult(); }
    });
  };

  return { roleModels, bindRoleModels, profile, bindProfile, safety, bindSafety, login, bindLogin };
};
