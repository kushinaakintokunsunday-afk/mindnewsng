#!/usr/bin/env python3
"""Queue the daily 'Rooted & Praying' Facebook advert.

Run by .github/workflows/rooted-ad.yml every day. Appends one priority item
to data/fb_queue.json (via the GitHub API) unless it is already queued, so
the FB poster puts it out on its next slot. The poster's headline-dedupe
(last 100 page posts) naturally spaces repeats to roughly once a day.

Env: GH_TOKEN (github.token with contents:write)
"""
import base64
import json
import os
import sys
import urllib.request

REPO = "kushinaakintokunsunday-afk/mindnewsng"
PATH = "data/fb_queue.json"
TITLE = "Rooted & Praying \u2014 The Christian Parenting Guide for the Digital Age"
MESSAGE = (
    "\U0001f64f Rooted & Praying \u2014 The Christian Parenting Guide for the Digital Age\n\n"
    "Raise children who are rooted in Christ and safe in a digital world \u2014 phones, DMs "
    "and strangers online, handled.\n\n"
    "\U0001f4d6 18 digital-age situations, answered\n"
    "\U0001f64f 52 Scripture-rooted prayers\n"
    "\U0001f4ac Ready-to-use conversation scripts\n"
    "\U0001f4e5 Instant PDF download \u00b7 lifetime access\n\n"
    "\U0001f4b5 Only \u20a65,000 (was \u20a615,000) \u00b7 practical for ages 4\u201314\n\n"
    "\u2764\ufe0f LIKE | \U0001f4ac COMMENT | \U0001f501 SHARE\n"
    "\u2795 FOLLOW for daily updates\n"
    "#Parenting #Faith #ChristianParenting #Mindnewsng"
)
ITEM = {
    "id": "rooted-praying-ad",
    "title": TITLE,
    "message": MESSAGE,
    "url": "https://mindnewsng.com/rooted-praying.html",
    "card": "https://raw.githubusercontent.com/kushinaakintokunsunday-afk/mindnewsng/main/images/rooted-praying-ad.jpg",
    "force": True,
}


def gh(method, path, payload=None):
    url = f"https://api.github.com/repos/{REPO}/contents/{path}"
    data = json.dumps(payload).encode() if payload else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Authorization", f"Bearer {os.environ['GH_TOKEN']}")
    req.add_header("Accept", "application/vnd.github+json")
    if data:
        req.add_header("Content-Type", "application/json")
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode("utf-8"))


def main():
    meta = gh("GET", PATH + "?ref=main")
    queue = json.loads(base64.b64decode(meta["content"]).decode("utf-8"))
    if any(i.get("id") == ITEM["id"] for i in queue):
        print("rooted-praying-ad already queued - nothing to do")
        return
    queue.append(ITEM)
    gh("PUT", PATH, {
        "message": "queue Rooted & Praying ad",
        "content": base64.b64encode(
            json.dumps(queue, indent=1, ensure_ascii=False).encode()).decode(),
        "branch": "main",
        "sha": meta["sha"],
    })
    print("queued rooted-praying-ad")


if __name__ == "__main__":
    main()
