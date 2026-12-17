/// <reference path="../../devkit/types/zeewho-theme.d.ts" />
// @include shared/layout-fallback.js
// @include shared/telemetry.js
// @include shared/color.js
// @include shared/speed-battery-fill.js

// ============================================================================
// 翻页波普 · 快乐小狗 (Flipnote Pop)
// 致敬 Flipnote 1-bit 网点翻页动画的复古波普分镜骑行座舱
// ============================================================================

const FLIP_PALETTES = {
  sunset: {
    id: "sunset",
    bg: "#0B0D18",
    bgDot: "rgba(255, 79, 163, 0.16)",
    panelBg: "#121628",
    panelBgAlt: "#171C33",
    panelBorder: "#F1F5FF",
    panelShadow: "#FF4FA3",
    accent: "#FF4FA3",
    accent2: "#FFD43B",
    accent3: "#22D3EE",
    info: "#38BDF8",
    heartColor: "#FF4FA3",
    skyBg: "#17112B",
    skyRays: ["#5E1C56", "#5E4213", "#12495E"],
    horizonLine: "#F8FAFC",
    hillFill: "#1A1F38",
    hillDot: "#8698D6",
    roadFill: "#14192C",
    roadEdge: "#38BDF8",
    roadStripe: "#22D3EE",
    palmTrunk: "#22D3EE",
    palmLeaf: "#38E8FF",
    sunInk: "#FFD43B",
    sunFill: "rgba(255, 212, 59, 0.14)",
    dogInk: "#090B14",
    dogWhite: "#F8FAFC",
    dogDither: "#8B9AC7",
    dogEar: "#FF4FA3",
    dogBoot: "#0F1322",
    dogClone: "rgba(255, 79, 163, 0.34)",
    speedBase: "#FFFFFF",
    speedFill: "#FFD43B",
    speedShadow: "#FF4FA3",
    speedPlate: "rgba(11, 13, 24, 0.72)",
    regen: "#2EE6A6",
    danger: "#FF3B5C",
    warn: "#FFB020",
    textPrimary: "#F8FAFC",
    textSecondary: "#CFD9F2",
    textMuted: "#8F9EC4",
    divider: "rgba(241, 245, 255, 0.16)",
    hearts: false
  },
  cobalt: {
    id: "cobalt",
    bg: "#070D24",
    bgDot: "rgba(64, 132, 255, 0.24)",
    panelBg: "#0C1638",
    panelBgAlt: "#101E4A",
    panelBorder: "#DCEBFF",
    panelShadow: "#2563FF",
    accent: "#2EE6A6",
    accent2: "#FDE047",
    accent3: "#38BDF8",
    info: "#38BDF8",
    heartColor: "#FF4D6D",
    skyBg: "#0B1640",
    skyRays: ["#133594", "#0C4860", "#232075"],
    horizonLine: "#E2EEFF",
    hillFill: "#112154",
    hillDot: "#6AA4FF",
    roadFill: "#0D173A",
    roadEdge: "#60A5FA",
    roadStripe: "#2EE6A6",
    palmTrunk: "#38BDF8",
    palmLeaf: "#2EE6A6",
    sunInk: "#FDE047",
    sunFill: "rgba(253, 224, 71, 0.14)",
    dogInk: "#081232",
    dogWhite: "#F0F7FF",
    dogDither: "#73A2FF",
    dogEar: "#3B82F6",
    dogBoot: "#0B163B",
    dogClone: "rgba(59, 130, 246, 0.34)",
    speedBase: "#F0F7FF",
    speedFill: "#2EE6A6",
    speedShadow: "#2563FF",
    speedPlate: "rgba(7, 13, 36, 0.74)",
    regen: "#2EE6A6",
    danger: "#FF4D6D",
    warn: "#FFB020",
    textPrimary: "#F0F7FF",
    textSecondary: "#C5D9FA",
    textMuted: "#84A1D6",
    divider: "rgba(220, 235, 255, 0.16)",
    hearts: true
  },
  crimson: {
    id: "crimson",
    bg: "#12060D",
    bgDot: "rgba(255, 36, 66, 0.20)",
    panelBg: "#1A0A14",
    panelBgAlt: "#240F1C",
    panelBorder: "#FF3358",
    panelShadow: "#FF2ED1",
    accent: "#FF2442",
    accent2: "#FFD43B",
    accent3: "#00E08A",
    info: "#38BDF8",
    heartColor: "#FF4FA3",
    skyBg: "#190915",
    skyRays: ["#0C5932", "#133294", "#6B1237"],
    horizonLine: "#FF4FA3",
    hillFill: "#261022",
    hillDot: "#FF5C8D",
    roadFill: "#180B19",
    roadEdge: "#FF2ED1",
    roadStripe: "#FF2ED1",
    palmTrunk: "#FF4FA3",
    palmLeaf: "#FF66E0",
    sunInk: "#FF5CE1",
    sunFill: "rgba(255, 92, 225, 0.14)",
    dogInk: "#FF2442",
    dogWhite: "#FFF5F7",
    dogDither: "#FF6B88",
    dogEar: "#FF2442",
    dogBoot: "#FF2442",
    dogClone: "rgba(255, 46, 209, 0.36)",
    speedBase: "#FFF5F7",
    speedFill: "#FF3B5C",
    speedShadow: "#FF2ED1",
    speedPlate: "rgba(18, 6, 13, 0.76)",
    regen: "#00E08A",
    danger: "#FF2442",
    warn: "#FFD43B",
    textPrimary: "#FFF5F7",
    textSecondary: "#F5C6D4",
    textMuted: "#C9899E",
    divider: "rgba(255, 51, 88, 0.22)",
    hearts: false
  }
};

function resolvePalette(paletteSetting, modeKey, isBoost) {
  const s = String(paletteSetting || "模式联动");
  if (s === "落日波普") return FLIP_PALETTES.sunset;
  if (s === "电光钴蓝") return FLIP_PALETTES.cobalt;
  if (s === "赤红过载") return FLIP_PALETTES.crimson;
  if (modeKey === "eco") return FLIP_PALETTES.cobalt;
  if (modeKey === "sport" && isBoost) return FLIP_PALETTES.crimson;
  return FLIP_PALETTES.sunset;
}

// ============================================================================
// 高效 1-bit Flipnote 网点纹理工具（仅 1~2 次 strokePath）
// ============================================================================

function drawHalftonePattern(ctx, x, y, w, h, step, dotSize, color, checkerboard) {
  if (w <= 1 || h <= 1 || step <= 1 || dotSize <= 0.4) return;
  const s = Math.max(2, step);
  const d = Math.min(s - 0.5, Math.max(1, dotSize));
  const gap = Math.max(1, s - d);
  const endY = y + h;
  const endX = x + w;

  ctx.save();
  ctx.clipRect(x, y, w, h);

  ctx.beginPath();
  let row = 0;
  for (let py = y + d * 0.5; py <= endY + d; py += s) {
    if (!checkerboard || (row % 2 === 0)) {
      ctx.moveTo(x, py);
      ctx.lineTo(endX, py);
    }
    row += 1;
  }
  ctx.strokePath(color, d, "butt", "miter", [d, gap]);

  if (checkerboard) {
    ctx.beginPath();
    row = 0;
    const shift = s * 0.5;
    for (let py = y + d * 0.5; py <= endY + d; py += s) {
      if (row % 2 === 1) {
        ctx.moveTo(x - shift, py);
        ctx.lineTo(endX, py);
      }
      row += 1;
    }
    ctx.strokePath(color, d, "butt", "miter", [d, gap]);
  }

  ctx.restore();
}

// 绘制漫画分镜硬边阴影卡片
function drawComicPanel(ctx, r, pal, u, opts) {
  const o = opts || {};
  const rad = o.radius != null ? o.radius : Math.max(4, 6 * u);
  const shadowOff = o.shadowOff != null ? o.shadowOff : Math.max(2.5, 4 * u);
  const borderW = o.borderW != null ? o.borderW : Math.max(1.5, 2.2 * u);
  const borderCol = o.borderColor || pal.panelBorder;
  const shadowCol = o.shadowColor || pal.panelShadow;
  const bgCol = o.bgColor || pal.panelBg;

  // 硬边像素偏移投影
  if (shadowOff > 0) {
    ctx.fillRect(r.x + shadowOff, r.y + shadowOff, r.w, r.h, shadowCol, rad);
  }
  // 卡片主体底色
  ctx.fillRect(r.x, r.y, r.w, r.h, bgCol, rad);

  // 可选右上角网点角落装饰
  if (o.cornerDither) {
    const dw = Math.min(r.w * 0.34, 68 * u);
    const dh = Math.min(r.h * 0.28, 30 * u);
    ctx.save();
    ctx.clipRect(r.x, r.y, r.w, r.h, rad);
    drawHalftonePattern(
      ctx,
      r.right - dw,
      r.y,
      dw,
      dh,
      Math.max(4, 5 * u),
      Math.max(1.6, 2 * u),
      o.cornerDitherColor || rgba(hexToRgb(pal.accent), 0.22),
      true
    );
    ctx.restore();
  }

  // 顶部漫画强调色条
  if (o.accentBar) {
    const barH = Math.max(2.5, 3.5 * u);
    ctx.save();
    ctx.clipRect(r.x, r.y, r.w, r.h, rad);
    ctx.fillRect(r.x, r.y, r.w, barH, o.accentBarColor || pal.accent);
    ctx.restore();
  }

  // 粗描边
  ctx.strokeRect(r.x, r.y, r.w, r.h, borderCol, borderW, rad);
}

// 像素风格小心心（致敬视频 00:07~00:11 蓝底红心网点转场）
function drawPixelHeart(ctx, cx, cy, size, color) {
  const s = size;
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.45);
  ctx.lineTo(cx - s * 0.52, cy - s * 0.05);
  ctx.lineTo(cx - s * 0.52, cy - s * 0.35);
  ctx.lineTo(cx - s * 0.24, cy - s * 0.55);
  ctx.lineTo(cx, cy - s * 0.28);
  ctx.lineTo(cx + s * 0.24, cy - s * 0.55);
  ctx.lineTo(cx + s * 0.52, cy - s * 0.35);
  ctx.lineTo(cx + s * 0.52, cy - s * 0.05);
  ctx.closePath();
  ctx.fillPath(color);
}

// ============================================================================
// Flipnote 角落简笔太阳（随工况变换表情：巡航 w / 冲刺 >< / 低电冒汗 !; / 驻车 zz）
// ============================================================================

function drawFlipnoteSun(ctx, cx, cy, r, mood, pal, now, u) {
  const lw = Math.max(1.5, 2.2 * u);
  const pulse = 1 + Math.sin(now * 4.5) * 0.04;
  const rr = r * pulse;

  ctx.save();
  ctx.translate(cx, cy);

  // 外圈简笔辐射光线（8 道）
  const rayCount = 8;
  const rot = now * 0.35;
  for (let i = 0; i < rayCount; i++) {
    const a = rot + (i / rayCount) * Math.PI * 2;
    const r1 = rr * 1.22;
    const r2 = rr * (i % 2 === 0 ? 1.62 : 1.44);
    ctx.drawLine(
      Math.cos(a) * r1, Math.sin(a) * r1,
      Math.cos(a) * r2, Math.sin(a) * r2,
      pal.sunInk, lw, "square"
    );
  }

  // 太阳本体
  ctx.fillCircle(0, 0, rr, pal.sunFill);
  ctx.strokeCircle(0, 0, rr, pal.sunInk, lw);

  // 表情
  if (mood === "alert") {
    // 冒汗惊讶表情（致敬 00:06）
    ctx.drawLine(-rr * 0.34, -rr * 0.16, -rr * 0.34, rr * 0.06, pal.sunInk, lw, "square");
    ctx.drawLine(rr * 0.22, -rr * 0.16, rr * 0.22, rr * 0.06, pal.sunInk, lw, "square");
    // 汗滴
    ctx.fillCircle(rr * 0.56, -rr * 0.28, rr * 0.13, pal.accent3);
    ctx.strokeCircle(0, rr * 0.34, rr * 0.16, pal.sunInk, lw * 0.9);
  } else if (mood === "boost") {
    // 兴奋冲刺 > w <
    ctx.beginPath();
    ctx.moveTo(-rr * 0.45, -rr * 0.22);
    ctx.lineTo(-rr * 0.18, -rr * 0.05);
    ctx.lineTo(-rr * 0.45, rr * 0.12);
    ctx.moveTo(rr * 0.45, -rr * 0.22);
    ctx.lineTo(rr * 0.18, -rr * 0.05);
    ctx.lineTo(rr * 0.45, rr * 0.12);
    ctx.strokePath(pal.sunInk, lw * 0.95, "square", "miter");
    // w 嘴
    ctx.beginPath();
    ctx.moveTo(-rr * 0.30, rr * 0.26);
    ctx.lineTo(-rr * 0.14, rr * 0.42);
    ctx.lineTo(0, rr * 0.26);
    ctx.lineTo(rr * 0.14, rr * 0.42);
    ctx.lineTo(rr * 0.30, rr * 0.26);
    ctx.strokePath(pal.sunInk, lw * 0.9, "square", "miter");
  } else if (mood === "park") {
    // 驻车眯眼小憩 - w -
    ctx.drawLine(-rr * 0.42, -rr * 0.06, -rr * 0.16, -rr * 0.06, pal.sunInk, lw, "square");
    ctx.drawLine(rr * 0.16, -rr * 0.06, rr * 0.42, -rr * 0.06, pal.sunInk, lw, "square");
    ctx.beginPath();
    ctx.moveTo(-rr * 0.24, rr * 0.22);
    ctx.lineTo(-rr * 0.10, rr * 0.36);
    ctx.lineTo(0, rr * 0.24);
    ctx.lineTo(rr * 0.10, rr * 0.36);
    ctx.lineTo(rr * 0.24, rr * 0.22);
    ctx.strokePath(pal.sunInk, lw * 0.85, "square", "miter");
  } else {
    // 经典视频微笑太阳 | w |
    ctx.drawLine(-rr * 0.28, -rr * 0.24, -rr * 0.28, -rr * 0.02, pal.sunInk, lw, "square");
    ctx.drawLine(rr * 0.28, -rr * 0.24, rr * 0.28, -rr * 0.02, pal.sunInk, lw, "square");
    ctx.beginPath();
    ctx.moveTo(-rr * 0.30, rr * 0.20);
    ctx.lineTo(-rr * 0.14, rr * 0.38);
    ctx.lineTo(0, rr * 0.22);
    ctx.lineTo(rr * 0.14, rr * 0.38);
    ctx.lineTo(rr * 0.30, rr * 0.20);
    ctx.strokePath(pal.sunInk, lw * 0.9, "square", "miter");
  }

  ctx.restore();
}

// ============================================================================
// Flipnote 景深椰子树（1-bit 网点羽叶 + 椰果 + 远/中/超近景镜头掠过景深）
// ============================================================================

function drawPixelPalm(ctx, baseX, baseY, sc, side, sway, pal, showDither, depthOpts) {
  if (sc < 0.14) return;
  const dOpts = depthOpts || {};
  const alpha = dOpts.alpha != null ? dOpts.alpha : 1;
  const dofBlur = dOpts.dofBlur || 0; // 0(清晰中景) ~ 1(近景虚化/远景柔化)
  const h = 98 * sc;
  const lean = side * 14 * sc + sway * 4.5 * sc;
  const topX = baseX + lean;
  const topY = baseY - h;
  const lw = Math.max(1.2, (2.2 + dofBlur * 0.8) * Math.min(sc, 1.8));

  ctx.save();
  if (alpha < 0.99) ctx.setAlpha(alpha);

  // 超近景/远景景深柔边光晕（模拟广角镜头焦外散景）
  if (dofBlur > 0.25) {
    ctx.setShadow(Math.min(12, dofBlur * 10 * Math.min(sc, 1.8)), rgba(hexToRgb(pal.palmLeaf), 0.34 * dofBlur), 0, 0);
  }

  // 1) 弧形椰子树干（近宽远细 + 像素环纹）
  ctx.beginPath();
  ctx.moveTo(baseX - 5.2 * sc, baseY);
  ctx.quadTo(baseX + lean * 0.28 - 3.6 * sc, baseY - h * 0.55, topX - 2.4 * sc, topY);
  ctx.lineTo(topX + 2.4 * sc, topY);
  ctx.quadTo(baseX + lean * 0.28 + 3.6 * sc, baseY - h * 0.55, baseX + 5.2 * sc, baseY);
  ctx.closePath();
  ctx.fillPath(pal.panelBg);
  ctx.strokePath(pal.palmTrunk, lw, "square", "miter");

  const segs = sc > 0.65 ? 6 : 4;
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const sx = ZeewhoUtils.lerp(baseX, topX, t) + lean * 0.14 * Math.sin(t * Math.PI);
    const sy = ZeewhoUtils.lerp(baseY, topY, t);
    const hw = ZeewhoUtils.lerp(4.6, 2.4, t) * sc;
    ctx.drawLine(sx - hw, sy, sx + hw, sy, pal.palmTrunk, Math.max(1, 1.3 * Math.min(sc, 1.6)), "butt");
  }

  // 2) 6 片饱满弧形波普椰子羽叶（带 Flipnote 锯齿缺口 + 1-bit 网点填充！）
  const fronds = [
    { dx: -40, dy: 24, cpx: -26, cpy: -12, midX: -26, midY: 9 },
    { dx: -34, dy: -4, cpx: -20, cpy: -26, midX: -20, midY: -10 },
    { dx: -13, dy: -26, cpx: -11, cpy: -32, midX: -8, midY: -14 },
    { dx: 13, dy: -26, cpx: 11, cpy: -32, midX: 8, midY: -14 },
    { dx: 34, dy: -4, cpx: 20, cpy: -26, midX: 20, midY: -10 },
    { dx: 40, dy: 24, cpx: 26, cpy: -12, midX: 26, midY: 9 }
  ];

  const leafFillBase = rgba(hexToRgb(pal.panelBg), 0.78);
  const leafTint = rgba(hexToRgb(pal.palmLeaf), 0.24);
  const leafDotCol = rgba(hexToRgb(pal.palmLeaf), 0.78);
  const dotScale = ZeewhoUtils.clamp(sc, 0.55, 1.7);
  const dotStep = Math.max(3.4, 4.4 * dotScale);
  const dotSize = Math.max(1.4, 2.0 * dotScale);

  for (let i = 0; i < fronds.length; i++) {
    const f = fronds[i];
    const swx = sway * (i < 3 ? 2.4 : -2.4) * sc;
    const tipX = topX + f.dx * sc + swx;
    const tipY = topY + f.dy * sc;
    const cpx = topX + f.cpx * sc + swx * 0.5;
    const cpy = topY + f.cpy * sc;

    function traceFrond() {
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.quadTo(cpx, cpy, tipX, tipY);
      ctx.lineTo(topX + f.midX * sc + swx * 0.4, topY + f.midY * sc + 4.5 * sc);
      ctx.lineTo(topX + f.midX * 0.52 * sc, topY + f.midY * 0.42 * sc + 6.5 * sc);
      ctx.lineTo(topX, topY + 5 * sc);
      ctx.closePath();
    }

    traceFrond();
    ctx.fillPath(leafFillBase);
    ctx.fillPath(leafTint);

    if (showDither && sc >= 0.36) {
      ctx.save();
      traceFrond();
      ctx.clipPath();
      const minX = Math.min(topX, tipX, cpx) - 4;
      const maxX = Math.max(topX, tipX, cpx) + 4;
      const minY = Math.min(topY, tipY, cpy) - 4;
      const maxY = Math.max(topY + 8 * sc, tipY, cpy) + 4;
      drawHalftonePattern(ctx, minX, minY, maxX - minX, maxY - minY, dotStep, dotSize, leafDotCol, true);
      ctx.restore();
    }

    // 重建羽叶轮廓路径后再描边，确保完整弧形叶边！
    traceFrond();
    ctx.strokePath(pal.palmLeaf, lw, "square", "miter");
  }

  // 3) 树冠下 2~3 颗圆滚滚小椰子
  if (sc >= 0.36) {
    const cr = 3.2 * sc;
    ctx.fillCircle(topX - 3.2 * sc, topY + 4.2 * sc, cr, pal.panelBg);
    ctx.strokeCircle(topX - 3.2 * sc, topY + 4.2 * sc, cr, pal.accent2, Math.max(1.1, 1.6 * Math.min(sc, 1.5)));
    ctx.fillCircle(topX + 3.2 * sc, topY + 4.5 * sc, cr, pal.panelBg);
    ctx.strokeCircle(topX + 3.2 * sc, topY + 4.5 * sc, cr, pal.accent2, Math.max(1.1, 1.6 * Math.min(sc, 1.5)));
    if (sc >= 0.6) {
      ctx.fillCircle(topX, topY + 6.5 * sc, cr * 0.92, pal.panelBg);
      ctx.strokeCircle(topX, topY + 6.5 * sc, cr * 0.92, pal.accent2, Math.max(1.1, 1.5 * Math.min(sc, 1.5)));
    }
  }

  ctx.clearShadow();
  ctx.restore();
}

