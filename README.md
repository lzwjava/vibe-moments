# vibe-moments

Small photo-and-words sites, one folder per day.

```
/
├── index.html            hub page listing the moments
├── amd-ai-devday-hk/     AMD AI DevDay Hong Kong · 29 Nov 2026
├── heatherm-meet/        measurable.ai, Central · 1 Dec 2026
├── hk-shenzhen-week/     Hong Kong → Shenzhen · 15–19 Dec 2026
├── crossborder-proxy/    mihomo-crossborder-proxy trial · 14–20 Dec 2026
├── wrangler.jsonc        Cloudflare Workers static-assets config
├── .assetsignore         files not uploaded to Cloudflare
└── _headers              cache headers for both asset folders
```

## Routing

Each folder is served as a path, not a subdomain:

| URL | File |
| --- | --- |
| `/` | `index.html` |
| `/amd-ai-devday-hk/` | `amd-ai-devday-hk/index.html` |
| `/amd-ai-devday-hk/zh` | `amd-ai-devday-hk/zh.html` |
| `/heatherm-meet/` | `heatherm-meet/index.html` |
| `/heatherm-meet/zh` | `heatherm-meet/zh.html` |
| `/hk-shenzhen-week/` | `hk-shenzhen-week/index.html` |
| `/hk-shenzhen-week/zh` | `hk-shenzhen-week/zh.html` |
| `/crossborder-proxy/` | `crossborder-proxy/index.html` |
| `/crossborder-proxy/zh` | `crossborder-proxy/zh.html` |

`html_handling: "auto-trailing-slash"` gives you that for free: `/heatherm-meet`
redirects to `/heatherm-meet/`, and `/zh.html` redirects to `/zh`. All links
inside both sites are relative, so nothing else needed changing.

## Local preview

```sh
npx wrangler dev          # http://localhost:8787 — same routing as production
```

or plain static:

```sh
python3 -m http.server 8000
```

## Deploy

```sh
npx wrangler login
npx wrangler deploy
```

First deploy creates the worker `vibe-moments` at
`https://vibe-moments.<account>.workers.dev`.

Custom domain — either in the dashboard (Workers → vibe-moments → Settings →
Domains & Routes → Add → Custom domain), or in `wrangler.jsonc`:

```jsonc
"routes": [{ "pattern": "moments.example.com", "custom_domain": true }]
```

GitHub auto-deploy — Workers Builds → Connect repo → build command: *(empty)*,
deploy command: `npx wrangler deploy`. Every push to `main` redeploys.

## Alternative: one subdomain per moment

If you would rather have `amd.example.com` and `heatherm.example.com`, deploy
each folder as its own worker by running `wrangler deploy` with a
`wrangler.jsonc` inside that folder (`"assets": { "directory": "." }`) and
attaching a custom domain to each. The trade-off: two deploy targets to keep in
sync instead of one.
