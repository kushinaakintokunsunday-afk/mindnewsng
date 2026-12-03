import json, sys, os
from pathlib import Path

DATA = Path('data/articles.json')
ART = Path('public/articles')
OUT = Path('public')
SVG_DIR = Path('images')

# load articles
with open(DATA, 'r', encoding='utf-8') as f:
    d = json.load(f)

total = len(d)
print('Total articles:', total)

# collect indices without image
missing = [i for i, a in enumerate(d) if not a.get('image')]
print('Articles missing image:', len(missing))

# ensure images directory exists
SVG_DIR.mkdir(parents=True, exist_ok=True)

def make_svg(headline, svg_path):
    # trim headline to ~40 chars
    txt = (headline or 'Mindnewsng')[:40]
    # build simple SVG
    svg_lines = [
        '<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">',
        '<rect width="1200" height="630" fill="#003366"/>',
        f'<text x="600" y="120" font-family="Arial, sans-serif" font-size="42" fill="#ffffff" text-anchor="middle">{txt}</text>',
        '<text x="600" y="180" font-family="Arial, sans-serif" font-size="36" fill="#ffffff" text-anchor="middle">Mindnewsng</text>',
        '<text x="600" y="580" font-family="Arial, sans-serif" font-size="20" fill="#ffffff" text-anchor="middle">MINDNEWSNG.COM</text>',
        '</svg>',
    ]
    svg = '\n'.join(svg_lines)
    with open(svg_path, 'w', encoding='utf-8') as f:
        f.write(svg)

# process missing in batches of 100
batch_size = 100
for start in range(0, len(missing), batch_size):
    end = min(start + batch_size, len(missing))
    batch_idx = missing[start:end]
    for idx in batch_idx:
        a = d[idx]
        slug = a.get('slug') or str(a['id'])
        img_name = f'article-{slug}-card.svg'
        img_path = SVG_DIR / img_name
        headline = a.get('title') or ''
        make_svg(headline, str(img_path))
        a['image'] = f'/images/{img_name}'
    # save json after each batch
    with open(DATA, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=2)
    print(f'Processed {end}/{len(missing)} …')

# final save
with open(DATA, 'w', encoding='utf-8') as f:
    json.dump(d, f, ensure_ascii=False, indent=2)

print('Done updating JSON.')
