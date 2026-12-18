#!/usr/bin/env python3
"""为 ZEEWHO Themes 仓库生成全部主题专属标准 Android `.9.png` 气泡皮肤。

输出：
1. 顶层 `bubbles/<bubble-id>/bubble.json` + `bubble.9.png`（供 App 气泡订阅使用）
2. 对应主题目录 `themes/<theme-id>/bubble/bubble.9.png` 并在 `manifest.json` 写入 `bubble` 字段
"""

from __future__ import annotations

import json
import pathlib
from dataclasses import dataclass
from typing import Callable

from PIL import Image, ImageDraw

DEVKIT_DIR = pathlib.Path(__file__).resolve().parent
REPO_ROOT = DEVKIT_DIR.parent
THEMES_DIR = REPO_ROOT / "themes"
BUBBLES_DIR = REPO_ROOT / "bubbles"

INNER_W = 180
INNER_H = 96
SUPERSAMPLE = 4


@dataclass(frozen=True)
class BubbleSpec:
    bubble_id: str
    theme_id: str
    name: str
    description: str
    title_color: str
    body_color: str
    bg_opacity: float
    # Stretch rect in inner 180x96 coords: (x0, y0, x1, y1)
    stretch: tuple[int, int, int, int]
    # Content padding rect in inner 180x96 coords: (x0, y0, x1, y1)
    content: tuple[int, int, int, int]
    style_kind: str
    palette: dict[str, tuple[int, int, int, int]]


def _lerp_color(c0: tuple[int, int, int, int], c1: tuple[int, int, int, int], t: float) -> tuple[int, int, int, int]:
    return tuple(int(round(a + (b - a) * t)) for a, b in zip(c0, c1))  # type: ignore[return-value]


def _make_vertical_gradient(w: int, h: int, top: tuple[int, int, int, int], bottom: tuple[int, int, int, int]) -> Image.Image:
    grad = Image.new("RGBA", (1, h))
    px = grad.load()
    for y in range(h):
        t = y / max(1, h - 1)
        px[0, y] = _lerp_color(top, bottom, t)
    return grad.resize((w, h), Image.Resampling.BILINEAR)


def _draw_chamfer_polygon(x0: float, y0: float, x1: float, y1: float, cut_tl: float, cut_tr: float, cut_br: float, cut_bl: float) -> list[tuple[float, float]]:
    return [
        (x0 + cut_tl, y0),
        (x1 - cut_tr, y0),
        (x1, y0 + cut_tr),
        (x1, y1 - cut_br),
        (x1 - cut_br, y1),
        (x0 + cut_bl, y1),
        (x0, y1 - cut_bl),
        (x0, y0 + cut_tl),
    ]


