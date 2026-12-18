/// <reference path="../../types/zeewho-theme.d.ts" />
// @include shared/layout-fallback.js
// @include shared/telemetry.js
// @include shared/color.js
// @include shared/speed-battery-fill.js
// @include shared/depth-parallax.js

// ============================================================================
// 奶娃 · 抽象剧场 ROTO (com.zeewho.style.naiwa)
// Neo-Pop Cinema Roto Stage × Spatial Hierarchy × 6-Plane Rotoscoping × 7 Viral Memes
// ============================================================================

const POSE_KEYS = ["laugh", "overlord", "angel", "lieflat", "anxious", "redhot", "charming"];

const POSE_CONFIG = {
  laugh: {
    image: "assets/naiwa-laugh.png",
    word: "N A I W A",
    sub: "捂肚狂笑",
    badge: "捂肚狂笑",
    tape: "NAIWA ROTO STAGE  //  捂肚狂笑  //  精神状态良好  //  HA HA HA  //  ",
    skyTop: "#0B0A13",
    skyMid: "#191427",
    skyBot: "#07060C",
    rim: "#FFD43B",
    scaleMul: 1.00,
    yBias: 0.00,
    footOffset: 0.42
  },
  overlord: {
    image: "assets/naiwa-overlord.png",
    word: "O V E R L O R D",
    sub: "切换霸者模式",
    badge: "霸者模式",
    tape: "OVERLORD MODE  //  切换霸者模式  //  THUNDER MAX THRUST  //  BOOST  //  ",
    skyTop: "#050C1C",
    skyMid: "#0B1E3D",
    skyBot: "#030710",
    rim: "#45A3FF",
    scaleMul: 1.04,
    yBias: -0.01,
    footOffset: 0.43
  },
  angel: {
    image: "assets/naiwa-angel.png",
    word: "A N G E L",
    sub: "切换天使模式",
    badge: "天使回充",
    tape: "ANGEL REGEN  //  切换天使模式  //  祈祷回电  //  ENERGY RECOVERY  //  ",
    skyTop: "#051417",
    skyMid: "#0B292E",
    skyBot: "#030B0D",
    rim: "#4CE8B8",
    scaleMul: 1.05,
    yBias: -0.02,
    footOffset: 0.44
  },
  lieflat: {
    image: "assets/naiwa-lieflat.png",
    word: "L I E   F L A T",
    sub: "驻车咸鱼躺平",
    badge: "咸鱼躺平",
    tape: "PARK STANDBY  //  咸鱼躺平中  //  DO NOT DISTURB  //  Z Z Z  //  ",
    skyTop: "#0B0B16",
    skyMid: "#17172C",
    skyBot: "#06060D",
    rim: "#F5CA78",
    scaleMul: 0.96,
    yBias: 0.14,
    footOffset: 0.25
  },
  anxious: {
    image: "assets/naiwa-anxious.png",
    word: "A N X I O U S",
    sub: "切换蕉绿模式",
    badge: "蕉绿告急",
    tape: "LOW BATTERY  //  切换蕉绿模式  //  电量焦虑警告  //  FIND CHARGER  //  ",
    skyTop: "#07140B",
    skyMid: "#112918",
    skyBot: "#040A06",
    rim: "#84EB44",
    scaleMul: 1.00,
    yBias: 0.01,
    footOffset: 0.42
  },
  redhot: {
    image: "assets/naiwa-redhot.png",
    word: "O V E R H E A T",
    sub: "红温破防告警",
    badge: "红温破防",
    tape: "THERMAL ALERT  //  红温破防暴走  //  SYSTEM WARNING  //  COOL DOWN  //  ",
    skyTop: "#1C0509",
    skyMid: "#360B12",
    skyBot: "#0C0204",
    rim: "#FF453A",
    scaleMul: 1.03,
    yBias: -0.01,
    footOffset: 0.43
  },
  charming: {
    image: "assets/naiwa-charming.png",
    word: "C H A R M I N G",
    sub: "切换妖娆模式",
    badge: "妖娆巡航",
    tape: "CRUISE LOCK  //  切换妖娆模式  //  CITY POP VIBES  //  SMOOTH RIDE  //  ",
    skyTop: "#180814",
    skyMid: "#2E1026",
    skyBot: "#0A0308",
    rim: "#FF82BA",
    scaleMul: 1.01,
    yBias: 0.00,
    footOffset: 0.42
  }
};

const POSE_SETTING_MAP = {
  "捂肚狂笑": "laugh",
  "霸者模式": "overlord",
  "天使模式": "angel",
  "咸鱼躺平": "lieflat",
  "蕉绿模式": "anxious",
  "红温破防": "redhot",
  "妖娆模式": "charming"
};

function isTireAbnormal(bar) {
  return bar != null && isFinite(bar) && (bar < 1.8 || bar > 3.2);
}

function buildPalette(poseKey, modeKey, accentHex, secondaryHex) {
  const baseAccent = sanitizeHexColor(accentHex, "#FFD43B");
  const baseSecondary = sanitizeHexColor(secondaryHex, "#4CE8B8");
  const cfg = POSE_CONFIG[poseKey] || POSE_CONFIG.laugh;
  const isEco = modeKey === "eco";
  const accent = poseKey === "overlord"
    ? "#4FA8FF"
    : (poseKey === "redhot"
      ? "#FF4D58"
      : (poseKey === "anxious"
        ? "#8EE84A"
        : (poseKey === "charming"
          ? "#FF82BA"
          : (poseKey === "angel"
            ? "#4CE8B8"
            : (isEco ? "#4CE8B8" : baseAccent)))));

  const accentRgb = hexToRgb(accent);
  const goldRgb = hexToRgb(baseAccent);
  return {
    skyTop: cfg.skyTop,
    skyMid: cfg.skyMid,
    skyBot: cfg.skyBot,
    accent: accent,
    accentRgb: accentRgb,
    gold: baseAccent,
    goldRgb: goldRgb,
    goldBright: rgbStr(mixRgb(goldRgb, [255, 253, 240], 0.50)),
    secondary: baseSecondary,
    secondaryRgb: hexToRgb(baseSecondary),
    rim: cfg.rim,
    rimRgb: hexToRgb(cfg.rim),
    regen: "#34EEB4",
    danger: "#FF4D58",
    warn: "#F5A623",
    info: "#64D2FF",
    textPrimary: "#FFFDF7",
    textSecondary: "#E3DFEE",
    textMuted: "#9892B2",
    divider: rgba(accentRgb, 0.22)
  };
}

