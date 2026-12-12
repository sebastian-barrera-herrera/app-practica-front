"""Genera los gráficos de la ficha de Google Play a partir del icono de la app.

    python3 scripts/gen_store_graphics.py

Salida en store/graphics/:
  icon-512.png          icono de la ficha (512×512, PNG de 32 bits)
  feature-1024x500.png  gráfico de funciones (1024×500)
Las capturas de pantalla no se generan: hay que hacerlas en un móvil real (ver store/CHECKLIST.md).
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "store" / "graphics"
FONT_BOLD = ROOT / "node_modules/@expo-google-fonts/nunito/800ExtraBold/Nunito_800ExtraBold.ttf"
FONT_MED = ROOT / "node_modules/@expo-google-fonts/nunito/700Bold/Nunito_700Bold.ttf"

BG_TOP = (11, 16, 32)      # #0B1020
BG_BOTTOM = (22, 31, 62)
MINT = (34, 211, 166)      # #22D3A6
TEXT = (232, 236, 248)
DIM = (170, 179, 207)


def font(path: Path, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(path), size)


def rounded(im: Image.Image, radius: int) -> Image.Image:
    im = im.convert("RGBA")
    mask = Image.new("L", im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, im.size[0] - 1, im.size[1] - 1), radius, fill=255)
    im.putalpha(mask)
    return im


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    icon = Image.open(ROOT / "assets" / "icon.png").convert("RGBA")

    # 1) Icono de la ficha: 512×512 a pantalla completa (Google le aplica su propia máscara de esquinas)
    icon.resize((512, 512), Image.LANCZOS).save(OUT / "icon-512.png", optimize=True)

    # 2) Gráfico de funciones 1024×500
    w, h = 1024, 500
    bg = Image.new("RGB", (w, h))
    px = bg.load()
    for y in range(h):
        t = y / (h - 1)
        row = tuple(int(BG_TOP[i] + (BG_BOTTOM[i] - BG_TOP[i]) * t) for i in range(3))
        for x in range(w):
            px[x, y] = row
    canvas = bg.convert("RGBA")

    # halo suave detrás del icono
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((10, 60, 430, 480), fill=MINT + (46,))
    canvas = Image.alpha_composite(canvas, glow)

    badge = rounded(icon.resize((300, 300), Image.LANCZOS), 66)
    canvas.alpha_composite(badge, (84, 100))

    d = ImageDraw.Draw(canvas)
    d.text((440, 118), "Dev Dojo", font=font(FONT_BOLD, 104), fill=TEXT)
    d.text((444, 244), "Aprende practicando", font=font(FONT_MED, 42), fill=MINT)
    d.text((444, 300), "Linux · Python · SQL · AWS · IA", font=font(FONT_MED, 34), fill=DIM)
    d.text((444, 352), "Lecciones, retos y laboratorios en tu móvil", font=font(FONT_MED, 28), fill=DIM)

    canvas.convert("RGB").save(OUT / "feature-1024x500.png", optimize=True)
    for f in sorted(OUT.glob("*.png")):
        im = Image.open(f)
        print(f"{f.relative_to(ROOT)}  {im.size[0]}x{im.size[1]}  {f.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
