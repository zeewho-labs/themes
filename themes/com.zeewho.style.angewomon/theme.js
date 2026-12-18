/// <reference path="../../devkit/types/zeewho-theme.d.ts" />
// @include shared/layout-fallback.js
// @include shared/telemetry.js
// @include shared/color.js
// @include shared/speed-battery-fill.js

// ============================================================================
// 天女兽 · 光明景深圣域 (Digimon Adventure Angewomon · 6-Layer Depth Effect HUD)
// 人物、数据与特效合二为一：
//   Z0 远景焦外光斑与光明圣穹 -> Z1 后景神圣光环与后段丝带 -> Z2 人物后方巨幅景深车速
//   -> Z3 八翼天女兽与神圣弓箭双姿态 -> Z4 环绕人物前方的3D数据光环/丝带功率波/浮光遥测节点
//   -> Z5 镜头前景虚化大光羽 (f/1.4 浅景深视差!)
// ============================================================================

const ASSET_HERO = "assets/angewomon-hero.png";
const ASSET_ARROW = "assets/angewomon-arrow.png";
const ASSET_BOSS = "assets/myotismon-boss.png";

function stepSpring(pos, vel, target, stiffness, damping, dt) {
  const safeDt = ZeewhoUtils.clamp(dt, 0.001, 0.04);
  const force = (target - pos) * stiffness - vel * damping;
  const nextVel = vel + force * safeDt;
  const nextPos = pos + nextVel * safeDt;
  return [nextPos, nextVel];
}

function buildLightPalette(modeKey, accentHex, goldHex, isBoost) {
  const roseHex = sanitizeHexColor(accentHex, "#FF72B6");
  const gHex = sanitizeHexColor(goldHex, "#F5CA78");
  const roseRgb = hexToRgb(roseHex, "#FF72B6");
  const goldRgb = hexToRgb(gHex, "#F5CA78");
  const roseBright = rgbStr(mixRgb(roseRgb, [255, 245, 250], 0.56));
  const goldBright = rgbStr(mixRgb(goldRgb, [255, 252, 238], 0.56));

  if (modeKey === "eco") {
    const mint = "#34E5B8";
    const mintRgb = hexToRgb(mint);
    return {
      modeKey: "eco",
      skyTop: "#050E1B",
      skyMid: "#0B1E30",
      skyBot: "#03060E",
      rose: roseHex,
      roseRgb: roseRgb,
      roseBright: roseBright,
      gold: gHex,
      goldRgb: goldRgb,
      goldBright: goldBright,
      primary: mint,
      primaryRgb: mintRgb,
      speedFill: mint,
      ribbonA: mint,
      ribbonB: gHex,
      regen: "#34EEB4",
      danger: "#FF4D6A",
      warn: "#F59E0B",
      info: "#5CD6FF",
      textPrimary: "#F7FBFF",
      textSecondary: "#CADCEF",
      textMuted: "#86A0BC",
      divider: "rgba(245, 202, 120, 0.22)",
      scrim: "rgba(5, 13, 24, 0.58)"
    };
  }

  if (modeKey === "sport") {
    const blaze = isBoost ? "#FF5CA8" : roseHex;
    const blRgb = hexToRgb(blaze);
    return {
      modeKey: "sport",
      skyTop: isBoost ? "#160617" : "#0F071A",
      skyMid: isBoost ? "#2A0C2A" : "#1C0E32",
      skyBot: "#05020A",
      rose: blaze,
      roseRgb: blRgb,
      roseBright: "#FFDDF0",
      gold: "#FFD06B",
      goldRgb: hexToRgb("#FFD06B"),
      goldBright: "#FFF6D6",
      primary: blaze,
      primaryRgb: blRgb,
      speedFill: "#FFD06B",
      ribbonA: blaze,
      ribbonB: "#FFD06B",
      regen: "#34EEB4",
      danger: "#FF3E62",
      warn: "#FFB020",
      info: "#64D2FF",
      textPrimary: "#FFF9FC",
      textSecondary: "#EED2E2",
      textMuted: "#AE8DA5",
      divider: "rgba(255, 114, 182, 0.28)",
      scrim: "rgba(16, 5, 18, 0.58)"
    };
  }

  // 街道默认：数码宝贝光明徽章经典柔紫夜穹 × 玫瑰粉圣带 × 香槟鎏金
  return {
    modeKey: "street",
    skyTop: "#080618",
    skyMid: "#150D30",
    skyBot: "#04030D",
    rose: roseHex,
    roseRgb: roseRgb,
    roseBright: roseBright,
    gold: gHex,
    goldRgb: goldRgb,
    goldBright: goldBright,
    primary: roseHex,
    primaryRgb: roseRgb,
    speedFill: roseHex,
    ribbonA: roseHex,
    ribbonB: gHex,
    regen: "#34EEB4",
    danger: "#FF4D6A",
    warn: "#F59E0B",
    info: "#64D2FF",
    textPrimary: "#FFF9FD",
    textSecondary: "#DFD3EE",
    textMuted: "#988BB4",
    divider: "rgba(245, 202, 120, 0.24)",
    scrim: "rgba(9, 6, 22, 0.56)"
  };
}

// ============================================================================
// 光明徽章（Digimon Crest of Light：八瓣纤长神圣光十字星）
// ============================================================================

function drawLightCrest(ctx, cx, cy, r, color, glowAlpha) {
  ctx.save();
  ctx.translate(cx, cy);
  if (glowAlpha > 0.03) {
    ctx.drawRadialGlow(0, 0, r * 2.6, rgba(hexToRgb(color), glowAlpha), "rgba(0,0,0,0)");
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI * 0.5;
    const isCard = i % 2 === 0;
    const r0 = r * 0.22;
    const r1 = r * (isCard ? 1.15 : 0.72);
    const ha = isCard ? 0.14 : 0.09;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - ha) * r0, Math.sin(a - ha) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.lineTo(Math.cos(a + ha) * r0, Math.sin(a + ha) * r0);
    ctx.closePath();
    ctx.fillPath(color);
  }
  ctx.fillCircle(0, 0, r * 0.24, glowAlpha > 0.01 ? "#FFFDF8" : color);
  ctx.restore();
}

// ============================================================================
// Z-Layer 0: 远景焦外光斑 + 进化垂落圣光柱 + 巨型光明徽章背景圣辉
// ============================================================================

function drawFarDepthBackdrop(ctx, W, H, heroCx, heroCy, now, phys, pal, u, depthScale) {
  const boost = phys.boostMix;
  const regen = phys.regenMix;
  const farShiftX = -phys.paraX * 28 * u * depthScale;
  const farShiftY = -phys.paraY * 18 * u * depthScale;

  // 1) 柔和深空紫蓝渐变
  ctx.fillLinearGradient(0, 0, W, H, 0, 0, 0, H, [pal.skyTop, pal.skyMid, pal.skyBot], [0, 0.44, 1]);

  // 2) 中央光明圣辉背光（随功率、加速与陀螺仪视差动态位移！）
  const coreR = Math.max(W, H) * (0.44 + boost * 0.12 + phys.powerRatio * 0.06);
  const coreCol = regen > 0.35 ? rgba(hexToRgb(pal.regen), 0.26) : rgba(pal.roseRgb, 0.22 + boost * 0.16);
  ctx.drawRadialGlow(heroCx + farShiftX * 0.65, heroCy - 18 * u + farShiftY * 0.65, coreR, coreCol, "rgba(0,0,0,0)");
  ctx.drawRadialGlow(heroCx + farShiftX * 0.65, heroCy - 40 * u + farShiftY * 0.65, coreR * 0.56, rgba(pal.goldRgb, 0.16 + boost * 0.18), "rgba(0,0,0,0)");

  // 3) 远景垂落数码进化圣光柱（随陀螺仪反向平移，强化 2.5D 景深！）
  const cols = [0.14, 0.28, 0.50, 0.72, 0.86];
  for (let i = 0; i < cols.length; i++) {
    const px = W * cols[i] + farShiftX;
    const pw = (32 + (i % 3) * 22) * u;
    const a = 0.025 + 0.018 * Math.sin(now * (1.2 + i * 0.3) + i * 1.9) + boost * 0.024;
    const col = i % 2 === 0 ? rgba(pal.roseRgb, a) : rgba(pal.goldRgb, a);
    ctx.fillLinearGradient(px - pw * 0.5, 0, pw, H, px - pw * 0.5, 0, px + pw * 0.5, 0, ["rgba(0,0,0,0)", col, "rgba(0,0,0,0)"]);
  }

  // 4) 远景大光圈焦外光斑 Bokeh Orbs（双轴陀螺仪远景视差！）
  const orbs = [
    { x: 0.12, y: 0.22, r: 58, col: pal.roseRgb, spd: 0.6 },
    { x: 0.86, y: 0.24, r: 66, col: pal.goldRgb, spd: 0.5 },
    { x: 0.22, y: 0.78, r: 48, col: pal.goldRgb, spd: 0.7 },
    { x: 0.82, y: 0.74, r: 54, col: pal.roseRgb, spd: 0.55 },
    { x: 0.52, y: 0.18, r: 74, col: pal.goldRgb, spd: 0.4 }
  ];
  for (let i = 0; i < orbs.length; i++) {
    const o = orbs[i];
    const ox = W * o.x + farShiftX * 1.15 + Math.sin(now * o.spd + i * 2.3) * 14 * u;
    const oy = H * o.y + farShiftY * 1.15 + Math.cos(now * o.spd * 0.8 + i * 1.7) * 10 * u;
    const oa = 0.09 + 0.05 * Math.sin(now * 1.5 + i) + boost * 0.06;
    ctx.drawRadialGlow(ox, oy, o.r * u, rgba(o.col, oa), "rgba(0,0,0,0)");
  }

  // 5) 远景缓慢旋转的半透明光明徽章圣光轮
  ctx.save();
  ctx.translate(heroCx + farShiftX * 0.55, heroCy - 20 * u + farShiftY * 0.55);
  ctx.rotate(now * (4 + phys.speedRatio * 10 + boost * 16));
  drawLightCrest(ctx, 0, 0, Math.min(W, H) * 0.34, rgba(pal.goldRgb, 0.055 + boost * 0.045), 0);
  ctx.restore();
}

// ============================================================================
// Z-Layer 1 (Back) & Z-Layer 4 (Front):
// 3D 倾斜神圣数据光环（后半弧在天女兽身后，前半弧环绕天女兽身前，直接映射车速与电量！）
// ============================================================================

function drawTiltedDataHolyRings(ctx, cx, cy, R, model, pal, u, isFrontHalf, depthScale) {
  const phys = model.phys;
  const speedRatio = phys.speedRatio;
  const socRatio = model.soc != null ? ZeewhoUtils.clamp(model.smoothSoc / 100, 0, 1) : 0;
  const boost = phys.boostMix;
  const regen = phys.regenMix;
  const tiltDeg = -11 + phys.paraX * 8.5 * depthScale;
  const perspY = ZeewhoUtils.clamp(0.27 + phys.paraY * 0.085 * depthScale, 0.16, 0.40);
  const ringCol = regen > 0.35 ? pal.regen : pal.gold;
  const ringRgb = hexToRgb(ringCol);

  // 椭圆 3D 透视弧度范围：后半弧 180..360，前半弧 0..180
  const aStart = isFrontHalf ? 0 : 180;
  const aEnd = isFrontHalf ? 180 : 360;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tiltDeg);
  ctx.scale(1.0, perspY);

  // --- 外环：实时车速神圣光环（从左端 180° 顺着身前 0°..180° 或绕身 360° 充能点亮！）---
  const outerW = Math.max(5.5, (isFrontHalf ? 9.5 : 6.5) * u);
  ctx.drawArc(0, 0, R, aStart, aEnd, rgba(ringRgb, isFrontHalf ? 0.22 : 0.14), outerW, "round");

  // 沿整圈 360° 映射车速能量（从 180° 左侧起步，经前半弧 180°->0° 到后半弧 360°->180°！）
  // 简化视觉映射：让前半弧(身前) 0..180 完整展现 0..100% 车速流光，后半弧展现圣金余晖！
  if (!isFrontHalf) {
    // 后半弧：精细旋转神圣刻度虚环 + 高速圣辉
    ctx.beginPath();
    ctx.pathArc(0, 0, R * 1.07, 180, 360);
    ctx.strokePath(rgba(pal.roseRgb, 0.22 + boost * 0.32), Math.max(1.8, 2.5 * u), "round", "round", [14 * u, 10 * u]);
    if (speedRatio > 0.45) {
      const backFill = ZeewhoUtils.clamp((speedRatio - 0.45) / 0.55, 0, 1);
      ctx.drawArc(0, 0, R, 360 - backFill * 180, 360, rgba(hexToRgb(speedRatio >= 0.82 ? pal.danger : pal.rose), 0.55), outerW * 0.75, "round");
    }
  } else {
    // 前半弧（环绕天女兽身前！）：直接作为 3D 实时车速能量光环！
    if (speedRatio > 0.008) {
      const litEnd = 180 - speedRatio * 180; // 从左(180°)扫向右(0°)
      const spdCol = speedRatio >= 0.82 ? pal.danger : (regen > 0.35 ? pal.regen : pal.gold);
      ctx.drawArc(0, 0, R, litEnd, 180, spdCol, outerW, "round");
      ctx.drawArc(0, 0, R, litEnd, 180, pal.goldBright, outerW * 0.34, "round");

      // 身前游走的钻光能量核心珠！
      const rad = (litEnd * Math.PI) / 180;
      const gx = Math.cos(rad) * R;
      const gy = Math.sin(rad) * R;
      ctx.save();
      ctx.scale(1.0, 1 / perspY); // 还原正圆光晕
      ctx.drawRadialGlow(gx, gy * perspY, 22 * u, rgba(hexToRgb(spdCol), 0.92), "rgba(0,0,0,0)");
      ctx.fillCircle(gx, gy * perspY, 4.5 * u, "#FFFFFF");
      ctx.restore();
    }

    // 身前细金饰边、能量刻度与红区警示段
    ctx.drawArc(0, 0, R, 0, 32, "rgba(255, 62, 98, 0.34)", outerW * 0.8, "butt");
    ctx.drawArc(0, 0, R * 1.07, 0, 180, rgba(pal.goldRgb, 0.42 + boost * 0.28), Math.max(1.4, 2.0 * u), "round");
    for (let t = 1; t <= 9; t++) {
      const deg = 180 - t * 18;
      const tr = (deg * Math.PI) / 180;
      const isLit = (t / 10) <= speedRatio + 0.02;
      const rA = R * 1.03;
      const rB = R * (t % 2 === 0 ? 1.12 : 1.085);
      ctx.drawLine(
        Math.cos(tr) * rA, Math.sin(tr) * rA,
        Math.cos(tr) * rB, Math.sin(tr) * rB,
        isLit ? rgba(pal.goldRgb, 0.82) : "rgba(255, 255, 255, 0.22)",
        Math.max(1.5, 2.2 * u),
        "round"
      );
    }
  }

  // --- 内环：剩余电量 SOC 圣光轨道（贴近天女兽腰际环绕！）---
  const innerR = R * 0.84;
  const innerW = Math.max(3.2, (isFrontHalf ? 5.2 : 3.5) * u);
  const socCol = (model.soc != null && model.soc <= 15) ? pal.danger : (model.isLowSoc ? pal.warn : pal.regen);
  ctx.drawArc(0, 0, innerR, aStart, aEnd, "rgba(255, 255, 255, 0.08)", innerW, "round");
  if (isFrontHalf && socRatio > 0.01) {
    ctx.drawArc(0, 0, innerR, 180 - socRatio * 180, 180, socCol, innerW, "round");
  } else if (!isFrontHalf && socRatio > 0.5) {
    ctx.drawArc(0, 0, innerR, 180, 180 + (socRatio - 0.5) * 360, rgba(hexToRgb(socCol), 0.45), innerW, "round");
  }

  ctx.restore();
}

// ============================================================================
// 数据即特效：动态粉金「神圣丝带功率波」（天女兽飘带本身就是实时 24 点双向功率示波！）
// ============================================================================

function drawCelestialRibbonPowerWave(ctx, x0, x1, baseY, ampMax, model, state, pal, u, isFrontLayer) {
  const hist = state.powerHistory;
  const n = hist.length;
  if (n < 4) return;

  const now = model.now;
  const isRegen = model.isRegen;
  const boost = model.phys.boostMix;
  const maxRef = Math.max(3000, model.peakPowerW || 3000);
  const ribbonCol = isRegen ? pal.regen : (boost > 0.4 ? pal.rose : pal.ribbonA);
  const ribbonRgb = hexToRgb(ribbonCol);

  function pointAt(i) {
    const t = i / (n - 1);
    const x = ZeewhoUtils.lerp(x0, x1, t);
    const val = model.hasPower ? hist[i] : 0;
    const norm = val >= 0
      ? ZeewhoUtils.clamp(val / maxRef, 0, 1.15)
      : -ZeewhoUtils.clamp(-val / 1800, 0, 1.0);
    // 丝带自然正弦飘动 + 实时功率振幅调制（能量越大，丝带波峰越高越华丽！）
    const env = Math.sin(t * Math.PI);
    const silkFlow = Math.sin(t * 7.5 - now * (2.6 + model.phys.speedRatio * 3.8) + (isFrontLayer ? 0 : 1.7)) * (6 + Math.abs(norm) * 14) * u;
    const pwrLift = -norm * ampMax * (0.45 + 0.55 * env);
    const y = baseY + silkFlow * env + pwrLift + (isFrontLayer ? 0 : -14 * u);
    return [x, y];
  }

  // 1) 柔和宽丝带光晕层
  ctx.beginPath();
  const p0 = pointAt(0);
  ctx.moveTo(p0[0], p0[1]);
  for (let i = 1; i < n; i++) {
    const prev = pointAt(i - 1);
    const cur = pointAt(i);
    ctx.quadTo(prev[0], prev[1], (prev[0] + cur[0]) * 0.5, (prev[1] + cur[1]) * 0.5);
  }
  const pLast = pointAt(n - 1);
  ctx.lineTo(pLast[0], pLast[1]);

  if (isFrontLayer) {
    ctx.strokePath(rgba(ribbonRgb, 0.22 + boost * 0.18), Math.max(8, 13 * u), "round", "round");
    ctx.strokePath(rgba(ribbonRgb, 0.72), Math.max(2.2, 3.2 * u), "round", "round");
    ctx.strokePath(rgba(pal.goldRgb, 0.85), Math.max(1.0, 1.4 * u), "round", "round");
  } else {
    ctx.strokePath(rgba(pal.goldRgb, 0.16), Math.max(6, 9 * u), "round", "round");
    ctx.strokePath(rgba(pal.goldRgb, 0.42), Math.max(1.4, 2.0 * u), "round", "round");
  }
}

// ============================================================================
// Z-Layer 1.8 & Z-Layer 2 & Z-Layer 3.4:
// Typography Interweaving / Text-Behind-Subject + 2.5D 陀螺仪视差排版交织！
//   Z1.8 后景高定大字标题穿插（ANGEWOMON / CELESTIAL / REGENERATE）
//   Z2   人物后方巨幅电量填充车速（随陀螺仪 Roll/Pitch 双轴反向视差 + 轻度动态斜切！）
//   Z3.4 人物前方镂空金线车速轮廓穿插（在银盔与羽翼交叠区穿透表层，形成海报级文字穿插！）
// ============================================================================

