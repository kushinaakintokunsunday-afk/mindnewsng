#!/usr/bin/env python3
"""Mindnewsng Facebook auto-poster (queue edition).

Order of posting:
1. Curated queue items from data/fb_queue.json (user-approved stories, exact
   pre-built message, pre-stamped card in repo images/) - these post first.
2. Auto-fetched articles from data/articles.json (skips manual:true and
   anything older than MAX_AGE_H hours).

State (posted ids, daily quota, last post time) lives in data/fb_state.json.
The queue item is removed from data/fb_queue.json right after it posts, and
both files are saved with a fresh sha each time to avoid races with the
agent pushing new items.

Usage: python scripts/post_fb.py [--dry-run] [--max-posts N]
Env: FB_PAGE_ID, FB_PAGE_TOKEN
"""
import base64
import io
import json
import os
import re
import subprocess
import sys
import time
import urllib.request
import urllib.parse
import urllib.error
from datetime import datetime, timezone, timedelta

REPO = "kushinaakintokunsunday-afk/mindnewsng"
BRANCH = "main"
PAGE_ID = os.environ.get("FB_PAGE_ID", "")
TOKEN = os.environ.get("FB_PAGE_TOKEN", "")
API = "https://graph.facebook.com/v23.0"
MAX_PER_DAY = 10 ** 9  # NO DAILY CAP - posting continues at MIN_SPACING_MIN (day) / NIGHT_SPACING_MIN (night)
MIN_SPACING_MIN = 10  # user-set: one post every 10 minutes, around the clock
NIGHT_SPACING_MIN = 10  # no night slowdown: same 10-minute cadence 24/7
# Owner directive: never post unrelated stock photos. When the story has no real
# image we build a branded headline card (text written on the image) instead.
MAX_AGE_H = 72  # never post articles older than this many hours

# Per-article category overrides (persist across RSS regenerations)
CATEGORY_OVERRIDES = {
    "aspira-nigeria-announces-50-million-dollar-mega-factory-investment-in-ogun-state": "Money",
    "youtube-star-ms-rachel-protests-us-child-immigration-hearings": "World News",
}

POLITICS_KW = ["politics", "election", "court", "governor", "candidate", "senatorial", "party", "gubernatorial"]
FALSE_POS = ["port harcourt", "port-harcourt"]


# Immigration opportunities for Nigerians / Africans (visa openings,
# scholarships, work permits, sponsorship, PR pathways). These are posted
# BEFORE other auto-fetched stories so they never get buried under general news.
OPPORTUNITY_RE = re.compile(
    r"\b(visas?|visa[- ]free|work permits?|residence permits?|"
    r"permanent residence|green card|citizenship|"
    r"scholarships?|fellowships?|bursar(?:y|ies)|fully[- ]funded|"
    r"sponsorship|sponsored|work visas?|skilled worker|shortage list|"
    r"express entry|diversity visa|internships?|vacanc(?:y|ies)|"
    r"work abroad|jobs abroad|study abroad|apply now|calls? for applications?|"
    r"applications? (?:open|opens|now open)|opens? applications?|portal opens|"
    r"registration opens|now open|"
    r"opportunit(?:y|ies) (?:for|still open to|open to) (?:Nigerians?|Africans?))\b", re.I)
# Crime / scam stories mention visas but are warnings, not opportunities.
CRIME_RE = re.compile(
    r"\b(fraud|fraudster|scam|scammer|arrest\w*|jailed?|sentenc\w*|remand\w*|"
    r"defraud\w*|traffick\w*|smuggl\w*|suspect|nabbed|seized|fake|forg(?:e|ed|ery)|"
    r"impersonat\w*|extort\w*|racket|victims?|tricked|duped)\b", re.I)
SCHOLARSHIP_RE = re.compile(
    r"\b(scholarships?|fellowships?|bursar(?:y|ies)|fully[- ]funded|"
    r"study abroad|student visas?)\b", re.I)
IMMIGRATION_RE = re.compile(
    r"\b(visas?|immigrat\w*|work permits?|residence permits?|"
    r"permanent residence|green card|citizenship|sponsor(?:ship|ed)?|"
    r"skilled worker|shortage list|express entry|diversity visa|"
    r"work abroad|jobs abroad|passport|deport\w*|asylum|refugee)\b", re.I)
