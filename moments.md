# moments.md

Prompts for building one of these pages. Copy the block below, fill in the day.

---

## Prompt — build a new moment

> Build a new moment site in this repo: `/<slug>/` — one day, photos and words.
>
> **Day.** `<what happened, where, who>` on `<date>`. Title: `<title>`. Chinese
> title: `<中文标题>`. Chapters (5, max): `<list>`. Roughly `<N>` photos.
>
> **Shape.** `index.html` (EN) + `zh.html` (中文) share `assets/style.css`,
> `assets/app.js`, `assets/photos.js`. Copy the structure and CSS from
> `heatherm-meet/` — it is the reference. No framework, no build step, no
> dependencies, no tracking. All paths relative so it works from a subfolder.
>
> **Page order.** progress bar → sticky topbar (brand, chapter links with `01`–`05`
> numbers, language link, copy-link button) → cover (mono kicker, serif `<h1>` with
> `<em>` on the second clause, one-paragraph lede, meta row of date/place/facts,
> portrait cover photo) → facts strip (4 cells: date, one number, another, one
> more) → strip of 6–8 thumbnails ("the day, in a row") → chapters → full gallery
> → dark closing section → footer with copy-link and a link to the other moment.
>
> **Photos.** Put `full/` (1600px), `mid/` (900px), `sheet/` (640px) variants under
> `assets/images/`, exported from the originals with `sips` (script at
> `heatherm-meet/tools/export_images.py` — adapt the `SOURCES` map). Every `<img>`
> gets `srcset` + `sizes`, `loading="lazy"` (except the cover), a real `alt`, and
> `data-lightbox data-full data-cap` so it opens in the JS lightbox.
>
> **Captions.** `assets/photos.js` holds `window.PHOTOS = [{ file, cap, capZh }]`.
> Captions are short, factual, lowercase where natural: "The building, 11:41",
> "Central, from the window". The gallery, strip, and lightbox are all built from
> this one array by `app.js` — never hand-write those figures.
>
> **Copy.** First person, short declaratives, concrete nouns and clock times. No
> hype, no "journey", no emoji, no hashtags. The Chinese page is a real read in
> Chinese, not a translation of the English sentences.
>
> **Design.** Paper `#f8f5ef`, ink `#15161a`, one accent blue `#2440a8`, hairlines
> `#ded6c7`. Headlines in a serif (`Iowan Old Style` / Palatino / Songti SC, weight
> 600, tight `-.03em`), body in system sans at 17px/1.72, kickers and meta in
> uppercase mono with wide letter-spacing. Generous whitespace, 1px borders,
> almost no shadows, one dark section for the night/closing. Chapters alternate
> plain / tinted (`--paper-2`) / night. Respect `prefers-reduced-motion`.
>
> **Behaviour.** Scroll progress, topbar `is-stuck` blur after 20px,
> IntersectionObserver reveals on `.reveal`, chapter scroll-spy via `aria-current`,
> keyboard lightbox (`←` `→` `Esc`), copy-link with toast.
>
> **Wiring.** Add a card to the hub `index.html` (thumb from `mid/`, title, one-line
> description, date). Add rows to `README.md` routing table. `.assetsignore` already
> drops `*.md` and `**/tools`. Deploy with `npx wrangler deploy` — one Worker,
> `/slug/` path, `html_handling: auto-trailing-slash`.
>
> Ship it in one pass, verify with `python3 -m http.server` at 1440px and 390px
> wide, then tell me the file list and anything you had to invent.

---

## Prompt — polish pass

> Review `/<slug>/` against `heatherm-meet/`. Check, in order: (1) every name and
> title spelled once and identically in copy, captions, `alt`, `og:`, `<title>`;
> (2) every image has `srcset`, `alt`, and a working lightbox target; (3) the
> Chinese page reads like Chinese; (4) no layout break at 1440 / 1024 / 390px;
> (5) the hub card and README route still point at the right path. Fix what is
> wrong, list what you fixed, do not rewrite copy I did not ask you to touch.

---

## Rules that came out of doing it

- One evening is enough. heatherm-meet was four commits, ~2h, 15 photos, 10 MB.
- Photos first: pick the 15 that carry the day, caption them, then write the words
  around them. Not the other way round.
- Three sizes or nothing. A 1600px file in a 250px gallery slot is the whole
  performance budget gone.
- Relative everything. The site must work as `/slug/`, on `file://`, and on a
  Netlify drop without a config change.
- Bilingual from the start, not bolted on. Two HTML files sharing one CSS/JS.
- The hub is part of the work: no card, no moment.
- Proofread proper nouns twice. The last commit on heatherm-meet was fixing
  "Hetherm".
