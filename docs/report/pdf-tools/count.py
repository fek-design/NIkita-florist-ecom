"""Count the report's counted text (anslag), as the project-report spec defines it.

    python3 docs/report/pdf-tools/count.py docs/report/2026-12-17-draft-v7.md

Counted: characters including spaces, from "## 1." up to "## Kilder".
Not counted: markdown syntax (heading, bold, italic and bullet marks, rules,
link targets), line breaks, quote lines (notes and decision cards), "▸" lines
(figure and table captions, generated blocks) and table rows. Prints the
count per chapter, the total and the margin to the limit.
"""

import re
import sys
from pathlib import Path

LIMIT = 24_000


def counted_text(markdown: str) -> str:
    """The body from chapter 1 to the sources, with everything that does not count removed."""
    start = markdown.index("\n## 1.")
    end = markdown.find("\n## Kilder")
    body = markdown[start : end if end != -1 else None]
    lines = []
    for line in body.splitlines():
        line = line.strip()
        if not line or line == "---" or line[0] in ">▸|":
            continue
        line = re.sub(r"^#+\s*", "", line)  # heading marks
        line = re.sub(r"^[-*]\s+", "", line)  # bullet marks
        line = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", line)  # links: text only
        line = line.replace("**", "").replace("*", "")  # bold and italic marks
        lines.append(line)
    return "\n".join(lines)


def chapters(text: str):
    """(heading, characters) per level-2 chapter; line breaks are not counted."""
    parts = re.split(r"\n(?=\d+\. )", "\n" + text)
    for part in filter(None, (p.strip("\n") for p in parts)):
        yield part.split("\n", 1)[0], len(part.replace("\n", ""))


def dk(n: int) -> str:
    """A number with Danish thousands dots: 23.385."""
    return f"{n:,}".replace(",", ".")


def main():
    src = Path(sys.argv[1])
    text = counted_text(src.read_text())
    for heading, n in chapters(text):
        print(f"{dk(n):>7}  {heading[:60]}")
    total = len(text.replace("\n", ""))
    margin = LIMIT - total
    state = "under" if margin >= 0 else "OVER"
    print(f"{dk(total):>7}  i alt, {dk(abs(margin))} {state} {dk(LIMIT)}  ({src.name})")
    return total


if __name__ == "__main__":
    sys.exit(0 if main() <= LIMIT else 1)