# Scholarship stories get top priority among opportunities.
SCHOLARSHIP_PRIORITY_RE = re.compile(
    r"\b(scholarships?|fellowships?|bursar(?:y|ies)|fully[- ]funded|"
    r"full scholarship|grants?|tuition[- ]free)\b", re.I)


def is_opportunity(article):
    """True when the headline is about a visa, scholarship, work permit or
    similar opportunity Nigerians / Africans can act on (not visa-fraud news)."""
    title = article.get("title") or ""
    return bool(OPPORTUNITY_RE.search(title)) and not bool(CRIME_RE.search(title))


def is_scholarship_opportunity(article):
    """True for scholarship / fellowship / grant opportunities (top priority)."""
    title = article.get("title") or ""
    return (is_opportunity(article)
            and bool(SCHOLARSHIP_PRIORITY_RE.search(title)))


def prioritize_opportunities(articles):
    """Scholarship opportunities first, then other immigration opportunities,
    then everything else. Python's sort is stable, so newest-first order
    inside each group is kept."""
    def rank(a):
        if is_opportunity(a):
            return 0 if is_scholarship_opportunity(a) else 1
        return 2
    return sorted(articles, key=rank)


def normalize_category(article):
    """Apply per-article overrides so category fixes persist across RSS regenerations."""
    slug = (article.get("slug") or article.get("id") or "").lower()
    if slug in CATEGORY_OVERRIDES:
        return CATEGORY_OVERRIDES[slug]
    cat = (article.get("category") or "News").strip()
    # fold Business/Education/Jobs
    if cat == "Business":
        cat = "Money"
    elif cat in ("Education", "Jobs"):
        cat = "Jobs & Education"
    # politics-under-Money
    if cat == "Money":
        t = ((article.get("title") or "") + " " + slug).lower()
        if any(k in t for k in POLITICS_KW) and not any(fp in t for fp in FALSE_POS):
            cat = "Politics"
    return cat
TAGS_BY_CAT = {
    "Jobs": "#JobsAbroad #Opportunity #Japa",
    "Money": "#Money #Finance #NaijaMoney",
    "Sports": "#Sports #Football #NaijaSports",
    "Politics": "#Politics #News #WorldNews",
    "Immigration": "#Immigration #Visa #Japa",
}


def http_json(url, data=None, method="GET"):
    body = None
    if data is not None:
        if method == "GET":
            url = url + ("&" if "?" in url else "?") + urllib.parse.urlencode(data)
        else:
            body = urllib.parse.urlencode(data).encode()
    req = urllib.request.Request(url, data=body, method=method)
    req.add_header("User-Agent", "Mozilla/5.0")
    if body is not None:
        req.add_header("Content-Type", "application/x-www-form-urlencoded")
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode("utf-8"))


def graph(path, data=None, method="GET"):
    if data is None:
        data = {}
    data["access_token"] = TOKEN
    return http_json(f"{API}/{path}", data=data, method=method)


def gh_get_raw(path):
    """Return decoded text content of a repo file (works for files >1MB), or None."""
    try:
        out = subprocess.run(
            ["gh", "api", f"repos/{REPO}/contents/{path}?ref={BRANCH}",
             "-H", "Accept: application/vnd.github.raw"],
            capture_output=True, text=True, encoding="utf-8", errors="replace",
            timeout=180)
    except subprocess.TimeoutExpired:
        print(f"gh_get_raw timeout: {path}")
        return None
    if out.returncode != 0 or not out.stdout:
        print(f"gh_get_raw failed for {path} rc={out.returncode} err={(out.stderr or '')[:200]}")
        return None
    return out.stdout


def gh_meta_sha(path):
    """Return the file's sha via Contents API metadata (content may be null)."""
    try:
        out = subprocess.run(
            ["gh", "api", f"repos/{REPO}/contents/{path}?ref={BRANCH}"],
            capture_output=True, text=True, timeout=90)
    except subprocess.TimeoutExpired:
        print(f"gh_meta_sha timeout: {path}")
        return None
    try:
        return json.loads(out.stdout)["sha"]
    except Exception:
        return None


def gh_put_raw(path, content_bytes, message):
    sha = gh_meta_sha(path)
    payload = {"message": message,
               "content": base64.b64encode(content_bytes).decode(),
               "branch": BRANCH}
    if sha:
        payload["sha"] = sha
    try:
        r = subprocess.run(
            ["gh", "api", "--method", "PUT", f"repos/{REPO}/contents/{path}",
             "--input", "-"], input=json.dumps(payload), text=True,
            capture_output=True, timeout=180)
    except subprocess.TimeoutExpired:
        print(f"gh_put_raw timeout: {path}")
        return False
    return r.returncode == 0


