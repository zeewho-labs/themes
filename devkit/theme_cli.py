#!/usr/bin/env python3
"""ZEEWHO Themes 外部主题开发辅助套件 CLI（零第三方依赖）。

用法:
  python3 tools/theme_devkit/theme_cli.py init <dir> --template script|declarative|depth-character
  python3 tools/theme_devkit/theme_cli.py check <dir>
  python3 tools/theme_devkit/theme_cli.py pack <dir> -o <out.zip> [--index <index.json>] [--download-url <url>]
  python3 tools/theme_devkit/theme_cli.py dev <dir> [--port 8765]
"""

from __future__ import annotations

import argparse
import hashlib
import http.server
import io
import json
import mimetypes
import os
import pathlib
import re
import shutil
import socket
import socketserver
import ssl
import subprocess
import sys
import urllib.parse
import zipfile
from typing import Any

DEVKIT_DIR = pathlib.Path(__file__).resolve().parent
TEMPLATES_DIR = DEVKIT_DIR / "templates"
SHARED_DIR = DEVKIT_DIR / "shared"
STUDIO_HTML = DEVKIT_DIR / "studio.html"
INCLUDE_PATTERN = re.compile(r"^[ \t]*//[ \t]*@include[ \t]+([A-Za-z0-9._/-]+)[ \t]*$")

SCHEMA_VERSION = 1
API_VERSION = 1
MAX_ARCHIVE_BYTES = 50 * 1024 * 1024
MAX_TOTAL_UNCOMPRESSED = 100 * 1024 * 1024
MAX_SINGLE_FILE = 40 * 1024 * 1024
MAX_ENTRY_COUNT = 200

ID_PATTERN = re.compile(r"^[a-z0-9][a-z0-9._-]{2,63}$")
VALID_TAGS = {"racing", "mechanical", "scifi", "minimal", "pixel", "navigation"}
VALID_SETTING_TYPES = {"color", "bool", "number", "text", "select"}
FORBIDDEN_JS_PATTERNS = [
    (re.compile(r"\bfetch\s*\("), "禁止调用网络 API fetch()"),
    (re.compile(r"\bXMLHttpRequest\b"), "禁止使用 XMLHttpRequest"),
    (re.compile(r"\bWebSocket\b"), "禁止使用 WebSocket"),
    (re.compile(r"\bsetTimeout\s*\("), "禁止使用 setTimeout()，请用 data.time.dt 驱动动画"),
    (re.compile(r"\bsetInterval\s*\("), "禁止使用 setInterval()，请用 data.time.dt 驱动动画"),
    (re.compile(r"\bdocument\s*\."), "JavaScriptCore 沙箱无 DOM，禁止访问 document"),
    (re.compile(r"\bwindow\s*\."), "JavaScriptCore 沙箱无 window 对象"),
]

ALREADY_COMPRESSED_EXTS = {
    ".png", ".jpg", ".jpeg", ".webp", ".gif", ".heic", ".mp4", ".mov", ".m4v", ".zip",
    ".mp3", ".m4a", ".ogg", ".aac"
}


def is_ignored_relpath(rel_parts: tuple[str, ...]) -> bool:
    if "__MACOSX" in rel_parts:
        return True
    for part in rel_parts:
        if part == ".DS_Store" or part.startswith("._") or part.startswith(".git"):
            return True
    return False


def resolve_safe_rel(base_dir: pathlib.Path, rel_str: str) -> pathlib.Path | None:
    s = rel_str.strip()
    if not s or s.startswith("/") or "\\" in s or "\0" in s:
        return None
    parts = [p for p in s.split("/") if p]
    if not parts or any(p in (".", "..") for p in parts):
        return None
    base_real = base_dir.resolve()
    cand = (base_real / pathlib.Path(*parts)).resolve()
    try:
        cand.relative_to(base_real)
    except ValueError:
        return None
    return cand


def resolve_shared_include(rel_str: str) -> pathlib.Path | None:
    s = rel_str.strip()
    if not s.startswith("shared/") or not s.endswith(".js"):
        return None
    return resolve_safe_rel(SHARED_DIR, s[len("shared/"):])


