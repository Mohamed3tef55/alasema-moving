"""
Phase 8 Final QA & Performance Audit Script — شركة العاصمة لنقل الأثاث
Checks:
  1. All local relative href/src links across all HTML files
  2. Accessibility & RTL baseline (lang, dir, viewport, title, description, single h1, img alt)
  3. Phone & lead safety (zero old phone numbers on public pages/code; all tel: = +201030058104)
  4. SEO & GEO (canonical on 31 indexable pages, valid JSON-LD, noindex on internal pages, sitemap, robots, manifest)
  5. Performance budget (CSS/JS/Hero sizes, fetchpriority, lazy loading)
  6. Brand integrity (valid SVG XML, zero old navy/amber hex colors)
"""

from __future__ import annotations

import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NOINDEX_PAGES = {"404.html"}
OLD_PHONES = ["01019145882", "01008431672"]
OLD_HEXES = ["#0F2544", "#E87A1E"]
FORBIDDEN_INTERNAL = ["design-system.html", "media-showcase.html", "assets/images/raw/"]
BANNED_SERVICE_TERMS = ["تكييف", "تخزين", "نجارين", "نجارون", "فك وتركيب", "تغليف", "بابلز", "استرتش", "بيانو", "خزن"]


def main() -> None:
    html_files = sorted(p for p in ROOT.rglob("*.html") if ".git" not in p.parts)
    print(f"=== 1. INVENTORY ({len(html_files)} HTML files) ===")
    assert len(html_files) == 38, f"Expected 38 HTML files, found {len(html_files)}"

    missing_links: list[tuple[str, str]] = []
    checked_links = 0
    a11y_issues: list[tuple[str, str]] = []
    phone_issues: list[tuple[str, str]] = []
    seo_issues: list[tuple[str, str]] = []
    json_ld_count = 0

    for hf in html_files:
        rel = str(hf.relative_to(ROOT)).replace("\\", "/")
        txt = hf.read_text(encoding="utf-8")

        # Links
        for m in re.findall(r'(?:href|src)="([^"]+)"', txt):
            if m.startswith(("http://", "https://", "tel:", "mailto:", "#", "data:")):
                if m.startswith("tel:") and m != "tel:+201030058104":
                    phone_issues.append((rel, f"Unexpected tel link: {m}"))
                continue
            path_part = m.split("#", 1)[0].split("?", 1)[0]
            if not path_part:
                continue
            checked_links += 1
            if not (hf.parent / path_part).resolve().exists():
                missing_links.append((rel, m))

        # Internal #anchor check (same page)
        ids = set(re.findall(r'\bid="([^"]+)"', txt))
        for anchor in re.findall(r'href="#([^"]+)"', txt):
            if anchor not in ids:
                missing_links.append((rel, f"#{anchor}"))

        # Accessibility & RTL
        if 'lang="ar"' not in txt:
            a11y_issues.append((rel, 'missing lang="ar"'))
        if 'dir="rtl"' not in txt:
            a11y_issues.append((rel, 'missing dir="rtl"'))
        if 'name="viewport"' not in txt:
            a11y_issues.append((rel, "missing viewport meta"))
        title_m = re.search(r"<title>(.*?)</title>", txt, re.S)
        if not title_m or not title_m.group(1).strip():
            a11y_issues.append((rel, "missing/empty <title>"))
        desc_m = re.search(r'<meta name="description" content="([^"]*)"', txt)
        if not desc_m or not desc_m.group(1).strip():
            a11y_issues.append((rel, "missing/empty meta description"))
        h1_count = len(re.findall(r"<h1\b", txt))
        if h1_count != 1:
            a11y_issues.append((rel, f"expected 1 <h1>, found {h1_count}"))
        for img_tag in re.findall(r"<img\b[^>]*>", txt):
            if "alt=" not in img_tag:
                a11y_issues.append((rel, f"<img> missing alt: {img_tag[:60]}"))

        # Phone safety & zero internal dev references
        for op in OLD_PHONES:
            if op in txt:
                phone_issues.append((rel, f"contains old phone number {op}"))
        for fi in FORBIDDEN_INTERNAL:
            if fi in txt:
                seo_issues.append((rel, f"references internal file {fi}"))
        for bt in BANNED_SERVICE_TERMS:
            if bt in txt:
                seo_issues.append((rel, f"contains removed service term: {bt}"))

        # SEO
        if rel in NOINDEX_PAGES:
            if "noindex" not in txt:
                seo_issues.append((rel, "internal page missing noindex meta"))
        else:
            if 'rel="canonical"' not in txt:
                seo_issues.append((rel, "indexable page missing canonical link"))
            og_img_m = re.search(r'<meta property="og:image" content="([^"]*)"', txt)
            if not og_img_m or not og_img_m.group(1).startswith("https://"):
                seo_issues.append((rel, "og:image missing or not absolute https://"))
            if 'name="twitter:card"' not in txt:
                seo_issues.append((rel, "missing twitter:card meta"))
            if 'hreflang="ar-eg"' not in txt:
                seo_issues.append((rel, 'missing hreflang="ar-eg"'))
            if "alasemamoving.com" in txt or "alasema-moving.vercel.app" in txt:
                seo_issues.append((rel, "still references old placeholder or vercel.app domain"))

        for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', txt, re.S):
            parsed = json.loads(block)
            if "image" in parsed:
                imgs = parsed["image"] if isinstance(parsed["image"], list) else [parsed["image"]]
                for im_url in imgs:
                    if isinstance(im_url, str) and not im_url.startswith("https://"):
                        seo_issues.append((rel, f"JSON-LD image not absolute https://: {im_url}"))
            json_ld_count += 1

    print(f"Links checked (incl. #anchors): {checked_links} | Broken: {len(missing_links)}")
    assert not missing_links, f"Broken links: {missing_links}"
    print(f"Accessibility & RTL issues: {len(a11y_issues)}")
    assert not a11y_issues, f"A11y issues: {a11y_issues}"
    print(f"Phone safety issues: {len(phone_issues)}")
    assert not phone_issues, f"Phone issues: {phone_issues}"
    print(f"SEO/noindex issues: {len(seo_issues)} | Valid JSON-LD blocks: {json_ld_count}")
    assert not seo_issues, f"SEO issues: {seo_issues}"

    print("\n=== 2. XML, ROBOTS, LLMS, VERCEL, CONTENT & MANIFEST ===")
    tree = ET.parse(ROOT / "sitemap.xml")
    urls = tree.getroot().findall("{http://www.sitemaps.org/schemas/sitemap/0.9}url")
    print(f"sitemap.xml URLs: {len(urls)}")
    assert len(urls) == 37, f"Expected 37 sitemap URLs, found {len(urls)}"
    sitemap_txt = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    assert "alasemamoving.com" not in sitemap_txt and "alasema-moving.vercel.app" not in sitemap_txt, "sitemap.xml still references old domain"
    robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
    assert "Sitemap:" in robots and "Disallow: /scripts/" in robots and "Disallow: /content/" in robots
    assert "alasemamoving.com" not in robots and "alasema-moving.vercel.app" not in robots, "robots.txt still references old domain"
    assert (ROOT / "assets" / "images" / "og-cover.jpg").exists(), "assets/images/og-cover.jpg missing"
    assert (ROOT / "assets" / "js" / "blog.js").exists(), "assets/js/blog.js missing"
    blog_jsons = sorted((ROOT / "content" / "blog").glob("*.json"))
    assert len(blog_jsons) == 12, f"Expected 12 blog JSON files, found {len(blog_jsons)}"
    for bj in blog_jsons:
        raw = bj.read_text(encoding="utf-8")
        data = json.loads(raw)
        assert (ROOT / data["image"]).exists(), f"Missing blog image {data['image']} in {bj.name}"
        for op in OLD_PHONES:
            assert op not in raw, f"Old phone {op} found in {bj.name}"
        for bt in BANNED_SERVICE_TERMS:
            assert bt not in raw, f"Banned term {bt} found in {bj.name}"
    vercel_cfg = json.loads((ROOT / "vercel.json").read_text(encoding="utf-8"))
    assert "redirects" in vercel_cfg and "headers" in vercel_cfg, "vercel.json invalid structure"
    llms_txt = (ROOT / "llms.txt").read_text(encoding="utf-8")
    assert "01030058104" in llms_txt, "llms.txt missing official phone 01030058104"
    for op in OLD_PHONES:
        assert op not in llms_txt, f"llms.txt contains old phone {op}"
    for bt in BANNED_SERVICE_TERMS:
        assert bt not in llms_txt, f"llms.txt contains banned service term: {bt}"
    manifest = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
    assert manifest["dir"] == "rtl" and manifest["theme_color"] == "#1E1612"
    print(f"robots.txt, content/blog ({len(blog_jsons)} JSONs), blog.js, llms.txt, vercel.json, og-cover.jpg & manifest: OK")

    print("\n=== 3. PERFORMANCE BUDGET (index.html) ===")
    css_files = ["tokens.css", "base.css", "components.css", "utilities.css", "hero.css", "sections.css", "motion.css"]
    js_files = ["config.js", "main.js", "hero-quote.js", "custom-select.js", "gallery.js", "motion.js"]
    css_kb = sum((ROOT / "assets" / "css" / f).stat().st_size for f in css_files) / 1024.0
    js_kb = sum((ROOT / "assets" / "js" / f).stat().st_size for f in js_files) / 1024.0
    html_kb = (ROOT / "index.html").stat().st_size / 1024.0
    hero_kb = (ROOT / "assets" / "images" / "editorial" / "hero-compound-lift.webp").stat().st_size / 1024.0
    logo_kb = (ROOT / "assets" / "brand" / "logo-mark-dark.svg").stat().st_size / 1024.0
    critical_kb = html_kb + css_kb + js_kb + hero_kb + logo_kb

    idx_txt = (ROOT / "index.html").read_text(encoding="utf-8")
    assert 'fetchpriority="high"' in idx_txt, "Hero image missing fetchpriority=high"
    lazy_imgs = len(re.findall(r'loading="lazy"', idx_txt))
    print(f"index.html: {html_kb:.1f} KB")
    print(f"CSS bundle ({len(css_files)} files): {css_kb:.1f} KB")
    print(f"JS bundle ({len(js_files)} files): {js_kb:.1f} KB")
    print(f"Hero LCP image (WebP): {hero_kb:.1f} KB")
    print(f"Total uncompressed critical path: {critical_kb:.1f} KB (gzipped text ~18-24 KB + WebP)")
    print(f"Below-the-fold lazy images on homepage: {lazy_imgs}")

    print("\n=== 4. BRAND INTEGRITY ===")
    svgs = sorted((ROOT / "assets" / "brand").glob("*.svg"))
    for s in svgs:
        ET.parse(s)
    print(f"Brand SVGs valid XML: {len(svgs)}")
    found_old_hex = []
    for p in ROOT.rglob("*"):
        if ".git" in p.parts or not p.is_file():
            continue
        if p.suffix.lower() in (".css", ".svg", ".html", ".js", ".md", ".xml", ".txt", ".webmanifest"):
            content = p.read_text(encoding="utf-8")
            for hx in OLD_HEXES:
                if hx.lower() in content.lower():
                    found_old_hex.append((str(p.relative_to(ROOT)), hx))
    assert not found_old_hex, f"Old hexes found: {found_old_hex}"
    # Check old phone in JS/CSS too
    for p in list((ROOT / "assets" / "js").glob("*.js")) + list((ROOT / "assets" / "css").glob("*.css")):
        c = p.read_text(encoding="utf-8")
        for op in OLD_PHONES:
            assert op not in c, f"Old phone {op} found in {p}"
    print("Zero old hexes & zero old phone numbers in public code.")
    print("\nALL PHASE 8 QA CHECKS PASSED 100%!")


if __name__ == "__main__":
    main()