def _render_bubble_art(spec: BubbleSpec) -> Image.Image:
    S = SUPERSAMPLE
    w, h = INNER_W * S, INNER_H * S
    canvas = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    pal = spec.palette

    if spec.style_kind == "qq_tail":
        # 圆润 QQ 聊天气泡（左侧柔和尖角尾翼 + 渐变填充 + 双层描边）
        mask = Image.new("L", (w, h), 0)
        md = ImageDraw.Draw(mask)
        bx0, by0, bx1, by1 = 15 * S, 5 * S, (INNER_W - 5) * S, (INNER_H - 6) * S
        r = 24 * S
        md.rounded_rectangle([bx0, by0, bx1, by1], radius=r, fill=255)
        cy = (by0 + by1) // 2
        md.polygon(
            [
                (bx0 + 6 * S, cy - 10 * S),
                (3 * S, cy + 5 * S),
                (bx0 + 10 * S, cy + 12 * S),
            ],
            fill=255,
        )
        grad = _make_vertical_gradient(w, h, pal["bg_top"], pal["bg_bot"])
        canvas.paste(grad, (0, 0), mask)

        draw = ImageDraw.Draw(canvas)
        # 顶部柔光高光带
        draw.rounded_rectangle(
            [bx0 + 18 * S, by0 + 4 * S, bx1 - 18 * S, by0 + 13 * S],
            radius=5 * S,
            fill=pal["highlight"],
        )
        # 双层精致边框
        draw.rounded_rectangle(
            [bx0, by0, bx1, by1],
            radius=r,
            outline=pal["border"],
            width=int(2.4 * S),
        )
        draw.rounded_rectangle(
            [bx0 + 4 * S, by0 + 4 * S, bx1 - 4 * S, by1 - 4 * S],
            radius=max(6 * S, r - 4 * S),
            outline=pal["inner_border"],
            width=int(1.1 * S),
        )
        # 左侧尾翼外轮廓补色
        draw.line(
            [
                (bx0 + 1 * S, cy - 8 * S),
                (3 * S, cy + 5 * S),
                (bx0 + 5 * S, cy + 12 * S),
            ],
            fill=pal["border"],
            width=int(2.2 * S),
            joint="curve",
        )
    elif spec.style_kind == "chamfer":
        # 机甲/竞速斜切角座舱气泡（适用于 EVA-01 / AKIRA-88 / KTM-H88 / LIGHT-RUSH / PICCOLO）
        x0, y0, x1, y1 = 5 * S, 5 * S, (INNER_W - 5) * S, (INNER_H - 5) * S
        poly = _draw_chamfer_polygon(x0, y0, x1, y1, 16 * S, 8 * S, 16 * S, 8 * S)
        mask = Image.new("L", (w, h), 0)
        ImageDraw.Draw(mask).polygon(poly, fill=255)
        grad = _make_vertical_gradient(w, h, pal["bg_top"], pal["bg_bot"])
        canvas.paste(grad, (0, 0), mask)

        draw = ImageDraw.Draw(canvas)
        # 内细框
        inner_poly = _draw_chamfer_polygon(
            x0 + 4 * S, y0 + 4 * S, x1 - 4 * S, y1 - 4 * S,
            13 * S, 6 * S, 13 * S, 6 * S,
        )
        draw.polygon(inner_poly, outline=pal["inner_border"], width=int(1.0 * S))
        # 主边框
        draw.polygon(poly, outline=pal["border"], width=int(2.1 * S))

        # 左上 & 右下主题光轨/折角强化
        accent = pal["accent"]
        draw.line(
            [
                (x0 + 34 * S, y0),
                (x0 + 16 * S, y0),
                (x0, y0 + 16 * S),
                (x0, y0 + 30 * S),
            ],
            fill=accent,
            width=int(3.4 * S),
        )
        draw.line(
            [
                (x1 - 34 * S, y1),
                (x1 - 16 * S, y1),
                (x1, y1 - 16 * S),
                (x1, y1 - 30 * S),
            ],
            fill=accent,
            width=int(3.4 * S),
        )
        # 顶部流光细带（避开中间拉伸端点变形，保持水平平直）
        draw.rectangle(
            [x0 + 44 * S, y0 + 2 * S, x1 - 24 * S, y0 + 5 * S],
            fill=pal["highlight"],
        )
    elif spec.style_kind == "flipnote_comic":
        # Flipnote 复古波普漫画硬边阴影 + 1-bit 网点角标 + 三色像素顶条气泡
        x0, y0, x1, y1 = 5 * S, 5 * S, (INNER_W - 9) * S, (INNER_H - 9) * S
        r = 10 * S
        off = 4 * S

        draw = ImageDraw.Draw(canvas)
        # 1) 硬边偏移波普粉阴影
        draw.rounded_rectangle(
            [x0 + off, y0 + off, x1 + off, y1 + off],
            radius=r,
            fill=pal["shadow"],
        )

        # 2) 主体深墨渐变填充
        mask = Image.new("L", (w, h), 0)
        ImageDraw.Draw(mask).rounded_rectangle([x0, y0, x1, y1], radius=r, fill=255)
        grad = _make_vertical_gradient(w, h, pal["bg_top"], pal["bg_bot"])
        canvas.paste(grad, (0, 0), mask)

        # 3) 内部 1-bit 棋盘网点角标（仅置于左右非拉伸区，保证 .9.png 拉伸不变形）
        dither_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        dd = ImageDraw.Draw(dither_layer)
        dot_step = 4 * S
        dot_sz = 2 * S
        dot_col = pal["dither"]
        for gy in range(y0 + 8 * S, y1 - 6 * S, dot_step):
            row_idx = (gy - y0) // dot_step
            # 左下角落网点带
            for gx in range(x0 + 6 * S, x0 + 44 * S, dot_step):
                col_idx = (gx - x0) // dot_step
                if (row_idx + col_idx) % 2 == 0 and (gx - x0) + (y1 - gy) < 46 * S:
                    dd.rectangle([gx, gy, gx + dot_sz, gy + dot_sz], fill=dot_col)
            # 右上角落网点带
            for gx in range(x1 - 44 * S, x1 - 6 * S, dot_step):
                col_idx = (gx - x0) // dot_step
                if (row_idx + col_idx) % 2 == 0 and (x1 - gx) + (gy - y0) < 46 * S:
                    dd.rectangle([gx, gy, gx + dot_sz, gy + dot_sz], fill=dot_col)
        d_alpha = dither_layer.getchannel("A")
        d_clipped = Image.new("L", (w, h), 0)
        d_clipped.paste(d_alpha, (0, 0), mask)
        dither_layer.putalpha(d_clipped)
        canvas = Image.alpha_composite(canvas, dither_layer)

        # 4) 顶部漫画强调色条（跨全宽平直无突变，安全适配水平拉伸）
        bar_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        bd = ImageDraw.Draw(bar_layer)
        bar_h = 5 * S
        bd.rectangle([x0, y0, x1, y0 + bar_h], fill=pal["accent"])
        # 左右两端点缀明黄与电光青像素色块（严格位于非拉伸区）
        bd.rectangle([x0, y0, x0 + 40 * S, y0 + bar_h], fill=pal["accent2"])
        bd.rectangle([x1 - 40 * S, y0, x1, y0 + bar_h], fill=pal["accent3"])
        b_alpha = bar_layer.getchannel("A")
        b_clipped = Image.new("L", (w, h), 0)
        b_clipped.paste(b_alpha, (0, 0), mask)
        bar_layer.putalpha(b_clipped)
        canvas = Image.alpha_composite(canvas, bar_layer)

        draw = ImageDraw.Draw(canvas)
        # 5) 左上角迷你闪电小狗双耳像素微标（严格位于非拉伸角区）
        ex, ey = x0 + 14 * S, y0 + 16 * S
        draw.polygon(
            [
                (ex - 4 * S, ey + 2 * S),
                (ex - 1 * S, ey - 5 * S),
                (ex + 2 * S, ey - 1 * S),
                (ex + 5 * S, ey - 4 * S),
                (ex + 7 * S, ey + 2 * S),
            ],
            fill=pal["accent"],
        )

        # 6) 粗白墨漫画主边框
        draw.rounded_rectangle(
            [x0, y0, x1, y1],
            radius=r,
            outline=pal["border"],
            width=int(2.4 * S),
        )
    elif spec.style_kind == "sacred_wings":
        # 天使兽神圣圣殿切角双框 + 鎏金圣羽角饰 + 希望徽章八芒微星气泡
        x0, y0, x1, y1 = 5 * S, 5 * S, (INNER_W - 5) * S, (INNER_H - 5) * S
        poly = _draw_chamfer_polygon(x0, y0, x1, y1, 16 * S, 16 * S, 12 * S, 12 * S)
        mask = Image.new("L", (w, h), 0)
        ImageDraw.Draw(mask).polygon(poly, fill=255)
        grad = _make_vertical_gradient(w, h, pal["bg_top"], pal["bg_bot"])
        canvas.paste(grad, (0, 0), mask)

        # 顶部圣光金线与天蓝圣带柔辉（平直横跨拉伸区，保证拉伸不变形）
        glow_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        gd = ImageDraw.Draw(glow_layer)
        gd.rectangle([x0 + 28 * S, y0 + 2 * S, x1 - 28 * S, y0 + 6 * S], fill=pal["highlight"])
        gd.rectangle([x0 + 36 * S, y1 - 5 * S, x1 - 36 * S, y1 - 2 * S], fill=pal["ribbon"])
        g_alpha = glow_layer.getchannel("A")
        g_clipped = Image.new("L", (w, h), 0)
        g_clipped.paste(g_alpha, (0, 0), mask)
        glow_layer.putalpha(g_clipped)
        canvas = Image.alpha_composite(canvas, glow_layer)

        draw = ImageDraw.Draw(canvas)
        inner_poly = _draw_chamfer_polygon(
            x0 + 4 * S, y0 + 4 * S, x1 - 4 * S, y1 - 4 * S,
            13 * S, 13 * S, 9 * S, 9 * S,
        )
        draw.polygon(inner_poly, outline=pal["inner_border"], width=int(1.1 * S))
        draw.polygon(poly, outline=pal["border"], width=int(2.1 * S))

        # 左右上角对称洁白鎏金小羽翼角饰（严格位于非拉伸角区）
        draw.polygon(
            [(x0 + 6 * S, y0 + 20 * S), (x0 + 18 * S, y0 + 7 * S), (x0 + 30 * S, y0 + 7 * S), (x0 + 14 * S, y0 + 20 * S)],
            fill=pal["feather"],
        )
        draw.polygon(
            [(x1 - 6 * S, y0 + 20 * S), (x1 - 18 * S, y0 + 7 * S), (x1 - 30 * S, y0 + 7 * S), (x1 - 14 * S, y0 + 20 * S)],
            fill=pal["feather"],
        )

        # 左下角迷你希望八芒微星（严格位于非拉伸角区）
        cx, cy = x0 + 14 * S, y1 - 14 * S
        r_out, r_in = 5.5 * S, 2.2 * S
        star_pts = []
        import math
        for i in range(8):
            ang = i * math.pi / 4.0
            rr = r_out if i % 2 == 0 else r_in
            star_pts.append((cx + math.cos(ang) * rr, cy + math.sin(ang) * rr))
        draw.polygon(star_pts, fill=pal["accent"])
    else:
        # 奢华圆润双框/星环光带气泡（适用于 HYPERMI / LEXUS-IS / LI-HALO / LUNE）
        x0, y0, x1, y1 = 5 * S, 5 * S, (INNER_W - 5) * S, (INNER_H - 6) * S
        r = 22 * S
        mask = Image.new("L", (w, h), 0)
        ImageDraw.Draw(mask).rounded_rectangle([x0, y0, x1, y1], radius=r, fill=255)
        grad = _make_vertical_gradient(w, h, pal["bg_top"], pal["bg_bot"])
        canvas.paste(grad, (0, 0), mask)

        draw = ImageDraw.Draw(canvas)
        # 顶部星环/流光高光横带
        draw.rounded_rectangle(
            [x0 + 24 * S, y0 + 3 * S, x1 - 24 * S, y0 + 8 * S],
            radius=3 * S,
            fill=pal["highlight"],
        )
        # 内层装饰细边
        draw.rounded_rectangle(
            [x0 + 4 * S, y0 + 4 * S, x1 - 4 * S, y1 - 4 * S],
            radius=max(6 * S, r - 4 * S),
            outline=pal["inner_border"],
            width=int(1.0 * S),
        )
        # 外层主描边
        draw.rounded_rectangle(
            [x0, y0, x1, y1],
            radius=r,
            outline=pal["border"],
            width=int(2.2 * S),
        )
        # 左右对称微发光菱形/端标
        cy = (y0 + y1) // 2
        for lx in (x0 + 9 * S, x1 - 9 * S):
            draw.polygon(
                [(lx, cy - 4 * S), (lx + 3 * S, cy), (lx, cy + 4 * S), (lx - 3 * S, cy)],
                fill=pal["accent"],
            )

    return canvas.resize((INNER_W, INNER_H), Image.Resampling.LANCZOS)


