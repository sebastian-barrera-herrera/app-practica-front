"""Comprueba los límites de caracteres de la ficha de Google Play (store/listing.*.md).

    python3 scripts/check_store_listing.py

Lee el primer bloque ``` que sigue a cada encabezado «Nombre», «Descripción breve», «Descripción completa»
y «Novedades» (o sus equivalentes en inglés) y los compara con el máximo que indica el propio encabezado.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HEAD = re.compile(r"^##\s+(?P<title>.+?)\s*\(m[aá]x(?:\.)?\s*(?P<max>\d+)\)\s*$", re.M | re.I)


def main() -> int:
    bad = 0
    for md in sorted((ROOT / "store").glob("listing.*.md")):
        text = md.read_text(encoding="utf-8")
        heads = list(HEAD.finditer(text))
        if not heads:
            print(f"{md.name}: no se encontraron encabezados con límite")
            bad += 1
        for i, h in enumerate(heads):
            end = heads[i + 1].start() if i + 1 < len(heads) else len(text)
            block = re.search(r"```\n(.*?)\n```", text[h.end():end], re.S)
            if not block:
                continue
            n, limit = len(block.group(1)), int(h.group("max"))
            ok = n <= limit
            bad += not ok
            print(f"{'OK ' if ok else 'MAL'} {md.name:16} {h.group('title'):28} {n:5}/{limit}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
