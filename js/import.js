// MyAnimeList's export file (animelist_….xml) as anime for this library.
(function (root) {
  const STATUS = { watching: 'watching', completed: 'done', 'on-hold': 'paused', dropped: 'dropped', 'plan to watch': 'want', 1: 'watching', 2: 'done', 3: 'paused', 4: 'dropped', 6: 'want' };
  const FORMAT = { tv: 'TV', movie: 'MOVIE', ova: 'OVA', ona: 'ONA', special: 'SPECIAL', 'tv special': 'SPECIAL', music: 'MUSIC' };
  const plain = s => s.replace(/&(amp|lt|gt|quot|apos|#39);/g, (m, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'" })[k]);
  function myAnimeList(text) {
    if (!/<myanimelist>/i.test(text)) return null;
    return [...text.matchAll(/<anime>([\s\S]*?)<\/anime>/g)].map(([, x]) => {
      const get = k => { const m = x.match(new RegExp(`<${k}>\\s*(?:<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>|([^<]*))\\s*</${k}>`)); return m ? (m[1] ?? plain(m[2])).trim() : ''; };
      const status = STATUS[get('my_status').toLowerCase()] || 'want', date = k => get(k).startsWith('0000') ? '' : get(k);
      return {
        title: get('series_title'), mal: +get('series_animedb_id') || 0, format: FORMAT[get('series_type').toLowerCase()] || '', episodes: +get('series_episodes') || 0, status,
        at: +get('my_watched_episodes') || 0, score: +get('my_score') || 0, started: date('my_start_date'), finished: date('my_finish_date'),
        times: (+get('my_times_watched') || 0) + (status === 'done' ? 1 : 0), notes: get('my_comments').replace(/<br\s*\/?>/gi, '\n'),
      };
    }).filter(b => b.title);
  }
  const api = { myAnimeList };
  if (typeof module !== 'undefined') module.exports = api; else root.Import = api;
})(this);
