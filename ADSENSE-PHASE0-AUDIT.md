# AdSense "Low value content" - Phase 0 audit (read-only)

Date: 23 Dec 2026. Branch: `fix/adsense-low-value-content` (no changes made yet).
Data: `data/articles.json` (21,961 articles), `data/fb_state.json`, live `rss.xml`.

## Counts

| Class | Count | Meaning |
|---|---|---|
| A | 86 | `manual: true` (hand-written) - includes the 23 new Mindnewsng originals |
| B | 12,597 | thin / Google-News stubs |
| C | 9,278 | verbatim syndication with no added value |

Total 21,961.

### A - original / substantial (86)
- Only **1** of the 86 is 600+ words by the brief's definition; 31 are 400-599 words,
  54 are 150-399 words.
- The 23 pages added on the staging branch (Cornerstones + explainers) are the only
  genuinely original long-form pages; the other 63 are short desk briefs.
- Strict A (600+ words, unique) today: **1**. Realistic A after expansion: 23-86.

### B - thin / scraped / stub (12,597)
- thin (<400 words): 8,808
- Google-News stub/summary: 3,789
- stale (pre mid-2025) / undated: 0 in the current data (the feed rotates older items out;
  the 2016-dated stub in the brief is no longer present)

### C - verbatim syndication (9,278)
- Punch 3,409; Al Jazeera 1,302; Blueprint 1,332; Sun 1,035; Vanguard 745;
  Channels 436; Premium Times 316; BBC 184; other feed copy 519.

## Search Console (read from the owner's account, 23 Dec 2026)

- Indexed: **709** pages
- Not indexed: **16,119**, of which
  - Not found (404): **117**
  - Discovered - currently not indexed: **12,658**
  - Crawled - currently not indexed: **3,344**
- Web search clicks in the shown period: **13**
- Breadcrumbs enhancement: 14 valid, 0 invalid

The "crawled - currently not indexed" group is Google's low-value signal; explicit
`noindex` on class B/C turns that into a clean, intentional exclusion and leaves a
small, strong indexable core.

## URL safety lists (mandatory gate)
- `/rss.xml`: **50 URLs** -> `safety-rss-urls.txt`
- Facebook posts, last 90 days (from `fb_state.json`): **3,503 URLs** -> `safety-fb-90d-urls.txt`
- Baseline HTTP check DONE: **3,553 checked, 0 non-200** (`safety-status-before.txt` is empty).
  Every RSS and last-90-days Facebook URL is healthy before any change.

## Proposed plan (needs your approval)

1. **Phase 1 - noindex B and C, keep everything live (HTTP 200).**
   - Extend the existing `isThinArticle` rule in `scripts/build.js` to a content-class
     rule: noindex when the article is Google-News-derived, <400 words, or a verbatim
     syndication without added value.
   - Keep `robots: noindex, follow` (no Disallow in robots.txt).
   - Sitemaps (already filtered) will then include only A pages.
   - Result: ~86 indexable pages (23 strong originals + 63 briefs), versus 21,961 today.

2. **Phase 2 - grow A into the 100-300 target.**
   - Expand the 63 short briefs into 600+ word originals where the story matters
     (or noindex them).
   - Keep adding cornerstone guides and reported explainers (15 added this week).
   - Ensure every A page has byline + bio link, source line, NewsArticle JSON-LD,
     >1200px image and internal links.

3. **Phase 3 - curation.**
   - Truncated slugs fixed for future items only (automation untouched).
   - "Most read today" + related links; editorial checklist in the repo.
   - Newsletter/WhatsApp capture point.

## Risks / decisions for you
- Noindexing B/C leaves ~86 indexable pages. To reach 100-300 strong pieces we must
  expand or write more originals - that is a content effort, not a code one.
- The 3,503 Facebook URLs stay 200 (noindex only), so no links break.
- Automation, RSS and GA4 stay untouched - none of this needs them.