// [Z0] 状态专属剧场背景核心光盘 + 电影聚光灯束 + 暗调漫画半调网点
function drawCinemaBackdropDisc(ctx, cx, cy, discR, poseKey, now, wingSurge, pal, u) {
  // 斜向电影剧场聚光灯束（从左上角斜打向舞台中央，低饱和暗场高层次）
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - discR * 2.1, cy - discR * 2.1);
  ctx.lineTo(cx - discR * 0.7, cy - discR * 2.1);
  ctx.lineTo(cx + discR * 0.85, cy + discR * 1.4);
  ctx.lineTo(cx - discR * 0.65, cy + discR * 1.4);
  ctx.closePath();
  ctx.fillPath(rgba(pal.rimRgb, 0.048 + wingSurge * 0.03));
  ctx.restore();

  // 中央暗曜石舞台光盘（每种梗图拥有截然不同的建筑图形语言！）
  ctx.drawRadialGlow(cx, cy, discR * 1.65, rgba(pal.rimRgb, 0.22 + wingSurge * 0.14), "rgba(0,0,0,0)");
  ctx.fillCircle(cx, cy, discR, rgba(pal.rimRgb, 0.085));
  ctx.strokeCircle(cx, cy, discR, rgba(pal.rimRgb, 0.34), Math.max(1.2, 1.8 * u));
  ctx.strokeCircle(cx, cy, discR * 1.12, rgba(pal.rimRgb, 0.13), Math.max(1.0, 1.1 * u));

  if (poseKey === "laugh") {
    // 捂肚狂笑：随笑声节拍向外扩散的同心喜剧声波弧
    for (let k = 0; k < 3; k++) {
      const p = (now * 0.72 + k * 0.333) % 1;
      const rr = discR * (0.78 + p * 0.75);
      const a = (1 - p) * 0.24;
      ctx.drawArc(cx, cy, rr, -55, 25, rgba(pal.rimRgb, a), Math.max(1.4, 2.2 * u), "round");
      ctx.drawArc(cx, cy, rr, 155, 235, rgba(pal.rimRgb, a), Math.max(1.4, 2.2 * u), "round");
    }
    // 复古漫画细点阵装饰弧
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + now * 0.18;
      const dx = cx + Math.cos(ang) * (discR * 1.24);
      const dy = cy + Math.sin(ang) * (discR * 1.24);
      ctx.fillCircle(dx, dy, (i % 2 === 0 ? 2.6 : 1.5) * u, rgba(pal.rimRgb, 0.26));
    }
  } else if (poseKey === "overlord") {
    // 霸者模式：机甲六边形棱镜星阵 + 雷霆冲击光刃
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(now * 14);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = (i * 60) * Math.PI / 180;
      const hx = Math.cos(ang) * discR * 1.18;
      const hy = Math.sin(ang) * discR * 1.18;
      if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.strokePath(rgba(pal.rimRgb, 0.44), Math.max(1.5, 2.2 * u));
    ctx.restore();

    // 对称雷霆翼光轨
    for (let side = -1; side <= 1; side += 2) {
      for (let k = 0; k < 3; k++) {
        const sp = discR * (1.2 + k * 0.34);
        const ly = cy + (k - 1) * 32 * u;
        ctx.beginPath();
        ctx.moveTo(cx + side * discR * 0.35, ly);
        ctx.quadTo(cx + side * sp * 0.72, ly - 34 * u, cx + side * sp, ly + 10 * u);
        ctx.strokePath(rgba(pal.rimRgb, 0.42 - k * 0.10), Math.max(2, (6 - k * 1.4) * u), "round");
        ctx.strokePath(rgba([235, 248, 255], 0.30 - k * 0.08), Math.max(1, 1.8 * u), "round");
      }
    }
  } else if (poseKey === "angel") {
    // 天使模式：教堂玫瑰窗辐射圣光束 + 旋转圣洁光轮
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 + now * 0.12;
      const x1 = cx + Math.cos(ang) * discR * 0.55;
      const y1 = cy + Math.sin(ang) * discR * 0.55;
      const x2 = cx + Math.cos(ang) * discR * 1.42;
      const y2 = cy + Math.sin(ang) * discR * 1.42;
      ctx.drawLine(x1, y1, x2, y2, rgba(pal.rimRgb, 0.16), Math.max(1.2, 1.8 * u), "round");
    }
    ctx.strokeCircle(cx, cy, discR * 0.72, rgba(pal.goldRgb, 0.32), Math.max(1.2, 1.6 * u));
  } else if (poseKey === "lieflat") {
    // 咸鱼躺平：深夜霓虹静谧月轮 + 柔和 CRT 扫描线
    for (let k = -4; k <= 4; k++) {
      const sy = cy + k * (discR * 0.21);
      const halfW = Math.sqrt(Math.max(0, discR * discR - (k * discR * 0.21) * (k * discR * 0.21)));
      if (halfW > 8) {
        ctx.drawLine(cx - halfW, sy, cx + halfW, sy, rgba(pal.rimRgb, 0.11), 1.2 * u);
      }
    }
  } else if (poseKey === "anxious") {
    // 蕉绿模式：低电焦虑警示斜纹光环
    for (let k = 0; k < 2; k++) {
      const p = (now * 0.8 + k * 0.5) % 1;
      ctx.strokeCircle(cx, cy, discR * (0.65 + p * 0.65), rgba(pal.rimRgb, (1 - p) * 0.32), Math.max(1.5, 2.4 * u));
    }
  } else if (poseKey === "redhot") {
    // 红温破防：热成像雷达同心波 + 十字瞄准警示线
    for (let k = 0; k < 3; k++) {
      const p = (now * 1.35 + k * 0.333) % 1;
      ctx.strokeCircle(cx, cy, discR * (0.5 + p * 0.95), rgba(pal.rimRgb, (1 - p) * 0.44), Math.max(1.6, 2.8 * u));
    }
    ctx.drawLine(cx - discR * 1.35, cy, cx + discR * 1.35, cy, rgba(pal.rimRgb, 0.18), 1.2 * u);
    ctx.drawLine(cx, cy - discR * 1.35, cx, cy + discR * 1.35, rgba(pal.rimRgb, 0.18), 1.2 * u);
  } else if (poseKey === "charming") {
    // 妖娆模式：东京 City-Pop 樱花落日百叶窗光盘
    for (let k = 0; k < 6; k++) {
      const frac = 0.08 + k * 0.15;
      const sy = cy + discR * frac;
      const halfW = Math.sqrt(Math.max(0, discR * discR - (discR * frac) * (discR * frac)));
      if (halfW > 6) {
        ctx.drawLine(cx - halfW, sy, cx + halfW, sy, pal.skyTop, (2.2 + k * 1.1) * u);
      }
    }
  }
}

// [Z1] 3D 透视光泽剧场地板（随车速疾驰的透视线 + 舞台反光池）
function drawPerspectiveStageFloor(ctx, x0, x1, horizonY, botY, vanishX, speedScroll, paraX, pal, u) {
  const w = x1 - x0;
  const h = Math.max(24, botY - horizonY);
  ctx.save();
  ctx.clipRect(x0, horizonY, w, h, 0);

  // 光泽暗曜石舞台地板渐变
  ctx.fillLinearGradient(x0, horizonY, w, h, 0, horizonY, 0, botY, [
    rgba(pal.rimRgb, 0.12),
    "rgba(10, 8, 18, 0.84)",
    pal.skyBot
  ], [0, 0.24, 1]);

  // 地平线微光切割线
  ctx.drawLine(x0, horizonY + 1, x1, horizonY + 1, rgba(pal.rimRgb, 0.30), Math.max(1, 1.4 * u));

  // 透视纵向光线（从消失点向外放射）
  const rayCount = 9;
  for (let i = -rayCount; i <= rayCount; i++) {
    const spread = (i / rayCount) * w * 1.25;
    const bx = vanishX + spread;
    const a = 0.16 * (1 - Math.abs(i) / (rayCount + 2));
    ctx.drawLine(vanishX + spread * 0.12, horizonY, bx, botY, rgba(pal.rimRgb, a), Math.max(0.8, 1.0 * u));
  }

  // 随实时车速向镜头疾驰的横向透视刻度线（二次方透视压缩，真速度感！）
  const rows = 6;
  for (let i = 0; i < rows; i++) {
    const t = ((i / rows) + speedScroll) % 1;
    const perspT = t * t;
    const ry = horizonY + perspT * h;
    const a = perspT * 0.24;
    ctx.drawLine(x0, ry, x1, ry, rgba(pal.rimRgb, a), Math.max(0.8, (0.9 + perspT * 1.1) * u));
  }

  // 中央光泽镜面高亮倒影池
  ctx.drawRadialGlow(vanishX + paraX * 14 * u, horizonY + h * 0.26, w * 0.28, rgba(pal.rimRgb, 0.18), "rgba(0,0,0,0)");
  ctx.restore();
}

// [Z1.6] ROTO 斜向动态胶片弹幕带（物理穿行于人物背后，制造强烈 Rotoscoping 空间遮挡！）
function drawRotoKineticTape(ctx, cx, cy, stageW, tapeText, now, speedRatio, paraX, paraY, pal, u, depthScale) {
  const tx = cx - paraX * 16 * u * depthScale;
  const ty = cy - paraY * 10 * u * depthScale;
  const bandH = Math.max(20, 26 * u);
  const bandW = stageW * 1.35;
  const angle = -5.5 + paraX * 1.6 * depthScale;

  ctx.save();
  ctx.translate(tx, ty);
  ctx.rotate(angle);

  // 暗曜石半透电影胶片带底衬 + 双边亮色轨道线
  ctx.fillRect(-bandW * 0.5, -bandH * 0.5, bandW, bandH, "rgba(8, 7, 15, 0.72)", 0);
  ctx.drawLine(-bandW * 0.5, -bandH * 0.5, bandW * 0.5, -bandH * 0.5, rgba(pal.rimRgb, 0.52), 1.3 * u);
  ctx.drawLine(-bandW * 0.5, bandH * 0.5, bandW * 0.5, bandH * 0.5, rgba(pal.rimRgb, 0.52), 1.3 * u);

  // 随车速动态滚动的剧场弹幕字带
  const scrollPx = ((now * (38 + speedRatio * 92)) % 420) * u;
  const repeated = tapeText + tapeText + tapeText + tapeText;
  ctx.drawText(repeated, -scrollPx, 0.5 * u, {
    size: Math.max(10.5, 12.5 * u),
    font: "din",
    weight: "heavy",
    align: "center",
    baseline: "middle",
    color: rgba(pal.rimRgb, 0.72),
    skipBatteryFill: true
  });
  ctx.restore();
}

// [Z2.8 / Z4] 贴合舞台地面的 3D 倾斜速度/SOC 光环（后半弧在奶娃后，前半弧在奶娃前）
function drawTiltedStageRing(ctx, cx, cy, R, speedRatio, socRatio, isRegen, poseKey, paraX, paraY, pal, u, isFront, depthScale) {
  const tiltDeg = -5 + paraX * 6.5 * depthScale;
  const perspY = ZeewhoUtils.clamp(0.24 + paraY * 0.075 * depthScale, 0.15, 0.36);
  const aStart = isFront ? 0 : 180;
  const aEnd = isFront ? 180 : 360;
  const ringCol = isRegen ? pal.regen : (poseKey === "redhot" ? pal.danger : pal.accent);
  const ringRgb = hexToRgb(ringCol);
  const outerW = Math.max(5, (isFront ? 9.0 : 5.5) * u);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tiltDeg);
  ctx.scale(1, perspY);

  ctx.drawArc(0, 0, R, aStart, aEnd, rgba(ringRgb, isFront ? 0.22 : 0.13), outerW, "round");

  if (isFront) {
    for (let k = 0; k <= 10; k++) {
      const deg = 180 - k * 18;
      const rad = (deg * Math.PI) / 180;
      const tx = Math.cos(rad) * (R + 10 * u);
      const ty = Math.sin(rad) * (R + 10 * u);
      const lit = (k / 10) <= speedRatio + 0.02;
      const isRed = k >= 8;
      ctx.fillCircle(tx, ty, (k % 2 === 0 ? 2.5 : 1.5) * u, lit ? (isRed ? pal.danger : rgba(ringRgb, 0.92)) : "rgba(255,255,255,0.16)");
    }

    if (speedRatio > 0.01) {
      const clamped = ZeewhoUtils.clamp(speedRatio, 0, 1);
      const litEnd = 180 - clamped * 180;
      const spdCol = clamped >= 0.82 ? pal.danger : ringCol;
      ctx.drawArc(0, 0, R, litEnd, 180, spdCol, outerW, "round");
      ctx.drawArc(0, 0, R, litEnd, 180, "#FFFDF5", outerW * 0.26, "round");
      const rad = (litEnd * Math.PI) / 180;
      const gx = Math.cos(rad) * R;
      const gy = Math.sin(rad) * R;
      ctx.save();
      ctx.scale(1, 1 / perspY);
      ctx.drawRadialGlow(gx, gy * perspY, 22 * u, rgba(hexToRgb(spdCol), 0.92), "rgba(0,0,0,0)");
      ctx.fillCircle(gx, gy * perspY, 4.2 * u, "#FFFFFF");
      ctx.restore();
    }
  }

  const innerR = R * 0.835;
  ctx.drawArc(0, 0, innerR, aStart, aEnd, "rgba(255,255,255,0.08)", Math.max(3, 4.5 * u), "round");
  if (isFront && socRatio > 0.01) {
    const socCol = socRatio <= 0.20 ? pal.warn : pal.secondary;
    ctx.drawArc(0, 0, innerR, 180 - socRatio * 180, 180, socCol, Math.max(3, 4.5 * u), "round");
  }
  ctx.restore();
}