// ============================================================================
// 二阶弹簧物理步进（60fps 丝滑无突跳：驱动倾弯压弯、加减速俯仰、闪电耳惯性延迟）
// ============================================================================

function stepSpring(pos, vel, target, stiffness, damping, dt) {
  const safeDt = ZeewhoUtils.clamp(dt, 0.001, 0.04);
  const force = (target - pos) * stiffness - vel * damping;
  const nextVel = vel + force * safeDt;
  const nextPos = pos + nextVel * safeDt;
  return [nextPos, nextVel];
}

// ============================================================================
// Flipnote 闪电耳快乐小狗（全硬件遥测丝滑驱动：车速/RPM/油门/刹车/IMU倾角/回充/温度/告警）
// ============================================================================

function drawFlipnoteDogSingle(ctx, cx, cy, sc, stridePhase, opts) {
  const pal = opts.pal;
  const phys = opts.phys;
  const showDither = opts.showDither;
  const isGhost = Boolean(opts.isGhost);
  const lw = Math.max(1.4, 2.6 * sc);

  const ink = isGhost ? pal.dogClone : pal.dogInk;
  const white = isGhost ? "rgba(0, 0, 0, 0)" : pal.dogWhite;
  const ditherCol = isGhost ? pal.dogClone : pal.dogDither;
  const earFill = isGhost ? pal.dogClone : pal.dogEar;
  const bootFill = isGhost ? pal.dogClone : pal.dogBoot;

  const now = opts.now;
  const runAmp = phys.runAmp;           // 0(驻车) ~ 1.35(极速冲刺)
  const parkMix = phys.parkMix;         // 0 ~ 1 丝滑坐下待机
  const brakeMix = phys.brakeMix;       // 0 ~ 1 刹车后仰蹬脚
  const regenMix = phys.regenMix;       // 0 ~ 1 回充漂浮欢呼
  const boostMix = phys.boostMix;       // 0 ~ 1 高功率加速冲刺
  const heatMix = phys.heatMix;         // 0 ~ 1 电机/电池偏热冒汗吐舌
  const chargeMix = phys.chargeMix;     // 0 ~ 1 充电光环
  const alertMix = phys.alertMix;       // 0 ~ 1 故障/BMS/倾角告警惊醒
  const relaxMix = phys.relaxMix;       // 0 ~ 1 低速放松悠闲
  const happyMix = phys.happyMix;       // 0 ~ 1 中速开心元气
  const tenseMix = phys.tenseMix;       // 0 ~ 1 较快速度紧张专注
  const scaredMix = phys.scaredMix;     // 0 ~ 1 极速害怕惊恐抓风
  const throttle = phys.throttleNorm;   // 0 ~ 1 油门/输出强度
  const leanDeg = phys.leanDeg;         // IMU 倾角（度）
  const earLag = phys.earLag;           // 闪电耳二阶弹簧惯性角
  const headPitch = phys.headPitch;     // 加减速俯仰 (-1 刹车后仰 ~ +1 加速前冲)
  const squash = phys.bodySquash;       // 垂直弹性压缩/拉伸
  const blink = phys.blinkMix;          // 自然眨眼 0 ~ 1

  const sinP = Math.sin(stridePhase);
  const cosP = Math.cos(stridePhase);

  // 丝滑连续的垂向跳动：放松轻盈慢晃 -> 开心弹跳 -> 紧张低趴冲刺 -> 害怕狂风高频哆嗦！
  const idleBreath = Math.sin(now * 2.8) * 1.8 * sc * Math.max(parkMix, relaxMix * 0.7);
  const happyBounceGain = 4.2 + happyMix * 2.8 - relaxMix * 1.8 - tenseMix * 1.2 + scaredMix * 1.5;
  const runBounce = -Math.abs(sinP) * (happyBounceGain + runAmp * 3.8) * sc * (1 - parkMix) * (1 - brakeMix * 0.85) * (1 - regenMix * 0.75);
  const floatLift = (-9.5 + Math.sin(now * 5.0) * 4.2) * sc * regenMix;
  const crouchY = (3.2 * brakeMix + 3.4 * tenseMix + 2.4 * scaredMix) * sc;
  const panicShakeAmp = Math.max(alertMix * 1.4, scaredMix * 2.2, tenseMix * 0.45);
  const jitterX = panicShakeAmp > 0.05 ? Math.sin(now * (42 + scaredMix * 20)) * panicShakeAmp * sc : 0;
  const jitterY = scaredMix > 0.15 ? Math.cos(now * 54) * 1.2 * sc * scaredMix : 0;
  const bobY = idleBreath + runBounce + floatLift + crouchY + jitterY;

  // 丝滑连续倾角：放松微晃 / 开心欢快摆动 / 紧张低头前压 / 害怕狂风左右急抖
  const strideTilt = sinP * (2.6 + happyMix * 2.4 + boostMix * 3.5 + scaredMix * 3.0) * runAmp * (1 - parkMix) * (1 - brakeMix * 0.7);
  const idleSway = Math.sin(now * 2.0) * (1.8 * Math.max(parkMix, relaxMix));
  const imuTilt = ZeewhoUtils.clamp(leanDeg * 0.55, -22, 22);
  const tiltDeg = imuTilt + strideTilt + idleSway;

  // 弹性挤压拉伸（紧张低趴略扁、害怕惊恐风压微抖拉伸）
  const scaleX = 1 + squash * 0.08 + tenseMix * 0.06 + scaredMix * (0.04 + Math.sin(now * 48) * 0.025) - brakeMix * 0.04;
  const scaleY = 1 - squash * 0.08 - tenseMix * 0.05 + regenMix * 0.04;

  ctx.save();
  ctx.translate(cx + jitterX, cy + bobY);

  // 地面接触影（固定贴地，随悬浮高度自动缩小变淡）
  if (!isGhost) {
    const airLift = Math.max(0, -bobY / Math.max(1, sc));
    const shadowScale = ZeewhoUtils.clamp(1 - airLift * 0.032, 0.42, 1.08);
    const shadowAlpha = ZeewhoUtils.clamp(0.44 - airLift * 0.015, 0.14, 0.46);
    const shadowW = 24 * sc * shadowScale;
    ctx.fillRect(-shadowW, 30 * sc - bobY, shadowW * 2, 5.2 * sc, "rgba(0, 0, 0, " + shadowAlpha.toFixed(3) + ")", 3 * sc);

    // 充电中：柔和律动电量环光点
    if (chargeMix > 0.12) {
      const auraR = (30 + Math.sin(now * 4.2) * 3.5) * sc;
      ctx.strokeCircle(0, -2 * sc, auraR, rgba(hexToRgb(pal.regen), 0.42 * chargeMix), 1.8 * sc);
    }

    // 刹车火花粒子（从靴底向后溅射）
    if (brakeMix > 0.22) {
      for (let i = 0; i < 4; i++) {
        const spPhase = (now * 7.5 + i * 0.27) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const sx = side * (11 + spPhase * 18) * sc;
        const sy = (26 - Math.sin(spPhase * Math.PI) * 11) * sc;
        const sz = (3.4 * (1 - spPhase) + 1) * sc;
        ctx.fillRect(sx - sz * 0.5, sy - sz * 0.5, sz, sz, rgba(hexToRgb(pal.accent2), (1 - spPhase) * brakeMix), 0.5);
      }
    }

    // 动能回充漂浮小红心 / 亮青心
    if (regenMix > 0.18) {
      for (let i = 0; i < 3; i++) {
        const hp = (now * 0.85 + i * 0.34) % 1;
        const hx = Math.sin(now * 2.5 + i * 2.1) * (24 + i * 5) * sc;
        const hy = (10 - hp * 48) * sc;
        drawPixelHeart(ctx, hx, hy, (5.5 + (1 - hp) * 3.5) * sc, rgba(hexToRgb(pal.regen), (1 - hp) * 0.85 * regenMix));
      }
    }
  }

  ctx.rotate(tiltDeg);
  ctx.scale(scaleX, scaleY);

  // --- 驻车/低速摇尾巴（身后小尾巴随节奏摆动）---
  if (!isGhost && (parkMix > 0.08 || chargeMix > 0.1)) {
    const tailAlpha = ZeewhoUtils.clamp(Math.max(parkMix, chargeMix), 0, 1);
    const tailWag = Math.sin(now * (6.5 + chargeMix * 4)) * 9 * sc;
    ctx.save();
    ctx.setAlpha(tailAlpha);
    ctx.beginPath();
    ctx.moveTo(10 * sc, 14 * sc);
    ctx.quadTo(22 * sc, 10 * sc + tailWag * 0.4, 24 * sc, 2 * sc + tailWag);
    ctx.strokePath(ink, Math.max(2.2, 4.2 * sc), "round", "round");
    ctx.beginPath();
    ctx.moveTo(10 * sc, 14 * sc);
    ctx.quadTo(22 * sc, 10 * sc + tailWag * 0.4, 24 * sc, 2 * sc + tailWag);
    ctx.strokePath(white, Math.max(1.2, 2.2 * sc), "round", "round");
    ctx.restore();
  }

  // --- 双靴动作（奔跑大步踢腿 <-> 刹车双脚前蹬 <-> 驻车收脚 <-> 回充空中晃脚）---
  const strideKickAmp = (1 - parkMix) * (1 - brakeMix) * (1 - regenMix * 0.65) * Math.min(1.25, 0.45 + runAmp * 0.72);
  const leftKick = Math.max(0, sinP) * strideKickAmp + brakeMix * 0.72;
  const rightKick = Math.max(0, -sinP) * strideKickAmp + brakeMix * 0.72;

  function drawBoot(side, kick) {
    const floatKickY = regenMix * Math.sin(now * 7 + side) * 4.5 * sc;
    const brakePushX = side * brakeMix * 6.5 * sc;
    const parkTuckX = -side * parkMix * 2.5 * sc;
    const bx = side * (9 + kick * 9.5) * sc + brakePushX + parkTuckX;
    const by = (21 - kick * 3.2 + (kick > 0.25 ? 4.2 : 0) + parkMix * 2.5) * sc + floatKickY;
    const bsc = 1 + kick * 0.62;
    const bootRot = side * (brakeMix * 26 - headPitch * 8);

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(bootRot);
    ctx.scale(bsc, bsc);
    ctx.beginPath();
    ctx.moveTo(-7 * sc, -4 * sc);
    ctx.lineTo(7 * sc, -4 * sc);
    ctx.lineTo(10 * sc, 7 * sc);
    ctx.lineTo(4 * sc, 5.5 * sc);
    ctx.lineTo(2 * sc, 9 * sc);
    ctx.lineTo(-2 * sc, 5.5 * sc);
    ctx.lineTo(-6 * sc, 8.5 * sc);
    ctx.lineTo(-9 * sc, 4 * sc);
    ctx.closePath();
    ctx.fillPath(bootFill);
    ctx.strokePath(ink, lw * 0.9, "square", "miter");
    if (!isGhost) {
      ctx.fillCircle(side * 3.5 * sc, 3.5 * sc, 2.2 * sc, white);
      ctx.fillCircle(-side * 1.5 * sc, 4.2 * sc, 1.9 * sc, white);
    }
    ctx.restore();
  }

  // 先画靠后的靴子
  if (leftKick >= rightKick) {
    drawBoot(1, rightKick);
  } else {
    drawBoot(-1, leftKick);
  }

  // --- 身体躯干（随加减速轻微前俯/后仰）---
  const bodyShiftY = headPitch * 1.6 * sc;
  ctx.beginPath();
  ctx.pathArc(0, 8 * sc + bodyShiftY, 13.5 * sc, 0, 360);
  ctx.closePath();
  if (!isGhost) {
    ctx.fillPath(white);
    if (showDither) {
      ctx.save();
      ctx.clipPath();
      drawHalftonePattern(ctx, -15 * sc, -6 * sc + bodyShiftY, 30 * sc, 28 * sc, Math.max(3, 3.6 * sc), Math.max(1.3, 1.6 * sc), ditherCol, true);
      ctx.restore();
    }
    ctx.fillCircle(0, 9.5 * sc + bodyShiftY, 7.2 * sc, white);
    ctx.strokeCircle(0, 9.5 * sc + bodyShiftY, 7.2 * sc, ink, lw * 0.72);
    ctx.drawLine(-1.6 * sc, 11 * sc + bodyShiftY, 1.6 * sc, 13.5 * sc + bodyShiftY, ink, lw * 0.65, "square");
    ctx.drawLine(1.6 * sc, 11 * sc + bodyShiftY, -1.6 * sc, 13.5 * sc + bodyShiftY, ink, lw * 0.65, "square");
  }
  ctx.strokeCircle(0, 8 * sc + bodyShiftY, 13.5 * sc, ink, lw);

  // 锯齿小领结
  if (!isGhost) {
    ctx.beginPath();
    ctx.moveTo(-10 * sc, -3 * sc + bodyShiftY);
    ctx.lineTo(-5 * sc, 1.5 * sc + bodyShiftY);
    ctx.lineTo(0, -1.5 * sc + bodyShiftY);
    ctx.lineTo(5 * sc, 1.5 * sc + bodyShiftY);
    ctx.lineTo(10 * sc, -3 * sc + bodyShiftY);
    ctx.lineTo(7 * sc, -6 * sc + bodyShiftY);
    ctx.lineTo(-7 * sc, -6 * sc + bodyShiftY);
    ctx.closePath();
    ctx.fillPath(ink);
  }

  // --- 头部整体微动（带惯性偏移、压弯回正与倒档回头）---
  const headX = ZeewhoUtils.clamp(-leanDeg * 0.14 + phys.reverseMix * 3.5, -5, 5) * sc;
  const headY = (headPitch * 2.8 - brakeMix * 1.8) * sc;
  const headRot = ZeewhoUtils.clamp(-leanDeg * 0.18 + phys.reverseMix * 8, -10, 10);

  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(headRot);

  // --- 标志性 M 形闪电双耳（放松轻垂 / 开心高弹 / 紧张压风后掠 / 害怕狂风吹平颤抖！）---
  const strideEar = cosP * (1.8 + runAmp * 2.6 + happyMix * 1.4) * sc * (1 - parkMix * 0.75);
  const idleEar = Math.sin(now * 2.6) * 1.6 * sc * Math.max(parkMix, relaxMix);
  const relaxDroop = relaxMix * 3.8 * sc;
  const windFlatten = (throttle * 5.0 + tenseMix * 7.5 + scaredMix * 14.5) * sc * (1 - brakeMix);
  const windFlutter = scaredMix > 0.15 ? Math.sin(now * 52) * 3.2 * sc * scaredMix : 0;
  const perkUp = (brakeMix * 7.5 + alertMix * 9.5 + happyMix * 2.5) * sc;

  function drawZigzagEar(side) {
    const lagY = side * earLag * 0.55 * sc;
    const bounce = (strideEar * side) + idleEar + relaxDroop + lagY + windFlatten + windFlutter * side - perkUp;
    const spreadOut = side * (throttle * 3.0 + tenseMix * 4.5 + scaredMix * 9.5 - alertMix * 5.0) * sc;
    ctx.beginPath();
    ctx.moveTo(side * 10 * sc, -24 * sc);
    ctx.lineTo(side * 19 * sc + spreadOut * 0.5, -42 * sc + bounce);
    ctx.lineTo(side * 25 * sc + spreadOut * 0.7, -30 * sc + bounce * 0.6);
    ctx.lineTo(side * 33 * sc + spreadOut, -38 * sc + bounce * 0.75 - strideEar * 0.4 * side);
    ctx.lineTo(side * 37 * sc + spreadOut * 0.8, -18 * sc + bounce * 0.35);
    ctx.lineTo(side * 26 * sc + spreadOut * 0.4, -23 * sc + bounce * 0.2);
    ctx.lineTo(side * 17 * sc, -15 * sc);
    ctx.closePath();
    ctx.fillPath(earFill);
    ctx.strokePath(ink, lw * 0.95, "square", "miter");
  }
  drawZigzagEar(-1);
  drawZigzagEar(1);

  // --- 圆润网点头套 + 白色小狗脸 ---
  ctx.beginPath();
  ctx.pathArc(0, -17 * sc, 18.5 * sc, 0, 360);
  ctx.closePath();
  if (!isGhost) {
    ctx.fillPath(white);
    if (showDither) {
      ctx.save();
      ctx.clipPath();
      drawHalftonePattern(ctx, -20 * sc, -37 * sc, 40 * sc, 40 * sc, Math.max(3, 3.6 * sc), Math.max(1.4, 1.7 * sc), ditherCol, true);
      ctx.restore();
    }
  }
  ctx.strokeCircle(0, -17 * sc, 18.5 * sc, ink, lw);

  // 内层纯白小狗脸颊 + 动态微表情
  if (!isGhost) {
    ctx.fillCircle(0, -15.5 * sc, 12.2 * sc, white);
    ctx.strokeCircle(0, -15.5 * sc, 12.2 * sc, ink, lw * 0.85);

    // 眼神随压弯方向轻微跟随！四档速度情绪：放松 -> 开心 -> 紧张 -> 害怕
    const gazeX = ZeewhoUtils.clamp(leanDeg * 0.08 + phys.reverseMix * 2.2, -2.5, 2.5) * sc;
    const isScaredFace = scaredMix > 0.42;
    const isTenseFace = !isScaredFace && tenseMix > 0.42;
    const isRelaxFace = !isScaredFace && !isTenseFace && (relaxMix > 0.55 || parkMix > 0.55);

    if (isScaredFace || alertMix > 0.45) {
      // 极速害怕 / 告警：惊恐颤抖大圈眼 ◎ ◎ + 额头惊恐蓝竖线 |||
      const pJit = Math.sin(now * 58) * 0.9 * sc;
      ctx.strokeCircle(-5.0 * sc + gazeX, -18.8 * sc, 3.0 * sc, ink, lw * 0.85);
      ctx.strokeCircle(5.0 * sc + gazeX, -18.8 * sc, 3.0 * sc, ink, lw * 0.85);
      ctx.fillCircle(-5.0 * sc + gazeX + pJit, -18.8 * sc, 1.15 * sc, ink);
      ctx.fillCircle(5.0 * sc + gazeX - pJit, -18.8 * sc, 1.15 * sc, ink);
      // 额头惊恐黑线/蓝线（经典漫画害怕感！）
      if (scaredMix > 0.42) {
        const dreadCol = pal.info;
        ctx.drawLine(-5.5 * sc, -26.5 * sc, -5.5 * sc, -23.0 * sc, dreadCol, lw * 0.6, "square");
        ctx.drawLine(-2.5 * sc, -27.2 * sc, -2.5 * sc, -23.4 * sc, dreadCol, lw * 0.6, "square");
        ctx.drawLine(0.5 * sc, -26.8 * sc, 0.5 * sc, -23.2 * sc, dreadCol, lw * 0.6, "square");
      }
    } else if (regenMix > 0.45 || chargeMix > 0.45) {
      // 回充/充电：弯弯开心弧眼 ^ ^
      ctx.beginPath();
      ctx.moveTo(-7.0 * sc + gazeX, -17.4 * sc);
      ctx.quadTo(-4.8 * sc + gazeX, -21.2 * sc, -2.6 * sc + gazeX, -17.4 * sc);
      ctx.moveTo(2.6 * sc + gazeX, -17.4 * sc);
      ctx.quadTo(4.8 * sc + gazeX, -21.2 * sc, 7.0 * sc + gazeX, -17.4 * sc);
      ctx.strokePath(ink, lw * 0.85, "round", "round");
    } else if (brakeMix > 0.45) {
      // 急刹：> < 紧绷眼
      ctx.beginPath();
      ctx.moveTo(-7.2 * sc + gazeX, -20.5 * sc);
      ctx.lineTo(-3.2 * sc + gazeX, -18.2 * sc);
      ctx.lineTo(-7.2 * sc + gazeX, -15.8 * sc);
      ctx.moveTo(7.2 * sc + gazeX, -20.5 * sc);
      ctx.lineTo(3.2 * sc + gazeX, -18.2 * sc);
      ctx.lineTo(7.2 * sc + gazeX, -15.8 * sc);
      ctx.strokePath(ink, lw * 0.85, "square", "miter");
    } else if (isTenseFace) {
      // 较快速度紧张专注：锐利斜眉 \ / + 紧盯圆点眼
      ctx.drawLine(-7.6 * sc + gazeX, -21.8 * sc, -2.6 * sc + gazeX, -19.8 * sc, ink, lw * 0.85, "square");
      ctx.drawLine(7.6 * sc + gazeX, -21.8 * sc, 2.6 * sc + gazeX, -19.8 * sc, ink, lw * 0.85, "square");
      ctx.fillCircle(-4.8 * sc + gazeX, -17.8 * sc, 1.8 * sc, ink);
      ctx.fillCircle(4.8 * sc + gazeX, -17.8 * sc, 1.8 * sc, ink);
    } else if (isRelaxFace) {
      // 放松悠闲：温和半眯微笑弧线 - - / u u
      ctx.beginPath();
      ctx.moveTo(-7.2 * sc + gazeX, -18.4 * sc);
      ctx.quadTo(-4.8 * sc + gazeX, -16.4 * sc, -2.4 * sc + gazeX, -18.4 * sc);
      ctx.moveTo(2.4 * sc + gazeX, -18.4 * sc);
      ctx.quadTo(4.8 * sc + gazeX, -16.4 * sc, 7.2 * sc + gazeX, -18.4 * sc);
      ctx.strokePath(ink, lw * 0.85, "round", "round");
    } else {
      // 开心元气：招牌竖长闪亮开心眼 + 自然眨眼 + 粉红腮红！
      const eyeHalfH = Math.max(0.4, 2.5 * (1 - blink)) * sc;
      if (eyeHalfH < 0.8 * sc) {
        ctx.drawLine(-7.0 * sc + gazeX, -18.4 * sc, -2.8 * sc + gazeX, -18.4 * sc, ink, lw * 0.85, "square");
        ctx.drawLine(2.8 * sc + gazeX, -18.4 * sc, 7.0 * sc + gazeX, -18.4 * sc, ink, lw * 0.85, "square");
      } else {
        ctx.drawLine(-4.8 * sc + gazeX, -18.8 * sc - eyeHalfH, -4.8 * sc + gazeX, -18.8 * sc + eyeHalfH, ink, lw * 1.0, "square");
        ctx.drawLine(4.8 * sc + gazeX, -18.8 * sc - eyeHalfH, 4.8 * sc + gazeX, -18.8 * sc + eyeHalfH, ink, lw * 1.0, "square");
      }
      if (happyMix > 0.35) {
        ctx.fillCircle(-8.4 * sc, -14.2 * sc, 1.7 * sc, rgba(hexToRgb(pal.accent), 0.55 * happyMix));
        ctx.fillCircle(8.4 * sc, -14.2 * sc, 1.7 * sc, rgba(hexToRgb(pal.accent), 0.55 * happyMix));
      }
    }

    // 黑鼻子
    ctx.fillRect(-2.6 * sc + gazeX * 0.5, -15.6 * sc, 5.2 * sc, 3.2 * sc, ink, 1.5 * sc);

    // 嘴巴随 4 档速度情绪变形：放松小笑 / 开心大笑 / 紧张抿牙 / 害怕尖叫哆嗦大口！
    if (isScaredFace) {
      // 惊恐波浪大尖叫嘴！
      const mJit = Math.sin(now * 46) * 0.9 * sc;
      ctx.beginPath();
      ctx.moveTo(-6.2 * sc, -11.4 * sc + mJit);
      ctx.quadTo(0, -13.2 * sc, 6.2 * sc, -11.4 * sc - mJit);
      ctx.quadTo(7.4 * sc, -6.2 * sc, 0, -5.8 * sc + mJit);
      ctx.quadTo(-7.4 * sc, -6.2 * sc, -6.2 * sc, -11.4 * sc + mJit);
      ctx.closePath();
      ctx.fillPath(ink);
      ctx.fillRect(-3.6 * sc, -10.8 * sc, 7.2 * sc, 1.8 * sc, white, 0.5);
    } else if (alertMix > 0.5) {
      ctx.strokeCircle(gazeX * 0.4, -9.6 * sc, 2.8 * sc, ink, lw * 0.8);
    } else if (isTenseFace) {
      // 紧张紧咬牙锯齿横嘴
      ctx.beginPath();
      ctx.moveTo(-6.6 * sc, -10.2 * sc);
      ctx.lineTo(-3.4 * sc, -8.8 * sc);
      ctx.lineTo(0, -10.4 * sc);
      ctx.lineTo(3.4 * sc, -8.8 * sc);
      ctx.lineTo(6.6 * sc, -10.2 * sc);
      ctx.strokePath(ink, lw * 0.9, "square", "miter");
    } else {
      const smileDepth = (1.8 + happyMix * 1.4 + regenMix * 1.0 - relaxMix * 0.4 - brakeMix * 1.0) * sc;
      ctx.beginPath();
      ctx.moveTo(-7.5 * sc, -10.8 * sc);
      ctx.lineTo(-4.2 * sc, -10.8 * sc + smileDepth);
      ctx.lineTo(0, -10.6 * sc);
      ctx.lineTo(4.2 * sc, -10.8 * sc + smileDepth);
      ctx.lineTo(7.5 * sc, -10.8 * sc);
      ctx.strokePath(ink, lw * 0.82, "square", "miter");

      // 偏热或开心疾跑伸小舌头
      const tongueShow = Math.max(heatMix, happyMix * throttle * 0.75);
      if (tongueShow > 0.30) {
        const tLen = (2.0 + tongueShow * 3.4 + Math.sin(now * 14) * 0.7) * sc;
        ctx.fillRect(-2.4 * sc, -9.4 * sc, 4.8 * sc, tLen, pal.accent, 2.0 * sc);
        ctx.strokeRect(-2.4 * sc, -9.4 * sc, 4.8 * sc, tLen, ink, lw * 0.55, 2.0 * sc);
      }
    }

    // 紧张/害怕/偏热：飞溅像素汗滴（害怕时双侧狂飞！）
    const sweatMix = Math.max(heatMix, tenseMix * 0.65, scaredMix);
    if (sweatMix > 0.22) {
      const dropPhase = (now * (2.2 + scaredMix * 2.4)) % 1;
      const dx = (14 + dropPhase * (6 + scaredMix * 9)) * sc;
      const dy = (-26 + dropPhase * (10 - scaredMix * 5)) * sc;
      ctx.save();
      ctx.setAlpha((1 - dropPhase * 0.7) * sweatMix);
      ctx.fillCircle(dx, dy, 2.6 * sc, pal.info);
      ctx.strokeCircle(dx, dy, 2.6 * sc, ink, lw * 0.55);
      if (scaredMix > 0.45) {
        ctx.fillCircle(-dx, dy - 3 * sc, 2.4 * sc, pal.info);
        ctx.strokeCircle(-dx, dy - 3 * sc, 2.4 * sc, ink, lw * 0.55);
      }
      ctx.restore();
    }

    // 硬件告警：头顶右侧迷你波普 `!` 气泡
    if (alertMix > 0.28) {
      const bx = 22 * sc;
      const by = -44 * sc - Math.sin(now * 9) * 2 * sc;
      ctx.save();
      ctx.setAlpha(alertMix);
      ctx.fillCircle(bx, by, 7.5 * sc, pal.danger);
      ctx.strokeCircle(bx, by, 7.5 * sc, white, lw * 0.65);
      ctx.drawText("!", bx, by + 0.5 * sc, {
        size: 11 * sc, font: "din", weight: "heavy", align: "center", baseline: "middle", color: "#FFFFFF"
      });
      ctx.restore();
    }
  }

  ctx.restore(); // 结束头部变换

  // --- 招牌超大网点拳套爪（放松悠闲轻摆 / 开心大挥 / 紧张前压抱紧 / 害怕高举慌张乱挥！）---
  const armSwingAmp = (1 - parkMix) * (1 - brakeMix) * (1 - regenMix * 0.8) * Math.min(1.3, 0.35 + runAmp * 0.75);

  function drawPaw(side, rawSwing) {
    const swing = rawSwing * armSwingAmp;
    const forward = Math.max(0, swing) + happyMix * 0.15 + tenseMix * 0.12;
    const spreadGlide = regenMix * 9.5 + scaredMix * 6.5;
    const scaredFlailY = scaredMix * (-12 + Math.sin(now * 34 + side * 1.8) * 5.5);
    const tenseTuckX = -tenseMix * 3.5;
    const brakeRaiseY = -brakeMix * 10.5;
    const relaxDropY = Math.max(parkMix, relaxMix * 0.65) * 6.5;
    const armX = side * (16 + forward * 12.5 + spreadGlide + tenseTuckX - parkMix * 2.5) * sc;
    const armY = (3 - swing * 7.5 + brakeRaiseY + scaredFlailY - regenMix * 8 + relaxDropY) * sc;
    const psc = 1 + forward * 0.68 + brakeMix * 0.15 + scaredMix * 0.12;

    ctx.beginPath();
    ctx.moveTo(side * 11 * sc, 2 * sc + bodyShiftY);
    ctx.quadTo(side * 17 * sc, 10 * sc + bodyShiftY, armX, armY);
    ctx.strokePath(ink, Math.max(2.2, 4.2 * sc), "round", "round");
    if (!isGhost) {
      ctx.beginPath();
      ctx.moveTo(side * 11 * sc, 2 * sc + bodyShiftY);
      ctx.quadTo(side * 17 * sc, 10 * sc + bodyShiftY, armX, armY);
      ctx.strokePath(white, Math.max(1.2, 2.0 * sc), "round", "round");
    }

    ctx.save();
    ctx.translate(armX, armY);
    ctx.scale(psc, psc);
    ctx.beginPath();
    ctx.pathArc(0, 0, 8.2 * sc, 0, 360);
    ctx.closePath();
    if (!isGhost) {
      ctx.fillPath(white);
      if (showDither) {
        ctx.save();
        ctx.clipPath();
        drawHalftonePattern(ctx, -9 * sc, -9 * sc, 18 * sc, 18 * sc, Math.max(2.8, 3.3 * sc), Math.max(1.3, 1.6 * sc), ditherCol, true);
        ctx.restore();
      }
    }
    ctx.strokeCircle(0, 0, 8.2 * sc, ink, lw * 0.85);
    ctx.fillCircle(-side * 5.2 * sc, -4.5 * sc, 4.0 * sc, isGhost ? pal.dogClone : white);
    ctx.strokeCircle(-side * 5.2 * sc, -4.5 * sc, 4.0 * sc, ink, lw * 0.78);
    ctx.restore();
  }

  drawPaw(-1, -sinP);
  drawPaw(1, sinP);

  // 最后画踢向前方的靴子
  if (leftKick >= rightKick) {
    drawBoot(-1, leftKick);
  } else {
    drawBoot(1, rightKick);
  }

  ctx.restore();
}