function drawInterwovenTypographyBack(ctx, cx, heroCy, stageW, model, pal, u, depthScale, inNav) {
  const phys = model.phys;
  const shiftX = -phys.paraX * 26 * u * depthScale;
  const shiftY = -phys.paraY * 16 * u * depthScale;
  const tx = cx + shiftX;
  const ty = heroCy - (inNav ? 42 : 56) * u + shiftY;

  const displayWord = phys.boostMix > 0.38
    ? "C E L E S T I A L"
    : (phys.regenMix > 0.35 ? "R E G E N E R A T E" : "A N G E W O M O N");
  const subWord = phys.boostMix > 0.38
    ? "OVERDRIVE // HOLY ARROW"
    : (phys.regenMix > 0.35 ? "CREST OF LIGHT // ENERGY RECLAIM" : "CREST OF LIGHT // HOLY SANCTUM");

  const wordSize = Math.min(stageW * (inNav ? 0.115 : 0.088), (inNav ? 62 : 84) * u);
  const skew = ZeewhoUtils.clamp(-phys.paraX * 0.06, -0.09, 0.09);

  // 1) 超宽杂志级镂空/半透背景大字（横向贯穿天女兽双肩与八翼背后！）
  ctx.drawText(displayWord, tx, ty, {
    size: wordSize,
    font: "din",
    weight: "heavy",
    align: "center",
    baseline: "middle",
    skew: skew,
    color: rgba(pal.roseRgb, 0.045 + phys.wingSurge * 0.04),
    strokeColor: rgba(pal.goldRgb, 0.17 + phys.wingSurge * 0.14),
    strokeWidth: Math.max(1.0, 1.4 * u),
    maxWidth: stageW * 0.96,
    skipBatteryFill: true
  });

  // 2) 细微双层视差副标题标尺线（位于大字下缘，与陀螺仪姿态同频微倾）
  const subY = ty + wordSize * 0.56;
  ctx.drawText(subWord, tx - phys.paraX * 6 * u * depthScale, subY, {
    size: Math.max(9.5, 11 * u),
    font: "din",
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: rgba(pal.goldRgb, 0.34 + phys.wingSurge * 0.22),
    skipBatteryFill: true
  });
}

function drawDepthBehindSpeed(ctx, cx, y, size, model, pal, u, depthScale) {
  const phys = model.phys;
  const speedInt = Math.max(0, Math.round(model.smoothSpeed));
  const speedStr = model.hasSpeed
    ? (model.showLeadingZeros ? String(speedInt).padStart(3, "0") : String(speedInt))
    : "--";

  // 2.5D 双轴陀螺仪反向视差：倾弯/俯仰时背景巨字向反方向滑移，与前景天女兽产生强烈立体空间剥离！
  const backShiftX = -phys.paraX * 22 * u * depthScale;
  const backShiftY = -phys.paraY * 14 * u * depthScale;
  const sx = cx + backShiftX;
  const sy = y + backShiftY;
  const digitSkew = ZeewhoUtils.clamp(-phys.paraX * 0.055, -0.08, 0.08);

  // 柔和香槟粉金背景光辉，托起巨幅字体
  ctx.drawRadialGlow(sx, sy, size * 0.96, rgba(pal.goldRgb, 0.16 + phys.boostMix * 0.18), "rgba(0,0,0,0)");

  // 极轻微雕刻深度投影
  ctx.drawText(speedStr, sx - phys.paraX * 3.5 * u, sy + 5 * u - phys.paraY * 2.5 * u, {
    size: size,
    font: "din",
    weight: "heavy",
    align: "center",
    baseline: "middle",
    monoDigits: true,
    skew: digitSkew,
    color: rgba(pal.roseRgb, 0.26),
    skipBatteryFill: true
  });

  // 巨幅电量填充车速（复用 shared/speed-battery-fill.js！）
  const batFillSpec = resolveSpeedBatteryFill(model.rawData, pal.speedFill, { soc: model.soc });
  drawSpeedBatteryText(ctx, speedStr, sx, sy, {
    size: size,
    font: "din",
    weight: "heavy",
    align: "center",
    baseline: "middle",
    monoDigits: true,
    skew: digitSkew,
    color: "#FFFDF9",
    strokeColor: rgba(pal.goldRgb, 0.50),
    strokeWidth: Math.max(1.6, 2.4 * u)
  }, batFillSpec, {
    glyphHeightRatio: 0.74
  });

  // 巨字正上方精致光明徽章 + 骑行模式铭文 + 轻盈实时倾角读数（陀螺仪激活时显示！）
  const modeZh = model.modeLabel || "街道";
  const modeEn = model.modeKey === "sport" ? "SPORT" : (model.modeKey === "eco" ? "ECO" : "STREET");
  const crownY = sy - size * 0.48;
  const tiltTag = Math.abs(phys.leanDeg) >= 1.5
    ? ("  ·  " + (phys.leanDeg > 0 ? "R " : "L ") + Math.round(Math.abs(phys.leanDeg)) + "°")
    : "";
  const titleText = modeZh + " · " + modeEn + tiltTag;
  const titleW = ctx.measureText(titleText, { size: Math.max(11, 13 * u), font: "din", weight: "heavy", monoDigits: true }).width;
  drawLightCrest(ctx, sx - titleW * 0.5 - 14 * u, crownY, 6.2 * u, pal.goldBright, 0.42);
  ctx.drawText(titleText, sx + 4 * u, crownY + 0.5 * u, {
    size: Math.max(11, 13 * u),
    font: "din",
    weight: "heavy",
    align: "center",
    baseline: "middle",
    monoDigits: true,
    color: pal.goldBright
  });
}

// Z-Layer 3.4: Typography Interweaving 前景镂空轮廓穿插层！
// 在人物银盔与上翼遮挡巨幅车速的交叠区域，叠加一层极细的香槟白金镂空线框轮廓，
// 让巨幅车速呈现「实体在后、星光轮廓穿插在前」的先锋杂志视觉交织感！
function drawInterwovenSpeedFrontWireframe(ctx, cx, y, size, heroTopY, heroMidY, model, pal, u, depthScale) {
  const phys = model.phys;
  const speedInt = Math.max(0, Math.round(model.smoothSpeed));
  const speedStr = model.hasSpeed
    ? (model.showLeadingZeros ? String(speedInt).padStart(3, "0") : String(speedInt))
    : "--";

  const backShiftX = -phys.paraX * 22 * u * depthScale;
  const backShiftY = -phys.paraY * 14 * u * depthScale;
  // 极轻微的前景全息视差偏移（+2.5px 级），在陀螺仪晃动时呈现玻璃全息浮雕感而不重影！
  const sx = cx + backShiftX + phys.paraX * 3.0 * u * depthScale;
  const sy = y + backShiftY + phys.paraY * 2.0 * u * depthScale;
  const digitSkew = ZeewhoUtils.clamp(-phys.paraX * 0.055, -0.08, 0.08);

  const clipH = Math.max(16 * u, heroMidY - heroTopY);
  ctx.save();
  ctx.clipRect(cx - size * 1.4, heroTopY, size * 2.8, clipH, 0);
  ctx.drawText(speedStr, sx, sy, {
    size: size,
    font: "din",
    weight: "heavy",
    align: "center",
    baseline: "middle",
    monoDigits: true,
    skew: digitSkew,
    color: "rgba(255, 255, 255, 0)",
    strokeColor: rgba([255, 246, 226], 0.36 + phys.wingSurge * 0.16),
    strokeWidth: Math.max(1.1, 1.5 * u),
    skipBatteryFill: true
  });
  ctx.restore();
}

// ============================================================================
// Z-Layer 2.5 (后景羽翼超载光翼) & Z-Layer 3.5 (前景飞羽疾风/羽尖流光/圣光丝弧)
// 急加速 / 高功率爆发时，天女兽八翼同步绽放立体圣光能量翼与 28 根飞散发光圣羽！
// ============================================================================

const WING_ANCHORS = [
  // 左四翼（由上至下：上翼尖、上中翼尖、下中翼尖、下翼尖）
  { ox: -0.34, oy: -0.24, ang: -146, side: -1, span: 1.08 },
  { ox: -0.40, oy: -0.06, ang: -168, side: -1, span: 1.00 },
  { ox: -0.37, oy: 0.11, ang: 168, side: -1, span: 0.94 },
  { ox: -0.29, oy: 0.25, ang: 146, side: -1, span: 0.84 },
  // 右四翼（由上至下）
  { ox: 0.34, oy: -0.24, ang: -34, side: 1, span: 1.08 },
  { ox: 0.40, oy: -0.06, ang: -12, side: 1, span: 1.00 },
  { ox: 0.37, oy: 0.11, ang: 12, side: 1, span: 0.94 },
  { ox: 0.29, oy: 0.25, ang: 34, side: 1, span: 0.84 }
];

function drawDiamondSparkle(ctx, x, y, r, colorRgb, alpha) {
  if (alpha < 0.03 || r < 1.5) return;
  const rx = r * 1.15;
  const ry = r * 1.15;
  const inner = r * 0.20;
  ctx.drawRadialGlow(x, y, r * 2.2, rgba(colorRgb, alpha * 0.52), "rgba(0,0,0,0)");
  ctx.beginPath();
  ctx.moveTo(x, y - ry);
  ctx.lineTo(x + inner, y - inner);
  ctx.lineTo(x + rx, y);
  ctx.lineTo(x + inner, y + inner);
  ctx.lineTo(x, y + ry);
  ctx.lineTo(x - inner, y + inner);
  ctx.lineTo(x - rx, y);
  ctx.lineTo(x - inner, y - inner);
  ctx.closePath();
  ctx.fillPath(rgba([255, 253, 249], alpha * 0.95));
}

function drawSacredFeatherGlyph(ctx, x, y, len, rotDeg, alpha, tintCol, goldCol, u) {
  if (alpha < 0.02 || len < 2) return;
  const w = len * 0.30;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotDeg);
  ctx.setAlpha(alpha);

  // 1) 外层梦幻玫瑰金柔光羽晕
  ctx.beginPath();
  ctx.moveTo(-len * 0.56, 0);
  ctx.quadTo(-len * 0.06, -w * 1.65, len * 0.58, -w * 0.08);
  ctx.quadTo(-len * 0.04, w * 1.55, -len * 0.56, 0);
  ctx.closePath();
  ctx.fillPath(rgba(hexToRgb(tintCol), 0.38));

  // 2) 精雕微弯圣羽片（优雅双弧羽瓣 + 羽缘缺口）
  ctx.beginPath();
  ctx.moveTo(-len * 0.52, 0);
  ctx.quadTo(-len * 0.12, -w * 1.05, len * 0.54, -w * 0.14);
  ctx.quadTo(len * 0.18, w * 0.38, -len * 0.04, w * 0.66);
  ctx.lineTo(-len * 0.14, w * 0.44);
  ctx.quadTo(-len * 0.32, w * 0.58, -len * 0.52, 0);
  ctx.closePath();
  ctx.fillPath("#FFFDFB");

  // 3) 鎏金微弧羽轴中脊
  ctx.beginPath();
  ctx.moveTo(-len * 0.58, 0);
  ctx.quadTo(0, -w * 0.16, len * 0.48, -w * 0.10);
  ctx.strokePath(goldCol, Math.max(0.9, 1.3 * u), "round", "round");
  ctx.restore();
}

// 单片优雅弯弧炽天使飞羽（沿真实翼弓垂挂层叠，绝非放射尖刺！）
function drawCurvedAngelPlume(ctx, x0, y0, x1, y1, ctrlX, ctrlY, width, surge, outerRgb, midRgb, u) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  // 法线方向，用于构造丰盈微弯羽瓣
  const nx = -dy / len;
  const ny = dx / len;

  // 1) 外层梦幻柔光羽晕
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadTo(ctrlX + nx * width * 1.35, ctrlY + ny * width * 1.35, x1, y1);
  ctx.quadTo(ctrlX - nx * width * 0.95, ctrlY - ny * width * 0.95, x0, y0);
  ctx.closePath();
  ctx.fillPath(rgba(outerRgb, 0.24 * surge));

  // 2) 中层珍珠粉金流光主羽瓣
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadTo(ctrlX + nx * width * 0.82, ctrlY + ny * width * 0.82, x1, y1);
  ctx.quadTo(ctrlX - nx * width * 0.48, ctrlY - ny * width * 0.48, x0, y0);
  ctx.closePath();
  ctx.fillPath(rgba(midRgb, 0.42 * surge));

  // 3) 内层香槟白金高光羽心
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadTo(ctrlX + nx * width * 0.36, ctrlY + ny * width * 0.36, x0 + dx * 0.86, y0 + dy * 0.86);
  ctx.quadTo(ctrlX - nx * width * 0.14, ctrlY - ny * width * 0.14, x0, y0);
  ctx.closePath();
  ctx.fillPath(rgba([255, 252, 244], 0.36 * surge));

  // 4) 柔和弯弧白金羽脊
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadTo(ctrlX, ctrlY, x1, y1);
  ctx.strokePath(rgba([255, 253, 248], 0.62 * surge), Math.max(0.9, 1.4 * u), "round", "round");
}

// 绘制单侧一只完整的「高定 S 弧大天使圣光翼」（鎏金翼弓主骨 + 10 片沿翼弓层叠舒展的弧形主飞羽！）
function drawArchangelLightWing(ctx, side, imgSize, cfg, now, surge, outerRgb, midRgb, u) {
  const s = side; // +1 右翼，-1 左翼
  const flap = Math.sin(now * cfg.flapSpeed + cfg.phase) * cfg.flapAmp * surge;
  const open = 0.72 + surge * 0.36;

  // 翼弓主骨贝塞尔控制点：肩根 -> 高昂翼腕 -> 凌空翼尖
  const p0x = s * imgSize * cfg.rootX;
  const p0y = imgSize * cfg.rootY;
  const c1x = s * imgSize * cfg.archX * open;
  const c1y = imgSize * (cfg.archY - flap * 0.65) * open;
  const p2x = s * imgSize * cfg.tipX * open;
  const p2y = imgSize * (cfg.tipY - flap) * open;

  function archPoint(t) {
    const mt = 1 - t;
    return [
      mt * mt * p0x + 2 * mt * t * c1x + t * t * p2x,
      mt * mt * p0y + 2 * mt * t * c1y + t * t * p2y
    ];
  }

  // 1) 从内向外沿翼弓垂挂 10 片层叠弧形大飞羽（由内侧柔短次羽渐变到外侧修长主翼羽！）
  const count = cfg.featherCount;
  for (let i = 0; i < count; i++) {
    const t = 0.14 + (i / (count - 1)) * 0.84;
    const base = archPoint(t);
    const wave = Math.sin(now * 9.5 - i * 0.52 + cfg.phase) * 5.5 * u * surge;
    // 外侧飞羽更修长飘逸，向斜外下方优雅舒展
    const fLen = imgSize * cfg.featherLen * (0.48 + 0.62 * Math.pow(t, 0.72)) * open;
    const fanAng = ((cfg.baseAngle + t * cfg.angleSweep) * Math.PI) / 180;
    const tipX = base[0] + s * Math.cos(fanAng) * fLen;
    const tipY = base[1] + Math.sin(fanAng) * fLen + wave;
    // 自然弧弯控制点（羽片微微上扬再柔顺垂落）
    const ctrlX = base[0] + s * Math.cos(fanAng - 0.18) * fLen * 0.56;
    const ctrlY = base[1] + Math.sin(fanAng - 0.18) * fLen * 0.56 - 6 * u * surge;
    const fW = imgSize * cfg.featherWidth * (0.76 + 0.34 * t);

    drawCurvedAngelPlume(ctx, base[0], base[1], tipX, tipY, ctrlX, ctrlY, fW, surge, outerRgb, midRgb, u);

    // 精选外侧主羽尖点缀璀璨钻星
    if ((i === count - 1 || i === count - 3 || i === count - 5) && surge > 0.25) {
      drawDiamondSparkle(ctx, tipX, tipY, (4.2 + surge * 4.0) * u, i === count - 1 ? midRgb : outerRgb, 0.88 * surge);
    }
  }

  // 2) 华丽香槟鎏金翼弓主脊（双层外辉 + 细腻金边弧线，勾勒大天使羽翼骨相！）
  ctx.beginPath();
  ctx.moveTo(p0x, p0y);
  ctx.quadTo(c1x, c1y, p2x, p2y);
  ctx.strokePath(rgba(outerRgb, 0.34 * surge), Math.max(6.5, 11 * u * surge), "round", "round");
  ctx.strokePath(rgba(midRgb, 0.86 * surge), Math.max(2.2, 3.2 * u), "round", "round");
  ctx.strokePath(rgba([255, 253, 248], 0.92 * surge), Math.max(1.0, 1.4 * u), "round", "round");

  // 翼腕与翼尖宝石星芒
  const wrist = archPoint(0.55);
  drawDiamondSparkle(ctx, wrist[0], wrist[1], (5.0 + surge * 4.5) * u, midRgb, 0.90 * surge);
  drawDiamondSparkle(ctx, p2x, p2y, (6.0 + surge * 5.5) * u, [255, 248, 224], 0.95 * surge);
}

