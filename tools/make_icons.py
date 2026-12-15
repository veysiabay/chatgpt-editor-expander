"""Generates extension icons and the store promo tile. Run: python tools/make_icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
GREEN, DARK, WHITE = (16, 163, 127), (11, 94, 76), (255, 255, 255)


class IconPainter:
    SIZE = 1024  # draw large, downsample for crisp edges

    def gradient(self, w, h):
        img = Image.new("RGB", (w, h))
        px = img.load()
        for y in range(h):
            for x in range(w):
                t = (x + y) / (w + h)
                px[x, y] = tuple(int(GREEN[i] * (1 - t) + DARK[i] * t) for i in range(3))
        return img

    def glyph(self, d, cx, cy, s):
        """Text lines with a double arrow underneath: 'wider editor'."""
        lw = int(s * 0.075)
        for i, frac in enumerate((0.62, 0.62, 0.42)):
            y = cy - s * 0.30 + i * s * 0.17
            d.rounded_rectangle([cx - s * frac / 2 * 1.4, y, cx - s * frac / 2 * 1.4 + s * frac * 1.4, y + lw], lw // 2, fill=WHITE)
        y = cy + s * 0.30
        x0, x1, head = cx - s * 0.52, cx + s * 0.52, s * 0.17
        d.rounded_rectangle([x0 + head * 0.5, y - lw / 2, x1 - head * 0.5, y + lw / 2], lw // 2, fill=WHITE)
        d.polygon([(x0, y), (x0 + head, y - head * 0.8), (x0 + head, y + head * 0.8)], fill=WHITE)
        d.polygon([(x1, y), (x1 - head, y - head * 0.8), (x1 - head, y + head * 0.8)], fill=WHITE)

    def icon(self):
        s = self.SIZE
        img = self.gradient(s, s).convert("RGBA")
        mask = Image.new("L", (s, s), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, s - 1, s - 1], int(s * 0.22), fill=255)
        img.putalpha(mask)
        self.glyph(ImageDraw.Draw(img), s / 2, s / 2, s * 0.62)
        return img

    def promo(self, w=440, h=280, scale=3):
        W, H = w * scale, h * scale
        img = self.gradient(W, H)
        d = ImageDraw.Draw(img)
        self.glyph(d, W * 0.20, H * 0.5, H * 0.42)
        font = self.font(int(H * 0.115), bold=True)
        small = self.font(int(H * 0.068))
        d.text((W * 0.38, H * 0.30), "ChatGPT\nEditor Expander", font=font, fill=WHITE, spacing=int(H * 0.02))
        d.text((W * 0.38, H * 0.66), "Wider chat · Bigger editor", font=small, fill=(220, 245, 238))
        return img.resize((w, h), Image.LANCZOS)

    @staticmethod
    def font(size, bold=False):
        for name in (("segoeuib.ttf" if bold else "segoeui.ttf"), "arial.ttf", "DejaVuSans.ttf"):
            try:
                return ImageFont.truetype(name, size)
            except OSError:
                continue
        return ImageFont.load_default()

    def run(self):
        out = ROOT / "icons"
        out.mkdir(exist_ok=True)
        big = self.icon()
        for n in (16, 32, 48, 128):
            big.resize((n, n), Image.LANCZOS).save(out / f"icon{n}.png")
        store = ROOT / "store"
        store.mkdir(exist_ok=True)
        self.promo().save(store / "promo-small-440x280.png")
        self.promo(1400, 560, 1).save(store / "promo-marquee-1400x560.png")


if __name__ == "__main__":
    IconPainter().run()
