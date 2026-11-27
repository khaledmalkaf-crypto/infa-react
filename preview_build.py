"""Render the INFA homepage Twig to a static preview page (just enough Twig for our templates).

Usage: python preview_build.py <theme_dir> <out_dir>
"""
import re
import shutil
import sys
from pathlib import Path


def render(src, views):
    src = re.sub(r"\{#.*?#\}", "", src, flags=re.S)

    def include(m):
        rel = m.group(1).replace(".", "/") + ".twig"
        return render((views / rel).read_text(encoding="utf-8"), views)

    src = re.sub(r"\{%\s*include\s+'([^']+)'\s*%\}", include, src)
    src = re.sub(r"\{\{\s*'images/infa/([^']+)'\s*\|\s*asset\s*\}\}", r"images/infa/\1", src)

    # {% set x = [..] %} + nested 'for round in 1..2' marquee loop
    sets = dict(re.findall(r"\{%\s*set\s+(\w+)\s*=\s*\[(.*?)\]\s*%\}", src, flags=re.S))
    src = re.sub(r"\{%\s*set\s+\w+\s*=\s*\[.*?\]\s*%\}", "", src, flags=re.S)

    def lst(body):
        return re.findall(r"'([^']*)'", body)

    def loop(m):
        var, coll, body = m.group(1), m.group(2), m.group(3)
        if re.fullmatch(r"(\d+)\.\.(\d+)", coll.strip()):
            a, b = map(int, coll.split(".."))
            return "".join(body for _ in range(a, b + 1))
        items = lst(coll) if coll.strip().startswith("[") else lst(sets[coll.strip()])
        return "".join(re.sub(r"\{\{\s*" + var + r"\s*\}\}", it, body) for it in items)

    prev = None
    while prev != src:
        prev = src
        src = re.sub(r"\{%\s*for\s+(\w+)\s+in\s+([^%]+?)\s*%\}((?:(?!\{%\s*for).)*?)\{%\s*endfor\s*%\}", loop, src, flags=re.S)
    return src


def main(theme, out):
    theme, out = Path(theme), Path(out)
    views = theme / "src/views"
    body = render((views / "components/infa/home.twig").read_text(encoding="utf-8"), views)
    out.mkdir(parents=True, exist_ok=True)
    shutil.copytree(theme / "public/images/infa", out / "images/infa", dirs_exist_ok=True)
    shutil.copy(theme / "public/app.css", out / "app.css")
    shutil.copy(theme / "public/app.js", out / "app.js") if False else None
    js = (theme / "src/assets/js/infa.js").read_text(encoding="utf-8")
    html = f"""<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>INFA preview</title>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="app.css"><style>:root{{--font-main:'IBM Plex Sans Arabic'}} body{{margin:0}}
.fake-header{{position:sticky;top:0;z-index:50;background:rgba(255,255,255,.9);backdrop-filter:blur(10px);border-bottom:1px solid #eee;padding:14px 24px;font:700 15px 'IBM Plex Sans Arabic';display:flex;justify-content:space-between}}</style>
</head><body><div class="fake-header"><span>INNOVATION FACTORY</span><span>القائمة · السلة</span></div>{body}
<script>{js}</script></body></html>"""
    (out / "index.html").write_text(html, encoding="utf-8")
    left = re.findall(r"\{[{%].*?[}%]\}", body)
    print("unrendered twig:", left[:5])


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
