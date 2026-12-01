# AMD AI DevDay Hong Kong — the day

A photo-led, bilingual story page about 29 November 2026 at Hong Kong Science Park:
a lost entry permit, a forgotten endorsement, a 3 p.m. arrival, one workshop, a demo
floor full of people — and the night spent learning what I missed.

Live pages:

- **English** — `/` (`index.html`)
- **中文** — `/zh.html`

## Run it

No build step, no dependencies:

```bash
python3 -m http.server 8787
# English → http://localhost:8787/
# 中文    → http://localhost:8787/zh.html
```

Opening the files directly also works — everything is relative and there is no fetch.

## What's in here

```
index.html            English story page
zh.html               Chinese story page (same layout)
assets/day.css        the stylesheet: paper, serif headlines, night section
assets/day.js         parallax hero, chapter nav, reveals, lightbox, copy link
assets/photos.js      the 29-photo gallery set with EN/ZH captions
assets/images/day/    29 photos, resized to 1100px and compressed
assets/favicon.svg
changelog.html        bonus: the same post as a readable git diff
data/diff.js|json     diff data for changelog.html
tools/build_diff.py   git diff → JSON (regenerate the changelog data)
```

## How the pages are built

- Both pages share one stylesheet and one script; the language swap is a plain link.
- Chapters: the permit detour → third time in Hong Kong → 3 p.m. inside → the agenda I
  missed → the one workshop → the demo floor → people → night → what I'd tell you next
  time → the full photo set.
- The gallery and every inline figure open in a keyboard-navigable lightbox
  (`←` / `→` / `Esc`).
- Photo captions come from the blog post, so the wording matches the article.

## Content

The long-form write-ups live on the blog:

- English: <https://lzwjava.com/amd-world-tour-hk-en>
- 中文: <https://lzwjava.com/amd-world-tour-hk-zh>

Photos are mine, plus the AI portraits made at the event.

## Deploy

It is a static folder — Netlify drop, Cloudflare Pages, or GitHub Pages with the repo
root as the source. All asset paths are relative, so it also works from a subdirectory.

`changelog.html` is optional and unlinked from the story pages; delete it and
`tools/`, `data/` if you only want the photo story.
