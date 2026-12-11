#!/usr/bin/env python3
"""构建 GitHub Pages 静态在线仪表展示站点（输出至 _site/，不提交到 Git）。

用法:
  python3 devkit/build_pages.py
  python3 devkit/build_pages.py --out _site
"""

from __future__ import annotations

import argparse
import json
import pathlib
import shutil
import sys
from typing import Any

DEVKIT_DIR = pathlib.Path(__file__).resolve().parent
REPO_ROOT = DEVKIT_DIR.parent
THEMES_DIR = REPO_ROOT / "themes"
DIST_DIR = REPO_ROOT / "dist"
PREVIEWS_DIR = REPO_ROOT / "previews"
FEED_PATH = REPO_ROOT / "feed.json"
PAGES_TEMPLATE = DEVKIT_DIR / "pages_index.html"

REPO_URL = "https://github.com/zeewho-labs/themes"

sys.path.insert(0, str(DEVKIT_DIR))
import build_feed  # noqa: E402
import render_previews  # noqa: E402
import theme_cli  # noqa: E402


def build_site(out_dir: pathlib.Path, raw_base: str, repo_url: str) -> int:
    valid_themes, errors = build_feed.discover_and_validate()
    if errors:
        for e in errors:
            print(f"[FAIL] {e}", file=sys.stderr)
        return 1

    valid_themes.sort(key=lambda item: (0 if item[1]["id"].startswith("com.zeewho.demo.") else 1, item[1]["id"]))

    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    # 禁用 Jekyll 处理，防止忽略文件或改写路径
    (out_dir / ".nojekyll").write_text("", encoding="utf-8")
    shutil.copy2(PAGES_TEMPLATE, out_dir / "index.html")

    if FEED_PATH.is_file():
        shutil.copy2(FEED_PATH, out_dir / "feed.json")

    feed_index = render_previews.load_feed_index()
    raw_base = raw_base.rstrip("/")
    catalog_themes: list[dict[str, Any]] = []

    for theme_dir, manifest in valid_themes:
        theme_id = manifest["id"]
        dest_theme_dir = out_dir / "themes" / theme_id
        for rel, full in theme_cli.collect_theme_files(theme_dir):
            target = dest_theme_dir / rel
            target.parent.mkdir(parents=True, exist_ok=True)
            if rel == "theme.js":
                target.write_bytes(theme_cli.read_theme_file_bytes(theme_dir, rel, full))
            else:
                shutil.copy2(full, target)

        zip_src = DIST_DIR / f"{theme_id}.zip"
        local_zip_url = ""
        size_bytes: int | None = None
        if zip_src.is_file():
            dest_zip = out_dir / "dist" / f"{theme_id}.zip"
            dest_zip.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(zip_src, dest_zip)
            local_zip_url = f"./dist/{theme_id}.zip"
            size_bytes = zip_src.stat().st_size

        previews_out: list[dict[str, str]] = []
        src_preview_dir = PREVIEWS_DIR / theme_id
        if src_preview_dir.is_dir():
            dest_preview_dir = out_dir / "previews" / theme_id
            dest_preview_dir.mkdir(parents=True, exist_ok=True)
            for sc in render_previews.SCENARIOS:
                img_file = src_preview_dir / f"{sc['key']}.png"
                if img_file.is_file():
                    shutil.copy2(img_file, dest_preview_dir / img_file.name)
                    previews_out.append({
                        "key": sc["key"],
                        "title": sc["title"],
                        "url": f"./previews/{theme_id}/{img_file.name}",
                    })

        cover_url = ""
        if previews_out:
            cover_url = previews_out[0]["url"]
        elif manifest.get("preview"):
            cover_url = f"./themes/{theme_id}/{manifest['preview']}"

        feed_item = feed_index.get(theme_id, {})
        render_kind = "script" if (theme_dir / "theme.js").is_file() else "declarative"
        catalog_themes.append({
            "id": theme_id,
            "name": manifest["name"],
            "shortTag": manifest.get("shortTag", ""),
            "version": manifest["version"],
            "author": manifest.get("author", "第三方作者"),
            "description": manifest.get("description", ""),
            "renderKind": render_kind,
            "sizeBytes": feed_item.get("sizeBytes") or size_bytes,
            "downloadUrl": feed_item.get("downloadUrl") or f"{raw_base}/dist/{theme_id}.zip",
            "localZipUrl": local_zip_url,
            "coverUrl": cover_url,
            "previews": previews_out,
            "manifest": manifest,
        })

    catalog = {
        "schemaVersion": 1,
        "repoUrl": repo_url.rstrip("/"),
        "feedUrl": f"{raw_base}/feed.json",
        "themes": catalog_themes,
    }
    (out_dir / "catalog.json").write_text(
        json.dumps(catalog, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"[OK] 已构建 GitHub Pages 站点: {out_dir}（共 {len(catalog_themes)} 个主题）。")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="构建 ZEEWHO Themes GitHub Pages 在线预览站点")
    parser.add_argument("--out", default=str(REPO_ROOT / "_site"), help="站点输出目录（默认 _site/）")
    parser.add_argument("--raw-base", default=build_feed.RAW_BASE_URL, help="Raw 订阅源基础 URL")
    parser.add_argument("--repo-url", default=REPO_URL, help="GitHub 仓库 URL")
    args = parser.parse_args()
    return build_site(pathlib.Path(args.out).resolve(), args.raw_base, args.repo_url)


if __name__ == "__main__":
    raise SystemExit(main())