function drawWingSurgeBackFX(ctx, cx, cy, imgSize, now, phys, pal, u, depthScale) {
  const surge = phys.wingSurge;
  if (surge < 0.05) return;

  const coreY = cy - imgSize * 0.06;
  const lavRgb = [198, 146, 255];

  ctx.save();
  ctx.translate(cx, coreY);

  // 1) 背后光明圣域深邃多层柔辉（粉金 + 紫罗兰幻彩）
  ctx.drawRadialGlow(0, 0, imgSize * (0.66 + surge * 0.28), rgba(pal.roseRgb, 0.28 * surge), "rgba(0,0,0,0)");
  ctx.drawRadialGlow(0, 0, imgSize * (0.48 + surge * 0.22), rgba(lavRgb, 0.18 * surge), "rgba(0,0,0,0)");
  ctx.drawRadialGlow(0, 0, imgSize * (0.30 + surge * 0.14), rgba(pal.goldRgb, 0.34 * surge), "rgba(0,0,0,0)");

  // 2) 华丽旋转圣域魔法星环曼陀罗（双层反向旋转精细金纹环 + 24 枚星芒刻度）
  const haloR1 = imgSize * (0.33 + surge * 0.11);
  const haloR2 = imgSize * (0.41 + surge * 0.14);
  ctx.save();
  ctx.rotate(now * (14 + surge * 26));
  ctx.strokeCircle(0, 0, haloR1, rgba(pal.goldRgb, 0.38 * surge), Math.max(1.2, 1.8 * u));
  ctx.beginPath();
  ctx.pathArc(0, 0, haloR1 * 0.92, 0, 360);
  ctx.strokePath(rgba(pal.roseRgb, 0.30 * surge), Math.max(1.0, 1.3 * u), "round", "round", [8 * u, 7 * u]);
  for (let t = 0; t < 24; t++) {
    const a = (t / 24) * Math.PI * 2;
    const isMajor = t % 3 === 0;
    const r0 = haloR1 * (isMajor ? 0.86 : 0.94);
    const r1 = haloR1 * (isMajor ? 1.10 : 1.04);
    ctx.drawLine(
      Math.cos(a) * r0, Math.sin(a) * r0,
      Math.cos(a) * r1, Math.sin(a) * r1,
      rgba(isMajor ? pal.goldRgb : pal.roseRgb, (isMajor ? 0.56 : 0.30) * surge),
      Math.max(1.0, (isMajor ? 1.8 : 1.1) * u),
      "round"
    );
  }
  ctx.restore();

  ctx.save();
  ctx.rotate(-now * (9 + surge * 18));
  ctx.beginPath();
  ctx.pathArc(0, 0, haloR2, 0, 360);
  ctx.strokePath(rgba(pal.goldRgb, 0.24 * surge), Math.max(1.0, 1.4 * u), "round", "round", [16 * u, 10 * u, 3 * u, 10 * u]);
  ctx.restore();

  // 3) 三对（六翼）高定弧形炽天使圣光翼：
  //    凌空高拱上主翼 + 丰盈粉金中翼 + 紫金流光下护翼，优雅环抱巨幅车速并避让左右遥测读数！
  const upperWing = {
    rootX: 0.11, rootY: -0.06,
    archX: 0.38, archY: -0.50,
    tipX: 0.66,  tipY: -0.34,
    featherCount: 10,
    featherLen: 0.30,
    featherWidth: 0.040,
    baseAngle: 24,
    angleSweep: -46,
    flapSpeed: 6.4,
    flapAmp: 0.045,
    phase: 0.0
  };
  const midWing = {
    rootX: 0.12, rootY: 0.00,
    archX: 0.42, archY: -0.14,
    tipX: 0.65,  tipY: -0.04,
    featherCount: 8,
    featherLen: 0.25,
    featherWidth: 0.036,
    baseAngle: 34,
    angleSweep: -36,
    flapSpeed: 6.0,
    flapAmp: 0.038,
    phase: 0.85
  };
  const lowerWing = {
    rootX: 0.12, rootY: 0.07,
    archX: 0.38, archY: 0.08,
    tipX: 0.58,  tipY: 0.25,
    featherCount: 7,
    featherLen: 0.23,
    featherWidth: 0.034,
    baseAngle: 48,
    angleSweep: -26,
    flapSpeed: 5.5,
    flapAmp: 0.032,
    phase: 1.7
  };

  for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
    const side = sideIdx === 0 ? 1 : -1;
    // 由下至上叠绘三对圣光翼，层次丰满如剧场版炽天使降临！
    drawArchangelLightWing(ctx, side, imgSize, lowerWing, now, surge, lavRgb, pal.roseRgb, u);
    drawArchangelLightWing(ctx, side, imgSize, midWing, now, surge, pal.roseRgb, [255, 206, 232], u);
    drawArchangelLightWing(ctx, side, imgSize, upperWing, now, surge, pal.roseRgb, pal.goldRgb, u);
  }

  // 4) 2 道脉动玫瑰金圣域音爆光环
  for (let k = 0; k < 2; k++) {
    const p = (phys.wingBurstPhase * 0.72 + k * 0.5) % 1;
    const rx = imgSize * (0.24 + p * 0.60) * (0.85 + depthScale * 0.15);
    const ry = rx * 0.50;
    const a = Math.sin(p * Math.PI) * (1 - p * 0.42) * 0.40 * surge;
    if (a > 0.02) {
      ctx.save();
      ctx.scale(1, ry / rx);
      ctx.strokeCircle(0, 0, rx, rgba(k === 0 ? pal.roseRgb : pal.goldRgb, a), Math.max(1.4, (3.0 - p * 1.8) * u));
      ctx.restore();
    }
  }

  ctx.restore();
}

function updateAndDrawWingSurgeFrontFX(ctx, cx, cy, imgSize, maxX, dt, now, phys, state, pal, u, depthScale) {
  const surge = phys.wingSurge;
  const coreY = cy - imgSize * 0.06;

  // --- 1) 维护 42 根多层次物理发光圣羽粒子池（急加速时从八翼漫天绽放！）---
  if (!state.wingFeathers) state.wingFeathers = [];
  const pool = state.wingFeathers;
  const maxFeathers = 42;

  for (let i = pool.length - 1; i >= 0; i--) {
    const f = pool[i];
    f.age += dt;
    if (f.age >= f.life) {
      pool.splice(i, 1);
      continue;
    }
    const drag = Math.exp(-1.05 * dt);
    f.vx *= drag;
    f.vy = f.vy * drag + f.lift * dt;
    // 柔美风涡微摆动，让飞羽像在圣光气流中翩翩旋舞
    f.x += (f.vx + Math.sin(now * 5.2 + f.seed) * 18 * u) * dt;
    f.y += (f.vy + Math.cos(now * 4.6 + f.seed) * 12 * u) * dt;
    f.rot += f.spin * dt;
  }

  const spawnRate = surge > 0.12 ? (18 + surge * 58) : (phys.speedRatio > 0.25 ? 1.1 : 0);
  state.featherSpawnAcc = (state.featherSpawnAcc || 0) + spawnRate * dt;
  let seq = state.featherSeq || 0;
  while (state.featherSpawnAcc >= 1 && pool.length < maxFeathers) {
    state.featherSpawnAcc -= 1;
    seq = (seq + 1) % 997;
    const wa = WING_ANCHORS[seq % WING_ANCHORS.length];
    const h1 = ((seq * 37) % 100) / 100;
    const h2 = ((seq * 73 + 19) % 100) / 100;
    const h3 = ((seq * 53 + 41) % 100) / 100;
    const rad = ((wa.ang + (h1 - 0.5) * 38) * Math.PI) / 180;
    const spd = imgSize * (0.42 + h2 * 0.62) * (0.55 + surge * 0.95);
    const startR = 0.68 + h3 * 0.40;
    pool.push({
      x: cx + wa.ox * imgSize * startR,
      y: coreY + wa.oy * imgSize * startR,
      vx: Math.cos(rad) * spd + phys.bankNorm * 45 * u,
      vy: Math.sin(rad) * spd - (16 + surge * 28) * u,
      lift: (-22 + (h1 - 0.5) * 36) * u,
      rot: wa.ang + (h2 - 0.5) * 50,
      spin: (h3 - 0.5) * (160 + surge * 210),
      len: (13 + h2 * 18) * u * (0.85 + surge * 0.42),
      age: 0,
      life: 0.70 + h1 * 0.72,
      warm: seq % 2 === 0,
      seed: seq * 1.7
    });
  }
  state.featherSeq = seq;

  // --- 2) 急加速华丽前景特效：双螺旋圣光流云飘带 + 翼缘星尘钻芒 + 神圣弓箭光环瞄准耀斑 ---
  if (surge >= 0.08) {
    // 2a) 4 条双螺旋优雅圣光气流丝带（从上下翼缘旋出，粉金双丝交织飘荡！）
    const ribbons = [
      { side: -1, yOff: -0.20, dirY: -0.26, phase: 0.0 },
      { side: 1,  yOff: -0.20, dirY: -0.26, phase: 1.4 },
      { side: -1, yOff: 0.14,  dirY: 0.22,  phase: 2.7 },
      { side: 1,  yOff: 0.14,  dirY: 0.22,  phase: 4.1 }
    ];
    for (let ri = 0; ri < ribbons.length; ri++) {
      const rb = ribbons[ri];
      const segs = 12;
      const sx = cx + rb.side * imgSize * 0.24;
      const sy = coreY + rb.yOff * imgSize;
      const spanX = imgSize * (0.34 + surge * 0.26);

      // 丝带 A（玫瑰粉光带）+ 丝带 B（香槟鎏金伴丝，相位错开形成双螺旋缠绕！）
      for (let strand = 0; strand < 2; strand++) {
        const isGold = strand === 1;
        ctx.beginPath();
        let prevX = sx;
        let prevY = sy;
        for (let k = 0; k <= segs; k++) {
          const t = k / segs;
          const rawX = sx + rb.side * spanX * t;
          const px = Math.min(maxX, rawX);
          const arch = Math.sin(t * Math.PI) * (16 + surge * 20) * u;
          const helix = Math.sin(t * 7.8 - now * (9.5 + surge * 6) + rb.phase + (isGold ? Math.PI : 0)) * (8 + t * 14) * u * surge;
          const py = sy + rb.dirY * imgSize * t * 0.68 - arch * (rb.yOff < 0 ? 1 : -0.6) + helix;
          if (k === 0) {
            ctx.moveTo(px, py);
          } else {
            ctx.quadTo(prevX, prevY, (prevX + px) * 0.5, (prevY + py) * 0.5);
          }
          prevX = px;
          prevY = py;
          // 在丝带波峰点缀精致 4 角星芒钻光！
          if (!isGold && (k === 5 || k === 9) && px < maxX - 8 * u && surge > 0.25) {
            drawDiamondSparkle(ctx, px, py, (4.0 + surge * 3.5) * u, k === 5 ? pal.goldRgb : pal.roseRgb, 0.85 * surge);
          }
        }
        ctx.lineTo(prevX, prevY);
        if (!isGold) {
          ctx.strokePath(rgba(pal.roseRgb, 0.26 * surge), Math.max(5.0, 9.5 * u * surge), "round", "round");
          ctx.strokePath(rgba(pal.roseRgb, 0.76 * surge), Math.max(1.6, 2.5 * u), "round", "round");
        } else {
          ctx.strokePath(rgba(pal.goldRgb, 0.72 * surge), Math.max(1.2, 2.0 * u), "round", "round");
          ctx.strokePath(rgba([255, 253, 248], 0.82 * surge), Math.max(0.8, 1.1 * u), "round", "round");
        }
      }
    }

    // 2b) 沿着八翼轮廓闪烁的 12 颗高定圣光星芒钻点
    for (let i = 0; i < WING_ANCHORS.length; i++) {
      const wa = WING_ANCHORS[i];
      const twinkle = 0.45 + 0.55 * Math.sin(now * (7.5 + i * 1.1) + i * 2.3);
      const sx = cx + wa.ox * imgSize * (0.86 + 0.08 * Math.sin(now * 6 + i));
      const sy = coreY + wa.oy * imgSize * (0.86 + 0.08 * Math.cos(now * 5 + i));
      if (sx < maxX - 6 * u) {
        drawDiamondSparkle(ctx, sx, sy, (4.5 + surge * 5.2) * u * twinkle, i % 2 === 0 ? pal.goldRgb : pal.roseRgb, 0.88 * surge * twinkle);
      }
    }

    // 2c) 神圣弓箭三环魔法瞄准光晕 + 电影级横置星芒炫光（急加速峰值时点燃箭尖！）
    if (surge > 0.34) {
      const flareA = ZeewhoUtils.clamp((surge - 0.34) / 0.66, 0, 1);
      const fx = Math.min(maxX - 24 * u, cx + imgSize * (phys.boostMix > 0.35 ? 0.34 : 0.0));
      const fy = coreY - imgSize * (phys.boostMix > 0.35 ? 0.09 : 0.16);
      const fw = imgSize * (0.48 + flareA * 0.42) * depthScale;

      // 箭尖旋转双椭圆魔法光环
      if (phys.boostMix > 0.35) {
        for (let rIdx = 0; rIdx < 2; rIdx++) {
          ctx.save();
          ctx.translate(fx - rIdx * 24 * u, fy);
          ctx.scale(0.36, 1.0);
          ctx.rotate(now * (rIdx === 0 ? 48 : -36));
          const rr = (26 + rIdx * 14 + flareA * 10) * u;
          ctx.strokeCircle(0, 0, rr, rgba(rIdx === 0 ? pal.goldRgb : pal.roseRgb, 0.62 * flareA), Math.max(1.4, 2.2 * u));
          ctx.restore();
        }
      }

      // 宽银幕电影感玫瑰金/星白横置眩光
      ctx.fillLinearGradient(
        fx - fw * 0.5, fy - 2.6 * u, fw, 5.2 * u,
        fx - fw * 0.5, fy, fx + fw * 0.5, fy,
        ["rgba(255,114,182,0)", rgba(pal.roseRgb, 0.58 * flareA), rgba([255, 254, 248], 0.94 * flareA), rgba(pal.goldRgb, 0.58 * flareA), "rgba(245,202,120,0)"]
      );
      drawLightCrest(ctx, fx, fy, (11 + flareA * 7) * u, pal.goldBright, 0.62 * flareA);
    }
  }

  // --- 3) 绘制 42 根漫天飞散发光圣羽 + 鎏金流星尾迹 ---
  for (let i = 0; i < pool.length; i++) {
    const f = pool[i];
    if (f.x > maxX) continue;
    const p = f.age / f.life;
    const env = Math.sin(Math.min(1, p * 4) * Math.PI * 0.5) * (1 - p);
    const alpha = ZeewhoUtils.clamp(env * (0.46 + surge * 0.54), 0, 0.98);
    if (alpha < 0.02) continue;

    if (surge > 0.16) {
      const tx = f.x - f.vx * 0.055;
      const ty = f.y - f.vy * 0.055;
      ctx.drawLine(tx, ty, f.x, f.y, rgba(f.warm ? pal.goldRgb : pal.roseRgb, alpha * 0.54), Math.max(1.2, 2.2 * u), "round");
    }
    drawSacredFeatherGlyph(ctx, f.x, f.y, f.len * (1 - p * 0.22), f.rot, alpha, f.warm ? pal.gold : pal.rose, pal.goldBright, u);
  }
}

// ============================================================================
// Z-Layer 3.6: 无限火力极速拉弓连射引擎（攻速随车速狂飙 + 动态绷弦震颤 + 神圣光箭弹幕）
// 锚点均对齐 angewomon-arrow.png 归一化中心坐标（中心为 0,0，半边长为 0.5）
// ============================================================================

const BOW_ANCHORS = {
  topTipX: 0.085,
  topTipY: -0.415,
  botTipX: 0.118,
  botTipY: 0.135,
  restMidX: 0.056,
  restMidY: -0.142,
  pullHandX: -0.072,
  pullHandY: -0.146,
  gripX: 0.220,
  gripY: -0.182,
  muzzleX: 0.365,
  muzzleY: -0.200,
  tipX: 0.445,
  tipY: -0.212,
  baseAngleRad: -0.131 // 约 -7.5°，严格贴合立绘箭杆仰角
};

function transformBowLocalPoint(lx, ly, cx, cy, size, rotDeg, sx, sy) {
  const px = lx * size * sx;
  const py = ly * size * sy;
  const rad = (rotDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    x: cx + px * cos - py * sin,
    y: cy + px * sin + py * cos
  };
}

function spawnRapidBowVolley(state, originX, originY, baseAngleRad, frenzy, u, arrowSize) {
  if (!state.bowShots) state.bowShots = [];
  if (!state.bowRings) state.bowRings = [];

  const shots = state.bowShots;
  const rings = state.bowRings;
  let seq = ((state.bowShotSeq || 0) + 1) % 9973;
  state.bowShotSeq = seq;

  // 放弦瞬间 3D 椭圆音爆冲击环（上限 12 个）
  if (rings.length >= 12) rings.shift();
  rings.push({
    x: originX,
    y: originY,
    angle: baseAngleRad,
    age: 0,
    life: 0.22 - Math.min(0.08, frenzy * 0.06),
    r0: (11 + frenzy * 7) * u,
    r1: (44 + frenzy * 30) * u,
    frost: frenzy > 0.72 && (seq % 2 === 0)
  });

  // 寒冰 Q「游侠的专注」式多箭连发：低速单箭 -> 中速 2~3 连珠 -> 高速 4~5 箭密集箭雨
  let count = 1;
  if (frenzy >= 0.78) {
    count = (seq % 3 === 0) ? 5 : 4;
  } else if (frenzy >= 0.50) {
    count = 3;
  } else if (frenzy >= 0.26) {
    count = 2;
  }

  const maxShots = 56;
  const perpX = -Math.sin(baseAngleRad);
  const perpY = Math.cos(baseAngleRad);
  const fwdX = Math.cos(baseAngleRad);
  const fwdY = Math.sin(baseAngleRad);

  for (let i = 0; i < count; i++) {
    if (shots.length >= maxShots) shots.shift();
    const lane = count === 1 ? 0 : (i - (count - 1) * 0.5);
    const h1 = (((seq * 37 + i * 53) % 100) / 100) - 0.5;
    const h2 = ((seq * 71 + i * 29) % 100) / 100;
    const spreadRad = lane * (0.044 + frenzy * 0.022) + h1 * (0.014 + frenzy * 0.012);
    const ang = baseAngleRad + spreadRad;
    // 修长神圣长箭破空飞射，精准轰击右侧暗黑 Boss！
    const speedPx = (560 + frenzy * 440 + (Math.abs(lane) < 0.26 ? 70 : 0) + h2 * 70) * u;
    const latOff = lane * (11 + frenzy * 5.5) * u + h1 * 4.0 * u;
    const backOff = Math.abs(lane) * (18 + frenzy * 8) * u;
    const isMain = (Math.abs(lane) < 0.26);
    const isFrostAccent = frenzy > 0.62 && !isMain && ((seq + i) % 2 === 0);

    shots.push({
      x: originX + perpX * latOff - fwdX * backOff,
      y: originY + perpY * latOff - fwdY * backOff,
      vx: Math.cos(ang) * speedPx,
      vy: Math.sin(ang) * speedPx,
      angle: ang,
      // 超修长光箭箭身与锋利长矛式箭簇（彻底告别短小箭头！）
      len: (isMain ? 182 : 138) * u + frenzy * (isMain ? 68 : 48) * u,
      thick: (isMain ? 5.6 : 3.6) * u,
      headLen: (isMain ? 48 : 34) * u,
      headW: (isMain ? 11.4 : 7.6) * u,
      age: 0,
      life: 1.05 + h2 * 0.14,
      isMain: isMain,
      isFrost: isFrostAccent,
      warm: (seq + i) % 2 === 0
    });
  }
}