function drawFlipnoteDog(ctx, cx, cy, sc, stridePhase, opts) {
  const boostMix = opts.phys.boostMix;
  // 高速/高油门/大电流冲刺时丝滑淡入 Flipnote 多重残影分身
  if (boostMix > 0.18) {
    const cloneSpread = 26 * sc * boostMix;
    const count = boostMix > 0.58 ? 2 : 1;
    for (let i = count; i >= 1; i--) {
      ctx.save();
      ctx.setAlpha((0.62 / i) * boostMix);
      drawFlipnoteDogSingle(
        ctx,
        cx - cloneSpread * i,
        cy - 2 * i * sc,
        sc * (1 - i * 0.06),
        stridePhase - i * 0.55,
        {
          pal: opts.pal,
          phys: opts.phys,
          showDither: false,
          now: opts.now,
          isGhost: true
        }
      );
      drawFlipnoteDogSingle(
        ctx,
        cx + cloneSpread * i,
        cy - 2 * i * sc,
        sc * (1 - i * 0.06),
        stridePhase - i * 0.55,
        {
          pal: opts.pal,
          phys: opts.phys,
          showDither: false,
          now: opts.now,
          isGhost: true
        }
      );
      ctx.restore();
    }
  }

  drawFlipnoteDogSingle(ctx, cx, cy, sc, stridePhase, opts);
}

// ============================================================================
// Live2D 贴屏大特写小狗（致敬视频 00:12 / 00:19 / 00:26 贴近镜头挥爪特写！）
// 2.5D 分层视差 + 呼吸伸缩 + 闪电耳二阶弹簧 + 3/4 突吻表情 + 1-bit 网点三指大爪挥手
// ============================================================================

