"""
Builds the hero portrait from a photo:
  public/portrait.webp  half the face as the real photo, the other half as a
                        neural mesh of points of light, split down the face
  public/portrait.bin   a dot map of it, for the "assembling" animation

Usage (Python 3.10+):
  pip install rembg onnxruntime opencv-python pillow numpy scipy
  python scripts/portrait.py photo.jpg --box 840 960 1780 2000

--box is the head-and-shoulders crop in the photo's pixels (left top right
bottom). --face is where the face's centre lands in that crop, as fractions
of its width and height; the split runs down through it.
The first run downloads rembg's isnet-general-use model (~170 MB).
"""

import argparse
import struct
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps
from rembg import new_session, remove
from scipy.spatial import Delaunay

PUBLIC = Path(__file__).resolve().parent.parent / "public"
CYAN = np.array([70, 190, 255], np.float32)
ICE = np.array([210, 240, 255], np.float32)
DEEP = np.array([20, 90, 200], np.float32)


def cut_out(photo: Path, box: list[int]):
    im = ImageOps.exif_transpose(Image.open(photo)).convert("RGB").crop(tuple(box))
    mask = remove(im, session=new_session("isnet-general-use"), only_mask=True, post_process_mask=True)
    return np.array(im), np.array(mask).astype(np.float32) / 255


