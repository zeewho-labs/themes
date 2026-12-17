#!/usr/bin/env python3
"""全量校验 themes/*/、确定性打包 dist/<id>.zip 并自动生成 feed.json。

用法:
  python3 devkit/build_feed.py --check-only   # 仅校验（PR CI 使用）
  python3 devkit/build_feed.py                # 校验 + 重建 dist/*.zip + 更新 feed.json
"""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import pathlib
import sys
import zipfile
from typing import Any

DEVKIT_DIR = pathlib.Path(__file__).resolve().parent
REPO_ROOT = DEVKIT_DIR.parent
THEMES_DIR = REPO_ROOT / "themes"
BUBBLES_DIR = REPO_ROOT / "bubbles"
DIST_DIR = REPO_ROOT / "dist"
FEED_PATH = REPO_ROOT / "feed.json"
BUBBLES_FEED_PATH = REPO_ROOT / "bubbles.json"

RAW_BASE_URL = "https://raw.githubusercontent.com/zeewho-labs/themes/main"
FIXED_ZIP_TIME = (2026, 1, 1, 0, 0, 0)

sys.path.insert(0, str(DEVKIT_DIR))
import theme_cli  # noqa: E402


def build_deterministic_zip(theme_dir: pathlib.Path) -> bytes:
    """使用固定时间戳打包，确保未改动的主题每次生成的 ZIP 与 SHA-256 完全一致。"""
    buf = io.BytesIO()
    files = theme_cli.collect_theme_files(theme_dir)
    with zipfile.ZipFile(buf, "w") as zf:
        for rel, full in files:
            ext = full.suffix.lower()
            comp = zipfile.ZIP_STORED if ext in theme_cli.ALREADY_COMPRESSED_EXTS else zipfile.ZIP_DEFLATED
            info = zipfile.ZipInfo(filename=rel, date_time=FIXED_ZIP_TIME)
            info.compress_type = comp
            info.external_attr = 0o100644 << 16
            zf.writestr(info, theme_cli.read_theme_file_bytes(theme_dir, rel, full), compress_type=comp)
    return buf.getvalue()


def discover_and_validate() -> tuple[list[tuple[pathlib.Path, dict[str, Any]]], list[str]]:
    errors: list[str] = []
    valid_themes: list[tuple[pathlib.Path, dict[str, Any]]] = []
    seen_ids: dict[str, str] = {}

    if not THEMES_DIR.is_dir():
        return [], ["缺少 themes/ 目录"]

    candidates = sorted(p for p in THEMES_DIR.iterdir() if p.is_dir() and not p.name.startswith("."))
    if not candidates:
        return [], ["themes/ 目录下没有找到任何主题"]

    for theme_dir in candidates:
        errs, warns, summary = theme_cli.check_theme_dir(theme_dir)
        for w in warns:
            print(f"[WARN] {theme_dir.name}: {w}")
        if errs:
            for e in errs:
                errors.append(f"{theme_dir.name}: {e}")
            continue

        manifest = json.loads((theme_dir / "manifest.json").read_text(encoding="utf-8"))
        theme_id = manifest["id"]
        if theme_dir.name != theme_id:
            errors.append(f"{theme_dir.name}: 目录名必须与 manifest.json 中的 id 一致（应为 {theme_id}）")
            continue

        if theme_id in seen_ids:
            errors.append(f"{theme_dir.name}: 重复的主题 id `{theme_id}`（已存在于 {seen_ids[theme_id]}）")
            continue

        seen_ids[theme_id] = theme_dir.name
        valid_themes.append((theme_dir, manifest))
        print(
            f"[PASS] {theme_id} ({manifest['name']} v{manifest['version']}) "
            f"kind={summary['renderKind']} files={summary['fileCount']}"
        )

    return valid_themes, errors


def discover_and_validate_bubbles() -> tuple[list[tuple[pathlib.Path, dict[str, Any], pathlib.Path]], list[str]]:
    errors: list[str] = []
    valid_bubbles: list[tuple[pathlib.Path, dict[str, Any], pathlib.Path]] = []
    seen_ids: dict[str, str] = {}

    if not BUBBLES_DIR.is_dir():
        return [], []

    candidates = sorted(p for p in BUBBLES_DIR.iterdir() if p.is_dir() and not p.name.startswith("."))
    for bubble_dir in candidates:
        meta_path = bubble_dir / "bubble.json"
        if not meta_path.is_file():
            errors.append(f"bubbles/{bubble_dir.name}: 缺少 bubble.json")
            continue
        try:
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"bubbles/{bubble_dir.name}: bubble.json JSON 解析失败: {exc}")
            continue
        if not isinstance(meta, dict):
            errors.append(f"bubbles/{bubble_dir.name}: bubble.json 必须为 JSON 对象")
            continue

        bid = meta.get("id")
        if not isinstance(bid, str) or not theme_cli.ID_PATTERN.match(bid) or ".." in bid:
            errors.append(f"bubbles/{bubble_dir.name}: id 不合法: {bid!r}")
            continue
        if bubble_dir.name != bid:
            errors.append(f"bubbles/{bubble_dir.name}: 目录名必须与 bubble.json 中的 id 一致（应为 {bid}）")
            continue
        if bid in seen_ids:
            errors.append(f"bubbles/{bubble_dir.name}: 重复的气泡 id `{bid}`")
            continue

        img_rel = str(meta.get("image") or "").strip()
        img_path = theme_cli.resolve_safe_rel(bubble_dir, img_rel)
        if img_path is None or not img_path.is_file():
            errors.append(f"bubbles/{bubble_dir.name}: image 文件不存在或不安全: {img_rel!r}")
            continue

        seen_ids[bid] = bubble_dir.name
        valid_bubbles.append((bubble_dir, meta, img_path))
        print(f"[PASS] bubble {bid} ({meta.get('name', bid)} v{meta.get('version', '1.0.0')})")

    return valid_bubbles, errors


