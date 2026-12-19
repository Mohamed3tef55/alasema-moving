"""
Phase 3 Media Processing Script — شركة العاصمة لنقل الأثاث
Enhances the 10 curated real client photos, removes phone watermarks cleanly,
applies Hybrid Executive warm daylight grading & sharpening, converts editorial
visuals (if generated) to WebP, and builds a smooth Ken-Burns animated WebP reel.
"""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path
from typing import Optional

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = ROOT / "assets" / "images" / "raw"
OPT_DIR = ROOT / "assets" / "images" / "optimized"
EDIT_DIR = ROOT / "assets" / "images" / "editorial"
VIDEO_DIR = ROOT / "assets" / "videos"

OPT_DIR.mkdir(parents=True, exist_ok=True)
EDIT_DIR.mkdir(parents=True, exist_ok=True)
VIDEO_DIR.mkdir(parents=True, exist_ok=True)

# 10 curated real photos (strictly excluding old phone numbers & duplicates)
CURATED_REAL = [
    {
        "src": "WhatsApp Image 2026-12-19 at 12.17.47 PM (4).jpeg",
        "dst": "fleet-winch-highrise-hero.webp",
        "max_w": 1400,
        "crop_bottom": 0.0,
        "crop_top": 0.0,
        "label": "الأسطول والونش الهيدروليكي — أبراج القاهرة",
    },
    {
        "src": "WhatsApp Image 2026-12-19 at 12.17.48 PM (1).jpeg",
        "dst": "winch-compound-wrapped-truck.webp",
        "max_w": 1200,
        "crop_bottom": 0.11,  # Removes OPPO A54 watermark cleanly
        "crop_top": 0.0,
        "label": "تغليف كرتون وعربية مغلقة وونش — كمبوند سكني",
    },
    {
        "src": "WhatsApp Image 2026-12-19 at 12.17.48 PM (2).jpeg",
        "dst": "winch-office-glass-building.webp",
        "max_w": 1000,
        "crop_bottom": 0.0,
        "crop_top": 0.0,
        "label": "رفع لمبنى إداري وتجاري بواجهة زجاجية",
    },
    {
        "src": "WhatsApp Image 2026-12-19 at 12.17.45 PM (2).jpeg",
        "dst": "winch-commercial-wrapped-chairs.webp",
        "max_w": 1000,
        "crop_bottom": 0.0,
        "crop_top": 0.0,
        "label": "أثاث مغلف بالكامل وونش رفع وقت الشروق/الغروب",
    },
    {
        "src": "WhatsApp Image 2026-12-19 at 12.17.47 PM (3).jpeg",
        "dst": "winch-highrise-tower-red.webp",
        "max_w": 1000,
        "crop_bottom": 0.0,
        "crop_top": 0.0,
        "label": "ونش أدوار مرتفعة (الدور التاسع) مع عربية مغلقة",
    },
    {
        "src": "WhatsApp Image 2026-12-19 at 12.17.47 PM (1).jpeg",
        "dst": "winch-tall-tower-lift.webp",
        "max_w": 1000,
        "crop_bottom": 0.0,
        "crop_top": 0.0,
        "label": "رفع آمن للأدوار العالية — أبراج سكنية",
    },
    {
        "src": "WhatsApp Image 2026-12-19 at 12.17.45 PM.jpeg",
        "dst": "fleet-convoy-winch-truck.webp",
        "max_w": 1000,
        "crop_bottom": 0.0,
        "crop_top": 0.0,
        "label": "تشكيلة الأسطول: ونش هيدروليكي وعربية صندوق مغلقة",
    },
    {
        "src": "WhatsApp Image 2026-12-19 at 12.17.44 PM.jpeg",
        "dst": "winch-compound-villa.webp",
        "max_w": 1000,
        "crop_bottom": 0.0,
        "crop_top": 0.0,
        "label": "نقل بالونش داخل كمبوند سكني راقٍ",
    },
    {
        "src": "WhatsApp Image 2026-12-19 at 12.17.46 PM (1).jpeg",
        "dst": "winch-commercial-medical.webp",
        "max_w": 1000,
        "crop_bottom": 0.0,
        "crop_top": 0.0,
        "label": "رفع أجهزة ومعدات لمبنى طبي وتجاري",
    },
    {
        "src": "WhatsApp Image 2026-12-19 at 12.17.48 PM (3).jpeg",
        "dst": "winch-highrise-blue.webp",
        "max_w": 1000,
        "crop_bottom": 0.11,  # Removes OPPO A54 watermark cleanly
        "crop_top": 0.0,
        "label": "ونش أزرق للأدوار العليا (الدور التاسع)",
    },
]


