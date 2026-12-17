// Real role models and webinars from Jessie's Airtable (via /api/content), in place of the samples in data.js.
// The samples stay until there is enough to show (3 role models and 1 upcoming webinar), or when the content is slow or
// unavailable, so the site never looks empty or broken. site.js waits for UNSH_CONTENT before its first render.
window.UNSH_CONTENT = (() => {
  const MIN_PEOPLE = 3; const MIN_WEBINARS = 1; const WAIT_MS = 3000;
  if (!/^https?:$/.test(location.protocol)) return Promise.resolve(false);
  // Topic ids a staff-chosen area points to when the job title and industry name none (data.js AREAS / TOPICS).
  const AREA_TOPICS = { p: ['health', 'teaching', 'business'], m: ['design', 'code'], d: ['code', 'numbers'], s: ['media', 'design'] };
  const ok = (p) => p && /^[a-z0-9-]{1,60}$/.test(p.id) && typeof p.name === 'string' && typeof p.job === 'string' && Array.isArray(p.route);

  const use = (people, webinars) => {
    const words = (p) => ` ${`${p.job} ${p.industry || ''}`.toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `;
    people.forEach((p) => { p.real = true; p.areas = p.areas || []; p.asks = p.asks || []; p.hear = p.hear || []; });
    PEOPLE.splice(0, PEOPLE.length, ...people);
    WEBINARS.splice(0, WEBINARS.length, ...webinars);
    // Matching: a topic's people are those whose job or industry uses its words first, then those in a matching area.
    TOPICS.forEach((t) => {
      const named = people.filter((p) => t.words.some((w) => words(p).includes(` ${w} `)));
      const byArea = people.filter((p) => !named.includes(p) && p.areas.some((a) => (AREA_TOPICS[a] || []).includes(t.id)));
      t.people = [...named, ...byArea].map((p) => p.id);
    });
    HEAR_FROM.forEach((h) => { h.people = people.filter((p) => p.hear.includes(h.id)).map((p) => p.id); });
    STARTERS.splice(0, STARTERS.length, ...people.slice(0, 3).map((p) => p.id));
    document.documentElement.dataset.content = 'live';
    return true;
  };

  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), WAIT_MS);
  return fetch('/api/content', { signal: ac.signal, headers: { Accept: 'application/json' } })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      const people = j && Array.isArray(j.people) ? j.people.filter(ok) : [];
      const ids = new Set(people.map((p) => p.id));
      const webinars = j && Array.isArray(j.webinars) ? j.webinars.filter((w) => w && /^[a-z0-9-]{1,80}$/.test(w.id) && ids.has(w.host) && typeof w.start === 'string' && !Number.isNaN(Date.parse(w.start))) : [];
      return people.length >= MIN_PEOPLE && webinars.length >= MIN_WEBINARS ? use(people, webinars) : false;
    })
    .catch(() => false)
    .finally(() => clearTimeout(timer));
})();