def fetch_articles():
    # data/articles.json is ~44 MB. Pulling it through the GitHub Contents API
    # from inside Actions is slow and was silently returning empty (so the bot
    # posted nothing for days). The workflow already checks the repo out, so
    # read the file straight from disk and only fall back to the API.
    local = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                         "data", "articles.json")
    if os.path.exists(local):
        try:
            with open(local, encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            print(f"local articles.json load failed ({e}); falling back to API")
    raw = gh_get_raw("data/articles.json")
    return json.loads(raw) if raw else []


def fetch_state():
    raw = gh_get_raw("data/fb_state.json")
    if raw:
        try:
            return json.loads(raw)
        except Exception:
            pass
    return {"posted": {}, "days": {}, "last_ts": None}


def save_state(state):
    gh_put_raw("data/fb_state.json", json.dumps(state, indent=1).encode(),
               "fb: update post state")


def fetch_tuning():
    """Optional data/fb_tuning.json: {"min_spacing_min": N, "until": "YYYY-MM-DD"}"""
    raw = gh_get_raw("data/fb_tuning.json")
    if not raw:
        return {}
    try:
        return json.loads(raw)
    except Exception:
        return {}


def fetch_queue():
    raw = gh_get_raw("data/fb_queue.json")
    if raw:
        try:
            items = json.loads(raw)
        except Exception:
            return []
        out, seen_ids = [], set()
        for i in items:
            if i.get("id") and i["id"] not in seen_ids:
                seen_ids.add(i["id"])
                out.append(i)
        return out
    return []


def save_queue(items):
    """Re-fetch, drop nothing, then write the exact given list (fresh sha)."""
    return gh_put_raw("data/fb_queue.json", json.dumps(items, indent=1, ensure_ascii=False).encode(),
                      "fb: update curated post queue")


def queue_remove(aid):
    """Remove one id from the queue without losing concurrent additions."""
    items = fetch_queue()
    remaining = [i for i in items if i.get("id") != aid]
    if len(remaining) != len(items):
        save_queue(remaining)


def recent_messages():
    """Titles already on the page (first 100 posts) - duplicate guard."""
    try:
        d = graph(f"{PAGE_ID}/posts", data={"fields": "message", "limit": 100})
        return {normalize((p.get("message") or "")) for p in d.get("data", [])}
    except Exception:
        return set()


def normalize(s):
    return "".join(c for c in s.lower() if c.isalnum())


# --- first-comment link strategy -----------------------------------------
# Caption stays clean (no link). The story link is posted as the FIRST
# COMMENT, because Facebook gives link posts far less reach than photo posts.
def extract_url(text):
    m = re.search(r"https?://[^\s]+", text or "")
    return m.group(0) if m else ""


def strip_link(text):
    lines = [ln for ln in (text or "").splitlines()
             if not re.search(r"https?://", ln)]
    out = "\n".join(lines)
    return re.sub(r"\n{3,}", "\n\n", out).strip()


def load_image(url):
    if os.name == "nt":
        r = subprocess.run(["curl.exe", "-s", "-L", "--max-time", "90",
                            "-A", "Mozilla/5.0", "--", url],
                           capture_output=True)
        if r.returncode == 0 and r.stdout and len(r.stdout) > 5000:
            return r.stdout
        raise RuntimeError("curl image load failed")
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=90) as r:
        return r.read()


def is_usable_image_url(url):
    """True for a plausible real story-photo URL (never a logo/banner/placeholder)."""
    if not url or not url.startswith("http"):
        return False
    low = url.lower()
    if any(x in low for x in ("youtube.com", "youtu.be", "placehold.co")):
        return False
    # a vector/text card is not a real photo - Facebook photo posts need a raster
    if low.split("?")[0].endswith(".svg"):
        return False
    if re.search(r"/(logo|banner|avatar|icon|sprite|share)[/\-_.]", low):
        return False
    # never use a publisher's logo/branding (e.g. the Legit.ng logo) as the card
    if "logo" in low or "brandmark" in low or "brand-mark" in low:
        return False
    return True