def resolve_theme_script(script_path: pathlib.Path) -> tuple[str, list[pathlib.Path]]:
    """展开 theme.js 中的 `// @include shared/<file>.js` 指令，返回 (展开后源码, 依赖路径列表)。"""
    emitted: set[pathlib.Path] = set()
    included_order: list[pathlib.Path] = []

    def expand_file(path: pathlib.Path, stack: list[pathlib.Path]) -> str:
        text = path.read_text(encoding="utf-8")
        out_lines: list[str] = []
        for lineno, raw_line in enumerate(text.splitlines(), start=1):
            m = INCLUDE_PATTERN.match(raw_line)
            if not m:
                out_lines.append(raw_line)
                continue
            target_spec = m.group(1)
            inc_path = resolve_shared_include(target_spec)
            if inc_path is None or not inc_path.is_file():
                raise ValueError(f"{path.name}:{lineno} 无效或缺失的 @include: {target_spec}")
            if inc_path in stack:
                chain = " -> ".join(p.name for p in [*stack, inc_path])
                raise ValueError(f"检测到循环 @include: {chain}")
            if inc_path in emitted:
                continue
            emitted.add(inc_path)
            included_order.append(inc_path)
            inc_body = expand_file(inc_path, [*stack, inc_path]).rstrip("\n")
            out_lines.append(f"// >>> @include {target_spec}")
            if inc_body:
                out_lines.append(inc_body)
            out_lines.append(f"// <<< @include {target_spec}")
        return "\n".join(out_lines) + ("\n" if text.endswith("\n") else "")

    resolved = expand_file(script_path.resolve(), [script_path.resolve()])
    return resolved, included_order


def read_theme_file_bytes(theme_dir: pathlib.Path, rel: str, full: pathlib.Path) -> bytes:
    if rel == "theme.js":
        resolved, _ = resolve_theme_script(full)
        return resolved.encode("utf-8")
    return full.read_bytes()


def collect_theme_files(theme_dir: pathlib.Path) -> list[tuple[str, pathlib.Path]]:
    base = theme_dir.resolve()
    items: list[tuple[str, pathlib.Path]] = []
    for root, dirs, files in os.walk(base):
        dirs[:] = sorted(d for d in dirs if not d.startswith(".") and d != "__MACOSX")
        for fname in sorted(files):
            full = pathlib.Path(root) / fname
            if full.is_symlink():
                continue
            rel = full.relative_to(base)
            if is_ignored_relpath(rel.parts):
                continue
            items.append((rel.as_posix(), full))
    return items


