"""Rellena tu nombre y tu correo de contacto en los documentos legales y de la ficha.

    python3 scripts/set_store_contact.py "Tu Nombre o Razón Social" "tu@correo.com"

Sustituye los marcadores [TU NOMBRE O RAZÓN SOCIAL] y [TU CORREO DE CONTACTO] en docs/ y store/.
Es seguro ejecutarlo más de una vez. Para ver qué falta por rellenar: python3 scripts/set_store_contact.py --check
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NAME_PH = "[TU NOMBRE O RAZÓN SOCIAL]"
MAIL_PH = "[TU CORREO DE CONTACTO]"
FOLDERS = ("docs", "store")
SUFFIXES = {".html", ".md", ".txt", ".json"}


def files():
    for folder in FOLDERS:
        for p in sorted((ROOT / folder).rglob("*")):
            if p.is_file() and p.suffix in SUFFIXES:
                yield p


def check() -> int:
    pending = 0
    for p in files():
        text = p.read_text(encoding="utf-8")
        n = text.count(NAME_PH) + text.count(MAIL_PH)
        if n:
            pending += n
            print(f"  {p.relative_to(ROOT)}: {n} marcador(es)")
    print("Marcadores pendientes:", pending)
    return 1 if pending else 0


def main(argv: list[str]) -> int:
    if argv == ["--check"]:
        return check()
    if len(argv) != 2:
        print(__doc__)
        return 2
    name, mail = argv[0].strip(), argv[1].strip()
    if not name or not re.fullmatch(r"[^@\s<>\"']+@[^@\s<>\"']+\.[^@\s<>\"']+", mail):
        print("Revisa los datos: el nombre no puede estar vacío y el correo debe tener un formato válido.")
        return 2
    esc = lambda s: s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")  # noqa: E731
    changed = 0
    for p in files():
        text = p.read_text(encoding="utf-8")
        new = text
        # en HTML se quita también el resaltado amarillo del marcador
        new = re.sub(r'<span class="ph">' + re.escape(NAME_PH) + "</span>", esc(name), new)
        new = re.sub(r'<span class="ph">' + re.escape(MAIL_PH) + "</span>", mail, new)
        if p.suffix == ".html":
            new = new.replace(NAME_PH, esc(name)).replace(MAIL_PH, mail)
        else:
            new = new.replace(NAME_PH, name).replace(MAIL_PH, mail)
        if new != text:
            p.write_text(new, encoding="utf-8")
            changed += 1
            print("  actualizado", p.relative_to(ROOT))
    print(f"Listo: {changed} archivo(s) actualizados.")
    return check()


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