def main() -> int:
    parser = argparse.ArgumentParser(description="校验并构建 ZEEWHO Themes 主题订阅源")
    parser.add_argument("--check-only", action="store_true", help="仅执行全量校验，不写入 dist/ 和 feed.json")
    parser.add_argument("--raw-base", default=RAW_BASE_URL, help="静态文件 Raw 基础 URL")
    args = parser.parse_args()

    valid_themes, errors = discover_and_validate()
    valid_bubbles, bubble_errors = discover_and_validate_bubbles()
    errors.extend(bubble_errors)
    if errors:
        for e in errors:
            print(f"[FAIL] {e}", file=sys.stderr)
        return 1

    if args.check_only:
        print(f"[OK] 全量校验通过，共 {len(valid_themes)} 个主题、{len(valid_bubbles)} 个气泡。")
        return 0

    DIST_DIR.mkdir(parents=True, exist_ok=True)
    expected_zips: set[str] = set()
    feed_entries: list[dict[str, Any]] = []
    raw_base = args.raw_base.rstrip("/")

    # Demo 主题置顶，其余按 id 字母序稳定排列
    valid_themes.sort(key=lambda item: (0 if item[1]["id"].startswith("com.zeewho.demo.") else 1, item[1]["id"]))

    for theme_dir, manifest in valid_themes:
        theme_id = manifest["id"]
        zip_name = f"{theme_id}.zip"
        expected_zips.add(zip_name)

        zip_bytes = build_deterministic_zip(theme_dir)
        if len(zip_bytes) > theme_cli.MAX_ARCHIVE_BYTES:
            print(f"[FAIL] {theme_id}: 压缩包超过 50 MB 上限", file=sys.stderr)
            return 1

        zip_path = DIST_DIR / zip_name
        if not zip_path.exists() or zip_path.read_bytes() != zip_bytes:
            zip_path.write_bytes(zip_bytes)

        sha = hashlib.sha256(zip_bytes).hexdigest()
        entry: dict[str, Any] = {
            "id": theme_id,
            "name": manifest["name"],
            "version": manifest["version"],
            "author": manifest.get("author", "第三方作者"),
            "description": manifest.get("description", ""),
            "downloadUrl": f"{raw_base}/dist/{zip_name}",
            "sha256": sha,
            "sizeBytes": len(zip_bytes),
        }
        if manifest.get("shortTag"):
            entry["shortTag"] = manifest["shortTag"]
        if manifest.get("preview"):
            entry["previewUrl"] = f"{raw_base}/themes/{theme_id}/{manifest['preview']}"
        if isinstance(manifest.get("bubble"), dict) and manifest["bubble"].get("id"):
            entry["bubbleId"] = manifest["bubble"]["id"]
        feed_entries.append(entry)

    bubble_entries: list[dict[str, Any]] = []
    for bubble_dir, meta, img_path in valid_bubbles:
        bid = meta["id"]
        img_rel = str(meta["image"]).strip()
        img_bytes = img_path.read_bytes()
        b_entry: dict[str, Any] = {
            "id": bid,
            "name": meta.get("name", bid),
            "version": meta.get("version", "1.0.0"),
            "author": meta.get("author", "zeewho-labs"),
            "description": meta.get("description", ""),
            "downloadUrl": f"{raw_base}/bubbles/{bid}/{img_rel}",
            "sha256": hashlib.sha256(img_bytes).hexdigest(),
            "sizeBytes": len(img_bytes),
            "titleColor": meta.get("titleColor", "#D2DCE8"),
            "bodyColor": meta.get("bodyColor", "#F7FAFF"),
            "backgroundOpacity": meta.get("backgroundOpacity", 0.92),
            "showProgressBar": meta.get("showProgressBar", True),
        }
        if meta.get("themeId"):
            b_entry["themeId"] = meta["themeId"]
        bubble_entries.append(b_entry)

    # 清理已删除主题对应的孤立 zip
    for old_zip in DIST_DIR.glob("*.zip"):
        if old_zip.name not in expected_zips:
            old_zip.unlink()
            print(f"[CLEAN] 移除已下线主题包: {old_zip.name}")

    feed = {
        "schemaVersion": 1,
        "name": "ZEEWHO 官方主题源",
        "description": "ZEEWHO Themes 车机投屏仪表官方与社区主题订阅源",
        "themes": feed_entries,
        "bubbles": bubble_entries,
    }
    FEED_PATH.write_text(json.dumps(feed, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    bubbles_feed = {
        "schemaVersion": 1,
        "name": "ZEEWHO 官方气泡源",
        "description": "ZEEWHO Themes 仪表通知点 9 图气泡订阅源（与官方主题配套）",
        "bubbles": bubble_entries,
    }
    BUBBLES_FEED_PATH.write_text(
        json.dumps(bubbles_feed, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"[OK] 已重建 dist/、feed.json 与 bubbles.json（共 {len(feed_entries)} 个主题、{len(bubble_entries)} 个气泡）。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
