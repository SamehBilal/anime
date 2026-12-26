// The anime live in this browser's IndexedDB. Backups are plain JSON files.
// The books site shares this address on GitHub Pages, so every name kept here starts with "anime".
(function () {
  const TEXT = ['title', 'romaji', 'english', 'native', 'alt', 'studio', 'genres', 'series', 'where', 'notes'];
  const PICK = {
    status: ['', 'want', 'watching', 'done', 'paused', 'dropped'],
    level: ['', 'now', 'soon', 'maybe'],
    format: ['', 'TV', 'TV_SHORT', 'MOVIE', 'OVA', 'ONA', 'SPECIAL', 'MUSIC'],
    airing: ['', 'FINISHED', 'RELEASING', 'NOT_YET_RELEASED', 'CANCELLED', 'HIATUS'],
  };
  // Whole numbers and their largest value. 0 = not known.
  const NUM = { at: 9999, episodes: 9999, duration: 999, score: 10, year: 2200, anilist: 1e9, mal: 1e9, times: 99, nextEp: 9999, nextAt: 1e11, community: 100 };
  const DAY = /^\d{4}-\d\d-\d\d$/;
  const COVER = /^(data:image\/(webp|jpeg|png);base64,[\w+/=]+|https:\/\/(s4\.anilist\.co|static\.tvmaze\.com)\/[\w./-]+)$/;

  // A link to watch on: web addresses only, so a backup file can't slip in anything that runs.
  function link(raw) {
    let text = String(raw?.url ?? '').trim();
    if (!text) return null;
    if (!/^[a-z][a-z\d+.-]*:/i.test(text)) text = 'https://' + text;
    try {
      const u = new URL(text);
      if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.') || text.length > 2000) return null;
      return { name: String(raw.name ?? '').trim().slice(0, 80), url: u.href };
    } catch { return null; }
  }
  // Only known fields, in known shapes: backup files are checked through here too.
  function clean(raw) {
    const b = {};
    b.id = typeof raw.id === 'string' && /^[\w-]{4,64}$/.test(raw.id) ? raw.id : globalThis.crypto?.randomUUID?.() || 'a' + Date.now() + Math.random().toString(36).slice(2);
    for (const k of TEXT) b[k] = raw[k] == null ? '' : String(raw[k]).trim().slice(0, 5000);
    for (const k in PICK) b[k] = PICK[k].includes(raw[k]) ? raw[k] : '';
    for (const k in NUM) { const n = Math.round(+raw[k]); b[k] = n > 0 ? Math.min(NUM[k], n) : 0; }
    for (const k of ['top', 'fav', 'sample', 'offlist', 'last']) b[k] = raw[k] === true;
    for (const k of ['started', 'finished']) b[k] = DAY.test(raw[k]) ? raw[k] : '';
    b.links = (Array.isArray(raw.links) ? raw.links : []).map(link).filter(Boolean).slice(0, 20);
    // The episode reached on each day, oldest first.
    b.log = (Array.isArray(raw.log) ? raw.log : []).filter(e => Array.isArray(e) && DAY.test(e[0]) && Number.isInteger(e[1]) && e[1] >= 0 && e[1] < 1e4).map(e => [e[0], e[1]]).slice(-800);
    b.tint = /^#[0-9a-f]{6}$/i.test(raw.tint) ? raw.tint : '';
    b.cover = COVER.test(raw.cover) ? raw.cover : '';
    b.added = Number(raw.added) || Date.now();
    b.updated = Number(raw.updated) || Date.now();
    // What doesn't go with the list it is on is dropped.
    if (b.status === 'done') { b.times = b.times || 1; b.at = b.episodes || b.at; }
    if (b.status === 'want') b.at = 0; else { b.top = false; b.level = ''; }
    if (b.episodes && b.at > b.episodes) b.at = b.episodes;
    return b;
  }

  let db;
  const open = () => new Promise((ok, no) => {
    const r = indexedDB.open('my-anime', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('anime', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  const run = (mode, fn) => new Promise((ok, no) => {
    const tx = db.transaction('anime', mode), req = fn(tx.objectStore('anime'));
    tx.oncomplete = () => ok(req && req.result);
    tx.onerror = tx.onabort = () => no(tx.error);
  });
  // Other open tabs load their list again after a change here.
  const channel = typeof window !== 'undefined' && 'BroadcastChannel' in window ? new BroadcastChannel('my-anime') : null;
  const tell = r => { channel?.postMessage('changed'); return r; };

  const api = {
    clean, link,
    // Episodes seen on each day: what each entry adds to the one before it.
    daily(b) { const out = []; for (let i = 1; i < b.log.length; i++) { const n = b.log[i][1] - b.log[i - 1][1]; if (n > 0) out.push([b.log[i][0], n]); } return out; },
    // Every episode seen, with the times it was watched again.
    seen: b => b.times * (b.episodes || (b.status === 'done' ? b.at : 0) || 1) + (b.status === 'done' ? 0 : b.at),
    async all() { db = db || await open(); return run('readonly', s => s.getAll()); },
    put: list => run('readwrite', s => { list.forEach(b => s.put(b)); }).then(tell),
    remove: ids => run('readwrite', s => { ids.forEach(id => s.delete(id)); }).then(tell),
    onChange: fn => channel?.addEventListener('message', fn),
  };
  if (typeof module !== 'undefined') module.exports = api; else window.Store = api;
})();