def check_theme_dir(theme_dir: pathlib.Path) -> tuple[list[str], list[str], dict[str, Any]]:
    """返回 (errors, warnings, summary)。"""
    errors: list[str] = []
    warnings: list[str] = []
    summary: dict[str, Any] = {}

    if not theme_dir.is_dir():
        return [f"目录不存在: {theme_dir}"], warnings, summary

    manifest_path = theme_dir / "manifest.json"
    if not manifest_path.is_file():
        return ["根目录缺少 manifest.json"], warnings, summary

    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    except Exception as exc:
        return [f"manifest.json JSON 解析失败: {exc}"], warnings, summary

    if not isinstance(manifest, dict):
        return ["manifest.json 根节点必须为对象"], warnings, summary

    if "engine" in manifest or "entry" in manifest:
        warnings.append("manifest.json 无需填写 engine / entry 字段，App 会按 theme.js / layout.json 自动识别")

    if manifest.get("schemaVersion") != SCHEMA_VERSION:
        errors.append(f"schemaVersion 必须为 {SCHEMA_VERSION}")

    min_api = manifest.get("minApiVersion", 1)
    if not isinstance(min_api, int) or min_api < 1 or min_api > API_VERSION:
        errors.append(f"minApiVersion 无效（当前支持 1..{API_VERSION}）")

    theme_id = manifest.get("id")
    if not isinstance(theme_id, str) or not ID_PATTERN.match(theme_id) or ".." in theme_id:
        errors.append(f"id 不合法（需匹配 ^[a-z0-9][a-z0-9._-]{{2,63}}$）: {theme_id!r}")

    name = manifest.get("name")
    if not isinstance(name, str) or not (1 <= len(name.strip()) <= 32):
        errors.append("name 必须为 1..32 字符的非空字符串")

    version = manifest.get("version")
    if not isinstance(version, str) or not version.strip():
        errors.append("version 必须为非空字符串")

    tags = manifest.get("tags", [])
    if not isinstance(tags, list) or any(t not in VALID_TAGS for t in tags):
        errors.append(f"tags 仅允许 {sorted(VALID_TAGS)}")

    layout_mode = manifest.get("layoutMode", "fixed")
    if layout_mode not in ("fixed", "responsive"):
        errors.append(f"layoutMode 必须为 fixed 或 responsive: {layout_mode!r}")

    capabilities = manifest.get("capabilities", {})
    if not isinstance(capabilities, dict):
        errors.append("capabilities 必须为对象")
    else:
        if "preferredFps" in capabilities:
            fps = capabilities["preferredFps"]
            if not isinstance(fps, int) or not 2 <= fps <= 120:
                errors.append(f"capabilities.preferredFps 必须为 2..120 的整数: {fps!r}")
        if "usesImu" in capabilities and not isinstance(capabilities["usesImu"], bool):
            errors.append(f"capabilities.usesImu 必须为布尔值: {capabilities['usesImu']!r}")

    preview = manifest.get("preview")
    if preview:
        p = resolve_safe_rel(theme_dir, str(preview))
        if p is None or not p.is_file():
            errors.append(f"preview 引用的文件不存在或不安全: {preview}")

    for font in manifest.get("fonts", []) or []:
        if not isinstance(font, dict) or not font.get("family") or not font.get("file"):
            errors.append(f"fonts 条目格式无效: {font}")
            continue
        fp = resolve_safe_rel(theme_dir, str(font["file"]))
        if fp is None or not fp.is_file():
            errors.append(f"字体文件不存在或不安全: {font['file']}")

    bubble = manifest.get("bubble")
    if bubble is not None:
        if not isinstance(bubble, dict) or not bubble.get("image"):
            errors.append(f"bubble 字段必须为包含 image 的对象: {bubble}")
        else:
            bp = resolve_safe_rel(theme_dir, str(bubble["image"]))
            if bp is None or not bp.is_file():
                errors.append(f"bubble.image 引用的文件不存在或不安全: {bubble['image']}")

    sounds = manifest.get("sounds")
    if sounds is not None:
        if not isinstance(sounds, dict):
            errors.append("sounds 字段必须为 key -> 相对路径 的对象")
        else:
            for skey, srel in sounds.items():
                if not isinstance(skey, str) or not skey.strip() or not isinstance(srel, str) or not srel.strip():
                    errors.append(f"sounds 条目格式无效: {skey!r}: {srel!r}")
                    continue
                sp = resolve_safe_rel(theme_dir, srel)
                if sp is None or not sp.is_file():
                    errors.append(f"sounds[{skey}] 引用的音频文件不存在或不安全: {srel}")

    settings = manifest.get("settings", []) or []
    if len(settings) > 12:
        errors.append("settings 最多允许 12 项")
    for spec in settings:
        if not isinstance(spec, dict):
            errors.append("settings 元素必须为对象")
            continue
        if spec.get("type") not in VALID_SETTING_TYPES:
            errors.append(f"settings[{spec.get('key')}] type 无效: {spec.get('type')}")
        if not spec.get("key") or not spec.get("label") or "default" not in spec:
            errors.append(f"settings 项缺少 key/label/default: {spec}")

    # 自动识别入口
    script_path = theme_dir / "theme.js"
    layout_path = theme_dir / "layout.json"
    has_script = script_path.is_file()
    has_layout = layout_path.is_file()
    if not has_script and not has_layout:
        errors.append("根目录必须至少包含 theme.js 或 layout.json 之一")

    expanded_script_bytes: bytes | None = None
    if has_script:
        try:
            src, _ = resolve_theme_script(script_path)
            expanded_script_bytes = src.encode("utf-8")
        except ValueError as exc:
            errors.append(f"theme.js 内联展开失败: {exc}")
            src = script_path.read_text(encoding="utf-8")
        if "ZeewhoTheme.register" not in src:
            errors.append("theme.js 未调用 ZeewhoTheme.register(...)")
        if "onRender" not in src:
            errors.append("theme.js 未实现 onRender(ctx, data, state)")
        for pat, msg in FORBIDDEN_JS_PATTERNS:
            if pat.search(src):
                errors.append(f"theme.js 沙箱检查失败: {msg}")

    if has_layout:
        try:
            layout = json.loads(layout_path.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"layout.json JSON 解析失败: {exc}")
        else:
            media = layout.get("media") if isinstance(layout, dict) else None
            if isinstance(media, dict):
                mfile = media.get("file")
                mkind = media.get("kind", "none")
                if mkind != "none" and mfile:
                    mp = resolve_safe_rel(theme_dir, str(mfile))
                    if mp is None or not mp.is_file():
                        errors.append(f"layout.json 引用的媒体文件不存在: {mfile}")

    files = collect_theme_files(theme_dir)
    if len(files) > MAX_ENTRY_COUNT:
        errors.append(f"文件总数 ({len(files)}) 超过上限 {MAX_ENTRY_COUNT}")
    total_bytes = 0
    for rel, full in files:
        size = len(expanded_script_bytes) if (rel == "theme.js" and expanded_script_bytes is not None) else full.stat().st_size
        if size > MAX_SINGLE_FILE:
            errors.append(f"单文件 {rel} 体积超过 {MAX_SINGLE_FILE // (1024*1024)} MB 上限")
        total_bytes += size
    if total_bytes > MAX_TOTAL_UNCOMPRESSED:
        errors.append(f"主题包总大小超过 {MAX_TOTAL_UNCOMPRESSED // (1024*1024)} MB 上限")

    summary = {
        "id": theme_id,
        "name": name,
        "version": version,
        "renderKind": "script" if has_script else "declarative",
        "hasScript": has_script,
        "hasLayout": has_layout,
        "fileCount": len(files),
        "totalBytes": total_bytes,
    }
    return errors, warnings, summary


