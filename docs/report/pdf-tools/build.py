"""Inserts a report draft (Markdown) into template D and writes paged HTML.

Usage: python3 docs/report/pdf-tools/build.py docs/report/2026-12-16-draft-v5.md
Writes docs/report/pdf/<draft name>.html next to the fonts it needs; pdf.mjs
then prints it to an A4 PDF.

The look is Felix's template D in Figma (page 266:1777): D1 cover, D2 chapter
breaker with timeline, D3 decision page (page heading, body, pull quote,
decision card, figure), D4 data page. report.css holds D's values. This
script only decides which pattern each part of the draft goes into:

  # title, **subtitle**, byline     -> D1 cover
  ## N. Phase (uge X-Y): title       -> D2 breaker, then the chapter's pages
  ## N. Title                        -> a new page with D3's page heading
  ### N.N Title                      -> section heading (PROPOSAL, not in D)
  > **Source:** text                 -> D3 pull quote
  marker "Beslutningskort ..."       -> D3 decision card, fields to fill in
  marker "Figur N: ..." / "Tabel N:" -> D3 figure with caption

Photos come from docs/report/assets: cover.jpg, breaker-<chapter>.jpg and
figur-<n>.jpg or tabel-<n>.png. A missing one prints as a marked gap.
"""

import html
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
FONTS = ROOT / "ref" / "brand" / "fonts"
ASSETS = ROOT / "docs" / "report" / "assets"
OUT = ROOT / "docs" / "report" / "pdf"

# The six weeks as D2's timeline names them.
WEEKS = ["Research og design", "Katalog og shop", "Kurv og betaling", "Back office", "Hærdning", "Overdragelse"]
SHOP = "Nikita Nielsen · Blomsterdekoratør"
PERIOD = "10. nov. til 20. dec. 2026"


def inline(text: str) -> str:
    text = html.escape(text, quote=False)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)  # links: text only in print
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", text)
    text = re.sub(r"`([^`]+)`", r"<code>\1</code>", text)
    text = re.sub(r"\[(TESTRESULTAT[^\]]*|STATUS[^\]]*|UDBYGGES[^\]]*)\]", r'<span class="todo">[\1]</span>', text)
    return text


def asset(stem: str):
    for ext in (".jpg", ".jpeg", ".png", ".webp"):
        if (ASSETS / (stem + ext)).exists():
            return f"../assets/{stem}{ext}"
    return None


def photo(stem: str, what: str) -> str:
    src = asset(stem)
    if src:
        return f'<img class="photo" src="{src}" alt="">'
    return f'<div class="missing">{what} mangler ({stem})</div>'


def css_string(text: str) -> str:
    return '"' + text.replace("\\", "\\\\").replace('"', '\\"') + '"'


def marker(text: str) -> str:
    body = text.strip().strip("*").strip()
    if body.startswith("Kapitelskiller"):
        return ""  # the breaker is made from the chapter heading
    if body.startswith("Beslutningskort"):
        source = body.split(":")[0].replace("Beslutningskort", "").strip()
        todo = f'<span class="todo">[udfyldes fra {html.escape(source)}]</span>'
        fields = "".join(f'<p class="label">{name}</p><p>{todo}</p>' for name in ("Problem", "Muligheder", "Succes", "Valg"))
        return f'<aside class="decision">{fields}</aside>'
    kind, _, caption = body.partition(":")
    m = re.match(r"(Figur|Tabel) (\d+)", kind)
    stem = f"{m.group(1).lower()}-{m.group(2)}" if m else "figur"
    return (
        f'<figure class="figure">{photo(stem, "Billede")}'
        f"<figcaption>{inline(kind)}&nbsp;&nbsp;{inline(caption.strip())}</figcaption></figure>"
    )


def pull_quote(lines: list[str]) -> str:
    text = " ".join(line for line in lines if line)
    m = re.match(r"\*\*(.+?):?\*\*:?\s*(.+)", text)
    source, quote = (m.group(1).rstrip(":"), m.group(2)) if m else ("", text)
    out = f'<div class="pull"><p class="quote">{inline(quote)}</p>'
    if source:
        out += f'<p class="source">{inline(source)}</p>'
    return out + "</div>"