def wrap_as_nine_patch(inner: Image.Image, stretch: tuple[int, int, int, int], content: tuple[int, int, int, int]) -> Image.Image:
    """为 inner (180x96) 包裹严格符合 Android `.9.png` 标准的 1px 黑边标记框 -> (182x98)。"""
    w, h = inner.size
    out = Image.new("RGBA", (w + 2, h + 2), (0, 0, 0, 0))
    out.paste(inner, (1, 1))
    px = out.load()

    sx0, sy0, sx1, sy1 = stretch
    cx0, cy0, cx1, cy1 = content

    # 顶边：水平拉伸区
    for x in range(sx0, sx1):
        px[x + 1, 0] = (0, 0, 0, 255)
    # 左边：垂直拉伸区
    for y in range(sy0, sy1):
        px[0, y + 1] = (0, 0, 0, 255)
    # 底边：水平内容安全区
    for x in range(cx0, cx1):
        px[x + 1, h + 1] = (0, 0, 0, 255)
    # 右边：垂直内容安全区
    for y in range(cy0, cy1):
        px[w + 1, y + 1] = (0, 0, 0, 255)

    return out


BUBBLE_SPECS: list[BubbleSpec] = [
    BubbleSpec(
        bubble_id="com.zeewho.bubble.akira-88",
        theme_id="com.zeewho.style.akira-88",
        name="阿基拉 · 曜红光轨",
        description="暗钛黑切角座舱与绯红霓虹光轨点9图气泡，适配阿基拉 1988 主题。",
        title_color="#FCA5A5",
        body_color="#FFF5F5",
        bg_opacity=0.94,
        stretch=(52, 32, 128, 64),
        content=(20, 12, 160, 84),
        style_kind="chamfer",
        palette={
            "bg_top": (22, 12, 16, 242),
            "bg_bot": (10, 7, 10, 242),
            "border": (239, 68, 68, 225),
            "inner_border": (248, 113, 113, 92),
            "accent": (255, 56, 86, 255),
            "highlight": (255, 120, 130, 115),
        },
    ),
    BubbleSpec(
        bubble_id="com.zeewho.bubble.eva-01",
        theme_id="com.zeewho.style.eva-01",
        name="初号机 · 战术装甲",
        description="初号机暗紫装甲切角框配荧光绿折角高光，适配 EVA-01 主题。",
        title_color="#86EFAC",
        body_color="#F5F3FF",
        bg_opacity=0.94,
        stretch=(52, 32, 128, 64),
        content=(20, 12, 160, 84),
        style_kind="chamfer",
        palette={
            "bg_top": (30, 18, 48, 242),
            "bg_bot": (16, 10, 28, 242),
            "border": (139, 92, 246, 230),
            "inner_border": (74, 222, 128, 100),
            "accent": (74, 222, 128, 255),
            "highlight": (167, 243, 208, 110),
        },
    ),
    BubbleSpec(
        bubble_id="com.zeewho.bubble.ggbond",
        theme_id="com.zeewho.style.ggbond",
        name="猪猪侠 · 五灵气泡",
        description="活力赤红暖金双边 QQ 风格尖角点9图气泡，适配猪猪侠主题。",
        title_color="#FEF08A",
        body_color="#FFFFFF",
        bg_opacity=0.95,
        stretch=(58, 32, 144, 64),
        content=(30, 14, 158, 82),
        style_kind="qq_tail",
        palette={
            "bg_top": (225, 45, 57, 245),
            "bg_bot": (168, 24, 38, 245),
            "border": (251, 191, 36, 245),
            "inner_border": (254, 240, 138, 120),
            "accent": (251, 191, 36, 255),
            "highlight": (255, 255, 255, 76),
        },
    ),
    BubbleSpec(
        bubble_id="com.zeewho.bubble.hypermi",
        theme_id="com.zeewho.style.hypermi",
        name="澎湃座舱 · 海湾极光",
        description="海湾蓝青流光玻璃圆润点9图气泡，适配澎湃座舱主题。",
        title_color="#BAE6FD",
        body_color="#F8FAFC",
        bg_opacity=0.92,
        stretch=(52, 32, 128, 64),
        content=(22, 14, 158, 82),
        style_kind="rounded_luxe",
        palette={
            "bg_top": (12, 42, 62, 238),
            "bg_bot": (8, 24, 38, 238),
            "border": (56, 189, 248, 225),
            "inner_border": (186, 230, 253, 88),
            "accent": (56, 189, 248, 255),
            "highlight": (125, 211, 252, 118),
        },
    ),
    BubbleSpec(
        bubble_id="com.zeewho.bubble.ktm-h88",
        theme_id="com.zeewho.style.ktm-h88",
        name="KTM H88 · 竞速橙锋",
        description="碳黑斜切机身与 KISKA 竞速橙折角点9图气泡，适配 KTM H88 主题。",
        title_color="#FDBA74",
        body_color="#FFF7ED",
        bg_opacity=0.94,
        stretch=(52, 32, 128, 64),
        content=(20, 12, 160, 84),
        style_kind="chamfer",
        palette={
            "bg_top": (24, 18, 14, 244),
            "bg_bot": (12, 10, 9, 244),
            "border": (255, 102, 0, 235),
            "inner_border": (253, 186, 116, 90),
            "accent": (255, 115, 0, 255),
            "highlight": (255, 145, 56, 125),
        },
    ),
    BubbleSpec(
        bubble_id="com.zeewho.bubble.lexus-is",
        theme_id="com.zeewho.style.lexus-is",
        name="IS 机械表 · 拉丝钛银",
        description="冷钛合金双框配 F SPORT 冰蓝高光点9图气泡，适配雷克萨斯 IS 主题。",
        title_color="#93C5FD",
        body_color="#F1F5F9",
        bg_opacity=0.93,
        stretch=(52, 32, 128, 64),
        content=(22, 14, 158, 82),
        style_kind="rounded_luxe",
        palette={
            "bg_top": (24, 30, 40, 240),
            "bg_bot": (13, 17, 24, 240),
            "border": (148, 163, 184, 225),
            "inner_border": (96, 165, 250, 110),
            "accent": (96, 165, 250, 255),
            "highlight": (191, 219, 254, 110),
        },
    ),
    BubbleSpec(
        bubble_id="com.zeewho.bubble.li-halo",
        theme_id="com.zeewho.style.li-halo",
        name="理想星环 · 曜石鎏金",
        description="曜石黑底与 3500K 暖鎏金星环光带点9图气泡，适配理想星环主题。",
        title_color="#F3D58A",
        body_color="#FFFBF0",
        bg_opacity=0.94,
        stretch=(52, 32, 128, 64),
        content=(22, 14, 158, 82),
        style_kind="rounded_luxe",
        palette={
            "bg_top": (24, 21, 17, 242),
            "bg_bot": (13, 11, 9, 242),
            "border": (217, 173, 98, 232),
            "inner_border": (243, 213, 138, 92),
            "accent": (246, 217, 146, 255),
            "highlight": (252, 226, 156, 125),
        },
    ),
    BubbleSpec(
        bubble_id="com.zeewho.bubble.light-rush",
        theme_id="com.zeewho.style.light-rush",
        name="极速光轨 · 霓虹紫焰",
        description="深邃夜紫切角框与霓虹紫红光轨点9图气泡，适配极速光轨主题。",
        title_color="#F0ABFC",
        body_color="#FDF4FF",
        bg_opacity=0.93,
        stretch=(52, 32, 128, 64),
        content=(20, 12, 160, 84),
        style_kind="chamfer",
        palette={
            "bg_top": (28, 12, 42, 242),
            "bg_bot": (14, 7, 24, 242),
            "border": (192, 132, 252, 232),
            "inner_border": (244, 114, 182, 98),
            "accent": (244, 63, 94, 255),
            "highlight": (232, 121, 249, 120),
        },
    ),
    BubbleSpec(
        bubble_id="com.zeewho.bubble.lune",
        theme_id="com.zeewho.style.lune",
        name="鲸绮 · 深海月辉",
        description="深海鲸蓝底板与月白星辉柔光点9图气泡，适配鲸绮主题。",
        title_color="#A5F3FC",
        body_color="#F0FDFA",
        bg_opacity=0.92,
        stretch=(52, 32, 128, 64),
        content=(22, 14, 158, 82),
        style_kind="rounded_luxe",
        palette={
            "bg_top": (12, 30, 56, 238),
            "bg_bot": (7, 17, 36, 238),
            "border": (99, 179, 237, 225),
            "inner_border": (165, 243, 252, 95),
            "accent": (103, 232, 249, 255),
            "highlight": (186, 230, 253, 115),
        },
    ),
    BubbleSpec(
        bubble_id="com.zeewho.bubble.piccolo",
        theme_id="com.zeewho.style.piccolo",
        name="比克 · 魔光翡翠",
        description="蓝宝石铂金切角框配魔光翡翠绿折角能量点9图气泡，适配比克主题。",
        title_color="#6EE7B7",
        body_color="#ECFDF5",
        bg_opacity=0.94,
        stretch=(52, 32, 128, 64),
        content=(20, 12, 160, 84),
        style_kind="chamfer",
        palette={
            "bg_top": (12, 28, 34, 242),
            "bg_bot": (7, 16, 22, 242),
            "border": (52, 211, 153, 230),
            "inner_border": (147, 197, 253, 96),
            "accent": (16, 185, 129, 255),
            "highlight": (110, 231, 183, 122),
        },
    ),
    BubbleSpec(
        bubble_id="com.zeewho.bubble.flipnote-pop",
        theme_id="com.zeewho.style.flipnote-pop",
        name="翻页波普 · 快乐小狗",
        description="暗墨白边漫画硬投影、1-bit 棋盘网点角标与三色波普顶条点9图气泡，适配翻页波普主题。",
        title_color="#FFD43B",
        body_color="#F8FAFC",
        bg_opacity=0.95,
        stretch=(54, 30, 126, 66),
        content=(20, 14, 156, 80),
        style_kind="flipnote_comic",
        palette={
            "bg_top": (20, 24, 44, 246),
            "bg_bot": (11, 13, 24, 246),
            "border": (241, 245, 255, 245),
            "shadow": (255, 79, 163, 245),
            "accent": (255, 79, 163, 255),
            "accent2": (255, 212, 59, 255),
            "accent3": (34, 211, 238, 255),
            "dither": (255, 79, 163, 78),
        },
    ),
    BubbleSpec(
        bubble_id="com.zeewho.bubble.angewomon",
        theme_id="com.zeewho.style.angewomon",
        name="天女兽 · 玫瑰圣羽",
        description="深空玫瑰金切角双框、洁白八翼角饰、神圣粉绸底辉与光明八芒微星点9图气泡，适配天女兽主题。",
        title_color="#FFD8E8",
        body_color="#FFF7FB",
        bg_opacity=0.95,
        stretch=(52, 32, 128, 64),
        content=(20, 13, 160, 83),
        style_kind="sacred_wings",
        palette={
            "bg_top": (24, 14, 38, 246),
            "bg_bot": (9, 7, 20, 246),
            "border": (246, 198, 122, 240),
            "inner_border": (255, 114, 182, 135),
            "accent": (255, 114, 182, 255),
            "highlight": (255, 224, 178, 140),
            "ribbon": (255, 114, 182, 155),
            "feather": (255, 244, 250, 220),
        },
    ),
    BubbleSpec(
        bubble_id="com.zeewho.bubble.ember-valkyrie",
        theme_id="com.zeewho.style.ember-valkyrie",
        name="末日余烬 · 暗钛电弧",
        description="暗曜枪灰装甲切角框、高能电弧青边光与熔金战术角标点9图气泡，适配末日余烬机甲觉醒主题。",
        title_color="#FFD426",
        body_color="#F1F5F9",
        bg_opacity=0.95,
        stretch=(52, 32, 128, 64),
        content=(20, 12, 160, 84),
        style_kind="chamfer",
        palette={
            "bg_top": (22, 26, 33, 246),
            "bg_bot": (10, 13, 18, 248),
            "border": (255, 212, 38, 236),
            "inner_border": (56, 232, 255, 132),
            "accent": (56, 232, 255, 255),
            "highlight": (255, 212, 38, 145),
        },
    ),
]