function drawLive2DCloseUpDog(ctx, anchorX, bottomY, sc, mix, opts) {
  if (mix <= 0.015) return;
  const pal = opts.pal;
  const phys = opts.phys;
  const now = opts.now;
  const showDither = opts.showDither;

  const ink = pal.dogInk;
  const white = pal.dogWhite;
  const ditherCol = pal.dogDither;
  const earFill = pal.dogEar;
  const lw = Math.max(1.8, 3.0 * sc);

  // 2.5D Live2D 视差偏移量（由速度 4 档情绪 + IMU 倾角 + 加减速俯仰 + 呼吸联合驱动）
  const relaxMix = phys.relaxMix;
  const happyMix = phys.happyMix;
  const tenseMix = phys.tenseMix;
  const scaredMix = phys.scaredMix;

  const px = ZeewhoUtils.clamp(phys.leanDeg * 0.42, -16, 16) * sc;
  const py = ZeewhoUtils.clamp(phys.headPitch * 8.5, -10, 10) * sc;
  const breath = Math.sin(now * (2.2 + happyMix * 1.4 + tenseMix * 2.2)) * (2.6 + relaxMix * 0.8) * sc;
  const scaredShakeX = scaredMix > 0.1 ? Math.sin(now * 52) * 3.2 * sc * scaredMix : 0;
  const scaredShakeY = scaredMix > 0.1 ? Math.cos(now * 44) * 2.0 * sc * scaredMix : 0;
  const tenseCrouchY = (tenseMix * 7.5 + scaredMix * 11.0 - happyMix * 3.0) * sc;
  const squashX = 1 + phys.bodySquash * 0.055 + tenseMix * 0.04 + scaredMix * 0.05 + Math.sin(now * 2.8) * 0.014;
  const squashY = 1 - phys.bodySquash * 0.055 - tenseMix * 0.04 - scaredMix * 0.05 - Math.sin(now * 2.8) * 0.014;
  const popOffsetY = (1 - mix) * 165 * sc;
  const headTilt = ZeewhoUtils.clamp(
    phys.leanDeg * 0.32 + Math.sin(now * (2.0 + happyMix * 2.2)) * (2.2 + happyMix * 2.4) - relaxMix * 4.5 + tenseMix * 4.0 + Math.sin(now * 38) * 2.5 * scaredMix,
    -18, 18
  );
  const alertJitterX = phys.alertMix > 0.1 ? Math.sin(now * 44) * 2.2 * sc * phys.alertMix : 0;

  // 头部基准中心（紧贴舞台下半屏玻璃，绝不遮挡上方大车速！）
  const headCx = anchorX + alertJitterX + scaredShakeX + px * 0.25;
  const headCy = bottomY - 64 * sc + popOffsetY + breath + tenseCrouchY + scaredShakeY + py * 0.35;

  ctx.save();
  ctx.setAlpha(ZeewhoUtils.clamp(mix * 1.35, 0, 1));

  // --- Layer 1 (Depth -0.35): 超大 M 形闪电双耳（放松轻垂 / 开心高跳 / 紧张压风 / 害怕狂风吹平剧颤！）---
  const earSpring = phys.earLag * 0.9 * sc;
  const earSweep = (relaxMix * 8 + phys.throttleNorm * 6 + tenseMix * 16 + scaredMix * 28 - phys.alertMix * 10 - phys.brakeMix * 7) * sc;
  const earBob = Math.sin(now * (3.2 + happyMix * 3.8 + scaredMix * 28)) * (3.5 + happyMix * 3.2 + scaredMix * 2.8) * sc;

  ctx.save();
  ctx.translate(headCx - px * 0.32, headCy - py * 0.25);
  ctx.rotate(headTilt * 0.85);
  ctx.scale(squashX, squashY);

  // 左闪电大耳（经典视频巨型 M 轮廓）
  ctx.beginPath();
  ctx.moveTo(-18 * sc, -42 * sc);
  ctx.lineTo(-42 * sc, -112 * sc + earSpring + earSweep - earBob);
  ctx.lineTo(-62 * sc, -78 * sc + earSpring * 0.7 + earSweep * 0.6);
  ctx.lineTo(-86 * sc, -108 * sc + earSpring * 0.9 + earSweep * 0.8 + earBob * 0.6);
  ctx.lineTo(-104 * sc, -52 * sc + earSpring * 0.4 + earSweep * 0.3);
  ctx.lineTo(-76 * sc, -64 * sc + earSpring * 0.3);
  ctx.lineTo(-56 * sc, -34 * sc);
  ctx.closePath();
  ctx.fillPath(earFill);
  ctx.strokePath(ink, lw * 1.05, "square", "miter");

  // 右闪电大耳
  ctx.beginPath();
  ctx.moveTo(16 * sc, -44 * sc);
  ctx.lineTo(38 * sc, -110 * sc - earSpring + earSweep + earBob);
  ctx.lineTo(56 * sc, -76 * sc - earSpring * 0.7 + earSweep * 0.6);
  ctx.lineTo(78 * sc, -104 * sc - earSpring * 0.9 + earSweep * 0.8 - earBob * 0.6);
  ctx.lineTo(94 * sc, -50 * sc - earSpring * 0.4 + earSweep * 0.3);
  ctx.lineTo(68 * sc, -62 * sc - earSpring * 0.3);
  ctx.lineTo(44 * sc, -32 * sc);
  ctx.closePath();
  ctx.fillPath(earFill);
  ctx.strokePath(ink, lw * 1.05, "square", "miter");
  ctx.restore();

  // --- Layer 2 (Depth -0.15): 锯齿领口与肩胸（自然衔接画面底边）---
  ctx.save();
  ctx.translate(headCx - px * 0.12, headCy + 48 * sc + breath * 0.5);
  ctx.scale(squashX, squashY);

  // 胸肩
  ctx.beginPath();
  ctx.moveTo(-42 * sc, 36 * sc);
  ctx.quadTo(-36 * sc, 2 * sc, -18 * sc, -6 * sc);
  ctx.lineTo(24 * sc, -6 * sc);
  ctx.quadTo(44 * sc, 4 * sc, 48 * sc, 36 * sc);
  ctx.closePath();
  ctx.fillPath(white);
  if (showDither) {
    ctx.save();
    ctx.clipPath();
    drawHalftonePattern(ctx, -46 * sc, -10 * sc, 98 * sc, 50 * sc, Math.max(3.6, 4.4 * sc), Math.max(1.5, 2.0 * sc), ditherCol, true);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(-42 * sc, 36 * sc);
  ctx.quadTo(-36 * sc, 2 * sc, -18 * sc, -6 * sc);
  ctx.lineTo(24 * sc, -6 * sc);
  ctx.quadTo(44 * sc, 4 * sc, 48 * sc, 36 * sc);
  ctx.strokePath(ink, lw, "round", "round");

  // 经典锯齿领结
  ctx.beginPath();
  ctx.moveTo(-36 * sc, -8 * sc);
  ctx.lineTo(-18 * sc, 10 * sc);
  ctx.lineTo(-4 * sc, -4 * sc);
  ctx.lineTo(12 * sc, 12 * sc);
  ctx.lineTo(28 * sc, -6 * sc);
  ctx.lineTo(38 * sc, 4 * sc);
  ctx.lineTo(32 * sc, -14 * sc);
  ctx.lineTo(-30 * sc, -14 * sc);
  ctx.closePath();
  ctx.fillPath(ink);
  ctx.restore();

  // --- Layer 3 (Depth 0.0): 圆润 1-bit 网点头套 ---
  ctx.save();
  ctx.translate(headCx, headCy);
  ctx.rotate(headTilt);
  ctx.scale(squashX, squashY);

  function traceHood() {
    ctx.beginPath();
    ctx.pathArc(0, 0, 50 * sc, 0, 360);
    ctx.closePath();
  }
  traceHood();
  ctx.fillPath(white);
  if (showDither) {
    ctx.save();
    traceHood();
    ctx.clipPath();
    drawHalftonePattern(ctx, -54 * sc, -54 * sc, 108 * sc, 108 * sc, Math.max(3.6, 4.4 * sc), Math.max(1.6, 2.1 * sc), ditherCol, true);
    ctx.restore();
  }
  traceHood();
  ctx.strokePath(ink, lw * 1.1, "round", "round");

  // --- Layer 4 (Depth +0.28): 3/4 透视大脸 + 招牌突出大狗鼻吻 + 2.5D 眼神追踪！---
  ctx.save();
  ctx.translate(px * 0.34, py * 0.28);

  // 经典 3/4 侧面大脸 + 鼓起可爱大鼻吻轮廓（高度还原截图 00:26！）
  function traceFaceSnout() {
    ctx.beginPath();
    ctx.moveTo(-26 * sc, -26 * sc);
    ctx.quadTo(-4 * sc, -40 * sc, 22 * sc, -28 * sc);
    ctx.quadTo(34 * sc, -20 * sc, 36 * sc, -8 * sc);
    // 向前凸出的饱满大狗嘴吻
    ctx.quadTo(66 * sc, -12 * sc, 70 * sc, 10 * sc);
    ctx.quadTo(72 * sc, 30 * sc, 46 * sc, 34 * sc);
    ctx.quadTo(32 * sc, 36 * sc, 24 * sc, 30 * sc);
    // 圆润下巴与左脸颊
    ctx.quadTo(4 * sc, 42 * sc, -18 * sc, 32 * sc);
    ctx.quadTo(-38 * sc, 20 * sc, -36 * sc, -4 * sc);
    ctx.quadTo(-35 * sc, -18 * sc, -26 * sc, -26 * sc);
    ctx.closePath();
  }
  traceFaceSnout();
  ctx.fillPath(white);
  ctx.strokePath(ink, lw, "round", "round");

  // 鼻梁顶圆润光泽大鼻子（带白色高光点）
  const noseX = 50 * sc;
  const noseY = -2 * sc;
  ctx.beginPath();
  ctx.moveTo(noseX - 10 * sc, noseY);
  ctx.quadTo(noseX - 10 * sc, noseY - 8 * sc, noseX, noseY - 7.5 * sc);
  ctx.quadTo(noseX + 12 * sc, noseY - 7 * sc, noseX + 11 * sc, noseY + 1 * sc);
  ctx.quadTo(noseX + 10 * sc, noseY + 8 * sc, noseX - 1 * sc, noseY + 7.5 * sc);
  ctx.quadTo(noseX - 10 * sc, noseY + 7 * sc, noseX - 10 * sc, noseY);
  ctx.closePath();
  ctx.fillPath(ink);
  // 鼻子高光
  ctx.fillCircle(noseX + 3.5 * sc, noseY - 2.2 * sc, 2.6 * sc, white);

  // 2.5D 眼神追踪 + 4 档速度情绪：放松(温和半眯) / 开心(闪亮大眼+腮红) / 紧张(斜眉紧盯+汗滴) / 害怕(惊恐◎◎大眼+额头蓝线+尖叫大嘴)
  const eyeShiftX = ZeewhoUtils.clamp(phys.leanDeg * 0.16, -5, 5) * sc;
  const eyeShiftY = ZeewhoUtils.clamp(phys.headPitch * 2.5, -3, 3) * sc;
  const isScaredClose = scaredMix > 0.42;
  const isTenseClose = !isScaredClose && tenseMix > 0.42;
  const isRelaxClose = !isScaredClose && !isTenseClose && (relaxMix > 0.55 || phys.parkMix > 0.55);
  const e1x = -8 * sc + eyeShiftX;
  const e2x = 16 * sc + eyeShiftX;
  const ey = -11 * sc + eyeShiftY;

  if (isScaredClose || phys.alertMix > 0.45) {
    // 极速害怕：颤抖 ◎ ◎ 惊恐双圈眼 + 额头漫画蓝线！
    const pJitX = Math.sin(now * 62) * 1.6 * sc;
    const pJitY = Math.cos(now * 54) * 1.2 * sc;
    ctx.fillCircle(e1x, ey, 8.6 * sc, white);
    ctx.fillCircle(e2x, ey, 8.6 * sc, white);
    ctx.strokeCircle(e1x, ey, 8.6 * sc, ink, lw * 0.95);
    ctx.strokeCircle(e2x, ey, 8.6 * sc, ink, lw * 0.95);
    ctx.strokeCircle(e1x + pJitX * 0.5, ey + pJitY * 0.5, 4.6 * sc, ink, lw * 0.65);
    ctx.strokeCircle(e2x - pJitX * 0.5, ey - pJitY * 0.5, 4.6 * sc, ink, lw * 0.65);
    ctx.fillCircle(e1x + pJitX, ey + pJitY, 2.2 * sc, ink);
    ctx.fillCircle(e2x - pJitX, ey - pJitY, 2.2 * sc, ink);
    // 漫画惊恐额头竖蓝线 ||||
    if (isScaredClose) {
      const dreadCol = pal.info;
      for (let d = 0; d < 4; d++) {
        const lx = (-18 + d * 7) * sc;
        ctx.drawLine(lx, -34 * sc, lx - 1.5 * sc, -22 * sc, dreadCol, lw * 0.72, "round");
      }
    }
  } else if (phys.regenMix > 0.42 || phys.chargeMix > 0.42) {
    ctx.beginPath();
    ctx.moveTo(e1x - 6 * sc, ey + 2 * sc);
    ctx.quadTo(e1x, ey - 8 * sc, e1x + 6 * sc, ey + 2 * sc);
    ctx.moveTo(e2x - 6 * sc, ey + 2 * sc);
    ctx.quadTo(e2x, ey - 8 * sc, e2x + 6 * sc, ey + 2 * sc);
    ctx.strokePath(ink, lw * 0.95, "round", "round");
  } else if (phys.brakeMix > 0.45) {
    ctx.beginPath();
    ctx.moveTo(e1x - 6 * sc, ey - 6 * sc);
    ctx.lineTo(e1x + 5 * sc, ey);
    ctx.lineTo(e1x - 6 * sc, ey + 6 * sc);
    ctx.moveTo(e2x + 6 * sc, ey - 6 * sc);
    ctx.lineTo(e2x - 5 * sc, ey);
    ctx.lineTo(e2x + 6 * sc, ey + 6 * sc);
    ctx.strokePath(ink, lw * 0.95, "square", "miter");
  } else if (isTenseClose) {
    // 紧张专注：锐利压低斜眉 \ / + 缩紧专注眼珠！
    ctx.drawLine(e1x - 8 * sc, ey - 9 * sc, e1x + 6 * sc, ey - 4 * sc, ink, lw * 1.0, "square");
    ctx.drawLine(e2x + 8 * sc, ey - 9 * sc, e2x - 6 * sc, ey - 4 * sc, ink, lw * 1.0, "square");
    ctx.fillRect(e1x - 3.0 * sc, ey - 3.5 * sc, 6.0 * sc, 10.5 * sc, ink, 3.0 * sc);
    ctx.fillRect(e2x - 3.0 * sc, ey - 3.5 * sc, 6.0 * sc, 10.5 * sc, ink, 3.0 * sc);
    ctx.fillCircle(e1x + 1.0 * sc, ey - 1.2 * sc, 1.4 * sc, white);
    ctx.fillCircle(e2x + 1.0 * sc, ey - 1.2 * sc, 1.4 * sc, white);
  } else if (isRelaxClose) {
    // 放松悠闲：舒服半眯微笑弧眼 + 慵懒小晕红
    ctx.beginPath();
    ctx.moveTo(e1x - 7 * sc, ey - 1 * sc);
    ctx.quadTo(e1x, ey + 5.5 * sc, e1x + 7 * sc, ey - 1 * sc);
    ctx.moveTo(e2x - 7 * sc, ey - 1 * sc);
    ctx.quadTo(e2x, ey + 5.5 * sc, e2x + 7 * sc, ey - 1 * sc);
    ctx.strokePath(ink, lw * 0.95, "round", "round");
    ctx.fillCircle(-18 * sc, 2 * sc, 4.5 * sc, rgba(hexToRgb(pal.accent), 0.28));
    ctx.fillCircle(28 * sc, 2 * sc, 4.5 * sc, rgba(hexToRgb(pal.accent), 0.28));
  } else {
    // 开心元气：闪亮竖椭圆大眼 + 自然眨眼 + 元气腮红
    const openH = Math.max(0.8, 9.0 * (1 - phys.blinkMix)) * sc;
    if (openH < 2.2 * sc) {
      ctx.drawLine(e1x - 6 * sc, ey, e1x + 6 * sc, ey, ink, lw * 0.95, "round");
      ctx.drawLine(e2x - 6 * sc, ey, e2x + 6 * sc, ey, ink, lw * 0.95, "round");
    } else {
      ctx.fillRect(e1x - 3.4 * sc, ey - openH, 6.8 * sc, openH * 2, ink, 3.4 * sc);
      ctx.fillRect(e2x - 3.4 * sc, ey - openH, 6.8 * sc, openH * 2, ink, 3.4 * sc);
      ctx.fillCircle(e1x + 1.2 * sc, ey - openH * 0.45, 1.8 * sc, white);
      ctx.fillCircle(e2x + 1.2 * sc, ey - openH * 0.45, 1.8 * sc, white);
    }
    if (happyMix > 0.35) {
      ctx.fillCircle(-18 * sc, 1 * sc, 4.8 * sc, rgba(hexToRgb(pal.accent), 0.42 * happyMix));
      ctx.fillCircle(28 * sc, 1 * sc, 4.8 * sc, rgba(hexToRgb(pal.accent), 0.42 * happyMix));
    }
  }

  // 嘴巴随 4 档速度情绪变形：放松浅笑 / 开心大锯齿笑 / 紧张咬牙嘴 / 害怕张大颤抖波浪尖叫嘴！
  const mouthOpen = ZeewhoUtils.clamp(happyMix * 0.7 + phys.throttleNorm * 0.3 + phys.regenMix * 0.4, 0, 1);
  if (isScaredClose) {
    // 经典害怕尖叫波浪大嘴（上下发抖 + 露出一排白牙 + 震颤舌头）
    const mWob = Math.sin(now * 50) * 2.2 * sc;
    ctx.beginPath();
    ctx.moveTo(-14 * sc, 9 * sc + mWob);
    ctx.quadTo(6 * sc, 3 * sc - mWob, 26 * sc, 12 * sc + mWob);
    ctx.quadTo(30 * sc, 28 * sc, 10 * sc, 31 * sc - mWob);
    ctx.quadTo(-14 * sc, 30 * sc, -14 * sc, 9 * sc + mWob);
    ctx.closePath();
    ctx.fillPath(ink);
    // 惊恐露白牙
    ctx.fillRect(-7 * sc, 10 * sc, 25 * sc, 4.5 * sc, white, 1.5 * sc);
    ctx.fillRect(-4 * sc, 24 * sc, 18 * sc, 3.8 * sc, pal.accent, 2.0 * sc);
    ctx.strokePath(ink, lw * 0.9, "round", "round");
  } else if (phys.alertMix > 0.5) {
    ctx.strokeCircle(12 * sc, 16 * sc, 7 * sc, ink, lw * 0.9);
  } else if (isTenseClose) {
    // 紧张咬牙切齿紧绷嘴（发抖折线）
    const tWob = Math.sin(now * 32) * 0.8 * sc;
    ctx.beginPath();
    ctx.moveTo(-16 * sc, 14 * sc);
    ctx.lineTo(-7 * sc, 19 * sc + tWob);
    ctx.lineTo(2 * sc, 13 * sc - tWob);
    ctx.lineTo(12 * sc, 19 * sc + tWob);
    ctx.lineTo(22 * sc, 14 * sc - tWob);
    ctx.lineTo(29 * sc, 18 * sc);
    ctx.strokePath(ink, lw * 1.0, "square", "miter");
  } else {
    // 放松温和笑 / 开心元气大笑
    ctx.drawLine(-24 * sc, 8 * sc, -13 * sc, 8 * sc, ink, lw * 0.85, "round");
    const toothDrop = (9.5 + happyMix * 5.5 + mouthOpen * 4 - relaxMix * 3.0) * sc;
    ctx.beginPath();
    ctx.moveTo(-18 * sc, 8 * sc);
    ctx.lineTo(-9 * sc, 8 * sc + toothDrop);
    ctx.lineTo(1 * sc, 12.5 * sc);
    ctx.lineTo(11 * sc, 8 * sc + toothDrop * 0.92);
    ctx.lineTo(22 * sc, 14 * sc);
    ctx.lineTo(31 * sc, 22 * sc);
    ctx.strokePath(ink, lw * 0.95, "round", "round");

    // 偏热或开心冲刺吐小舌头
    const tongueAmt = Math.max(phys.heatMix, happyMix * phys.throttleNorm * 0.72);
    if (tongueAmt > 0.28) {
      const tLen = (6 + tongueAmt * 8 + Math.sin(now * 14) * 1.6) * sc;
      ctx.fillRect(6 * sc, 16 * sc, 11 * sc, tLen, pal.accent, 5 * sc);
      ctx.strokeRect(6 * sc, 16 * sc, 11 * sc, tLen, ink, lw * 0.65, 5 * sc);
    }
  }

  // 紧张/害怕/偏热：动态飞溅像素冷汗滴（害怕时大颗狂飙！）
  const closeSweat = Math.max(phys.heatMix, tenseMix * 0.72, scaredMix);
  if (closeSweat > 0.22) {
    const dp = (now * (2.2 + scaredMix * 2.6)) % 1;
    ctx.save();
    ctx.setAlpha((1 - dp * 0.65) * closeSweat);
    ctx.fillCircle(-24 * sc - dp * (8 + scaredMix * 16) * sc, -24 * sc + dp * (12 - scaredMix * 6) * sc, (4.2 + scaredMix * 2.0) * sc, pal.info);
    ctx.strokeCircle(-24 * sc - dp * (8 + scaredMix * 16) * sc, -24 * sc + dp * (12 - scaredMix * 6) * sc, (4.2 + scaredMix * 2.0) * sc, ink, lw * 0.6);
    if (scaredMix > 0.4) {
      const dp2 = (dp + 0.5) % 1;
      ctx.fillCircle(-32 * sc - dp2 * 22 * sc, -4 * sc - dp2 * 8 * sc, 4.4 * sc, pal.info);
      ctx.strokeCircle(-32 * sc - dp2 * 22 * sc, -4 * sc - dp2 * 8 * sc, 4.4 * sc, ink, lw * 0.6);
    }
    ctx.restore();
  }
  ctx.restore(); // 结束脸部视差层
  ctx.restore(); // 结束头套层

  // --- Layer 5 (Depth +0.58): 贴在屏幕玻璃上的超大 1-bit 网点三指爪（放松慢摆 / 开心欢挥 / 紧张抓紧 / 害怕死按玻璃狂颤！）---
  const waveSpeed = 2.6 + happyMix * 4.2 + tenseMix * 5.2 + phys.regenMix * 2.4;
  const waveAmp = (6 + happyMix * 12 + relaxMix * 2 - tenseMix * 4) * (1 - phys.brakeMix * 0.75) * (1 - scaredMix * 0.88);
  const scaredPawJitter = scaredMix > 0.15 ? Math.sin(now * 58) * 4.5 * scaredMix : 0;
  const waveDeg = Math.sin(now * waveSpeed) * waveAmp - 12 + relaxMix * 10 + tenseMix * 8 + scaredMix * 14 + scaredPawJitter + phys.brakeMix * 14;
  const pawCx = headCx - (86 - tenseMix * 10 - scaredMix * 14) * sc + px * 0.58 + scaredShakeX * 0.8;
  const pawCy = headCy + (6 + relaxMix * 8 - happyMix * 5 - scaredMix * 10) * sc + py * 0.45 + Math.cos(now * waveSpeed) * (3.5 * (1 - scaredMix * 0.7)) * sc;

  ctx.save();
  // 弧形网点手臂连接肩部与挥手大爪
  const shX = headCx - 24 * sc;
  const shY = headCy + 52 * sc;
  ctx.beginPath();
  ctx.moveTo(shX - 6 * sc, shY);
  ctx.quadTo(headCx - 66 * sc, shY + 6 * sc, pawCx + 6 * sc, pawCy + 16 * sc);
  ctx.lineTo(pawCx + 24 * sc, pawCy + 8 * sc);
  ctx.quadTo(headCx - 50 * sc, shY - 8 * sc, shX + 10 * sc, shY - 8 * sc);
  ctx.closePath();
  ctx.fillPath(white);
  if (showDither) {
    ctx.save();
    ctx.clipPath();
    drawHalftonePattern(ctx, pawCx - 12 * sc, pawCy, 110 * sc, 70 * sc, Math.max(3.6, 4.4 * sc), Math.max(1.5, 2.0 * sc), ditherCol, true);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(shX - 6 * sc, shY);
  ctx.quadTo(headCx - 66 * sc, shY + 6 * sc, pawCx + 6 * sc, pawCy + 16 * sc);
  ctx.moveTo(pawCx + 24 * sc, pawCy + 8 * sc);
  ctx.quadTo(headCx - 50 * sc, shY - 8 * sc, shX + 10 * sc, shY - 8 * sc);
  ctx.strokePath(ink, lw, "round", "round");

  // 超大三瓣网点爪子（贴屏挥手 + 轻微贴玻璃弹性压扁）
  ctx.translate(pawCx, pawCy);
  ctx.rotate(waveDeg);
  const pressScale = 1.04 + Math.sin(now * waveSpeed * 2) * 0.03;
  ctx.scale(pressScale, pressScale);

  function traceThreeFingerPaw() {
    ctx.beginPath();
    // 掌心底 -> 左手指 -> 中大指 -> 右拇指（高度还原截图 3 瓣胖爪！）
    ctx.moveTo(-12 * sc, 18 * sc);
    // 左瓣指
    ctx.quadTo(-44 * sc, 20 * sc, -40 * sc, -2 * sc);
    ctx.quadTo(-38 * sc, -18 * sc, -18 * sc, -10 * sc);
    // 中间主瓣指
    ctx.quadTo(-26 * sc, -38 * sc, -4 * sc, -38 * sc);
    ctx.quadTo(16 * sc, -38 * sc, 10 * sc, -12 * sc);
    // 右侧大拇指瓣
    ctx.quadTo(30 * sc, -28 * sc, 34 * sc, -8 * sc);
    ctx.quadTo(38 * sc, 12 * sc, 16 * sc, 18 * sc);
    ctx.quadTo(2 * sc, 24 * sc, -12 * sc, 18 * sc);
    ctx.closePath();
  }

  traceThreeFingerPaw();
  ctx.fillPath(white);
  if (showDither) {
    ctx.save();
    traceThreeFingerPaw();
    ctx.clipPath();
    drawHalftonePattern(ctx, -46 * sc, -44 * sc, 88 * sc, 72 * sc, Math.max(3.6, 4.4 * sc), Math.max(1.6, 2.1 * sc), ditherCol, true);
    ctx.restore();
  }
  traceThreeFingerPaw();
  ctx.strokePath(ink, lw * 1.05, "round", "round");
  ctx.restore();

  // 回充/开心时在挥手爪旁飘出小红心 / 亮青心
  if (phys.regenMix > 0.25 || phys.boostMix > 0.55) {
    const hCol = phys.regenMix > 0.25 ? pal.regen : pal.heartColor;
    for (let i = 0; i < 2; i++) {
      const hp = (now * 0.95 + i * 0.5) % 1;
      const hx = pawCx - (16 + i * 22) * sc + Math.sin(now * 3 + i) * 6 * sc;
      const hy = pawCy - (24 + hp * 46) * sc;
      drawPixelHeart(ctx, hx, hy, (7 + (1 - hp) * 4) * sc, rgba(hexToRgb(hCol), (1 - hp) * 0.85));
    }
  }

  // 告警时贴屏头顶弹 `!` 漫画气泡
  if (phys.alertMix > 0.3) {
    const bx = headCx + 68 * sc;
    const by = headCy - 46 * sc - Math.sin(now * 9) * 3 * sc;
    ctx.save();
    ctx.setAlpha(phys.alertMix);
    ctx.fillCircle(bx, by, 13 * sc, pal.danger);
    ctx.strokeCircle(bx, by, 13 * sc, white, lw * 0.75);
    ctx.drawText("!", bx, by + 1 * sc, {
      size: 18 * sc, font: "din", weight: "heavy", align: "center", baseline: "middle", color: "#FFFFFF"
    });
    ctx.restore();
  }

  ctx.restore();
}

// ============================================================================
// 中央核心主舞台：Flipnote 放射天际线 + 透视弯道公路 + 闪电耳小狗 + T0 大车速
// ============================================================================

function drawHighwayStage(ctx, r, model, pal, state, u, opts) {
  const compact = Boolean(opts && opts.compact);
  const rad = Math.max(5, 7 * u);
  const now = model.now;

  // 舞台硬边漫画外框
  drawComicPanel(ctx, r, pal, u, {
    radius: rad,
    bgColor: pal.skyBg,
    borderColor: model.isFault ? pal.danger : pal.panelBorder,
    shadowColor: model.isFault ? pal.danger : pal.panelShadow,
    borderW: Math.max(2, 2.8 * u),
    shadowOff: Math.max(3, 4.5 * u)
  });

  ctx.save();
  ctx.clipRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, Math.max(3, rad - 1));

  // 地平线与消失点（黄金 55% 分割：上半空放 T0 车速大字，下半部放公路与奔跑小狗，零遮挡！）
  const leanShift = ZeewhoUtils.clamp((model.leanDeg || 0) / 35, -1, 1) * r.w * 0.06;
  const vanX = r.x + r.w * 0.5 + leanShift;
  const horizonY = r.y + r.h * (compact ? 0.56 : 0.55);
  const speedBarH = Math.max(22 * u, r.h * (compact ? 0.105 : 0.095));
  const roadBottomY = r.bottom - speedBarH;

  // --- 1. 旋转波普放射状天际射线（低眩光暗调，绝不抢数字可读性）---
  const rayCount = 12;
  const rayRadius = Math.hypot(r.w, r.h) * 1.1;
  const rayAngleOffset = state.skyAngle;
  for (let i = 0; i < rayCount; i++) {
    const a1 = rayAngleOffset + (i / rayCount) * Math.PI * 2;
    const a2 = rayAngleOffset + ((i + 1) / rayCount) * Math.PI * 2;
    const rayCol = pal.skyRays[i % pal.skyRays.length];
    ctx.beginPath();
    ctx.moveTo(vanX, horizonY);
    ctx.lineTo(vanX + Math.cos(a1) * rayRadius, horizonY + Math.sin(a1) * rayRadius);
    ctx.lineTo(vanX + Math.cos(a2) * rayRadius, horizonY + Math.sin(a2) * rayRadius);
    ctx.closePath();
    ctx.fillPath(rayCol);
  }

  // 天空轻度网点纹理
  if (model.showDither) {
    drawHalftonePattern(
      ctx,
      r.x, r.y, r.w, horizonY - r.y + 18 * u,
      Math.max(6, 7.5 * u),
      Math.max(1.5, 2.0 * u),
      "rgba(255, 255, 255, 0.06)",
      true
    );
  }

  // 电光钴蓝或动能回充时飘落视频同款波普红心 / 亮青心
  if (pal.hearts || model.isRegen) {
    const heartCol = model.isRegen ? rgba(hexToRgb(pal.regen), 0.45) : rgba(hexToRgb(pal.heartColor), 0.46);
    for (let i = 0; i < 6; i++) {
      const hx = r.x + r.w * (0.10 + ((i * 0.17 + 0.03) % 0.82));
      const hy = r.y + ((now * (18 + (i % 3) * 7) + i * 47) % Math.max(40, (horizonY - r.y) * 0.92));
      const hs = (7 + (i % 3) * 2.5) * u;
      drawPixelHeart(ctx, hx, hy, hs, heartCol);
    }
  }

  // --- 2. 左上角 Flipnote 简笔太阳（避开模式徽章留足间距）---
  const sunR = Math.min(r.w, r.h) * (compact ? 0.044 : 0.054);
  const sunMood = (model.isFault || model.isLowSoc)
    ? "alert"
    : (model.isPark ? "park" : (model.boostMix > 0.35 ? "boost" : "cruise"));
  drawFlipnoteSun(
    ctx,
    r.x + (compact ? 36 * u : 52 * u),
    r.y + (compact ? 44 * u : 48 * u) + sunR * 1.15,
    sunR,
    sunMood,
    pal,
    now,
    u
  );

  // 远景地平线大气景深雾辉（营造广角纵深感，让远处椰子树从地平线柔滑浮现）
  ctx.drawRadialGlow(
    vanX,
    horizonY,
    Math.min(r.w, r.h) * 0.46,
    rgba(hexToRgb(pal.accent2), 0.18),
    "rgba(0, 0, 0, 0)"
  );

  // --- 3. 弧形穹顶地平线与双层透视景深网点山坡路肩 ---
  const archDrop = r.h * 0.105;
  ctx.beginPath();
  ctx.moveTo(r.x - 4, horizonY + archDrop);
  ctx.quadTo(vanX, horizonY - archDrop * 0.78, r.right + 4, horizonY + archDrop);
  ctx.lineTo(r.right + 4, roadBottomY + 4);
  ctx.lineTo(r.x - 4, roadBottomY + 4);
  ctx.closePath();
  ctx.fillPath(pal.hillFill);

  // 山坡路肩双层景深网点：远景细密浅淡 -> 近景粗大锐利
  if (model.showDither) {
    const hillTop = horizonY - archDrop * 0.85;
    const hillMidY = ZeewhoUtils.lerp(horizonY, roadBottomY, 0.46);
    ctx.save();
    ctx.clipPath();
    // 远景细网点带
    drawHalftonePattern(
      ctx,
      r.x, hillTop,
      r.w, hillMidY - hillTop + 4,
      Math.max(3.6, 4.2 * u),
      Math.max(1.2, 1.5 * u),
      rgba(hexToRgb(pal.hillDot), 0.24),
      true
    );
    // 近景粗网点带
    drawHalftonePattern(
      ctx,
      r.x, hillMidY,
      r.w, roadBottomY - hillMidY + 4,
      Math.max(5.5, 6.8 * u),
      Math.max(2.1, 2.7 * u),
      rgba(hexToRgb(pal.hillDot), 0.42),
      true
    );
    ctx.restore();
  }

  // 穹顶地平线粗描边
  ctx.beginPath();
  ctx.moveTo(r.x - 4, horizonY + archDrop);
  ctx.quadTo(vanX, horizonY - archDrop * 0.78, r.right + 4, horizonY + archDrop);
  ctx.strokePath(pal.horizonLine, Math.max(1.8, 2.5 * u), "round", "round");

  // --- 4. 弧形透视公路（鱼眼微弧透视 + 随车速实时滚动横线！）---
  const roadTopY = horizonY - archDrop * 0.30;
  const roadTopHalfW = r.w * 0.052;
  const roadBotHalfW = r.w * 0.37;

  // 公路左右边界透视函数（支持 t > 1 延伸至镜头超近景！）
  function roadHalfWAt(t) {
    const p = Math.pow(Math.max(0, t), 1.38);
    return ZeewhoUtils.lerp(roadTopHalfW, roadBotHalfW, p);
  }
  function roadCenterXAt(t) {
    const ct = ZeewhoUtils.clamp(t, 0, 1.4);
    return ZeewhoUtils.lerp(vanX, r.x + r.w * 0.5, Math.min(1, Math.pow(ct, 1.2)));
  }
  function roadYAt(t) {
    const p = Math.pow(Math.max(0, t), 1.62);
    return ZeewhoUtils.lerp(roadTopY, roadBottomY, p);
  }

  // 公路深色路面多边形
  ctx.beginPath();
  ctx.moveTo(roadCenterXAt(0) - roadHalfWAt(0), roadYAt(0));
  ctx.lineTo(roadCenterXAt(0) + roadHalfWAt(0), roadYAt(0));
  for (let i = 1; i <= 10; i++) {
    const t = i / 10;
    ctx.lineTo(roadCenterXAt(t) + roadHalfWAt(t), roadYAt(t));
  }
  for (let i = 10; i >= 1; i--) {
    const t = i / 10;
    ctx.lineTo(roadCenterXAt(t) - roadHalfWAt(t), roadYAt(t));
  }
  ctx.closePath();
  ctx.fillPath(pal.roadFill);

  // 远景路面柔雾渐隐，拉出强景深层次
  ctx.fillLinearGradient(
    r.x, roadTopY, r.w, (roadBottomY - roadTopY) * 0.32,
    r.x, roadTopY, r.x, roadTopY + (roadBottomY - roadTopY) * 0.32,
    [rgba(hexToRgb(pal.skyBg), 0.55), "rgba(0, 0, 0, 0)"]
  );

  // 滚动路面横向速度带（远细浅 -> 近粗亮，景深感拉满！）
  const stripeCount = 6;
  const phaseFrac = state.roadPhase - Math.floor(state.roadPhase);
  for (let i = 0; i < stripeCount; i++) {
    const t = (i + phaseFrac) / stripeCount;
    const sy = roadYAt(t);
    const scx = roadCenterXAt(t);
    const shw = roadHalfWAt(t);
    const slw = Math.max(1.0, (0.9 + Math.pow(t, 1.3) * 3.1) * u);
    const salpha = ZeewhoUtils.clamp(0.18 + Math.pow(t, 1.1) * 0.78, 0.15, 0.96);
    ctx.drawLine(scx - shw, sy, scx + shw, sy, rgba(hexToRgb(pal.roadStripe), salpha), slw, "butt");
  }

  // 公路中线虚线
  for (let i = 0; i < stripeCount; i++) {
    const t0 = (i + phaseFrac) / stripeCount;
    const t1 = Math.min(1, t0 + 0.08);
    if (t0 < 0.08 || t0 > 0.96) continue;
    ctx.drawLine(
      roadCenterXAt(t0), roadYAt(t0),
      roadCenterXAt(t1), roadYAt(t1),
      rgba(hexToRgb(pal.accent2), 0.18 + t0 * 0.52),
      Math.max(1.1, (0.9 + t0 * 2.4) * u),
      "butt"
    );
  }

  // 公路左右双粗边线
  const edgeW = Math.max(2, 2.8 * u);
  ctx.beginPath();
  ctx.moveTo(roadCenterXAt(0) - roadHalfWAt(0), roadYAt(0));
  for (let i = 1; i <= 10; i++) {
    const t = i / 10;
    ctx.lineTo(roadCenterXAt(t) - roadHalfWAt(t), roadYAt(t));
  }
  ctx.strokePath(pal.roadEdge, edgeW, "round", "round");

  ctx.beginPath();
  ctx.moveTo(roadCenterXAt(0) + roadHalfWAt(0), roadYAt(0));
  for (let i = 1; i <= 10; i++) {
    const t = i / 10;
    ctx.lineTo(roadCenterXAt(t) + roadHalfWAt(t), roadYAt(t));
  }
  ctx.strokePath(pal.roadEdge, edgeW, "round", "round");

  // --- 5. 三层 Z 轴景深椰子树队列（3 对错落纵深：远景小树 -> 中景路侧 -> 超近景大椰叶扫过左右上角！）---
  const palmBasePhase = (state.roadPhase * 0.26) % 1;
  const palmDepths = [];
  const palmPairs = 3;
  for (let i = 0; i < palmPairs; i++) {
    const uDepth = (palmBasePhase + i / palmPairs) % 1;
    // 映射到 t in [0.05, 1.50]：远景 -> 中景 -> 超近景大羽叶掠过镜头边缘
    palmDepths.push(0.05 + uDepth * 1.45);
  }
  palmDepths.sort(function (a, b) { return a - b; });
  const sway = Math.sin(now * 2.9);

  function renderPalmPairAtDepth(t) {
    const py = roadYAt(t);
    const pcx = roadCenterXAt(t);
    const phw = roadHalfWAt(t);
    // 强鱼眼景深缩放：远景细小(0.22) -> 中景饱满(1.0) -> 超近景大羽叶冲入左右上角(2.45)！
    const psc = (0.18 + Math.pow(t, 2.05) * (compact ? 0.95 : 1.18)) * u;
    const isNear = t > 0.92;
    const isFar = t < 0.30;
    const fadeIn = ZeewhoUtils.smoothstep(ZeewhoUtils.clamp((t - 0.05) / 0.22, 0, 1));
    const fadeOut = 1 - ZeewhoUtils.smoothstep(ZeewhoUtils.clamp((t - 1.30) / 0.20, 0, 1));
    const dofAlpha = ZeewhoUtils.clamp(fadeIn * fadeOut * (isFar ? 0.80 : (isNear ? 0.90 : 1.0)), 0, 1);
    const dofBlur = isNear
      ? ZeewhoUtils.clamp((t - 0.92) / 0.38, 0, 1)
      : (isFar ? ZeewhoUtils.clamp((0.30 - t) / 0.25, 0, 0.72) : 0);
    if (dofAlpha < 0.04) return;

    // 超近景向外大幅张开，让大椰叶贴着屏幕左右边缘飞掠（复刻截图左上/右上大叶，绝不遮挡中央车速！）
    const extraPush = isNear ? Math.pow(t - 0.92, 1.2) * r.w * 0.28 : 0;
    const offsetOut = 12 * psc + phw * 0.10 + extraPush;
    const dOpts = { alpha: dofAlpha, dofBlur: dofBlur };

    drawPixelPalm(ctx, pcx - phw - offsetOut, py, psc, -1, sway, pal, model.showDither, dOpts);
    drawPixelPalm(ctx, pcx + phw + offsetOut, py, psc, 1, -sway, pal, model.showDither, dOpts);
  }

  // 先绘远景与中景椰子树（位于小狗后方，真实前后遮挡！）
  for (let i = 0; i < palmDepths.length; i++) {
    if (palmDepths[i] < 0.74) renderPalmPairAtDepth(palmDepths[i]);
  }

  // 故障或低电时路边弹出视频 00:06 同款 `!` 路牌
  if (model.isFault || model.isLowSoc) {
    const signX = r.x + r.w * 0.135;
    const signY = roadBottomY - 32 * u;
    const sr = 12 * u;
    ctx.drawLine(signX, signY + sr, signX - 2 * u, roadBottomY - 2 * u, pal.danger, 2.5 * u, "square");
    ctx.fillCircle(signX, signY, sr, pal.panelBg);
    ctx.strokeCircle(signX, signY, sr, pal.danger, 2.2 * u);
    ctx.drawText("!", signX, signY + 0.5 * u, {
      size: 16 * u, font: "din", weight: "heavy", align: "center", baseline: "middle", color: pal.danger
    });
  }

  // --- 6. 闪电耳快乐小狗（公路奔跑 <-> Live2D 贴屏大特写丝滑弹簧切换！）---
  const closeupMix = ZeewhoUtils.clamp(model.dogPhys.closeupMix, 0, 1);
  if (model.showDog && closeupMix < 0.96) {
    const runFade = ZeewhoUtils.clamp(1 - closeupMix * 1.35, 0, 1);
    const dashZoom = 1 + closeupMix * 0.55; // 贴屏瞬间向镜头冲刺放大！
    const dogScale = Math.min(r.w / 520, r.h / 460) * (compact ? 1.15 : 1.25) * dashZoom;
    const dogY = ZeewhoUtils.lerp(roadTopY, roadBottomY, 0.58) + closeupMix * 28 * u;
    const dogX = r.x + r.w * 0.5 + leanShift * 0.65 + model.dogPhys.laneOffset * r.w * 0.09;
    ctx.save();
    ctx.setAlpha(runFade);
    drawFlipnoteDog(ctx, dogX, dogY, dogScale, state.dogPhase, {
      pal: pal,
      phys: model.dogPhys,
      showDither: model.showDither,
      now: now
    });
    ctx.restore();
  }

  // 后绘前景与超近景镜头边缘掠过的大椰子树（画在小狗之后、贴屏特写与车速板之前！）
  for (let i = 0; i < palmDepths.length; i++) {
    if (palmDepths[i] >= 0.74) renderPalmPairAtDepth(palmDepths[i]);
  }

  // --- 6b. Live2D 贴屏大特写小狗（从底部弹簧跃上屏幕玻璃挥手互动，耳尖自然藏于大车速板后方零遮挡！）---
  if (model.showDog && closeupMix > 0.015) {
    const closeScale = Math.min(r.w / 490, r.h / 455) * (compact ? 0.92 : 1.05);
    const closeAnchorX = r.x + r.w * (compact ? 0.54 : 0.53);
    drawLive2DCloseUpDog(ctx, closeAnchorX, roadBottomY, closeScale, closeupMix, {
      pal: pal,
      phys: model.dogPhys,
      showDither: model.showDither,
      now: now
    });
  }

  // --- 7. 舞台顶部状态丝带（模式印章 + 巡航/回充/故障徽章）---
  const padIn = Math.max(8, 12 * u);
  const topPillY = r.y + padIn;
  const pillH = Math.max(20, (compact ? 22 : 25) * u);

  // 左上：骑行模式硬边徽章
  const modeZh = model.modeLabel || "街道";
  const modeEn = model.modeKey === "sport" ? "SPORT" : (model.modeKey === "eco" ? "ECO" : "STREET");
  const modeText = compact ? modeZh : (modeZh + " · " + modeEn);
  const modeFontSz = Math.max(10, (compact ? 11.5 : 12.5) * u);
  const modeStyle = { size: modeFontSz, font: "din", weight: "heavy", align: "center", baseline: "middle", color: "#0B0D18" };
  const modeW = Math.max(66 * u, ctx.measureText(modeText, modeStyle).width + 18 * u);
  const modeBg = model.modeKey === "sport" ? pal.accent : (model.modeKey === "eco" ? pal.regen : pal.accent2);

  ctx.fillRect(r.x + padIn + 2.5 * u, topPillY + 2.5 * u, modeW, pillH, "#060812", 4 * u);
  ctx.fillRect(r.x + padIn, topPillY, modeW, pillH, modeBg, 4 * u);
  ctx.strokeRect(r.x + padIn, topPillY, modeW, pillH, "#060812", 1.8 * u, 4 * u);
  ctx.drawText(modeText, r.x + padIn + modeW * 0.5, topPillY + pillH * 0.5 + 0.5 * u, modeStyle);

  // 右上：实时状态徽章（故障 > 回充 > 定速巡航 > 驻车 > 极速）
  let statusText = null;
  let statusBg = pal.panelBg;
  let statusFg = pal.textSecondary;
  if (model.isFault) {
    statusText = model.faultText ? ("故障 · " + model.faultText) : "车辆故障";
    statusBg = pal.danger;
    statusFg = "#FFFFFF";
  } else if (model.isRegen) {
    statusText = "动能回充 · REGEN";
    statusBg = pal.regen;
    statusFg = "#071318";
  } else if (model.isCruise) {
    statusText = "定速巡航 · CRUISE";
    statusBg = pal.accent3;
    statusFg = "#071318";
  } else if (model.isPark) {
    statusText = "驻车 · PARK";
    statusBg = pal.accent2;
    statusFg = "#0B0D18";
  } else if (model.maxKmh > 0.5) {
    statusText = "MAX " + Math.round(model.maxKmh);
    statusBg = "rgba(11, 13, 24, 0.78)";
    statusFg = pal.textSecondary;
  }

  if (statusText) {
    const stStyle = { size: Math.max(10, (compact ? 11 : 12) * u), font: "din", weight: "heavy", align: "center", baseline: "middle", color: statusFg, monoDigits: true };
    const stW = Math.min(r.w * 0.48, Math.max(64 * u, ctx.measureText(statusText, stStyle).width + 16 * u));
    const stX = r.right - padIn - stW;
    ctx.fillRect(stX + 2 * u, topPillY + 2 * u, stW, pillH, "#060812", 4 * u);
    ctx.fillRect(stX, topPillY, stW, pillH, statusBg, 4 * u);
    ctx.strokeRect(stX, topPillY, stW, pillH, pal.panelBorder, 1.5 * u, 4 * u);
    ctx.drawText(statusText, stX + stW * 0.5, topPillY + pillH * 0.5 + 0.5 * u, stStyle);
  }

  // --- 8. T0 核心车速大字 + P/D/R 挡位印章（黄金上中视区，超高对比度零遮挡）---
  const speedInt = Math.max(0, Math.round(model.smoothSpeed));
  const speedStr = model.hasSpeed
    ? (model.showLeadingZeros ? String(speedInt).padStart(3, "0") : String(speedInt))
    : "--";

  const baseSpeedSize = Math.min(r.w * (compact ? 0.255 : 0.245), r.h * (compact ? 0.34 : 0.315));
  const speedFontSize = Math.max(44, baseSpeedSize * model.speedFontScale);
  const speedCenterY = r.y + r.h * (compact ? 0.315 : 0.305);

  const speedStyle = {
    size: speedFontSize,
    font: "din",
    weight: "heavy",
    align: "center",
    baseline: "middle",
    monoDigits: true,
    color: pal.speedBase
  };
  const measuredSpd = ctx.measureText(speedStr, speedStyle);
  const spdW = Math.max(speedFontSize * 0.95, measuredSpd.width);

  // 挡位印章尺寸
  const gearBoxSize = Math.max(26 * u, Math.min(44 * u, speedFontSize * 0.35));
  const sideBlockW = gearBoxSize + 10 * u;
  const totalBlockW = spdW + sideBlockW + 10 * u;
  const speedX = r.x + r.w * 0.5 - sideBlockW * 0.42;
  const gearX = speedX + spdW * 0.5 + 12 * u;

  // 深墨半透漫画护眼底板（保证放射线背板上 >12:1 对比度！）
  const platePadX = 16 * u;
  const platePadY = 6 * u;
  const plateW = Math.min(r.w - padIn * 2, totalBlockW + platePadX * 2);
  const plateH = Math.min(horizonY - topPillY - pillH - 6 * u, speedFontSize * 0.94 + platePadY * 2);
  const plateX = r.x + (r.w - plateW) * 0.5;
  const plateY = speedCenterY - plateH * 0.5;
  ctx.fillRect(plateX + 3.5 * u, plateY + 3.5 * u, plateW, plateH, "rgba(0, 0, 0, 0.52)", 8 * u);
  ctx.fillRect(plateX, plateY, plateW, plateH, pal.speedPlate, 8 * u);
  ctx.strokeRect(plateX, plateY, plateW, plateH, rgba(hexToRgb(pal.panelBorder), 0.34), 1.6 * u, 8 * u);

  // 漫画硬边双层投影 + 电量填充大车速（复用 shared/speed-battery-fill.js）
  const offPx = Math.max(3, 5 * u);
  ctx.drawText(speedStr, speedX + offPx, speedCenterY + offPx, {
    size: speedFontSize,
    font: "din",
    weight: "heavy",
    align: "center",
    baseline: "middle",
    monoDigits: true,
    color: pal.speedShadow,
    skipBatteryFill: true
  });
  ctx.drawText(speedStr, speedX + offPx * 0.45, speedCenterY + offPx * 0.45, {
    size: speedFontSize,
    font: "din",
    weight: "heavy",
    align: "center",
    baseline: "middle",
    monoDigits: true,
    color: "#05070E",
    skipBatteryFill: true
  });

  const batFillSpec = resolveSpeedBatteryFill(model.rawData, pal.speedFill, { soc: model.soc });
  drawSpeedBatteryText(ctx, speedStr, speedX, speedCenterY, {
    size: speedFontSize,
    font: "din",
    weight: "heavy",
    align: "center",
    baseline: "middle",
    monoDigits: true,
    color: pal.speedBase,
    strokeColor: "#05070E",
    strokeWidth: Math.max(2, 3.2 * u)
  }, batFillSpec, {
    glyphHeightRatio: 0.74
  });

  // 右侧：P / D / R 挡位硬边方块印章 + km/h 单位
  const gearCode = model.gear || "--";
  const gearBg = gearCode === "P"
    ? pal.accent2
    : (gearCode === "R" ? pal.danger : (gearCode === "D" ? pal.accent : pal.panelBgAlt));
  const gearFg = (gearCode === "P") ? "#0B0D18" : "#FFFFFF";
  const gearY = speedCenterY - gearBoxSize * 0.72;

  ctx.fillRect(gearX + 2.5 * u, gearY + 2.5 * u, gearBoxSize, gearBoxSize, "#060812", 5 * u);
  ctx.fillRect(gearX, gearY, gearBoxSize, gearBoxSize, gearBg, 5 * u);
  ctx.strokeRect(gearX, gearY, gearBoxSize, gearBoxSize, pal.panelBorder, 1.8 * u, 5 * u);
  ctx.drawText(gearCode, gearX + gearBoxSize * 0.5, gearY + gearBoxSize * 0.5 + 0.5 * u, {
    size: gearBoxSize * 0.62,
    font: "din",
    weight: "heavy",
    align: "center",
    baseline: "middle",
    monoDigits: true,
    color: gearFg
  });

  ctx.drawText("km/h", gearX + gearBoxSize * 0.5, gearY + gearBoxSize + 12 * u, {
    size: Math.max(11, 13 * u),
    font: "din",
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: pal.textSecondary
  });

  // --- 9. 底部线性像素速度带（24 格像素刻度 + 红区 + 峰值标记）---
  const barY = roadBottomY;
  ctx.fillRect(r.x, barY, r.w, speedBarH, "#090B14");
  ctx.drawLine(r.x, barY, r.right, barY, pal.panelBorder, Math.max(1.5, 2 * u), "butt");

  const segCount = 24;
  const barPadX = Math.max(10, 14 * u);
  const segGap = Math.max(2, 3.2 * u);
  const usableW = Math.max(40, r.w - barPadX * 2);
  const segW = (usableW - segGap * (segCount - 1)) / segCount;
  const segH = Math.max(8, speedBarH * 0.48);
  const segY = barY + (speedBarH - segH) * 0.5;
  const speedRatio = ZeewhoUtils.clamp(model.smoothSpeed / model.scaleMax, 0, 1);
  const activeSegs = Math.round(speedRatio * segCount);
  const peakIdx = model.maxKmh > 1
    ? Math.min(segCount - 1, Math.floor(ZeewhoUtils.clamp(model.maxKmh / model.scaleMax, 0, 1) * segCount))
    : -1;
  const redStartIdx = Math.floor(segCount * 0.82);

  for (let i = 0; i < segCount; i++) {
    const sx = r.x + barPadX + i * (segW + segGap);
    const isRed = i >= redStartIdx;
    const isLit = i < activeSegs;
    let fillCol;
    if (isLit) {
      if (isRed) fillCol = pal.danger;
      else if (i >= segCount * 0.58) fillCol = pal.accent2;
      else fillCol = model.isRegen ? pal.regen : pal.accent3;
    } else {
      fillCol = isRed ? "rgba(255, 59, 92, 0.22)" : "rgba(241, 245, 255, 0.12)";
    }
    ctx.fillRect(sx, segY, segW, segH, fillCol, 1.5 * u);

    // 峰值游标
    if (i === peakIdx && peakIdx >= activeSegs) {
      ctx.fillRect(sx, segY - 2 * u, segW, segH + 4 * u, pal.accent2, 1.5 * u);
    }
  }

  ctx.restore();
}

// ============================================================================
// T1 左侧漫画格：剩余电量 SOC + 预计续航 + 电压 + 10 格像素电量条
// ============================================================================

function drawBatteryCard(ctx, r, model, pal, u) {
  const isLow = model.isLowSoc;
  const isCrit = model.soc != null && model.soc <= 15;
  const accent = isCrit ? pal.danger : (isLow ? pal.warn : pal.regen);

  drawComicPanel(ctx, r, pal, u, {
    accentBar: true,
    accentBarColor: accent,
    borderColor: isCrit ? pal.danger : pal.panelBorder,
    cornerDither: model.showDither,
    cornerDitherColor: rgba(hexToRgb(accent), 0.22)
  });

  const pad = Math.max(9, 13 * u);
  const titleY = r.y + pad + 6 * u;

  // 卡片标题
  ctx.drawText("剩余电量", r.x + pad, titleY, {
    size: Math.max(11, 13 * u), font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted
  });
  if (model.isCharging) {
    ctx.drawText("充电中", r.right - pad, titleY, {
      size: Math.max(10, 11.5 * u), font: "system", weight: "bold", align: "right", baseline: "middle", color: pal.regen
    });
  } else if (model.soc != null && model.soc <= 20) {
    ctx.drawText("低电量", r.right - pad, titleY, {
      size: Math.max(10, 11.5 * u), font: "system", weight: "bold", align: "right", baseline: "middle", color: pal.danger
    });
  }

  // 主 SOC 大数字
  const socStr = model.soc != null ? String(Math.round(model.smoothSoc)) : "--";
  const socSz = Math.min(r.w * 0.27, r.h * 0.27, 54 * u);
  const socY = r.y + r.h * 0.34;
  ctx.drawText(socStr, r.x + pad, socY, {
    size: socSz, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: accent
  });
  const socW = ctx.measureText(socStr, { size: socSz, font: "din", weight: "heavy", monoDigits: true }).width;
  ctx.drawText("%", r.x + pad + socW + 4 * u, socY + socSz * 0.14, {
    size: Math.max(13, socSz * 0.38), font: "din", weight: "bold", align: "left", baseline: "middle", color: pal.textSecondary
  });

  // 10 格像素电池条
  const barY = r.y + r.h * 0.54;
  const barH = Math.max(10, Math.min(16 * u, r.h * 0.085));
  const segs = 10;
  const gap = Math.max(2.5, 3.5 * u);
  const sw = (r.w - pad * 2 - gap * (segs - 1)) / segs;
  const lit = model.soc != null ? Math.round((ZeewhoUtils.clamp(model.smoothSoc, 0, 100) / 100) * segs) : 0;
  for (let i = 0; i < segs; i++) {
    const sx = r.x + pad + i * (sw + gap);
    ctx.fillRect(sx, barY, sw, barH, i < lit ? accent : "rgba(255,255,255,0.12)", 2 * u);
  }

  // 预计续航（一级生命线突出展示）+ 实时电压
  const botY = r.y + r.h * 0.77;
  ctx.drawLine(r.x + pad, barY + barH + 10 * u, r.right - pad, barY + barH + 10 * u, pal.divider, 1.2 * u, "butt");

  // 左：预计续航
  ctx.drawText("预计续航", r.x + pad, botY - 12 * u, {
    size: Math.max(10, 11.5 * u), font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted
  });
  const rangeStr = model.rangeKm != null ? (Math.round(model.rangeKm) + " km") : "-- km";
  ctx.drawText(rangeStr, r.x + pad, botY + 12 * u, {
    size: Math.min(r.w * 0.14, 24 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.accent2
  });

  // 右：实时电压
  ctx.drawText("电压", r.right - pad, botY - 12 * u, {
    size: Math.max(10, 11.5 * u), font: "system", weight: "bold", align: "right", baseline: "middle", color: pal.textMuted
  });
  const voltStr = model.voltage != null ? (model.voltage.toFixed(1) + " V") : "-- V";
  ctx.drawText(voltStr, r.right - pad, botY + 12 * u, {
    size: Math.min(r.w * 0.12, 20 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.textPrimary
  });
}

// ============================================================================
// T1 左下漫画格：独立双轮胎压（前胎 / 后胎，异常标红预警）
// ============================================================================

function isTireAbnormal(bar) {
  return bar != null && isFinite(bar) && (bar < 1.8 || bar > 3.2);
}

function drawTireCard(ctx, r, model, pal, u) {
  const fAbn = isTireAbnormal(model.frontBar);
  const rAbn = isTireAbnormal(model.rearBar);
  const anyAbn = fAbn || rAbn;

  drawComicPanel(ctx, r, pal, u, {
    accentBar: true,
    accentBarColor: anyAbn ? pal.danger : pal.accent3,
    borderColor: anyAbn ? pal.danger : pal.panelBorder,
    shadowColor: anyAbn ? pal.danger : pal.panelShadow,
    cornerDither: model.showDither,
    cornerDitherColor: rgba(hexToRgb(anyAbn ? pal.danger : pal.accent3), 0.18)
  });

  const pad = Math.max(9, 13 * u);
  const titleY = r.y + pad + 6 * u;

  ctx.drawText("双轮胎压", r.x + pad, titleY, {
    size: Math.max(11, 13 * u), font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted
  });
  ctx.drawText(anyAbn ? "气压异常" : "BAR", r.right - pad, titleY, {
    size: Math.max(10, 11.5 * u), font: "din", weight: "bold", align: "right", baseline: "middle",
    color: anyAbn ? pal.danger : pal.textMuted
  });

  // 左右独立前/后胎分栏
  const colGap = 8 * u;
  const cellY = titleY + 16 * u;
  const cellH = Math.max(44 * u, r.bottom - cellY - pad);
  const cellW = (r.w - pad * 2 - colGap) * 0.5;

  function drawWheelCell(x, label, barVal, tempC, abn) {
    const bg = abn ? "rgba(255, 59, 92, 0.18)" : pal.panelBgAlt;
    const bdr = abn ? pal.danger : rgba(hexToRgb(pal.panelBorder), 0.25);
    ctx.fillRect(x, cellY, cellW, cellH, bg, 5 * u);
    ctx.strokeRect(x, cellY, cellW, cellH, bdr, abn ? 2 * u : 1.2 * u, 5 * u);

    ctx.drawText(label, x + cellW * 0.5, cellY + cellH * 0.22, {
      size: Math.max(10, 11.5 * u), font: "system", weight: "bold", align: "center", baseline: "middle",
      color: abn ? pal.danger : pal.textMuted
    });
    const valStr = barVal != null ? barVal.toFixed(2) : "--";
    ctx.drawText(valStr, x + cellW * 0.5, cellY + cellH * 0.57, {
      size: Math.min(cellW * 0.34, cellH * 0.38, 28 * u), font: "din", weight: "heavy", align: "center", baseline: "middle",
      monoDigits: true, color: abn ? pal.danger : pal.textPrimary
    });
    const subStr = tempC != null ? (Math.round(tempC) + "°C") : "bar";
    ctx.drawText(subStr, x + cellW * 0.5, cellY + cellH * 0.85, {
      size: Math.max(9.5, 10.5 * u), font: "din", weight: "bold", align: "center", baseline: "middle",
      monoDigits: true, color: pal.textMuted
    });
  }

  drawWheelCell(r.x + pad, "前胎", model.frontBar, model.frontTempC, fAbn);
  drawWheelCell(r.x + pad + cellW + colGap, "后胎", model.rearBar, model.rearTempC, rAbn);
}

// ============================================================================
// T1 右上漫画格：实时功率 + 双向像素波形 + 峰值功率
// ============================================================================

function drawPowerCard(ctx, r, model, pal, state, u) {
  const isRegen = model.isRegen;
  const pwrAccent = isRegen ? pal.regen : (Math.abs(model.smoothPower) >= 3500 ? pal.danger : pal.accent);

  drawComicPanel(ctx, r, pal, u, {
    accentBar: true,
    accentBarColor: pwrAccent,
    borderColor: pal.panelBorder,
    cornerDither: model.showDither,
    cornerDitherColor: rgba(hexToRgb(pwrAccent), 0.22)
  });

  const pad = Math.max(9, 13 * u);
  const titleY = r.y + pad + 6 * u;

  ctx.drawText("实时功率", r.x + pad, titleY, {
    size: Math.max(11, 13 * u), font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted
  });
  ctx.drawText(isRegen ? "REGEN" : "OUT", r.right - pad, titleY, {
    size: Math.max(10, 11.5 * u), font: "din", weight: "heavy", align: "right", baseline: "middle", color: pwrAccent
  });

  // 功率大号数字（带单位防抖）
  const pwrParts = model.hasPower
    ? formatPowerParts(model.smoothPower, model.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 })
    : { num: "--", unit: parsePowerUnitMode(model.powerUnit) === "kw" ? "kW" : "W" };

  const pwrSz = Math.min(r.w * 0.22, r.h * 0.24, 44 * u);
  const pwrY = r.y + r.h * 0.33;
  ctx.drawText(pwrParts.num, r.x + pad, pwrY, {
    size: pwrSz, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pwrAccent,
    maxWidth: r.w - pad * 2 - 34 * u
  });
  ctx.drawText(pwrParts.unit, r.right - pad, pwrY + pwrSz * 0.14, {
    size: Math.max(12, 15 * u), font: "din", weight: "bold", align: "right", baseline: "middle", color: pal.textSecondary
  });

  // 20 格双向像素功率历史波形图
  const scopeY = r.y + r.h * 0.49;
  const scopeH = Math.max(26 * u, r.h * 0.22);
  const scopeW = r.w - pad * 2;
  const zeroY = scopeY + scopeH * 0.68;

  ctx.fillRect(r.x + pad, scopeY, scopeW, scopeH, pal.panelBgAlt, 4 * u);
  ctx.drawLine(r.x + pad + 2, zeroY, r.right - pad - 2, zeroY, pal.divider, 1 * u, "butt");

  const hist = state.powerHistory;
  const count = hist.length;
  if (model.hasPower && count > 0) {
    const gap = Math.max(1.5, 2.2 * u);
    const bw = Math.max(2, (scopeW - 8 * u - gap * (count - 1)) / count);
    const maxRef = Math.max(3000, model.peakPowerW || 3000);
    for (let i = 0; i < count; i++) {
      const val = hist[i];
      const bx = r.x + pad + 4 * u + i * (bw + gap);
      if (val >= 0) {
        const bh = Math.max(2, ZeewhoUtils.clamp(val / maxRef, 0, 1) * (zeroY - scopeY - 3 * u));
        ctx.fillRect(bx, zeroY - bh, bw, bh, val >= 3500 ? pal.danger : pal.accent, 1 * u);
      } else {
        const bh = Math.max(2, ZeewhoUtils.clamp(-val / 2000, 0, 1) * (scopeY + scopeH - zeroY - 3 * u));
        ctx.fillRect(bx, zeroY, bw, bh, pal.regen, 1 * u);
      }
    }
  } else {
    ctx.drawText("无功率信号", r.x + pad + scopeW * 0.5, scopeY + scopeH * 0.5, {
      size: Math.max(10, 11.5 * u), font: "system", weight: "bold", align: "center", baseline: "middle", color: pal.textMuted
    });
  }

  // 峰值输出 & 峰值回充
  const footY = r.y + r.h * 0.84;
  ctx.drawText("峰值输出", r.x + pad, footY - 9 * u, {
    size: Math.max(10, 11 * u), font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted
  });
  const peakOut = model.peakPowerW > 0
    ? formatPowerParts(model.peakPowerW, model.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }).full
    : "--";
  ctx.drawText(peakOut, r.x + pad, footY + 9 * u, {
    size: Math.max(12, 15 * u), font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textPrimary
  });

  ctx.drawText("峰值回充", r.right - pad, footY - 9 * u, {
    size: Math.max(10, 11 * u), font: "system", weight: "bold", align: "right", baseline: "middle", color: pal.textMuted
  });
  const peakReg = model.peakRegenW > 0
    ? formatPowerParts(model.peakRegenW, model.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }).full
    : "--";
  ctx.drawText(peakReg, r.right - pad, footY + 9 * u, {
    size: Math.max(12, 15 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.regen
  });
}

// ============================================================================
// T1 右下漫画格：本次里程 + 骑行时长 + 均速
// ============================================================================

function drawTripCard(ctx, r, model, pal, u) {
  drawComicPanel(ctx, r, pal, u, {
    accentBar: true,
    accentBarColor: pal.accent2,
    borderColor: pal.panelBorder,
    cornerDither: model.showDither,
    cornerDitherColor: rgba(hexToRgb(pal.accent2), 0.18)
  });

  const pad = Math.max(9, 13 * u);
  const titleY = r.y + pad + 6 * u;

  ctx.drawText("本次里程", r.x + pad, titleY, {
    size: Math.max(11, 13 * u), font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted
  });
  ctx.drawText("TRIP", r.right - pad, titleY, {
    size: Math.max(10, 11.5 * u), font: "din", weight: "bold", align: "right", baseline: "middle", color: pal.accent2
  });

  const distStr = model.distanceKm != null ? model.distanceKm.toFixed(1) : "--";
  const distSz = Math.min(r.w * 0.24, r.h * 0.30, 42 * u);
  const distY = r.y + r.h * 0.44;
  ctx.drawText(distStr, r.x + pad, distY, {
    size: distSz, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.textPrimary
  });
  const distW = ctx.measureText(distStr, { size: distSz, font: "din", weight: "heavy", monoDigits: true }).width;
  ctx.drawText("km", r.x + pad + distW + 5 * u, distY + distSz * 0.16, {
    size: Math.max(12, 15 * u), font: "din", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted
  });

  // 底部两项：时长 & 均速
  const botY = r.bottom - pad - 11 * u;
  ctx.drawLine(r.x + pad, botY - 16 * u, r.right - pad, botY - 16 * u, pal.divider, 1.2 * u, "butt");

  const durStr = model.durationSec != null && model.durationSec > 0
    ? ZeewhoUtils.formatDuration(model.durationSec)
    : "00:00";
  ctx.drawText("时长 " + durStr, r.x + pad, botY, {
    size: Math.max(11, 13 * u), font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary
  });

  const avgStr = model.avgKmh != null && model.avgKmh > 0.1
    ? ("均速 " + Math.round(model.avgKmh))
    : "均速 --";
  ctx.drawText(avgStr, r.right - pad, botY, {
    size: Math.max(11, 13 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.textSecondary
  });
}

// ============================================================================
// 导航分屏模式：左下无损 T1 生命线三格坞（SOC/续航 + 实时功率 + 里程/双轮胎压零丢失）
// ============================================================================

function drawNavLifelineDock(ctx, r, model, pal, u) {
  const gap = Math.max(6, 9 * u);
  const w1 = Math.round((r.w - gap * 2) * 0.34);
  const w2 = Math.round((r.w - gap * 2) * 0.34);
  const w3 = Math.max(40, r.w - gap * 2 - w1 - w2);

  const c1 = makeRect(r.x, r.y, w1, r.h);
  const c2 = makeRect(c1.right + gap, r.y, w2, r.h);
  const c3 = makeRect(c2.right + gap, r.y, w3, r.h);
  const pad = Math.max(7, 10 * u);

  // Cell 1: 电量 + 续航 + 电压
  const socAccent = (model.soc != null && model.soc <= 15) ? pal.danger : (model.isLowSoc ? pal.warn : pal.regen);
  drawComicPanel(ctx, c1, pal, u, { accentBar: true, accentBarColor: socAccent, shadowOff: 3 * u });
  ctx.drawText("电量 · 续航", c1.x + pad, c1.y + pad + 4 * u, {
    size: Math.max(10, 11.5 * u), font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted
  });
  const socStr = model.soc != null ? (Math.round(model.smoothSoc) + "%") : "--%";
  ctx.drawText(socStr, c1.x + pad, c1.y + c1.h * 0.48, {
    size: Math.min(c1.w * 0.25, c1.h * 0.32, 32 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: socAccent
  });
  const rngStr = model.rangeKm != null ? (Math.round(model.rangeKm) + " km") : "-- km";
  ctx.drawText(rngStr, c1.right - pad, c1.y + c1.h * 0.48, {
    size: Math.min(c1.w * 0.16, 20 * u), font: "din", weight: "heavy", align: "right", baseline: "middle", monoDigits: true, color: pal.accent2
  });
  const voltStr = model.voltage != null ? (model.voltage.toFixed(1) + " V") : "-- V";
  ctx.drawText("电压 " + voltStr, c1.x + pad, c1.bottom - pad - 4 * u, {
    size: Math.max(10, 12 * u), font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary
  });

  // Cell 2: 实时功率 + 峰值
  const pwrAccent = model.isRegen ? pal.regen : pal.accent;
  drawComicPanel(ctx, c2, pal, u, { accentBar: true, accentBarColor: pwrAccent, shadowOff: 3 * u });
  ctx.drawText("实时功率", c2.x + pad, c2.y + pad + 4 * u, {
    size: Math.max(10, 11.5 * u), font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted
  });
  ctx.drawText(model.isRegen ? "REGEN" : "OUT", c2.right - pad, c2.y + pad + 4 * u, {
    size: Math.max(9.5, 10.5 * u), font: "din", weight: "heavy", align: "right", baseline: "middle", color: pwrAccent
  });
  const pwrParts = model.hasPower
    ? formatPowerParts(model.smoothPower, model.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 })
    : { num: "--", unit: "W", full: "-- W" };
  ctx.drawText(pwrParts.full, c2.x + pad, c2.y + c2.h * 0.48, {
    size: Math.min(c2.w * 0.18, c2.h * 0.28, 28 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pwrAccent,
    maxWidth: c2.w - pad * 2
  });
  const peakStr = model.peakPowerW > 0
    ? ("峰值 " + formatPowerParts(model.peakPowerW, model.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }).full)
    : "峰值 --";
  ctx.drawText(peakStr, c2.x + pad, c2.bottom - pad - 4 * u, {
    size: Math.max(10, 12 * u), font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary
  });

  // Cell 3: 本次里程 + 独立双轮胎压（兜底保留，绝不丢失！）
  const fAbn = isTireAbnormal(model.frontBar);
  const rAbn = isTireAbnormal(model.rearBar);
  const anyAbn = fAbn || rAbn;
  drawComicPanel(ctx, c3, pal, u, {
    accentBar: true,
    accentBarColor: anyAbn ? pal.danger : pal.accent3,
    borderColor: anyAbn ? pal.danger : pal.panelBorder,
    shadowOff: 3 * u
  });
  ctx.drawText("里程 · 胎压", c3.x + pad, c3.y + pad + 4 * u, {
    size: Math.max(10, 11.5 * u), font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted
  });
  const distStr = model.distanceKm != null ? (model.distanceKm.toFixed(1) + " km") : "-- km";
  ctx.drawText(distStr, c3.x + pad, c3.y + c3.h * 0.46, {
    size: Math.min(c3.w * 0.19, c3.h * 0.28, 26 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.textPrimary
  });
  const fStr = model.frontBar != null ? ("前 " + model.frontBar.toFixed(2)) : "前 --";
  const rStr = model.rearBar != null ? ("后 " + model.rearBar.toFixed(2)) : "后 --";
  ctx.drawText(fStr, c3.x + pad, c3.bottom - pad - 4 * u, {
    size: Math.max(10, 12 * u), font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true,
    color: fAbn ? pal.danger : pal.accent3
  });
  ctx.drawText(rStr, c3.right - pad, c3.bottom - pad - 4 * u, {
    size: Math.max(10, 12 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true,
    color: rAbn ? pal.danger : pal.accent3
  });
}

// ============================================================================
// 导航分屏右侧漫画分镜容器（严格仅在 data.nav.active 时调用 drawNavViewport）
// ============================================================================

function drawNavComicPanel(ctx, r, model, pal, navMix, u) {
  const rad = Math.max(5, 7 * u);
  drawComicPanel(ctx, r, pal, u, {
    radius: rad,
    bgColor: pal.panelBg,
    borderColor: pal.info,
    shadowColor: pal.panelShadow,
    borderW: Math.max(2, 2.5 * u),
    shadowOff: Math.max(3, 4 * u)
  });

  const nav = model.nav || {};
  const headerH = Math.max(24, 28 * u);
  const pad = Math.max(8, 12 * u);

  // 顶部简洁漫画分镜眉条（不与 drawNavViewport 内部转向/红灯重复，给地图最大视野）
  ctx.save();
  ctx.clipRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, Math.max(3, rad - 1));
  ctx.fillRect(r.x, r.y, r.w, headerH, pal.panelBgAlt);
  ctx.drawLine(r.x, r.y + headerH, r.right, r.y + headerH, pal.info, 1.5 * u, "butt");

  const badgeW = 36 * u;
  ctx.fillRect(r.x + pad, r.y + 5 * u, badgeW, headerH - 10 * u, pal.info, 3 * u);
  ctx.drawText("NAV", r.x + pad + badgeW * 0.5, r.y + headerH * 0.5 + 0.5 * u, {
    size: Math.max(9.5, 10.5 * u), font: "din", weight: "heavy", align: "center", baseline: "middle", color: "#071018"
  });
  ctx.drawText("高德导航", r.x + pad + badgeW + 8 * u, r.y + headerH * 0.5, {
    size: Math.max(10.5, 12 * u), font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textSecondary
  });

  if (nav.remainDistanceM != null && nav.remainDistanceM > 0) {
    const remTime = nav.remainTimeSec != null && nav.remainTimeSec > 0
      ? (" · " + ZeewhoUtils.formatDuration(nav.remainTimeSec))
      : "";
    ctx.drawText("剩余 " + ZeewhoUtils.formatDistance(nav.remainDistanceM) + remTime, r.right - pad, r.y + headerH * 0.5, {
      size: Math.max(10.5, 12 * u), font: "din", weight: "bold", align: "right", baseline: "middle",
      monoDigits: true, color: pal.info
    });
  }
  ctx.restore();

  // 无缝嵌入高德导航地图视窗
  const mapInset = Math.max(3, 4 * u);
  const mapX = r.x + mapInset;
  const mapY = r.y + headerH + mapInset;
  const mapW = Math.max(20, r.w - mapInset * 2);
  const mapH = Math.max(20, r.h - headerH - mapInset * 2);

  ctx.drawNavViewport(mapX, mapY, mapW, mapH, {
    style: "seamless",
    accentColor: pal.info,
    bgColor: pal.panelBg,
    radius: Math.max(3, 5 * u),
    alpha: ZeewhoUtils.clamp(navMix, 0.05, 1)
  });
}

// ============================================================================
// T2 顶部状态眉栏（Flipnote 帧标风格：时间 / BLE & GPS & 测速源 / 手机电量）
// ============================================================================

function drawTopStatusBar(ctx, r, model, pal, u, barFontScale) {
  const fs = Math.max(11, 13.5 * u * barFontScale);
  const pad = Math.max(10, 14 * u);
  const cy = r.y + r.h * 0.5;

  // 眉栏底板 + 底部像素双线
  ctx.fillRect(r.x, r.y, r.w, r.h, pal.panelBg, 5 * u);
  ctx.strokeRect(r.x, r.y, r.w, r.h, rgba(hexToRgb(pal.panelBorder), 0.35), 1.5 * u, 5 * u);

  // 左侧：Flipnote 标志徽章 + 时间
  const tagText = "FLIP";
  const tagW = Math.max(38 * u, 42 * u * barFontScale);
  const tagH = Math.max(18, r.h * 0.62);
  ctx.fillRect(r.x + pad, cy - tagH * 0.5, tagW, tagH, pal.accent, 3 * u);
  ctx.drawText(tagText, r.x + pad + tagW * 0.5, cy + 0.5 * u, {
    size: Math.max(10, fs * 0.85), font: "din", weight: "heavy", align: "center", baseline: "middle", color: "#0B0D18"
  });

  const timeStr = model.hhmm || "--:--";
  ctx.drawText(timeStr, r.x + pad + tagW + 10 * u, cy + 0.5 * u, {
    size: fs * 1.15, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.textPrimary
  });

  // 中间：BLE / 外设硬件通道 / GPS / 测速源状态胶囊
  const srcLabel = model.speedSource === "vehicle" ? "车速:车辆" : (model.speedSource === "gps" ? "车速:GPS" : "测速:--");
  const hwLabel = model.hwTagText
    ? model.hwTagText
    : (model.bleConnected ? "BLE 已连" : "BLE 离线");
  const gpsLabel = model.gpsFix ? "GPS 定位" : "GPS 搜索";

  const centerStart = r.x + r.w * 0.5;
  ctx.drawText(hwLabel, centerStart - 108 * u, cy, {
    size: fs * 0.90, font: "system", weight: "bold", align: "center", baseline: "middle",
    color: (model.bleConnected || model.hwTagText) ? pal.regen : pal.textMuted
  });
  ctx.drawText("|", centerStart - 46 * u, cy, {
    size: fs * 0.85, font: "din", weight: "bold", align: "center", baseline: "middle", color: pal.divider
  });
  ctx.drawText(gpsLabel, centerStart + 4 * u, cy, {
    size: fs * 0.92, font: "system", weight: "bold", align: "center", baseline: "middle",
    color: model.gpsFix ? pal.info : pal.textMuted
  });
  ctx.drawText("|", centerStart + 52 * u, cy, {
    size: fs * 0.85, font: "din", weight: "bold", align: "center", baseline: "middle", color: pal.divider
  });
  ctx.drawText(srcLabel, centerStart + 104 * u, cy, {
    size: fs * 0.92, font: "system", weight: "bold", align: "center", baseline: "middle",
    color: pal.textSecondary
  });

  // 右侧：手机电量图形 + 百分比
  const pPct = model.phoneBatteryPct;
  const pStr = pPct != null ? (Math.round(pPct) + "%") : "--%";
  const pCol = (pPct != null && pPct <= 20) ? pal.danger : (model.phoneCharging ? pal.regen : pal.textPrimary);
  ctx.drawText("手机 " + pStr, r.right - pad, cy, {
    size: fs * 0.95, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pCol
  });
}

// ============================================================================
// T3 底部车况通栏（总里程 / 电机与电池温度 / 电芯压差 / 实时航向）
// ============================================================================

function drawBottomStatusBar(ctx, r, model, pal, u, barFontScale) {
  const fs = Math.max(10.5, 13 * u * barFontScale);
  const pad = Math.max(10, 14 * u);
  const cy = r.y + r.h * 0.5;

  ctx.fillRect(r.x, r.y, r.w, r.h, pal.panelBg, 5 * u);
  ctx.strokeRect(r.x, r.y, r.w, r.h, rgba(hexToRgb(pal.panelBorder), 0.32), 1.4 * u, 5 * u);

  // 4 格均匀分布（屏幕信息角标开启时右侧自动留空防重叠）
  const rightSafe = model.showScreenInfo ? 128 * u : 0;
  const usableW = Math.max(120, r.w - pad * 2 - rightSafe);
  const slotW = usableW / 4;

  // 1. 总里程
  const odoStr = model.odometerKm != null ? (Math.round(model.odometerKm) + " km") : "-- km";
  ctx.drawText("总里程 " + odoStr, r.x + pad, cy, {
    size: fs, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary
  });

  // 2. 电机 / 电池温度
  const mTemp = model.motorTempC != null ? (Math.round(model.motorTempC) + "°C") : "--";
  const bTemp = model.batteryTempC != null ? (Math.round(model.batteryTempC) + "°C") : "--";
  const tempWarn = (model.motorTempC != null && model.motorTempC >= 85) || (model.batteryTempC != null && model.batteryTempC >= 55);
  ctx.drawText("电机 " + mTemp + " / 电池 " + bTemp, r.x + pad + slotW * 1.12, cy, {
    size: fs, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true,
    color: tempWarn ? pal.danger : pal.textSecondary
  });

  // 3. 电芯压差（复用 shared/telemetry.js resolveVdiffStatus）
  const vdiff = resolveVdiffStatus(model.vdiffV);
  const vdText = vdiff ? ("压差 " + vdiff.text) : "压差 --";
  ctx.drawText(vdText, r.x + pad + slotW * 2.48, cy, {
    size: fs, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true,
    color: vdiff ? vdiff.color : pal.textMuted
  });

  // 4. 实时航向（复用 shared/telemetry.js formatCompassDirection）
  const hdgText = model.headingDeg != null
    ? ("航向 " + formatCompassDirection(model.headingDeg, "zh") + " " + Math.round(((model.headingDeg % 360) + 360) % 360) + "°")
    : "航向 --";
  ctx.drawText(hdgText, r.right - pad - rightSafe, cy, {
    size: fs, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.info
  });
}

// ============================================================================
// 主入口注册
// ============================================================================

ZeewhoTheme.register({
  onInit(env, state) {
    state.env = env || { width: 1024, height: 600, pixelWidth: 1024, pixelHeight: 600 };
    if (!state.inited) {
      state.inited = true;
      state.smoothSpeed = 0;
      state.prevSpeed = 0;
      state.smoothPower = 0;
      state.smoothSoc = 0;
      state.navMix = 0;
      state.boostMix = 0;
      state.parkMix = 0;
      state.brakeMix = 0;
      state.regenMix = 0;
      state.heatMix = 0;
      state.chargeMix = 0;
      state.alertMix = 0;
      state.reverseMix = 0;
      state.relaxMix = 1;
      state.happyMix = 0;
      state.tenseMix = 0;
      state.scaredMix = 0;
      state.throttleNorm = 0;
      state.runAmp = 0;
      state.dogLeanDeg = 0;
      state.dogLeanVel = 0;
      state.earLag = 0;
      state.earLagVel = 0;
      state.headPitch = 0;
      state.headPitchVel = 0;
      state.bodySquash = 0;
      state.bodySquashVel = 0;
      state.laneOffset = 0;
      state.closeupMix = 0;
      state.closeupVel = 0;
      state.blinkTimer = 3.2;
      state.blinkMix = 0;
      state.roadPhase = 0;
      state.dogPhase = 0;
      state.skyAngle = 0;
      state.powerHistory = [];
      state.histTimer = 0;
    }
  },

  onRender(ctx, d, state) {
    const hw = resolveHardwareTelemetry(d);
    d = enrichTelemetryFrame(d, hw);

    const L = resolveLayoutAPI();
    const m = L.metrics(d, state, { refW: 1024, refH: 600 });
    const W = m.w;
    const H = m.h;
    const u = m.u;
    const safe = m.safe;

    const settings = (d && d.settings) || {};
    const rideModeSetting = String(settings.rideMode || "车辆同步");
    const paletteSetting = String(settings.palette || "模式联动");
    const powerUnit = String(settings.powerUnit || "自适应");
    const dogViewSetting = settings.dogView != null
      ? String(settings.dogView)
      : (settings.showDog === false ? "隐藏" : "动态切换");
    const showDog = dogViewSetting !== "隐藏";
    const showDither = settings.showDither !== false;
    const showLeadingZeros = Boolean(settings.showLeadingZeros);
    const showTirePressure = settings.showTirePressure !== false;
    const showStatusBars = settings.showStatusBars !== false;
    const speedFontScale = resolveScalePercent(settings.speedFontScale, 0.75, 1.35);
    const barFontScale = resolveScalePercent(settings.barFontScale, 0.80, 1.30);

    const dt = ZeewhoUtils.clamp((d.time && d.time.dt) || 0.033, 0.001, 0.25);
    const now = (d.time && d.time.nowSec) || 0;

    // 遥测提取与空值安全处理
    const hasSpeed = Boolean(d.speed && isFiniteNumber(d.speed.kmh));
    const rawSpeed = hasSpeed ? Math.max(0, Number(d.speed.kmh)) : 0;
    const scaleMax = Math.max(40, Number(d.speed && d.speed.maxScaleKmh) || 100);
    const maxKmh = isFiniteNumber(d.speed && d.speed.maxKmh) ? Number(d.speed.maxKmh) : 0;
    const avgKmh = isFiniteNumber(d.speed && d.speed.avgKmh) ? Number(d.speed.avgKmh) : null;
    const speedSource = (d.speed && d.speed.source) || "none";

    const hasSoc = Boolean(d.battery && isFiniteNumber(d.battery.soc));
    const rawSoc = hasSoc ? ZeewhoUtils.clamp(Number(d.battery.soc), 0, 100) : null;
    const voltage = isFiniteNumber(d.battery && d.battery.voltage) ? Number(d.battery.voltage) : null;
    const hasPower = Boolean(d.battery && isFiniteNumber(d.battery.powerW));
    const rawPower = hasPower ? Number(d.battery.powerW) : 0;
    const rawPeakPowerW = isFiniteNumber(d.battery && d.battery.peakPowerW) ? Number(d.battery.peakPowerW) : 0;
    const rawPeakRegenW = isFiniteNumber(d.battery && d.battery.peakRegenW) ? Number(d.battery.peakRegenW) : 0;
    const peakPowerW = hasPower ? Math.max(rawPeakPowerW, Math.max(0, rawPower)) : 0;
    const peakRegenW = hasPower ? Math.max(rawPeakRegenW, Math.max(0, -rawPower)) : 0;
    const batteryTempC = isFiniteNumber(d.battery && d.battery.tempC) ? Number(d.battery.tempC) : null;
    const vdiffV = isFiniteNumber(d.battery && d.battery.vdiffV) ? Number(d.battery.vdiffV) : null;
    const isCharging = Boolean(d.battery && d.battery.isCharging);

    const rangeKm = isFiniteNumber(d.trip && d.trip.rangeKm) ? Number(d.trip.rangeKm) : null;
    const odometerKm = isFiniteNumber(d.trip && d.trip.odometerKm) ? Number(d.trip.odometerKm) : null;
    const distanceKm = isFiniteNumber(d.trip && d.trip.distanceKm) ? Number(d.trip.distanceKm) : null;
    const durationSec = isFiniteNumber(d.trip && d.trip.durationSec) ? Number(d.trip.durationSec) : null;

    const frontBar = isFiniteNumber(d.tire && d.tire.frontBar) ? Number(d.tire.frontBar) : null;
    const rearBar = isFiniteNumber(d.tire && d.tire.rearBar) ? Number(d.tire.rearBar) : null;
    const frontTempC = isFiniteNumber(d.tire && d.tire.frontTempC) ? Number(d.tire.frontTempC) : null;
    const rearTempC = isFiniteNumber(d.tire && d.tire.rearTempC) ? Number(d.tire.rearTempC) : null;

    const gear = d.drive && d.drive.gear ? String(d.drive.gear).toUpperCase() : null;
    const modeKey = normalizeRideMode(rideModeSetting)
      || normalizeRideMode(d.drive && (d.drive.mode || d.drive.modeLabel))
      || "street";
    const modeLabel = RIDE_MODE_LABELS[modeKey] || "街道";
    const isCruise = Boolean(d.drive && d.drive.isCruise);
    const isFault = Boolean(d.drive && d.drive.isFault);
    const faultText = d.drive && d.drive.faultText ? String(d.drive.faultText) : null;
    const motorTempC = isFiniteNumber(d.drive && d.drive.motorTempC) ? Number(d.drive.motorTempC) : null;
    const leanDeg = isFiniteNumber(d.drive && d.drive.leanDeg)
      ? Number(d.drive.leanDeg)
      : (isFiniteNumber(d.imu && d.imu.leanDeg) ? Number(d.imu.leanDeg) : 0);

    const bleConnected = Boolean(d.device && d.device.bleConnected);
    const phoneBatteryPct = isFiniteNumber(d.device && d.device.phoneBatteryPct) ? Number(d.device.phoneBatteryPct) : null;
    const phoneCharging = Boolean(d.device && d.device.phoneCharging);
    const gpsFix = Boolean(d.gps && d.gps.hasFix);
    const headingDeg = isFiniteNumber(d.gps && d.gps.headingDeg) ? Number(d.gps.headingDeg) : null;
    const navActive = Boolean(d.nav && d.nav.active);

    const isLowSoc = rawSoc != null && rawSoc <= 20;
    const isRegen = hasPower && rawPower < -15;
    const isPark = Boolean((gear === "P" && rawSpeed < 0.8) || (!hasSpeed && rawSpeed < 0.2) || (rawSpeed < 0.4 && (hw.rpm == null || hw.rpm < 20)));
    const isReverse = Boolean(gear === "R");
    const nextSmoothSpeed = ZeewhoUtils.damp(state.smoothSpeed, rawSpeed, 11, dt);
    const accelKmhPerSec = (nextSmoothSpeed - state.smoothSpeed) / Math.max(0.016, dt);
    state.prevSpeed = rawSpeed;
    const longG = isFiniteNumber(hw.longitudinalG) ? hw.longitudinalG : ZeewhoUtils.clamp(accelKmhPerSec / 35, -1, 1);
    const strongPosPower = hasPower && rawPower > 1200;
    const isBrakingNow = Boolean(hw.isBraking || (!isPark && !strongPosPower && (longG < -0.22 || accelKmhPerSec < -8.0)));
    const throttleTarget = hw.throttlePct != null
      ? ZeewhoUtils.clamp(hw.throttlePct / 100, 0, 1)
      : (hasPower && rawPower > 0 ? ZeewhoUtils.clamp(rawPower / 4500, 0, 1) : ZeewhoUtils.clamp(rawSpeed / scaleMax, 0, 1));
    const phaseHigh = hw.phaseCurrentA != null && hw.phaseCurrentA >= 110;
    const isBoostNow = !isRegen && !isPark && !isBrakingNow && (rawSpeed >= 65 || rawPower >= 3200 || throttleTarget >= 0.85 || phaseHigh);
    const maxThermalRatio = Math.max(
      motorTempC != null ? ZeewhoUtils.clamp((motorTempC - 68) / 26, 0, 1) : 0,
      hw.controllerTempC != null ? ZeewhoUtils.clamp((hw.controllerTempC - 65) / 26, 0, 1) : 0,
      batteryTempC != null ? ZeewhoUtils.clamp((batteryTempC - 44) / 16, 0, 1) : 0
    );
    const tireAbnNow = isTireAbnormal(frontBar) || isTireAbnormal(rearBar);
    const alertTarget = (isFault || hw.bmsAlarm || hw.tiltWarn || tireAbnNow) ? 1 : 0;
    const regenTarget = isRegen ? ZeewhoUtils.clamp(Math.abs(rawPower) / 700, 0.35, 1) : 0;

    // 1) 基础遥测平滑阻尼
    state.smoothSpeed = nextSmoothSpeed;
    state.smoothPower = ZeewhoUtils.damp(state.smoothPower, rawPower, 10, dt);
    state.smoothSoc = rawSoc != null ? ZeewhoUtils.damp(state.smoothSoc, rawSoc, 8, dt) : 0;
    state.navMix = ZeewhoUtils.damp(state.navMix, navActive ? 1 : 0, 10, dt);

    // 2) 小狗多维硬件行为混合权重（全部连续阻尼，杜绝生硬切帧）
    state.boostMix = ZeewhoUtils.damp(state.boostMix, isBoostNow ? 1 : 0, 5.5, dt);
    state.parkMix = ZeewhoUtils.damp(state.parkMix, isPark ? 1 : 0, 6.5, dt);
    state.brakeMix = ZeewhoUtils.damp(state.brakeMix, isBrakingNow ? 1 : 0, 11, dt);
    state.regenMix = ZeewhoUtils.damp(state.regenMix, regenTarget, 6.5, dt);
    state.heatMix = ZeewhoUtils.damp(state.heatMix, maxThermalRatio, 4.5, dt);
    state.chargeMix = ZeewhoUtils.damp(state.chargeMix, isCharging ? 1 : 0, 5.5, dt);
    state.alertMix = ZeewhoUtils.damp(state.alertMix, alertTarget, 9.0, dt);
    state.reverseMix = ZeewhoUtils.damp(state.reverseMix, isReverse ? 1 : 0, 7.0, dt);
    state.throttleNorm = ZeewhoUtils.damp(state.throttleNorm, throttleTarget, 9.0, dt);

    // 2b) 四档速度连续情绪（放松 0~18 -> 开心 18~52 -> 紧张 52~74 -> 害怕 74+，按车速与量程比例丝滑过渡！）
    const spdK = state.smoothSpeed;
    const spdPct = ZeewhoUtils.clamp(spdK / scaleMax, 0, 1.2);
    const relaxTarget = isPark ? 1 : (1 - ZeewhoUtils.smoothstep(ZeewhoUtils.clamp((spdK - 10) / 14, 0, 1)));
    const scaredTarget = isPark ? 0 : ZeewhoUtils.smoothstep(ZeewhoUtils.clamp(Math.max((spdK - 70) / 12, (spdPct - 0.72) / 0.14), 0, 1));
    const tenseRise = ZeewhoUtils.smoothstep(ZeewhoUtils.clamp(Math.max((spdK - 48) / 12, (spdPct - 0.50) / 0.12), 0, 1));
    const tenseTarget = isPark ? 0 : ZeewhoUtils.clamp(tenseRise * (1 - scaredTarget), 0, 1);
    const happyTarget = isPark ? 0 : ZeewhoUtils.clamp((1 - relaxTarget) * (1 - tenseRise) * (1 - scaredTarget), 0, 1);

    state.relaxMix = ZeewhoUtils.damp(state.relaxMix, relaxTarget, 6.0, dt);
    state.happyMix = ZeewhoUtils.damp(state.happyMix, happyTarget, 6.0, dt);
    state.tenseMix = ZeewhoUtils.damp(state.tenseMix, tenseTarget, 6.5, dt);
    state.scaredMix = ZeewhoUtils.damp(state.scaredMix, scaredTarget, 7.0, dt);

    const rpmNorm = hw.rpm != null ? ZeewhoUtils.clamp(hw.rpm / 1200, 0, 1.35) : 0;
    const runAmpTarget = isPark ? 0 : ZeewhoUtils.clamp(Math.max(state.smoothSpeed / 55, rpmNorm * 0.9, state.throttleNorm * 0.75), 0.18, 1.35);
    state.runAmp = ZeewhoUtils.damp(state.runAmp, runAmpTarget, 7.5, dt);

    // 3) 二阶弹簧物理：IMU 压弯倾角、闪电耳惯性延迟、加减速俯仰、弹性挤压
    const leanStep = stepSpring(state.dogLeanDeg, state.dogLeanVel, leanDeg, 85, 13, dt);
    state.dogLeanDeg = leanStep[0];
    state.dogLeanVel = leanStep[1];

    const gyroBoost = hw.gyroDps != null ? ZeewhoUtils.clamp(hw.gyroDps * 0.08, -12, 12) : 0;
    const earTarget = ZeewhoUtils.clamp(-state.dogLeanDeg * 0.45 - gyroBoost, -18, 18);
    const earStep = stepSpring(state.earLag, state.earLagVel, earTarget, 110, 9.5, dt);
    state.earLag = earStep[0];
    state.earLagVel = earStep[1];

    const pitchTarget = ZeewhoUtils.clamp(longG * 1.15 + state.throttleNorm * 0.45 - state.brakeMix * 1.1, -1.1, 1.1);
    const pitchStep = stepSpring(state.headPitch, state.headPitchVel, pitchTarget, 95, 12, dt);
    state.headPitch = pitchStep[0];
    state.headPitchVel = pitchStep[1];

    const squashTarget = ZeewhoUtils.clamp(state.brakeMix * 0.55 - state.regenMix * 0.35 + Math.abs(longG) * 0.25, -0.5, 0.7);
    const squashStep = stepSpring(state.bodySquash, state.bodySquashVel, squashTarget, 130, 11, dt);
    state.bodySquash = squashStep[0];
    state.bodySquashVel = squashStep[1];

    state.laneOffset = ZeewhoUtils.damp(state.laneOffset, ZeewhoUtils.clamp(state.dogLeanDeg / 32, -1, 1), 6.5, dt);

    // 3b) Live2D 贴屏大特写二阶弹簧（驻车迎宾 / 暴力冲刺高潮 / 强回充 / 定速巡航 / 周期节拍自动贴屏挥爪！）
    let closeupTarget = 0;
    if (dogViewSetting === "贴屏互动") {
      closeupTarget = 1;
    } else if (dogViewSetting === "公路奔跑" || dogViewSetting === "隐藏") {
      closeupTarget = 0;
    } else {
      // 动态切换：驻车待机 / 高潮冲刺 / 强回充 / 故障告警 / 巡航每 14 秒约 3.2 秒节拍贴屏打招呼
      const rhythmPop = (now % 14.0) >= 10.6;
      const hwPop = isPark || state.boostMix > 0.62 || state.regenMix > 0.62 || alertTarget > 0.5 || isCruise || rhythmPop;
      closeupTarget = hwPop ? 1 : 0;
    }
    const closeStep = stepSpring(state.closeupMix, state.closeupVel, closeupTarget, 95, 13.0, dt);
    state.closeupMix = ZeewhoUtils.clamp(closeStep[0], 0, 1.06);
    state.closeupVel = closeStep[1];

    // 4) 有机自然眨眼（2.8~5.0s 随机周期，140ms 丝滑闭合）
    state.blinkTimer -= dt;
    if (state.blinkTimer <= -0.15) {
      state.blinkTimer = 2.8 + ((Math.sin(now * 13.7) * 0.5 + 0.5) * 2.2);
      state.blinkMix = 0;
    } else if (state.blinkTimer < 0) {
      state.blinkMix = Math.sin(ZeewhoUtils.clamp(-state.blinkTimer / 0.15, 0, 1) * Math.PI);
    } else {
      state.blinkMix = 0;
    }

    // 公路与小狗步频相位（融合真实车速 + 电机 RPM + 倒档反向）
    const dirSign = state.reverseMix > 0.5 ? -0.65 : 1;
    const speedFactor = (1 - state.parkMix) * (0.28 + (state.smoothSpeed / 40) + rpmNorm * 0.32);
    state.roadPhase += speedFactor * dirSign * dt * 2.1;
    const strideFreq = (1 - state.parkMix) * (3.6 + state.smoothSpeed * 0.135 + rpmNorm * 2.4 + state.throttleNorm * 1.6) * (1 - state.brakeMix * 0.65);
    state.dogPhase += strideFreq * dirSign * dt;
    state.skyAngle += (0.14 + state.boostMix * 0.55 + (state.smoothSpeed / 120) * 0.25) * dirSign * dt;

    const hwTagText = hw.sourceTags && hw.sourceTags.length > 0
      ? hw.sourceTags.slice(0, 3).join("·")
      : null;

    // 20 点功率示波历史
    state.histTimer += dt;
    if (state.powerHistory.length === 0) {
      for (let i = 0; i < 20; i++) state.powerHistory.push(hasPower ? rawPower : 0);
    } else if (state.histTimer >= 0.12) {
      state.histTimer = 0;
      state.powerHistory.push(hasPower ? state.smoothPower : 0);
      if (state.powerHistory.length > 20) state.powerHistory.shift();
    }

    const pal = resolvePalette(paletteSetting, modeKey, state.boostMix > 0.35);

    const model = {
      rawData: d,
      now: now,
      hasSpeed: hasSpeed,
      smoothSpeed: state.smoothSpeed,
      scaleMax: scaleMax,
      maxKmh: maxKmh,
      avgKmh: avgKmh,
      speedSource: speedSource,
      soc: rawSoc,
      smoothSoc: state.smoothSoc,
      voltage: voltage,
      hasPower: hasPower,
      smoothPower: state.smoothPower,
      peakPowerW: peakPowerW,
      peakRegenW: peakRegenW,
      batteryTempC: batteryTempC,
      motorTempC: motorTempC,
      vdiffV: vdiffV,
      isCharging: isCharging,
      rangeKm: rangeKm,
      odometerKm: odometerKm,
      distanceKm: distanceKm,
      durationSec: durationSec,
      frontBar: frontBar,
      rearBar: rearBar,
      frontTempC: frontTempC,
      rearTempC: rearTempC,
      gear: gear,
      modeKey: modeKey,
      modeLabel: modeLabel,
      isCruise: isCruise,
      isFault: isFault,
      faultText: faultText,
      isLowSoc: isLowSoc,
      isRegen: isRegen,
      isPark: isPark,
      boostMix: state.boostMix,
      leanDeg: state.dogLeanDeg,
      hwTagText: hwTagText,
      dogPhys: {
        runAmp: state.runAmp,
        parkMix: state.parkMix,
        brakeMix: state.brakeMix,
        regenMix: state.regenMix,
        boostMix: state.boostMix,
        heatMix: state.heatMix,
        chargeMix: state.chargeMix,
        alertMix: state.alertMix,
        reverseMix: state.reverseMix,
        relaxMix: state.relaxMix,
        happyMix: state.happyMix,
        tenseMix: state.tenseMix,
        scaredMix: state.scaredMix,
        throttleNorm: state.throttleNorm,
        leanDeg: state.dogLeanDeg,
        earLag: state.earLag,
        headPitch: state.headPitch,
        bodySquash: state.bodySquash,
        laneOffset: state.laneOffset,
        closeupMix: state.closeupMix,
        blinkMix: state.blinkMix
      },
      bleConnected: bleConnected,
      phoneBatteryPct: phoneBatteryPct,
      phoneCharging: phoneCharging,
      gpsFix: gpsFix,
      headingDeg: headingDeg,
      hhmm: (d.time && d.time.hhmm) || "--:--",
      nav: d.nav,
      powerUnit: powerUnit,
      showDog: showDog,
      showDither: showDither,
      showLeadingZeros: showLeadingZeros,
      speedFontScale: speedFontScale,
      showScreenInfo: m.showScreenInfo
    };

    // ========================================================================
    // 背景层：暗墨防眩光座舱 + Flipnote 点阵底纹
    // ========================================================================
    ctx.clear(pal.bg);
    if (showDither) {
      drawHalftonePattern(
        ctx,
        0, 0, W, H,
        Math.max(10, 12 * u),
        Math.max(2, 2.5 * u),
        pal.bgDot,
        false
      );
    }

    // ========================================================================
    // 响应式漫画分镜骨架（基于 ZeewhoLayout.metrics / inset，原生非对称布局）
    // ========================================================================
    const padX = Math.round(ZeewhoUtils.clamp(safe.w * 0.017, 10 * u, 22 * u));
    const padY = Math.round(ZeewhoUtils.clamp(safe.h * 0.015, 7 * u, 14 * u));
    const gap = Math.round(ZeewhoUtils.clamp(safe.w * 0.015, 8 * u, 16 * u));

    const topH = showStatusBars ? Math.round(ZeewhoUtils.clamp(safe.h * 0.072, 30 * u, 42 * u)) : 0;
    const botH = showStatusBars ? Math.round(ZeewhoUtils.clamp(safe.h * 0.068, 28 * u, 38 * u)) : 0;

    const topBar = makeRect(safe.x + padX, safe.y + padY, safe.w - padX * 2, topH);
    const botBar = makeRect(safe.x + padX, safe.bottom - padY - botH, safe.w - padX * 2, botH);
    const bodyTop = showStatusBars ? (topBar.bottom + gap * 0.85) : (safe.y + padY);
    const bodyBot = showStatusBars ? (botBar.y - gap * 0.85) : (safe.bottom - padY);
    const body = makeRect(safe.x + padX, bodyTop, safe.w - padX * 2, Math.max(120, bodyBot - bodyTop));

    if (showStatusBars) {
      drawTopStatusBar(ctx, topBar, model, pal, u, barFontScale);
    }

    // 根据导航状态平滑切换：标准三联分镜 vs 无损导航分屏
    const navMix = state.navMix;
    if (navMix < 0.08 && !navActive) {
      // 标准模式：左遥测双格 + 中央宽幅 Flipnote 公路主舞台 + 右遥测双格
      const sideRatio = m.isUltraWide ? 0.21 : 0.238;
      const sideW = Math.round(ZeewhoUtils.clamp(body.w * sideRatio, 155 * u, 280 * u));
      const leftRect = makeRect(body.x, body.y, sideW, body.h);
      const rightRect = makeRect(body.right - sideW, body.y, sideW, body.h);
      const stageRect = makeRect(leftRect.right + gap, body.y, Math.max(120, rightRect.x - leftRect.right - gap * 2), body.h);

      // 左侧列：电量续航 + 独立双轮胎压
      if (showTirePressure) {
        const batH = Math.round((leftRect.h - gap) * 0.56);
        const batRect = makeRect(leftRect.x, leftRect.y, leftRect.w, batH);
        const tireRect = makeRect(leftRect.x, batRect.bottom + gap, leftRect.w, leftRect.h - batH - gap);
        drawBatteryCard(ctx, batRect, model, pal, u);
        drawTireCard(ctx, tireRect, model, pal, u);
      } else {
        drawBatteryCard(ctx, leftRect, model, pal, u);
      }

      // 中央主舞台：Flipnote 弧形公路 + T0 车速 + 闪电耳小狗
      drawHighwayStage(ctx, stageRect, model, pal, state, u, { compact: false });

      // 右侧列：实时功率波形 + 本次里程
      const pwrH = Math.round((rightRect.h - gap) * 0.58);
      const pwrRect = makeRect(rightRect.x, rightRect.y, rightRect.w, pwrH);
      const tripRect = makeRect(rightRect.x, pwrRect.bottom + gap, rightRect.w, rightRect.h - pwrH - gap);
      drawPowerCard(ctx, pwrRect, model, pal, state, u);
      drawTripCard(ctx, tripRect, model, pal, u);
    } else {
      // 导航分屏模式：左半区（公路主舞台 + 底部三格无损生命线坞）+ 右半区（漫画框高德导航视窗）
      const leftW = Math.round((body.w - gap) * (m.isUltraWide ? 0.50 : 0.545));
      const navW = Math.max(120, body.w - leftW - gap);
      const stageH = Math.round((body.h - gap) * 0.65);
      const dockH = Math.max(66 * u, body.h - stageH - gap);

      const stageRect = makeRect(body.x, body.y, leftW, stageH);
      const dockRect = makeRect(body.x, stageRect.bottom + gap, leftW, dockH);
      const navRect = makeRect(stageRect.right + gap, body.y, navW, body.h);

      drawHighwayStage(ctx, stageRect, model, pal, state, u, { compact: true });
      drawNavLifelineDock(ctx, dockRect, model, pal, u);

      if (navActive) {
        drawNavComicPanel(ctx, navRect, model, pal, navMix, u);
      }
    }

    if (showStatusBars) {
      drawBottomStatusBar(ctx, botBar, model, pal, u, barFontScale);
    }

    // 标准屏幕分辨率与比例角标
    L.drawScreenInfo(ctx, m, {
      bg: "rgba(11, 13, 24, 0.90)",
      border: pal.accent,
      color: pal.textPrimary,
      align: "bottom-right"
    });
  }
});