def build_zip_bytes(theme_dir: pathlib.Path) -> bytes:
    buf = io.BytesIO()
    files = collect_theme_files(theme_dir)
    with zipfile.ZipFile(buf, "w") as zf:
        for rel, full in files:
            ext = full.suffix.lower()
            comp = zipfile.ZIP_STORED if ext in ALREADY_COMPRESSED_EXTS else zipfile.ZIP_DEFLATED
            zf.writestr(
                zipfile.ZipInfo(rel),
                read_theme_file_bytes(theme_dir, rel, full),
                compress_type=comp,
            )
    return buf.getvalue()


def cmd_init(args: argparse.Namespace) -> int:
    target = pathlib.Path(args.dir).resolve()
    template_map = {
        "script": "script-starter",
        "declarative": "declarative-starter",
        "depth-character": "depth-character-starter",
    }
    template_name = template_map.get(args.template, "script-starter")
    src_dir = TEMPLATES_DIR / template_name
    if not src_dir.is_dir():
        print(f"[ERROR] 模板目录缺失: {src_dir}", file=sys.stderr)
        return 1
    if target.exists() and any(target.iterdir()):
        print(f"[ERROR] 目标目录非空: {target}", file=sys.stderr)
        return 1
    shutil.copytree(src_dir, target, dirs_exist_ok=True)

    # 覆盖 id / name（如用户指定）
    manifest_path = target / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    if args.id:
        manifest["id"] = args.id.strip().lower()
    if args.name:
        manifest["name"] = args.name.strip()
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # 拷贝类型声明方便独立目录开发补全
    if args.template == "script":
        dts_src = DEVKIT_DIR / "types" / "zeewho-theme.d.ts"
        if dts_src.is_file():
            shutil.copy2(dts_src, target / "zeewho-theme.d.ts")
            js_path = target / "theme.js"
            js_text = js_path.read_text(encoding="utf-8")
            js_text = js_text.replace("../../types/zeewho-theme.d.ts", "./zeewho-theme.d.ts")
            js_path.write_text(js_text, encoding="utf-8")

    print(f"[OK] 已创建 {args.template} 主题模板: {target}")
    print(f"下一步运行预览: python3 tools/theme_devkit/theme_cli.py dev {target}")
    return 0


def cmd_check(args: argparse.Namespace) -> int:
    theme_dir = pathlib.Path(args.dir).resolve()
    errors, warnings, summary = check_theme_dir(theme_dir)
    for w in warnings:
        print(f"[WARN] {w}")
    if errors:
        for e in errors:
            print(f"[FAIL] {e}", file=sys.stderr)
        return 1
    print(
        f"[PASS] {summary['name']} ({summary['id']} v{summary['version']}) "
        f"kind={summary['renderKind']} files={summary['fileCount']} bytes={summary['totalBytes']}"
    )
    return 0