function drawHolyArrowProjectile(ctx, s, pal, u, alpha) {
  if (alpha <= 0.02) return;
  const glowRgb = s.isFrost ? [116, 226, 255] : (s.isMain ? pal.roseRgb : (s.warm ? pal.goldRgb : pal.roseRgb));
  const accentRgb = s.isFrost ? [210, 248, 255] : (s.isMain ? pal.goldRgb : pal.roseRgb);

  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate((s.angle * 180) / Math.PI);

  // 1) 超修长高能光箭长杆与破空尾焰（贯穿式极光长杆 + 炽白光芯）
  const tailLen = s.len;
  ctx.fillLinearGradient(
    -tailLen, -s.thick * 1.9, tailLen, s.thick * 3.8,
    -tailLen, 0, 0, 0,
    [rgba(glowRgb, 0), rgba(glowRgb, 0.34 * alpha), rgba(accentRgb, 0.72 * alpha)],
    [0, 0.45, 1]
  );
  ctx.fillLinearGradient(
    -tailLen * 0.94, -s.thick * 0.62, tailLen * 0.94, s.thick * 1.24,
    -tailLen * 0.94, 0, 0, 0,
    [rgba(accentRgb, 0), rgba(accentRgb, 0.86 * alpha), rgba([255, 255, 255], 0.98 * alpha)],
    [0, 0.35, 1]
  );
  ctx.drawLine(-tailLen * 0.84, 0, s.headLen * 0.45, 0, rgba([255, 255, 255], 0.98 * alpha), Math.max(1.8, s.thick * 0.46), "round");

  // 2) 主神圣光箭随身携带双道破空小金环（复刻神圣长箭标志特征！）
  if (s.isMain) {
    for (let r = 0; r < 2; r++) {
      ctx.save();
      ctx.translate(-s.headLen * (0.28 + r * 0.56), 0);
      ctx.scale(0.30, 1.0);
      ctx.strokeCircle(0, 0, s.headW * (1.35 - r * 0.24), rgba(r === 0 ? pal.goldRgb : pal.roseRgb, (0.86 - r * 0.22) * alpha), Math.max(1.5, 2.2 * u));
      ctx.restore();
    }
  }

  // 3) 超修长锋利神圣菱形长矛箭簇（4:1 锐利光刃 + 炽白实体箭尖）
  const hl = s.headLen;
  const hw = s.headW;
  ctx.drawRadialGlow(hl * 0.22, 0, hw * 2.4, rgba(glowRgb, 0.58 * alpha), "rgba(0,0,0,0)");
  ctx.beginPath();
  ctx.moveTo(hl * 0.92, 0);
  ctx.lineTo(-hl * 0.28, -hw);
  ctx.lineTo(-hl * 0.06, 0);
  ctx.lineTo(-hl * 0.28, hw);
  ctx.closePath();
  ctx.fillPath(rgba(glowRgb, 0.94 * alpha));

  ctx.beginPath();
  ctx.moveTo(hl * 0.82, 0);
  ctx.lineTo(-hl * 0.16, -hw * 0.52);
  ctx.lineTo(-hl * 0.02, 0);
  ctx.lineTo(-hl * 0.16, hw * 0.52);
  ctx.closePath();
  ctx.fillPath(rgba([255, 254, 250], 0.99 * alpha));

  // 4) 修长箭尾三层光羽 V 翼
  const fx = -tailLen * 0.70;
  const fw = hw * 0.95;
  ctx.drawLine(fx + 22 * u, 0, fx - 12 * u, -fw, rgba(accentRgb, 0.84 * alpha), Math.max(1.5, 2.2 * u), "round");
  ctx.drawLine(fx + 22 * u, 0, fx - 12 * u, fw, rgba(accentRgb, 0.84 * alpha), Math.max(1.5, 2.2 * u), "round");
  ctx.drawLine(fx + 8 * u, 0, fx - 24 * u, -fw * 0.82, rgba(glowRgb, 0.62 * alpha), Math.max(1.2, 1.7 * u), "round");
  ctx.drawLine(fx + 8 * u, 0, fx - 24 * u, fw * 0.82, rgba(glowRgb, 0.62 * alpha), Math.max(1.2, 1.7 * u), "round");

  ctx.restore();
}

// ============================================================================
// Z-Layer 3.7: 右侧暗黑数码 Boss + 受击光爆 + 实时功率暴击跳字系统
// ============================================================================

function triggerBossHit(state, hitX, hitY, shot, model, u) {
  if (!state.bossImpacts) state.bossImpacts = [];
  if (!state.critPopups) state.critPopups = [];
  let seq = ((state.critSeq || 0) + 1) % 9973;
  state.critSeq = seq;

  // 1) Boss 受击状态、击退震颤与掉血逻辑（空血炸裂后秒刷下一只暗黑魔影）
  state.bossHitFlash = 1.0;
  state.bossKnockX = Math.min(18 * u, (state.bossKnockX || 0) + (shot.isMain ? 10 : 6) * u);
  state.bossShakePhase = (state.bossShakePhase || 0) + 2.3;
  state.bossCritPulse = 1.0;

  const rawCritPower = model.hasPower
    ? Math.max(0, Math.round(Math.abs(model.smoothPower)))
    : Math.max(120, Math.round(model.smoothSpeed * 42));
  const critVal = rawCritPower > 0 ? rawCritPower : Math.max(120, Math.round(model.smoothSpeed * 38));
  const isMegaCrit = shot.isMain || critVal >= 2600 || (model.phys.bowFrenzy >= 0.68);
  // 血量按实时功率动态削减：46 km/h 巡航稳打约 25s，86 km/h 满功率狂暴 2~4 秒爆发 KO 并进入 8 秒清爽胜利期！
  const maxHp = state.bossMaxHp || 120000;
  const dmg = Math.max(260, critVal * (shot.isMain ? 0.52 : 0.28));
  let hp = (state.bossHp != null ? state.bossHp : maxHp) - dmg;
  if (hp <= 0) {
    state.bossKoCount = (state.bossKoCount || 0) + 1;
    state.bossRespawnFlash = 1.0;
    state.bossKoBannerFx = 1.0;
    state.bossPresent = false;
    state.bossLingerTimer = 0;
    state.bossCooldownTimer = 8.0; // 战后 8 秒清爽期，之后达速再次裂隙降临！
    hp = 0;
  }
  state.bossHp = hp;

  // 2) 受击十字圣光爆裂特效（上限 16 个）
  const impacts = state.bossImpacts;
  if (impacts.length >= 16) impacts.shift();
  impacts.push({
    x: hitX,
    y: hitY,
    age: 0,
    life: 0.24,
    r: (shot.isMain ? 28 : 19) * u,
    rot: ((seq * 47) % 180) - 90,
    frost: shot.isFrost,
    mega: isMegaCrit
  });

  // 3) 游戏式暴击伤害飘字（节流限池 + 清爽散开，绝不糊脸盖住暗影魔王！）
  const popups = state.critPopups;
  const nowSec = (model.now != null ? model.now : 0);
  const minPopupGap = model.phys.bowFrenzy >= 0.6 ? 0.095 : 0.14;
  if (shot.isMain || (nowSec - (state.lastCritPopupAt || 0)) >= minPopupGap) {
    state.lastCritPopupAt = nowSec;
    if (popups.length >= 8) popups.shift();
    const laneIdx = seq % 5;
    const h1 = (((seq * 37) % 100) / 100) - 0.5;
    const h2 = (((seq * 73 + 17) % 100) / 100) - 0.5;
    const dispVal = shot.isMain ? critVal : Math.max(1, Math.round(critVal * (0.97 + (h2 + 0.5) * 0.06)));
    // 轮换落点扇区，避免多条暴击字堆叠在一起
    const slotOffX = (laneIdx - 2) * 26 * u + h1 * 12 * u;
    const slotOffY = ((laneIdx % 2 === 0) ? -22 : 8) * u + h2 * 14 * u;
    popups.push({
      x: hitX - 18 * u + slotOffX,
      y: hitY + slotOffY,
      vx: (-48 + (laneIdx - 2) * 18) * u,
      vy: (-86 - (laneIdx % 3) * 24) * u,
      text: dispVal + "!",
      age: 0,
      life: isMegaCrit ? 0.50 : 0.42,
      mega: isMegaCrit,
      frost: shot.isFrost
    });
  }
}

function drawDarkBossEnemy(ctx, bossX, bossY, bossR, dt, now, model, state, pal, u) {
  // 平滑衰减受击闪光、击退、暗影降临裂隙与重生冲击波
  state.bossHitFlash = ZeewhoUtils.damp(state.bossHitFlash || 0, 0, 15, dt);
  state.bossKnockX = ZeewhoUtils.damp(state.bossKnockX || 0, 0, 14, dt);
  state.bossRespawnFlash = ZeewhoUtils.damp(state.bossRespawnFlash || 0, 0, 4.2, dt);
  state.bossKoBannerFx = ZeewhoUtils.damp(state.bossKoBannerFx || 0, 0, 2.4, dt);
  state.bossPortalFx = ZeewhoUtils.damp(state.bossPortalFx || 0, 0, 3.2, dt);
  state.bossCritPulse = ZeewhoUtils.damp(state.bossCritPulse || 0, 0, 9.0, dt);

  const appear = ZeewhoUtils.smoothstep(ZeewhoUtils.clamp(state.bossAppearMix || 0, 0, 1));
  const koFx = state.bossKoBannerFx || 0;
  if (appear <= 0.02 && koFx <= 0.03) return;

  const hit = state.bossHitFlash;
  const knock = state.bossKnockX;
  const respawn = state.bossRespawnFlash;
  const portal = state.bossPortalFx;
  const hover = Math.sin(now * 2.8) * 5.5 * u;
  const shakeY = hit > 0.04 ? Math.sin(now * 88 + (state.bossShakePhase || 0)) * hit * 7.5 * u : 0;
  // 降临入场：从右侧暗影裂隙滑入并放大现身！
  const enterOffX = (1 - appear) * 48 * u;
  const enterScale = ZeewhoUtils.lerp(0.68, 1.0, appear);
  const cx = bossX + knock + enterOffX;
  const cy = bossY + hover + shakeY;
  const r = bossR;
  const spriteSz = r * 3.15 * enterScale;

  const hpMax = state.bossMaxHp || 24000;
  const hpNow = state.bossHp != null ? state.bossHp : hpMax;
  const hpRatio = ZeewhoUtils.clamp(hpNow / hpMax, 0, 1);
  state.bossHpDisplay = ZeewhoUtils.damp(state.bossHpDisplay != null ? state.bossHpDisplay : hpRatio, hpRatio, 12, dt);
  const hpLag = ZeewhoUtils.damp(state.bossHpLag != null ? state.bossHpLag : hpRatio, hpRatio, 3.6, dt);
  state.bossHpLag = hpLag;

  ctx.save();
  ctx.translate(cx, cy);

  // 1) 暗黑吸血魔兽背后猩红紫气场 + 暗影降临传送裂隙双环 + KO 重生爆裂环
  ctx.drawRadialGlow(0, 0, r * 2.05, hit > 0.25 ? rgba(pal.roseRgb, 0.36 * hit * appear) : rgba([138, 28, 198], 0.30 * appear), "rgba(0,0,0,0)");
  ctx.drawRadialGlow(0, 0, r * 1.25, hit > 0.20 ? rgba([255, 236, 246], 0.42 * hit * appear) : rgba([220, 24, 78], 0.24 * appear), "rgba(0,0,0,0)");
  if (portal > 0.03) {
    const pr = r * (0.55 + (1 - portal) * 1.85);
    ctx.save();
    ctx.scale(0.56, 1.0);
    ctx.strokeCircle(0, 0, pr, rgba([224, 52, 132], portal * 0.90), Math.max(2.2, 5.0 * u * portal));
    ctx.strokeCircle(0, 0, pr * 0.78, rgba([168, 86, 255], portal * 0.78), Math.max(1.6, 3.2 * u * portal));
    ctx.restore();
  }
  if (respawn > 0.04) {
    const rr = r * (0.76 + (1 - respawn) * 1.65);
    ctx.strokeCircle(0, 0, rr, rgba([255, 78, 148], respawn * 0.88), Math.max(2, 4.5 * u * respawn));
    ctx.strokeCircle(0, 0, rr * 0.78, rgba([186, 98, 255], respawn * 0.76), Math.max(1.4, 2.8 * u * respawn));
  }

  // 2) 巨幅吸血魔兽精细日漫立绘（受击后仰 + 挤压回弹 + 残影 + 圣光受击叠亮！）
  const breathScale = 1.0 + Math.sin(now * 2.8 + 0.6) * 0.018;
  const hitRot = Math.sin(now * 2.1) * 1.5 + hit * 8.8;
  const hitSx = breathScale * (1 - hit * 0.072);
  const hitSy = breathScale * (1 + hit * 0.052);
  const respawnScale = respawn > 0.02 ? (1.0 - respawn * 0.10) : 1.0;

  if (hit > 0.20) {
    ctx.drawImage(ASSET_BOSS, 10 * u * hit, -2.5 * u * hit, spriteSz * respawnScale, spriteSz * respawnScale, {
      rotationDeg: hitRot + 5.0 * hit,
      scaleX: hitSx * 1.03,
      scaleY: hitSy,
      alpha: hit * 0.34 * appear
    });
  }

  ctx.setShadow(20 * u, hit > 0.30 ? rgba([255, 200, 230], 0.74 * hit * appear) : rgba([182, 32, 138], 0.52 * appear), 0, 0);
  ctx.drawImage(ASSET_BOSS, 0, 0, spriteSz * respawnScale, spriteSz * respawnScale, {
    rotationDeg: hitRot,
    scaleX: hitSx,
    scaleY: hitSy,
    alpha: 0.98 * appear
  });
  ctx.clearShadow();

  if (hit > 0.14) {
    ctx.drawImage(ASSET_BOSS, 0, 0, spriteSz * respawnScale, spriteSz * respawnScale, {
      rotationDeg: hitRot,
      scaleX: hitSx,
      scaleY: hitSy,
      alpha: hit * 0.68 * appear,
      additive: true
    });
  }

  // 3) 紧凑血条与 KO 计数（向左偏 46*u 落于左翼上方空区，彻底避开右上角峰值暴击与转速文字！）
  if (appear > 0.05) {
    const barW = Math.max(88 * u, r * 1.24);
    const barH = 6.8 * u;
    const barCx = -46 * u;
    const barX = barCx - barW * 0.5;
    const barY = -spriteSz * 0.46;
    ctx.fillRect(barX - 1.5 * u, barY - 1.5 * u, barW + 3 * u, barH + 3 * u, rgba([10, 5, 22], 0.90 * appear), 4 * u);
    ctx.strokeRect(barX - 1.5 * u, barY - 1.5 * u, barW + 3 * u, barH + 3 * u, rgba([255, 76, 140], 0.64 * appear), 1.0 * u, 4 * u);
    if (hpLag > 0.01) {
      ctx.fillRect(barX, barY, barW * hpLag, barH, rgba([255, 214, 130], 0.84 * appear), 3 * u);
    }
    if (state.bossHpDisplay > 0.01) {
      ctx.fillLinearGradient(
        barX, barY, barW * state.bossHpDisplay, barH,
        barX, barY, barX + barW, barY,
        [rgba([230, 28, 93], appear), rgba([255, 92, 168], appear), rgba([184, 75, 255], appear)],
        [0, 0.55, 1],
        3 * u
      );
    }
    const koCount = state.bossKoCount || 0;
    const bossTitle = koCount > 0 ? ("吸血魔兽 · KO " + koCount) : "吸血魔兽 · BOSS";
    ctx.drawText(bossTitle, barCx, barY - 11 * u, {
      size: Math.max(10, 11 * u), font: "din", weight: "heavy", align: "center", baseline: "middle", monoDigits: true,
      color: hit > 0.35 ? rgba([255, 255, 255], appear) : rgba([255, 164, 204], appear)
    });
  }

  // 4) KO 击杀瞬间金色净光弹幕字（吸血魔兽炸散消退时短暂闪耀「KO!」）
  if (koFx > 0.04) {
    const koScale = 0.85 + (1 - koFx) * 0.42;
    const koY = -r * 0.25 - (1 - koFx) * 28 * u;
    ctx.setShadow(14 * u, rgba([255, 92, 168], 0.85 * koFx), 0, 0);
    ctx.drawText("KO!", 0, koY, {
      size: 36 * u * koScale, font: "din", weight: "heavy", align: "center", baseline: "middle", skew: -0.12,
      color: rgba([255, 232, 132], Math.min(1, koFx * 1.4))
    });
    ctx.clearShadow();
  }

  ctx.restore();

  // 8) 绘制所有受击十字光爆裂纹与火花
  const impacts = state.bossImpacts || [];
  for (let i = impacts.length - 1; i >= 0; i--) {
    const im = impacts[i];
    im.age += dt;
    if (im.age >= im.life) {
      impacts.splice(i, 1);
      continue;
    }
    const p = im.age / im.life;
    const ease = 1 - Math.pow(1 - p, 2.2);
    const a = (1 - p) * 0.95;
    const colRgb = im.frost ? [136, 232, 255] : (im.mega ? [255, 206, 96] : pal.roseRgb);
    const rr = im.r * (0.45 + ease * 1.15);

    ctx.save();
    ctx.translate(im.x, im.y);
    ctx.rotate(im.rot);
    ctx.drawRadialGlow(0, 0, rr * 1.15, rgba(colRgb, 0.58 * a), "rgba(0,0,0,0)");
    ctx.strokeCircle(0, 0, rr * 0.78, rgba(colRgb, 0.85 * a), Math.max(1.4, (2.8 - p * 1.6) * u));
    // 十字受击裂痕光刃
    ctx.drawLine(-rr * 1.25, 0, rr * 1.25, 0, rgba([255, 255, 255], a), Math.max(1.5, (3.2 - p * 1.8) * u), "round");
    ctx.drawLine(0, -rr * 0.95, 0, rr * 0.95, rgba(colRgb, a), Math.max(1.2, (2.4 - p * 1.4) * u), "round");
    ctx.restore();
  }
}

function updateAndDrawCritPopups(ctx, dt, state, pal, u) {
  const popups = state.critPopups || [];
  for (let i = popups.length - 1; i >= 0; i--) {
    const p = popups[i];
    p.age += dt;
    if (p.age >= p.life) {
      popups.splice(i, 1);
      continue;
    }
    const drag = Math.exp(-3.2 * dt);
    p.vx *= drag;
    p.vy *= drag;
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    const t = p.age / p.life;
    // 弹出弹性缩放（前 14% 极速弹大 1.38x -> 稳落 1.0x）
    const popScale = t < 0.14
      ? ZeewhoUtils.lerp(0.72, 1.36, t / 0.14)
      : (t < 0.28 ? ZeewhoUtils.lerp(1.36, 1.0, (t - 0.14) / 0.14) : 1.0);
    const alpha = t < 0.08 ? (t / 0.08) : (t > 0.62 ? ZeewhoUtils.clamp(1 - (t - 0.62) / 0.38, 0, 1) : 1);
    if (alpha <= 0.02) continue;

    const baseSz = (p.mega ? 22 : 16) * u * popScale;
    const fillCol = p.frost
      ? rgba([146, 238, 255], alpha)
      : (p.mega ? rgba([255, 212, 84], alpha) : rgba([255, 118, 178], alpha));
    const glowCol = p.frost
      ? rgba([64, 198, 255], 0.72 * alpha)
      : (p.mega ? rgba([255, 48, 88], 0.85 * alpha) : rgba([255, 62, 146], 0.68 * alpha));

    ctx.save();
    // 深色描边底衬，保证暴击数字在任何流光之上 100% 锐利！
    ctx.setShadow(8 * u, glowCol, 0, 0);
    ctx.drawText(p.text, p.x + 1.5 * u, p.y + 1.5 * u, {
      size: baseSz, font: "din", weight: "heavy", align: "center", baseline: "middle", monoDigits: true,
      skew: -0.10, color: rgba([14, 4, 24], 0.88 * alpha)
    });
    ctx.drawText(p.text, p.x, p.y, {
      size: baseSz, font: "din", weight: "heavy", align: "center", baseline: "middle", monoDigits: true,
      skew: -0.10, color: fillCol
    });
    ctx.clearShadow();
    ctx.restore();
  }
}

