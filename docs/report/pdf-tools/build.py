"""Turns a report draft (Markdown) into a paged HTML file in template D.

Usage: python3 docs/report/pdf-tools/build.py docs/report/2026-12-16-draft-v3.md
Writes docs/report/pdf/<draft name>.html next to the fonts it needs; pdf.mjs
then prints it to PDF. Only the Markdown the drafts use is supported:
headings, paragraphs, lists, block quotes, bold, italic, links and the
report's own markers (a line starting with the figure mark is a figure,
a decision card or a chapter breaker).

Template D (Figma page 266:1777, Felix 14 Dec): A's presentation with B's
timeline, hairline rules instead of filled cards, first person.
"""

import html
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
FONTS = ROOT / "ref" / "brand" / "fonts"
OUT = ROOT / "docs" / "report" / "pdf"

# The phases and the weeks they cover, for the breakers' week strip.
PHASES = {"Discover": "Opdag", "Define": "Definér", "Develop": "Udvikl", "Deliver": "Lever"}


def inline(text: str) -> str:
    text = html.escape(text, quote=False)
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)  # links: text only in print
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", text)
    text = re.sub(r"`([^`]+)`", r"<code>\1</code>", text)
    text = re.sub(r"\[(TESTRESULTAT[^\]]*|STATUS[^\]]*|UDBYGGES[^\]]*)\]", r'<span class="todo">[\1]</span>', text)
    return text


def week_strip(first: int, last: int) -> str:
    cells = []
    for week in range(1, 7):
        on = " on" if first <= week <= last else ""
        cells.append(f'<span class="week{on}">Uge {week}</span>')
    return '<div class="weeks">' + "".join(cells) + "</div>"


def breaker(number: str, title: str) -> str:
    m = re.match(r"(\w+) \(uge (\d)(?:–(\d))?\): (.+)", title)
    if not m:
        return ""
    phase, first, last, rest = m.group(1), int(m.group(2)), int(m.group(3) or m.group(2)), m.group(4)
    return (
        '<section class="breaker">'
        f'<p class="phase">{number} · {phase}</p>'
        f'<h2>{inline(rest[0].upper() + rest[1:])}</h2>'
        f"{week_strip(first, last)}"
        "</section>"
    )


def marker(text: str) -> str:
    body = text.strip().strip("*").strip()
    if body.startswith("Kapitelskiller"):
        return ""  # the breaker page is made from the heading
    kind = "Beslutningskort" if body.startswith("Beslutningskort") else body.split(":")[0]
    detail = body.split(":", 1)[1].strip() if ":" in body else body
    if kind == "Beslutningskort":
        return f'<aside class="card"><p class="label">Beslutningskort</p><p>{inline(detail)}</p></aside>'
    return (
        f'<figure class="figure"><div class="slot">Billede mangler</div>'
        f"<figcaption><span class=\"label\">{inline(kind)}</span> {inline(detail)}</figcaption></figure>"
    )


def convert(md: str) -> tuple[str, str, list[str]]:
    lines = md.split("\n")
    # Drop the note to Felix at the top (a block quote before the title).
    while lines and (lines[0].startswith(">") or not lines[0].strip()):
        lines.pop(0)
    title = subtitle = byline = ""
    body: list[str] = []
    toc: list[str] = []
    para: list[str] = []
    in_list = False
    quote: list[str] = []
    stop = False

    def flush():
        nonlocal para, in_list, quote
        if para:
            body.append(f"<p>{inline(' '.join(para))}</p>")
            para = []
        if in_list:
            body.append("</ul>")
            in_list = False
        if quote:
            body.append(f'<blockquote class="card">{"".join(f"<p>{inline(q)}</p>" for q in quote if q)}</blockquote>')
            quote = []

    for line in lines:
        if stop:
            break
        s = line.rstrip()
        if s.startswith("# ") and not title:
            title = s[2:]
            continue
        if not title:
            continue
        if not subtitle and s.startswith("**") and s.endswith("**"):
            subtitle = s.strip("*")
            continue
        if not byline and subtitle and s and not s.startswith("---") and not s.startswith("#"):
            byline = s
            continue
        if s == "---":
            flush()
            continue
        if s.startswith("## "):
            flush()
            heading = s[3:]
            if heading.startswith("Kilder") or heading.startswith("Bilag"):
                stop = True  # sources and appendices are set apart below
                continue
            m = re.match(r"(\d+)\. (.+)", heading)
            number, name = (m.group(1), m.group(2)) if m else ("", heading)
            toc.append(f'<li><span class="n">{number}</span> {inline(name)}</li>')
            made = breaker(number, name) if "(uge" in name else ""
            if made:
                body.append(made)
            else:
                body.append(f'<h2 class="chapter"><span class="n">{number}</span> {inline(name)}</h2>')
            continue
        if s.startswith("### "):
            flush()
            body.append(f"<h3>{inline(s[4:])}</h3>")
            continue
        if s.startswith("▸"):
            flush()
            body.append(marker(s[1:]))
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
                body.append("<ul>")
                in_list = True
            body.append(f"<li>{inline(s[2:])}</li>")
            continue
        if not s:
            flush()
            continue
        para.append(s)
    flush()
    head = f'<h1>{inline(title)}</h1><p class="subtitle">{inline(subtitle)}</p><p class="byline">{inline(byline)}</p>'
    return head, "\n".join(body), toc


def page(head: str, body: str, toc: list[str]) -> str:
    css = (Path(__file__).parent / "report.css").read_text()
    return f"""<!doctype html>
<html lang="da"><head><meta charset="utf-8"><title>Rapport</title><style>{css}</style></head>
<body>
<section class="cover"><div class="cover-top">{head}</div><div class="cover-band"><p>Nikita Nielsen · Blomsterdekoratør · Tuse</p></div></section>
<section class="toc"><h2>Indhold</h2><ol>{"".join(toc)}</ol></section>
<main>{body}</main>
</body></html>"""


def main():
    src = Path(sys.argv[1])
    head, body, toc = convert(src.read_text())
    OUT.mkdir(parents=True, exist_ok=True)
    fonts = OUT / "fonts"
    fonts.mkdir(exist_ok=True)
    for name in ("ancizar-serif.woff2", "ancizar-serif-italic.woff2", "inter.woff2"):
        shutil.copy(FONTS / name, fonts / name)
    target = OUT / (src.stem + ".html")
    target.write_text(page(head, body, toc))
    print(target)


if __name__ == "__main__":
    main()
