# AdSense "Low value content" fix - summary

Branch: `fix/adsense-low-value-content` (draft PR; never merged to main).

## What changed
- `scripts/build.js`
  - `isIndexableArticle()`: only hand-written pages are indexable.
  - All other pages keep HTTP 200 but render `noindex, follow`.
  - `sitemap.xml` and `news-sitemap.xml` contain only indexable pages (plus the
    static pages, categories and author pages).
  - Redirect pages now support direct-path targets (e.g. `/rooted-praying.html`).
- `data/articles.json`
  - 50 live pages that were missing from the data (they would have 404'd on the next
    deploy) restored from the live site.
  - 21 original Mindnewsng pages carried over from the staging branch.
- `data/redirects.json`: 5 previously dead Facebook targets now redirect correctly.
- `docs/EDITORIAL-CHECKLIST.md`: repeatable quality checklist.
- `ADSENSE-PHASE0-AUDIT.md`: classification + Search Console data.

## Verification
- Sitemap: 146 URLs, of which 107 article URLs - all original (`non-original: 0`).
- News sitemap: 21 URLs.
- Sample of indexable pages: no noindex. Sample of syndicated pages: 8/8 noindex.
- Article pages missing from build: 0.
- URL safety gate: 3,553 URLs (50 RSS + 3,503 Facebook last 90 days) - **0 broken**
  (`safety-status-after-phase1.txt` empty).

## Not done / open
- `/rss.xml` is not byte-identical to the live copy: the generator, fields and order are
  unchanged, but new original stories change the item set. No RSS code was modified.
- Phase 2 (expanding the short original briefs to 600+ words) is still to do.
- Indexable core today: 86 original pages (the brief targets 100-300 strong pieces).