function updateAndDrawRapidBowFX(ctx, pose, bossTarget, fxMaxX, safeRight, inNav, dt, now, model, phys, state, pal, u) {
  const bowMix = phys.bowActiveMix;
  const frenzy = phys.bowFrenzy;
  const tension = phys.bowDrawTension;
  const recoil = phys.bowRecoil;
  const vib = phys.bowStringVib;
  const rotRad = (pose.rotDeg * Math.PI) / 180;
  let worldAngle = BOW_ANCHORS.baseAngleRad + rotRad;

  // 1) 在立绘精确局部空间内绘制动态紧绷/余振弓弦 + 右手蓄力光核 + 箭身充能光束
  if (bowMix > 0.08 && pose.alpha > 0.08) {
    const a = bowMix * pose.alpha;
    const sz = pose.size;
    const topX = BOW_ANCHORS.topTipX * sz;
    const topY = BOW_ANCHORS.topTipY * sz;
    const botX = BOW_ANCHORS.botTipX * sz;
    const botY = BOW_ANCHORS.botTipY * sz;

    // 拉弓蓄力越满弦越向后拉深；放弦瞬间弹回静息线并高频剧烈震颤！
    const overPull = 1.0 + frenzy * 0.24;
    const pullLerp = ZeewhoUtils.clamp(tension * overPull, 0, 1.24);
    const stringShake = Math.sin(now * (78 + frenzy * 52)) * vib * (0.044 + frenzy * 0.022) * sz;
    const midX = ZeewhoUtils.lerp(BOW_ANCHORS.restMidX * sz, BOW_ANCHORS.pullHandX * sz, pullLerp) + stringShake;
    const midY = ZeewhoUtils.lerp(BOW_ANCHORS.restMidY * sz, BOW_ANCHORS.pullHandY * sz, pullLerp) + stringShake * 0.14;
    const tipX = BOW_ANCHORS.tipX * sz;
    const tipY = BOW_ANCHORS.tipY * sz;
    const gripX = BOW_ANCHORS.gripX * sz;
    const gripY = BOW_ANCHORS.gripY * sz;

    ctx.save();
    ctx.translate(pose.cx, pose.cy);
    ctx.rotate(pose.rotDeg);
    ctx.scale(pose.sx, pose.sy);

    // 1a) 高速狂热重影弦（余振双弦残影，强化鬼畜拉弓手速感！）
    if (vib > 0.10 || frenzy > 0.45) {
      const ghostOff = (vib > 0.10 ? -stringShake * 1.15 : (tension - 0.5) * 0.045 * sz);
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.lineTo(midX + ghostOff, midY);
      ctx.lineTo(botX, botY);
      ctx.strokePath(rgba(pal.roseRgb, (0.28 + frenzy * 0.26) * a), Math.max(1.8, 3.0 * u), "round", "round");
    }

    // 1b) 主动态神圣光弦（精致双层玫瑰粉辉光 + 高亮金白弦丝）
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.lineTo(midX, midY);
    ctx.lineTo(botX, botY);
    ctx.strokePath(rgba(pal.roseRgb, (0.24 + tension * 0.30 + vib * 0.28) * a), Math.max(2.6, (3.8 + frenzy * 1.8) * u), "round", "round");
    ctx.strokePath(rgba(pal.goldRgb, (0.64 + tension * 0.30) * a), Math.max(1.1, 1.6 * u), "round", "round");
    ctx.strokePath(rgba([255, 254, 248], (0.70 + tension * 0.28) * a), Math.max(0.7, 1.0 * u), "round", "round");

    // 1c) 蓄力光箭能量束（从拉弦点沿箭身贯穿至箭尖，随拉满急剧点亮）
    const charge = ZeewhoUtils.clamp(tension * 0.92 + recoil * 0.65, 0, 1.2);
    if (charge > 0.08) {
      const boltStartX = ZeewhoUtils.lerp(gripX, midX, Math.min(1, tension * 1.15));
      const boltStartY = ZeewhoUtils.lerp(gripY, midY, Math.min(1, tension * 1.15));
      const boltEndX = tipX + recoil * 0.055 * sz;
      const boltEndY = tipY - recoil * 0.008 * sz;

      ctx.drawLine(boltStartX, boltStartY, boltEndX, boltEndY, rgba(pal.roseRgb, 0.34 * charge * a), Math.max(4.5, (7.5 + frenzy * 3.5) * u), "round");
      ctx.drawLine(boltStartX, boltStartY, boltEndX, boltEndY, rgba(pal.goldRgb, 0.76 * charge * a), Math.max(1.8, 2.8 * u), "round");
      ctx.drawLine(boltStartX, boltStartY, boltEndX, boltEndY, rgba([255, 255, 255], 0.94 * charge * a), Math.max(0.9, 1.3 * u), "round");

      // 右手捏弦蓄力星核
      const handGlowR = (10 + tension * 14 + frenzy * 8) * u;
      ctx.drawRadialGlow(midX, midY, handGlowR, rgba(pal.goldRgb, 0.62 * tension * a), "rgba(0,0,0,0)");
      drawDiamondSparkle(ctx, midX, midY, (4.2 + tension * 5.0 + frenzy * 2.5) * u, [255, 250, 232], 0.92 * tension * a);

      // 箭尖即将释放 / 放箭瞬闪十字钻芒
      const muzzleFlash = Math.max(tension * 0.72, recoil * 1.15);
      const tipGlowR = (16 + muzzleFlash * 22 + frenzy * 12) * u;
      ctx.drawRadialGlow(tipX, tipY, tipGlowR, rgba(frenzy > 0.72 ? [150, 232, 255] : pal.roseRgb, 0.56 * muzzleFlash * a), "rgba(0,0,0,0)");
      drawDiamondSparkle(ctx, tipX, tipY, (6.5 + muzzleFlash * 8.5 + frenzy * 3.5) * u, [255, 252, 242], Math.min(1, muzzleFlash * a));
    }

    ctx.restore();
  }

  // 2) 若本帧跨过放弦节点，立刻在精确世界箭尖发射口生成一簇超长神圣光箭（自动瞄准右侧 Boss！）
  const firePending = state.bowFirePending || 0;
  state.bowFirePending = 0;
  if (firePending > 0 && bowMix > 0.25 && pose.alpha > 0.20) {
    const tipWorld = transformBowLocalPoint(
      BOW_ANCHORS.muzzleX, BOW_ANCHORS.muzzleY,
      pose.cx, pose.cy, pose.size, pose.rotDeg, pose.sx, pose.sy
    );
    if (bossTarget && !inNav && state.bossPresent && (state.bossAppearMix || 0) > 0.25) {
      worldAngle = Math.atan2(bossTarget.y - tipWorld.y, bossTarget.x - tipWorld.x);
    }
    for (let k = 0; k < firePending; k++) {
      spawnRapidBowVolley(state, tipWorld.x, tipWorld.y, worldAngle, frenzy, u, pose.size);
    }
  }

  // 3) 若非导航分屏且吸血魔兽处于在场/消散过渡中，绘制巨幅吸血魔兽（否则离屏预热解码）
  if (bossTarget && !inNav && ((state.bossAppearMix || 0) > 0.02 || (state.bossKoBannerFx || 0) > 0.03)) {
    drawDarkBossEnemy(ctx, bossTarget.x, bossTarget.y, bossTarget.r, dt, now, model, state, pal, u);
  } else {
    ctx.drawImage(ASSET_BOSS, -9999, -9999, 2, 2, { alpha: 0.01 });
  }

  // 4) 更新并绘制放弦 3D 椭圆音爆冲击环
  const rings = state.bowRings || [];
  for (let i = rings.length - 1; i >= 0; i--) {
    const r = rings[i];
    r.age += dt;
    if (r.age >= r.life) {
      rings.splice(i, 1);
      continue;
    }
    const p = r.age / r.life;
    const ease = 1 - Math.pow(1 - p, 2.2);
    const rad = ZeewhoUtils.lerp(r.r0, r.r1, ease);
    const travel = ease * (32 + frenzy * 22) * u;
    const rx = r.x + Math.cos(r.angle) * travel;
    const ry = r.y + Math.sin(r.angle) * travel;
    if (rx > fxMaxX - 10 * u) continue;
    const alpha = (1 - p) * (0.76 + frenzy * 0.22);
    const ringRgb = r.frost ? [144, 228, 255] : (i % 2 === 0 ? pal.goldRgb : pal.roseRgb);

    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate((r.angle * 180) / Math.PI);
    ctx.scale(0.32, 1.0);
    ctx.strokeCircle(0, 0, rad, rgba(ringRgb, alpha), Math.max(1.2, (2.6 - p * 1.4) * u));
    ctx.restore();
  }

  // 5) 更新并绘制超长神圣光箭弹幕：命中右侧 Boss 瞬间炸开受击光爆并疯狂跳出暴击伤害数字！
  const shots = state.bowShots || [];
  const killX = inNav ? (fxMaxX + 24 * u) : (safeRight + 160 * u);
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i];
    s.age += dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;

    // 命中右侧吸血魔兽判定（仅当吸血魔兽存活在场时触发；KO 冷静期内光箭自由破空射穿右半屏！）
    if (bossTarget && !inNav && state.bossPresent && (state.bossAppearMix || 0) > 0.25) {
      const dx = s.x - bossTarget.x;
      const dy = s.y - bossTarget.y;
      if (dx >= -bossTarget.r * 0.55 && (dx * dx + dy * dy <= (bossTarget.r * 1.28) * (bossTarget.r * 1.28) || s.x >= bossTarget.x + bossTarget.r * 0.10)) {
        triggerBossHit(state, Math.min(s.x, bossTarget.x - bossTarget.r * 0.10), ZeewhoUtils.clamp(s.y, bossTarget.y - bossTarget.r * 0.65, bossTarget.y + bossTarget.r * 0.65), s, model, u);
        shots.splice(i, 1);
        continue;
      }
    }

    if (s.age >= s.life || s.x - s.len > killX) {
      shots.splice(i, 1);
      continue;
    }
    const lifeEnv = Math.min(1, s.age / 0.02) * (1 - Math.pow(s.age / s.life, 3.2));
    let edgeFade = 1;
    if (inNav) {
      const navFadeStart = fxMaxX - 48 * u;
      if (s.x > navFadeStart) {
        edgeFade = ZeewhoUtils.clamp(1 - (s.x - navFadeStart) / (44 * u), 0, 1);
      }
    }
    const alpha = ZeewhoUtils.clamp(lifeEnv * edgeFade * 0.98, 0, 0.98);
    drawHolyArrowProjectile(ctx, s, pal, u, alpha);
  }

  // 6) 绘制满屏暴击伤害飘字（叠在 Boss 与箭雨之上，打击感爆炸！）
  if (!inNav) {
    updateAndDrawCritPopups(ctx, dt, state, pal, u);
  }
}

// ============================================================================
// Z-Layer 4: 浮光星轨遥测节点（无方框！轻盈锚定在八翼外缘、神圣光环与丝带波峰上！）
// ============================================================================

function isTireAbnormal(bar) {
  return bar != null && isFinite(bar) && (bar < 1.8 || bar > 3.2);
}

// 辅助：极细丝光连接线 + 星芒节点
function drawLightTether(ctx, x1, y1, x2, y2, color, u) {
  ctx.drawLine(x1, y1, x2, y2, rgba(hexToRgb(color), 0.34), Math.max(0.9, 1.1 * u), "round");
  ctx.fillCircle(x1, y1, 2.4 * u, color);
  ctx.drawRadialGlow(x1, y1, 8 * u, rgba(hexToRgb(color), 0.65), "rgba(0,0,0,0)");
}

