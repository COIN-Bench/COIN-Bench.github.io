# COIN benchmark website

Static landing page + leaderboard for **COIN: A Live, Large-scale Benchmark for
Semantics-to-Input Code Reasoning**. Pure HTML/CSS/JS — no build step, no
dependencies. Host it anywhere that serves static files.

## Structure

```
index.html            # the page
assets/style.css      # all styling (dark, technical theme)
assets/app.js         # leaderboard sort, nav, reveals, copy-cite, external links
assets/figures/*.png  # figures (converted from the paper PDFs)
```

## Preview locally

```bash
cd coin-website
python3 -m http.server 8000
# open http://localhost:8000
```

## Before publishing — fill these in

1. **External links** — `assets/app.js`, top of file:
   ```js
   const LINKS = {
     code: "#",  // GitHub repo URL
     data: "#",  // HuggingFace dataset URL
   };
   ```
   Until set, the Code/Dataset buttons are inert (marked "to be published").
   The paper is intentionally not linked at this time — no paper button, no
   citation block.

2. **Leaderboard data** — `assets/app.js`, the `DATA` array. Sourced from
   `export/T2_main_targeted.csv` of the eval run. Update when you refresh the
   evaluation; each row is `{model, family, scaffold, reach, prec, reached,
   frontier, cpr, cost}`.

## Deploy

Any static host works:

- **GitHub Pages** — push to a repo, enable Pages on the branch/root.
- **Netlify / Vercel / Cloudflare Pages** — drag-and-drop or point at the repo;
  no build command, publish directory = this folder.
- **Plain nginx / S3+CloudFront** — copy the folder as-is.

All assets are same-origin and relative, so it works from any subpath.

## Data provenance

Figures and numbers come from the COIN paper (`../LiveReachBenchPaper`) and the
evaluation export (`REACH/output/experiments/<id>/export/`). Regenerate figures
from the paper PDFs with:

```bash
pdftocairo -png -r 200 -singlefile fig/overview.pdf assets/figures/overview
```
