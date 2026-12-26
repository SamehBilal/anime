# Animaty · أنمياتي

A personal anime library: what I saw, what I'm watching, and what I want to watch. The sister of the
[books library](https://github.com/SamehBilal/books), with the same top section and look.

Open `index.html` in a browser. There is nothing to install or build.

`js/myanime.js` holds 328 titles read from the owner's video folders (107 seen, 219 to watch, 2 on hold), Western cartoons included. They go into every browser once.

An empty library can show sample anime (`js/samples.js`: real titles, invented scores and dates), so every section can be seen.
**More > Remove the sample anime** clears them. Importing, pasting or restoring your own list replaces them, and they are left out of backups.

## Sections
| Section | What goes there | Design from the `templates` repo |
|---|---|---|
| Up next | The 3D shelf at the top: what to watch next | 3D Book Shelf (Sumit) |
| Watching | A ticket for each anime. Tear off the stub to mark the next episode | Cinema Ticket |
| Want to watch | Cards with how much you want it, and **Pick one for me** | Manga Reading List |
| What I saw | Everything finished, with scores, on shelves | Reading Room (Pavel Troshkin) |
| On hold and dropped | Spines, with the episode you stopped at | Book Shelf (realvjy) |

## What it does
- **Add anime**: type any name (English, romaji or Japanese), pick from the suggestions, keep typing the next.
- **More**: paste a list of titles, import a public AniList list by user name, or open a MyAnimeList export (`.xml` or `.xml.gz`).
- **Did I see it?** in the search box answers from your lists, by any of an anime's names.
- Marking the last episode moves the anime to What I saw, dates it and asks for a score. Watching again counts the times.
- Changes and moves between lists can be undone.
- An opened anime shows its story, episodes, where to watch, when the next episode airs, and its other seasons.
- **Reports**: episodes, hours, scores, genres, studios, months and years.
- Arabic, English, or both, from **More**.

## Your data
Everything is saved in the browser (IndexedDB), so each browser and device has its own library.
Use **More** to save a backup file and to restore it elsewhere. Restoring removes nothing, and the newer version of each anime wins.

The page talks only to [AniList](https://anilist.co): it sends the titles you search or add, their AniList numbers, and the user name
you type when importing. Your scores, notes and progress are not sent. Covers are shrunk and kept in the browser, so the library opens offline.
The covers of the Western cartoons in `js/myanime.js` come from [TVmaze](https://www.tvmaze.com) (CC BY-SA).

`js/myanime.js` holds lists that go into every browser that opens the page, once per batch. Anything put there is public if the repo is.

## Code
| File | What it holds |
|---|---|
| `js/app.js` | The page: sections, opened anime, forms, actions |
| `js/store.js` | IndexedDB, and the shape of an anime |
| `js/anilist.js`, `js/import.js` | AniList, and MyAnimeList files |
| `js/match.js` | Deciding when two titles are the same anime |
| `js/shelf3d.js`, `js/cover.js`, `js/fx.js` | The 3D shelf, worn covers, animations |
| `js/reports.js`, `js/i18n.js`, `js/pwa.js`, `sw.js` | Reports, languages, the installed app and offline copy |
| `css/anime.css` | What is particular to this site. The other files come from the books library |

A new file also goes in the list in `sw.js`, or it will be missing offline.

    node tests/match.test.js      # tests
    node tools/serve.js . 8796    # http://localhost:8796, add ?sw to try the offline copy
