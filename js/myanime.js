// The owner's own anime, for lists sent in a chat or typed by hand. Each browser gets every batch once, and what is
// deleted stays deleted. Add new ones with the next batch number:
//   { batch: 1, title: 'Cowboy Bebop', status: 'done', score: 9 }
// status: want, watching (with at: the episode reached), done, paused or dropped. The rest (cover, episodes, studio)
// is found on AniList by title; add anilist: <number> when a title could be mistaken for another.
window.MY_ANIME = [];
