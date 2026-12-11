#!/usr/bin/env python3
"""自动使用无头 Chromium + devkit/studio.html 渲染全部主题预览图并生成 preview.md。

用法:
  python3 devkit/render_previews.py
  python3 devkit/render_previews.py --only com.zeewho.style.hypermi
"""

from __future__ import annotations

import argparse
import base64
import http.server
import json
import mimetypes
import pathlib
import shutil
import socketserver
import sys
import threading
import urllib.parse
from typing import Any

DEVKIT_DIR = pathlib.Path(__file__).resolve().parent
REPO_ROOT = DEVKIT_DIR.parent
THEMES_DIR = REPO_ROOT / "themes"
DIST_DIR = REPO_ROOT / "dist"
FEED_PATH = REPO_ROOT / "feed.json"
PREVIEWS_DIR = REPO_ROOT / "previews"
PREVIEW_MD_PATH = REPO_ROOT / "preview.md"
STUDIO_HTML = DEVKIT_DIR / "studio.html"

sys.path.insert(0, str(DEVKIT_DIR))
import build_feed  # noqa: E402
import theme_cli  # noqa: E402

SCENARIOS: list[dict[str, Any]] = [
    {
        "key": "cruise",
        "title": "城市巡航（1024×600）",
        "width": 1024,
        "height": 600,
        "speed": 46,
        "powerW": 1350,
        "soc": 78,
        "voltage": 79.4,
        "gear": "D",
        "mode": "sport",
        "bleConnected": True,
        "navActive": False,
        "frames": 60,
    },
    {
        "key": "nav",
        "title": "导航分屏（1024×600）",
        "width": 1024,
        "height": 600,
        "speed": 42,
        "powerW": 1400,
        "soc": 82,
        "voltage": 80.1,
        "gear": "D",
        "mode": "sport",
        "bleConnected": True,
        "navActive": True,
        "redLightSec": 18,
        "greenLight": False,
        "frames": 60,
    },
    {
        "key": "boost",
        "title": "高功率加速（1024×600）",
        "width": 1024,
        "height": 600,
        "speed": 86,
        "powerW": 5400,
        "soc": 64,
        "voltage": 77.2,
        "gear": "D",
        "mode": "sport",
        "bleConnected": True,
        "navActive": False,
        "frames": 60,
    },
    {
        "key": "compact_regen",
        "title": "多屏自适配 · 动能回充（848×480）",
        "width": 848,
        "height": 480,
        "speed": 34,
        "powerW": -950,
        "soc": 71,
        "voltage": 78.6,
        "gear": "D",
        "mode": "sport",
        "bleConnected": True,
        "navActive": False,
        "frames": 60,
    },
]

TAG_LABELS = {
    "racing": "竞速",
    "mechanical": "机械",
    "scifi": "科幻",
    "minimal": "极简",
    "pixel": "像素",
    "navigation": "导航",
}


class ReusableTCPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def start_studio_server(state: dict[str, Any]) -> tuple[ReusableTCPServer, int]:
    class Handler(http.server.BaseHTTPRequestHandler):
        def log_message(self, format: str, *msg_args: Any) -> None:
            return

        def send_bytes(self, code: int, content_type: str, payload: bytes) -> None:
            self.send_response(code)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(payload)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(payload)

        def do_GET(self) -> None:
            parsed = urllib.parse.urlsplit(self.path)
            path = parsed.path
            theme_dir: pathlib.Path | None = state.get("theme_dir")

            if path in ("/", "/index.html"):
                self.send_bytes(200, "text/html; charset=utf-8", STUDIO_HTML.read_bytes())
                return

            if theme_dir is None:
                self.send_bytes(503, "text/plain; charset=utf-8", b"No active theme")
                return

            if path == "/api/meta":
                errors, warnings, summary = theme_cli.check_theme_dir(theme_dir)
                manifest = json.loads((theme_dir / "manifest.json").read_text(encoding="utf-8"))
                resp = {
                    "token": str(state.get("token", "0")),
                    "errors": errors,
                    "warnings": warnings,
                    "summary": summary,
                    "manifest": manifest,
                    "zipUrl": "",
                    "deepLink": "",
                }
                self.send_bytes(
                    200,
                    "application/json; charset=utf-8",
                    json.dumps(resp, ensure_ascii=False).encode("utf-8"),
                )
                return

            if path.startswith("/theme/"):
                rel = urllib.parse.unquote(path[len("/theme/"):])
                target = theme_cli.resolve_safe_rel(theme_dir, rel)
                if target is None or not target.is_file():
                    self.send_bytes(404, "text/plain; charset=utf-8", b"Not Found")
                    return
                mime, _ = mimetypes.guess_type(target.name)
                if target.suffix.lower() == ".js":
                    mime = "application/javascript; charset=utf-8"
                elif target.suffix.lower() == ".json":
                    mime = "application/json; charset=utf-8"
                self.send_bytes(
                    200,
                    mime or "application/octet-stream",
                    theme_cli.read_theme_file_bytes(theme_dir, rel, target),
                )
                return

            self.send_bytes(404, "text/plain; charset=utf-8", b"Not Found")

    httpd = ReusableTCPServer(("127.0.0.1", 0), Handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def decode_data_url_png(data_url: str) -> bytes:
    prefix = "data:image/png;base64,"
    if not data_url.startswith(prefix):
        raise ValueError("Canvas 未返回有效的 PNG data URL")
    return base64.b64decode(data_url[len(prefix):])


def write_if_changed(path: pathlib.Path, content: bytes) -> bool:
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.is_file() and path.read_bytes() == content:
        return False
    path.write_bytes(content)
    return True


def format_size(size_bytes: int | None) -> str:
    if size_bytes is None or size_bytes <= 0:
        return "-"
    if size_bytes >= 1024 * 1024:
        return f"{size_bytes / (1024 * 1024):.2f} MB"
    return f"{size_bytes / 1024:.1f} KB"


def escape_md_cell(text: str) -> str:
    return text.replace("|", "\\|").replace("\n", " ").strip()


def launch_chromium(playwright: Any) -> Any:
    launch_args = ["--no-sandbox", "--disable-dev-shm-usage"]
    attempts: list[dict[str, Any]] = [
        {"headless": True, "args": launch_args},
        {"headless": True, "channel": "chrome", "args": launch_args},
        {"headless": True, "channel": "msedge", "args": launch_args},
    ]
    last_exc: Exception | None = None
    for kwargs in attempts:
        try:
            return playwright.chromium.launch(**kwargs)
        except Exception as exc:
            last_exc = exc
    raise RuntimeError(
        "无法启动 Chromium/Chrome/Edge，请运行: python3 -m playwright install chromium"
    ) from last_exc


def render_all_themes(
    themes: list[tuple[pathlib.Path, dict[str, Any]]],
    previews_dir: pathlib.Path,
) -> dict[str, dict[str, pathlib.Path]]:
    try:
        from playwright.sync_api import sync_playwright
    except ImportError as exc:
        raise RuntimeError(
            "缺少 playwright 依赖，请先安装: pip install playwright && playwright install chromium"
        ) from exc

    server_state: dict[str, Any] = {"theme_dir": None, "token": 0}
    httpd, port = start_studio_server(server_state)
    rendered_map: dict[str, dict[str, pathlib.Path]] = {}

    try:
        with sync_playwright() as p:
            browser = launch_chromium(p)
            page = browser.new_page(viewport={"width": 1600, "height": 900})
            console_errors: list[str] = []
            page.on(
                "pageerror",
                lambda err: console_errors.append(f"pageerror: {err}"),
            )

            page.goto(f"http://127.0.0.1:{port}/?headless=1", wait_until="networkidle")
            page.wait_for_function("() => Boolean(window.__zeewhoStudio)")

            for idx, (theme_dir, manifest) in enumerate(themes, start=1):
                theme_id = manifest["id"]
                server_state["theme_dir"] = theme_dir
                server_state["token"] = f"{idx}-{theme_id}"
                console_errors.clear()

                load_res = page.evaluate("() => window.__zeewhoStudio.loadTheme()")
                if not load_res.get("ok"):
                    raise RuntimeError(f"{theme_id} 加载失败: {load_res.get('error')}")

                theme_out_dir = previews_dir / theme_id
                theme_out_dir.mkdir(parents=True, exist_ok=True)
                rendered_map[theme_id] = {}

                for sc in SCENARIOS:
                    res = page.evaluate("(opts) => window.__zeewhoStudio.renderScenario(opts)", sc)
                    if not res.get("ok"):
                        raise RuntimeError(f"{theme_id} 场景 {sc['key']} 渲染失败: {res.get('error')}")
                    if console_errors:
                        raise RuntimeError(f"{theme_id} 场景 {sc['key']} 运行时异常: {'; '.join(console_errors)}")

                    png_bytes = decode_data_url_png(res["dataUrl"])
                    out_file = theme_out_dir / f"{sc['key']}.png"
                    changed = write_if_changed(out_file, png_bytes)
                    rendered_map[theme_id][sc["key"]] = out_file
                    status = "updated" if changed else "unchanged"
                    print(f"[RENDER] {theme_id}/{sc['key']}.png ({sc['width']}x{sc['height']}, {len(png_bytes)} bytes, {status})")

            browser.close()
    finally:
        httpd.shutdown()
        httpd.server_close()

    return rendered_map


def load_feed_index() -> dict[str, dict[str, Any]]:
    if not FEED_PATH.is_file():
        return {}
    try:
        data = json.loads(FEED_PATH.read_text(encoding="utf-8"))
        return {item["id"]: item for item in data.get("themes", []) if isinstance(item, dict) and "id" in item}
    except Exception:
        return {}


def build_preview_markdown(
    themes: list[tuple[pathlib.Path, dict[str, Any]]],
    previews_dir: pathlib.Path,
    raw_base: str,
) -> str:
    feed_index = load_feed_index()
    raw_base = raw_base.rstrip("/")
    rel_previews = previews_dir.relative_to(REPO_ROOT).as_posix()

    lines: list[str] = [
        "# ZEEWHO Themes 主题预览画廊",
        "",
        "> 本页面与 `previews/` 下的多工况实机渲染图均由 GitHub Actions 通过 `devkit/studio.html` 无头渲染自动生成，请勿手动修改。",
        "",
        f"- 在线实时试驾：[ZEEWHO 仪表在线预览站点](https://zeewho-labs.github.io/themes/)",
        f"- 返回首页：[README.md](README.md)",
        f"- 官方订阅源：[`feed.json`]({raw_base}/feed.json)",
        f"- 当前收录主题：**{len(themes)}** 款",
        "",
        "## 主题总览",
        "",
        "| 主题 | 标签 | 版本 | 布局模式 | 导航支持 | 作者 | 下载包 |",
        "| --- | --- | :---: | :---: | :---: | --- | --- |",
    ]

    for theme_dir, manifest in themes:
        theme_id = manifest["id"]
        anchor = f"theme-{theme_id.replace('.', '-')}"
        name = escape_md_cell(manifest["name"])
        short_tag = escape_md_cell(manifest.get("shortTag") or "-")
        version = escape_md_cell(f"v{manifest['version']}")
        layout_mode = manifest.get("layoutMode", "fixed")
        caps = manifest.get("capabilities") or {}
        nav_text = "支持" if caps.get("supportsNavigation") else "-"
        author = escape_md_cell(manifest.get("author", "第三方作者"))
        zip_path = DIST_DIR / f"{theme_id}.zip"
        feed_item = feed_index.get(theme_id, {})
        size_bytes = feed_item.get("sizeBytes") or (zip_path.stat().st_size if zip_path.is_file() else None)
        dl_url = feed_item.get("downloadUrl") or f"{raw_base}/dist/{theme_id}.zip"
        dl_label = f"[ZIP ({format_size(size_bytes)})]({dl_url})"
        lines.append(
            f"| [{name}](#{anchor}) | `{short_tag}` | `{version}` | `{layout_mode}` | {nav_text} | {author} | {dl_label} |"
        )

    lines.append("")

    for theme_dir, manifest in themes:
        theme_id = manifest["id"]
        anchor = f"theme-{theme_id.replace('.', '-')}"
        name = manifest["name"]
        short_tag = manifest.get("shortTag")
        author = manifest.get("author", "第三方作者")
        author_url = manifest.get("authorUrl")
        author_md = f"[{author}]({author_url})" if author_url else author
        version = manifest["version"]
        layout_mode = manifest.get("layoutMode", "fixed")
        render_kind = "脚本主题 (`theme.js`)" if (theme_dir / "theme.js").is_file() else "声明式主题 (`layout.json`)"
        tags = manifest.get("tags") or []
        tag_items: list[str] = []
        if short_tag:
            tag_items.append(f"`{short_tag}`")
        for t in tags:
            label = TAG_LABELS.get(t, t)
            if label != short_tag:
                tag_items.append(f"`{label}`")
        tags_md = " ".join(tag_items) if tag_items else "`-`"
        caps = manifest.get("capabilities") or {}
        fps = caps.get("preferredFps", "-")
        feed_item = feed_index.get(theme_id, {})
        zip_path = DIST_DIR / f"{theme_id}.zip"
        size_bytes = feed_item.get("sizeBytes") or (zip_path.stat().st_size if zip_path.is_file() else None)
        dl_url = feed_item.get("downloadUrl") or f"{raw_base}/dist/{theme_id}.zip"

        lines.extend([
            "---",
            "",
            f'<a id="{anchor}"></a>',
            f"## {name}",
            "",
            f"- **ID**：`{theme_id}` ｜ **版本**：`v{version}` ｜ **作者**：{author_md}",
            f"- **类型**：{render_kind} ｜ **布局**：`{layout_mode}` ｜ **推荐帧率**：`{fps} FPS` ｜ **标签**：{tags_md}",
            f"- **源码与下载**：[查看源码](themes/{theme_id}/) ｜ [下载主题包（{format_size(size_bytes)}）]({dl_url})",
            "",
        ])

        desc = (manifest.get("description") or "").strip()
        if desc:
            lines.extend([f"> {desc}", ""])

        hero_sc = SCENARIOS[0]
        hero_rel = f"{rel_previews}/{theme_id}/{hero_sc['key']}.png"
        lines.extend([
            f"![{name} - {hero_sc['title']}]({hero_rel})",
            "",
        ])

        secondary = SCENARIOS[1:]
        headers = " | ".join(sc["title"] for sc in secondary)
        aligns = " | ".join(":---:" for _ in secondary)
        imgs = " | ".join(
            f"![{name} - {sc['title']}]({rel_previews}/{theme_id}/{sc['key']}.png)"
            for sc in secondary
        )
        lines.extend([
            f"| {headers} |",
            f"| {aligns} |",
            f"| {imgs} |",
            "",
        ])

        settings = manifest.get("settings") or []
        if settings:
            lines.extend([
                f"<details>",
                f"<summary>可调参数（{len(settings)} 项）</summary>",
                "",
                "| 参数名 | Key | 类型 | 默认值 |",
                "| --- | --- | :---: | --- |",
            ])
            for spec in settings:
                lbl = escape_md_cell(str(spec.get("label", "")))
                key = escape_md_cell(str(spec.get("key", "")))
                typ = escape_md_cell(str(spec.get("type", "")))
                default_val = escape_md_cell(json.dumps(spec.get("default"), ensure_ascii=False))
                lines.append(f"| {lbl} | `{key}` | `{typ}` | `{default_val}` |")
            lines.extend([
                "",
                "</details>",
                "",
            ])

    return "\n".join(lines).rstrip() + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description="渲染 ZEEWHO 主题多工况预览图并生成 preview.md")
    parser.add_argument("--raw-base", default=build_feed.RAW_BASE_URL, help="静态文件 Raw 基础 URL")
    parser.add_argument("--output-dir", default=str(PREVIEWS_DIR), help="渲染图输出目录（默认 previews/）")
    parser.add_argument("--markdown", default=str(PREVIEW_MD_PATH), help="生成的预览文档路径（默认 preview.md）")
    parser.add_argument("--only", help="仅渲染指定 theme id（调试用，不清理其他目录也不覆盖 preview.md）")
    args = parser.parse_args()

    valid_themes, errors = build_feed.discover_and_validate()
    if errors:
        for e in errors:
            print(f"[FAIL] {e}", file=sys.stderr)
        return 1

    valid_themes.sort(key=lambda item: (0 if item[1]["id"].startswith("com.zeewho.demo.") else 1, item[1]["id"]))

    previews_dir = pathlib.Path(args.output_dir).resolve()
    markdown_path = pathlib.Path(args.markdown).resolve()

    if args.only:
        targets = [item for item in valid_themes if item[1]["id"] == args.only]
        if not targets:
            print(f"[FAIL] 未找到主题: {args.only}", file=sys.stderr)
            return 1
        render_all_themes(targets, previews_dir)
        print(f"[OK] 已完成单主题渲染: {args.only}")
        return 0

    render_all_themes(valid_themes, previews_dir)

    expected_ids = {manifest["id"] for _, manifest in valid_themes}
    if previews_dir.is_dir():
        for child in sorted(previews_dir.iterdir()):
            if child.is_dir() and child.name not in expected_ids:
                shutil.rmtree(child)
                print(f"[CLEAN] 移除已下线主题预览目录: {child.name}")

    md_content = build_preview_markdown(valid_themes, previews_dir, args.raw_base)
    md_changed = write_if_changed(markdown_path, md_content.encode("utf-8"))
    print(f"[OK] 已生成 {markdown_path.name}（共 {len(valid_themes)} 个主题，{'updated' if md_changed else 'unchanged'}）。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