// 24 点舞台声浪功率丝带
function drawPowerRibbon(ctx, x0, x1, baseY, ampMax, hist, hasPower, isRegen, now, speedRatio, pal, u, isFront) {
  const n = hist.length;
  if (n < 4) return;
  const colRgb = isRegen ? hexToRgb(pal.regen) : pal.accentRgb;
  function pt(i) {
    const t = i / (n - 1);
    const x = ZeewhoUtils.lerp(x0, x1, t);
    const v = hasPower ? hist[i] : 0;
    const norm = v >= 0 ? ZeewhoUtils.clamp(v / 3500, 0, 1.15) : -ZeewhoUtils.clamp(-v / 1800, 0, 1);
    const env = Math.sin(t * Math.PI);
    const wave = Math.sin(t * 7.4 - now * (2.6 + speedRatio * 3.8) + (isFront ? 0 : 1.65)) * (5 + Math.abs(norm) * 11) * u;
    return [x, baseY + wave * env - norm * ampMax * (0.45 + 0.55 * env) + (isFront ? 0 : -10 * u)];
  }
  ctx.beginPath();
  const p0 = pt(0);
  ctx.moveTo(p0[0], p0[1]);
  for (let i = 1; i < n; i++) {
    const a = pt(i - 1);
    const b = pt(i);
    ctx.quadTo(a[0], a[1], (a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5);
  }
  const pe = pt(n - 1);
  ctx.lineTo(pe[0], pe[1]);
  if (isFront) {
    ctx.strokePath(rgba(colRgb, 0.22), Math.max(6.5, 10.5 * u), "round", "round");
    ctx.strokePath(rgba(colRgb, 0.80), Math.max(2, 2.8 * u), "round", "round");
    ctx.strokePath("rgba(255,253,245,0.44)", Math.max(1, 1.0 * u), "round", "round");
  } else {
    ctx.strokePath(rgba(pal.secondaryRgb, 0.30), Math.max(1.3, 1.8 * u), "round", "round");
  }
}

// [Z3.5] 前景 ROTO 漫画拟声/特效道具层（zDepth +1.18，位于奶娃正前方制造强烈立体景深！）
function drawForegroundRotoProps(ctx, hcx, hcy, imgSize, poseKey, wingSurge, now, paraX, paraY, pal, u, depthScale) {
  const propOffX = paraX * 7.5 * u * depthScale;
  const propOffY = paraY * 4.5 * u * depthScale;
  const px0 = hcx + propOffX;
  const py0 = hcy + propOffY;

  if (poseKey === "laugh") {
    // 复古漫画斜飞立体 "HA!" 声浪（严格位于人物肩侧，绝不碰车速与左右四区）
    const stamps = [
      { dx: -0.42, dy: -0.13, rot: -14, sz: 18, phase: 0.0 },
      { dx: 0.41, dy: -0.17, rot: 12, sz: 15.5, phase: 1.8 }
    ];
    for (let i = 0; i < stamps.length; i++) {
      const st = stamps[i];
      const bob = Math.sin(now * 5.2 + st.phase) * 5 * u;
      const alpha = 0.58 + 0.32 * Math.abs(Math.sin(now * 5.2 + st.phase));
      ctx.save();
      ctx.translate(px0 + imgSize * st.dx, py0 + imgSize * st.dy + bob);
      ctx.rotate(st.rot);
      ctx.drawText("HA!", 1.5 * u, 1.5 * u, {
        size: st.sz * u, font: "din", weight: "heavy", align: "center", baseline: "middle",
        color: "rgba(10,8,18,0.72)", skipBatteryFill: true
      });
      ctx.drawText("HA!", 0, 0, {
        size: st.sz * u, font: "din", weight: "heavy", align: "center", baseline: "middle",
        color: rgba(pal.rimRgb, alpha), strokeColor: "rgba(255,253,242,0.55)", strokeWidth: 1.0 * u, skipBatteryFill: true
      });
      ctx.restore();
    }
  } else if (poseKey === "overlord" || wingSurge > 0.42) {
    // 霸者雷霆电蓝折线光刃
    const colRgb = poseKey === "overlord" ? hexToRgb("#66C8FF") : pal.accentRgb;
    for (let i = 0; i < 8; i++) {
      const t = (now * (1.35 + (i % 3) * 0.35) + i * 0.17) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      const sx = px0 + side * (imgSize * (0.28 + t * 0.30));
      const sy = py0 + ((i - 3.5) * 24 * u) - t * 26 * u;
      const len = (14 + (i % 3) * 8) * u;
      ctx.drawLine(sx, sy, sx + side * len, sy - len * 0.34, rgba(colRgb, (1 - t) * 0.78), Math.max(1.6, 2.4 * u), "round");
    }
  } else if (poseKey === "angel") {
    // 圣光回充上升薄荷微星
    for (let i = 0; i < 8; i++) {
      const t = (now * 0.52 + i * 0.125) % 1;
      const sx = px0 + Math.sin(i * 2.1 + now * 1.4) * imgSize * 0.38;
      const sy = py0 + imgSize * 0.32 - t * imgSize * 0.74;
      const a = Math.sin(t * Math.PI) * 0.80;
      const r = (3.2 + (i % 2) * 1.6) * u;
      ctx.drawLine(sx - r, sy, sx + r, sy, rgba(hexToRgb(pal.regen), a), 1.4 * u, "round");
      ctx.drawLine(sx, sy - r, sx, sy + r, rgba(hexToRgb(pal.regen), a), 1.4 * u, "round");
    }
  } else if (poseKey === "lieflat") {
    // 驻车咸鱼躺平：斜飘渐淡 Zzz
    const zs = ["z", "Z", "Z"];
    for (let i = 0; i < 3; i++) {
      const t = (now * 0.38 + i * 0.33) % 1;
      const zx = px0 + imgSize * 0.22 + t * 38 * u + Math.sin(now * 2 + i) * 5 * u;
      const zy = py0 - imgSize * 0.08 - t * 58 * u;
      const a = Math.sin(t * Math.PI) * 0.82;
      ctx.drawText(zs[i], zx, zy, {
        size: (13 + i * 5) * u, font: "din", weight: "heavy", align: "center", baseline: "middle",
        color: rgba(pal.goldRgb, a), skipBatteryFill: true
      });
    }
  } else if (poseKey === "anxious") {
    // 蕉绿模式：青蓝冷汗水滴矢量坠落
    for (let i = 0; i < 5; i++) {
      const t = (now * 0.72 + i * 0.2) % 1;
      const sx = px0 + ((i - 2) * imgSize * 0.14);
      const sy = py0 - imgSize * 0.36 + t * imgSize * 0.48;
      const a = Math.sin(t * Math.PI) * 0.82;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 5 * u);
      ctx.quadTo(sx + 3.5 * u, sy + 2 * u, sx, sy + 4 * u);
      ctx.quadTo(sx - 3.5 * u, sy + 2 * u, sx, sy - 5 * u);
      ctx.closePath();
      ctx.fillPath(rgba(hexToRgb("#54E1FF"), a));
    }
  } else if (poseKey === "redhot") {
    // 红温破防：头顶蒸汽火花 + 漫画怒筋符号（纯几何四弧）
    const pulse = 0.88 + 0.18 * Math.sin(now * 14);
    const vx = px0 + imgSize * 0.24;
    const vy = py0 - imgSize * 0.30;
    const vr = 9 * u * pulse;
    ctx.drawArc(vx - vr, vy - vr, vr * 0.85, 10, 80, pal.danger, 2.2 * u, "round");
    ctx.drawArc(vx + vr, vy - vr, vr * 0.85, 100, 170, pal.danger, 2.2 * u, "round");
    ctx.drawArc(vx + vr, vy + vr, vr * 0.85, 190, 260, pal.danger, 2.2 * u, "round");
    ctx.drawArc(vx - vr, vy + vr, vr * 0.85, 280, 350, pal.danger, 2.2 * u, "round");
    for (let i = 0; i < 8; i++) {
      const t = (now * 1.2 + i * 0.125) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      const rx = px0 + side * (imgSize * 0.16 + t * imgSize * 0.22);
      const ry = py0 - imgSize * 0.26 - t * imgSize * 0.28;
      ctx.fillCircle(rx, ry, (2.4 + (i % 2) * 1.4) * u, rgba(hexToRgb("#FF6A3D"), (1 - t) * 0.82));
    }
  } else if (poseKey === "charming") {
    // 妖娆模式：樱花粉八角微星闪烁
    for (let i = 0; i < 6; i++) {
      const a = 0.28 + 0.58 * Math.abs(Math.sin(now * 2.5 + i * 1.1));
      const ang = i * 1.05 + now * 0.32;
      const sx = px0 + Math.cos(ang) * imgSize * 0.36;
      const sy = py0 - imgSize * 0.04 + Math.sin(ang) * imgSize * 0.24;
      const r = 5.0 * u;
      ctx.drawLine(sx - r, sy, sx + r, sy, rgba(hexToRgb("#FFA6D2"), a), 1.5 * u, "round");
      ctx.drawLine(sx, sy - r, sx, sy + r, rgba(hexToRgb("#FFA6D2"), a), 1.5 * u, "round");
    }
  }
}