def apply_executive_grade(img: Image.Image) -> Image.Image:
    """Subtle, natural warm-daylight grading matching Hybrid Executive Ivory & Gold."""
    rgb = img.convert("RGB")
    # Gentle autocontrast to remove haze without washing out bright limestone facades
    rgb = ImageOps.autocontrast(rgb, cutoff=0.15)

    # Subtle warm daylight balance (+2% red, +0.8% green, -1.2% blue)
    r, g, b = rgb.split()
    r = r.point(lambda x: min(255, int(round(x * 1.02))))
    g = g.point(lambda x: min(255, int(round(x * 1.008))))
    b = b.point(lambda x: max(0, int(round(x * 0.988))))
    rgb = Image.merge("RGB", (r, g, b))

    # Balanced executive contrast & saturation
    rgb = ImageEnhance.Contrast(rgb).enhance(1.05)
    rgb = ImageEnhance.Color(rgb).enhance(1.05)

    # Clean sharpening tuned for WebP efficiency
    rgb = rgb.filter(ImageFilter.UnsharpMask(radius=1.0, percent=75, threshold=4))
    return rgb


def resize_max_width(img: Image.Image, max_w: int) -> Image.Image:
    w, h = img.size
    if w <= max_w:
        return img
    new_h = int(round(h * (max_w / w)))
    return img.resize((max_w, new_h), Image.Resampling.LANCZOS)


def process_real_photos() -> list[dict]:
    report = []
    for item in CURATED_REAL:
        src_path = RAW_DIR / item["src"]
        dst_path = OPT_DIR / item["dst"]
        if not src_path.exists():
            print(f"MISSING RAW: {src_path}")
            continue

        orig_bytes = src_path.stat().st_size
        with Image.open(src_path) as im:
            im = ImageOps.exif_transpose(im)
            orig_size = im.size
            w, h = im.size
            top = int(round(h * item["crop_top"]))
            bottom = int(round(h * (1.0 - item["crop_bottom"])))
            if top > 0 or bottom < h:
                im = im.crop((0, top, w, bottom))

            im = apply_executive_grade(im)
            im = resize_max_width(im, item["max_w"])
            im.save(dst_path, "WEBP", quality=74, method=6)
            new_size = im.size

        new_bytes = dst_path.stat().st_size
        saved_pct = round((1.0 - (new_bytes / max(orig_bytes, 1))) * 100.0, 1)
        entry = {
            "src": item["src"],
            "dst": item["dst"],
            "label": item["label"],
            "orig_dims": f"{orig_size[0]}x{orig_size[1]}",
            "new_dims": f"{new_size[0]}x{new_size[1]}",
            "orig_kb": round(orig_bytes / 1024.0, 1),
            "new_kb": round(new_bytes / 1024.0, 1),
            "saved_pct": saved_pct,
            "watermark_cropped": item["crop_bottom"] > 0,
        }
        report.append(entry)
        print(
            f"[REAL] {item['dst']:38s} | {entry['orig_dims']} -> {entry['new_dims']} | "
            f"{entry['orig_kb']:6.1f}KB -> {entry['new_kb']:6.1f}KB ({saved_pct:+.1f}%)"
        )
    return report


def process_editorial_inputs(manifest_path: Optional[Path]) -> list[dict]:
    report = []
    if not manifest_path or not manifest_path.exists():
        return report

    items = json.loads(manifest_path.read_text(encoding="utf-8"))
    for item in items:
        src_path = Path(item["src"])
        dst_path = EDIT_DIR / item["dst"]
        if not src_path.exists():
            print(f"MISSING EDITORIAL: {src_path}")
            continue
        orig_bytes = src_path.stat().st_size
        with Image.open(src_path) as im:
            im = ImageOps.exif_transpose(im).convert("RGB")
            orig_size = im.size
            im = resize_max_width(im, item.get("max_w", 1100))
            im.save(dst_path, "WEBP", quality=86, method=6)
            new_size = im.size
        new_bytes = dst_path.stat().st_size
        saved_pct = round((1.0 - (new_bytes / max(orig_bytes, 1))) * 100.0, 1)
        report.append(
            {
                "dst": item["dst"],
                "label": item["label"],
                "orig_dims": f"{orig_size[0]}x{orig_size[1]}",
                "new_dims": f"{new_size[0]}x{new_size[1]}",
                "orig_kb": round(orig_bytes / 1024.0, 1),
                "new_kb": round(new_bytes / 1024.0, 1),
                "saved_pct": saved_pct,
            }
        )
        print(
            f"[EDIT] {item['dst']:38s} | {orig_size[0]}x{orig_size[1]} -> {new_size[0]}x{new_size[1]} | "
            f"{orig_bytes/1024:6.1f}KB -> {new_bytes/1024:6.1f}KB ({saved_pct:+.1f}%)"
        )
    return report


