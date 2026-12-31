"""
IndexNow Submission Utility — شركة العاصمة لنقل الأثاث (العاصمة جروب)
Reads `content/seo_config.json` and `sitemap.xml`, verifies the host key file,
and submits all sitemap URLs to https://api.indexnow.org/indexnow (Bing / ChatGPT Search / Yandex).

Usage:
  python scripts/submit_indexnow.py --dry-run
  python scripts/submit_indexnow.py
  python scripts/submit_indexnow.py --strict
"""

from __future__ import annotations

import argparse
import json
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE_HOST = "www.alasemagroup.com"
SITE_URL = f"https://{SITE_HOST}"
INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow"
CONFIG_PATH = ROOT / "content" / "seo_config.json"
SITEMAP_PATH = ROOT / "sitemap.xml"


def load_urls() -> list[str]:
    tree = ET.parse(SITEMAP_PATH)
    ns = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
    return [
        el.text.strip()
        for el in tree.getroot().findall(f"{ns}url/{ns}loc")
        if el.text and el.text.strip()
    ]


def main() -> int:
    parser = argparse.ArgumentParser(description="Submit sitemap URLs to IndexNow.")
    parser.add_argument("--dry-run", action="store_true", help="Print payload without sending HTTP request.")
    parser.add_argument("--strict", action="store_true", help="Exit non-zero if indexnow_key is missing.")
    args = parser.parse_args()

    if not CONFIG_PATH.exists():
        print(f"[IndexNow] Missing config file: {CONFIG_PATH}")
        return 1 if args.strict else 0

    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    key = (cfg.get("indexnow_key") or "").strip()

    urls = load_urls()
    print(f"[IndexNow] Loaded {len(urls)} URLs from sitemap.xml.")

    if not key:
        print(
            "[IndexNow] No `indexnow_key` configured in content/seo_config.json yet.\n"
            "  1) Generate an IndexNow key in Bing Webmaster Tools (or any 8-128 hex string).\n"
            "  2) Save it under `indexnow_key` in content/seo_config.json.\n"
            "  3) Run `python scripts/generate_seo_pages.py` to auto-create <key>.txt at site root.\n"
            "  4) Deploy to Vercel, then run `python scripts/submit_indexnow.py`."
        )
        return 1 if args.strict else 0

    key_file = ROOT / f"{key}.txt"
    if not key_file.exists():
        print(
            f"[IndexNow] Key file missing: {key_file.name}. "
            "Run `python scripts/generate_seo_pages.py` first."
        )
        return 1

    payload = {
        "host": SITE_HOST,
        "key": key,
        "keyLocation": f"{SITE_URL}/{key}.txt",
        "urlList": urls,
    }

    if args.dry_run:
        print("[IndexNow] DRY RUN payload:")
        print(json.dumps(payload, ensure_ascii=False, indent=2))
        return 0

    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        INDEXNOW_ENDPOINT,
        data=data,
        headers={"Content-Type": "application/json; charset=utf-8"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            print(f"[IndexNow] Submitted {len(urls)} URLs -> HTTP {resp.status}")
            return 0 if resp.status in (200, 202) else 1
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        print(f"[IndexNow] HTTP error {exc.code}: {body}")
        return 1
    except urllib.error.URLError as exc:
        print(f"[IndexNow] Network error: {exc.reason}")
        return 1


if __name__ == "__main__":
    sys.exit(main())
