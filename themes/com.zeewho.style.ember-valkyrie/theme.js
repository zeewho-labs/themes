/// <reference path="../../devkit/types/zeewho-theme.d.ts" />
// @include shared/layout-fallback.js
// @include shared/telemetry.js
// @include shared/color.js
// @include shared/speed-battery-fill.js
// @include shared/depth-parallax.js

// ============================================================================
// 末日余烬 · 机甲觉醒 (EMBER // 09 · Asymmetric Depth-Interwoven Visor HUD)
// 非对称「左军工战术座舱 × 右全高机甲女主 & 巨幅穿插车速」电影级构图：
//   - 右侧 61% 电影海报舞台：巨幅斜体车速直接穿插于 3D 机甲女主头部、发丝、肩甲与头盔天线之后
//     （配合六轴陀螺仪 2.5D 双轴视差与发冠/天线区前景线框轮廓，彻底融为一体！）
//   - 左侧 39% 军工硬朗战术控制台：挡位与状态徽章 + 26 段战斗机斜切加力速度条 + BATT-01 能源模块
//     + PWR-02 实时功率曲线与双向推力条 + TPMS-03 机车底盘双轮胎压图 + TRIP-04 本次里程
//   - 第一人称机甲目镜 HUD：右侧边缘战斗机俯仰标尺（pitchDeg）与倾角角标（rollDeg）
//   - 急加速变身：头盔闭合点亮 V 型熔金目镜 + 巨幅离子光刃弯月斩痕 + 双耳天线高能蓝电弧
// ============================================================================

const ASSET_HERO = "assets/ember-hero.png";
const ASSET_OVERDRIVE = "assets/ember-overdrive.png";

function buildEmberPalette(modeKey, accentHex, arcHex, isOverdrive) {
  const voltHex = sanitizeHexColor(accentHex, "#FFD426");
  const cyanHex = sanitizeHexColor(arcHex, "#38E8FF");
  const voltRgb = hexToRgb(voltHex, "#FFD426");
  const cyanRgb = hexToRgb(cyanHex, "#38E8FF");
  const emberFireRgb = [255, 86, 38];
  const voltBright = rgbStr(mixRgb(voltRgb, [255, 252, 232], 0.44));
  const cyanBright = rgbStr(mixRgb(cyanRgb, [238, 252, 255], 0.46));

  if (modeKey === "eco") {
    const mint = "#2DF5B8";
    return {
      modeKey: "eco",
      bgLeft: "#060B0F",
      bgMid: "#0E1A22",
      bgRight: "#0B161C",
      smokeRgb: [38, 60, 70],
      volt: voltHex,
      voltRgb: voltRgb,
      voltBright: voltBright,
      cyan: cyanHex,
      cyanRgb: cyanRgb,
      cyanBright: cyanBright,
      emberRgb: emberFireRgb,
      primary: mint,
      primaryRgb: hexToRgb(mint),
      speedFill: mint,
      panelBg: "rgba(10, 22, 28, 0.42)",
      panelBgBot: "rgba(6, 13, 18, 0.56)",
      panelBorder: "rgba(45, 245, 184, 0.30)",
      regen: "#2DF5B8",
      danger: "#FF3B5C",
      warn: "#F59E0B",
      info: "#5CE1FF",
      textPrimary: "#F4F8FC",
      textSecondary: "#B4C7D6",
      textMuted: "#6F8696",
      divider: "rgba(45, 245, 184, 0.22)"
    };
  }

  if (modeKey === "sport") {
    return {
      modeKey: "sport",
      bgLeft: isOverdrive ? "#0D090E" : "#0A0C12",
      bgMid: isOverdrive ? "#1F1720" : "#171C27",
      bgRight: isOverdrive ? "#140D14" : "#0E121B",
      smokeRgb: isOverdrive ? [76, 52, 58] : [54, 62, 74],
      volt: voltHex,
      voltRgb: voltRgb,
      voltBright: voltBright,
      cyan: cyanHex,
      cyanRgb: cyanRgb,
      cyanBright: cyanBright,
      emberRgb: [255, 72, 34],
      primary: isOverdrive ? voltHex : cyanHex,
      primaryRgb: isOverdrive ? voltRgb : cyanRgb,
      speedFill: isOverdrive ? voltHex : "#F8FAFC",
      panelBg: isOverdrive ? "rgba(26, 16, 26, 0.44)" : "rgba(14, 19, 28, 0.42)",
      panelBgBot: isOverdrive ? "rgba(12, 8, 14, 0.58)" : "rgba(8, 11, 18, 0.56)",
      panelBorder: isOverdrive ? "rgba(255, 212, 38, 0.42)" : "rgba(56, 232, 255, 0.30)",
      regen: "#2DF5B8",
      danger: "#FF3B5C",
      warn: "#FFB020",
      info: "#5CE1FF",
      textPrimary: "#F8FAFC",
      textSecondary: "#CBD5E1",
      textMuted: "#7E8B9C",
      divider: "rgba(255, 212, 38, 0.28)"
    };
  }

  return {
    modeKey: "street",
    bgLeft: "#07090E",
    bgMid: "#151B25",
    bgRight: "#0B1018",
    smokeRgb: [56, 65, 78],
    volt: voltHex,
    voltRgb: voltRgb,
    voltBright: voltBright,
    cyan: cyanHex,
    cyanRgb: cyanRgb,
    cyanBright: cyanBright,
    emberRgb: emberFireRgb,
    primary: voltHex,
    primaryRgb: voltRgb,
    speedFill: isOverdrive ? voltHex : "#F4F7FC",
    panelBg: "rgba(15, 21, 32, 0.42)",
    panelBgBot: "rgba(8, 11, 18, 0.56)",
    panelBorder: "rgba(255, 212, 38, 0.30)",
    regen: "#2DF5B8",
    danger: "#FF3B5C",
    warn: "#F59E0B",
    info: "#5CE1FF",
    textPrimary: "#F5F8FC",
    textSecondary: "#C2CDD9",
    textMuted: "#798698",
    divider: "rgba(255, 212, 38, 0.24)"
  };
}

function isTireAbnormal(bar) {
  return bar != null && isFinite(bar) && (bar < 1.8 || bar > 3.2);
}

function traceChamferPath(ctx, x, y, w, h, cTL, cTR, cBR, cBL) {
  ctx.beginPath();
  ctx.moveTo(x + cTL, y);
  ctx.lineTo(x + w - cTR, y);
  ctx.lineTo(x + w, y + cTR);
  ctx.lineTo(x + w, y + h - cBR);
  ctx.lineTo(x + w - cBR, y + h);
  ctx.lineTo(x + cBL, y + h);
  ctx.lineTo(x, y + h - cBL);
  ctx.lineTo(x, y + cTL);
  ctx.closePath();
}

function fillChamferPanel(ctx, x, y, w, h, cut, bg, borderCol, lw, glassOpts) {
  const g = glassOpts || null;
  // 1) 景深悬浮投影（让透明磨砂玻璃控制台真正浮在战烟与光斑上方！）
  ctx.save();
  ctx.setShadow(g && g.shadowBlur != null ? g.shadowBlur : 14, "rgba(0, 0, 0, 0.46)", 0, 5);
  traceChamferPath(ctx, x, y, w, h, cut, 0, cut, 0);
  ctx.fillPath(bg);
  ctx.clearShadow();
  ctx.restore();

  // 2) 光学磨砂玻璃质感：内部暗烟渐变 + 左上至右下斜向玻璃高光带 + 顶边锐利镜面反光
  ctx.save();
  traceChamferPath(ctx, x, y, w, h, cut, 0, cut, 0);
  ctx.clipPath();
  if (g && g.bgBot) {
    ctx.fillLinearGradient(x, y, w, h, x, y, x, y + h, [bg, g.bgBot]);
  }
  // 极细斜向光学玻璃反光条（随 2.5D 视差微微滑动）
  const sheenShift = g && g.sheenShift ? g.sheenShift : 0;
  ctx.fillLinearGradient(
    x + sheenShift, y, w, h,
    x + sheenShift, y, x + w * 0.72 + sheenShift, y + h,
    ["rgba(255,255,255,0.09)", "rgba(255,255,255,0.02)", "rgba(56,232,255,0.05)", "rgba(255,255,255,0.00)"],
    [0, 0.28, 0.56, 1]
  );
  // 顶部 1px 玻璃边缘镜面高光
  ctx.fillLinearGradient(
    x + cut, y, w - cut, 1.4,
    x + cut, y, x + w, y,
    ["rgba(255,255,255,0.28)", "rgba(255,255,255,0.08)", "rgba(255,255,255,0.0)"]
  );
  ctx.restore();

  // 3) 锐利切角金属边线 + 左下/右上微型战术角扣
  if (borderCol) {
    traceChamferPath(ctx, x, y, w, h, cut, 0, cut, 0);
    ctx.strokePath(borderCol, lw || 1.2, "butt", "miter");
    if (g && g.cornerAccent) {
      const arm = Math.max(6, Math.min(12, cut * 1.1));
      ctx.drawLine(x + w - arm, y, x + w, y, g.cornerAccent, Math.max(1.4, (lw || 1.2) * 1.3), "butt");
      ctx.drawLine(x + w, y, x + w, y + arm, g.cornerAccent, Math.max(1.4, (lw || 1.2) * 1.3), "butt");
    }
  }
}

function drawEmberCrest(ctx, cx, cy, r, color, glowAlpha) {
  ctx.save();
  ctx.translate(cx, cy);
  if (glowAlpha > 0.02) {
    ctx.drawRadialGlow(0, 0, r * 2.6, rgba(hexToRgb(color), glowAlpha), "rgba(0,0,0,0)");
  }
  ctx.beginPath();
  ctx.moveTo(-r * 0.96, -r * 0.68);
  ctx.lineTo(r * 0.96, -r * 0.68);
  ctx.lineTo(0, r * 0.95);
  ctx.closePath();
  ctx.strokePath(color, Math.max(1.2, r * 0.26), "round", "miter");
  ctx.fillCircle(0, -r * 0.14, r * 0.22, glowAlpha > 0.01 ? "#FFFDF2" : color);
  ctx.restore();
}

// 高能分叉电弧闪电（支持主干 + 分叉支流，夸张高能电影电弧表现！）
function drawLightningBolt(ctx, x1, y1, x2, y2, seed, jitter, alpha, rgb, u, widthScale, branches) {
  if (alpha < 0.03) return;
  const ws = widthScale != null ? widthScale : 1.0;
  const segs = 9;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const pts = [[x1, y1]];

  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const h = Math.sin(seed * 19.7 + i * 7.31) * Math.cos(seed * 11.3 - i * 4.17);
    const env = Math.sin(t * Math.PI);
    pts.push([x1 + dx * t + nx * h * jitter * env, y1 + dy * t + ny * h * jitter * env]);
  }
  pts.push([x2, y2]);

  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokePath(rgba(rgb, alpha * 0.36), Math.max(6.0, 12.0 * u * ws), "round", "miter");
  ctx.strokePath(rgba(rgb, alpha * 0.94), Math.max(1.8, 3.0 * u * ws), "round", "miter");
  ctx.strokePath(rgba([248, 254, 255], alpha * 0.98), Math.max(0.9, 1.5 * u * ws), "round", "miter");

  // 派生分叉支流闪电
  const brCount = branches || 0;
  for (let b = 0; b < brCount; b++) {
    const idx = Math.min(segs - 2, Math.max(2, Math.floor((0.28 + b * 0.24) * segs)));
    const p0 = pts[idx];
    const side = (b % 2 === 0 ? 1 : -1) * (Math.sin(seed * 5.1 + b * 3.7) >= 0 ? 1 : -1);
    const bLen = len * (0.28 + ((seed * 13 + b * 29) % 10) * 0.025);
    const ang = Math.atan2(dy, dx) + side * (0.52 + b * 0.14);
    const bx = p0[0] + Math.cos(ang) * bLen;
    const by = p0[1] + Math.sin(ang) * bLen;
    drawLightningBolt(ctx, p0[0], p0[1], bx, by, seed + 17.3 * (b + 1), jitter * 0.55, alpha * 0.72, rgb, u, ws * 0.58, 0);
  }
}

