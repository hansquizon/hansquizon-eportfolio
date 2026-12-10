# Hans Quizon · ENGR 499 ePortfolio

A static, three-page ePortfolio: **About** (`index.html`), **Capstone** (`capstone.html`) and **Reflection** (`reflection.html`). It uses plain HTML, CSS and JavaScript, with no build step and no external libraries. Fonts are self-hosted.

## Host it on GitHub Pages (about 5 minutes)

1. Sign in at github.com and create a new **public** repository, e.g. `hq-eportfolio`.
2. On the repo page, click **Add file → Upload files**. Drag in **everything inside this folder**: `index.html`, `capstone.html`, `reflection.html`, `404.html`, `.nojekyll`, `README.md` and the `assets` folder. Then click **Commit changes**.
   - `.nojekyll` is a hidden file. If your computer hides it, it's optional; the site still works without it.
3. Go to **Settings → Pages**. Under **Build and deployment**, set **Source** to *Deploy from a branch*, **Branch** to `main` and the folder to `/ (root)`. Click **Save**.
4. Wait a minute or two, then refresh. Your URL appears at the top of the Pages settings:
   `https://<your-github-username>.github.io/hq-eportfolio/`

To update the site later, upload the changed files again (same names) and commit.

## Preview locally

Open `index.html` in a browser, or run a tiny server from this folder:

```
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Notes

- Search engines are asked not to index the site (`<meta name="robots" content="noindex, nofollow">` in each page head). Delete that line from each page if you want it to appear in search results.
- The "Now" status on the About and Capstone pages, the milestone tracker and the countdown update automatically from the visitor's date.
- Interactive models (curve lab, joint simulator, key lab) are labelled illustrative and are not for design use.
