// AniList (anilist.co): titles, covers, episodes and air times. Nothing is sent to it but the title being looked up,
// the numbers of anime already here when their episodes are checked, or a user name typed in to import a list.
(function (root) {
  const FIELDS = `id idMal title{romaji english native} synonyms episodes duration format status seasonYear averageScore genres
    studios(isMain:true){nodes{name}} coverImage{extraLarge color} nextAiringEpisode{episode airingAt}`;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function ask(query, variables, again = true) {
    const r = await fetch('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ query, variables }) });
    // Too many questions in a minute: AniList says how long to wait.
    if (r.status === 429 && again) { await wait(Math.min(65, +r.headers.get('Retry-After') || 60) * 1000); return ask(query, variables, false); }
    const data = await r.json();
    if (!r.ok || data.errors) throw Object.assign(new Error(data.errors?.[0]?.message || r.status), { status: r.status });
    return data.data;
  }
  // An AniList entry in this library's own fields.
  const from = m => ({
    title: m.title.english || m.title.romaji || m.title.native || '', english: m.title.english || '', romaji: m.title.romaji || '', native: m.title.native || '',
    alt: (m.synonyms || []).filter(s => /\p{Script=Arabic}/u.test(s)).slice(0, 4).join(' | '),
    studio: m.studios?.nodes?.[0]?.name || '', genres: (m.genres || []).join(', '), format: m.format || '', airing: m.status || '',
    episodes: m.episodes || 0, duration: m.duration || 0, year: m.seasonYear || 0, community: m.averageScore || 0,
    nextEp: m.nextAiringEpisode?.episode || 0, nextAt: m.nextAiringEpisode?.airingAt || 0,
    anilist: m.id, mal: m.idMal || 0, cover: m.coverImage?.extraLarge || '', tint: m.coverImage?.color || '',
  });
  const day = d => d?.year && d.month && d.day ? `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}` : '';
  const STATUS = { CURRENT: 'watching', REPEATING: 'watching', PLANNING: 'want', COMPLETED: 'done', PAUSED: 'paused', DROPPED: 'dropped' };
  const entry = e => ({
    ...from(e.media), status: STATUS[e.status] || 'want', at: e.progress || 0, score: Math.round(e.score || 0), notes: e.notes || '',
    times: (e.repeat || 0) + (['COMPLETED', 'REPEATING'].includes(e.status) ? 1 : 0), started: day(e.startedAt), finished: day(e.completedAt),
  });

  const api = {
    from, entry,
    find: async (text, n = 12) => (await ask(`query($q:String,$n:Int){Page(perPage:$n){media(search:$q,type:ANIME,isAdult:false,sort:SEARCH_MATCH){${FIELDS}}}}`, { q: text, n })).Page.media.map(from),
    // Many at once by number, fifty to a question. key: id (AniList) or idMal.
    async many(ids, key = 'id') {
      const out = [];
      for (let i = 0; i < ids.length; i += 50) {
        if (i) await wait(1000);
        out.push(...(await ask(`query($i:[Int]){Page(perPage:50){media(${key}_in:$i,type:ANIME){${FIELDS}}}}`, { i: ids.slice(i, i + 50) })).Page.media.map(from));
      }
      return out;
    },
    // What the opened anime shows besides: its story, where it streams, and its other seasons and films.
    async more(id) {
      const m = (await ask(`query($id:Int){Media(id:$id){description(asHtml:false) siteUrl trailer{id site} externalLinks{site url type} relations{edges{relationType(version:2) node{type ${FIELDS}}}}}}`, { id })).Media;
      const order = ['PREQUEL', 'SEQUEL', 'PARENT', 'SIDE_STORY', 'SPIN_OFF', 'ALTERNATIVE', 'SUMMARY', 'COMPILATION'];
      return {
        story: String(m.description || '').replace(/<[^>]+>/g, ' ').replace(/&\w+;/g, ' ').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim(),
        trailer: m.trailer?.site === 'youtube' && /^[\w-]+$/.test(m.trailer.id) ? `https://www.youtube.com/watch?v=${m.trailer.id}` : '',
        streams: (m.externalLinks || []).filter(l => l.type === 'STREAMING').map(l => ({ name: l.site, url: l.url })),
        kin: (m.relations?.edges || []).filter(e => e.node.type === 'ANIME' && order.includes(e.relationType)).sort((a, b) => order.indexOf(a.relationType) - order.indexOf(b.relationType)).map(e => ({ how: e.relationType, ...from(e.node) })),
      };
    },
    async list(user) {
      const d = await ask(`query($u:String){MediaListCollection(userName:$u,type:ANIME){lists{entries{status score(format:POINT_10) progress repeat notes startedAt{year month day} completedAt{year month day} media{${FIELDS}}}}}}`, { u: user });
      // The same anime can be on a list of its own as well.
      const all = new Map();
      d.MediaListCollection.lists.forEach(l => l.entries.forEach(e => all.set(e.media.id, entry(e))));
      return [...all.values()];
    },
    // Asked for afresh: the browser's own copy, from showing the picture, isn't one a page may read.
    picture: async url => { const r = await fetch(url, { cache: 'reload' }); if (!r.ok) throw new Error(r.status); return Cover.fromBlob(await r.blob()); },
  };
  if (typeof module !== 'undefined') module.exports = api; else root.AniList = api;
})(this);