def cmd_pack(args: argparse.Namespace) -> int:
    theme_dir = pathlib.Path(args.dir).resolve()
    errors, warnings, summary = check_theme_dir(theme_dir)
    for w in warnings:
        print(f"[WARN] {w}")
    if errors:
        for e in errors:
            print(f"[FAIL] {e}", file=sys.stderr)
        return 1

    zip_bytes = build_zip_bytes(theme_dir)
    if len(zip_bytes) > MAX_ARCHIVE_BYTES:
        print(f"[FAIL] 压缩包大小超过 {MAX_ARCHIVE_BYTES // (1024*1024)} MB 上限", file=sys.stderr)
        return 1

    out_path = pathlib.Path(args.output).resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(zip_bytes)
    sha = hashlib.sha256(zip_bytes).hexdigest()
    print(f"[OK] 已生成主题包: {out_path} ({len(zip_bytes)} bytes, sha256={sha[:16]}...)")

    if args.index:
        index_path = pathlib.Path(args.index).resolve()
        index_path.parent.mkdir(parents=True, exist_ok=True)
        index_obj = {
            "id": summary["id"],
            "name": summary["name"],
            "version": summary["version"],
            "downloadUrl": args.download_url or out_path.name,
            "sha256": sha,
            "size": len(zip_bytes),
        }
        index_path.write_text(json.dumps(index_obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"[OK] 已生成索引清单: {index_path}")
    return 0


def detect_lan_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except Exception:
        return "127.0.0.1"


def compute_dir_mtime_token(theme_dir: pathlib.Path) -> str:
    latest = 0.0
    count = 0
    for _, full in collect_theme_files(theme_dir):
        count += 1
        st = full.stat()
        if st.st_mtime > latest:
            latest = st.st_mtime
    script_path = theme_dir / "theme.js"
    if script_path.is_file():
        try:
            _, included = resolve_theme_script(script_path)
            for inc in included:
                count += 1
                st = inc.stat()
                if st.st_mtime > latest:
                    latest = st.st_mtime
        except ValueError:
            pass
    return f"{count}:{latest:.3f}"


def _collect_local_san_ips(lan_ip: str) -> list[str]:
    ips = ["127.0.0.1"]
    if lan_ip and lan_ip not in ips:
        ips.append(lan_ip)
    try:
        out = subprocess.check_output(["ifconfig"], text=True, stderr=subprocess.DEVNULL, timeout=3)
        for m in re.finditer(r"\binet\s+(\d{1,3}(?:\.\d{1,3}){3})\b", out):
            ip = m.group(1)
            if ip not in ips and not ip.startswith("169.254."):
                ips.append(ip)
    except Exception:
        pass
    return ips


def _ensure_dev_tls_cert(lan_ip: str, cert_arg: str | None, key_arg: str | None) -> tuple[pathlib.Path, pathlib.Path]:
    if cert_arg and key_arg:
        cert_p = pathlib.Path(cert_arg).expanduser().resolve()
        key_p = pathlib.Path(key_arg).expanduser().resolve()
        if not cert_p.is_file() or not key_p.is_file():
            raise RuntimeError(f"证书或私钥文件不存在: {cert_p}, {key_p}")
        return cert_p, key_p

    openssl = shutil.which("openssl")
    if not openssl:
        raise RuntimeError("未找到 openssl，无法自动生成本地 HTTPS 证书（可改用 --cert 与 --key 指定）")

    cert_dir = pathlib.Path.home() / ".zeewho-dev-tls"
    cert_dir.mkdir(parents=True, exist_ok=True)
    ips = _collect_local_san_ips(lan_ip)
    san_text = ",".join(["DNS:localhost"] + [f"IP:{ip}" for ip in ips])
    san_file = cert_dir / "san.txt"
    cert_p = cert_dir / "dev-cert.pem"
    key_p = cert_dir / "dev-key.pem"

    need_gen = not (cert_p.is_file() and key_p.is_file() and san_file.is_file())
    if not need_gen:
        try:
            need_gen = san_file.read_text(encoding="utf-8").strip() != san_text
        except OSError:
            need_gen = True

    if need_gen:
        cn = ips[1] if len(ips) > 1 else "localhost"
        cmd = [
            openssl, "req", "-x509", "-newkey", "rsa:2048", "-nodes",
            "-keyout", str(key_p), "-out", str(cert_p),
            "-days", "365",
            "-subj", f"/CN={cn}",
            "-addext", f"subjectAltName={san_text}",
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=15)
        if res.returncode != 0:
            raise RuntimeError(f"生成本地 HTTPS 证书失败: {res.stderr.strip()}")
        try:
            os.chmod(key_p, 0o600)
        except OSError:
            pass
        san_file.write_text(san_text, encoding="utf-8")
    return cert_p, key_p


def cmd_dev(args: argparse.Namespace) -> int:
    default_dir = pathlib.Path(args.dir).resolve()
    if not default_dir.is_dir():
        print(f"[ERROR] 目录不存在: {default_dir}", file=sys.stderr)
        return 1

    # 仅显式开启时共享同级主题，不把任意目录作为路由参数。
    themes: dict[str, str] = {}
    if args.all_themes:
        for folder in sorted(default_dir.parent.iterdir()):
            if folder.is_symlink() or not ID_PATTERN.fullmatch(folder.name):
                continue
            manifest_path = folder / "manifest.json"
            if not manifest_path.is_file() or manifest_path.is_symlink():
                continue
            try:
                manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            except (OSError, ValueError):
                continue
            if isinstance(manifest, dict) and manifest.get("id") == folder.name:
                themes[folder.name] = manifest.get("name") or folder.name

    lan_ip = detect_lan_ip()
    port = args.port
    use_https = bool(getattr(args, "https", False) or (getattr(args, "cert", None) and getattr(args, "key", None)))
    scheme = "https" if use_https else "http"
    ssl_ctx: ssl.SSLContext | None = None
    if use_https:
        try:
            cert_p, key_p = _ensure_dev_tls_cert(lan_ip, getattr(args, "cert", None), getattr(args, "key", None))
            ssl_ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
            ssl_ctx.load_cert_chain(certfile=str(cert_p), keyfile=str(key_p))
        except Exception as exc:
            print(f"[ERROR] 启用 HTTPS 失败: {exc}", file=sys.stderr)
            return 1

    class ReusableTCPServer(socketserver.ThreadingTCPServer):
        allow_reuse_address = True

        def handle_error(self, request: Any, client_address: Any) -> None:
            exc = sys.exc_info()[1]
            if isinstance(exc, (ssl.SSLError, BrokenPipeError, ConnectionResetError)):
                return
            super().handle_error(request, client_address)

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
            theme_dir = default_dir
            prefix = ""
            # 每个预览页有独立的资源路径，手机与电脑切换互不影响。
            if path.startswith("/themes/"):
                theme_id, sep, rest = path[len("/themes/"):].partition("/")
                if not sep or theme_id not in themes:
                    self.send_error(404)
                    return
                theme_dir = default_dir.parent / theme_id
                prefix = f"/themes/{theme_id}"
                path = "/" + rest

            if path in ("/", "/index.html"):
                self.send_bytes(200, "text/html; charset=utf-8", STUDIO_HTML.read_bytes())
                return

            if path.startswith("/shared/"):
                rel = urllib.parse.unquote(path.lstrip("/"))
                target = resolve_shared_include(rel)
                if target is None or not target.is_file():
                    self.send_bytes(404, "text/plain; charset=utf-8", b"Not Found")
                    return
                self.send_bytes(200, "application/javascript; charset=utf-8", target.read_bytes())
                return

            if path == "/api/meta":
                errors, warnings, summary = check_theme_dir(theme_dir)
                zip_url = f"{scheme}://{lan_ip}:{port}{prefix}/theme.zip"
                deep_link = "zeewho://theme/import?url=" + urllib.parse.quote(zip_url, safe="")
                manifest = {}
                mpath = theme_dir / "manifest.json"
                if mpath.is_file():
                    try:
                        manifest = json.loads(mpath.read_text(encoding="utf-8"))
                    except Exception:
                        manifest = {}
                resp = {
                    "token": compute_dir_mtime_token(theme_dir),
                    "themes": themes,
                    "errors": errors,
                    "warnings": warnings,
                    "summary": summary,
                    "manifest": manifest,
                    "zipUrl": zip_url,
                    "deepLink": deep_link,
                }
                self.send_bytes(200, "application/json; charset=utf-8", json.dumps(resp, ensure_ascii=False).encode("utf-8"))
                return

            if path == "/theme.zip":
                errors, _, _ = check_theme_dir(theme_dir)
                if errors:
                    self.send_bytes(400, "text/plain; charset=utf-8", "\n".join(errors).encode("utf-8"))
                    return
                data = build_zip_bytes(theme_dir)
                self.send_bytes(200, "application/zip", data)
                return

            if path.startswith("/theme/"):
                rel = urllib.parse.unquote(path[len("/theme/"):])
                target = resolve_safe_rel(theme_dir, rel)
                if target is None or not target.is_file():
                    self.send_bytes(404, "text/plain; charset=utf-8", b"Not Found")
                    return
                mime, _ = mimetypes.guess_type(target.name)
                if target.suffix.lower() == ".js":
                    mime = "application/javascript; charset=utf-8"
                elif target.suffix.lower() == ".json":
                    mime = "application/json; charset=utf-8"
                try:
                    payload = read_theme_file_bytes(theme_dir, rel, target)
                except ValueError as exc:
                    self.send_bytes(500, "text/plain; charset=utf-8", str(exc).encode("utf-8"))
                    return
                self.send_bytes(200, mime or "application/octet-stream", payload)
                return

            self.send_bytes(404, "text/plain; charset=utf-8", b"Not Found")

    zip_url = f"{scheme}://{lan_ip}:{port}/theme.zip"
    deep_link = "zeewho://theme/import?url=" + urllib.parse.quote(zip_url, safe="")
    print("== ZEEWHO Theme Studio Dev Server ==")
    print(f"主题目录:   {default_dir}")
    print(f"浏览器预览: {scheme}://127.0.0.1:{port}/")
    if use_https:
        for ip in _collect_local_san_ips(lan_ip):
            if ip != "127.0.0.1" and not ip.startswith("198.18."):
                print(f"局域网预览: https://{ip}:{port}/")
        print(f"TLS 证书:   {cert_p} (自签开发证书，手机首次打开点继续访问即可)")
    print(f"局域网 ZIP: {zip_url}")
    print(f"真机导入链: {deep_link}")
    print("按 Ctrl+C 停止服务。")

    with ReusableTCPServer(("0.0.0.0", port), Handler) as httpd:
        if ssl_ctx is not None:
            httpd.socket = ssl_ctx.wrap_socket(httpd.socket, server_side=True)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n已停止预览服务。")
    return 0


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="ZEEWHO Themes 外部主题开发辅助套件 CLI")
    sub = p.add_subparsers(dest="cmd", required=True)

    p_init = sub.add_parser("init", help="创建主题模板目录")
    p_init.add_argument("dir", help="目标目录")
    p_init.add_argument("--template", choices=["script", "declarative", "depth-character"], default="script")
    p_init.add_argument("--id", help="自定义 manifest.id")
    p_init.add_argument("--name", help="自定义 manifest.name")
    p_init.set_defaults(func=cmd_init)

    p_check = sub.add_parser("check", help="校验主题包目录结构、manifest 与脚本规范")
    p_check.add_argument("dir", help="主题目录")
    p_check.set_defaults(func=cmd_check)

    p_pack = sub.add_parser("pack", help="打包干净的标准 .zip 主题包")
    p_pack.add_argument("dir", help="主题目录")
    p_pack.add_argument("-o", "--output", required=True, help="输出 .zip 路径")
    p_pack.add_argument("--index", help="可选：同时输出带 sha256 的索引 .json 路径")
    p_pack.add_argument("--download-url", help="写入索引 .json 的 downloadUrl")
    p_pack.set_defaults(func=cmd_pack)

    p_dev = sub.add_parser("dev", help="启动浏览器实时预览工作台与局域网真机导入服务")
    p_dev.add_argument("dir", help="主题目录")
    p_dev.add_argument("--port", type=int, default=8765)
    p_dev.add_argument("--https", action="store_true", help="自动生成本地自签 TLS 证书并启用 HTTPS（便于手机端授权陀螺仪）")
    p_dev.add_argument("--cert", help="可选：自定义 TLS 证书路径 (.pem)")
    p_dev.add_argument("--key", help="可选：自定义 TLS 私钥路径 (.pem)")
    p_dev.add_argument("--all-themes", action="store_true", help="允许局域网预览和切换同级目录中的全部主题")
    p_dev.set_defaults(func=cmd_dev)

    return p


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    return int(args.func(args))


if __name__ == "__main__":
    raise SystemExit(main())