def main() -> int:
    BUBBLES_DIR.mkdir(parents=True, exist_ok=True)
    for spec in BUBBLE_SPECS:
        art = _render_bubble_art(spec)
        nine_patch = wrap_as_nine_patch(art, spec.stretch, spec.content)

        # 1) 写入顶层 bubbles/<bubble-id>/（供气泡订阅）
        bdir = BUBBLES_DIR / spec.bubble_id
        bdir.mkdir(parents=True, exist_ok=True)
        img_path = bdir / "bubble.9.png"
        nine_patch.save(img_path, format="PNG", optimize=True)

        meta = {
            "schemaVersion": 1,
            "id": spec.bubble_id,
            "name": spec.name,
            "version": "1.0.0",
            "author": "zeewho-labs",
            "themeId": spec.theme_id,
            "description": spec.description,
            "image": "bubble.9.png",
            "titleColor": spec.title_color,
            "bodyColor": spec.body_color,
            "backgroundOpacity": spec.bg_opacity,
            "showProgressBar": True,
        }
        (bdir / "bubble.json").write_text(
            json.dumps(meta, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

        # 2) 同步写入对应主题目录 themes/<theme-id>/bubble/bubble.9.png 及 manifest.json
        tdir = THEMES_DIR / spec.theme_id
        manifest_path = tdir / "manifest.json"
        if manifest_path.is_file():
            tbubble_dir = tdir / "bubble"
            tbubble_dir.mkdir(parents=True, exist_ok=True)
            nine_patch.save(tbubble_dir / "bubble.9.png", format="PNG", optimize=True)
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            manifest["bubble"] = {
                "id": spec.bubble_id,
                "name": spec.name,
                "image": "bubble/bubble.9.png",
                "titleColor": spec.title_color,
                "bodyColor": spec.body_color,
                "backgroundOpacity": spec.bg_opacity,
                "showProgressBar": True,
            }
            manifest_path.write_text(
                json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
                encoding="utf-8",
            )
            print(f"[GEN] {spec.bubble_id} -> bubbles/ + themes/{spec.theme_id}/bubble/")
        else:
            print(f"[GEN] {spec.bubble_id} -> bubbles/ (theme dir missing: {spec.theme_id})")

    print(f"[OK] 共生成 {len(BUBBLE_SPECS)} 套主题专属点 9 图气泡。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
