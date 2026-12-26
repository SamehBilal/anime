// Covers as worn two-ink prints, like the tapes in "3D Book Shelf" by Sumit. An anime without a picture
// gets one of that template's twelve artworks with its own title printed on it; a real cover is
// printed in one ink on the same paper (or kept in its own colours, see More).
(function () {
  const DARK = '#2b2823', CREAM = '#e0d2b8', BLUE = '#17469e';
  // base: spine colour. cover: title ink, then the free area as left, top, right, bottom in %. spine: title ink.
  const ART = {
    noon: { base: '#d5c5a9', cover: [BLUE, 8, 8.5, 92, 30], spine: BLUE },
    valley: { base: '#2b2823', cover: [CREAM, 8, 8.5, 68, 38], spine: CREAM },
    bluehour: { base: '#0d4596', cover: [CREAM, 50, 15, 94, 46], spine: CREAM },
    river: { base: '#d5c0a6', cover: [DARK, 10, 8.5, 90, 34], spine: DARK, stamp: CREAM },
    summer: { base: '#2b2823', cover: [CREAM, 10, 8.5, 90, 34], spine: CREAM },
    green: { base: '#0f5a42', cover: [CREAM, 10, 8.5, 90, 36], spine: CREAM },
    observer: { base: '#d5c5a9', cover: [DARK, 8, 7.5, 92, 26], spine: DARK, stamp: CREAM },
    birds: { base: '#d5c0a6', cover: [CREAM, 10, 8.5, 90, 35], spine: DARK },
    storm: { base: '#d5c5a9', cover: [DARK, 10, 8.5, 90, 31.5], spine: DARK, stamp: CREAM },
    tide: { base: '#0d4596', cover: [CREAM, 8, 9, 92, 33], spine: CREAM },
    war: { base: '#2b2823', cover: [CREAM, 10, 8, 90, 28], spine: CREAM },
    door: { base: '#66201d', cover: [CREAM, 10, 8.5, 90, 29], spine: CREAM },
  };
  const NAMES = Object.keys(ART);
  const INK = { black: '#2b2823', blue: '#0d4596', green: '#0f5a42', red: '#8a2420', cream: '#d5c5a9' };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const arabic = s => /\p{Script=Arabic}/u.test(s);
  // The Arabic name, from the other names. Persian ones have letters Arabic doesn't.
  const inArabic = b => arabic(b.title) ? '' : (b.alt || '').split('|').map(s => s.trim()).find(s => arabic(s) && !/[\u06a9\u06cc]/.test(s)) || '';

  // The second name, shown with the title: Arabic for the old cartoons dubbed into Arabic (by AniList number),
  // Japanese for every other anime, and none for western cartoons.
  const DUBBED = new Set([2415, 1485, 288, 1669, 3438, 2116, 2117, 1674, 1614, 1985, 2569, 527, 2705, 2553, 302, 4514, 1469, 13201, 2703, 550, 481, 482, 235, 2559, 170]);
  const CHINESE = /[诡时变]|仙王的/, japanese = s => /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(s);
  // Titles written in Latin letters in Japan too, as they are read there.
  const READ = [[/^BLEACH MEMORIES OF NOBODY/i, 'ブリーチ メモリーズ・オブ・ノーバディ'], [/^BLEACH/i, 'ブリーチ'], [/^HUNTER\s*[×x]\s*HUNTER/i, 'ハンター×ハンター'], [/^DEATH NOTE/i, 'デスノート'], [/^BEASTARS/i, 'ビースターズ'],
    [/^MONSTER$/i, 'モンスター'], [/^BORUTO.*MOVIE-?$/i, 'ボルト ナルト・ザ・ムービー'], [/^ONE PIECE/i, 'ワンピース'], [/^SPY\s*[×x]\s*FAMILY/i, 'スパイファミリー'], [/^Vivy.*/i, 'ヴィヴィ フローライトアイズソング'],
    [/^Dr\.\s*STONE STONE WARS/i, 'ドクターストーン ストーンウォーズ'], [/^Dr\.\s*STONE NEW WORLD/i, 'ドクターストーン ニューワールド'], [/^Dr\.\s*STONE/i, 'ドクターストーン'], [/^PLUTO$/i, 'プルートウ'], [/^SAKAMOTO DAYS/i, 'サカモトデイズ'],
    [/^BLACK TORCH/i, 'ブラックトーチ'], [/^91\s*Days/i, 'ナインティワンデイズ'], [/^DIGIMON BEATBREAK/i, 'デジモンビートブレイク'], [/^Fate\/strange Fake/i, 'フェイト/ストレンジ フェイク'], [/^Fate\/Zero/i, 'フェイト/ゼロ'],
    [/^SANDA$/i, 'サンダ'], [/^TRIGUN STARGAZE/i, 'トライガン・スターゲイズ'], [/^TRIGUN$/i, 'トライガン'], [/^SLAM DUNK/i, 'スラムダンク'], [/^VINLAND SAGA/i, 'ヴィンランド・サガ'], [/^NARUTO$/i, 'ナルト'], [/^AKIRA$/i, 'アキラ']];
  function second(b) {
    if (arabic(b.title)) return null;
    if (DUBBED.has(b.anilist) && inArabic(b)) return { text: inArabic(b), lang: 'ar' };
    let text = b.native || '';
    if (/\p{Script=Hangul}/u.test(text)) return { text, lang: 'ko' };
    if (!japanese(text)) { const by = READ.find(([from]) => from.test(text)); text = by ? text.replace(by[0], by[1]) : ''; }
    return text && text !== b.title ? { text, lang: CHINESE.test(text) ? 'zh' : 'ja' } : null;
  }
  const also = (b, tag, cls) => { const n = second(b); return n ? `<${tag} class="${cls}" lang="${n.lang}" dir="${n.lang === 'ar' ? 'rtl' : 'ltr'}">${esc(n.text)}</${tag}>` : ''; };

  function hash(s) {
    let h = 2166136261;
    for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619);
    h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13;
    return h >>> 0;
  }
  // Two artworks leave only a narrow space for the title, so long words don't get those.
  const WIDE = NAMES.filter(k => k !== 'bluehour' && k !== 'valley');
  const art = b => { const of = /\S{9}/.test(b.title) ? WIDE : NAMES; return of[hash(b.title + '|' + b.studio) % of.length]; };
  // The ink nearest to the picture's own colour.
  function ink(b) {
    if (!b.tint) return 'black';
    const [r, g, l] = [1, 3, 5].map(i => parseInt(b.tint.slice(i, i + 2), 16)), max = Math.max(r, g, l), d = max - Math.min(r, g, l);
    if (d < 22 || d / max < .16) return 'black';
    const hue = (max === r ? (g - l) / d + 6 : max === g ? (l - r) / d + 2 : (r - g) / d + 4) * 60 % 360;
    return hue > 180 && hue < 290 ? 'blue' : hue >= 75 && hue <= 180 ? 'green' : hue > 32 && hue < 75 ? 'black' : 'red';
  }
  const pale = b => b.tint && [1, 3, 5].every(i => parseInt(b.tint.slice(i, i + 2), 16) > 165);
  const tint = b => b.cover ? INK[ink(b)] : ART[art(b)].base;

  // The largest lettering that fits a box of w by h (both in % of the cover's width).
  function fit(title, w, h) {
    const ar = arabic(title), char = ar ? .5 : .55, lead = ar ? .95 : .98, words = title.trim().split(/\s+/);
    for (let fs = ar ? 33 : 25; fs > 5; fs -= .5) {
      let lines = 1, at = 0, ok = true;
      for (const word of words) {
        const len = word.length * char * fs;
        if (len > w) { ok = false; break; }
        if (at && at + len + .25 * fs > w) { lines++; at = len; } else at += len + (at ? .25 * fs : 0);
      }
      if (ok && lines * lead * fs <= h) return fs;
    }
    return 5.5;
  }
  const img = b => `<img src="${esc(b.cover)}" alt="" loading="lazy" decoding="async" fetchpriority="low" draggable="false">`;
  function html(b) {
    if (b.cover) return `<span class="cov has-img" style="--ink:${INK[ink(b)]}">${img(b)}</span>`;
    const k = art(b), [color, l, t, r, e] = ART[k].cover, stamp = ART[k].stamp;
    return `<span class="cov" style="color:${color};background-image:url(assets/print/c-${k}.webp)"><small dir="auto">${esc(b.studio)}</small>` +
      `<b dir="auto"${arabic(b.title) ? ' class="ar"' : ''} style="inset:${t}% ${100 - r}% ${100 - e}% ${l}%;font-size:${fit(b.title, r - l, (e - t) / .7)}cqw"><span>${esc(b.title)}</span></b><i lang="ar"${stamp ? ` style="color:${stamp}"` : ''}>أنمي</i></span>`;
  }
  function spine(b) {
    const k = b.cover ? (pale(b) ? 'cream' : ink(b)) : art(b), color = b.cover ? (k === 'cream' ? DARK : CREAM) : ART[k].spine, ar = arabic(b.title), too = second(b);
    // Japanese letters stand upright, each as tall as it is wide.
    const tall = too && (too.lang === 'ar' ? 125 / too.text.length : 53 / [...too.text].reduce((n, c) => n + (c < '\u2000' ? .55 : 1), 0));
    const last = b.studio.trim().replace(/^studio\s+/i, '').split(/\s+/)[0] || '';
    return `<span class="spn" style="color:${color};--ink:${INK[ink(b)]};background-image:url(assets/print/s-${k}.webp);--fs:${(ar ? 136 : 98) / Math.max(1, b.title.length)}cqh${too ? `;--fa:${tall.toFixed(2)}cqh` : ''}">` +
      `${b.cover ? `<span class="spn-pic">${img(b)}</span>` : ''}<b${ar ? ' class="ar"' : too ? ' class="two"' : ''}><bdi>${esc(b.title)}</bdi>${too ? `<bdi lang="${too.lang}">${esc(too.text)}</bdi>` : ''}</b><small dir="auto">${esc(last)}</small><i lang="ar">أنمي</i></span>`;
  }

  // Shrink any picture to a small WebP and note its average colour for the ink.
  async function fromBlob(blob) {
    const img = await createImageBitmap(blob);
    if (img.width < 10) throw new Error('empty image');
    const k = Math.min(1, 400 / img.width), c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const one = document.createElement('canvas'); one.width = one.height = 8;
    const g = one.getContext('2d'); g.drawImage(c, 0, 0, 8, 8);
    const d = g.getImageData(0, 0, 8, 8).data, sum = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) sum[j] += d[i + j];
    const tint = '#' + sum.map(v => Math.round(v / 64).toString(16).padStart(2, '0')).join('');
    return { cover: c.toDataURL('image/webp', .8), tint };
  }
  window.Cover = { html, spine, inArabic, second, also, tint, esc, fromBlob };
})();