// 10 格精密电量条
function drawSocBarStrip(ctx, x, y, socRatio, socCol, u) {
  const count = 10;
  const bw = 9.0 * u, bh = 5.5 * u, gap = 3.2 * u;
  const litCount = Math.round(socRatio * count);
  for (let i = 0; i < count; i++) {
    const bx = x + i * (bw + gap);
    ctx.fillRect(bx, y, bw, bh, i < litCount ? socCol : "rgba(255,255,255,0.12)", 1.5 * u);
  }
}

// 双向中置功率推力条（右向输出 / 左向回充）
function drawBidirPowerBar(ctx, rightX, y, barW, powerW, hasPower, isRegen, pal, u) {
  const x0 = rightX - barW;
  const h = 5.5 * u;
  const mid = x0 + barW * 0.5;
  ctx.fillRect(x0, y, barW, h, "rgba(255,255,255,0.11)", 2 * u);
  ctx.fillRect(mid - 0.8 * u, y - 1.5 * u, 1.6 * u, h + 3 * u, "rgba(255,255,255,0.42)", 0);
  if (hasPower) {
    if (powerW >= 0) {
      const f = ZeewhoUtils.clamp(powerW / 4500, 0, 1);
      const fw = f * (barW * 0.5);
      if (fw > 1) ctx.fillRect(mid, y, fw, h, f >= 0.78 ? pal.danger : pal.accent, 2 * u);
    } else {
      const f = ZeewhoUtils.clamp(-powerW / 2000, 0, 1);
      const fw = f * (barW * 0.5);
      if (fw > 1) ctx.fillRect(mid - fw, y, fw, h, pal.regen, 2 * u);
    }
  }
}

