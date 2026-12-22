#!/usr/bin/env python3
"""Correct the link inside already-published Facebook posts.

Finds recent page posts whose message matches a known story title, and
replaces the external source URL in the caption with the matching
mindnewsng.com URL. Nothing else in the post is changed.
"""
import json
import os
import re
import sys
import urllib.parse
import urllib.request
import urllib.error

PAGE_ID = os.environ.get("FB_PAGE_ID", "")
TOKEN = os.environ.get("FB_PAGE_TOKEN", "")
API = "https://graph.facebook.com/v23.0"
DRY = "--dry-run" in sys.argv

# title fragment -> replacement URL
FIXES = {
    "FG announces how Nigerians can apply for 100,000 fully funded Google scholarships":
        "https://mindnewsng.com/articles/fg-google-announce-100-000-ai-tech-scholarships-under-3mtt-from-january-2027.html",
    "US resumes immigrant visa issuance for 75 countries":
        "https://mindnewsng.com/World-Immigration-News.html",
    "While many Africans struggle to secure Schengen visas":
        "https://mindnewsng.com/articles/only-2-african-countries-can-travel-to-europe-without-schengen-visa-full-list.html",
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
    data = dict(data or {})
    data["access_token"] = TOKEN
    return http_json(f"{API}/{path}", data=data, method=method)


def inspect(value):
    """Read-only: print one post's caption for a URL or id."""
    m = re.search(r"(\d{6,})/(?:posts|videos)/(\d+)", value) or re.search(r"story_fbid=(\d+)", value)
    if m and m.lastindex == 2:
        pid = f"{m.group(1)}_{m.group(2)}"
    elif m:
        pid = f"{PAGE_ID}_{m.group(1)}"
    else:
        pid = value.strip()
    d = graph(pid, data={"fields": "id,message,created_time,permalink_url"})
    print(json.dumps(d, indent=1, ensure_ascii=False))
    try:
        c = graph(f"{pid}/comments", data={"fields": "message,created_time", "limit": 20})
        for item in c.get("data", []):
            print("COMMENT:", item.get("message"))
    except Exception as e:
        print("comments failed:", e)


def recent_posts(limit=300):
    posts, url = [], f"{API}/{PAGE_ID}/posts?fields=id,message,created_time,permalink_url&limit=100&access_token={TOKEN}"
    while url and len(posts) < limit:
        d = http_json(url)
        posts.extend(d.get("data", []))
        url = (d.get("paging") or {}).get("next")
    return posts


def main():
    if not PAGE_ID or not TOKEN:
        print("FB_PAGE_ID / FB_PAGE_TOKEN missing")
        sys.exit(1)
    if "--inspect" in sys.argv:
        inspect(sys.argv[sys.argv.index("--inspect") + 1])
        return
    if "--grep" in sys.argv:
        needle = sys.argv[sys.argv.index("--grep") + 1].lower()
        for p in recent_posts(2000):
            msg = p.get("message") or ""
            if needle in msg.lower():
                print(f"ID {p['id']} {p.get('created_time')}")
                print(msg)
                print("---")
        return
    posts, url = [], f"{API}/{PAGE_ID}/posts?fields=id,message,created_time,permalink_url&limit=100&access_token={TOKEN}"
    while url and len(posts) < 300:
        d = http_json(url)
        posts.extend(d.get("data", []))
        url = (d.get("paging") or {}).get("next")
    print(f"recent posts: {len(posts)}")
    fixed = 0
    for p in posts:
        msg = p.get("message") or ""
        for frag, newurl in FIXES.items():
            if frag.lower() in msg.lower():
                urls = re.findall(r"https?://[^\s]+", msg)
                if newurl in msg:
                    print(f"skip {p['id']}: already links {newurl}")
                    break
                old = next((u for u in urls if "mindnewsng.com" not in u), "")
                if old:
                    newmsg = msg.replace(old, newurl)
                elif not urls:
                    # caption has no link at all - append one, keep the text as is
                    newmsg = msg.rstrip() + f"\n\n\U0001F449 Full story here: {newurl}"
                else:
                    print(f"skip {p['id']}: caption already has a mindnewsng link only")
                    break
                print(f"--- {p['id']} {p.get('created_time')}")
                print(f"    old: {old}")
                print(f"    new: {newurl}")
                if DRY:
                    break
                try:
                    graph(p["id"], data={"message": newmsg}, method="POST")
                    print("    UPDATED")
                    fixed += 1
                except urllib.error.HTTPError as e:
                    print(f"    FAILED HTTP {e.code}: {e.read().decode('utf-8', 'ignore')[:200]}")
                except Exception as e:
                    print(f"    FAILED: {e}")
                break
    print(f"done: {fixed} post(s) updated")


if __name__ == "__main__":
    main()
