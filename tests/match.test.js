// node tests/match.test.js
const assert = require('assert'), M = require('../js/match.js'), { myAnimeList } = require('../js/import.js'), Store = require('../js/store.js');
const a = (title, x = {}) => ({ title, ...x });
// The same anime under its other names and small misspellings.
assert(M.same(a('Attack on Titan', { romaji: 'Shingeki no Kyojin' }), a('shingeki no kyojin')));
assert(M.same(a('Spirited Away'), a('Spirted Away')));
assert(M.same(a('Mob Psycho 100 II'), a('Mob Psycho 100 2nd Season')));
assert(M.same(a('Haikyu!! Season 2'), a('Haikyu II')));
// Seasons and films are different anime.
assert(!M.same(a('Attack on Titan'), a('Attack on Titan Season 2')));
assert(!M.same(a('Mob Psycho 100'), a('Mob Psycho 100 II')));
assert(!M.same(a('Naruto'), a('Naruto: Shippuden')));
assert(!M.same(a('Monster', { anilist: 19 }), a('Monster', { anilist: 20 })));
// Japanese voicing marks matter; Arabic hamzas don't.
assert(!M.same(a('ハク'), a('バグ')));
assert(M.same(a('x', { alt: 'هجوم العمالقة' }), a('هجوم العمالقه')));
// Search: by another name, by the start of a word, by studio.
const lib = [a('Attack on Titan', { romaji: 'Shingeki no Kyojin', studio: 'WIT STUDIO' }), a('Cowboy Bebop', { studio: 'Sunrise' })];
assert.equal(M.search(lib, 'kyoj')[0].anime.title, 'Attack on Titan');
assert.equal(M.search(lib, 'cowbo beb')[0].anime.title, 'Cowboy Bebop');
assert.equal(M.search(lib, 'sunrise').length, 1);
assert.equal(M.search(lib, 'naruto').length, 0);
assert.equal(M.parseLine('3. Cowboy Bebop'), 'Cowboy Bebop');
assert.equal(M.parseLine('86'), '86');
assert.equal(M.parseLine('91 Days'), '91 Days');
// MyAnimeList's export.
const [x, y] = myAnimeList(`<myanimelist><myinfo></myinfo><anime><series_animedb_id>1</series_animedb_id><series_title><![CDATA[Cowboy Bebop & co]]></series_title><series_type>TV</series_type><series_episodes>26</series_episodes>
  <my_watched_episodes>26</my_watched_episodes><my_start_date>0000-00-00</my_start_date><my_finish_date>2020-05-01</my_finish_date><my_score>9</my_score><my_status>Completed</my_status><my_times_watched>1</my_times_watched><my_comments></my_comments></anime>
  <anime><series_animedb_id>2</series_animedb_id><series_title>A &amp; B</series_title><my_watched_episodes>3</my_watched_episodes><my_status>On-Hold</my_status></anime></myanimelist>`);
assert.deepEqual([x.title, x.mal, x.status, x.times, x.started, x.finished, x.score], ['Cowboy Bebop & co', 1, 'done', 2, '', '2020-05-01', 9]);
assert.deepEqual([y.title, y.status, y.at], ['A & B', 'paused', 3]);
assert.equal(myAnimeList('{}'), null);
// What is stored: only known shapes.
const c = Store.clean({ title: 'X', status: 'done', episodes: 12, score: 99, cover: 'javascript:1', links: [{ url: 'javascript:alert(1)' }, { url: 'crunchyroll.com/x' }], top: true });
assert.deepEqual([c.at, c.times, c.score, c.cover, c.links.length, c.top], [12, 1, 10, '', 1, false]);
assert.equal(Store.seen(Store.clean({ status: 'watching', episodes: 12, at: 5, times: 1 })), 17);
assert.deepEqual(Store.daily({ log: [['2026-01-01', 0], ['2026-01-01', 3], ['2026-01-02', 5], ['2026-01-03', 0]] }), [['2026-01-01', 3], ['2026-01-02', 2]]);
console.log('ok');
