# heatherm-meet

One day in Central, Hong Kong — 1 December 2026.

Visited [measurable.ai](https://measurable.ai) and met Heatherm Huang (黄何):
recent updates, a nice meal, and a reminder about focus. Ten years ago I stayed
in his team for a week, then went back to Beijing to start Fun Live.

- `index.html` — English
- `zh.html` — 中文
- `assets/style.css`, `assets/app.js` — hand-written, no build step
- `assets/images/{full,mid,sheet}` — photo variants
- `tools/export_images.py` — regenerates the variants from the originals

Photos are iPhone HEICs (converted to JPG) plus two screenshots from WeChat that
survive from ten years ago. Serve the folder as static files:

```sh
python3 -m http.server 8000
```