def fetch_page_og_image(url):
    """Real story photo declared by the source article page (og:image).

    Many feed items arrive with no image in articles.json, but the source page
    itself has one. We take ONLY og:image/twitter:image -- never the first
    <img> on the page, which is usually an ad banner or the site logo.
    """
    if not is_usable_image_url(url) or "news.google.com" in url:
        return ""
    try:
        req = urllib.request.Request(
            url, headers={"User-Agent": "Mozilla/5.0", "Accept": "text/html"})
        with urllib.request.urlopen(req, timeout=20) as r:
            html = r.read(400000).decode("utf-8", "ignore")
    except Exception as e:
        print(f"og fetch fail ({e}): {url[:80]}")
        return ""
    pats = [
        r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)',
        r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+property=["\']og:image',
        r'<meta[^>]+property=["\']og:image:url["\'][^>]+content=["\']([^"\']+)',
        r'<meta[^>]+name=["\']twitter:image["\'][^>]+content=["\']([^"\']+)',
        r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+name=["\']twitter:image',
    ]
    for p in pats:
        m = re.search(p, html, re.I)
        if m:
            u = urllib.parse.urljoin(url, m.group(1).replace("&amp;", "&").strip())
            if is_usable_image_url(u):
                return u
    return ""


def load_local_image(src):
    """Load a repo-local raster image (e.g. /images/foo.jpg). SVG cards are
    skipped here: Facebook photo uploads need a raster, so those fall through
    to the real-photo / headline-card path instead."""
    if not src.startswith("/") or src.lower().endswith(".svg"):
        return None
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    p = os.path.join(root, src.lstrip("/"))
    try:
        with open(p, "rb") as f:
            data = f.read()
        return data if len(data) > 5000 else None
    except Exception:
        return None


def stamp_badge(img_bytes):
    """Stamp the MINDNEWSNG.COM badge onto the real image."""
    from PIL import Image, ImageDraw, ImageFont
    im = Image.open(io.BytesIO(img_bytes)).convert("RGB")
    if im.width > 1600:
        im = im.resize((1600, int(im.height * 1600 / im.width)))
    txt = "MINDNEWSNG.COM"
    try:
        font = ImageFont.truetype("DejaVuSans-Bold.ttf", max(22, im.width // 36))
    except Exception:
        for p in ("C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/arial.ttf"):
            try:
                font = ImageFont.truetype(p, max(22, im.width // 36))
                break
            except Exception:
                font = ImageFont.load_default()
    d = ImageDraw.Draw(im)
    tb = d.textbbox((0, 0), txt, font=font)
    tw, th = tb[2] - tb[0], tb[3] - tb[1]
    pad = max(10, im.width // 90)
    x, y = pad, pad
    d.rounded_rectangle([x, y, x + tw + pad * 2, y + th + pad * 1.6],
                        radius=8, fill=(21, 32, 43))
    d.text((x + pad, y + pad // 2), txt, font=font, fill=(255, 255, 255))
    buf = io.BytesIO()
    im.save(buf, format="JPEG", quality=90)
    return buf.getvalue()


def fallback_card(title, category=""):
    """Branded headline card: the story text is written on the image, so the
    picture is always relevant and never an unrelated stock photo."""
    from PIL import Image, ImageDraw, ImageFont
    W = H = 1080
    im = Image.new("RGB", (W, H), (11, 18, 32))
    d = ImageDraw.Draw(im)

    def font(sz, bold=True):
        names = ["DejaVuSans-Bold.ttf"] if bold else ["DejaVuSans.ttf"]
        for p in names + ["arialbd.ttf", "arial.ttf",
                          "C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/arial.ttf"]:
            try:
                return ImageFont.truetype(p, sz)
            except Exception:
                continue
        return ImageFont.load_default()

    # brand accent
    d.rectangle([0, 0, W, 14], fill=(200, 30, 30))
    d.rectangle([0, H - 14, W, H], fill=(23, 107, 85))

    # category chip (immigration stories always carry the IMMIGRATION chip)
    cat = (category or "BREAKING").upper()[:18]
    tlow = (title or "").lower()
    if any(k in tlow for k in ("visa", "immigrat", "residen", "permit", "citizenship",
                               "asylum", "refugee", "migrant", "japa", "passport", "deport")):
        cat = "IMMIGRATION"
    elif any(k in tlow for k in ("scholarship", "fellowship", "grant", "fully funded", "bursary")):
        cat = "SCHOLARSHIP"
    fchip = font(34)
    tw = d.textbbox((0, 0), cat, font=fchip)[2]
    d.rounded_rectangle([60, 70, 60 + tw + 46, 130], radius=10, fill=(200, 30, 30))
    d.text((83, 84), cat, font=fchip, fill="white")

    clean = " ".join((title or "").replace("\u2019", "'").split())
    if clean.endswith(" - Check Below For Full Details"):
        clean = clean[: -len(" - Check Below For Full Details")]

    f = font(62)
    words, lines, cur = clean.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textbbox((0, 0), t, font=f)[2] > W - 120:
            lines.append(cur)
            cur = w
        else:
            cur = t
    if cur:
        lines.append(cur)
    lines = lines[:9]
    if len(lines) == 9 and words:
        lines[8] = lines[8][: max(0, len(lines[8]) - 3)] + "..."

    y = 300 if len(lines) <= 5 else 230
    for ln in lines:
        d.text((60, y), ln, font=f, fill="white")
        y += 96

    f2 = font(40)
    d.text((60, H - 190), "Full story on mindnewsng.com", font=f2, fill=(255, 214, 10))
    d.rounded_rectangle([60, H - 120, 60 + 430, H - 58], radius=10, fill=(21, 32, 43))
    d.text((82, H - 108), "MINDNEWSNG.COM", font=font(40), fill="white")

    buf = io.BytesIO()
    im.save(buf, format="JPEG", quality=90)
    return buf.getvalue()


def pick_researched_image(title, category):
    """Owner directive: no unrelated stock photos. Generic Unsplash landscapes
    were being reused across hundreds of posts, so image research now means:
    use the story's own photo if it exists, otherwise build a branded headline
    card with the story written on it. Returning None triggers that card."""
    return None


def img_hash(raw):
    import hashlib
    return hashlib.md5(raw).hexdigest()


def recent_image_seen(state, raw):
    """True if this exact photo was already used on a recent post - in that case
    we show a headline card instead of repeating the same picture."""
    h = img_hash(raw)
    used = state.get("img_hashes") or []
    if h in used:
        return True
    used.append(h)
    state["img_hashes"] = used[-60:]
    return False


def build_message(a):
    # Legit.ng-style hook: short teaser + link. Never post the full story on FB -
    # the goal is clicks to the site.
    title = a.get("title", "").strip()
    if title.endswith(" - Check Below For Full Details"):
        title = title[: -len(" - Check Below For Full Details")]
    url = a.get("url", "")
    cat = a.get("category", "")
    if SCHOLARSHIP_RE.search(title):
        tags = "#Scholarships #StudyAbroad #FullyFunded #Opportunity #NaijaNews"
    elif IMMIGRATION_RE.search(title) or OPPORTUNITY_RE.search(title):
        tags = "#Visa #Immigration #WorkAbroad #Japa #Opportunity #NaijaNews"
    else:
        tags = TAGS_BY_CAT.get(cat, "#NaijaNews #BreakingNews")
    # Link goes in the caption (post_photo appends it); the first comment is
    # still attempted, and takes over automatically if Meta ever allows it.
    msg = (f"\U0001f6a8 {title} .... - Check Below For Full Details\n\n"
           "\u2764\uFE0F LIKE | \U0001F4AC COMMENT | \U0001F501 SHARE\n"
           "\u2795 FOLLOW for daily updates\n" + tags + " #Mindnewsng")
    return msg


def post_photo(msg, img_bytes, url=None):
    """Single multipart call: image + text -> one post. Returns post_id."""
    import uuid
    # Link sits SECOND line of the caption (right under the hook) so it is
    # visible without tapping "See more" - burying it at the end killed clicks.
    if url:
        head, _, tail = msg.partition("\n")
        caption = head + f"\n\U0001F449 Full story here: {url}" + (f"\n{tail}" if tail else "")
    else:
        caption = msg
    boundary = "----mindnewsng" + uuid.uuid4().hex
    fields = {"access_token": TOKEN, "published": "true", "message": caption}
    parts = []
    for k, v in fields.items():
        parts.append(f"--{boundary}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode())
    parts.append(f"--{boundary}\r\nContent-Disposition: form-data; name=\"source\"; filename=\"post.jpg\"\r\nContent-Type: image/jpeg\r\n\r\n".encode())
    parts.append(img_bytes)
    parts.append(f"\r\n--{boundary}--\r\n".encode())
    req = urllib.request.Request(
        f"{API}/{PAGE_ID}/photos", data=b"".join(parts), method="POST")
    req.add_header("Content-Type", f"multipart/form-data; boundary={boundary}")
    with urllib.request.urlopen(req, timeout=120) as r:
        photo = json.loads(r.read().decode("utf-8"))
    post_id = photo.get("post_id") or photo.get("id")
    if url:
        try:
            graph(f"{post_id}/comments",
                  data={"message": f"\U0001F449 Full story here: {url}"})
            print(f"  first comment posted on {post_id}")
        except Exception as e:
            print(f"  first comment failed on {post_id}: {e} (link already in caption)")
    return post_id


def _upload_unpublished_photo(img_bytes):
    """Upload the stamped photo without publishing it; returns the photo id."""
    import uuid
    boundary = "----mindnewsng" + uuid.uuid4().hex
    fields = {"access_token": TOKEN, "published": "false"}
    parts = []
    for k, v in fields.items():
        parts.append(f"--{boundary}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode())
    parts.append(f"--{boundary}\r\nContent-Disposition: form-data; name=\"source\"; filename=\"post.jpg\"\r\nContent-Type: image/jpeg\r\n\r\n".encode())
    parts.append(img_bytes)
    parts.append(f"\r\n--{boundary}--\r\n".encode())
    req = urllib.request.Request(
        f"{API}/{PAGE_ID}/photos", data=b"".join(parts), method="POST")
    req.add_header("Content-Type", f"multipart/form-data; boundary={boundary}")
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.loads(r.read().decode("utf-8")).get("id")


def post_link(msg, url, img_bytes=None):
    """Clickable link card: upload the stamped photo unpublished, then publish a
    /feed post that carries the link + that photo via attached_media. Facebook
    then renders a tappable preview card pointing at the article."""
    caption = msg
    if url:
        head, _, tail = msg.partition("\n")
        caption = head + f"\n\U0001F449 Full story here: {url}" + (f"\n{tail}" if tail else "")
    photo_id = None
    try:
        if img_bytes:
            photo_id = _upload_unpublished_photo(img_bytes)
        data = {"message": caption, "link": url}
        if photo_id:
            data["attached_media"] = json.dumps([{"media_fbid": photo_id}])
        return graph(f"{PAGE_ID}/feed", data=data, method="POST").get("id")
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "ignore")[:400]
        if photo_id:
            try:
                graph(photo_id, method="DELETE")
            except Exception:
                pass
        raise RuntimeError(f"HTTP {e.code}: {body}")


def maybe_dispatch(state, today, dry, posted_this_run):
    """Chain-fire the next run so posting continues until the window closes.

    This replaces reliance on GitHub's drifting cron: each run starts the next
    one when it finishes. Stops only when the daily quota is hit or 3 consecutive
    runs posted nothing (e.g. empty queue). No quiet hours: posts 24/7.
    """
    if dry:
        return
    posted_today = state["days"].get(today, 0)
    if posted_today >= MAX_PER_DAY:
        print(f"chain stop: daily quota reached"); return
    fails = int(state.get("nogood") or 0)
    if posted_this_run == 0:
        fails += 1
        if fails >= 3:
            print("chain stop: 3 consecutive runs with no posts - check token/queue/state")
            return
    else:
        fails = 0
    state["nogood"] = fails
    save_state(state)
    r = subprocess.run(["gh", "workflow", "run", "FB Auto Post", "-R", REPO],
                       capture_output=True, text=True)
    print("chain: next run dispatched" if r.returncode == 0
          else f"chain dispatch failed: {(r.stderr or '')[:200]}")


def main():
    dry = "--dry-run" in sys.argv
    max_posts = 1
    if "--max-posts" in sys.argv:
        max_posts = int(sys.argv[sys.argv.index("--max-posts") + 1])
    if not dry and (not PAGE_ID or not TOKEN):
        print("FB_PAGE_ID / FB_PAGE_TOKEN missing"); sys.exit(1)

    # spacing: fixed 10-minute cadence around the clock (no quiet hours)
    spacing = MIN_SPACING_MIN
    tune = fetch_tuning()
    try:
        n = int(tune.get("min_spacing_min") or 0)
        until = str(tune.get("until") or "")
        today_utc = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        if n > 0 and (not until or today_utc <= until):
            spacing = n
            print(f"spacing override active: {spacing} min (until {until or 'unset'})")
    except Exception:
        spacing = MIN_SPACING_MIN

    state = fetch_state()
    now = datetime.now(timezone.utc)
    today = now.strftime("%Y-%m-%d")
    posted_today = state["days"].get(today, 0)
    last_ts = state.get("last_ts")
    if last_ts:
        delta = (now - datetime.fromisoformat(last_ts)).total_seconds() / 60
        if delta < spacing:
            wait = spacing - delta
            print(f"spacing guard: waiting {wait:.0f} min to honor the last post")
            time.sleep(wait * 60)
            now = datetime.now(timezone.utc)
            today = now.strftime("%Y-%m-%d")
            posted_today = state["days"].get(today, 0) or posted_today
    if posted_today >= MAX_PER_DAY:
        print(f"quota reached: {posted_today} posts today"); return

    seen = recent_messages()
    n = 0

    def quota_left():
        return max_posts - n, MAX_PER_DAY - (posted_today + n)

    # ---------- 1. curated queue (priority) ----------
    queue = fetch_queue()
    for item in queue:
        left, quota = quota_left()
        if left <= 0 or quota <= 0:
            break
        aid = item.get("id")
        if not aid:
            continue
        if aid in state["posted"] and not item.get("force"):
            queue_remove(aid)
            continue
        msg = item.get("message", "")
        title = item.get("title", aid)
        # never post the same headline twice, even for forced reposts
        nt = normalize(title)[:60]
        if nt and any(m.startswith(nt) for m in seen):
            queue_remove(aid)
            print(f"queue skip (already on page): {aid}")
            continue
        url = item.get("url") or extract_url(msg)
        msg = strip_link(msg)
        card = item.get("card", "")
        img_bytes = None
        if card.startswith("http"):
            try:
                img_bytes = load_image(card)  # pre-stamped, no re-badge
            except Exception as e:
                print(f"queue card load fail ({e}), using fallback")
        if img_bytes is None:
            # no real image: build the branded headline card (never a stock photo)
            img_bytes = fallback_card(title, normalize_category(item) or "")
            print(f"queue: headline card for {aid}")
        if dry:
            print(f"--- DRY RUN (queue): {aid}\nIMAGE: {'queue card' if card.startswith('http') else 'headline card'} ({len(img_bytes)//1024}KB)\n{msg}\n")
            n += 1
            continue
        try:
            if last_ts:
                last_dt = datetime.fromisoformat(last_ts)
                _delta = (now - last_dt).total_seconds() / 60
                if _delta < spacing:
                    now = last_dt + timedelta(minutes=spacing)
            if card.startswith("http") and url:
                try:
                    pid = post_link(msg, url, img_bytes=img_bytes)
                    print(f"link post (clickable card) for {aid}")
                except Exception as e:
                    print(f"link post failed ({e}), falling back to photo post")
                    pid = post_photo(msg, img_bytes, url=url)
            else:
                pid = post_photo(msg, img_bytes, url=url)
            state["posted"][aid] = [now.isoformat()]
            state["days"][today] = posted_today + n + 1
            state["last_ts"] = now.isoformat()
            seen.add(nt)
            print(f"POSTED (queue) {aid} -> {pid}")
            n += 1
            save_state(state)
            remaining = int(item.get("repost") or 0)
            if remaining > 0:
                # surgical update: re-read the queue, drop only this id, then
                # append the repeat copy (never overwrite concurrent additions)
                queue_remove(aid)
                cur = fetch_queue()
                nxt = dict(item); nxt["repost"] = remaining - 1
                cur.append(nxt)
                save_queue(cur)
                print(f"requeued for repost: {aid} -> x{remaining - 1}")
            else:
                queue_remove(aid)
            left, _ = quota_left()
            if left > 0:
                print(f"pacing: sleeping {spacing} min before next post in this run")
                time.sleep(spacing * 60)
        except Exception as e:
            print(f"FAILED (queue) {aid}: {e}")

    # ---------- 2. auto-fetched articles ----------
    # Scholarship opportunities first, then other opportunity stories (visa
    # openings, work permits), then everything else; newest-first order is
    # preserved within each group.
    arts = prioritize_opportunities(fetch_articles())
    schol_count = sum(1 for a in arts if is_scholarship_opportunity(a))
    opp_count = sum(1 for a in arts if is_opportunity(a))
    print(f"auto candidates: {len(arts)} ({schol_count} scholarship + "
          f"{opp_count - schol_count} other opportunity stories prioritised)")
    for a in arts:
        left, quota = quota_left()
        if left <= 0 or quota <= 0:
            break
        aid = a.get("id") or a.get("slug")
        if not aid or aid in state["posted"]:
            continue
        # skip articles flagged manual (they go through the curated queue)
        if a.get("manual"):
            continue
        # freshness: skip articles older than MAX_AGE_H hours
        try:
            adate = datetime.fromisoformat(a.get("date", "").replace("Z", "+00:00"))
            age_h = (now - adate).total_seconds() / 3600
            if age_h > MAX_AGE_H:
                print(f"skip (too old, {age_h:.0f}h): {aid}")
                continue
        except Exception:
            pass
        title = a.get("title", "")
        if normalize(title)[:60] and any(m.startswith(normalize(title)[:60]) for m in seen):
            state["posted"][aid] = [now.isoformat()]
            print(f"skip (already on page): {aid}")
            continue
        msg = build_message(a)
        # ALWAYS point at our own article page - never the source / Google News URL
        slug = a.get("slug") or aid
        url = (f"https://mindnewsng.com/articles/{slug}.html" if slug
               else a.get("url", ""))
        # image: real story photo first (article image, repo raster, or the
        # source page's og:image); branded headline card only as last resort
        img_bytes = None
        img_kind = "headline card"
        src = a.get("image") or ""
        if src.startswith("http") and is_usable_image_url(src):
            for attempt in range(2):
                try:
                    raw = load_image(src)
                    if recent_image_seen(state, raw):
                        print(f"image repeats a recent photo -> headline card: {aid}")
                        break
                    img_bytes = stamp_badge(raw)
                    img_kind = "real+badge"
                    break
                except Exception as e:
                    print(f"image load fail ({e}), retrying...")
                    time.sleep(3)
        if img_bytes is None:
            raw = load_local_image(src)
            if raw is not None:
                try:
                    if not recent_image_seen(state, raw):
                        img_bytes = stamp_badge(raw)
                        img_kind = "local real+badge"
                        print(f"image: local story photo for {aid}")
                except Exception as e:
                    print(f"local image fail ({e}): {aid}")
        if img_bytes is None:
            og = fetch_page_og_image(a.get("url") or "")
            if og:
                try:
                    raw = load_image(og)
                    if recent_image_seen(state, raw):
                        print(f"og image repeats a recent photo -> headline card: {aid}")
                    else:
                        img_bytes = stamp_badge(raw)
                        img_kind = "og real+badge"
                        print(f"image: real og photo for {aid}")
                except Exception as e:
                    print(f"og image load fail ({e}): {aid}")
        if img_bytes is None:
            img_bytes = fallback_card(title, normalize_category(a) or "")
            print(f"image: headline card for {aid}")
        if dry:
            print(f"--- DRY RUN: {aid}\nIMAGE: {img_kind} ({len(img_bytes)//1024}KB)\n{msg}\n\n\U0001F449 Full story here: {url}\n")
            n += 1
            continue
        try:
            if last_ts:
                last_dt = datetime.fromisoformat(last_ts)
                _delta = (now - last_dt).total_seconds() / 60
                if _delta < spacing:
                    now = last_dt + timedelta(minutes=spacing)
            try:
                post_id = post_link(msg, url, img_bytes=img_bytes)
                print(f"link card post {aid}")
            except Exception as e:
                print(f"link card failed for {aid} ({e}), falling back to photo post")
                post_id = post_photo(msg, img_bytes, url=url)
            state["posted"][aid] = [now.isoformat()]
            state["days"][today] = posted_today + n + 1
            state["last_ts"] = now.isoformat()
            print(f"POSTED {aid} -> {post_id}")
            n += 1
            save_state(state)
            left, _ = quota_left()
            if left > 0:
                print(f"pacing: sleeping {spacing} min before next post in this run")
                time.sleep(spacing * 60)
        except Exception as e:
            print(f"FAILED {aid}: {e}")
    print(f"done: {n} post(s)")
    maybe_dispatch(state, today, dry, n)


if __name__ == "__main__":
    main()