def cover_crop(img: Image.Image, target_w: int, target_h: int) -> Image.Image:
    """Center-crop to exact target aspect ratio."""
    w, h = img.size
    target_ratio = target_w / target_h
    cur_ratio = w / h
    if cur_ratio > target_ratio:
        new_w = int(round(h * target_ratio))
        left = (w - new_w) // 2
        return img.crop((left, 0, left + new_w, h))
    else:
        new_h = int(round(w / target_ratio))
        top = (h - new_h) // 2
        return img.crop((0, top, w, top + new_h))


def ken_burns_frame(base: Image.Image, target_w: int, target_h: int, progress: float, zoom_dir: int = 1) -> Image.Image:
    """Produces a smooth Ken-Burns zoomed frame."""
    z = 1.0 + (0.09 * progress) if zoom_dir >= 0 else 1.09 - (0.09 * progress)
    src = cover_crop(base, target_w, target_h)
    w, h = src.size
    crop_w = int(round(w / z))
    crop_h = int(round(h / z))
    dx = int(round((w - crop_w) * (0.3 + 0.4 * progress)))
    dy = int(round((h - crop_h) * (0.5 - 0.1 * progress)))
    cropped = src.crop((dx, dy, dx + crop_w, dy + crop_h))
    return cropped.resize((target_w, target_h), Image.Resampling.LANCZOS)


def build_animated_reel() -> dict:
    """Builds a smooth, lightweight animated WebP reel (720x480, < 2.5MB)."""
    reel_sources = [
        OPT_DIR / "winch-compound-wrapped-truck.webp",
        OPT_DIR / "fleet-winch-highrise-hero.webp",
        OPT_DIR / "winch-commercial-wrapped-chairs.webp",
        OPT_DIR / "winch-office-glass-building.webp",
    ]
    available = [p for p in reel_sources if p.exists()]
    if len(available) < 2:
        print("Not enough frames for animated reel.")
        return {}

    target_w, target_h = 580, 386
    loaded = [Image.open(p).convert("RGB") for p in available]
    hold_frames = 9    # ~1.1s hold/zoom per slide
    fade_frames = 4    # ~0.5s smooth crossfade
    duration_ms = 125  # 8 fps for smooth look & lean Egyptian 4G size

    frames: list[Image.Image] = []
    for idx, im in enumerate(loaded):
        z_dir = 1 if idx % 2 == 0 else -1
        for f in range(hold_frames):
            t = f / max(hold_frames + fade_frames - 1, 1)
            frames.append(ken_burns_frame(im, target_w, target_h, t, z_dir))

        next_im = loaded[(idx + 1) % len(loaded)]
        next_z_dir = 1 if (idx + 1) % 2 == 0 else -1
        for f in range(fade_frames):
            alpha = (f + 1) / (fade_frames + 1)
            t1 = (hold_frames + f) / max(hold_frames + fade_frames - 1, 1)
            f1 = ken_burns_frame(im, target_w, target_h, t1, z_dir)
            f2 = ken_burns_frame(next_im, target_w, target_h, 0.0, next_z_dir)
            frames.append(Image.blend(f1, f2, alpha))

    out_path = VIDEO_DIR / "alasema-reel.webp"
    frames[0].save(
        out_path,
        "WEBP",
        save_all=True,
        append_images=frames[1:],
        duration=duration_ms,
        loop=0,
        quality=60,
        method=4,
    )
    size_mb = out_path.stat().st_size / (1024 * 1024)
    print(f"[REEL] {out_path.name} | {target_w}x{target_h} | {len(frames)} frames | {size_mb:.2f} MB")
    return {
        "file": "assets/videos/alasema-reel.webp",
        "dims": f"{target_w}x{target_h}",
        "frames": len(frames),
        "size_mb": round(size_mb, 2),
        "size_kb": round(out_path.stat().st_size / 1024.0, 1),
    }


def main() -> None:
    manifest = Path(sys.argv[1]) if len(sys.argv) > 1 else None
    real_report = process_real_photos()
    edit_report = process_editorial_inputs(manifest)
    reel_report = build_animated_reel()

    summary = {
        "real": real_report,
        "editorial": edit_report,
        "reel": reel_report,
        "totals": {
            "real_count": len(real_report),
            "editorial_count": len(edit_report),
            "orig_total_kb": round(sum(x["orig_kb"] for x in real_report), 1),
            "opt_total_kb": round(sum(x["new_kb"] for x in real_report), 1),
        },
    }
    if summary["totals"]["orig_total_kb"] > 0:
        summary["totals"]["saved_pct"] = round(
            (1.0 - summary["totals"]["opt_total_kb"] / summary["totals"]["orig_total_kb"]) * 100.0, 1
        )
    else:
        summary["totals"]["saved_pct"] = 0.0

    report_path = ROOT / "scripts" / "media_report.json"
    report_path.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nSUMMARY: {json.dumps(summary['totals'], ensure_ascii=False)}")


if __name__ == "__main__":
    main()