class Portrait:
    def __init__(self, crop: np.ndarray, mask: np.ndarray, face: tuple[float, float]):
        self.crop, self.mask = crop, mask
        self.H, self.W = mask.shape
        self.fx, self.fy = face
        self.rng = np.random.default_rng(11)
        H, W = self.H, self.W
        self.yy, self.xx = np.mgrid[0:H, 0:W].astype(np.float32)
        fx, fy = face
        self.face = self.gauss(fx, fy, 0.15, 0.19)
        self.head = np.clip(self.gauss(fx - 0.01, fy - 0.04, 0.24, 0.27) * 1.7, 0, 1)
        fade = np.clip((H * 0.84 - self.yy) / (H * 0.3), 0, 1)
        # the far shoulder fades too, so the bust doesn't crowd the headline
        fade *= np.clip((self.xx / W - 0.02) / 0.3, 0, 1)
        self.fade = fade * fade * (3 - 2 * fade)
        self.m = cv2.GaussianBlur(mask, (0, 0), 1.0)

        L = cv2.cvtColor(crop, cv2.COLOR_RGB2LAB)[:, :, 0]
        self.Lc = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(L).astype(np.float32) / 255
        # Busy clothing patterns are smoothed away; only the head keeps detail.
        soft = cv2.GaussianBlur(self.Lc, (0, 0), 7)
        self.detail = self.Lc * self.head + soft * (1 - self.head)
        g = cv2.GaussianBlur(self.detail, (0, 0), 1.3)
        e = np.hypot(cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1))
        self.edge = np.clip(e / np.percentile(e[mask > 0.5], 99), 0, 1)
        mb = cv2.GaussianBlur(mask, (0, 0), 2.0)
        o = np.hypot(cv2.Sobel(mb, cv2.CV_32F, 1, 0), cv2.Sobel(mb, cv2.CV_32F, 0, 1))
        self.outline = np.clip(o / np.percentile(o, 99.5), 0, 1)
        # The split: down through the face, leaning slightly with the head.
        self.seam = W * fx + (self.yy - H * fy) * 0.08

    def gauss(self, cx, cy, sx, sy):
        return np.exp(-(((self.xx / self.W - cx) / sx) ** 2 + ((self.yy / self.H - cy) / sy) ** 2))

    def at(self, img, pts):
        xi = np.clip(pts[:, 0].astype(int), 0, self.W - 1)
        yi = np.clip(pts[:, 1].astype(int), 0, self.H - 1)
        return img[yi, xi]

    def stipple(self, shape, n, cap):
        """Error-diffusion dithering of a density map: evenly spread points."""
        dens = np.minimum(shape * (n / shape.sum()), cap)
        d = cv2.resize(dens, (self.W // 2, self.H // 2), interpolation=cv2.INTER_AREA) * 4
        h, w = d.shape
        thr = 0.5 + (self.rng.random(d.shape) - 0.5) * 0.3
        out = []
        for y in range(h):
            row = d[y]
            nxt = d[y + 1] if y + 1 < h else None
            for x in range(w):
                v = row[x]
                if v <= 1e-6:
                    continue
                q = 1.0 if v >= thr[y, x] else 0.0
                if q:
                    out.append((x * 2 + self.rng.random() * 2, y * 2 + self.rng.random() * 2))
                err = v - q
                if x + 1 < w:
                    row[x + 1] += err * 7 / 16
                if nxt is not None:
                    if x > 0:
                        nxt[x - 1] += err * 3 / 16
                    nxt[x] += err * 5 / 16
                    if x + 1 < w:
                        nxt[x + 1] += err / 16
        return np.array(out, np.float32), dens

    def neural(self, n=5200):
        """The face as a mesh of glowing nodes on its features, linked up."""
        shape = self.m * self.fade * (
            0.05 + self.edge**0.8 * (0.25 + 1.9 * self.head) + 0.7 * self.Lc * self.face
        ) + 1.6 * self.outline * self.fade
        pts, dens = self.stipple(shape, n, 0.07)
        tri = Delaunay(pts)
        e = np.concatenate([tri.simplices[:, [0, 1]], tri.simplices[:, [1, 2]], tri.simplices[:, [0, 2]]])
        e = np.unique(np.sort(e, 1), axis=0)
        a, b = pts[e[:, 0]], pts[e[:, 1]]
        mid = (a + b) / 2
        spacing = 1 / np.sqrt(np.maximum(self.at(dens, mid), 1e-5))
        e = e[(np.linalg.norm(a - b, axis=1) < 2.3 * spacing) & (self.at(self.m, mid) > 0.3)]

        br = self.at(self.detail, pts) ** 1.25 * (0.4 + 0.6 * self.at(self.head, pts)) * self.at(self.fade, pts)
        br = np.clip(np.maximum(br, self.at(self.outline * self.fade, pts) * 0.8), 0, 1)
        S = 2  # drawn at twice the size, then downsampled: smooth lines
        big = np.zeros((self.H * S, self.W * S, 3), np.float32)
        ea = (br[e[:, 0]] + br[e[:, 1]]) / 2
        for i in np.argsort(ea):
            v = ea[i]
            col = (DEEP + (CYAN - DEEP) * min(1, v * 1.4)) * (0.16 + 0.55 * v)
            p, q = (pts[e[i, 0]] * S).astype(int), (pts[e[i, 1]] * S).astype(int)
            cv2.line(big, tuple(p.tolist()), tuple(q.tolist()), col.tolist(), 1, cv2.LINE_8)
        for i in np.argsort(br):
            v = br[i]
            r = int(round((0.6 + 1.8 * v**1.5) * S))
            col = (CYAN + (ICE - CYAN) * v**2) * (0.3 + 0.7 * v)
            cv2.circle(big, tuple((pts[i] * S).astype(int).tolist()), r, col.tolist(), -1, cv2.LINE_8)
        img = cv2.resize(big, (self.W, self.H), interpolation=cv2.INTER_AREA)
        # a faint holographic skin under the mesh keeps the likeness
        holo = (self.detail**1.6)[..., None] * CYAN * (0.28 * self.head * self.m * self.fade)[..., None]
        return glow(img, (0.55, 0.35), (3, 12)) + holo

    def photo(self):
        """The real half: calm colours, cool grade, lit on the face."""
        lab = cv2.cvtColor(self.crop, cv2.COLOR_RGB2LAB)
        lab[:, :, 0] = cv2.createCLAHE(clipLimit=1.6, tileGridSize=(8, 8)).apply(lab[:, :, 0])
        rgb = cv2.cvtColor(lab, cv2.COLOR_LAB2RGB).astype(np.float32)
        grey = rgb.mean(2, keepdims=True)
        rgb = grey + (rgb - grey) * 0.55
        rgb *= np.array([0.9, 0.98, 1.08], np.float32)
        light = 0.3 + 0.7 * np.clip(self.gauss(self.fx - 0.03, self.fy, 0.3, 0.33) * 1.3, 0, 1)
        # the clothes sit back so the face leads
        return rgb * (light * (0.35 + 0.65 * self.head))[..., None]

    def render(self) -> Image.Image:
        H, W, xx = self.H, self.W, self.xx
        ai = self.neural()
        real = self.photo()
        dist = self.seam - xx  # > 0 on the photo side
        keep = np.clip(dist / 3 + 0.5, 0, 1)
        # Next to the split the photo breaks into pixels that drift into the mesh.
        B = 4
        gh, gw = H // B + 1, W // B + 1
        r = self.rng.random((gh, gw)).astype(np.float32)
        cells = cv2.resize(r, (gw * B, gh * B), interpolation=cv2.INTER_NEAREST)[:H, :W]
        near = np.clip(1 - dist / 36, 0, 1) * (dist > 0)
        gone = cells < near**2 * 0.7
        keep = np.where(gone, 0, keep)
        body = (self.m * self.fade)[..., None]
        out = real * (keep[..., None] * body) + ai * (1 - keep[..., None] * 0.95)
        # the pixels that left, drawn as cyan squares a little way into the mesh
        flying = np.zeros((H, W, 3), np.float32)
        ys, xs = np.nonzero(gone[::B, ::B] & (self.m[::B, ::B] > 0.5))
        for y, x in zip(ys * B, xs * B):
            if self.rng.random() > 0.3:
                continue
            dx = int(self.rng.uniform(6, 44))
            f = float(self.fade[y, x])
            v = float(self.Lc[y, x])
            s = int(self.rng.integers(2, B))
            cv2.rectangle(flying, (x + dx, y), (x + dx + s, y + s), (CYAN * (0.25 + 0.6 * v) * f).tolist(), -1)
        line = np.exp(-(((xx - self.seam) / 2.0) ** 2))[..., None] * ICE * (self.m * self.fade)[..., None]
        out += glow(flying * 0.8, (0.5,), (3,)) + glow(line * 0.6, (0.7, 0.35), (4, 16))
        return to_rgba(out)

    def dot_map(self, cols: int = 140) -> bytes:
        H, W = self.H, self.W
        rows = round(cols * H / W)
        L = cv2.cvtColor(self.crop, cv2.COLOR_RGB2LAB)[:, :, 0]
        L = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(6, 6)).apply(L)
        lum = cv2.resize(L, (cols, rows), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
        m = cv2.resize(self.mask, (cols, rows), interpolation=cv2.INTER_AREA)
        g = cv2.GaussianBlur(cv2.resize(L, (cols * 2, rows * 2), interpolation=cv2.INTER_AREA), (3, 3), 0)
        g = g.astype(np.float32)
        e = cv2.resize(cv2.magnitude(cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1)), (cols, rows))
        e /= max(np.percentile(e, 99), 1e-6)
        v = np.clip(0.9 * lum**1.5 + 0.3 * np.clip(e, 0, 1), 0, 1)
        v *= 0.42 + 0.58 * cv2.resize(self.face, (cols, rows))
        fade = np.clip((rows * 0.84 - np.arange(rows)) / (rows * 0.3), 0, 1)[:, None]
        keep = np.clip((m - 0.35) / 0.4, 0, 1) * fade
        keep *= np.clip((np.arange(cols) / cols - 0.02) / 0.3, 0, 1)[None, :]
        v = np.maximum(v * keep, 0.07 * keep)
        out = bytearray(struct.pack("<BB", cols, rows))
        for r in range(rows):
            for c in range(cols):
                if v[r, c] > 0.05:
                    out += struct.pack("<BBB", c, r, int(round(v[r, c] * 255)))
        return bytes(out)


def glow(img, strength, sigma):
    out = img.copy()
    for g, s in zip(strength, sigma):
        out += cv2.GaussianBlur(img, (0, 0), s) * g
    return out


def to_rgba(rgb: np.ndarray) -> Image.Image:
    """Light on black -> colour + alpha, so it sits on any dark background."""
    rgb = np.clip(rgb, 0, 255)
    a = np.clip(rgb.max(2) / 255 * 1.15, 0, 1)[..., None]
    col = np.where(a > 1e-4, rgb / np.maximum(a, 1e-4), 0)
    return Image.fromarray(np.dstack([np.clip(col, 0, 255), a * 255]).astype(np.uint8), "RGBA")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("photo", type=Path)
    ap.add_argument("--box", type=int, nargs=4, required=True, metavar=("LEFT", "TOP", "RIGHT", "BOTTOM"))
    ap.add_argument("--face", type=float, nargs=2, default=(0.535, 0.31), metavar=("X", "Y"))
    ap.add_argument("--mask", type=Path, help="reuse a saved cut-out mask (PNG) instead of running rembg")
    args = ap.parse_args()
    if args.mask:
        crop = np.array(ImageOps.exif_transpose(Image.open(args.photo)).convert("RGB").crop(tuple(args.box)))
        mask = np.array(Image.open(args.mask).convert("L")).astype(np.float32) / 255
    else:
        crop, mask = cut_out(args.photo, args.box)
    p = Portrait(crop, mask, tuple(args.face))
    p.render().save(PUBLIC / "portrait.webp", "WEBP", quality=88, method=6)
    (PUBLIC / "portrait.bin").write_bytes(p.dot_map())
    print("Wrote public/portrait.webp and public/portrait.bin")


if __name__ == "__main__":
    main()