function drawTargetBrackets(ctx, cx, cy, halfW, halfH, arm, color, lw) {
  const x0 = cx - halfW, x1 = cx + halfW;
  const y0 = cy - halfH, y1 = cy + halfH;
  ctx.drawLine(x0, y0, x0 + arm, y0, color, lw, "butt");
  ctx.drawLine(x0, y0, x0, y0 + arm, color, lw, "butt");
  ctx.drawLine(x1, y0, x1 - arm, y0, color, lw, "butt");
  ctx.drawLine(x1, y0, x1, y0 + arm, color, lw, "butt");
  ctx.drawLine(x0, y1, x0 + arm, y1, color, lw, "butt");
  ctx.drawLine(x0, y1, x0, y1 - arm, color, lw, "butt");
  ctx.drawLine(x1, y1, x1 - arm, y1, color, lw, "butt");
  ctx.drawLine(x1, y1, x1, y1 - arm, color, lw, "butt");
}

// ============================================================================
// Z-Layer 0: 非对称末日战烟苍穹 × 工业测距坐标网格 × 远景余烬（反向 2.5D 视差）
// ============================================================================

function drawAsymmetricApocalypseBackdrop(ctx, W, H, heroCx, heroCy, now, phys, pal, u, depthScale) {
  const surge = phys.thrusterSurge;
  const regen = phys.regenMix;
  const farX = -phys.paraX * 30 * u * depthScale;
  const farY = -phys.paraY * 18 * u * depthScale;

  ctx.fillLinearGradient(0, 0, W, H, 0, 0, W, H * 0.65, [pal.bgLeft, pal.bgMid, pal.bgRight], [0, 0.56, 1]);

  const gridStep = Math.max(44, Math.round(58 * u));
  const gxOff = ((farX * 0.7) % gridStep + gridStep) % gridStep;
  const gyOff = ((farY * 0.7) % gridStep + gridStep) % gridStep;
  const gridCol = rgba(pal.cyanRgb, 0.035 + surge * 0.025);
  for (let gx = gxOff; gx < W; gx += gridStep) {
    ctx.drawLine(gx, 0, gx, H, gridCol, 1, "butt");
  }
  for (let gy = gyOff; gy < H; gy += gridStep) {
    ctx.drawLine(0, gy, W, gy, gridCol, 1, "butt");
  }

  const smokePlumes = [
    { x: 0.58, y: 0.34, r: 0.36, a: 0.24, spd: 0.16 },
    { x: 0.84, y: 0.42, r: 0.34, a: 0.22, spd: -0.14 },
    { x: 0.70, y: 0.78, r: 0.32, a: 0.18, spd: 0.12 },
    { x: 0.36, y: 0.86, r: 0.26, a: 0.12, spd: -0.15 }
  ];
  for (let i = 0; i < smokePlumes.length; i++) {
    const c = smokePlumes[i];
    const sx = W * c.x + farX * 0.85 + Math.sin(now * c.spd + i * 2.1) * 24 * u;
    const sy = H * c.y + farY * 0.85 + Math.cos(now * (c.spd * 0.7) + i) * 14 * u;
    ctx.drawRadialGlow(sx, sy, Math.max(W, H) * c.r, rgba(pal.smokeRgb, c.a), "rgba(0,0,0,0)");
  }

  // 左侧透明磨砂控制台后方的景深穿透光晕与虚化光斑（歪手机时可看到光团在玻璃背后缓慢游移！）
  ctx.drawRadialGlow(
    W * 0.14 + farX * 1.1, H * 0.34 + farY * 1.1,
    Math.max(W, H) * (0.28 + surge * 0.08),
    rgba(regen > 0.35 ? hexToRgb(pal.regen) : pal.cyanRgb, 0.22 + surge * 0.14),
    "rgba(0,0,0,0)"
  );
  ctx.drawRadialGlow(
    W * 0.28 + farX * 1.25, H * 0.72 + farY * 1.25,
    Math.max(W, H) * (0.26 + surge * 0.10),
    rgba(surge > 0.35 ? pal.emberRgb : pal.voltRgb, 0.18 + surge * 0.16),
    "rgba(0,0,0,0)"
  );
  // 穿过左侧玻璃面板背后的斜向环境光束（放大景深玻璃透光层次）
  ctx.save();
  ctx.translate(W * 0.20 + farX * 0.9, H * 0.50 + farY * 0.9);
  ctx.rotate(-28);
  ctx.fillLinearGradient(
    -W * 0.28, -56 * u, W * 0.56, 112 * u,
    0, -56 * u, 0, 56 * u,
    ["rgba(56,232,255,0)", rgba(pal.cyanRgb, 0.09 + surge * 0.08), rgba(pal.voltRgb, 0.06 + surge * 0.08), "rgba(255,212,38,0)"]
  );
  ctx.restore();

  const coreRgb = regen > 0.35 ? hexToRgb(pal.regen) : (surge > 0.35 ? pal.cyanRgb : [168, 196, 224]);
  ctx.drawRadialGlow(
    heroCx + 16 * u + farX * 0.55, heroCy - 44 * u + farY * 0.55,
    Math.max(W, H) * (0.44 + surge * 0.16),
    rgba(coreRgb, 0.26 + surge * 0.24),
    "rgba(0,0,0,0)"
  );
  ctx.drawRadialGlow(
    heroCx - 110 * u + farX * 0.65, H * 0.88 + farY * 0.65,
    Math.max(W, H) * (0.38 + surge * 0.12),
    rgba(pal.emberRgb, 0.22 + surge * 0.22),
    "rgba(0,0,0,0)"
  );

  // 全画幅远景余烬火星（含左侧玻璃背后隐约透出的虚化火星！）
  for (let i = 0; i < 24; i++) {
    const p = (now * (0.06 + (i % 4) * 0.022 + surge * 0.14) + i * 0.15) % 1;
    const ex = W * (0.04 + ((i * 0.137 + 0.03) % 0.93)) + farX * 1.2 + Math.sin(now * 0.95 + i * 2.3) * 24 * u;
    const ey = H * 0.98 - p * H * 0.94 + farY * 1.2;
    const ea = Math.sin(p * Math.PI) * (0.38 + surge * 0.42);
    const rgb = i % 4 === 0 ? pal.cyanRgb : (i % 2 === 0 ? pal.emberRgb : pal.voltRgb);
    ctx.drawRadialGlow(ex, ey, (5.5 + (i % 3) * 4.5) * u, rgba(rgb, ea), "rgba(0,0,0,0)");
  }
}

// ============================================================================
// Z-Layer 1 (Back Stage): EMBER/ARMOR LOCK 工业字标 + 对角切线 + 急加速离子弯月斩痕
// ============================================================================

function drawRightStageBackFX(ctx, heroCx, heroCy, imgSize, now, phys, pal, u, depthScale) {
  const surge = phys.thrusterSurge;
  const backX = -phys.paraX * 22 * u * depthScale;
  const backY = -phys.paraY * 14 * u * depthScale;
  const bx = heroCx + backX;
  const by = heroCy + backY;

  // 1) 下半区横向工业机甲代号（干净托底，上半区完全让给巨幅穿插车速！）
  drawInterwovenEditorialWord(ctx, {
    cx: heroCx,
    cy: heroCy + imgSize * 0.22,
    text: phys.overdriveMix > 0.38 ? "ARMOR LOCK" : (phys.regenMix > 0.35 ? "REGEN CORE" : "EMBER // 09"),
    subText: phys.overdriveMix > 0.38 ? "V-VISOR SEALED  ·  PLASMA KATANA ONLINE" : "UNIT-09  ·  APOCALYPSE TACTICAL EXOSUIT",
    size: Math.min(imgSize * 0.16, 68 * u),
    maxWidth: imgSize * 1.12,
    paraX: phys.paraX,
    paraY: phys.paraY,
    u: u,
    depthScale: depthScale,
    fillColor: rgba(pal.voltRgb, 0.04 + surge * 0.05),
    strokeColor: rgba(phys.overdriveMix > 0.38 ? pal.voltRgb : pal.cyanRgb, 0.16 + surge * 0.20),
    subColor: rgba(pal.voltRgb, 0.42 + surge * 0.26)
  });

  // 2) 军工对角斜切光带
  ctx.save();
  ctx.translate(bx, by - imgSize * 0.06);
  ctx.rotate(-34);
  const stripW = imgSize * 1.16;
  ctx.fillLinearGradient(
    -stripW * 0.5, -18 * u, stripW, 36 * u,
    -stripW * 0.5, 0, stripW * 0.5, 0,
    ["rgba(255,212,38,0)", rgba(surge > 0.35 ? pal.cyanRgb : pal.voltRgb, 0.07 + surge * 0.10), "rgba(56,232,255,0)"]
  );
  ctx.drawLine(-stripW * 0.48, -18 * u, stripW * 0.48, -18 * u, rgba(pal.voltRgb, 0.18 + surge * 0.24), Math.max(1.0, 1.3 * u), "butt");
  ctx.drawLine(-stripW * 0.42, 18 * u, stripW * 0.42, 18 * u, rgba(pal.cyanRgb, 0.16 + surge * 0.24), Math.max(1.0, 1.3 * u), "butt");
  ctx.restore();

  // 3) 急加速超夸张爆发：多重巨幅离子光刃破空斩痕 + 音爆光波 + 炽焰斜斩 + 速度气流线！
  if (surge >= 0.06) {
    ctx.save();
    ctx.translate(bx, by - imgSize * 0.08);

    // 背后高能离子核心爆发辉光
    ctx.drawRadialGlow(0, 0, imgSize * (0.68 + surge * 0.24), rgba(pal.cyanRgb, 0.34 * surge), "rgba(0,0,0,0)");
    ctx.drawRadialGlow(imgSize * 0.08, -imgSize * 0.10, imgSize * (0.38 + surge * 0.16), rgba(pal.voltRgb, 0.32 * surge), "rgba(0,0,0,0)");

    // 第一重：巨幅破空离子光刃主斩痕（宽达 56px 发光等离子尾焰 + 炽白刀锋！）
    const slashR = imgSize * (0.52 + surge * 0.13);
    ctx.save();
    ctx.rotate(-30 + Math.sin(now * 4.6) * 3.0);
    ctx.drawArc(-imgSize * 0.08, imgSize * 0.04, slashR, -84, 62, rgba(pal.cyanRgb, 0.26 * surge), Math.max(36, 62 * u * surge), "round");
    ctx.drawArc(-imgSize * 0.08, imgSize * 0.04, slashR, -78, 54, rgba(pal.cyanRgb, 0.88 * surge), Math.max(8.0, 14.0 * u * surge), "round");
    ctx.drawArc(-imgSize * 0.08, imgSize * 0.04, slashR, -70, 44, rgba([248, 254, 255], 0.98 * surge), Math.max(2.6, 4.5 * u), "round");
    // 外圈音爆裂空次生刀光
    ctx.drawArc(-imgSize * 0.04, imgSize * 0.02, slashR * 1.15, -62, 34, rgba(pal.cyanRgb, 0.56 * surge), Math.max(2.5, 4.5 * u * surge), "round");
    // 第二重：炽烈熔金反向连斩刀光
    ctx.drawArc(imgSize * 0.05, -imgSize * 0.03, slashR * 0.86, 108, 238, rgba(pal.emberRgb, 0.24 * surge), Math.max(20, 34 * u * surge), "round");
    ctx.drawArc(imgSize * 0.05, -imgSize * 0.03, slashR * 0.86, 116, 228, rgba(pal.voltRgb, 0.82 * surge), Math.max(4.0, 6.8 * u * surge), "round");
    ctx.drawArc(imgSize * 0.05, -imgSize * 0.03, slashR * 0.86, 126, 214, rgba([255, 252, 238], 0.90 * surge), Math.max(1.4, 2.2 * u), "round");
    ctx.restore();

    // 贯穿全舞台的斜向高能切裂剑压光柱（顺着女主握刀方向劈开空气！）
    ctx.save();
    ctx.rotate(-36);
    const beamLen = imgSize * (1.35 + surge * 0.35);
    ctx.fillLinearGradient(
      -beamLen * 0.5, -18 * u * surge, beamLen, 36 * u * surge,
      -beamLen * 0.5, 0, beamLen * 0.5, 0,
      ["rgba(56,232,255,0)", rgba(pal.cyanRgb, 0.38 * surge), rgba([245, 253, 255], 0.72 * surge), rgba(pal.cyanRgb, 0.42 * surge), "rgba(56,232,255,0)"]
    );
    ctx.restore();

    // 高速斜向风切速度线（增强冲刺破空动感）
    for (let s = 0; s < 10; s++) {
      const p = (now * (2.6 + (s % 3) * 0.7) + s * 0.19) % 1;
      const sx = -imgSize * 0.55 + p * imgSize * 1.10;
      const sy = (-0.42 + (s / 9) * 0.86) * imgSize;
      const sl = (44 + (s % 4) * 28) * u * surge;
      const sa = Math.sin(p * Math.PI) * 0.55 * surge;
      ctx.drawLine(sx, sy, sx + sl * 0.85, sy - sl * 0.52, rgba(s % 3 === 0 ? pal.voltRgb : pal.cyanRgb, sa), Math.max(1.1, 2.0 * u), "round");
    }

    const lockR = imgSize * (0.36 + surge * 0.09);
    ctx.save();
    ctx.rotate(now * (28 + surge * 38));
    for (let k = 0; k < 4; k++) {
      const a0 = k * 90 + 10;
      ctx.drawArc(0, 0, lockR, a0, a0 + 46, rgba(k % 2 === 0 ? pal.voltRgb : pal.cyanRgb, 0.64 * surge), Math.max(2.0, 2.8 * u), "butt");
    }
    ctx.restore();

    for (let k = 0; k < 2; k++) {
      const p = (phys.burstPhase * 0.92 + k * 0.5) % 1;
      const rr = imgSize * (0.22 + p * 0.50);
      const a = Math.sin(p * Math.PI) * (1 - p * 0.38) * 0.56 * surge;
      if (a > 0.02) {
        ctx.beginPath();
        ctx.moveTo(0, -rr);
        ctx.lineTo(rr * 1.14, 0);
        ctx.lineTo(0, rr);
        ctx.lineTo(-rr * 1.14, 0);
        ctx.closePath();
        ctx.strokePath(rgba(k === 0 ? pal.cyanRgb : pal.voltRgb, a), Math.max(1.4, (3.2 - p * 1.6) * u), "butt", "miter");
      }
    }

    ctx.restore();
  }
}