def convert(md: str):
    lines = md.split("\n")
    # Drop the note to Felix at the top (a block quote before the title).
    while lines and (lines[0].startswith(">") or not lines[0].strip()):
        lines.pop(0)
    meta = {"title": "", "subtitle": "", "byline": ""}
    chapters: list[dict] = []
    para: list[str] = []
    quote: list[str] = []
    in_list = False

    def out(block: str):
        chapters[-1]["blocks"].append(block)

    def flush():
        nonlocal para, quote, in_list
        if para:
            out(f"<p>{inline(' '.join(para))}</p>")
            para = []
        if in_list:
            out("</ul>")
            in_list = False
        if quote:
            out(pull_quote(quote))
            quote = []

    for line in lines:
        s = line.rstrip()
        if s.startswith("# ") and not meta["title"]:
            meta["title"] = s[2:]
            continue
        if not chapters:
            if s.startswith("**") and s.endswith("**") and not meta["subtitle"]:
                meta["subtitle"] = s.strip("*")
            elif s and not s.startswith("---") and not s.startswith("## ") and meta["subtitle"] and not meta["byline"]:
                meta["byline"] = s
            if not s.startswith("## "):
                continue
        if s == "---":
            flush()
            continue
        if s.startswith("## "):
            if chapters:
                flush()
            heading = s[3:]
            if heading.startswith("Bilag"):
                break  # the appendices are handed in apart, not printed here
            if heading.startswith("Kilder"):
                # Back matter: no number, no breaker, set with the body styles.
                chapters.append({"number": None, "name": heading, "phase": None, "weeks": None, "blocks": []})
                continue
            m = re.match(r"(\d+)\. (.+)", heading)
            number, name = (int(m.group(1)), m.group(2)) if m else (len(chapters) + 1, heading)
            chapter = {"number": number, "name": name, "phase": None, "weeks": None, "blocks": []}
            p = re.match(r"(\w+) \(uge (\d)(?:–(\d))?\): (.+)", name)
            if p:
                chapter["phase"] = p.group(1)
                chapter["weeks"] = (int(p.group(2)), int(p.group(3) or p.group(2)))
                rest = p.group(4)
                chapter["name"] = rest[0].upper() + rest[1:]
            chapters.append(chapter)
            continue
        if s.startswith("### "):
            flush()
            out(f"<h3>{inline(s[4:])}</h3>")
            continue
        if s.startswith("▸"):
            flush()
            out(marker(s[1:]))
            continue
        if s.startswith(">"):
            if para or in_list:
                flush()
            quote.append(s[1:].strip())
            continue
        if s.startswith("- "):
            if para or quote:
                flush()
            if not in_list:
                out("<ul>")
                in_list = True
            out(f"<li>{inline(s[2:])}</li>")
            continue
        if not s:
            flush()
            continue
        para.append(s)
    if chapters:
        flush()
    return meta, chapters


def cover(meta: dict) -> str:
    # The byline is "Name · Education · Month": the name goes to the foot, the rest to the kicker, as in D1.
    parts = [p.strip() for p in meta["byline"].split("·")]
    name, kicker = parts[0], " · ".join(parts[1:])
    return (
        '<section class="cover">'
        f'{photo("cover", "Forsidefoto")}'
        '<div class="text">'
        f'<p class="kicker">{inline(kicker)}</p>'
        f'<h1>{inline(meta["title"])}</h1>'
        f'<p class="lead">{inline(meta["subtitle"])}</p>'
        "</div>"
        '<div class="rule"></div>'
        f'<div class="foot"><span>{inline(name)} · {PERIOD}</span><span>{SHOP}</span></div>'
        "</section>"
    )


def breaker(ch: dict) -> str:
    first, last = ch["weeks"]
    weeks = "".join(
        f'<div class="week{" on" if first <= n <= last else ""}">Uge {n}<br>{topic}</div>'
        for n, topic in enumerate(WEEKS, start=1)
    )
    span = f"uge {first}" if first == last else f"uge {first}–{last}"
    stem = "breaker-%d" % ch["number"]
    return (
        '<section class="breaker">'
        f'{photo(stem, "Kapitelfoto")}'
        '<div class="shade"></div>'
        '<div class="text">'
        '<p class="kicker">Kapitel</p>'
        f'<p class="number">{ch["number"]:02d}</p>'
        f'<h2>{inline(ch["name"])}</h2>'
        f'<p class="lead">{ch["phase"]}, {span}</p>'
        "</div>"
        f'<div class="timeline">{weeks}</div>'
        "</section>"
    )


def page(meta: dict, chapters: list[dict]) -> str:
    css = (Path(__file__).parent / "report.css").read_text()
    # One named page per chapter, so D3's running head names the chapter on the
    # left and the Double Diamond phase on the right.
    pages = []
    def num(ch):
        return f'{ch["number"]:02d}' if ch["number"] else ""

    def name(ch):
        return f'ch{ch["number"]}' if ch["number"] else "back"

    for ch in chapters:
        left = css_string(" · ".join(x for x in (num(ch), ch["name"]) if x).upper())
        right = css_string(ch["phase"].upper()) if ch["phase"] else '""'
        pages.append(f'@page {name(ch)} {{ @top-left {{ content: {left}; }} @top-right {{ content: {right}; }} }}')
    toc = "".join(f'<li><span class="n">{num(ch)}</span>{inline(ch["name"])}</li>' for ch in chapters)
    body = [cover(meta), f'<section class="chapter toc"><h2 class="page-heading">Indhold</h2><ol>{toc}</ol></section>']
    for ch in chapters:
        if ch["phase"]:
            body.append(breaker(ch))
            head = ""
        else:
            head = f'<h2 class="page-heading">{inline(ch["name"])}</h2>'
        extra = "" if ch["number"] else " sources"
        body.append(f'<section class="chapter{extra}" style="page: {name(ch)}">{head}{"".join(ch["blocks"])}</section>')
    return f"""<!doctype html>
<html lang="da"><head><meta charset="utf-8"><title>{html.escape(meta["title"])}</title>
<style>{css}
{chr(10).join(pages)}</style></head>
<body>
{chr(10).join(body)}
</body></html>"""


def main():
    src = Path(sys.argv[1])
    meta, chapters = convert(src.read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    fonts = OUT / "fonts"
    fonts.mkdir(exist_ok=True)
    for name in ("ancizar-serif.woff2", "ancizar-serif-italic.woff2", "inter.woff2"):
        shutil.copy(FONTS / name, fonts / name)
    target = OUT / (src.stem + ".html")
    target.write_text(page(meta, chapters))
    print(target)


if __name__ == "__main__":
    main()
