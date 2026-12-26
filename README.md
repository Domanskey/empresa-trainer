# Empresa exam trainer

Practice site for Empresa y Economía Industrial. Plain HTML, CSS and ES modules; no framework.

Live: https://domanskey.github.io/empresa-trainer/

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Real past questions

`private/past.json` holds the original past test questions. It is gitignored and never published.
On the site open **Backup → Import question pack** and choose that file. Do this once per device.

## Change content

Edit `tools/bank-*.mjs` or `tools/topics-*.mjs`, then:

```bash
npm run build && npm test
```

Commit and push `main`; GitHub Pages redeploys by itself.