ZeewhoTheme.register({
  onInit(env, state) {
    state.env = env || { width: 1024, height: 600, pixelWidth: 1024, pixelHeight: 600 };
    if (!state.inited) {
      state.inited = true;
      state.smoothSpeed = 0;
      state.smoothPower = 0;
      state.smoothSoc = 0;
      state.navMix = 0;
      state.boostMix = 0;
      state.wingSurge = 0;
      state.floorScroll = 0;
      state.powerHistory = [];
      state.histTimer = 0;
      state.poseWeights = {};
      for (let i = 0; i < POSE_KEYS.length; i++) {
        state.poseWeights[POSE_KEYS[i]] = POSE_KEYS[i] === "laugh" ? 1 : 0;
      }
      state.prewarmed = false;
    }
  },

  onRender(ctx, d, state) {
    const hw = resolveHardwareTelemetry(d);
    d = enrichTelemetryFrame(d, hw);

    const L = resolveLayoutAPI();
    const m = L.metrics(d, state, { refW: 1024, refH: 600 });
    const W = m.w, H = m.h, u = m.u, safe = m.safe;
    const s = (d && d.settings) || {};

    const depthScale = resolveScalePercent(s.depthIntensity, 0.40, 1.40);
    const speedFontScale = resolveScalePercent(s.speedFontScale, 0.75, 1.35);
    const soundVolume = ZeewhoUtils.clamp((s.soundVolume != null ? Number(s.soundVolume) : 85) / 100, 0, 1);
    const showRings = s.showHolyRings !== false;
    const showTire = s.showTirePressure !== false;
    const showBars = s.showStatusBars !== false;
    const powerUnit = String(s.powerUnit || "自适应");

    const dt = ZeewhoUtils.clamp((d.time && d.time.dt) || 0.016, 0.001, 0.25);
    const now = (d.time && d.time.nowSec) || 0;

    // 1) 空值安全遥测提取
    const hasSpeed = Boolean(d.speed && isFiniteNumber(d.speed.kmh));
    const rawSpeed = hasSpeed ? Math.max(0, Number(d.speed.kmh)) : 0;
    const scaleMax = Math.max(40, Number(d.speed && d.speed.maxScaleKmh) || 100);
    const maxKmh = isFiniteNumber(d.speed && d.speed.maxKmh) ? Number(d.speed.maxKmh) : null;
    const avgKmh = isFiniteNumber(d.speed && d.speed.avgKmh) ? Number(d.speed.avgKmh) : null;
    const speedSource = d.speed && d.speed.source ? String(d.speed.source) : null;

    const hasSoc = Boolean(d.battery && isFiniteNumber(d.battery.soc));
    const rawSoc = hasSoc ? ZeewhoUtils.clamp(Number(d.battery.soc), 0, 100) : null;
    const voltage = isFiniteNumber(d.battery && d.battery.voltage) ? Number(d.battery.voltage) : null;
    const hasPower = Boolean(d.battery && isFiniteNumber(d.battery.powerW));
    const rawPower = hasPower ? Number(d.battery.powerW) : 0;
    const peakPowerW = isFiniteNumber(d.battery && d.battery.peakPowerW) ? Number(d.battery.peakPowerW) : null;
    const peakRegenW = isFiniteNumber(d.battery && d.battery.peakRegenW) ? Number(d.battery.peakRegenW) : null;
    const rpm = isFiniteNumber(d.drive && d.drive.rpm) ? Number(d.drive.rpm) : null;

    const rangeKm = isFiniteNumber(d.trip && d.trip.rangeKm) ? Number(d.trip.rangeKm) : null;
    const distanceKm = isFiniteNumber(d.trip && d.trip.distanceKm) ? Number(d.trip.distanceKm) : null;
    const durationSec = isFiniteNumber(d.trip && d.trip.durationSec) ? Number(d.trip.durationSec) : null;
    const odometerKm = isFiniteNumber(d.trip && d.trip.odometerKm) ? Number(d.trip.odometerKm) : null;

    const frontBar = isFiniteNumber(d.tire && d.tire.frontBar) ? Number(d.tire.frontBar) : null;
    const rearBar = isFiniteNumber(d.tire && d.tire.rearBar) ? Number(d.tire.rearBar) : null;
    const frontTempC = isFiniteNumber(d.tire && d.tire.frontTempC) ? Number(d.tire.frontTempC) : null;
    const rearTempC = isFiniteNumber(d.tire && d.tire.rearTempC) ? Number(d.tire.rearTempC) : null;

    const motorTempC = isFiniteNumber(d.drive && d.drive.motorTempC) ? Number(d.drive.motorTempC) : null;
    const batteryTempC = isFiniteNumber(d.battery && d.battery.tempC) ? Number(d.battery.tempC) : null;
    const vdiffV = isFiniteNumber(d.battery && d.battery.vdiffV) ? Number(d.battery.vdiffV) : null;
    const headingDeg = isFiniteNumber(d.gps && d.gps.headingDeg) ? Number(d.gps.headingDeg) : null;

    const gear = d.drive && d.drive.gear ? String(d.drive.gear).toUpperCase() : null;
    const modeKey = normalizeRideMode(String(s.rideMode || "车辆同步"))
      || normalizeRideMode(d.drive && (d.drive.mode || d.drive.modeLabel))
      || "street";
    const modeLabel = RIDE_MODE_LABELS[modeKey] || "街道";

    const isFault = Boolean(d.drive && d.drive.isFault) || Boolean(hw.bmsAlarm);
    const isOverheat = (motorTempC != null && motorTempC >= 85) || (batteryTempC != null && batteryTempC >= 55);
    const isLowSoc = rawSoc != null && rawSoc <= 20;
    const isRegen = hasPower && rawPower < -15;
    const isCruise = Boolean(d.drive && d.drive.isCruise);
    const isPark = Boolean((gear === "P" && rawSpeed < 0.8) || (!hasSpeed && rawSpeed < 0.2 && gear !== "D" && gear !== "R"));
    const navActive = Boolean(d.nav && d.nav.active);

    if (!state.hasFirstSample) {
      state.hasFirstSample = true;
      state.smoothSpeed = rawSpeed;
      state.smoothPower = rawPower;
      state.smoothSoc = rawSoc != null ? rawSoc : 0;
    }
    const nextSpeed = ZeewhoUtils.damp(state.smoothSpeed, rawSpeed, 11, dt);
    const accelKmhPerSec = (nextSpeed - state.smoothSpeed) / Math.max(0.016, dt);
    const longG = isFiniteNumber(hw.longitudinalG) ? hw.longitudinalG : ZeewhoUtils.clamp(accelKmhPerSec / 35, -1, 1);
    const isBraking = Boolean(hw.isBraking || (!isPark && !(hasPower && rawPower > 1200) && (longG < -0.22 || accelKmhPerSec < -8)));
    const isBoost = !isRegen && !isPark && !isBraking && (rawSpeed >= 65 || rawPower >= 3200);
    const accelImpulse = !isRegen && !isPark && !isBraking
      ? Math.max(
        ZeewhoUtils.clamp((accelKmhPerSec - 6) / 14, 0, 1),
        hasPower ? ZeewhoUtils.clamp((rawPower - 2400) / 2400, 0, 1) : 0,
        longG > 0.30 ? ZeewhoUtils.clamp((longG - 0.30) / 0.45, 0, 1) : 0,
        isBoost ? 0.94 : 0
      )
      : 0;

    state.smoothSpeed = nextSpeed;
    state.smoothPower = ZeewhoUtils.damp(state.smoothPower, rawPower, 10, dt);
    state.smoothSoc = rawSoc != null ? ZeewhoUtils.damp(state.smoothSoc, rawSoc, 8, dt) : 0;
    state.navMix = ZeewhoUtils.damp(state.navMix, navActive ? 1 : 0, 10, dt);
    state.boostMix = ZeewhoUtils.damp(state.boostMix, isBoost ? 1 : 0, 5.5, dt);
    state.wingSurge = ZeewhoUtils.damp(state.wingSurge, accelImpulse, accelImpulse > state.wingSurge ? 10 : 4.2, dt);
    state.floorScroll = (state.floorScroll + dt * (0.06 + (state.smoothSpeed / 65) * 0.95)) % 1;

    // 2) 七大爆火梗图形态状态机
    const manualPose = POSE_SETTING_MAP[String(s.memePose || "状态联动")] || null;
    let activePose = "laugh";
    if (manualPose) {
      activePose = manualPose;
    } else if (isFault || isOverheat) {
      activePose = "redhot";
    } else if (isLowSoc) {
      activePose = "anxious";
    } else if (isPark) {
      activePose = "lieflat";
    } else if (isBoost || state.wingSurge >= 0.45) {
      activePose = "overlord";
    } else if (isRegen) {
      activePose = "angel";
    } else if (isCruise) {
      activePose = "charming";
    } else {
      activePose = "laugh";
    }

    if (!state.poseBooted) {
      state.poseBooted = true;
      state.prevActivePose = activePose;
      for (let i = 0; i < POSE_KEYS.length; i++) {
        state.poseWeights[POSE_KEYS[i]] = POSE_KEYS[i] === activePose ? 1 : 0;
      }
    } else {
      if (activePose === "laugh" && state.prevActivePose !== "laugh" && soundVolume > 0.01 && typeof ctx.playSound === "function") {
        ctx.playSound("laugh", { volume: soundVolume * 0.90, cooldownMs: 4000, interrupt: false });
      }
      state.prevActivePose = activePose;
      for (let i = 0; i < POSE_KEYS.length; i++) {
        const k = POSE_KEYS[i];
        state.poseWeights[k] = ZeewhoUtils.damp(state.poseWeights[k] || 0, k === activePose ? 1 : 0, 8.5, dt);
      }
    }

    // 3) 六轴陀螺仪 2.5D 双轴视差 + 全工况 10 轨音效调度
    const gyro = updateGyroParallax(state, d, longG, dt);
    dispatchThemeStateSounds(ctx, state, {
      gear: gear,
      modeKey: modeKey,
      isPark: isPark,
      boostHot: state.wingSurge >= 0.42 || activePose === "overlord",
      isRegen: isRegen,
      isBraking: isBraking,
      rawSpeed: rawSpeed,
      isLowSoc: isLowSoc,
      isFault: isFault || isOverheat,
      navActive: navActive,
      greenLight: Boolean(d.nav && d.nav.greenLight),
      navCueKey: navActive && d.nav ? ((d.nav.maneuver || "") + "|" + (d.nav.nextRoadName || "")) : ""
    }, soundVolume, { boost: "boost_turbo" });

    state.histTimer += dt;
    if (state.powerHistory.length === 0) {
      for (let i = 0; i < 24; i++) state.powerHistory.push(hasPower ? rawPower : 0);
    } else if (state.histTimer >= 0.10) {
      state.histTimer = 0;
      state.powerHistory.push(hasPower ? state.smoothPower : 0);
      if (state.powerHistory.length > 24) state.powerHistory.shift();
    }

    const poseCfg = POSE_CONFIG[activePose] || POSE_CONFIG.laugh;
    const pal = buildPalette(activePose, modeKey, s.accentColor, s.goldColor);
    const speedRatio = ZeewhoUtils.clamp(state.smoothSpeed / scaleMax, 0, 1.15);
    const socRatio = rawSoc != null ? ZeewhoUtils.clamp(state.smoothSoc / 100, 0, 1) : 0;

    // 4) 响应式空间层次几何
    const topH = showBars ? Math.round(ZeewhoUtils.clamp(safe.h * 0.068, 28 * u, 38 * u)) : 0;
    const botH = showBars ? Math.round(ZeewhoUtils.clamp(safe.h * 0.062, 26 * u, 34 * u)) : 0;
    const topBar = makeRect(safe.x, safe.y, safe.w, topH);
    const botBar = makeRect(safe.x, safe.bottom - botH, safe.w, botH);
    const stageTop = safe.y + topH;
    const skyH = Math.max(160, botBar.y - stageTop);
    const inNav = state.navMix >= 0.08 || navActive;
    const navLeftW = Math.round((safe.w - 28 * u) * (m.isUltraWide ? 0.50 : 0.545));
    const navDeckH = Math.round(ZeewhoUtils.clamp(safe.h * 0.175, 74 * u, 102 * u));
    const navStageH = Math.max(140, botBar.y - stageTop - navDeckH - 6 * u);

    const stageClipBot = inNav ? (botBar.y - navDeckH) : botBar.y;
    const fxMaxX = inNav ? (safe.x + 12 * u + navLeftW) : safe.right;
    const stageW = Math.max(160, fxMaxX - safe.x);
    const heroCx = inNav ? (safe.x + 12 * u + navLeftW * 0.5) : (safe.x + safe.w * 0.5);
    const heroCy = inNav ? (stageTop + navStageH * 0.615) : (stageTop + skyH * 0.60);
    const ringR = inNav ? Math.min(navLeftW * 0.42, navStageH * 0.48) : Math.min(safe.w * 0.285, skyH * 0.52);
    const speedY = inNav ? (stageTop + navStageH * 0.24) : (stageTop + skyH * 0.238);
    const speedSz = (inNav ? Math.min(navLeftW * 0.33, navStageH * 0.48) : Math.min(safe.w * 0.255, skyH * 0.45)) * speedFontScale;
    const baseImgSize = (inNav ? Math.min(navLeftW * 0.65, navStageH * 0.76) : Math.min(safe.w * 0.41, skyH * 0.79)) * (1 + state.boostMix * 0.04);
    const floorHorizonY = Math.min(stageClipBot - 44 * u, heroCy + baseImgSize * 0.24 + gyro.paraY * 7 * u * depthScale);
    const speedStr = hasSpeed ? String(Math.max(0, Math.round(state.smoothSpeed))) : "--";

    // =========================================================================
    // [PLANE Z0: -1.40] 暗曜石剧场幕墙 + 状态专属建筑光盘 + 电影聚光灯束
    // =========================================================================
    const farOff = gyro.offset(-1.38, u, depthScale);
    ctx.fillLinearGradient(0, 0, W, H, 0, 0, 0, H, [pal.skyTop, pal.skyMid, pal.skyBot], [0, 0.48, 1]);

    ctx.save();
    ctx.clipRect(safe.x, stageTop, stageW, Math.max(80, stageClipBot - stageTop), 0);
    const discR = inNav ? Math.min(navLeftW * 0.29, navStageH * 0.34) : Math.min(safe.w * 0.175, skyH * 0.34);
    drawCinemaBackdropDisc(ctx, heroCx + farOff.x, heroCy - 24 * u + farOff.y, discR, activePose, now, state.wingSurge, pal, u);

    // =========================================================================
    // [PLANE Z1: -0.85] 3D 透视光泽舞台地板（随车速疾驰）
    // =========================================================================
    const floorOff = gyro.offset(-0.82, u, depthScale);
    drawPerspectiveStageFloor(ctx, safe.x, fxMaxX, floorHorizonY, stageClipBot, heroCx + floorOff.x * 0.6, state.floorScroll, gyro.paraX, pal, u);

    // =========================================================================
    // [PLANE Z1.6: -0.70] ROTO 穿插胶片弹幕带（物理位于人物背后！）
    // =========================================================================
    drawRotoKineticTape(ctx, heroCx, heroCy + (inNav ? 4 : 8) * u, stageW, poseCfg.tape, now, speedRatio, gyro.paraX, gyro.paraY, pal, u, depthScale);

    // =========================================================================
    // [PLANE Z1.8: -1.15] 巨幅建筑镂空背景字
    // =========================================================================
    drawInterwovenEditorialWord(ctx, {
      cx: heroCx,
      cy: heroCy - (inNav ? 44 : 58) * u,
      text: poseCfg.word,
      subText: modeLabel + " // " + poseCfg.sub,
      size: Math.min(stageW * 0.092, 82 * u),
      maxWidth: stageW * 0.94,
      paraX: gyro.paraX,
      paraY: gyro.paraY,
      u: u,
      depthScale: depthScale,
      fillColor: rgba(pal.rimRgb, 0.04),
      strokeColor: rgba(pal.rimRgb, 0.22 + state.wingSurge * 0.12),
      subColor: rgba(pal.goldRgb, 0.44)
    });
    ctx.restore();

    // [Z2.5 环后半弧 + 功率后丝带]
    const ringBackOff = gyro.offset(-0.62, u, depthScale);
    const ringY = heroCy + baseImgSize * 0.34;
    if (showRings) {
      drawTiltedStageRing(ctx, heroCx + ringBackOff.x, ringY + ringBackOff.y, ringR, speedRatio, socRatio, isRegen, activePose, gyro.paraX, gyro.paraY, pal, u, false, depthScale);
    }
    const waveLeft = inNav ? (safe.x + 18 * u) : Math.max(safe.x + 174 * u, heroCx - ringR * 1.46);
    const waveRight = inNav ? (safe.x + 6 * u + navLeftW) : Math.min(safe.right - 174 * u, heroCx + ringR * 1.46);
    const waveY = floorHorizonY + 4 * u;
    drawPowerRibbon(ctx, waveLeft, waveRight, waveY, 30 * u, state.powerHistory, hasPower, isRegen, now, speedRatio, pal, u, false);

    // =========================================================================
    // [PLANE Z2: -1.00] Text-Behind-Subject 巨幅电量填充车速（头顶背后立体遮挡）
    // =========================================================================
    const spdPos = drawInterwovenSpeedBack(ctx, {
      cx: heroCx,
      y: speedY,
      size: speedSz,
      speedStr: speedStr,
      rawData: d,
      soc: rawSoc,
      fillColor: pal.accent,
      glowRgb: pal.rimRgb,
      shadowColor: rgba(pal.rimRgb, 0.24),
      strokeColor: rgba(pal.goldRgb, 0.48),
      paraX: gyro.paraX,
      paraY: gyro.paraY,
      u: u,
      depthScale: depthScale
    });
    const tiltTag = Math.abs(gyro.leanDeg) >= 1.5 ? (" · " + (gyro.leanDeg > 0 ? "R " : "L ") + Math.round(Math.abs(gyro.leanDeg)) + "°") : "";
    const topTagText = (isFault || isOverheat)
      ? ("告警 · " + (formatHardwareAlertText(hw, d) || "红温破防"))
      : (isCruise ? ("定速巡航 · " + poseCfg.sub) : (modeLabel + " · " + modeKey.toUpperCase() + tiltTag));
    const topTagCol = (isFault || isOverheat) ? pal.danger : pal.goldBright;
    ctx.fillCircle(spdPos.x - (topTagText.length * 4.4 + 12) * u, spdPos.y - speedSz * 0.48, 3.2 * u, pal.accent);
    ctx.drawText(topTagText, spdPos.x, spdPos.y - speedSz * 0.48, {
      size: Math.max(11, 13.5 * u),
      font: "din",
      weight: "heavy",
      align: "center",
      baseline: "middle",
      monoDigits: true,
      color: topTagCol,
      skipBatteryFill: true
    });

    // =========================================================================
    // [PLANE Z3: +0.92] ROTO 主体奶娃（挤压弹性律动 + 舞台实时倒影 + 落地接触影）
    // =========================================================================
    const heroOff = gyro.offset(0.92, u, depthScale);
    const subj = gyro.subjectTransform(depthScale);

    // 体积守恒 Squash & Stretch 弹性律动
    let motionX = 0, motionY = 0, motionRot = 0, sqX = 1, sqY = 1;
    if (activePose === "laugh") {
      const beat = Math.sin(now * 5.6);
      const bounce = Math.abs(beat);
      motionY = -bounce * 6.5 * u;
      motionRot = beat * 1.6;
      sqY = 1 + (bounce - 0.5) * 0.042;
      sqX = 1 - (bounce - 0.5) * 0.032;
    } else if (activePose === "lieflat") {
      const breath = Math.sin(now * 1.6);
      motionY = breath * 2.2 * u;
      sqY = 1 + breath * 0.028;
      sqX = 1 - breath * 0.015;
    } else if (activePose === "overlord") {
      motionY = Math.sin(now * 2.4) * 5.0 * u;
    } else if (activePose === "angel") {
      motionY = Math.sin(now * 2.0) * 6.5 * u - 4 * u;
    } else if (activePose === "anxious") {
      motionX = Math.sin(now * 15.0) * 1.5 * u;
      motionY = Math.sin(now * 3.2) * 2.0 * u;
    } else if (activePose === "redhot") {
      motionX = Math.sin(now * 28.0) * 2.4 * u;
      motionY = Math.cos(now * 24.0) * 1.8 * u;
      sqY = 1 + Math.sin(now * 14) * 0.025;
      sqX = 1 - Math.sin(now * 14) * 0.020;
    } else if (activePose === "charming") {
      motionRot = Math.sin(now * 2.8) * 2.8;
      motionY = Math.sin(now * 2.8) * 3.8 * u;
    }

    const hcx = heroCx + heroOff.x + motionX;
    const hcy = heroCy + heroOff.y + motionY + baseImgSize * poseCfg.yBias;
    const activeImgSize = baseImgSize * poseCfg.scaleMul;
    const footY = hcy + activeImgSize * poseCfg.footOffset;

    ctx.save();
    ctx.clipRect(safe.x, stageTop, stageW, Math.max(80, stageClipBot - stageTop), 0);

    // 首帧离屏预热全部 7 态，确保首次切态零闪烁
    if (!state.prewarmed) {
      state.prewarmed = true;
      for (let i = 0; i < POSE_KEYS.length; i++) {
        const pk = POSE_KEYS[i];
        if (pk !== activePose) {
          ctx.drawImage(POSE_CONFIG[pk].image, -9999, -9999, 2, 2, { alpha: 0.01 });
        }
      }
    }

    // 1) 光泽舞台地板上的实时翻转镜面倒影（完全消除贴纸悬浮感！）
    ctx.save();
    ctx.clipRect(safe.x, footY - 8 * u, stageW, Math.max(10, stageClipBot - (footY - 8 * u)), 0);
    for (let i = 0; i < POSE_KEYS.length; i++) {
      const pk = POSE_KEYS[i];
      const w = state.poseWeights[pk] || 0;
      if (w < 0.04) continue;
      const cfg = POSE_CONFIG[pk];
      const sz = baseImgSize * cfg.scaleMul;
      const py = heroCy + heroOff.y + motionY + baseImgSize * cfg.yBias;
      const fy = py + sz * cfg.footOffset;
      const reflCy = fy + (fy - py) * 0.42 - 6 * u;
      ctx.drawImage(cfg.image, hcx, reflCy, sz, sz, {
        rotationDeg: -(subj.rotationDeg + motionRot) * 0.5,
        scaleX: subj.scaleX * sqX,
        scaleY: -0.44 * subj.scaleY * sqY,
        alpha: ZeewhoUtils.smoothstep(ZeewhoUtils.clamp(w, 0, 1)) * 0.22
      });
    }
    // 倒影向地底渐变融隐
    ctx.fillLinearGradient(safe.x, footY - 4 * u, stageW, Math.max(24, stageClipBot - footY + 4 * u), 0, footY - 4 * u, 0, stageClipBot, [
      "rgba(7,6,12,0.12)", "rgba(7,6,12,0.72)", pal.skyBot
    ], [0, 0.55, 1]);
    ctx.restore();

    // 2) 脚下贴地接触暗影 + 舞台反光光池
    ctx.save();
    ctx.translate(hcx, footY - 2 * u);
    ctx.scale(1, 0.24);
    ctx.drawRadialGlow(0, 0, activeImgSize * 0.34, "rgba(0,0,0,0.74)", "rgba(0,0,0,0)");
    ctx.drawRadialGlow(0, 0, activeImgSize * 0.52, rgba(pal.rimRgb, 0.22), "rgba(0,0,0,0)");
    ctx.restore();

    // 3) 奶娃主体渲染（带状态背光辉光 + 体积守恒弹性形变）
    ctx.setShadow(24 * u * depthScale, rgba(pal.rimRgb, 0.34 + state.wingSurge * 0.24), 0, 0);
    for (let i = 0; i < POSE_KEYS.length; i++) {
      const pk = POSE_KEYS[i];
      const w = state.poseWeights[pk] || 0;
      if (w < 0.02) continue;
      const cfg = POSE_CONFIG[pk];
      const sz = baseImgSize * cfg.scaleMul;
      const py = heroCy + heroOff.y + motionY + baseImgSize * cfg.yBias;
      ctx.drawImage(cfg.image, hcx, py, sz, sz, {
        rotationDeg: subj.rotationDeg + motionRot,
        scaleX: subj.scaleX * sqX,
        scaleY: subj.scaleY * sqY,
        alpha: ZeewhoUtils.smoothstep(ZeewhoUtils.clamp(w, 0, 1))
      });
    }
    ctx.clearShadow();

    // 4) 剧场顶部聚光 Light-Wrap 包边 + 舞台地面向上反光（Water/Floor Bounce）
    ctx.drawRadialGlow(hcx, hcy - activeImgSize * 0.26, activeImgSize * 0.28, rgba(pal.rimRgb, 0.14 + state.wingSurge * 0.12), "rgba(0,0,0,0)");
    ctx.drawRadialGlow(hcx, footY - 16 * u, activeImgSize * 0.24, rgba(isRegen ? hexToRgb(pal.regen) : pal.accentRgb, 0.13), "rgba(0,0,0,0)");
    ctx.restore();

    // =========================================================================
    // [PLANE Z3.4: -0.84] ROTO 前景车速穿插高光轮廓线
    // =========================================================================
    if (activePose !== "lieflat") {
      drawInterwovenSpeedFrontContour(ctx, {
        cx: heroCx,
        y: speedY,
        size: speedSz,
        speedStr: speedStr,
        clipTop: hcy - activeImgSize * 0.44,
        clipBot: hcy - activeImgSize * 0.08,
        paraX: gyro.paraX,
        paraY: gyro.paraY,
        u: u,
        depthScale: depthScale,
        strokeColor: rgba([255, 250, 232], 0.40 + state.wingSurge * 0.16)
      });
    }

    // =========================================================================
    // [PLANE Z3.5: +1.18] 前景 ROTO 漫画拟声字 / 特效道具（悬浮于奶娃正前方！）
    // =========================================================================
    ctx.save();
    ctx.clipRect(safe.x, stageTop, stageW, Math.max(80, stageClipBot - stageTop), 0);
    drawForegroundRotoProps(ctx, hcx, hcy, activeImgSize, activePose, state.wingSurge, now, gyro.paraX, gyro.paraY, pal, u, depthScale);
    ctx.restore();

    // =========================================================================
    // [PLANE Z4: +0.46 ~ +1.00] 前景 3D 舞台环 + 前景功率波 + 挡位扣 + 杂志分栏遥测
    // =========================================================================
    const ringFrontOff = gyro.offset(1.0, u, depthScale);
    const rfx = heroCx + ringFrontOff.x;
    const rfy = ringY + ringFrontOff.y;
    if (showRings) {
      drawTiltedStageRing(ctx, rfx, rfy, ringR, speedRatio, socRatio, isRegen, activePose, gyro.paraX, gyro.paraY, pal, u, true, depthScale);
    }
    drawPowerRibbon(ctx, waveLeft, waveRight, waveY + 4 * u, 34 * u, state.powerHistory, hasPower, isRegen, now, speedRatio, pal, u, true);

    // 暗曜石琉璃挡位扣（紧贴前景环下方，绝不遮挡奶娃蛙脚）
    const perspY = ZeewhoUtils.clamp(0.24 + gyro.paraY * 0.075 * depthScale, 0.15, 0.36);
    const claspY = Math.min(stageClipBot - 20 * u, rfy + ringR * perspY + 12 * u);
    const pillW = 192 * u, pillH = 26 * u;
    ctx.fillRect(rfx - pillW * 0.5, claspY - pillH * 0.5, pillW, pillH, "rgba(10, 8, 18, 0.88)", pillH * 0.5);
    ctx.strokeRect(rfx - pillW * 0.5, claspY - pillH * 0.5, pillW, pillH, rgba(pal.accentRgb, 0.52), 1.2 * u, pillH * 0.5);

    const dia = 14 * u;
    ctx.beginPath();
    ctx.moveTo(rfx, claspY - dia);
    ctx.lineTo(rfx + dia, claspY);
    ctx.lineTo(rfx, claspY + dia);
    ctx.lineTo(rfx - dia, claspY);
    ctx.closePath();
    ctx.fillPath("rgba(14, 10, 24, 0.96)");
    ctx.strokePath(pal.accent, 1.8 * u);

    ctx.drawText("km/h", rfx - 24 * u, claspY, {
      size: 12 * u, font: "din", weight: "bold", align: "right", baseline: "middle", color: pal.textPrimary, skipBatteryFill: true
    });
    ctx.drawText(gear || "--", rfx, claspY + 0.5 * u, {
      size: 15.5 * u, font: "din", weight: "heavy", align: "center", baseline: "middle", monoDigits: true,
      color: gear === "R" ? pal.danger : (gear === "P" ? pal.goldBright : pal.accent), skipBatteryFill: true
    });
    const claspRight = activePose !== "laugh"
      ? poseCfg.badge
      : (maxKmh != null ? ("极速 " + Math.round(maxKmh)) : modeLabel);
    ctx.drawText(claspRight, rfx + 24 * u, claspY, {
      size: 12 * u, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.goldBright, skipBatteryFill: true
    });

    // T1 空间层次杂志分栏遥测（无重卡片框，极细标尺锚定进舞台光场）
    if (!inNav) {
      const uiOff = gyro.offset(0.46, u, depthScale);
      const padX = Math.max(22, 28 * u);
      const lx = safe.x + padX + uiOff.x;
      const rx = safe.right - padX + uiOff.x;
      const uy = stageTop + skyH * 0.265 + uiOff.y;
      const ly = stageTop + skyH * 0.775 + uiOff.y;

      // 极淡径向护眼暗雾 + 杂志细标尺锚线
      ctx.drawRadialGlow(lx + 48 * u, uy + 20 * u, 102 * u, "rgba(7,6,12,0.48)", "rgba(0,0,0,0)");
      ctx.drawRadialGlow(rx - 48 * u, uy + 20 * u, 102 * u, "rgba(7,6,12,0.48)", "rgba(0,0,0,0)");
      ctx.drawLine(lx, uy - 40 * u, lx + 126 * u, uy - 40 * u, rgba(pal.secondaryRgb, 0.34), 1.2 * u);
      ctx.drawLine(rx - 126 * u, uy - 40 * u, rx, uy - 40 * u, rgba(pal.accentRgb, 0.34), 1.2 * u);
      ctx.drawLine(lx, ly - 32 * u, lx + 114 * u, ly - 32 * u, rgba(pal.info ? hexToRgb(pal.info) : pal.secondaryRgb, 0.28), 1.1 * u);
      ctx.drawLine(rx - 114 * u, ly - 32 * u, rx, ly - 32 * u, rgba(pal.goldRgb, 0.28), 1.1 * u);

      // 01 // 剩余电量
      const socCol = isLowSoc ? pal.warn : pal.secondary;
      ctx.drawText("01 // 剩余电量", lx, uy - 27 * u, { size: 11 * u, font: "din", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted });
      ctx.drawText((rawSoc != null ? Math.round(state.smoothSoc) : "--") + "%", lx, uy + 8 * u, {
        size: 42 * u, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: socCol
      });
      drawSocBarStrip(ctx, lx, uy + 35 * u, socRatio, socCol, u);
      ctx.drawText("续航 " + (rangeKm != null ? Math.round(rangeKm) + " km" : "-- km"), lx, uy + 62 * u, {
        size: 18 * u, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.goldBright
      });
      ctx.drawText("电压 " + (voltage != null ? voltage.toFixed(1) + " V" : "-- V"), lx, uy + 85 * u, {
        size: 13 * u, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary
      });

      // 02 // 实时功率 + 双向推力条
      const pwrParts = hasPower ? formatPowerParts(state.smoothPower, powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }) : { full: "-- W" };
      ctx.drawText("02 // 实时功率 · " + (isRegen ? "REGEN" : "OUT"), rx, uy - 27 * u, {
        size: 11 * u, font: "din", weight: "bold", align: "right", baseline: "middle", color: isRegen ? pal.regen : pal.textMuted
      });
      ctx.drawText(pwrParts.full, rx, uy + 8 * u, {
        size: 38 * u, font: "din", weight: "heavy", align: "right", baseline: "middle", monoDigits: true,
        color: isRegen ? pal.regen : pal.accent
      });
      drawBidirPowerBar(ctx, rx, uy + 35 * u, 126 * u, state.smoothPower, hasPower, isRegen, pal, u);
      const peakOutText = peakPowerW != null ? formatPowerParts(peakPowerW, powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }).full : "--";
      const peakRegenText = (peakRegenW != null && Math.abs(peakRegenW) >= 10) ? formatPowerParts(Math.abs(peakRegenW), powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }).full : "--";
      ctx.drawText("峰值输出 " + peakOutText, rx, uy + 56 * u, {
        size: 12.5 * u, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.textPrimary
      });
      ctx.drawText("峰值回充 " + peakRegenText, rx, uy + 74 * u, {
        size: 12 * u, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.regen
      });
      ctx.drawText("转速 " + (rpm != null ? Math.round(rpm) + " RPM" : "-- RPM"), rx, uy + 92 * u, {
        size: 12 * u, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.goldBright
      });

      // 03 // 双轮胎压
      if (showTire) {
        const fAbn = isTireAbnormal(frontBar);
        const rAbn = isTireAbnormal(rearBar);
        ctx.drawText("03 // 双轮胎压 (BAR)", lx, ly - 18 * u, { size: 11 * u, font: "din", weight: "bold", align: "left", baseline: "middle", color: (fAbn || rAbn) ? pal.danger : pal.textMuted });
        ctx.drawText("前 " + (frontBar != null ? frontBar.toFixed(2) : "--") + "   后 " + (rearBar != null ? rearBar.toFixed(2) : "--"), lx, ly + 10 * u, {
          size: 21 * u, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true,
          color: (fAbn || rAbn) ? pal.danger : pal.textPrimary
        });
        ctx.drawText(
          "前温 " + (frontTempC != null ? Math.round(frontTempC) + "°C" : "--") + "  ·  后温 " + (rearTempC != null ? Math.round(rearTempC) + "°C" : "--"),
          lx, ly + 34 * u,
          { size: 12 * u, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textMuted }
        );
      }

      // 04 // 本次里程
      ctx.drawText("04 // 本次里程", rx, ly - 18 * u, { size: 11 * u, font: "din", weight: "bold", align: "right", baseline: "middle", color: pal.textMuted });
      ctx.drawText(distanceKm != null ? (distanceKm.toFixed(1) + " km") : "-- km", rx, ly + 10 * u, {
        size: 23 * u, font: "din", weight: "heavy", align: "right", baseline: "middle", monoDigits: true, color: pal.textPrimary
      });
      const durText = durationSec != null ? ZeewhoUtils.formatDuration(durationSec) : "--";
      const avgText = avgKmh != null ? Math.round(avgKmh) : "--";
      ctx.drawText("时长 " + durText + "  ·  均速 " + avgText, rx, ly + 34 * u, {
        size: 12 * u, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.textMuted
      });
    } else {
      // 导航分屏底部无损 3 栏 + 右侧高德无缝地图
      const deck = makeRect(safe.x + 12 * u, botBar.y - navDeckH, navLeftW, navDeckH - 4 * u);
      ctx.fillRect(deck.x, deck.y, deck.w, deck.h, "rgba(10, 8, 18, 0.90)", 8 * u);
      ctx.strokeRect(deck.x, deck.y, deck.w, deck.h, rgba(pal.accentRgb, 0.30), 1.1 * u, 8 * u);

      const pwrFull = hasPower ? formatPowerParts(state.smoothPower, powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }).full : "-- W";
      const c1 = deck.x + 14 * u;
      const c2 = deck.x + deck.w * 0.48;
      const c3 = deck.right - 14 * u;
      const r1 = deck.y + deck.h * 0.34;
      const r2 = deck.y + deck.h * 0.70;

      ctx.drawText((rawSoc != null ? Math.round(state.smoothSoc) + "%" : "--%") + " · " + (rangeKm != null ? Math.round(rangeKm) + " km" : "--"), c1, r1, {
        size: 15.5 * u, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: isLowSoc ? pal.warn : pal.secondary
      });
      ctx.drawText("本次 " + (distanceKm != null ? distanceKm.toFixed(1) + " km" : "-- km"), c1, r2, {
        size: 12 * u, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary
      });

      ctx.drawText(pwrFull, c2, r1, {
        size: 16 * u, font: "din", weight: "heavy", align: "center", baseline: "middle", monoDigits: true, color: isRegen ? pal.regen : pal.accent
      });
      ctx.drawText(poseCfg.badge, c2, r2, {
        size: 12 * u, font: "system", weight: "bold", align: "center", baseline: "middle", color: pal.goldBright
      });

      const tireAbn = isTireAbnormal(frontBar) || isTireAbnormal(rearBar);
      ctx.drawText("前 " + (frontBar != null ? frontBar.toFixed(2) : "--") + " / 后 " + (rearBar != null ? rearBar.toFixed(2) : "--"), c3, r1, {
        size: 13.5 * u, font: "din", weight: "heavy", align: "right", baseline: "middle", monoDigits: true, color: tireAbn ? pal.danger : pal.info
      });
      ctx.drawText("电压 " + (voltage != null ? voltage.toFixed(1) + " V" : "-- V"), c3, r2, {
        size: 12 * u, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.textSecondary
      });

      if (navActive) {
        const nx = safe.x + 12 * u + navLeftW + 12 * u;
        ctx.drawNavViewport(nx, stageTop + 6 * u, Math.max(120, safe.right - 12 * u - nx), Math.max(120, botBar.y - stageTop - 12 * u), {
          style: "seamless",
          accentColor: pal.accent,
          bgColor: pal.skyBot,
          radius: 10 * u,
          alpha: ZeewhoUtils.clamp(state.navMix, 0.05, 1)
        });
      }
    }

    // =========================================================================
    // [PLANE Z5: +2.25] 极前景电影取景框角标 + f/1.4 变形宽银幕虚化光斑（最强前景视差！）
    // =========================================================================
    const fgOff = gyro.offset(2.25, u, depthScale);
    ctx.save();
    ctx.clipRect(safe.x, stageTop, stageW, Math.max(80, stageClipBot - stageTop), 0);

    // 电影摄影机取景 L 形角标（随镜头强正向视差移动，一眼拉满 Spatial Hierarchy！）
    const mPad = 14 * u;
    const arm = 16 * u;
    const vx0 = safe.x + mPad + fgOff.x * 0.35;
    const vx1 = fxMaxX - mPad + fgOff.x * 0.35;
    const vy0 = stageTop + mPad + fgOff.y * 0.35;
    const vy1 = stageClipBot - mPad + fgOff.y * 0.35;
    const vfCol = rgba(pal.rimRgb, 0.34);
    ctx.drawLine(vx0, vy0, vx0 + arm, vy0, vfCol, 1.5 * u);
    ctx.drawLine(vx0, vy0, vx0, vy0 + arm, vfCol, 1.5 * u);
    ctx.drawLine(vx1 - arm, vy0, vx1, vy0, vfCol, 1.5 * u);
    ctx.drawLine(vx1, vy0, vx1, vy0 + arm, vfCol, 1.5 * u);
    ctx.drawLine(vx0, vy1, vx0 + arm, vy1, vfCol, 1.5 * u);
    ctx.drawLine(vx0, vy1 - arm, vx0, vy1, vfCol, 1.5 * u);
    ctx.drawLine(vx1 - arm, vy1, vx1, vy1, vfCol, 1.5 * u);
    ctx.drawLine(vx1, vy1 - arm, vx1, vy1, vfCol, 1.5 * u);

    // 极前景 f/1.4 光学虚化光斑（含亮边圆环，导航模式下绝不越过地图）
    const orbs = [
      { x: 0.06, y: 0.22, r: 22 },
      { x: 0.93, y: 0.26, r: 24 },
      { x: 0.18, y: 0.84, r: 16 },
      { x: 0.84, y: 0.82, r: 18 }
    ];
    for (let i = 0; i < orbs.length; i++) {
      const bx = W * orbs[i].x + fgOff.x;
      const by = H * orbs[i].y + fgOff.y;
      if (bx > fxMaxX - 10 * u) continue;
      const col = i % 2 === 0 ? pal.rimRgb : pal.secondaryRgb;
      ctx.drawRadialGlow(bx, by, orbs[i].r * 1.45 * u, rgba(col, 0.18), "rgba(0,0,0,0)");
      ctx.strokeCircle(bx, by, orbs[i].r * 0.78 * u, rgba(col, 0.26), 1.2 * u);
    }
    ctx.restore();

    // =========================================================================
    // T2 / T3 无框顶底状态栏
    // =========================================================================
    if (showBars) {
      const cyT = topBar.y + topBar.h * 0.5;
      ctx.drawLine(topBar.x + 14 * u, topBar.bottom, topBar.right - 14 * u, topBar.bottom, pal.divider, 1.0 * u);

      ctx.fillCircle(topBar.x + 18 * u, cyT, 3.2 * u, pal.accent);
      ctx.drawText("NAIWA // ROTO", topBar.x + 28 * u, cyT, {
        size: 11.5 * u, font: "din", weight: "heavy", align: "left", baseline: "middle", color: pal.goldBright
      });
      ctx.drawText((d.time && d.time.hhmm) || "--:--", topBar.x + 132 * u, cyT, {
        size: 14.5 * u, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.textPrimary
      });

      const bleConnected = Boolean(d.device && d.device.bleConnected);
      const gpsFix = Boolean(d.gps && (d.gps.hasFix || d.gps.active));
      const rawHwLabel = formatHardwareSourceLabel(hw, d);
      const hwLabel = rawHwLabel || (bleConnected ? "BLE 已连" : "BLE 离线");
      const gpsLabel = gpsFix ? "GPS 定位" : "GPS 搜索";
      const srcLabel = speedSource === "vehicle" ? "车速:车辆" : (speedSource === "gps" ? "车速:GPS" : "车速:--");
      const midX = topBar.x + topBar.w * 0.5;
      ctx.drawText(hwLabel, midX - 104 * u, cyT, {
        size: 12 * u, font: "system", weight: "bold", align: "center", baseline: "middle",
        color: (bleConnected || rawHwLabel) ? pal.secondary : pal.textMuted
      });
      ctx.drawLine(midX - 48 * u, cyT - 5 * u, midX - 48 * u, cyT + 5 * u, "rgba(255,255,255,0.18)", 1.0 * u);
      ctx.drawText(gpsLabel, midX + 2 * u, cyT, {
        size: 12 * u, font: "system", weight: "bold", align: "center", baseline: "middle",
        color: gpsFix ? pal.info : pal.textMuted
      });
      ctx.drawLine(midX + 52 * u, cyT - 5 * u, midX + 52 * u, cyT + 5 * u, "rgba(255,255,255,0.18)", 1.0 * u);
      ctx.drawText(srcLabel, midX + 106 * u, cyT, {
        size: 12 * u, font: "system", weight: "bold", align: "center", baseline: "middle",
        color: speedSource ? pal.textSecondary : pal.textMuted
      });

      const phonePct = isFiniteNumber(d.device && d.device.phoneBatteryPct) ? Math.round(d.device.phoneBatteryPct) + "%" : "--%";
      ctx.drawText("手机 " + phonePct, topBar.right - 16 * u, cyT, {
        size: 12.5 * u, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.textPrimary
      });

      const cyB = botBar.y + botBar.h * 0.5;
      ctx.drawLine(botBar.x + 14 * u, botBar.y, botBar.right - 14 * u, botBar.y, pal.divider, 1.0 * u);
      const rightSafe = m.showScreenInfo ? 128 * u : 0;
      const vdiff = resolveVdiffStatus(vdiffV);
      ctx.drawText("总里程 " + (odometerKm != null ? Math.round(odometerKm) + " km" : "-- km"), botBar.x + 16 * u, cyB, {
        size: 12 * u, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary
      });
      ctx.drawText(
        "电机 " + (motorTempC != null ? Math.round(motorTempC) + "°C" : "--") + " / 电池 " + (batteryTempC != null ? Math.round(batteryTempC) + "°C" : "--"),
        botBar.x + botBar.w * 0.36, cyB,
        { size: 12 * u, font: "din", weight: "bold", align: "center", baseline: "middle", monoDigits: true, color: isOverheat ? pal.danger : pal.textSecondary }
      );
      ctx.drawText(vdiff ? ("压差 " + vdiff.text) : "压差 --", botBar.x + botBar.w * 0.66, cyB, {
        size: 12 * u, font: "din", weight: "bold", align: "center", baseline: "middle", monoDigits: true, color: vdiff ? vdiff.color : pal.textMuted
      });
      ctx.drawText(
        headingDeg != null ? ("航向 " + formatCompassDirection(headingDeg, "zh") + " " + Math.round(((headingDeg % 360) + 360) % 360) + "°") : "航向 --",
        botBar.right - 16 * u - rightSafe, cyB,
        { size: 12 * u, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.info }
      );
    }

    L.drawScreenInfo(ctx, m, { bg: "rgba(10, 8, 18, 0.90)", border: pal.accent, color: pal.textPrimary, align: "bottom-right" });
  }
});