function drawFusedOrbitalTelemetry(ctx, safe, stageTop, skyH, heroCx, heroCy, ringR, model, pal, u) {
  const padX = Math.max(18, 24 * u);
  const leftX = safe.x + padX;
  const rightX = safe.right - padX;
  const upperY = stageTop + skyH * 0.28;
  const lowerY = stageTop + skyH * 0.78;

  // --- 1. 左上羽翼节点：剩余电量 SOC + 预计续航 + 实时电压 ---
  const isCrit = model.soc != null && model.soc <= 15;
  const socCol = isCrit ? pal.danger : (model.isLowSoc ? pal.warn : pal.regen);
  // 背后极淡径向暗雾 + 弧形星轨瞄准线（无方框，将数据融入人物力场！）
  ctx.drawRadialGlow(leftX + 75 * u, upperY + 12 * u, 118 * u, pal.scrim, "rgba(0,0,0,0)");
  ctx.drawArc(heroCx, heroCy, Math.max(ringR * 1.38, (heroCx - leftX) - 18 * u), 158, 202, rgba(hexToRgb(socCol), 0.22), Math.max(1.2, 1.5 * u), "round");
  drawLightTether(ctx, leftX + 148 * u, upperY + 26 * u, heroCx - ringR * 0.72, heroCy + 14 * u, socCol, u);

  ctx.drawText(model.isCharging ? "剩余电量 · 圣光充电" : "剩余电量", leftX, upperY - 24 * u, {
    size: Math.max(10.5, 12 * u), font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted
  });
  const socStr = model.soc != null ? String(Math.round(model.smoothSoc)) : "--";
  ctx.drawText(socStr, leftX, upperY + 12 * u, {
    size: Math.max(36, 48 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: socCol
  });
  const socW = ctx.measureText(socStr, { size: Math.max(36, 48 * u), font: "din", weight: "heavy", monoDigits: true }).width;
  ctx.drawText("%", leftX + socW + 4 * u, upperY + 20 * u, {
    size: Math.max(14, 18 * u), font: "din", weight: "bold", align: "left", baseline: "middle", color: pal.textSecondary
  });

  // 10 颗悬浮光珠电量条
  const litBeads = model.soc != null ? Math.round((ZeewhoUtils.clamp(model.smoothSoc, 0, 100) / 100) * 10) : 0;
  for (let i = 0; i < 10; i++) {
    const bx = leftX + 5 * u + i * 14 * u;
    const by = upperY + 46 * u;
    ctx.fillCircle(bx, by, (i < litBeads ? 3.5 : 2.2) * u, i < litBeads ? socCol : "rgba(255,255,255,0.16)");
  }

  // 预计续航（一级生命线鎏金突出！）+ 电压
  const rngStr = model.rangeKm != null ? (Math.round(model.rangeKm) + " km") : "-- km";
  ctx.drawText("续航 " + rngStr, leftX, upperY + 70 * u, {
    size: Math.max(15, 20 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.goldBright
  });
  const voltStr = model.voltage != null ? (model.voltage.toFixed(1) + " V") : "-- V";
  ctx.drawText("电压 " + voltStr, leftX, upperY + 94 * u, {
    size: Math.max(11.5, 13.5 * u), font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary
  });

  // --- 2. 右上羽翼节点：暴击伤害（实时功率直接映射暴击值！）+ 峰值暴击 ---
  const rightUpperY = stageTop + skyH * 0.21;
  const critPulse = model.phys.bossCritPulse || 0;
  const pwrCol = model.isRegen ? pal.regen : (Math.abs(model.smoothPower) >= 3000 ? "#FFD24C" : "#FF62A8");
  const critGlowRgb = model.isRegen ? hexToRgb(pal.regen) : [255, 78, 128];
  ctx.drawRadialGlow(rightX - 75 * u, rightUpperY + 12 * u, (118 + critPulse * 24) * u, pal.scrim, "rgba(0,0,0,0)");
  if (!model.isRegen && critPulse > 0.05) {
    ctx.drawRadialGlow(rightX - 66 * u, rightUpperY + 12 * u, (74 + critPulse * 28) * u, rgba(critGlowRgb, 0.28 * critPulse), "rgba(0,0,0,0)");
  }
  ctx.drawArc(heroCx, heroCy, Math.max(ringR * 1.38, (rightX - heroCx) - 18 * u), 336, 376, rgba(hexToRgb(pwrCol), 0.24), Math.max(1.2, 1.5 * u), "round");
  drawLightTether(ctx, rightX - 148 * u, rightUpperY + 24 * u, heroCx + ringR * 0.72, heroCy + 6 * u, pwrCol, u);

  // 暴击标题 + 锋利暴击四角星徽
  const critLabel = model.isRegen ? "能量回充 · REGEN" : "暴击伤害 · CRIT";
  if (!model.isRegen) {
    const lblW = ctx.measureText(critLabel, { size: Math.max(10.5, 12 * u), font: "system", weight: "bold" }).width;
    drawDiamondSparkle(ctx, rightX - lblW - 10 * u, rightUpperY - 24 * u, (5.0 + critPulse * 3.2) * u, [255, 214, 96], 0.92);
  }
  ctx.drawText(critLabel, rightX, rightUpperY - 24 * u, {
    size: Math.max(10.5, 12 * u), font: "system", weight: "bold", align: "right", baseline: "middle", color: model.isRegen ? pal.regen : "#FFB8D8"
  });
  const pwrParts = model.hasPower
    ? formatPowerParts(model.smoothPower, model.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 })
    : { num: "--", unit: parsePowerUnitMode(model.powerUnit) === "kw" ? "kW" : "W", full: "-- W" };
  ctx.drawText(pwrParts.num, rightX - 28 * u, rightUpperY + 12 * u, {
    size: Math.max(34, 46 * u), font: "din", weight: "heavy", align: "right", baseline: "middle", monoDigits: true,
    color: pwrCol, glowColor: !model.isRegen ? rgba([255, 56, 108], 0.42 + critPulse * 0.42) : undefined
  });
  ctx.drawText(pwrParts.unit, rightX, rightUpperY + 18 * u, {
    size: Math.max(13, 16 * u), font: "din", weight: "bold", align: "right", baseline: "middle", color: pal.textSecondary
  });

  // 峰值暴击 & 峰值回充 & 转速（精简行距，给中右暗影魔王留出宽敞战场！）
  const peakOut = model.peakPowerW > 0
    ? formatPowerParts(model.peakPowerW, model.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }).full
    : "--";
  const peakReg = model.peakRegenW > 0
    ? formatPowerParts(model.peakRegenW, model.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }).full
    : "--";
  ctx.drawText("峰值暴击 " + peakOut, rightX, rightUpperY + 50 * u, {
    size: Math.max(11.5, 13.5 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.textPrimary
  });
  ctx.drawText("峰值回充 " + peakReg, rightX, rightUpperY + 70 * u, {
    size: Math.max(11, 12.5 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.regen
  });
  if (model.rpm != null) {
    ctx.drawText("转速 " + Math.round(model.rpm) + " RPM", rightX, rightUpperY + 89 * u, {
      size: Math.max(10, 11.5 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.gold
    });
  }

  // --- 3. 左下丝带节点：独立双轮胎压（仅开启显示胎压时）---
  if (model.showTirePressure) {
    const fAbn = isTireAbnormal(model.frontBar);
    const rAbn = isTireAbnormal(model.rearBar);
    const anyAbn = fAbn || rAbn;
    ctx.drawRadialGlow(leftX + 75 * u, lowerY + 12 * u, 96 * u, anyAbn ? "rgba(60, 10, 22, 0.72)" : pal.scrim, "rgba(0,0,0,0)");

    ctx.drawText(anyAbn ? "双轮胎压 · 异常" : "双轮胎压 (BAR)", leftX, lowerY - 18 * u, {
      size: Math.max(10, 11.5 * u), font: "system", weight: "bold", align: "left", baseline: "middle",
      color: anyAbn ? pal.danger : pal.textMuted
    });
    const fStr = model.frontBar != null ? model.frontBar.toFixed(2) : "--";
    const rStr = model.rearBar != null ? model.rearBar.toFixed(2) : "--";
    ctx.drawText("前 " + fStr, leftX, lowerY + 10 * u, {
      size: Math.max(18, 24 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true,
      color: fAbn ? pal.danger : pal.textPrimary
    });
    ctx.drawText("后 " + rStr, leftX + 94 * u, lowerY + 10 * u, {
      size: Math.max(18, 24 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true,
      color: rAbn ? pal.danger : pal.textPrimary
    });
    const ft = model.frontTempC != null ? (Math.round(model.frontTempC) + "°C") : "--";
    const rt = model.rearTempC != null ? (Math.round(model.rearTempC) + "°C") : "--";
    ctx.drawText("前温 " + ft + "  ·  后温 " + rt, leftX, lowerY + 34 * u, {
      size: Math.max(10, 11.5 * u), font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textMuted
    });
  }

  // 4. 右下丝带节点：本次里程 + 时长 + 均速（加大暗雾托底确保盖在巨幅吸血魔兽前方 100% 锐利可读）
  ctx.drawRadialGlow(rightX - 68 * u, lowerY + 12 * u, 118 * u, "rgba(8, 4, 20, 0.86)", "rgba(0,0,0,0)");
  ctx.drawText("本次里程 · TRIP", rightX, lowerY - 18 * u, {
    size: Math.max(10, 11.5 * u), font: "system", weight: "bold", align: "right", baseline: "middle", color: pal.textMuted
  });
  const distStr = model.distanceKm != null ? (model.distanceKm.toFixed(1) + " km") : "-- km";
  ctx.drawText(distStr, rightX, lowerY + 10 * u, {
    size: Math.max(20, 26 * u), font: "din", weight: "heavy", align: "right", baseline: "middle", monoDigits: true, color: pal.textPrimary
  });
  const durStr = model.durationSec != null && model.durationSec > 0 ? ZeewhoUtils.formatDuration(model.durationSec) : "00:00";
  const avgStr = model.avgKmh != null && model.avgKmh > 0.1 ? ("均速 " + Math.round(model.avgKmh)) : "均速 --";
  ctx.drawText("时长 " + durStr + "  ·  " + avgStr, rightX, lowerY + 34 * u, {
    size: Math.max(10.5, 12 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.textSecondary
  });

  // --- 5. 中央神圣光环前扣：高可读黑曜石琉璃翼带 + 钻切 P/D/R 挡位圣印 + km/h + 工况徽标 ---
  const claspY = heroCy + ringR * 0.27 + 22 * u;
  const gearCode = model.gear || "--";
  const gearCol = gearCode === "P" ? pal.goldBright : (gearCode === "R" ? pal.danger : pal.roseBright);
  const gr = 17 * u;

  let stText = null;
  let stCol = pal.goldBright;
  if (model.isFault) {
    stText = model.faultText ? ("故障 · " + model.faultText) : "车辆故障";
    stCol = pal.danger;
  } else if (model.isRegen) {
    stText = "动能回充";
    stCol = pal.regen;
  } else if (model.isCruise) {
    stText = "定速巡航";
    stCol = pal.info;
  } else if (model.isPark) {
    stText = "圣域驻车";
    stCol = pal.goldBright;
  } else if (model.phys.bowActiveMix > 0.50 && model.phys.bowAps >= 4.0) {
    stText = "连射 " + model.phys.bowAps.toFixed(1) + "/s";
    stCol = model.phys.bowFrenzy >= 0.72 ? "#9CEBFF" : pal.roseBright;
  } else if (model.phys.boostMix > 0.42) {
    stText = "神圣弓箭 · BOOST";
    stCol = pal.roseBright;
  } else if (model.maxKmh > 0.5) {
    stText = "极速 " + Math.round(model.maxKmh);
    stCol = pal.goldBright;
  }

  // 悬浮暗曜石琉璃药丸底衬：与前景光环融为一体，确保人物亮白战衣前 100% 清晰！
  const leftLabelW = 54 * u;
  const rightLabelW = stText ? Math.max(76 * u, ctx.measureText(stText, { size: Math.max(11, 13 * u), font: "din", weight: "heavy", monoDigits: true }).width + 24 * u) : 22 * u;
  const pillX = heroCx - gr - leftLabelW;
  const pillW = gr * 2 + leftLabelW + rightLabelW;
  const pillH = 26 * u;
  ctx.fillRect(pillX, claspY - pillH * 0.5, pillW, pillH, "rgba(8, 5, 20, 0.80)", pillH * 0.5);
  ctx.strokeRect(pillX, claspY - pillH * 0.5, pillW, pillH, rgba(pal.goldRgb, 0.42), Math.max(1.0, 1.2 * u), pillH * 0.5);

  ctx.beginPath();
  ctx.moveTo(heroCx, claspY - gr);
  ctx.lineTo(heroCx + gr, claspY);
  ctx.lineTo(heroCx, claspY + gr);
  ctx.lineTo(heroCx - gr, claspY);
  ctx.closePath();
  ctx.fillPath("rgba(12, 7, 26, 0.96)");
  ctx.strokePath(gearCol, 2.0 * u, "round", "round");
  ctx.drawText(gearCode, heroCx, claspY + 0.5 * u, {
    size: 17 * u, font: "din", weight: "heavy", align: "center", baseline: "middle", monoDigits: true, color: "#FFFFFF"
  });

  ctx.drawText("km/h", heroCx - gr - 12 * u, claspY + 0.5 * u, {
    size: Math.max(11, 13 * u), font: "din", weight: "bold", align: "right", baseline: "middle", color: pal.textPrimary
  });

  if (stText) {
    ctx.drawText(stText, heroCx + gr + 12 * u, claspY + 0.5 * u, {
      size: Math.max(11, 13 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: stCol
    });
  }
}

// ============================================================================
// Z-Layer 5: 前景大光圈 f/1.4 光学虚化光斑 & 透光微羽（绝不遮挡导航与核心读数！）
// ============================================================================

function drawForegroundDepthBokeh(ctx, W, H, maxX, now, phys, pal, u, depthScale) {
  const boost = phys.boostMix;
  const regen = phys.regenMix;
  const fgShiftX = phys.paraX * 50 * u * depthScale;
  const fgShiftY = phys.paraY * 28 * u * depthScale;
  const glowRgb = regen > 0.35 ? hexToRgb(pal.regen) : pal.roseRgb;

  // 1) 6 颗 f/1.4 电影感大光圈焦外光斑（带柔光内核 + 光学亮边环 + 强前景双轴视差）
  const bokehOrbs = [
    { x: 0.06, spd: 0.11, r: 22, phase: 0.14, warm: false },
    { x: 0.93, spd: 0.10, r: 26, phase: 0.52, warm: true },
    { x: 0.18, spd: 0.14, r: 15, phase: 0.78, warm: true },
    { x: 0.84, spd: 0.13, r: 18, phase: 0.31, warm: false },
    { x: 0.32, spd: 0.12, r: 13, phase: 0.63, warm: true },
    { x: 0.71, spd: 0.15, r: 14, phase: 0.09, warm: false }
  ];

  for (let i = 0; i < bokehOrbs.length; i++) {
    const b = bokehOrbs[i];
    const p = (now * (b.spd + boost * 0.14) + b.phase) % 1;
    const bx = W * b.x + fgShiftX + Math.sin(now * 1.1 + i * 2.1) * 18 * u;
    if (bx > maxX) continue;
    const by = (regen > 0.38 ? (H * 0.94 - p * H * 0.88) : (H * 0.06 + p * H * 0.88)) + fgShiftY;
    const br = b.r * u * (0.85 + depthScale * 0.25);
    const colRgb = b.warm ? pal.goldRgb : glowRgb;
    const env = Math.sin(p * Math.PI);
    const a = env * (0.24 + boost * 0.20);
    if (a < 0.025) continue;

    ctx.drawRadialGlow(bx, by, br * 1.35, rgba(colRgb, a * 0.78), "rgba(0,0,0,0)");
    ctx.strokeCircle(bx, by, br * 0.76, rgba(colRgb, a * 0.65), Math.max(1.0, 1.4 * u));
  }

  // 2) 10 颗极速升腾的玫瑰金 / 圣金透光星尘
  for (let i = 0; i < 10; i++) {
    const sp = (now * (0.18 + (i % 3) * 0.05 + boost * 0.22) + i * 0.29) % 1;
    const mx = W * (0.04 + ((i * 0.11 + 0.03) % 0.92)) + fgShiftX * 0.82;
    if (mx > maxX) continue;
    const my = (H * 0.94 - sp * H * 0.88) + fgShiftY * 0.82;
    const ma = Math.sin(sp * Math.PI) * (0.42 + boost * 0.38);
    const rgb = i % 2 === 0 ? pal.goldRgb : glowRgb;
    ctx.drawRadialGlow(mx, my, (6 + (i % 3) * 3.5) * u, rgba(rgb, ma), "rgba(0,0,0,0)");
    ctx.fillCircle(mx, my, 1.4 * u, rgba([255, 252, 248], ma * 0.85));
  }
}

// ============================================================================
// 导航分屏模式：底部无框 3 栏生命线光带 + 右侧玫瑰金高德导航
// ============================================================================

function drawNavBottomRibbon(ctx, r, model, pal, u) {
  ctx.fillLinearGradient(r.x, r.y, r.w, r.h, r.x, r.y, r.x, r.bottom, ["rgba(10, 6, 24, 0.82)", "rgba(4, 3, 12, 0.92)"]);
  ctx.fillLinearGradient(r.x, r.y, r.w, 1.8 * u, r.x, r.y, r.right, r.y, ["rgba(255,114,182,0.1)", pal.rose, pal.goldBright, "rgba(255,114,182,0.1)"]);

  const w1 = Math.round(r.w * 0.34);
  const w2 = Math.round(r.w * 0.33);
  const w3 = Math.max(60, r.w - w1 - w2);
  const pad = Math.max(8, 10 * u);
  const topY = r.y + 13 * u;
  const midY = r.y + r.h * 0.52;
  const botY = r.bottom - 12 * u;

  function vDiv(x) {
    ctx.fillLinearGradient(x, r.y + 8 * u, 1 * u, r.h - 16 * u, x, r.y + 8 * u, x, r.bottom - 8 * u, ["rgba(245,202,120,0)", pal.divider, "rgba(245,202,120,0)"]);
  }

  // 1. SOC + 续航 + 电压
  const c1 = makeRect(r.x, r.y, w1, r.h);
  const socCol = (model.soc != null && model.soc <= 15) ? pal.danger : (model.isLowSoc ? pal.warn : pal.regen);
  ctx.drawText("电量 · 续航", c1.x + pad, topY, { size: 11 * u, font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted });
  ctx.drawText(model.soc != null ? (Math.round(model.smoothSoc) + "%") : "--%", c1.x + pad, midY, { size: Math.min(c1.w * 0.22, 26 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: socCol });
  ctx.drawText(model.rangeKm != null ? (Math.round(model.rangeKm) + " km") : "-- km", c1.right - pad, midY, { size: Math.min(c1.w * 0.15, 18 * u), font: "din", weight: "heavy", align: "right", baseline: "middle", monoDigits: true, color: pal.goldBright });
  ctx.drawText("电压 " + (model.voltage != null ? (model.voltage.toFixed(1) + " V") : "-- V"), c1.x + pad, botY, { size: 11.5 * u, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary });

  vDiv(c1.right);

  // 2. 实时功率 + 峰值
  const c2 = makeRect(c1.right, r.y, w2, r.h);
  const pwrCol = model.isRegen ? pal.regen : pal.roseBright;
  ctx.drawText("实时功率", c2.x + pad, topY, { size: 11 * u, font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted });
  ctx.drawText(model.isRegen ? "REGEN" : "OUT", c2.right - pad, topY, { size: 10.5 * u, font: "din", weight: "heavy", align: "right", baseline: "middle", color: pwrCol });
  const pwrParts = model.hasPower ? formatPowerParts(model.smoothPower, model.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }) : { full: "-- W" };
  ctx.drawText(pwrParts.full, c2.x + pad, midY, { size: Math.min(c2.w * 0.18, 24 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pwrCol, maxWidth: c2.w - pad * 2 });
  const peakStr = model.peakPowerW > 0 ? ("峰值 " + formatPowerParts(model.peakPowerW, model.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }).full) : "峰值 --";
  ctx.drawText(peakStr, c2.x + pad, botY, { size: 11.5 * u, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary });

  vDiv(c2.right);

  // 3. 里程 + 双轮胎压（零丢失！）
  const c3 = makeRect(c2.right, r.y, w3, r.h);
  const fAbn = isTireAbnormal(model.frontBar);
  const rAbn = isTireAbnormal(model.rearBar);
  ctx.drawText("里程 · 胎压", c3.x + pad, topY, { size: 11 * u, font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted });
  ctx.drawText(model.distanceKm != null ? (model.distanceKm.toFixed(1) + " km") : "-- km", c3.x + pad, midY, { size: Math.min(c3.w * 0.18, 24 * u), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.textPrimary });
  ctx.drawText(model.frontBar != null ? ("前 " + model.frontBar.toFixed(2)) : "前 --", c3.x + pad, botY, { size: 11.5 * u, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: fAbn ? pal.danger : pal.info });
  ctx.drawText(model.rearBar != null ? ("后 " + model.rearBar.toFixed(2)) : "后 --", c3.right - pad, botY, { size: 11.5 * u, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: rAbn ? pal.danger : pal.info });
}

function drawRoseGoldNavPanel(ctx, r, model, pal, navMix, u) {
  const headerH = Math.max(24, 28 * u);
  const pad = Math.max(10, 12 * u);

  ctx.fillRect(r.x, r.y, r.w, r.h, "rgba(8, 5, 20, 0.86)", 8 * u);
  ctx.strokeRect(r.x, r.y, r.w, r.h, rgba(pal.roseRgb, 0.54), 1.4 * u, 8 * u);

  drawLightCrest(ctx, r.x + pad + 6 * u, r.y + headerH * 0.5, 6 * u, pal.goldBright, 0.35);
  ctx.drawText("光明圣翼 · 高德导航", r.x + pad + 18 * u, r.y + headerH * 0.5, {
    size: Math.max(10.5, 12 * u), font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.roseBright
  });

  const nav = model.nav || {};
  if (nav.remainDistanceM != null && nav.remainDistanceM > 0) {
    const remTime = nav.remainTimeSec != null && nav.remainTimeSec > 0 ? (" · " + ZeewhoUtils.formatDuration(nav.remainTimeSec)) : "";
    ctx.drawText("剩余 " + ZeewhoUtils.formatDistance(nav.remainDistanceM) + remTime, r.right - pad, r.y + headerH * 0.5, {
      size: Math.max(10.5, 12 * u), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.goldBright
    });
  }
  ctx.drawLine(r.x + 8 * u, r.y + headerH, r.right - 8 * u, r.y + headerH, rgba(pal.goldRgb, 0.30), 1 * u, "butt");

  const inset = 4 * u;
  ctx.drawNavViewport(
    r.x + inset,
    r.y + headerH + inset,
    Math.max(20, r.w - inset * 2),
    Math.max(20, r.h - headerH - inset * 2),
    {
      style: "seamless",
      accentColor: pal.rose,
      bgColor: "#060414",
      radius: 6 * u,
      alpha: ZeewhoUtils.clamp(navMix, 0.05, 1)
    }
  );
}

// ============================================================================
// T2 顶部无框细金眉栏 & T3 底部无框车况通栏
// ============================================================================

function drawTopBar(ctx, r, model, pal, u) {
  const fs = Math.max(11, 13 * u);
  const pad = Math.max(14, 18 * u);
  const cy = r.y + r.h * 0.5;

  ctx.fillLinearGradient(r.x, r.bottom - 1, r.w, 1, r.x, r.bottom, r.right, r.bottom, ["rgba(255,114,182,0)", rgba(pal.roseRgb, 0.38), rgba(pal.goldRgb, 0.42), "rgba(255,114,182,0)"]);

  drawLightCrest(ctx, r.x + pad + 6 * u, cy, 6 * u, pal.roseBright, 0.35);
  ctx.drawText("ANGEWOMON", r.x + pad + 18 * u, cy + 0.5 * u, {
    size: Math.max(9.5, fs * 0.78), font: "din", weight: "heavy", align: "left", baseline: "middle", color: pal.roseBright
  });
  ctx.drawText(model.hhmm || "--:--", r.x + pad + 106 * u, cy + 0.5 * u, {
    size: fs * 1.12, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.textPrimary
  });

  const hwLabel = model.hwTagText ? model.hwTagText : (model.bleConnected ? "BLE 已连" : "BLE 离线");
  const gpsLabel = model.gpsFix ? "GPS 定位" : "GPS 搜索";
  const srcLabel = model.speedSource === "vehicle" ? "车速:车辆" : (model.speedSource === "gps" ? "车速:GPS" : "测速:--");
  const midX = r.x + r.w * 0.5;

  ctx.drawText(hwLabel, midX - 104 * u, cy, { size: fs * 0.90, font: "system", weight: "bold", align: "center", baseline: "middle", color: (model.bleConnected || model.hwTagText) ? pal.regen : pal.textMuted });
  ctx.drawText("|", midX - 44 * u, cy, { size: fs * 0.85, font: "din", weight: "bold", align: "center", baseline: "middle", color: pal.divider });
  ctx.drawText(gpsLabel, midX + 4 * u, cy, { size: fs * 0.90, font: "system", weight: "bold", align: "center", baseline: "middle", color: model.gpsFix ? pal.info : pal.textMuted });
  ctx.drawText("|", midX + 52 * u, cy, { size: fs * 0.85, font: "din", weight: "bold", align: "center", baseline: "middle", color: pal.divider });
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

  ctx.fillLinearGradient(r.x, r.y, r.w, 1, r.x, r.y, r.right, r.y, ["rgba(245,202,120,0)", rgba(pal.goldRgb, 0.30), "rgba(245,202,120,0)"]);

  const odoStr = model.odometerKm != null ? (Math.round(model.odometerKm) + " km") : "-- km";
  ctx.drawText("总里程 " + odoStr, r.x + pad, cy, { size: fs, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary });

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
// 状态音效调度（全工况边沿检测 + 冷却防抖，兼容不支持 playSound 的旧宿主）
// ============================================================================

function dispatchStateSounds(ctx, state, s, volume) {
  if (typeof ctx.playSound !== "function") return;
  const vol = ZeewhoUtils.clamp(volume, 0, 1);

  if (!state.sfxBooted) {
    state.sfxBooted = true;
    state.sfxPrevGear = s.gear;
    state.sfxPrevMode = s.modeKey;
    state.sfxPrevPark = s.isPark;
    state.sfxPrevWingHot = s.wingSurge >= 0.42;
    state.sfxPrevRegen = s.isRegen;
    state.sfxPrevBrake = s.isBrakingNow;
    state.sfxPrevLowSoc = s.isLowSoc;
    state.sfxPrevFault = s.isFault;
    state.sfxPrevNav = s.navActive;
    state.sfxPrevGreen = s.greenLight;
    state.sfxPrevNavKey = s.navCueKey;
    if (vol > 0.01) {
      ctx.playSound("startup", { volume: vol * 0.78, cooldownMs: 3000, interrupt: false });
    }
    return;
  }

  const wingHot = s.wingSurge >= 0.42;

  if (vol > 0.01) {
    if (s.isFault && !state.sfxPrevFault) {
      ctx.playSound("fault_alert", { volume: vol * 0.95, cooldownMs: 4200, interrupt: true });
    } else if (s.isLowSoc && !state.sfxPrevLowSoc) {
      ctx.playSound("low_battery", { volume: vol * 0.85, cooldownMs: 8000, interrupt: false });
    } else if (wingHot && !state.sfxPrevWingHot) {
      ctx.playSound("boost_wings", { volume: vol * 1.0, cooldownMs: 2200, interrupt: true });
    } else if (s.isRegen && !state.sfxPrevRegen) {
      ctx.playSound("regen", { volume: vol * 0.82, cooldownMs: 2200, interrupt: true });
    } else if (s.isBrakingNow && !state.sfxPrevBrake && s.rawSpeed > 8) {
      ctx.playSound("brake", { volume: vol * 0.78, cooldownMs: 1600, interrupt: false });
    } else if ((s.gear === "P" && state.sfxPrevGear !== "P") || (s.isPark && !state.sfxPrevPark)) {
      ctx.playSound("park", { volume: vol * 0.76, cooldownMs: 1200, interrupt: false });
    } else if ((s.gear === "D" || s.gear === "R") && s.gear !== state.sfxPrevGear) {
      ctx.playSound("gear_drive", { volume: vol * 0.82, cooldownMs: 900, interrupt: false });
    } else if (s.modeKey && s.modeKey !== state.sfxPrevMode) {
      ctx.playSound("mode_shift", { volume: vol * 0.78, cooldownMs: 700, interrupt: false });
    } else if (
      (s.navActive && !state.sfxPrevNav) ||
      (s.navActive && s.greenLight && !state.sfxPrevGreen) ||
      (s.navActive && s.navCueKey && s.navCueKey !== state.sfxPrevNavKey)
    ) {
      ctx.playSound("nav_turn", { volume: vol * 0.80, cooldownMs: 1800, interrupt: false });
    }
  }

  // 吸血魔兽霸气降临出场专属中文配音（18s 冷却，每次遭遇战有仪式感又不复读吵耳）
  if (vol > 0.01 && s.bossSpawned && !s.navActive) {
    ctx.playSound("boss_appear", { volume: vol * 0.98, cooldownMs: 18000, interrupt: false });
  }

  // 无限火力极速拉弓连射专属同步音效：每次放弦瞬间与箭矢齐发，速度越快冷却越短（最低 78ms），并轮切音色防疲劳与防破音
  if (vol > 0.01 && s.bowFired > 0 && s.bowActiveMix > 0.35 && !s.isPark && !s.isRegen && !s.isBrakingNow) {
    const fz = ZeewhoUtils.clamp(s.bowFrenzy || 0, 0, 1.25);
    const aps = Math.max(1.2, s.bowAps || 1.2);
    state.sfxBowIdx = ((state.sfxBowIdx || 0) + 1) % 6;
    const useRapid = fz >= 0.70 ? (state.sfxBowIdx % 3 !== 0) : (fz >= 0.40 ? (state.sfxBowIdx % 2 === 0) : false);
    const sfxKey = useRapid ? "bow_rapid" : "bow_shot";
    const dynamicCd = Math.round(ZeewhoUtils.clamp(920 / aps, 78, 520));
    // 高速多发叠加时自动控制单发增益，清脆带感又不刺耳
    const shotVol = vol * (useRapid ? (0.36 + Math.min(1, fz) * 0.16) : (0.44 + Math.min(1, fz) * 0.14));
    ctx.playSound(sfxKey, { volume: shotVol, cooldownMs: dynamicCd, interrupt: false });
  }

  state.sfxPrevGear = s.gear;
  state.sfxPrevMode = s.modeKey;
  state.sfxPrevPark = s.isPark;
  state.sfxPrevWingHot = wingHot;
  state.sfxPrevRegen = s.isRegen;
  state.sfxPrevBrake = s.isBrakingNow;
  state.sfxPrevLowSoc = s.isLowSoc;
  state.sfxPrevFault = s.isFault;
  state.sfxPrevNav = s.navActive;
  state.sfxPrevGreen = s.greenLight;
  state.sfxPrevNavKey = s.navCueKey;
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
      state.boostMix = 0;
      state.bowActiveMix = 0;
      state.bowPhase = 0.28;
      state.bowFrenzy = 0;
      state.bowRecoil = 0;
      state.bowStringVib = 0;
      state.bowShots = [];
      state.bowRings = [];
      state.bowShotSeq = 0;
      state.bowAps = 0;
      state.bowFirePending = 0;
      state.bossMaxHp = 120000;
      state.bossHp = 120000;
      state.bossHpDisplay = 1;
      state.bossHpLag = 1;
      state.bossHitFlash = 0;
      state.bossKnockX = 0;
      state.bossRespawnFlash = 0;
      state.bossKoBannerFx = 0;
      state.bossPortalFx = 0;
      state.bossPresent = false;
      state.bossAppearMix = 0;
      state.bossLingerTimer = 0;
      state.bossCooldownTimer = 0;
      state.bossCritPulse = 0;
      state.bossKoCount = 0;
      state.bossImpacts = [];
      state.critPopups = [];
      state.critSeq = 0;
      state.wingSurge = 0;
      state.wingBurstPhase = 0;
      state.wingFeathers = [];
      state.featherSpawnAcc = 0;
      state.featherSeq = 0;
      state.prevRawPower = 0;
      state.brakeMix = 0;
      state.regenMix = 0;
      state.bankNorm = 0;
      state.bankVel = 0;
      state.paraX = 0;
      state.paraVx = 0;
      state.paraY = 0;
      state.paraVy = 0;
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
    const accentColor = String(settings.accentColor || "#FF72B6");
    const goldColor = String(settings.goldColor || "#F5CA78");
    const powerUnit = String(settings.powerUnit || "自适应");
    const depthScale = resolveScalePercent(settings.depthIntensity, 0.40, 1.40);
    const showHolyRings = settings.showHolyRings !== false;
    const showRapidBow = settings.showRapidBow !== false;
    const showBokeh = settings.showBokeh !== false;
    const soundVolume = ZeewhoUtils.clamp((settings.soundVolume != null ? Number(settings.soundVolume) : 85) / 100, 0, 1);
    const showLeadingZeros = false;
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
    const isPark = Boolean((gear === "P" && rawSpeed < 0.8) || (!hasSpeed && rawSpeed < 0.2));
    // 首帧直接锚定初始速度与功率，避免启动/切页产生虚假 0->46 急加速误触发！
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
    const isBoostNow = !isRegen && !isPark && !isBrakingNow && (rawSpeed >= 65 || rawPower >= 3200);

    // 急加速羽翼超载驱动：常速巡航零干扰，猛拧电门/高G/大功率瞬间点燃八翼超载！
    const powerDeltaRate = (rawPower - (state.prevRawPower || 0)) / Math.max(0.016, dt);
    state.prevRawPower = rawPower;
    const accelImpulse = !isRegen && !isPark && !isBrakingNow
      ? Math.max(
        ZeewhoUtils.clamp((accelKmhPerSec - 6.0) / 14, 0, 1),
        ZeewhoUtils.clamp((longG - 0.30) / 0.30, 0, 1),
        ZeewhoUtils.clamp((powerDeltaRate - 2200) / 5200, 0, 0.85),
        hasPower ? ZeewhoUtils.clamp((rawPower - 2400) / 2400, 0, 1) : 0,
        isBoostNow ? 0.94 : 0
      )
      : 0;

    state.smoothSpeed = nextSmoothSpeed;
    state.smoothPower = ZeewhoUtils.damp(state.smoothPower, rawPower, 10, dt);
    state.smoothSoc = rawSoc != null ? ZeewhoUtils.damp(state.smoothSoc, rawSoc, 8, dt) : 0;
    state.navMix = ZeewhoUtils.damp(state.navMix, navActive ? 1 : 0, 10, dt);
    state.boostMix = ZeewhoUtils.damp(state.boostMix, isBoostNow ? 1 : 0, 5.5, dt);

    // 无限火力式极速拉弓连射状态机：20 km/h 起抬弓点射，车速越快攻速呈指数狂飙！
    const isRapidBowNow = showRapidBow && !isRegen && !isPark && !isBrakingNow && (rawSpeed >= 18 || rawPower >= 2200);
    state.bowActiveMix = ZeewhoUtils.damp(state.bowActiveMix || 0, isRapidBowNow ? 1 : 0, isRapidBowNow ? 9.5 : 5.0, dt);
    const speedFrenzy = ZeewhoUtils.clamp((state.smoothSpeed - 18) / 82, 0, 1.25);
    const powerFrenzy = hasPower ? ZeewhoUtils.clamp((state.smoothPower - 2200) / 3800, 0, 0.25) : 0;
    const targetFrenzy = isRapidBowNow ? ZeewhoUtils.clamp(speedFrenzy + powerFrenzy * 0.40, 0, 1.25) : 0;
    state.bowFrenzy = ZeewhoUtils.damp(state.bowFrenzy || 0, targetFrenzy, 7.5, dt);

    const bowAps = isRapidBowNow
      ? (1.35 + Math.pow(Math.max(0, state.bowFrenzy), 1.38) * 9.8)
      : (state.bowActiveMix > 0.05 ? 1.2 : 0);
    state.bowAps = bowAps;

    const BOW_RELEASE_P = 0.72;
    const prevBowPhase = state.bowPhase || 0;
    const nextBowPhase = prevBowPhase + bowAps * dt;
    let firedShots = 0;
    if (state.bowActiveMix > 0.30 && bowAps > 0.1) {
      let checkP = prevBowPhase;
      while (firedShots < 2) {
        const nextRelease = Math.floor(checkP) + (checkP - Math.floor(checkP) < BOW_RELEASE_P ? BOW_RELEASE_P : (1 + BOW_RELEASE_P));
        if (nextRelease <= nextBowPhase) {
          firedShots += 1;
          checkP = nextRelease + 0.0001;
        } else {
          break;
        }
      }
    }
    state.bowPhase = nextBowPhase % 1;
    state.bowFirePending = firedShots;
    if (firedShots > 0) {
      state.bowRecoil = 1.0;
      state.bowStringVib = 1.0;
    } else {
      state.bowRecoil = ZeewhoUtils.damp(state.bowRecoil || 0, 0, 18 + state.bowFrenzy * 14, dt);
      state.bowStringVib = ZeewhoUtils.damp(state.bowStringVib || 0, 0, 12 + state.bowFrenzy * 8, dt);
    }
    const bowDrawTension = state.bowActiveMix > 0.05
      ? (state.bowPhase < BOW_RELEASE_P
        ? Math.pow(state.bowPhase / BOW_RELEASE_P, 1.35)
        : Math.max(0, 1 - ((state.bowPhase - BOW_RELEASE_P) / (1 - BOW_RELEASE_P)) * 3.2))
      : 0;

    // 吸血魔兽遭遇战出场节奏：
    // 1) 平时 0~35 km/h 慢骑不打扰；车速 >= 36 km/h 或大功率 >= 2600 W 且不在战后冷静期时，暗影裂隙空降并喊出台词！
    // 2) 一旦交战，只要保持骑行 (isRapidBowNow) 就死磕到底；减速/停下先缓留 3.0s 观察再化暗影撤退。
    // 3) 血条打空触发 KO 净化消散，进入 8 秒清爽胜利期，冷静期结束达速再刷下一只（血量小幅递增更有挑战感）！
    state.bossCooldownTimer = Math.max(0, (state.bossCooldownTimer || 0) - dt);
    const triggerBossEncounter = showRapidBow && !navActive && !isRegen && !isPark && !isBrakingNow && (rawSpeed >= 36 || rawPower >= 2600);
    let bossSpawnedThisFrame = false;

    if (navActive) {
      state.bossPresent = false;
      state.bossLingerTimer = 0;
    } else if (state.bossPresent) {
      if (isRapidBowNow) {
        state.bossLingerTimer = 3.0;
      } else {
        state.bossLingerTimer = Math.max(0, (state.bossLingerTimer || 0) - dt);
        if (state.bossLingerTimer <= 0) {
          state.bossPresent = false;
          state.bossCooldownTimer = Math.max(state.bossCooldownTimer, 4.0);
        }
      }
    } else if (triggerBossEncounter && state.bossCooldownTimer <= 0) {
      state.bossPresent = true;
      state.bossLingerTimer = 3.0;
      // 每多击杀一只，下一只血量递增（12万起步，上限 24万），高速骑行越来越带感！
      const nextMaxHp = Math.min(240000, 120000 + (state.bossKoCount || 0) * 20000);
      state.bossMaxHp = nextMaxHp;
      state.bossHp = nextMaxHp;
      state.bossHpDisplay = 1;
      state.bossHpLag = 1;
      state.bossPortalFx = 1.0;
      bossSpawnedThisFrame = true;
    }
    state.bossAppearMix = ZeewhoUtils.damp(state.bossAppearMix || 0, state.bossPresent ? 1 : 0, state.bossPresent ? 7.2 : 5.2, dt);

    // 急加速羽翼爆发：瞬间燃起 (lambda=10)，松电门平滑收羽 (lambda=4.2)
    const surgeLambda = accelImpulse > (state.wingSurge || 0) ? 10.0 : 4.2;
    state.wingSurge = ZeewhoUtils.damp(state.wingSurge || 0, accelImpulse, surgeLambda, dt);
    state.wingBurstPhase = ((state.wingBurstPhase || 0) + dt * (0.85 + state.wingSurge * 2.2)) % 1000;
    state.brakeMix = ZeewhoUtils.damp(state.brakeMix, isBrakingNow ? 1 : 0, 10, dt);
    state.regenMix = ZeewhoUtils.damp(state.regenMix, isRegen ? ZeewhoUtils.clamp(Math.abs(rawPower) / 700, 0.35, 1) : 0, 6.5, dt);

    // 派发各车辆状态专属音效（急加速八翼超载 / 极速拉弓连射 / 动能回充 / 急刹 / 切挡 / 切模式 / 驻车 / 低电 / 故障 / 导航提示）
    dispatchStateSounds(ctx, state, {
      gear: gear,
      modeKey: modeKey,
      isPark: isPark,
      wingSurge: state.wingSurge,
      bowFired: firedShots,
      bowActiveMix: state.bowActiveMix || 0,
      bowFrenzy: state.bowFrenzy || 0,
      bowAps: state.bowAps || 0,
      bossSpawned: bossSpawnedThisFrame,
      isRegen: isRegen,
      isBrakingNow: isBrakingNow,
      rawSpeed: rawSpeed,
      isLowSoc: isLowSoc,
      isFault: isFault,
      navActive: navActive,
      greenLight: Boolean(d.nav && d.nav.greenLight),
      navCueKey: navActive && d.nav ? ((d.nav.maneuver || "") + "|" + (d.nav.nextRoadName || "")) : ""
    }, soundVolume);

    // 全六轴陀螺仪 + 加速度计 2.5D 双轴视差求解：
    // 静止/低速歪手机优先保持重力横滚角 rollDeg，骑行压弯 (>= 10 km/h) 平滑融合到速度压弯角 leanDeg！
    const imu = d.imu && d.imu.active ? d.imu : null;
    const gyroX = imu && isFiniteNumber(imu.gyroX) ? Number(imu.gyroX) : 0;
    const gyroY = imu && isFiniteNumber(imu.gyroY) ? Number(imu.gyroY) : 0;
    const gyroZ = imu && isFiniteNumber(imu.gyroZ) ? Number(imu.gyroZ) : 0;
    const accelX = imu && isFiniteNumber(imu.accelX) ? Number(imu.accelX) : 0;
    const rawRollDeg = (imu && isFiniteNumber(imu.rollDeg))
      ? Number(imu.rollDeg)
      : (isFiniteNumber(d.telemetry && d.telemetry["imu.rollDeg"]) ? Number(d.telemetry["imu.rollDeg"]) : null);
    const speedRollBlend = ZeewhoUtils.clamp((rawSpeed - 6) / 8, 0, 1);
    const effectiveRollDeg = rawRollDeg != null
      ? (Math.abs(leanDeg) >= 0.5 ? ZeewhoUtils.lerp(rawRollDeg, leanDeg, speedRollBlend) : rawRollDeg)
      : leanDeg;
    const rawPitchDeg = (imu && isFiniteNumber(imu.pitchDeg))
      ? Number(imu.pitchDeg)
      : (isFiniteNumber(d.telemetry && d.telemetry["imu.pitchDeg"]) ? Number(d.telemetry["imu.pitchDeg"]) : 0);

    const targetParaX = ZeewhoUtils.clamp(
      (effectiveRollDeg / 26) + (gyroY / 110) + (gyroZ / 150) + (accelX / 10.0),
      -1.15,
      1.15
    );
    const targetParaY = ZeewhoUtils.clamp(
      (rawPitchDeg / 22) + (gyroX / 110) + (longG * 0.68),
      -1.10,
      1.10
    );

    const bankStep = stepSpring(state.bankNorm, state.bankVel, ZeewhoUtils.clamp(effectiveRollDeg / 28, -1, 1), 76, 10.5, dt);
    state.bankNorm = bankStep[0];
    state.bankVel = bankStep[1];

    const pxStep = stepSpring(state.paraX || 0, state.paraVx || 0, targetParaX, 82, 11.0, dt);
    state.paraX = pxStep[0];
    state.paraVx = pxStep[1];

    const pyStep = stepSpring(state.paraY || 0, state.paraVy || 0, targetParaY, 76, 11.0, dt);
    state.paraY = pyStep[0];
    state.paraVy = pyStep[1];

    // 24 点实时丝带功率波历史
    state.histTimer += dt;
    if (state.powerHistory.length === 0) {
      for (let i = 0; i < 24; i++) state.powerHistory.push(hasPower ? rawPower : 0);
    } else if (state.histTimer >= 0.10) {
      state.histTimer = 0;
      state.powerHistory.push(hasPower ? state.smoothPower : 0);
      if (state.powerHistory.length > 24) state.powerHistory.shift();
    }

    const pal = buildLightPalette(modeKey, accentColor, goldColor, state.boostMix > 0.35);
    const hwTagText = hw.sourceTags && hw.sourceTags.length > 0 ? hw.sourceTags.slice(0, 3).join("·") : null;
    const phys = {
      speedRatio: ZeewhoUtils.clamp(state.smoothSpeed / scaleMax, 0, 1.15),
      powerRatio: hasPower ? ZeewhoUtils.clamp(Math.abs(state.smoothPower) / 5000, 0, 1.1) : 0,
      boostMix: state.boostMix,
      bowActiveMix: state.bowActiveMix || 0,
      bowFrenzy: state.bowFrenzy || 0,
      bowDrawTension: bowDrawTension,
      bowRecoil: state.bowRecoil || 0,
      bowStringVib: state.bowStringVib || 0,
      bowAps: state.bowAps || 0,
      bossCritPulse: state.bossCritPulse || 0,
      wingSurge: state.wingSurge || 0,
      wingBurstPhase: state.wingBurstPhase || 0,
      brakeMix: state.brakeMix,
      regenMix: state.regenMix,
      bankNorm: state.bankNorm,
      leanDeg: effectiveRollDeg,
      paraX: state.paraX,
      paraY: state.paraY
    };

    const model = {
      rawData: d,
      now: now,
      hasSpeed: hasSpeed,
      smoothSpeed: state.smoothSpeed,
      scaleMax: scaleMax,
      maxKmh: maxKmh,
      avgKmh: avgKmh,
      speedSource: speedSource,
      rpm: hw.rpm,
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
      bleConnected: bleConnected,
      hwTagText: hwTagText,
      phoneBatteryPct: phoneBatteryPct,
      phoneCharging: phoneCharging,
      gpsFix: gpsFix,
      headingDeg: headingDeg,
      hhmm: (d.time && d.time.hhmm) || "--:--",
      nav: d.nav,
      powerUnit: powerUnit,
      showTirePressure: showTirePressure,
      showLeadingZeros: showLeadingZeros,
      speedFontScale: speedFontScale,
      showScreenInfo: m.showScreenInfo,
      phys: phys
    };

    const topH = showStatusBars ? Math.round(ZeewhoUtils.clamp(safe.h * 0.066, 28 * u, 38 * u)) : 0;
    const botH = showStatusBars ? Math.round(ZeewhoUtils.clamp(safe.h * 0.060, 26 * u, 34 * u)) : 0;
    const topBar = makeRect(safe.x, safe.y, safe.w, topH);
    const botBar = makeRect(safe.x, safe.bottom - botH, safe.w, botH);
    const stageTop = safe.y + topH;
    const skyH = Math.max(160, botBar.y - stageTop);

    const navMix = state.navMix;
    const inNav = navMix >= 0.08 || navActive;

    // 主舞台定位（标准全画幅居中 Depth Effect / 导航左半区 Depth Effect）
    const navLeftW = Math.round((safe.w - 28 * u) * (m.isUltraWide ? 0.50 : 0.545));
    const navDeckH = Math.round(ZeewhoUtils.clamp(safe.h * 0.195, 84 * u, 114 * u));
    const navStageH = Math.max(140, botBar.y - stageTop - navDeckH - 6 * u);

    const heroCx = inNav ? (safe.x + 12 * u + navLeftW * 0.5) : (safe.x + safe.w * 0.5);
    const heroCy = inNav ? (stageTop + navStageH * 0.655) : (stageTop + skyH * 0.635);
    const ringR = inNav ? Math.min(navLeftW * 0.43, navStageH * 0.54) : Math.min(safe.w * 0.30, skyH * 0.55);
    const speedY = inNav ? (stageTop + navStageH * 0.255) : (stageTop + skyH * 0.255);
    const speedSz = (inNav ? Math.min(navLeftW * 0.33, navStageH * 0.48) : Math.min(safe.w * 0.25, skyH * 0.44)) * speedFontScale;

    // ========================================================================
    // 8 层 2.5D 陀螺仪视差 + Typography Interweaving 文字穿插合成管线
    // Z0 远景 -> Z1 后景环/丝带 -> Z1.5 后景三对炽天使光翼 -> Z1.8 穿插背景大字 -> Z2 巨幅车速
    // -> Z3 天女兽人物(反向前景视差 + 2.5D 透视缩放) -> Z3.4 前景镂空车速轮廓穿插 -> Z3.5 飞羽流光
    // -> Z4 前景3D光环/遥测节点 -> Z5 前景 f/1.4 虚化光斑
    // ========================================================================

    // [Z0] 远景深空焦外光斑 + 光明圣辉（双轴远景反向视差）
    drawFarDepthBackdrop(ctx, W, H, heroCx, heroCy, now, phys, pal, u, depthScale);

    // [Z1] 后景 3D 倾斜神圣数据光环(后半弧) + 后景丝带功率波
    const ringBackX = heroCx - phys.paraX * 14 * u * depthScale;
    const ringBackY = heroCy + ringR * 0.13 - phys.paraY * 10 * u * depthScale;
    if (showHolyRings) {
      drawTiltedDataHolyRings(ctx, ringBackX, ringBackY, ringR, model, pal, u, false, depthScale);
    }
    const waveLeft = inNav ? (safe.x + 18 * u) : Math.max(safe.x + 168 * u, heroCx - ringR * 1.48);
    const waveRight = inNav ? (safe.x + 6 * u + navLeftW) : Math.min(safe.right - 168 * u, heroCx + ringR * 1.48);
    const waveY = (inNav ? (stageTop + navStageH * 0.69) : (stageTop + skyH * 0.635)) + phys.paraY * 8 * u * depthScale;
    drawCelestialRibbonPowerWave(ctx, waveLeft, waveRight, waveY, (inNav ? 24 : 36) * u, model, state, pal, u, false);

    // [Z1.5] 急加速后景三对 S 弧炽天使圣光翼（双轴中后景视差）
    const hoverY = Math.sin(now * (2.0 + phys.speedRatio * 1.4)) * (5.0 + phys.boostMix * 2.5) * u;
    const heroShiftX = phys.paraX * (inNav ? 14 : 20) * u * depthScale;
    const heroShiftY = phys.paraY * (inNav ? 8 : 12) * u * depthScale;
    const bankRot = phys.paraX * 5.8 * depthScale + phys.brakeMix * -2.2;
    const surgeScale = 1.0 + phys.boostMix * 0.055 + phys.wingSurge * 0.032 + phys.regenMix * 0.02;
    const imgSize = (inNav ? Math.min(navLeftW * 0.72, navStageH * 0.83) : Math.min(safe.w * 0.465, skyH * 0.86)) * surgeScale;

    const boostArrowMix = ZeewhoUtils.smoothstep(ZeewhoUtils.clamp((phys.boostMix - 0.12) / 0.72, 0, 1));
    const arrowMix = Math.max(boostArrowMix, ZeewhoUtils.smoothstep(phys.bowActiveMix));
    const stageClipBot = inNav ? (botBar.y - navDeckH) : botBar.y;
    const fxMaxX = inNav ? (safe.x + 12 * u + navLeftW) : safe.right;
    const stageSpanW = fxMaxX - safe.x;

    ctx.save();
    ctx.clipRect(safe.x, stageTop, stageSpanW, Math.max(80, stageClipBot - stageTop), 0);
    drawWingSurgeBackFX(
      ctx,
      heroCx - phys.paraX * 12 * u * depthScale,
      heroCy + hoverY - phys.paraY * 8 * u * depthScale,
      imgSize, now, phys, pal, u, depthScale
    );
    // [Z1.8] Typography Interweaving 背景杂志级穿插大字（ANGEWOMON / CELESTIAL 贯穿八翼后方！）
    drawInterwovenTypographyBack(ctx, heroCx, heroCy, stageSpanW, model, pal, u, depthScale, inNav);
    ctx.restore();

    // [Z2] Text-Behind-Subject 人物后方巨幅景深车速（随陀螺仪双轴反向视差！）
    drawDepthBehindSpeed(ctx, heroCx, speedY, speedSz, model, pal, u, depthScale);

    // [Z3] 天女兽八翼立绘（反向前景视差 + 2.5D 透视微缩 + 玫瑰金背光辉光）
    const hcx = heroCx + heroShiftX;
    const hcy = heroCy + hoverY + heroShiftY;
    const perspSx = 1 - Math.abs(phys.paraX) * 0.032 * depthScale;
    const perspSy = 1 - Math.abs(phys.paraY) * 0.024 * depthScale;

    ctx.save();
    ctx.clipRect(safe.x, stageTop, safe.w, Math.max(80, stageClipBot - stageTop), 0);
    const rimGlowCol = phys.regenMix > 0.35
      ? rgba(hexToRgb(pal.regen), 0.38)
      : rgba(pal.roseRgb, 0.32 + phys.wingSurge * 0.28);
    ctx.setShadow(24 * u * depthScale, rimGlowCol, 0, 0);
    if (arrowMix <= 0.02) {
      ctx.drawImage(ASSET_ARROW, -9999, -9999, 2, 2, { alpha: 0.01 });
    }
    if (arrowMix < 0.98) {
      ctx.drawImage(ASSET_HERO, hcx, hcy, imgSize, imgSize, {
        rotationDeg: bankRot,
        scaleX: perspSx,
        scaleY: perspSy,
        alpha: 1 - arrowMix * 0.95
      });
    } else {
      ctx.drawImage(ASSET_HERO, -9999, -9999, 2, 2, { alpha: 0.01 });
    }
    const bowAmp = phys.bowActiveMix * (0.52 + Math.min(1.15, phys.bowFrenzy) * 0.78);
    const bowTension = phys.bowDrawTension;
    const bowRecoil = phys.bowRecoil;
    const bowJitterX = phys.bowFrenzy > 0.55
      ? Math.sin(now * (42 + phys.bowFrenzy * 26)) * (phys.bowFrenzy - 0.55) * 4.5 * u * phys.bowActiveMix
      : 0;
    const bowRunwayBiasX = (!inNav && phys.bowActiveMix > 0.05)
      ? (-phys.bowActiveMix * (6 + Math.min(1, phys.bowFrenzy) * 14) * u)
      : 0;
    const bowOffX = bowRunwayBiasX + (-bowTension * 6.0 + bowRecoil * 7.6) * u * bowAmp + bowJitterX;
    const bowOffY = (-bowTension * 2.2 + bowRecoil * 3.2) * u * bowAmp;
    const bowSx = perspSx * (1 - bowTension * 0.036 * bowAmp + bowRecoil * 0.048 * bowAmp);
    const bowSy = perspSy * (1 + bowTension * 0.024 * bowAmp - bowRecoil * 0.030 * bowAmp);
    const bowRot = bankRot * 1.15 + (-bowTension * 2.5 + bowRecoil * 3.5) * bowAmp;
    const arrowPose = {
      cx: hcx + bowOffX,
      cy: hcy - 4 * u + bowOffY,
      size: imgSize * 1.05,
      rotDeg: bowRot,
      sx: bowSx,
      sy: bowSy,
      alpha: arrowMix
    };

    if (arrowMix > 0.02) {
      // 无限火力高频残影（速度越快重影越鲜明，拉弓手速快到出残影！）
      if (phys.bowActiveMix > 0.35 && phys.bowFrenzy > 0.24) {
        const ghost1A = arrowMix * ZeewhoUtils.clamp((phys.bowFrenzy - 0.22) * 0.28, 0, 0.26);
        if (ghost1A > 0.02) {
          ctx.drawImage(ASSET_ARROW, arrowPose.cx - (7 + phys.bowFrenzy * 6) * u, arrowPose.cy - 2.5 * u, arrowPose.size * 1.02, arrowPose.size * 1.02, {
            rotationDeg: arrowPose.rotDeg - (2.4 + phys.bowFrenzy * 1.6),
            scaleX: perspSx * (1 - 0.03 * bowAmp),
            scaleY: perspSy * (1 + 0.02 * bowAmp),
            alpha: ghost1A
          });
        }
        if (phys.bowFrenzy > 0.56) {
          const ghost2A = arrowMix * ZeewhoUtils.clamp((phys.bowFrenzy - 0.54) * 0.30, 0, 0.22);
          if (ghost2A > 0.02) {
            ctx.drawImage(ASSET_ARROW, arrowPose.cx + (6.5 + phys.bowFrenzy * 5) * u, arrowPose.cy + 1.8 * u, arrowPose.size * 1.01, arrowPose.size * 1.01, {
              rotationDeg: arrowPose.rotDeg + (2.6 + phys.bowFrenzy * 1.8),
              scaleX: perspSx * (1 + 0.04 * bowAmp),
              scaleY: perspSy * (1 - 0.025 * bowAmp),
              alpha: ghost2A
            });
          }
        }
      }
      ctx.drawImage(ASSET_ARROW, arrowPose.cx, arrowPose.cy, arrowPose.size, arrowPose.size, {
        rotationDeg: arrowPose.rotDeg,
        scaleX: arrowPose.sx,
        scaleY: arrowPose.sy,
        alpha: arrowPose.alpha
      });
    }
    ctx.clearShadow();

    // [Z3.2] 电影级 Light-Wrap 环境光包边 + 圣域底部融雾
    const wrapRgb = phys.regenMix > 0.35 ? hexToRgb(pal.regen) : pal.roseRgb;
    ctx.drawRadialGlow(hcx, hcy - imgSize * 0.24, imgSize * 0.32, rgba(pal.goldRgb, 0.14 + phys.wingSurge * 0.14), "rgba(0,0,0,0)");
    ctx.drawRadialGlow(hcx - imgSize * 0.24, hcy - imgSize * 0.08, imgSize * 0.24, rgba(wrapRgb, 0.13 + phys.wingSurge * 0.12), "rgba(0,0,0,0)");
    ctx.drawRadialGlow(hcx + imgSize * 0.24, hcy - imgSize * 0.08, imgSize * 0.24, rgba(wrapRgb, 0.13 + phys.wingSurge * 0.12), "rgba(0,0,0,0)");
    ctx.drawRadialGlow(hcx, hcy + ringR * 0.16, imgSize * 0.26, rgba(phys.regenMix > 0.35 ? hexToRgb(pal.regen) : pal.goldRgb, 0.15 + phys.powerRatio * 0.10), "rgba(0,0,0,0)");
    const mistH = Math.max(54 * u, (stageClipBot - stageTop) * 0.20);
    ctx.fillLinearGradient(
      safe.x, stageClipBot - mistH, stageSpanW, mistH,
      0, stageClipBot - mistH, 0, stageClipBot,
      ["rgba(6, 4, 15, 0)", "rgba(6, 4, 15, 0.42)", pal.skyBot],
      [0, 0.58, 1]
    );
    ctx.restore();

    // [Z3.4] Typography Interweaving 前景镂空星光车速轮廓（穿过银盔与上翼交叠区，形成前后文字穿插！）
    drawInterwovenSpeedFrontWireframe(
      ctx, heroCx, speedY, speedSz,
      hcy - imgSize * 0.46,
      hcy - imgSize * 0.06,
      model, pal, u, depthScale
    );

    // [Z3.5] 前景双螺旋流光丝带 + 42 根旋舞飞羽 + 右侧巨幅吸血魔兽 + 超长神圣光箭弹幕 + 暴击飘字
    const bossTarget = !inNav ? {
      x: safe.right - Math.max(134 * u, safe.w * 0.145),
      y: stageTop + skyH * 0.575,
      r: Math.min(safe.w * 0.092, skyH * 0.168)
    } : null;
    ctx.save();
    ctx.clipRect(safe.x, stageTop, stageSpanW, Math.max(80, stageClipBot - stageTop), 0);
    updateAndDrawWingSurgeFrontFX(ctx, hcx, hcy, imgSize, fxMaxX, dt, now, phys, state, pal, u, depthScale);
    updateAndDrawRapidBowFX(ctx, arrowPose, bossTarget, fxMaxX, safe.right, inNav, dt, now, model, phys, state, pal, u);
    ctx.restore();

    // [Z4] 前景融合层：环绕天女兽身前的 3D 神圣数据光环(前半弧) + 前景丝带功率波 + 2.5D 浮光遥测节点
    const ringFrontX = heroCx + phys.paraX * 22 * u * depthScale;
    const ringFrontY = heroCy + ringR * 0.13 + phys.paraY * 12 * u * depthScale;
    if (showHolyRings) {
      drawTiltedDataHolyRings(ctx, ringFrontX, ringFrontY, ringR, model, pal, u, true, depthScale);
    }
    drawCelestialRibbonPowerWave(ctx, waveLeft, waveRight, waveY, (inNav ? 26 : 40) * u, model, state, pal, u, true);

    if (!inNav) {
      ctx.save();
      ctx.translate(phys.paraX * 10 * u * depthScale, phys.paraY * 6 * u * depthScale);
      drawFusedOrbitalTelemetry(ctx, safe, stageTop, skyH, heroCx + phys.paraX * 12 * u * depthScale, heroCy + phys.paraY * 6 * u * depthScale, ringR, model, pal, u);
      ctx.restore();
    } else {
      const claspY = ringFrontY + ringR * ZeewhoUtils.clamp(0.27 + phys.paraY * 0.085 * depthScale, 0.16, 0.40) + 12 * u;
      const gr = 14 * u;
      const gCode = model.gear || "--";
      const gCol = gCode === "P" ? pal.goldBright : (gCode === "R" ? pal.danger : pal.roseBright);
      const navPillW = gr * 2 + 106 * u;
      const navPillH = 22 * u;
      ctx.fillRect(ringFrontX - navPillW * 0.5, claspY - navPillH * 0.5, navPillW, navPillH, "rgba(8, 5, 20, 0.80)", navPillH * 0.5);
      ctx.strokeRect(ringFrontX - navPillW * 0.5, claspY - navPillH * 0.5, navPillW, navPillH, rgba(pal.goldRgb, 0.40), Math.max(1.0, 1.1 * u), navPillH * 0.5);

      ctx.beginPath();
      ctx.moveTo(ringFrontX, claspY - gr);
      ctx.lineTo(ringFrontX + gr, claspY);
      ctx.lineTo(ringFrontX, claspY + gr);
      ctx.lineTo(ringFrontX - gr, claspY);
      ctx.closePath();
      ctx.fillPath("rgba(12, 7, 26, 0.96)");
      ctx.strokePath(gCol, 1.8 * u, "round", "round");
      ctx.drawText(gCode, ringFrontX, claspY + 0.5 * u, { size: 14 * u, font: "din", weight: "heavy", align: "center", baseline: "middle", monoDigits: true, color: "#FFFFFF" });
      ctx.drawText("km/h", ringFrontX - gr - 10 * u, claspY + 0.5 * u, { size: 11 * u, font: "din", weight: "bold", align: "right", baseline: "middle", color: pal.textPrimary });
      const navTag = model.isRegen ? "回充" : (model.phys.bowActiveMix > 0.50 && model.phys.bowAps >= 4.0 ? (model.phys.bowAps.toFixed(1) + "/s") : (model.phys.boostMix > 0.42 ? "BOOST" : (model.modeLabel || "街道")));
      ctx.drawText(navTag, ringFrontX + gr + 10 * u, claspY + 0.5 * u, { size: 11 * u, font: "din", weight: "heavy", align: "left", baseline: "middle", color: pal.goldBright });

      drawNavBottomRibbon(ctx, makeRect(safe.x + 12 * u, botBar.y - navDeckH, navLeftW, navDeckH), model, pal, u);

      if (navActive) {
        const navX = safe.x + 12 * u + navLeftW + 12 * u;
        const navW = Math.max(120, safe.right - 12 * u - navX);
        drawRoseGoldNavPanel(ctx, makeRect(navX, stageTop + 6 * u, navW, Math.max(120, botBar.y - stageTop - 12 * u)), model, pal, navMix, u);
      }
    }

    // [Z5] 镜头前景 f/1.4 浅景深光学光斑 & 玫瑰金星尘（导航模式下绝不越过地图边界！）
    if (showBokeh) {
      const bokehMaxX = inNav ? (safe.x + 12 * u + navLeftW) : W;
      drawForegroundDepthBokeh(ctx, W, H, bokehMaxX, now, phys, pal, u, depthScale);
    }

    // 顶部与底部无框细金状态栏
    if (showStatusBars) {
      drawTopBar(ctx, topBar, model, pal, u);
      drawBottomBar(ctx, botBar, model, pal, u);
    }

    L.drawScreenInfo(ctx, m, {
      bg: "rgba(9, 6, 22, 0.90)",
      border: pal.rose,
      color: pal.textPrimary,
      align: "bottom-right"
    });
  }
});