// ============================================================================
// Z-Layer 3.5 (Front Stage): 头盔天线蓝电弧 + 38 颗高速余烬火星 + 光刃耀斑 + 锁敌框
// ============================================================================

function updateAndDrawStageFrontFX(ctx, hcx, hcy, imgSize, minX, maxX, dt, now, phys, state, pal, u, depthScale) {
  const surge = phys.thrusterSurge;

  if (!state.emberPool) state.emberPool = [];
  const pool = state.emberPool;
  const maxParticles = 56;

  for (let i = pool.length - 1; i >= 0; i--) {
    const p = pool[i];
    p.age += dt;
    if (p.age >= p.life) {
      pool.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy -= 26 * u * dt;
  }

  const rate = surge > 0.12 ? (34 + surge * 88) : (phys.speedRatio > 0.1 ? 6.0 : 2.8);
  state.emberAcc = (state.emberAcc || 0) + rate * dt;
  let seq = state.emberSeq || 0;
  while (state.emberAcc >= 1 && pool.length < maxParticles) {
    state.emberAcc -= 1;
    seq = (seq + 1) % 997;
    const h1 = ((seq * 41) % 100) / 100;
    const h2 = ((seq * 73 + 17) % 100) / 100;
    const h3 = ((seq * 29 + 53) % 100) / 100;
    const spd = imgSize * (0.26 + h2 * 0.78) * (surge > 0.12 ? (0.95 + surge * 1.25) : 0.35);
    pool.push({
      x: hcx + (h1 - 0.52) * imgSize * 0.96,
      y: hcy + (h3 - 0.18) * imgSize * 0.72,
      vx: spd * (0.62 + h1 * 0.72) + phys.paraX * 48 * u,
      vy: -spd * (0.48 + h2 * 0.58),
      size: (3.0 + h3 * 5.0) * u,
      age: 0,
      life: 0.46 + h1 * 0.70,
      kind: seq % 4
    });
  }
  state.emberSeq = seq;

  if (surge >= 0.10) {
    const boltSeed = Math.floor(now * 18);
    const boltA = ZeewhoUtils.clamp((surge - 0.08) / 0.55, 0, 1);

    // 1) 左耳天线狂暴分叉天雷（向上劈开天幕 + 折返肩甲）
    drawLightningBolt(
      ctx,
      hcx - imgSize * 0.09, hcy - imgSize * 0.39,
      hcx - imgSize * 0.38, hcy - imgSize * 0.52,
      boltSeed + 1.7, 22 * u, boltA * 0.96, pal.cyanRgb, u, 1.25, 2
    );
    drawLightningBolt(
      ctx,
      hcx - imgSize * 0.11, hcy - imgSize * 0.36,
      hcx - imgSize * 0.28, hcy - imgSize * 0.14,
      boltSeed + 3.9, 16 * u, boltA * 0.90, pal.cyanRgb, u, 0.95, 1
    );

    // 2) 右耳天线分叉闪电 -> 贯穿劈向右上方刀尖与边缘！
    drawLightningBolt(
      ctx,
      hcx + imgSize * 0.09, hcy - imgSize * 0.39,
      Math.min(maxX - 8 * u, hcx + imgSize * 0.44), hcy - imgSize * 0.46,
      boltSeed + 6.3, 24 * u, boltA * 0.98, pal.cyanRgb, u, 1.30, 2
    );
    drawLightningBolt(
      ctx,
      hcx + imgSize * 0.11, hcy - imgSize * 0.35,
      Math.min(maxX - 8 * u, hcx + imgSize * 0.35), hcy - imgSize * 0.24,
      boltSeed + 8.5, 16 * u, boltA * 0.95, pal.cyanRgb, u, 1.05, 1
    );

    // 3) 整柄高能离子光刃暴走缠绕电弧 + 前景破空刀锋强光斩线！
    if (phys.overdriveMix > 0.24) {
      const k1x = hcx - imgSize * 0.14;
      const k1y = hcy + imgSize * 0.01;
      const k2x = Math.min(maxX - 6 * u, hcx + imgSize * 0.42);
      const k2y = hcy - imgSize * 0.34;
      const odA = boltA * phys.overdriveMix;

      // 前景刀锋破空光斩尾焰（沿光刃延伸出凌厉破空刀芒！）
      ctx.drawLine(k1x, k1y, k2x, k2y, rgba(pal.cyanRgb, 0.36 * odA), Math.max(14, 24 * u * odA), "round");
      ctx.drawLine(k1x, k1y, k2x, k2y, rgba(pal.cyanRgb, 0.88 * odA), Math.max(4.0, 6.5 * u * odA), "round");
      ctx.drawLine(k1x, k1y, k2x, k2y, rgba([250, 254, 255], 0.98 * odA), Math.max(1.6, 2.6 * u), "round");

      // 双股正反缠绕光刃高压电弧（含分叉电芒！）
      drawLightningBolt(ctx, k1x, k1y, k2x, k2y, boltSeed + 11.4, 19 * u, odA, pal.cyanRgb, u, 1.18, 2);
      drawLightningBolt(ctx, k1x + 12 * u, k1y - 8 * u, k2x - 14 * u, k2y + 10 * u, boltSeed + 19.2, 14 * u, odA * 0.86, pal.voltRgb, u, 0.82, 1);

      // 战甲腰际放电落地电弧
      drawLightningBolt(
        ctx,
        hcx + imgSize * 0.12, hcy + imgSize * 0.04,
        Math.min(maxX - 8 * u, hcx + imgSize * 0.34), hcy + imgSize * 0.36,
        boltSeed + 23.1, 18 * u, odA * 0.82, pal.cyanRgb, u, 0.92, 1
      );

      // 刀尖超强电影级横置眩光（Anamorphic Flare）+ 十字星芒
      const fx = Math.min(maxX - 18 * u, hcx + imgSize * 0.34);
      const fy = hcy - imgSize * 0.28;
      const fw = imgSize * (0.64 + boltA * 0.44) * depthScale;
      ctx.fillLinearGradient(
        fx - fw * 0.5, fy - 3.6 * u, fw, 7.2 * u,
        fx - fw * 0.5, fy, fx + fw * 0.5, fy,
        ["rgba(56,232,255,0)", rgba(pal.cyanRgb, 0.72 * odA), rgba([248, 254, 255], 0.98 * odA), rgba(pal.voltRgb, 0.62 * odA), "rgba(255,212,38,0)"]
      );
      ctx.drawRadialGlow(fx, fy, 42 * u * odA, rgba(pal.cyanRgb, 0.86 * odA), "rgba(0,0,0,0)");
      ctx.fillCircle(fx, fy, 4.2 * u, rgba([255, 255, 255], odA));

      // 头盔 V-Visor 熔金横置眸光闪耀！
      const vx = hcx + phys.paraX * 4 * u;
      const vy = hcy - imgSize * 0.305 + phys.paraY * 3 * u;
      const vw = imgSize * 0.34;
      ctx.fillLinearGradient(
        vx - vw * 0.5, vy - 1.8 * u, vw, 3.6 * u,
        vx - vw * 0.5, vy, vx + vw * 0.5, vy,
        ["rgba(255,212,38,0)", rgba(pal.voltRgb, 0.72 * odA), rgba([255, 253, 240], 0.96 * odA), rgba(pal.voltRgb, 0.72 * odA), "rgba(255,212,38,0)"]
      );
    }

    drawTargetBrackets(
      ctx,
      hcx + phys.paraX * 6 * u,
      hcy - imgSize * 0.30 + phys.paraY * 4 * u,
      imgSize * 0.145,
      imgSize * 0.125,
      12 * u,
      rgba(pal.voltRgb, 0.76 * boltA),
      Math.max(1.4, 2.0 * u)
    );
  }

  for (let i = 0; i < pool.length; i++) {
    const pt = pool[i];
    if (pt.x < minX || pt.x > maxX) continue;
    const p = pt.age / pt.life;
    const env = Math.sin(Math.min(1, p * 4) * Math.PI * 0.5) * (1 - p);
    const alpha = ZeewhoUtils.clamp(env * (0.60 + surge * 0.40), 0, 0.98);
    if (alpha < 0.02) continue;

    const rgb = pt.kind === 0 ? pal.cyanRgb : (pt.kind === 1 ? pal.voltRgb : pal.emberRgb);
    const trail = surge > 0.14 ? 0.055 : 0.028;
    ctx.drawLine(pt.x - pt.vx * trail, pt.y - pt.vy * trail, pt.x, pt.y, rgba(rgb, alpha * 0.78), Math.max(1.2, 2.2 * u), "round");
    ctx.drawRadialGlow(pt.x, pt.y, pt.size * 1.8, rgba(rgb, alpha * 0.74), "rgba(0,0,0,0)");
    ctx.fillCircle(pt.x, pt.y, Math.max(1.2, pt.size * 0.34), rgba([255, 252, 240], alpha));
  }
}

// ============================================================================
// 第一人称机甲目镜 HUD：右侧战斗机俯仰标尺（随 pitchDeg / rollDeg 实时响应）
// ============================================================================

function drawHelmetVisorPitchLadder(ctx, safe, stageTop, stageBot, phys, pal, u, depthScale) {
  const cy = (stageTop + stageBot) * 0.5;
  const hSpan = (stageBot - stageTop) * 0.68;
  const rx = safe.right - 14 * u;
  const pitchOff = phys.paraY * 26 * u * depthScale;
  const rollAngle = ZeewhoUtils.clamp(phys.leanDeg, -38, 38);

  ctx.save();
  ctx.clipRect(rx - 32 * u, cy - hSpan * 0.5, 36 * u, hSpan, 0);
  const step = 22 * u;
  for (let i = -6; i <= 6; i++) {
    const y = cy + i * step + pitchOff;
    const isZero = i === 0;
    const tickW = isZero ? 18 * u : (i % 2 === 0 ? 11 * u : 6 * u);
    const col = isZero ? rgba(pal.voltRgb, 0.72) : rgba(pal.cyanRgb, 0.28);
    ctx.drawLine(rx - tickW, y, rx, y, col, isZero ? 2.0 * u : 1.1 * u, "butt");
    if (i % 2 === 0 && !isZero) {
      ctx.drawText(String(-i * 5), rx - tickW - 4 * u, y, {
        size: 8.5 * u, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: rgba(pal.cyanRgb, 0.42)
      });
    }
  }
  ctx.restore();

  ctx.beginPath();
  ctx.moveTo(rx + 2 * u, cy - 4 * u);
  ctx.lineTo(rx - 5 * u, cy);
  ctx.lineTo(rx + 2 * u, cy + 4 * u);
  ctx.closePath();
  ctx.fillPath(pal.volt);

  if (Math.abs(rollAngle) >= 1.5) {
    const tagY = stageTop + 18 * u;
    ctx.drawText("BANK " + (rollAngle > 0 ? "R" : "L") + Math.round(Math.abs(rollAngle)) + "°", rx - 6 * u, tagY, {
      size: 10.5 * u, font: "din", weight: "heavy", align: "right", baseline: "middle", monoDigits: true, color: pal.voltBright
    });
  }
}

// ============================================================================
// 左侧 39% 全高军工战术驾驶舱控制台
// （车速移至右侧大舞台穿插人物背后后，左侧拥有极佳纵向舒展度与实时功率曲线！）
// ============================================================================

function drawLeftTacticalConsole(ctx, deckRect, model, state, pal, u) {
  const x = deckRect.x;
  const w = deckRect.w;
  const cut = Math.max(8, 11 * u);
  const gap = Math.max(9, 11 * u);
  const pad = Math.max(11, 14 * u);
  const phys = model.phys;
  const sheenShift = -phys.paraX * 26 * u;
  const glassStd = { bgBot: pal.panelBgBot, sheenShift: sheenShift, cornerAccent: pal.volt, shadowBlur: 16 * u };
  const glassCyan = { bgBot: pal.panelBgBot, sheenShift: sheenShift, cornerAccent: pal.cyan, shadowBlur: 16 * u };
  const glassMini = { bgBot: pal.panelBgBot, sheenShift: sheenShift * 0.7, shadowBlur: 10 * u };

  // --- A) 顶部行车档位 + 骑行模式 + 动态工况军工徽标 + 26 段斜切加力速度条 ---
  const hdrY = deckRect.y;
  const stripH = Math.max(28, 34 * u);
  const gearCode = model.gear || "--";
  const gearCol = gearCode === "P" ? pal.volt : (gearCode === "R" ? pal.danger : pal.cyan);
  const gBoxW = 42 * u;
  fillChamferPanel(ctx, x, hdrY, gBoxW, stripH, 7 * u, rgba(hexToRgb(gearCol), 0.24), gearCol, 1.6 * u, glassMini);
  ctx.drawText(gearCode, x + gBoxW * 0.5, hdrY + stripH * 0.5 + 0.5 * u, {
    size: Math.max(17, 21 * u), font: "din", weight: "heavy", align: "center", baseline: "middle", monoDigits: true, color: "#FFFFFF"
  });

  const modeEn = model.modeKey === "sport" ? "SPORT" : (model.modeKey === "eco" ? "ECO" : "STREET");
  const modeX = x + gBoxW + 8 * u;
  const modeW = Math.round(w * 0.34);
  fillChamferPanel(ctx, modeX, hdrY, modeW, stripH, 6 * u, pal.panelBg, pal.panelBorder, 1.1 * u, glassMini);
  drawEmberCrest(ctx, modeX + 14 * u, hdrY + stripH * 0.5, 4.8 * u, pal.voltBright, 0.38);
  ctx.drawText(model.modeLabel + " · " + modeEn, modeX + 25 * u, hdrY + stripH * 0.5 + 0.5 * u, {
    size: Math.max(10.5, 12.2 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", color: pal.voltBright, maxWidth: modeW - 30 * u
  });

  let stText = model.maxKmh > 0.5 ? ("极速 " + Math.round(model.maxKmh) + " km/h") : "待机就绪";
  let stCol = pal.cyanBright;
  if (model.isFault) {
    stText = model.faultText ? ("告警 · " + model.faultText) : "战甲告警";
    stCol = pal.danger;
  } else if (model.isRegen) {
    stText = "动能回充";
    stCol = pal.regen;
  } else if (model.isCruise) {
    stText = "定速巡航";
    stCol = pal.info;
  } else if (model.isPark) {
    stText = "战备待命";
    stCol = pal.voltBright;
  } else if (phys.overdriveMix > 0.42) {
    stText = "战甲闭合 · OVERDRIVE";
    stCol = pal.voltBright;
  }
  const stX = modeX + modeW + 8 * u;
  const stW = Math.max(70, x + w - stX);
  fillChamferPanel(ctx, stX, hdrY, stW, stripH, 6 * u, model.isFault ? "rgba(70, 12, 24, 0.72)" : pal.panelBg, rgba(hexToRgb(stCol), 0.52), 1.1 * u, glassMini);
  ctx.drawText(stText, stX + stW * 0.5, hdrY + stripH * 0.5 + 0.5 * u, {
    size: Math.max(10.5, 12 * u), font: "din", weight: "heavy", align: "center", baseline: "middle", monoDigits: true, color: stCol, maxWidth: stW - 12 * u
  });

  // 26 段战斗机斜切加力速度条（带标尺头）
  const barLblY = hdrY + stripH + 14 * u;
  ctx.drawText("VEL-00 // 加力车速标尺", x + 2 * u, barLblY, {
    size: Math.max(9.5, 10.5 * u), font: "din", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted
  });
  ctx.drawText("0  ·  " + Math.round(model.scaleMax * 0.5) + "  ·  " + Math.round(model.scaleMax) + " km/h", x + w - 2 * u, barLblY, {
    size: Math.max(9.5, 10.5 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.textMuted
  });

  const barY = barLblY + 10 * u;
  const barH = Math.max(14, 17 * u);
  const segCount = 26;
  const segGap = 2.6 * u;
  const segW = (w - segGap * (segCount - 1)) / segCount;
  const litSegs = Math.round(ZeewhoUtils.clamp(phys.speedRatio, 0, 1) * segCount);
  for (let i = 0; i < segCount; i++) {
    const sx = x + i * (segW + segGap);
    const ratio = i / (segCount - 1);
    const isLit = i < litSegs;
    let col = "rgba(255, 255, 255, 0.10)";
    if (isLit) {
      if (ratio >= 0.80) col = pal.danger;
      else if (model.isRegen) col = pal.regen;
      else if (ratio >= 0.55 || phys.overdriveMix > 0.35) col = pal.volt;
      else col = pal.cyan;
    } else if (ratio >= 0.80) {
      col = "rgba(255, 59, 92, 0.22)";
    }
    const skewDx = 3.8 * u;
    ctx.beginPath();
    ctx.moveTo(sx + skewDx, barY);
    ctx.lineTo(sx + segW + skewDx, barY);
    ctx.lineTo(sx + segW, barY + barH);
    ctx.lineTo(sx, barY + barH);
    ctx.closePath();
    ctx.fillPath(col);
  }

  // 舒展三行军工遥测（BATT-01 / PWR-02含波形 / TPMS-03 + TRIP-04）
  const gridTop = barY + barH + gap + 2 * u;
  const availH = Math.max(200, deckRect.bottom - gridTop);
  const row1H = Math.round(availH * 0.29);
  const row2H = Math.round(availH * 0.42);
  const row3H = Math.max(66, availH - row1H - row2H - gap * 2);

  // --- B) Row 1 [BATT-01]: 剩余电量 + 预计续航 + 电压 ---
  const r1y = gridTop;
  const isCrit = model.soc != null && model.soc <= 15;
  const socCol = isCrit ? pal.danger : (model.isLowSoc ? pal.warn : pal.regen);
  fillChamferPanel(ctx, x, r1y, w, row1H, cut, pal.panelBg, isCrit ? pal.danger : pal.panelBorder, 1.2 * u, glassStd);
  ctx.fillRect(x, r1y + cut, 3 * u, row1H - cut * 1.4, socCol, 0);

  ctx.drawText(model.isCharging ? "BATT-01 // 剩余电量 · 充能" : "BATT-01 // 剩余电量", x + pad, r1y + 15 * u, {
    size: Math.max(9.5, 11 * u), font: "din", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted
  });
  ctx.drawText("电压 " + (model.voltage != null ? (model.voltage.toFixed(1) + " V") : "-- V"), x + w - pad, r1y + 15 * u, {
    size: Math.max(11, 12.5 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.textSecondary
  });

  const socStr = model.soc != null ? String(Math.round(model.smoothSoc)) : "--";
  const r1MidY = r1y + row1H * 0.55;
  const socSz = Math.min(row1H * 0.46, 42 * u);
  ctx.drawText(socStr, x + pad, r1MidY, {
    size: socSz, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: socCol
  });
  const socW = ctx.measureText(socStr, { size: socSz, font: "din", weight: "heavy", monoDigits: true }).width;
  ctx.drawText("%", x + pad + socW + 4 * u, r1MidY + 6 * u, {
    size: Math.max(13, 16 * u), font: "din", weight: "bold", align: "left", baseline: "middle", color: pal.textSecondary
  });

  ctx.drawText("预计续航", x + w - pad, r1MidY - 12 * u, {
    size: Math.max(9.5, 10.5 * u), font: "system", weight: "bold", align: "right", baseline: "middle", color: pal.textMuted
  });
  ctx.drawText(model.rangeKm != null ? (Math.round(model.rangeKm) + " km") : "-- km", x + w - pad, r1MidY + 8 * u, {
    size: Math.min(row1H * 0.30, 26 * u), font: "din", weight: "heavy", align: "right", baseline: "middle", monoDigits: true, color: pal.voltBright
  });

  const cBarY = r1y + row1H - 12 * u;
  const cCount = 16;
  const cGap = 2.6 * u;
  const cW = (w - pad * 2 - cGap * (cCount - 1)) / cCount;
  const litC = model.soc != null ? Math.round((ZeewhoUtils.clamp(model.smoothSoc, 0, 100) / 100) * cCount) : 0;
  for (let i = 0; i < cCount; i++) {
    ctx.fillRect(x + pad + i * (cW + cGap), cBarY, cW, 4.8 * u, i < litC ? socCol : "rgba(255,255,255,0.12)", 0);
  }

  // --- C) Row 2 [PWR-02]: 实时功率 + 24 点实时功率波形图 + 双向中置推力条 ---
  const r2y = r1y + row1H + gap;
  const pwrCol = model.isRegen ? pal.regen : (Math.abs(model.smoothPower) >= 3500 ? pal.danger : pal.cyanBright);
  fillChamferPanel(ctx, x, r2y, w, row2H, cut, pal.panelBg, pal.panelBorder, 1.2 * u, glassCyan);
  ctx.fillRect(x, r2y + cut, 3 * u, row2H - cut * 1.4, pwrCol, 0);

  ctx.drawText("PWR-02 // 实时功率 · " + (model.isRegen ? "REGEN" : "OUT"), x + pad, r2y + 15 * u, {
    size: Math.max(9.5, 11 * u), font: "din", weight: "bold", align: "left", baseline: "middle", color: model.isRegen ? pal.regen : pal.textMuted
  });
  if (model.rpm != null) {
    ctx.drawText(Math.round(model.rpm) + " RPM", x + w - pad, r2y + 15 * u, {
      size: Math.max(10.5, 12 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.volt
    });
  }

  const pwrParts = model.hasPower
    ? formatPowerParts(model.smoothPower, model.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 })
    : { num: "--", unit: parsePowerUnitMode(model.powerUnit) === "kw" ? "kW" : "W", full: "-- W" };
  const pwrNumY = r2y + 44 * u;
  const pwrSz = Math.min(row2H * 0.30, 38 * u);
  ctx.drawText(pwrParts.num, x + pad, pwrNumY, {
    size: pwrSz, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pwrCol
  });
  const pNumW = ctx.measureText(pwrParts.num, { size: pwrSz, font: "din", weight: "heavy", monoDigits: true }).width;
  ctx.drawText(pwrParts.unit, x + pad + pNumW + 4 * u, pwrNumY + 6 * u, {
    size: Math.max(12, 15 * u), font: "din", weight: "bold", align: "left", baseline: "middle", color: pal.textSecondary
  });

  const peakOut = model.peakPowerW > 0 ? formatPowerParts(model.peakPowerW, model.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }).full : "--";
  const peakReg = model.peakRegenW > 0 ? formatPowerParts(model.peakRegenW, model.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }).full : "--";
  ctx.drawText("峰值 " + peakOut, x + w - pad, pwrNumY - 7 * u, {
    size: Math.max(11, 12.8 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.textPrimary
  });
  ctx.drawText("回充 " + peakReg, x + w - pad, pwrNumY + 10 * u, {
    size: Math.max(10.5, 12.2 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.regen
  });

  // 实时功率示波曲线盒（充分利用扩展后的左控制台空间！）
  const chartX = x + pad;
  const chartW = w - pad * 2;
  const chartY = r2y + 70 * u;
  const chartH = Math.max(24, row2H - 96 * u);
  const baseLineY = chartY + chartH * 0.76;
  ctx.fillRect(chartX, chartY, chartW, chartH, "rgba(255, 255, 255, 0.03)", 2 * u);
  ctx.drawLine(chartX, baseLineY, chartX + chartW, baseLineY, "rgba(255, 255, 255, 0.14)", 1, "butt");

  const hist = state.powerHistory || [];
  if (hist.length >= 2 && model.hasPower) {
    const maxRef = Math.max(3000, model.peakPowerW || 3000);
    const pwrRgb = model.isRegen ? hexToRgb(pal.regen) : (Math.abs(model.smoothPower) >= 3500 ? hexToRgb(pal.danger) : pal.cyanRgb);
    // 半透明面积填充 + 高亮折线，让巡航稳态与动态起伏都具备军工示波仪质感
    ctx.beginPath();
    ctx.moveTo(chartX, baseLineY);
    for (let i = 0; i < hist.length; i++) {
      const t = i / (hist.length - 1);
      const px = chartX + t * chartW;
      const val = hist[i];
      const norm = val >= 0
        ? ZeewhoUtils.clamp(val / maxRef, 0, 1.0)
        : -ZeewhoUtils.clamp(-val / 1600, 0, 0.30);
      const py = baseLineY - norm * (chartH * 0.68);
      ctx.lineTo(px, py);
    }
    ctx.lineTo(chartX + chartW, baseLineY);
    ctx.closePath();
    ctx.fillPath(rgba(pwrRgb, 0.16));

    ctx.beginPath();
    for (let i = 0; i < hist.length; i++) {
      const t = i / (hist.length - 1);
      const px = chartX + t * chartW;
      const val = hist[i];
      const norm = val >= 0
        ? ZeewhoUtils.clamp(val / maxRef, 0, 1.0)
        : -ZeewhoUtils.clamp(-val / 1600, 0, 0.30);
      const py = baseLineY - norm * (chartH * 0.68);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokePath(rgba(pwrRgb, 0.30), 5 * u, "round", "round");
    ctx.strokePath(pwrCol, Math.max(1.5, 2.0 * u), "round", "round");
  }

  // 底部双向中置推力向量条
  const tBarX = x + pad;
  const tBarW = w - pad * 2;
  const tBarY = r2y + row2H - 14 * u;
  const tBarH = 6.5 * u;
  const zeroX = tBarX + tBarW * 0.28;
  ctx.fillRect(tBarX, tBarY, tBarW, tBarH, "rgba(255, 255, 255, 0.10)", 1 * u);
  if (model.hasPower) {
    if (model.smoothPower < -15) {
      const rr = ZeewhoUtils.clamp(-model.smoothPower / 1800, 0, 1);
      const fw = (zeroX - tBarX) * rr;
      ctx.fillRect(zeroX - fw, tBarY, fw, tBarH, pal.regen, 1 * u);
    } else if (model.smoothPower > 15) {
      const pr = ZeewhoUtils.clamp(model.smoothPower / Math.max(4500, model.peakPowerW || 4500), 0, 1);
      const fw = (tBarX + tBarW - zeroX) * pr;
      ctx.fillLinearGradient(zeroX, tBarY, fw, tBarH, zeroX, tBarY, zeroX + fw, tBarY, [pal.cyan, pal.volt, pal.danger], [0, 0.65, 1]);
    }
  }
  ctx.fillRect(zeroX - 1 * u, tBarY - 2 * u, 2 * u, tBarH + 4 * u, "#FFFFFF", 0);

  // --- D) Row 3: 左 [TPMS-03] 机车俯视图双轮胎压 | 右 [TRIP-04] 本次里程 ---
  const r3y = r2y + row2H + gap;
  const colW = (w - gap) * 0.5;

  if (model.showTirePressure) {
    const fAbn = isTireAbnormal(model.frontBar);
    const rAbn = isTireAbnormal(model.rearBar);
    const anyAbn = fAbn || rAbn;
    fillChamferPanel(ctx, x, r3y, colW, row3H, cut * 0.85, anyAbn ? "rgba(68, 12, 22, 0.72)" : pal.panelBg, anyAbn ? pal.danger : pal.panelBorder, 1.2 * u, glassStd);

    ctx.drawText(anyAbn ? "TPMS · 胎压异常" : "TPMS-03 // 双轮胎压", x + 10 * u, r3y + 14 * u, {
      size: Math.max(9.2, 10.2 * u), font: "din", weight: "bold", align: "left", baseline: "middle", color: anyAbn ? pal.danger : pal.textMuted
    });

    const mx = x + 22 * u;
    const myTop = r3y + 28 * u;
    const myBot = r3y + row3H - 12 * u;
    ctx.drawLine(mx, myTop + 8 * u, mx, myBot - 8 * u, "rgba(255,255,255,0.28)", 1.5 * u, "butt");
    ctx.drawLine(mx - 6 * u, myTop + 11 * u, mx + 6 * u, myTop + 11 * u, "rgba(255,255,255,0.34)", 1.4 * u, "butt");
    ctx.fillRect(mx - 3.5 * u, myTop, 7 * u, 12 * u, fAbn ? pal.danger : pal.cyan, 2.5 * u);
    ctx.fillRect(mx - 4.2 * u, myBot - 12 * u, 8.4 * u, 12 * u, rAbn ? pal.danger : pal.volt, 2.5 * u);

    const tx = x + 38 * u;
    ctx.drawText("前 " + (model.frontBar != null ? model.frontBar.toFixed(2) : "--"), tx, myTop + 7 * u, {
      size: Math.max(15, 18 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: fAbn ? pal.danger : pal.textPrimary
    });
    ctx.drawText(model.frontTempC != null ? (Math.round(model.frontTempC) + "°C") : "--", x + colW - 10 * u, myTop + 7 * u, {
      size: Math.max(10, 11.5 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.textMuted
    });

    ctx.drawText("后 " + (model.rearBar != null ? model.rearBar.toFixed(2) : "--"), tx, myBot - 6 * u, {
      size: Math.max(15, 18 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: rAbn ? pal.danger : pal.textPrimary
    });
    ctx.drawText(model.rearTempC != null ? (Math.round(model.rearTempC) + "°C") : "--", x + colW - 10 * u, myBot - 6 * u, {
      size: Math.max(10, 11.5 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.textMuted
    });
  }

  const rx = model.showTirePressure ? (x + colW + gap) : x;
  const rw = model.showTirePressure ? colW : w;
  fillChamferPanel(ctx, rx, r3y, rw, row3H, cut * 0.85, pal.panelBg, pal.panelBorder, 1.2 * u, glassCyan);
  ctx.drawText("TRIP-04 // 本次里程", rx + 11 * u, r3y + 14 * u, {
    size: Math.max(9.2, 10.2 * u), font: "din", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted
  });
  ctx.drawText(model.distanceKm != null ? (model.distanceKm.toFixed(1) + " km") : "-- km", rx + 11 * u, r3y + row3H * 0.54, {
    size: Math.min(row3H * 0.36, 25 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.textPrimary
  });
  const durStr = model.durationSec != null && model.durationSec > 0 ? ZeewhoUtils.formatDuration(model.durationSec) : "00:00";
  const avgStr = model.avgKmh != null && model.avgKmh > 0.1 ? ("均速 " + Math.round(model.avgKmh)) : "均速 --";
  ctx.drawText(durStr + " · " + avgStr, rx + 11 * u, r3y + row3H - 13 * u, {
    size: Math.max(10, 11.5 * u), font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary, maxWidth: rw - 18 * u
  });
}

// ============================================================================
// 导航分屏模式：左侧女主+穿插车速 + 底部三栏生命线 | 右侧暗钛电弧高德导航面板
// ============================================================================

function drawNavBottomDeck(ctx, r, model, pal, u) {
  fillChamferPanel(ctx, r.x, r.y, r.w, r.h, 8 * u, "rgba(10, 14, 21, 0.90)", pal.panelBorder, 1.2 * u);
  ctx.fillLinearGradient(r.x + 8 * u, r.y, r.w - 16 * u, 2 * u, r.x, r.y, r.right, r.y, [pal.volt, pal.cyan]);

  const w1 = Math.round(r.w * 0.34);
  const w2 = Math.round(r.w * 0.33);
  const w3 = Math.max(60, r.w - w1 - w2);
  const pad = Math.max(8, 10 * u);
  const topY = r.y + 13 * u;
  const midY = r.y + r.h * 0.52;
  const botY = r.bottom - 12 * u;

  function vDiv(vx) {
    ctx.drawLine(vx, r.y + 10 * u, vx, r.bottom - 10 * u, pal.divider, 1 * u, "butt");
  }

  const c1 = makeRect(r.x, r.y, w1, r.h);
  const socCol = (model.soc != null && model.soc <= 15) ? pal.danger : (model.isLowSoc ? pal.warn : pal.regen);
  ctx.drawText("电量 · 续航", c1.x + pad, topY, { size: 10.5 * u, font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted });
  ctx.drawText(model.soc != null ? (Math.round(model.smoothSoc) + "%") : "--%", c1.x + pad, midY, { size: Math.min(c1.w * 0.22, 24 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: socCol });
  ctx.drawText(model.rangeKm != null ? (Math.round(model.rangeKm) + " km") : "-- km", c1.right - pad, midY, { size: Math.min(c1.w * 0.15, 17 * u), font: "din", weight: "heavy", align: "right", baseline: "middle", monoDigits: true, color: pal.voltBright });
  ctx.drawText("电压 " + (model.voltage != null ? (model.voltage.toFixed(1) + " V") : "-- V"), c1.x + pad, botY, { size: 11 * u, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary });

  vDiv(c1.right);

  const c2 = makeRect(c1.right, r.y, w2, r.h);
  const pwrCol = model.isRegen ? pal.regen : pal.cyanBright;
  ctx.drawText("实时功率", c2.x + pad, topY, { size: 10.5 * u, font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted });
  ctx.drawText(model.isRegen ? "REGEN" : "OUT", c2.right - pad, topY, { size: 10 * u, font: "din", weight: "heavy", align: "right", baseline: "middle", color: pwrCol });
  const pwrParts = model.hasPower ? formatPowerParts(model.smoothPower, model.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }) : { full: "-- W" };
  ctx.drawText(pwrParts.full, c2.x + pad, midY, { size: Math.min(c2.w * 0.18, 22 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pwrCol, maxWidth: c2.w - pad * 2 });
  const peakStr = model.peakPowerW > 0 ? ("峰值 " + formatPowerParts(model.peakPowerW, model.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }).full) : "峰值 --";
  ctx.drawText(peakStr, c2.x + pad, botY, { size: 11 * u, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary });

  vDiv(c2.right);

  const c3 = makeRect(c2.right, r.y, w3, r.h);
  const fAbn = isTireAbnormal(model.frontBar);
  const rAbn = isTireAbnormal(model.rearBar);
  ctx.drawText("里程 · 胎压", c3.x + pad, topY, { size: 10.5 * u, font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted });
  ctx.drawText(model.distanceKm != null ? (model.distanceKm.toFixed(1) + " km") : "-- km", c3.x + pad, midY, { size: Math.min(c3.w * 0.18, 22 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.textPrimary });
  ctx.drawText(model.frontBar != null ? ("前 " + model.frontBar.toFixed(2)) : "前 --", c3.x + pad, botY, { size: 11 * u, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: fAbn ? pal.danger : pal.info });
  ctx.drawText(model.rearBar != null ? ("后 " + model.rearBar.toFixed(2)) : "后 --", c3.right - pad, botY, { size: 11 * u, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: rAbn ? pal.danger : pal.info });
}

function drawEmberNavPanel(ctx, r, model, pal, navMix, u) {
  const headerH = Math.max(24, 28 * u);
  const pad = Math.max(10, 12 * u);

  fillChamferPanel(ctx, r.x, r.y, r.w, r.h, 10 * u, "rgba(10, 13, 19, 0.92)", rgba(pal.voltRgb, 0.56), 1.4 * u);

  drawEmberCrest(ctx, r.x + pad + 6 * u, r.y + headerH * 0.5, 5.2 * u, pal.voltBright, 0.35);
  ctx.drawText("战术导航 · 高德实景", r.x + pad + 18 * u, r.y + headerH * 0.5, {
    size: Math.max(10.5, 12 * u), font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.voltBright
  });

  const nav = model.nav || {};
  if (nav.remainDistanceM != null && nav.remainDistanceM > 0) {
    const remTime = nav.remainTimeSec != null && nav.remainTimeSec > 0 ? (" · " + ZeewhoUtils.formatDuration(nav.remainTimeSec)) : "";
    ctx.drawText("剩余 " + ZeewhoUtils.formatDistance(nav.remainDistanceM) + remTime, r.right - pad, r.y + headerH * 0.5, {
      size: Math.max(10.5, 12 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.cyanBright
    });
  }
  ctx.drawLine(r.x + 8 * u, r.y + headerH, r.right - 8 * u, r.y + headerH, rgba(pal.voltRgb, 0.32), 1 * u, "butt");

  const inset = 4 * u;
  ctx.drawNavViewport(
    r.x + inset,
    r.y + headerH + inset,
    Math.max(20, r.w - inset * 2),
    Math.max(20, r.h - headerH - inset * 2),
    {
      style: "seamless",
      accentColor: pal.volt,
      bgColor: "#090C11",
      radius: 4 * u,
      alpha: ZeewhoUtils.clamp(navMix, 0.05, 1)
    }
  );
}

// ============================================================================
// T2 顶部军工状态眉栏 & T3 底部车况通栏
// ============================================================================

function drawTopBar(ctx, r, model, pal, u) {
  const fs = Math.max(11, 13 * u);
  const pad = Math.max(14, 18 * u);
  const cy = r.y + r.h * 0.5;

  ctx.fillRect(r.x, r.y, r.w, r.h, "rgba(7, 10, 15, 0.62)", 0);
  ctx.fillLinearGradient(r.x, r.bottom - 1.2, r.w, 1.2, r.x, r.bottom, r.right, r.bottom, [pal.volt, rgba(pal.cyanRgb, 0.55), "rgba(56,232,255,0)"]);

  drawEmberCrest(ctx, r.x + pad + 6 * u, cy, 5.2 * u, pal.voltBright, 0.35);
  ctx.drawText("EMBER // 09", r.x + pad + 18 * u, cy + 0.5 * u, {
    size: Math.max(9.5, fs * 0.80), font: "din", weight: "heavy", align: "left", baseline: "middle", color: pal.voltBright
  });
  ctx.drawText(model.hhmm || "--:--", r.x + pad + 112 * u, cy + 0.5 * u, {
    size: fs * 1.12, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.textPrimary
  });

  const hwLabel = model.hwTagText ? model.hwTagText : (model.bleConnected ? "BLE 已连" : "BLE 离线");
  const gpsLabel = model.gpsFix ? "GPS 定位" : "GPS 搜索";
  const srcLabel = model.speedSource === "vehicle" ? "车速:车辆" : (model.speedSource === "gps" ? "车速:GPS" : "测速:--");
  const midX = r.x + r.w * 0.5;

  ctx.drawText(hwLabel, midX - 104 * u, cy, { size: fs * 0.90, font: "system", weight: "bold", align: "center", baseline: "middle", color: (model.bleConnected || model.hwTagText) ? pal.regen : pal.textMuted });
  ctx.drawText("/", midX - 44 * u, cy, { size: fs * 0.85, font: "din", weight: "bold", align: "center", baseline: "middle", color: pal.divider });
  ctx.drawText(gpsLabel, midX + 4 * u, cy, { size: fs * 0.90, font: "system", weight: "bold", align: "center", baseline: "middle", color: model.gpsFix ? pal.info : pal.textMuted });
  ctx.drawText("/", midX + 52 * u, cy, { size: fs * 0.85, font: "din", weight: "bold", align: "center", baseline: "middle", color: pal.divider });
  ctx.drawText(srcLabel, midX + 104 * u, cy, { size: fs * 0.90, font: "system", weight: "bold", align: "center", baseline: "middle", color: pal.textSecondary });

  const pPct = model.phoneBatteryPct;
  const pStr = pPct != null ? (Math.round(pPct) + "%") : "--%";
  const pCol = (pPct != null && pPct <= 20) ? pal.danger : (model.phoneCharging ? pal.regen : pal.textPrimary);
  ctx.drawText("手机 " + pStr, r.right - pad, cy, { size: fs * 0.95, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pCol });
}

function drawBottomBar(ctx, r, model, pal, u) {
  const fs = Math.max(10.5, 12.5 * u);
  const pad = Math.max(14, 18 * u);
  const cy = r.y + r.h * 0.5;
  const rightSafe = model.showScreenInfo ? 128 * u : 0;
  const usableW = Math.max(120, r.w - pad * 2 - rightSafe);
  const slotW = usableW / 4;

  ctx.fillRect(r.x, r.y, r.w, r.h, "rgba(7, 10, 15, 0.72)", 0);
  ctx.fillLinearGradient(r.x, r.y, r.w, 1, r.x, r.y, r.right, r.y, [rgba(pal.voltRgb, 0.42), rgba(pal.cyanRgb, 0.24), "rgba(56,232,255,0)"]);

  ctx.drawText("总里程 " + (model.odometerKm != null ? Math.round(model.odometerKm) + " km" : "-- km"), r.x + pad, cy, { size: fs, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary });

  const mTemp = model.motorTempC != null ? (Math.round(model.motorTempC) + "°C") : "--";
  const bTemp = model.batteryTempC != null ? (Math.round(model.batteryTempC) + "°C") : "--";
  const tempWarn = (model.motorTempC != null && model.motorTempC >= 85) || (model.batteryTempC != null && model.batteryTempC >= 55);
  ctx.drawText("电机 " + mTemp + " / 电池 " + bTemp, r.x + pad + slotW * 1.12, cy, { size: fs, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: tempWarn ? pal.danger : pal.textSecondary });

  const vdiff = resolveVdiffStatus(model.vdiffV);
  ctx.drawText(vdiff ? ("压差 " + vdiff.text) : "压差 --", r.x + pad + slotW * 2.48, cy, { size: fs, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: vdiff ? vdiff.color : pal.textMuted });

  const hdgText = model.headingDeg != null ? ("航向 " + formatCompassDirection(model.headingDeg, "zh") + " " + Math.round(((model.headingDeg % 360) + 360) % 360) + "°") : "航向 --";
  ctx.drawText(hdgText, r.right - pad - rightSafe, cy, { size: fs, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.info });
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
      state.smoothPower = 0;
      state.smoothSoc = 0;
      state.navMix = 0;
      state.overdriveMix = 0;
      state.thrusterSurge = 0;
      state.burstPhase = 0;
      state.brakeMix = 0;
      state.regenMix = 0;
      state.prevRawPower = 0;
      state.powerHistory = [];
      state.histTimer = 0;
      state.emberPool = [];
      state.emberAcc = 0;
      state.emberSeq = 0;
    }
  },

  onRender(ctx, d, state) {
    const hw = resolveHardwareTelemetry(d);
    d = enrichTelemetryFrame(d, hw);

    const L = resolveLayoutAPI();
    const m = L.metrics(d, state, { refW: 1024, refH: 600 });
    const W = m.w, H = m.h, u = m.u, safe = m.safe;

    const settings = (d && d.settings) || {};
    const rideModeSetting = String(settings.rideMode || "车辆同步");
    const accentColor = String(settings.accentColor || "#FFD426");
    const arcColor = String(settings.arcColor || "#38E8FF");
    const powerUnit = String(settings.powerUnit || "自适应");
    const depthScale = resolveScalePercent(settings.depthIntensity, 0.40, 1.40);
    const soundVolume = ZeewhoUtils.clamp((settings.soundVolume != null ? Number(settings.soundVolume) : 85) / 100, 0, 1);
    const showTacticalRings = settings.showTacticalRings !== false;
    const showEmbers = settings.showEmbers !== false;
    const showTirePressure = settings.showTirePressure !== false;
    const showStatusBars = settings.showStatusBars !== false;
    const speedFontScale = resolveScalePercent(settings.speedFontScale, 0.75, 1.35);

    const dt = ZeewhoUtils.clamp((d.time && d.time.dt) || 0.016, 0.001, 0.25);
    const now = (d.time && d.time.nowSec) || 0;

    // 遥测提取与空值安全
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
    const isFault = Boolean(d.drive && d.drive.isFault) || Boolean(hw.bmsAlarm);
    const faultText = d.drive && d.drive.faultText ? String(d.drive.faultText) : (hw.alertText || null);
    const motorTempC = isFiniteNumber(d.drive && d.drive.motorTempC) ? Number(d.drive.motorTempC) : null;

    const bleConnected = Boolean(d.device && d.device.bleConnected);
    const phoneBatteryPct = isFiniteNumber(d.device && d.device.phoneBatteryPct) ? Number(d.device.phoneBatteryPct) : null;
    const phoneCharging = Boolean(d.device && d.device.phoneCharging);
    const gpsFix = Boolean(d.gps && d.gps.hasFix);
    const headingDeg = isFiniteNumber(d.gps && d.gps.headingDeg) ? Number(d.gps.headingDeg) : null;
    const navActive = Boolean(d.nav && d.nav.active);

    const isLowSoc = rawSoc != null && rawSoc <= 20;
    const isRegen = hasPower && rawPower < -15;
    const isPark = Boolean((gear === "P" && rawSpeed < 0.8) || (!hasSpeed && rawSpeed < 0.2));

    if (!state.hasFirstSample) {
      state.hasFirstSample = true;
      state.smoothSpeed = rawSpeed;
      state.smoothPower = rawPower;
      state.prevRawPower = rawPower;
      state.smoothSoc = rawSoc != null ? rawSoc : 0;
    }

    const nextSmoothSpeed = ZeewhoUtils.damp(state.smoothSpeed, rawSpeed, 11, dt);
    const accelKmhPerSec = (nextSmoothSpeed - state.smoothSpeed) / Math.max(0.016, dt);
    const longG = isFiniteNumber(hw.longitudinalG) ? hw.longitudinalG : ZeewhoUtils.clamp(accelKmhPerSec / 35, -1, 1);
    const strongPosPower = hasPower && rawPower > 1200;
    const isBrakingNow = Boolean(hw.isBraking || (!isPark && !strongPosPower && (longG < -0.22 || accelKmhPerSec < -8.0)));
    const isOverdriveNow = !isRegen && !isPark && !isBrakingNow && (rawSpeed >= 65 || rawPower >= 3200);

    const powerDeltaRate = (rawPower - (state.prevRawPower || 0)) / Math.max(0.016, dt);
    state.prevRawPower = rawPower;
    const accelImpulse = !isRegen && !isPark && !isBrakingNow
      ? Math.max(
        ZeewhoUtils.clamp((accelKmhPerSec - 6.0) / 14, 0, 1),
        ZeewhoUtils.clamp((longG - 0.30) / 0.30, 0, 1),
        ZeewhoUtils.clamp((powerDeltaRate - 2200) / 5200, 0, 0.85),
        hasPower ? ZeewhoUtils.clamp((rawPower - 2400) / 2400, 0, 1) : 0,
        isOverdriveNow ? 0.94 : 0
      )
      : 0;

    state.smoothSpeed = nextSmoothSpeed;
    state.smoothPower = ZeewhoUtils.damp(state.smoothPower, rawPower, 10, dt);
    state.smoothSoc = rawSoc != null ? ZeewhoUtils.damp(state.smoothSoc, rawSoc, 8, dt) : 0;
    state.navMix = ZeewhoUtils.damp(state.navMix, navActive ? 1 : 0, 10, dt);
    state.overdriveMix = ZeewhoUtils.damp(state.overdriveMix, isOverdriveNow ? 1 : 0, 5.0, dt);
    const surgeLambda = accelImpulse > (state.thrusterSurge || 0) ? 10.0 : 4.2;
    state.thrusterSurge = ZeewhoUtils.damp(state.thrusterSurge || 0, accelImpulse, surgeLambda, dt);
    state.burstPhase = ((state.burstPhase || 0) + dt * (0.9 + state.thrusterSurge * 2.4)) % 1000;
    state.brakeMix = ZeewhoUtils.damp(state.brakeMix, isBrakingNow ? 1 : 0, 10, dt);
    state.regenMix = ZeewhoUtils.damp(state.regenMix, isRegen ? ZeewhoUtils.clamp(Math.abs(rawPower) / 700, 0.35, 1) : 0, 6.5, dt);

    // 实时功率 24 点历史采样（驱动左控制台示波曲线）
    state.histTimer += dt;
    if (state.powerHistory.length === 0) {
      for (let i = 0; i < 24; i++) state.powerHistory.push(hasPower ? rawPower : 0);
    } else if (state.histTimer >= 0.10) {
      state.histTimer = 0;
      state.powerHistory.push(hasPower ? state.smoothPower : 0);
      if (state.powerHistory.length > 24) state.powerHistory.shift();
    }

    const gyro = updateGyroParallax(state, d, longG, dt);
    dispatchThemeStateSounds(ctx, state, {
      gear: gear,
      modeKey: modeKey,
      isPark: isPark,
      boostHot: state.thrusterSurge >= 0.42,
      isRegen: isRegen,
      isBraking: isBrakingNow,
      rawSpeed: rawSpeed,
      isLowSoc: isLowSoc,
      isFault: isFault,
      navActive: navActive,
      greenLight: Boolean(d.nav && d.nav.greenLight),
      navCueKey: navActive && d.nav ? ((d.nav.maneuver || "") + "|" + (d.nav.nextRoadName || "")) : ""
    }, soundVolume, { boost: "boost_thrusters" });

    const pal = buildEmberPalette(modeKey, accentColor, arcColor, state.overdriveMix > 0.35);
    const hwTagText = hw.sourceTags && hw.sourceTags.length > 0 ? hw.sourceTags.slice(0, 3).join("·") : null;
    const phys = {
      speedRatio: ZeewhoUtils.clamp(state.smoothSpeed / scaleMax, 0, 1.15),
      powerRatio: hasPower ? ZeewhoUtils.clamp(Math.abs(state.smoothPower) / 5000, 0, 1.1) : 0,
      overdriveMix: state.overdriveMix,
      thrusterSurge: state.thrusterSurge,
      burstPhase: state.burstPhase,
      brakeMix: state.brakeMix,
      regenMix: state.regenMix,
      leanDeg: gyro.leanDeg,
      paraX: gyro.paraX,
      paraY: gyro.paraY
    };

    const model = {
      rawData: d, now: now, hasSpeed: hasSpeed, smoothSpeed: state.smoothSpeed,
      scaleMax: scaleMax, maxKmh: maxKmh, avgKmh: avgKmh, speedSource: speedSource, rpm: hw.rpm,
      soc: rawSoc, smoothSoc: state.smoothSoc, voltage: voltage, hasPower: hasPower,
      smoothPower: state.smoothPower, peakPowerW: peakPowerW, peakRegenW: peakRegenW,
      batteryTempC: batteryTempC, motorTempC: motorTempC, vdiffV: vdiffV, isCharging: isCharging,
      rangeKm: rangeKm, odometerKm: odometerKm, distanceKm: distanceKm, durationSec: durationSec,
      frontBar: frontBar, rearBar: rearBar, frontTempC: frontTempC, rearTempC: rearTempC,
      gear: gear, modeKey: modeKey, modeLabel: modeLabel, isCruise: isCruise,
      isFault: isFault, faultText: faultText, isLowSoc: isLowSoc, isRegen: isRegen, isPark: isPark,
      bleConnected: bleConnected, hwTagText: hwTagText, phoneBatteryPct: phoneBatteryPct,
      phoneCharging: phoneCharging, gpsFix: gpsFix, headingDeg: headingDeg,
      hhmm: (d.time && d.time.hhmm) || "--:--", nav: d.nav, powerUnit: powerUnit,
      showTirePressure: showTirePressure, speedFontScale: speedFontScale,
      showScreenInfo: m.showScreenInfo, phys: phys
    };

    const topH = showStatusBars ? Math.round(ZeewhoUtils.clamp(safe.h * 0.064, 28 * u, 36 * u)) : 0;
    const botH = showStatusBars ? Math.round(ZeewhoUtils.clamp(safe.h * 0.058, 26 * u, 34 * u)) : 0;
    const topBar = makeRect(safe.x, safe.y, safe.w, topH);
    const botBar = makeRect(safe.x, safe.bottom - botH, safe.w, botH);
    const stageTop = safe.y + topH;
    const stageH = Math.max(160, botBar.y - stageTop);

    const navMix = state.navMix;
    const inNav = navMix >= 0.08 || navActive;
    const padX = Math.max(16, 20 * u);

    const navLeftW = Math.round((safe.w - 28 * u) * (m.isUltraWide ? 0.50 : 0.54));
    const navDeckH = Math.round(ZeewhoUtils.clamp(safe.h * 0.195, 84 * u, 112 * u));
    const navStageH = Math.max(140, botBar.y - stageTop - navDeckH - 8 * u);
    const stageClipBot = inNav ? (botBar.y - navDeckH - 4 * u) : botBar.y;
    const fxMaxX = inNav ? (safe.x + 12 * u + navLeftW) : safe.right;

    // 非对称黄金分割：左侧 39% 全高军工控制台 | 右侧 61% 全高机甲女主 + 巨幅背景穿插车速！
    const consoleW = Math.round(ZeewhoUtils.clamp(safe.w * (m.isUltraWide ? 0.34 : 0.39), 295 * u, 440 * u));
    const rightStageX = safe.x + consoleW;
    const rightStageW = Math.max(200, safe.right - rightStageX);

    const heroCx = inNav
      ? (safe.x + 12 * u + navLeftW * 0.52)
      : (rightStageX + rightStageW * 0.52);
    // 略微下沉人物重心，让头顶发丝与双耳天线精准压住背后巨幅车速的下沿 25%~32%！
    const heroCy = inNav
      ? (stageTop + navStageH * 0.65)
      : (stageTop + stageH * 0.635);

    const hoverY = Math.sin(now * (1.8 + phys.speedRatio * 1.3)) * (3.5 + phys.overdriveMix * 2.5) * u;
    const heroOff = gyro.offset(0.95, u, depthScale);
    const subj = gyro.subjectTransform(depthScale);
    const bankRot = subj.rotationDeg + phys.brakeMix * -2.2;
    const surgeScale = 1.0 + phys.overdriveMix * 0.045 + phys.thrusterSurge * 0.025;
    const imgSize = (inNav
      ? Math.min(navLeftW * 0.76, navStageH * 0.90)
      : Math.min(rightStageW * 0.88, stageH * 0.92)) * surgeScale;

    const transMix = ZeewhoUtils.smoothstep(ZeewhoUtils.clamp((phys.overdriveMix - 0.08) / 0.78, 0, 1));
    const speedStr = hasSpeed ? String(Math.max(0, Math.round(state.smoothSpeed))) : "--";

    // [Z0] 非对称末日战烟苍穹 + 测距网格 + 远景余烬
    drawAsymmetricApocalypseBackdrop(ctx, W, H, heroCx, heroCy, now, phys, pal, u, depthScale);

    // [Z1] 右侧大舞台后景：EMBER // 09 + 急加速离子光刃弯月斩痕 + 锁敌弧
    ctx.save();
    ctx.clipRect(safe.x, stageTop, fxMaxX - safe.x, Math.max(80, stageClipBot - stageTop), 0);
    drawRightStageBackFX(ctx, heroCx, heroCy, imgSize, now, phys, pal, u, depthScale);
    ctx.restore();

    // [Z2] Text-Behind-Subject 巨幅景深车速（直接置于右侧全高机甲女主头肩正后方，电影海报级穿插！）
    const speedSz = (inNav
      ? Math.min(navLeftW * 0.44, navStageH * 0.52)
      : Math.min(rightStageW * 0.44, stageH * 0.48)) * speedFontScale;
    const spdCx = heroCx - (inNav ? 4 * u : 14 * u);
    const spdY = inNav
      ? (stageTop + navStageH * 0.255)
      : (stageTop + stageH * 0.265);
    const spdPos = drawInterwovenSpeedBack(ctx, {
      cx: spdCx,
      y: spdY,
      size: speedSz,
      speedStr: speedStr,
      rawData: d,
      soc: rawSoc,
      fillColor: pal.speedFill,
      glowRgb: phys.overdriveMix > 0.38 ? pal.voltRgb : pal.cyanRgb,
      glowAlpha: 0.18 + phys.overdriveMix * 0.18,
      shadowColor: rgba(pal.cyanRgb, 0.24),
      strokeColor: rgba(pal.voltRgb, 0.50),
      paraX: phys.paraX,
      paraY: phys.paraY,
      u: u,
      depthScale: depthScale
    });

    // 巨幅车速左上角军工速度标头 & 右上角 KM/H 标牌（导航分屏紧凑态省略顶标，绝不贴边）
    const spdW = ctx.measureText(speedStr, { size: speedSz, font: "din", weight: "heavy", monoDigits: true }).width;
    if (!inNav) {
      ctx.drawText("VELOCITY // " + (phys.overdriveMix > 0.38 ? "OVERDRIVE" : "ACTIVE"), spdPos.x - spdW * 0.5 + 4 * u, Math.max(stageTop + 12 * u, spdPos.y - speedSz * 0.46), {
        size: Math.max(9.5, 11 * u), font: "din", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted
      });
    }
    ctx.drawText("KM/H", spdPos.x + spdW * 0.5 + 8 * u, spdPos.y - speedSz * 0.28, {
      size: Math.max(13, 17 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", skew: -0.08, color: pal.voltBright
    });

    // [Z3] 右侧全高 3D 机甲女主双态变身 + 纳米激光扫描线 + Light-Wrap + 底部战烟融雾
    const hcx = heroCx + heroOff.x;
    const hcy = heroCy + hoverY + heroOff.y;

    ctx.save();
    ctx.clipRect(safe.x, stageTop, fxMaxX - safe.x, Math.max(80, stageClipBot - stageTop), 0);
    const rimGlowCol = phys.regenMix > 0.35
      ? rgba(hexToRgb(pal.regen), 0.36)
      : rgba(phys.overdriveMix > 0.35 ? pal.cyanRgb : [168, 206, 238], 0.32 + phys.thrusterSurge * 0.34);
    ctx.setShadow(26 * u * depthScale, rimGlowCol, 0, 0);

    if (transMix <= 0.02) {
      ctx.drawImage(ASSET_OVERDRIVE, -9999, -9999, 2, 2, { alpha: 0.01 });
    }
    if (transMix < 0.98) {
      ctx.drawImage(ASSET_HERO, hcx, hcy, imgSize, imgSize, {
        rotationDeg: bankRot,
        scaleX: subj.scaleX,
        scaleY: subj.scaleY,
        alpha: 1 - transMix * 0.95
      });
    } else {
      ctx.drawImage(ASSET_HERO, -9999, -9999, 2, 2, { alpha: 0.01 });
    }
    if (transMix > 0.02) {
      ctx.drawImage(ASSET_OVERDRIVE, hcx, hcy - 4 * u, imgSize * 1.04, imgSize * 1.04, {
        rotationDeg: bankRot * 1.12,
        scaleX: subj.scaleX,
        scaleY: subj.scaleY,
        alpha: transMix
      });
    }
    ctx.clearShadow();

    // 纳米战甲变身激光扫描线 + 跃动电弧
    if (transMix > 0.04 && transMix < 0.96) {
      const scanEnv = Math.sin(transMix * Math.PI);
      const scanY = hcy - imgSize * 0.44 + transMix * imgSize * 0.86;
      const scanW = imgSize * 0.92;
      ctx.fillLinearGradient(
        hcx - scanW * 0.5, scanY - 12 * u, scanW, 24 * u,
        0, scanY - 12 * u, 0, scanY + 12 * u,
        ["rgba(56,232,255,0)", rgba(pal.cyanRgb, 0.62 * scanEnv), rgba([255, 253, 245], 0.95 * scanEnv), rgba(pal.voltRgb, 0.54 * scanEnv), "rgba(255,212,38,0)"]
      );
      drawLightningBolt(ctx, hcx - scanW * 0.34, scanY, hcx + scanW * 0.34, scanY, Math.floor(now * 24) + 3, 10 * u, scanEnv, pal.cyanRgb, u);
    }

    // Light-Wrap 环境光包边 + 底部暗曜战烟融雾
    ctx.drawRadialGlow(hcx - imgSize * 0.24, hcy - imgSize * 0.04, imgSize * 0.24, rgba(pal.emberRgb, 0.12 + phys.thrusterSurge * 0.12), "rgba(0,0,0,0)");
    ctx.drawRadialGlow(hcx + imgSize * 0.24, hcy - imgSize * 0.10, imgSize * 0.26, rgba(phys.regenMix > 0.35 ? hexToRgb(pal.regen) : pal.cyanRgb, 0.14 + phys.thrusterSurge * 0.15), "rgba(0,0,0,0)");
    const mistH = Math.max(54 * u, (stageClipBot - stageTop) * 0.20);
    ctx.fillLinearGradient(
      safe.x, stageClipBot - mistH, fxMaxX - safe.x, mistH,
      0, stageClipBot - mistH, 0, stageClipBot,
      ["rgba(7, 9, 14, 0)", "rgba(7, 9, 14, 0.54)", pal.bgLeft],
      [0, 0.58, 1]
    );
    ctx.restore();

    // [Z3.4] Typography Interweaving 前景纤细线框轮廓（仅掠过发冠/头盔天线区，绝不遮挡双眸！）
    drawInterwovenSpeedFrontContour(ctx, {
      cx: spdCx,
      y: spdY,
      size: speedSz,
      speedStr: speedStr,
      clipTop: hcy - imgSize * 0.49,
      clipBot: hcy - imgSize * (phys.overdriveMix > 0.35 ? 0.34 : 0.40),
      paraX: phys.paraX,
      paraY: phys.paraY,
      u: u,
      depthScale: depthScale,
      strokeColor: rgba(phys.overdriveMix > 0.38 ? pal.voltRgb : pal.cyanRgb, 0.36 + phys.thrusterSurge * 0.24)
    });

    // [Z3.5] 前景高能电弧蓝闪电 + 38 颗余烬火星 + 离子光刃耀斑 + 目标锁定框
    if (showEmbers || phys.thrusterSurge >= 0.12) {
      ctx.save();
      ctx.clipRect(safe.x, stageTop, fxMaxX - safe.x, Math.max(80, stageClipBot - stageTop), 0);
      updateAndDrawStageFrontFX(ctx, hcx, hcy, imgSize, safe.x, fxMaxX, dt, now, phys, state, pal, u, depthScale);
      ctx.restore();
    }

    // [Z4] 左侧全高透明磨砂玻璃控制台 vs 导航分屏
    if (!inNav) {
      // 玻璃控制台后方柔和景深光柱（强化 2.5D 透光与层次分离！）
      const backGlassOff = gyro.offset(-0.45, u, depthScale);
      ctx.drawRadialGlow(
        safe.x + consoleW * 0.52 + backGlassOff.x, stageTop + stageH * 0.42 + backGlassOff.y,
        consoleW * 0.62,
        rgba(phys.overdriveMix > 0.35 ? pal.emberRgb : pal.cyanRgb, 0.14 + phys.thrusterSurge * 0.12),
        "rgba(0,0,0,0)"
      );
      const uiOff = gyro.offset(0.36, u, depthScale);
      const deckRect = makeRect(safe.x + padX, stageTop + 12 * u, consoleW - padX * 1.15, Math.max(240, botBar.y - stageTop - 22 * u));
      ctx.save();
      ctx.translate(uiOff.x, uiOff.y);
      drawLeftTacticalConsole(ctx, deckRect, model, state, pal, u);
      ctx.restore();

      if (showTacticalRings) {
        drawHelmetVisorPitchLadder(ctx, safe, stageTop, botBar.y, phys, pal, u, depthScale);
      }

      // [Z5] 镜头极前景 f/1.4 浅景深余烬光斑（边缘漂浮，增强三层景深穿透感）
      if (showEmbers) {
        const fgX = phys.paraX * 52 * u * depthScale;
        const fgY = phys.paraY * 28 * u * depthScale;
        const fgOrbs = [
          { x: 0.04, r: 22, spd: 0.10, ph: 0.22, col: pal.emberRgb },
          { x: 0.41, r: 16, spd: 0.13, ph: 0.68, col: pal.cyanRgb },
          { x: 0.94, r: 20, spd: 0.11, ph: 0.44, col: pal.voltRgb }
        ];
        for (let oi = 0; oi < fgOrbs.length; oi++) {
          const ob = fgOrbs[oi];
          const op = (now * (ob.spd + phys.thrusterSurge * 0.16) + ob.ph) % 1;
          const ox = W * ob.x + fgX + Math.sin(now * 1.1 + oi * 2.3) * 16 * u;
          const oy = H * 0.94 - op * H * 0.88 + fgY;
          const oa = Math.sin(op * Math.PI) * (0.22 + phys.thrusterSurge * 0.26);
          if (oa > 0.02) {
            ctx.drawRadialGlow(ox, oy, ob.r * u * 1.5, rgba(ob.col, oa * 0.8), "rgba(0,0,0,0)");
            ctx.strokeCircle(ox, oy, ob.r * u * 0.72, rgba(ob.col, oa * 0.55), Math.max(1.0, 1.3 * u));
          }
        }
      }
    } else {
      // 导航分屏左侧紧凑挡位状态条（左上角）+ 底部三栏生命线
      const tagX = safe.x + 16 * u;
      const tagY = stageTop + 12 * u;
      const gCode = model.gear || "--";
      const gCol = gCode === "P" ? pal.volt : (gCode === "R" ? pal.danger : pal.cyan);
      fillChamferPanel(ctx, tagX, tagY, 32 * u, 24 * u, 5 * u, rgba(hexToRgb(gCol), 0.22), gCol, 1.4 * u);
      ctx.drawText(gCode, tagX + 16 * u, tagY + 12.5 * u, { size: 15 * u, font: "din", weight: "heavy", align: "center", baseline: "middle", monoDigits: true, color: "#FFFFFF" });
      const navTag = model.isRegen ? "动能回充" : (phys.overdriveMix > 0.42 ? "战甲闭合" : (model.modeLabel || "街道"));
      fillChamferPanel(ctx, tagX + 38 * u, tagY, 82 * u, 24 * u, 5 * u, pal.panelBg, pal.panelBorder, 1.1 * u);
      ctx.drawText(navTag, tagX + 79 * u, tagY + 12.5 * u, { size: 11.5 * u, font: "din", weight: "heavy", align: "center", baseline: "middle", color: pal.voltBright });

      drawNavBottomDeck(ctx, makeRect(safe.x + 12 * u, botBar.y - navDeckH - 4 * u, navLeftW, navDeckH), model, pal, u);

      if (navActive) {
        const navX = safe.x + 12 * u + navLeftW + 12 * u;
        const navW = Math.max(120, safe.right - 12 * u - navX);
        drawEmberNavPanel(ctx, makeRect(navX, stageTop + 6 * u, navW, Math.max(120, botBar.y - stageTop - 12 * u)), model, pal, navMix, u);
      }
    }

    if (showStatusBars) {
      drawTopBar(ctx, topBar, model, pal, u);
      drawBottomBar(ctx, botBar, model, pal, u);
    }

    L.drawScreenInfo(ctx, m, {
      bg: "rgba(10, 13, 19, 0.90)",
      border: pal.volt,
      color: pal.textPrimary,
      align: "bottom-right"
    });
  }
});
