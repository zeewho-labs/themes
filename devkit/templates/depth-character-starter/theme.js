/// <reference path="../../types/zeewho-theme.d.ts" />
// @include shared/layout-fallback.js
// @include shared/telemetry.js
// @include shared/color.js
// @include shared/speed-battery-fill.js
// @include shared/depth-parallax.js

// ============================================================================
// ZEEWHO 8-Layer Depth Character Starter Template
// 架构规范详见：docs/DEPTH_CHARACTER_THEME_TEMPLATE.md
//
// 快速替换清单：
//   1. 将精抠零黑边全身透明 PNG 放入 assets/hero.png（常态）与 assets/boost.png（加速爆发态），
//      并将下方 HERO_IMAGE / BOOST_IMAGE 改为对应路径。
//   2. 在 manifest.json 中补充 "sounds": { "startup": "sounds/startup.mp3", ... } 与 "bubble"。
//   3. 按角色风格自定义 EDITORIAL_WORDS 与配色函数 buildPalette。
// ============================================================================

const HERO_IMAGE = null;  // 替换为 "assets/hero.png"
const BOOST_IMAGE = null; // 替换为 "assets/boost.png"

const EDITORIAL_WORDS = {
  cruise: "D E P T H   H E R O",
  boost: "O V E R D R I V E",
  regen: "R E G E N E R A T E"
};

function buildPalette(modeKey, accentHex, goldHex) {
  const accent = sanitizeHexColor(accentHex, "#FF72B6");
  const gold = sanitizeHexColor(goldHex, "#F5CA78");
  const accentRgb = hexToRgb(accent);
  const goldRgb = hexToRgb(gold);
  const isEco = modeKey === "eco";
  const isSport = modeKey === "sport";
  return {
    skyTop: isEco ? "#05101D" : (isSport ? "#140619" : "#080618"),
    skyMid: isEco ? "#0C2135" : (isSport ? "#250B2E" : "#150D30"),
    skyBot: "#04030D",
    accent: isEco ? "#34E5B8" : accent,
    accentRgb: isEco ? hexToRgb("#34E5B8") : accentRgb,
    gold: gold,
    goldRgb: goldRgb,
    goldBright: rgbStr(mixRgb(goldRgb, [255, 252, 240], 0.52)),
    regen: "#34EEB4",
    danger: "#FF4D6A",
    warn: "#F59E0B",
    info: "#64D2FF",
    textPrimary: "#FFF9FD",
    textSecondary: "#DFD3EE",
    textMuted: "#988BB4",
    divider: "rgba(245, 202, 120, 0.24)",
    scrim: "rgba(8, 5, 20, 0.56)"
  };
}

function isTireAbnormal(bar) {
  return bar != null && isFinite(bar) && (bar < 1.8 || bar > 3.2);
}

// 占位矢量角色轮廓（替换 HERO_IMAGE 后自动跳过，便于脚手架零素材直接预览 8 层景深！）
function drawPlaceholderHero(ctx, cx, cy, size, rotDeg, pal, u, surge) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotDeg);
  const r = size * 0.26;
  // 双翼占位几何剪影
  for (let side = -1; side <= 1; side += 2) {
    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.2, -r * 0.2 + k * r * 0.35);
      ctx.quadTo(side * r * (1.25 + surge * 0.2), -r * (0.95 - k * 0.55), side * r * 1.55, -r * (0.35 - k * 0.65));
      ctx.quadTo(side * r * 0.95, r * (0.12 + k * 0.48), side * r * 0.2, r * 0.1 + k * r * 0.32);
      ctx.closePath();
      ctx.fillPath(rgba([245, 244, 255], 0.88 - k * 0.14));
      ctx.strokePath(rgba(pal.goldRgb, 0.55), 1.4 * u);
    }
  }
  // 人物头冠与修长身形剪影（用于演示遮挡巨幅车速下缘的 Depth Effect）
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.96);
  ctx.quadTo(r * 0.26, -r * 0.84, r * 0.24, -r * 0.52);
  ctx.quadTo(r * 0.36, -r * 0.12, r * 0.24, r * 0.45);
  ctx.lineTo(r * 0.16, r * 1.25);
  ctx.lineTo(-r * 0.16, r * 1.25);
  ctx.lineTo(-r * 0.24, r * 0.45);
  ctx.quadTo(-r * 0.36, -r * 0.12, -r * 0.24, -r * 0.52);
  ctx.quadTo(-r * 0.26, -r * 0.84, 0, -r * 0.96);
  ctx.closePath();
  ctx.fillPath("#EDE9F8");
  ctx.strokePath(rgba(pal.accentRgb, 0.65), 1.6 * u);
  ctx.fillCircle(0, -r * 0.72, r * 0.08, pal.accent);
  ctx.restore();
}

// 3D 倾斜双层数据光环（后半弧在人物后，前半弧环绕人物前，直接映射车速与 SOC）
function drawTiltedDataRing(ctx, cx, cy, R, speedRatio, socRatio, isRegen, paraX, paraY, pal, u, isFront, depthScale) {
  const tiltDeg = -10 + paraX * 8.0 * depthScale;
  const perspY = ZeewhoUtils.clamp(0.27 + paraY * 0.085 * depthScale, 0.16, 0.40);
  const aStart = isFront ? 0 : 180;
  const aEnd = isFront ? 180 : 360;
  const ringCol = isRegen ? pal.regen : pal.gold;
  const outerW = Math.max(5, (isFront ? 9 : 6) * u);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tiltDeg);
  ctx.scale(1, perspY);
  ctx.drawArc(0, 0, R, aStart, aEnd, rgba(hexToRgb(ringCol), isFront ? 0.22 : 0.14), outerW, "round");

  if (isFront && speedRatio > 0.01) {
    const litEnd = 180 - ZeewhoUtils.clamp(speedRatio, 0, 1) * 180;
    const spdCol = speedRatio >= 0.82 ? pal.danger : ringCol;
    ctx.drawArc(0, 0, R, litEnd, 180, spdCol, outerW, "round");
    ctx.drawArc(0, 0, R, litEnd, 180, pal.goldBright, outerW * 0.32, "round");
    const rad = (litEnd * Math.PI) / 180;
    const gx = Math.cos(rad) * R;
    const gy = Math.sin(rad) * R;
    ctx.save();
    ctx.scale(1, 1 / perspY);
    ctx.drawRadialGlow(gx, gy * perspY, 20 * u, rgba(hexToRgb(spdCol), 0.9), "rgba(0,0,0,0)");
    ctx.fillCircle(gx, gy * perspY, 4 * u, "#FFFFFF");
    ctx.restore();
  }

  const innerR = R * 0.84;
  ctx.drawArc(0, 0, innerR, aStart, aEnd, "rgba(255,255,255,0.08)", Math.max(3, 4.8 * u), "round");
  if (isFront && socRatio > 0.01) {
    ctx.drawArc(0, 0, innerR, 180 - socRatio * 180, 180, pal.regen, Math.max(3, 4.8 * u), "round");
  }
  ctx.restore();
}

// 动态丝带实时功率波（24 点双向示波）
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
    const wave = Math.sin(t * 7.2 - now * (2.6 + speedRatio * 3.5) + (isFront ? 0 : 1.7)) * (6 + Math.abs(norm) * 12) * u;
    return [x, baseY + wave * env - norm * ampMax * (0.45 + 0.55 * env) + (isFront ? 0 : -12 * u)];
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
    ctx.strokePath(rgba(colRgb, 0.24), Math.max(7, 11 * u), "round", "round");
    ctx.strokePath(rgba(colRgb, 0.78), Math.max(2, 3 * u), "round", "round");
  } else {
    ctx.strokePath(rgba(pal.goldRgb, 0.42), Math.max(1.4, 2 * u), "round", "round");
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
      state.powerHistory = [];
      state.histTimer = 0;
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
    const showBokeh = s.showBokeh !== false;
    const showTire = s.showTirePressure !== false;
    const showBars = s.showStatusBars !== false;
    const powerUnit = String(s.powerUnit || "自适应");

    const dt = ZeewhoUtils.clamp((d.time && d.time.dt) || 0.016, 0.001, 0.25);
    const now = (d.time && d.time.nowSec) || 0;

    // 1) 空值安全遥测提取
    const hasSpeed = Boolean(d.speed && isFiniteNumber(d.speed.kmh));
    const rawSpeed = hasSpeed ? Math.max(0, Number(d.speed.kmh)) : 0;
    const scaleMax = Math.max(40, Number(d.speed && d.speed.maxScaleKmh) || 100);
    const hasSoc = Boolean(d.battery && isFiniteNumber(d.battery.soc));
    const rawSoc = hasSoc ? ZeewhoUtils.clamp(Number(d.battery.soc), 0, 100) : null;
    const voltage = isFiniteNumber(d.battery && d.battery.voltage) ? Number(d.battery.voltage) : null;
    const hasPower = Boolean(d.battery && isFiniteNumber(d.battery.powerW));
    const rawPower = hasPower ? Number(d.battery.powerW) : 0;
    const rangeKm = isFiniteNumber(d.trip && d.trip.rangeKm) ? Number(d.trip.rangeKm) : null;
    const distanceKm = isFiniteNumber(d.trip && d.trip.distanceKm) ? Number(d.trip.distanceKm) : null;
    const odometerKm = isFiniteNumber(d.trip && d.trip.odometerKm) ? Number(d.trip.odometerKm) : null;
    const frontBar = isFiniteNumber(d.tire && d.tire.frontBar) ? Number(d.tire.frontBar) : null;
    const rearBar = isFiniteNumber(d.tire && d.tire.rearBar) ? Number(d.tire.rearBar) : null;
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
    const isLowSoc = rawSoc != null && rawSoc <= 20;
    const isRegen = hasPower && rawPower < -15;
    const isPark = Boolean((gear === "P" && rawSpeed < 0.8) || (!hasSpeed && rawSpeed < 0.2));
    const navActive = Boolean(d.nav && d.nav.active);

    // 首帧锚定初始速度，避免启动产生虚假急加速脉冲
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
      ? Math.max(ZeewhoUtils.clamp((accelKmhPerSec - 6) / 14, 0, 1), hasPower ? ZeewhoUtils.clamp((rawPower - 2400) / 2400, 0, 1) : 0, isBoost ? 0.94 : 0)
      : 0;

    state.smoothSpeed = nextSpeed;
    state.smoothPower = ZeewhoUtils.damp(state.smoothPower, rawPower, 10, dt);
    state.smoothSoc = rawSoc != null ? ZeewhoUtils.damp(state.smoothSoc, rawSoc, 8, dt) : 0;
    state.navMix = ZeewhoUtils.damp(state.navMix, navActive ? 1 : 0, 10, dt);
    state.boostMix = ZeewhoUtils.damp(state.boostMix, isBoost ? 1 : 0, 5.5, dt);
    state.wingSurge = ZeewhoUtils.damp(state.wingSurge, accelImpulse, accelImpulse > state.wingSurge ? 10 : 4.2, dt);

    // 2) 六轴陀螺仪 2.5D 双轴视差求解 + 全工况状态音效调度（复用 shared/depth-parallax.js！）
    const gyro = updateGyroParallax(state, d, longG, dt);
    dispatchThemeStateSounds(ctx, state, {
      gear: gear,
      modeKey: modeKey,
      isPark: isPark,
      boostHot: state.wingSurge >= 0.42,
      isRegen: isRegen,
      isBraking: isBraking,
      rawSpeed: rawSpeed,
      isLowSoc: isLowSoc,
      isFault: isFault,
      navActive: navActive,
      greenLight: Boolean(d.nav && d.nav.greenLight),
      navCueKey: navActive && d.nav ? ((d.nav.maneuver || "") + "|" + (d.nav.nextRoadName || "")) : ""
    }, soundVolume);

    state.histTimer += dt;
    if (state.powerHistory.length === 0) {
      for (let i = 0; i < 24; i++) state.powerHistory.push(hasPower ? rawPower : 0);
    } else if (state.histTimer >= 0.10) {
      state.histTimer = 0;
      state.powerHistory.push(hasPower ? state.smoothPower : 0);
      if (state.powerHistory.length > 24) state.powerHistory.shift();
    }

    const pal = buildPalette(modeKey, s.accentColor, s.goldColor);
    const speedRatio = ZeewhoUtils.clamp(state.smoothSpeed / scaleMax, 0, 1.15);
    const socRatio = rawSoc != null ? ZeewhoUtils.clamp(state.smoothSoc / 100, 0, 1) : 0;

    // 3) 响应式空间拓扑（全画幅居中 / 导航分屏左侧保持景深）
    const topH = showBars ? Math.round(ZeewhoUtils.clamp(safe.h * 0.066, 28 * u, 38 * u)) : 0;
    const botH = showBars ? Math.round(ZeewhoUtils.clamp(safe.h * 0.060, 26 * u, 34 * u)) : 0;
    const topBar = makeRect(safe.x, safe.y, safe.w, topH);
    const botBar = makeRect(safe.x, safe.bottom - botH, safe.w, botH);
    const stageTop = safe.y + topH;
    const skyH = Math.max(160, botBar.y - stageTop);
    const inNav = state.navMix >= 0.08 || navActive;
    const navLeftW = Math.round((safe.w - 28 * u) * (m.isUltraWide ? 0.50 : 0.545));
    const navDeckH = Math.round(ZeewhoUtils.clamp(safe.h * 0.18, 78 * u, 106 * u));
    const navStageH = Math.max(140, botBar.y - stageTop - navDeckH - 6 * u);

    const heroCx = inNav ? (safe.x + 12 * u + navLeftW * 0.5) : (safe.x + safe.w * 0.5);
    const heroCy = inNav ? (stageTop + navStageH * 0.65) : (stageTop + skyH * 0.635);
    const ringR = inNav ? Math.min(navLeftW * 0.42, navStageH * 0.52) : Math.min(safe.w * 0.30, skyH * 0.55);
    const speedY = inNav ? (stageTop + navStageH * 0.255) : (stageTop + skyH * 0.255);
    const speedSz = (inNav ? Math.min(navLeftW * 0.33, navStageH * 0.48) : Math.min(safe.w * 0.25, skyH * 0.44)) * speedFontScale;
    const imgSize = (inNav ? Math.min(navLeftW * 0.72, navStageH * 0.83) : Math.min(safe.w * 0.465, skyH * 0.86)) * (1 + state.boostMix * 0.05);
    const stageClipBot = inNav ? (botBar.y - navDeckH) : botBar.y;
    const fxMaxX = inNav ? (safe.x + 12 * u + navLeftW) : safe.right;
    const speedStr = hasSpeed ? String(Math.max(0, Math.round(state.smoothSpeed))) : "--";

    // [Z0] 远景深空与反向视差圣辉
    const farOff = gyro.offset(-1.25, u, depthScale);
    ctx.fillLinearGradient(0, 0, W, H, 0, 0, 0, H, [pal.skyTop, pal.skyMid, pal.skyBot], [0, 0.44, 1]);
    ctx.drawRadialGlow(heroCx + farOff.x, heroCy + farOff.y - 20 * u, Math.max(W, H) * 0.46, rgba(pal.accentRgb, 0.22 + state.wingSurge * 0.18), "rgba(0,0,0,0)");

    // [Z1] 后景 3D 数据光环 + 后景功率丝带
    const ringBackOff = gyro.offset(-0.64, u, depthScale);
    if (showRings) {
      drawTiltedDataRing(ctx, heroCx + ringBackOff.x, heroCy + ringR * 0.13 + ringBackOff.y, ringR, speedRatio, socRatio, isRegen, gyro.paraX, gyro.paraY, pal, u, false, depthScale);
    }
    const waveLeft = inNav ? (safe.x + 18 * u) : Math.max(safe.x + 168 * u, heroCx - ringR * 1.48);
    const waveRight = inNav ? (safe.x + 6 * u + navLeftW) : Math.min(safe.right - 168 * u, heroCx + ringR * 1.48);
    const waveY = (inNav ? (stageTop + navStageH * 0.69) : (stageTop + skyH * 0.635)) + gyro.paraY * 8 * u * depthScale;
    drawPowerRibbon(ctx, waveLeft, waveRight, waveY, 34 * u, state.powerHistory, hasPower, isRegen, now, speedRatio, pal, u, false);

    // [Z1.8] Typography Interweaving 后景杂志穿插大字
    ctx.save();
    ctx.clipRect(safe.x, stageTop, fxMaxX - safe.x, Math.max(80, stageClipBot - stageTop), 0);
    drawInterwovenEditorialWord(ctx, {
      cx: heroCx,
      cy: heroCy - (inNav ? 40 : 54) * u,
      text: state.boostMix > 0.38 ? EDITORIAL_WORDS.boost : (isRegen ? EDITORIAL_WORDS.regen : EDITORIAL_WORDS.cruise),
      subText: modeLabel + " // DEPTH SANCTUM",
      size: Math.min((fxMaxX - safe.x) * 0.088, 80 * u),
      maxWidth: (fxMaxX - safe.x) * 0.95,
      paraX: gyro.paraX,
      paraY: gyro.paraY,
      u: u,
      depthScale: depthScale,
      fillColor: rgba(pal.accentRgb, 0.05),
      strokeColor: rgba(pal.goldRgb, 0.18 + state.wingSurge * 0.16),
      subColor: rgba(pal.goldRgb, 0.36)
    });
    ctx.restore();

    // [Z2] Text-Behind-Subject 人物后方巨幅景深车速
    const spdPos = drawInterwovenSpeedBack(ctx, {
      cx: heroCx,
      y: speedY,
      size: speedSz,
      speedStr: speedStr,
      rawData: d,
      soc: rawSoc,
      fillColor: pal.accent,
      glowRgb: pal.goldRgb,
      shadowColor: rgba(pal.accentRgb, 0.24),
      strokeColor: rgba(pal.goldRgb, 0.48),
      paraX: gyro.paraX,
      paraY: gyro.paraY,
      u: u,
      depthScale: depthScale
    });
    const tiltTag = Math.abs(gyro.leanDeg) >= 1.5 ? (" · " + (gyro.leanDeg > 0 ? "R " : "L ") + Math.round(Math.abs(gyro.leanDeg)) + "°") : "";
    ctx.drawText(modeLabel + " · " + modeKey.toUpperCase() + tiltTag, spdPos.x, spdPos.y - speedSz * 0.48, {
      size: Math.max(11, 13 * u), font: "din", weight: "heavy", align: "center", baseline: "middle", monoDigits: true, color: pal.goldBright
    });

    // [Z3] 人物主体（反向前景视差 + 2.5D 透视微缩 + 背光辉光 + Light-Wrap + 底部融雾）
    const heroOff = gyro.offset(0.90, u, depthScale);
    const subj = gyro.subjectTransform(depthScale);
    const hcx = heroCx + heroOff.x;
    const hcy = heroCy + Math.sin(now * 2.2) * 5 * u + heroOff.y;

    ctx.save();
    ctx.clipRect(safe.x, stageTop, safe.w, Math.max(80, stageClipBot - stageTop), 0);
    ctx.setShadow(24 * u * depthScale, rgba(pal.accentRgb, 0.34 + state.wingSurge * 0.26), 0, 0);
    if (HERO_IMAGE) {
      const bMix = BOOST_IMAGE ? ZeewhoUtils.smoothstep(ZeewhoUtils.clamp((state.boostMix - 0.12) / 0.72, 0, 1)) : 0;
      if (BOOST_IMAGE && bMix <= 0.02) ctx.drawImage(BOOST_IMAGE, -9999, -9999, 2, 2, { alpha: 0.01 });
      if (bMix < 0.98) {
        ctx.drawImage(HERO_IMAGE, hcx, hcy, imgSize, imgSize, {
          rotationDeg: subj.rotationDeg, scaleX: subj.scaleX, scaleY: subj.scaleY, alpha: 1 - bMix * 0.95
        });
      }
      if (BOOST_IMAGE && bMix > 0.02) {
        ctx.drawImage(BOOST_IMAGE, hcx, hcy, imgSize * 1.05, imgSize * 1.05, {
          rotationDeg: subj.rotationDeg * 1.15, scaleX: subj.scaleX, scaleY: subj.scaleY, alpha: bMix
        });
      }
    } else {
      drawPlaceholderHero(ctx, hcx, hcy, imgSize, subj.rotationDeg, pal, u, state.wingSurge);
    }
    ctx.clearShadow();

    // Light-Wrap 环境光包边 + 底部融雾
    ctx.drawRadialGlow(hcx, hcy - imgSize * 0.22, imgSize * 0.30, rgba(pal.goldRgb, 0.14 + state.wingSurge * 0.14), "rgba(0,0,0,0)");
    ctx.drawRadialGlow(hcx, hcy + ringR * 0.16, imgSize * 0.25, rgba(isRegen ? hexToRgb(pal.regen) : pal.goldRgb, 0.15), "rgba(0,0,0,0)");
    const mistH = Math.max(52 * u, (stageClipBot - stageTop) * 0.20);
    ctx.fillLinearGradient(safe.x, stageClipBot - mistH, fxMaxX - safe.x, mistH, 0, stageClipBot - mistH, 0, stageClipBot, ["rgba(4,3,13,0)", "rgba(4,3,13,0.44)", pal.skyBot], [0, 0.58, 1]);
    ctx.restore();

    // [Z3.4] Typography Interweaving 前景镂空车速轮廓穿插
    drawInterwovenSpeedFrontContour(ctx, {
      cx: heroCx,
      y: speedY,
      size: speedSz,
      speedStr: speedStr,
      clipTop: hcy - imgSize * 0.46,
      clipBot: hcy - imgSize * 0.06,
      paraX: gyro.paraX,
      paraY: gyro.paraY,
      u: u,
      depthScale: depthScale,
      strokeColor: rgba([255, 248, 232], 0.36 + state.wingSurge * 0.16)
    });

    // [Z4] 前景 3D 数据光环 + 前景丝带功率波 + 暗曜石挡位扣 + 浮光遥测节点
    const ringFrontOff = gyro.offset(1.0, u, depthScale);
    const rfx = heroCx + ringFrontOff.x;
    const rfy = heroCy + ringR * 0.13 + ringFrontOff.y;
    if (showRings) {
      drawTiltedDataRing(ctx, rfx, rfy, ringR, speedRatio, socRatio, isRegen, gyro.paraX, gyro.paraY, pal, u, true, depthScale);
    }
    drawPowerRibbon(ctx, waveLeft, waveRight, waveY, 38 * u, state.powerHistory, hasPower, isRegen, now, speedRatio, pal, u, true);

    // 暗曜石琉璃挡位扣
    const perspY = ZeewhoUtils.clamp(0.27 + gyro.paraY * 0.085 * depthScale, 0.16, 0.40);
    const claspY = rfy + ringR * perspY + 14 * u;
    const pillW = 148 * u, pillH = 24 * u;
    ctx.fillRect(rfx - pillW * 0.5, claspY - pillH * 0.5, pillW, pillH, "rgba(8, 5, 20, 0.82)", pillH * 0.5);
    ctx.strokeRect(rfx - pillW * 0.5, claspY - pillH * 0.5, pillW, pillH, rgba(pal.goldRgb, 0.42), 1.2 * u, pillH * 0.5);
    ctx.drawText("km/h", rfx - 26 * u, claspY, { size: 12 * u, font: "din", weight: "bold", align: "right", baseline: "middle", color: pal.textPrimary });
    ctx.drawText(gear || "--", rfx, claspY, { size: 15 * u, font: "din", weight: "heavy", align: "center", baseline: "middle", monoDigits: true, color: pal.accent });
    ctx.drawText(isRegen ? "动能回充" : (state.boostMix > 0.4 ? "BOOST" : modeLabel), rfx + 26 * u, claspY, {
      size: 12 * u, font: "din", weight: "heavy", align: "left", baseline: "middle", color: pal.goldBright
    });

    if (!inNav) {
      const uiOff = gyro.offset(0.46, u, depthScale);
      const padX = Math.max(18, 24 * u);
      const lx = safe.x + padX + uiOff.x, rx = safe.right - padX + uiOff.x;
      const uy = stageTop + skyH * 0.28 + uiOff.y, ly = stageTop + skyH * 0.78 + uiOff.y;
      const socCol = isLowSoc ? pal.warn : pal.regen;
      ctx.drawText("剩余电量", lx, uy - 22 * u, { size: 11.5 * u, font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted });
      ctx.drawText((rawSoc != null ? Math.round(state.smoothSoc) : "--") + "%", lx, uy + 10 * u, { size: 42 * u, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: socCol });
      ctx.drawText("续航 " + (rangeKm != null ? Math.round(rangeKm) + " km" : "-- km"), lx, uy + 46 * u, { size: 18 * u, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.goldBright });
      ctx.drawText("电压 " + (voltage != null ? voltage.toFixed(1) + " V" : "-- V"), lx, uy + 70 * u, { size: 13 * u, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary });

      const pwrParts = hasPower ? formatPowerParts(state.smoothPower, powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }) : { full: "-- W" };
      ctx.drawText("实时功率 · " + (isRegen ? "REGEN" : "OUT"), rx, uy - 22 * u, { size: 11.5 * u, font: "system", weight: "bold", align: "right", baseline: "middle", color: isRegen ? pal.regen : pal.textMuted });
      ctx.drawText(pwrParts.full, rx, uy + 10 * u, { size: 38 * u, font: "din", weight: "heavy", align: "right", baseline: "middle", monoDigits: true, color: isRegen ? pal.regen : pal.accent });

      if (showTire) {
        ctx.drawText("双轮胎压 (BAR)", lx, ly - 16 * u, { size: 11 * u, font: "system", weight: "bold", align: "left", baseline: "middle", color: pal.textMuted });
        ctx.drawText("前 " + (frontBar != null ? frontBar.toFixed(2) : "--") + "  后 " + (rearBar != null ? rearBar.toFixed(2) : "--"), lx, ly + 10 * u, {
          size: 20 * u, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true,
          color: (isTireAbnormal(frontBar) || isTireAbnormal(rearBar)) ? pal.danger : pal.textPrimary
        });
      }
      ctx.drawText("本次里程 · TRIP", rx, ly - 16 * u, { size: 11 * u, font: "system", weight: "bold", align: "right", baseline: "middle", color: pal.textMuted });
      ctx.drawText(distanceKm != null ? (distanceKm.toFixed(1) + " km") : "-- km", rx, ly + 10 * u, {
        size: 22 * u, font: "din", weight: "heavy", align: "right", baseline: "middle", monoDigits: true, color: pal.textPrimary
      });
    } else {
      // 导航分屏底部兜底 3 栏 + 右侧高德导航
      const deck = makeRect(safe.x + 12 * u, botBar.y - navDeckH, navLeftW, navDeckH);
      ctx.fillRect(deck.x, deck.y, deck.w, deck.h, "rgba(8, 5, 20, 0.86)", 6 * u);
      const pwrFull = hasPower ? formatPowerParts(state.smoothPower, powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }).full : "-- W";
      ctx.drawText((rawSoc != null ? Math.round(state.smoothSoc) + "%" : "--%") + " · " + (rangeKm != null ? Math.round(rangeKm) + "km" : "--"), deck.x + 12 * u, deck.y + deck.h * 0.5, { size: 15 * u, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.regen });
      ctx.drawText(pwrFull, deck.x + deck.w * 0.5, deck.y + deck.h * 0.5, { size: 15 * u, font: "din", weight: "heavy", align: "center", baseline: "middle", monoDigits: true, color: pal.accent });
      ctx.drawText("前 " + (frontBar != null ? frontBar.toFixed(2) : "--") + " / 后 " + (rearBar != null ? rearBar.toFixed(2) : "--"), deck.right - 12 * u, deck.y + deck.h * 0.5, { size: 13 * u, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.info });
      if (navActive) {
        const nx = safe.x + 12 * u + navLeftW + 12 * u;
        ctx.drawNavViewport(nx, stageTop + 6 * u, Math.max(120, safe.right - 12 * u - nx), Math.max(120, botBar.y - stageTop - 12 * u), {
          style: "seamless", accentColor: pal.accent, bgColor: "#060414", radius: 8 * u, alpha: ZeewhoUtils.clamp(state.navMix, 0.05, 1)
        });
      }
    }

    // [Z5] 前景 f/1.4 虚化光斑（强正向视差，导航模式下绝不越过地图）
    if (showBokeh) {
      const fgOff = gyro.offset(2.2, u, depthScale);
      const orbs = [{ x: 0.07, y: 0.24, r: 22 }, { x: 0.92, y: 0.30, r: 24 }, { x: 0.20, y: 0.80, r: 16 }, { x: 0.82, y: 0.76, r: 18 }];
      for (let i = 0; i < orbs.length; i++) {
        const bx = W * orbs[i].x + fgOff.x;
        const by = H * orbs[i].y + fgOff.y;
        if (bx > fxMaxX) continue;
        const col = i % 2 === 0 ? pal.accentRgb : pal.goldRgb;
        ctx.drawRadialGlow(bx, by, orbs[i].r * 1.4 * u, rgba(col, 0.22), "rgba(0,0,0,0)");
        ctx.strokeCircle(bx, by, orbs[i].r * 0.78 * u, rgba(col, 0.28), 1.2 * u);
      }
    }

    // T2/T3 无框顶底状态栏
    if (showBars) {
      const cyT = topBar.y + topBar.h * 0.5;
      ctx.drawText((d.time && d.time.hhmm) || "--:--", topBar.x + 16 * u, cyT, { size: 14 * u, font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.textPrimary });
      ctx.drawText(d.device && d.device.bleConnected ? "BLE 已连" : "BLE 离线", topBar.x + topBar.w * 0.5, cyT, { size: 12 * u, font: "system", weight: "bold", align: "center", baseline: "middle", color: d.device && d.device.bleConnected ? pal.regen : pal.textMuted });
      ctx.drawText("手机 " + (isFiniteNumber(d.device && d.device.phoneBatteryPct) ? Math.round(d.device.phoneBatteryPct) + "%" : "--%"), topBar.right - 16 * u, cyT, { size: 12 * u, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.textPrimary });

      const cyB = botBar.y + botBar.h * 0.5;
      const rightSafe = m.showScreenInfo ? 128 * u : 0;
      const vdiff = resolveVdiffStatus(vdiffV);
      ctx.drawText("总里程 " + (odometerKm != null ? Math.round(odometerKm) + " km" : "-- km"), botBar.x + 16 * u, cyB, { size: 12 * u, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary });
      ctx.drawText("电机 " + (motorTempC != null ? Math.round(motorTempC) + "°C" : "--") + " / 电池 " + (batteryTempC != null ? Math.round(batteryTempC) + "°C" : "--"), botBar.x + botBar.w * 0.35, cyB, { size: 12 * u, font: "din", weight: "bold", align: "center", baseline: "middle", monoDigits: true, color: pal.textSecondary });
      ctx.drawText(vdiff ? ("压差 " + vdiff.text) : "压差 --", botBar.x + botBar.w * 0.66, cyB, { size: 12 * u, font: "din", weight: "bold", align: "center", baseline: "middle", monoDigits: true, color: vdiff ? vdiff.color : pal.textMuted });
      ctx.drawText(headingDeg != null ? ("航向 " + formatCompassDirection(headingDeg, "zh") + " " + Math.round(((headingDeg % 360) + 360) % 360) + "°") : "航向 --", botBar.right - 16 * u - rightSafe, cyB, { size: 12 * u, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: pal.info });
    }

    L.drawScreenInfo(ctx, m, { bg: "rgba(8, 5, 20, 0.90)", border: pal.accent, color: pal.textPrimary, align: "bottom-right" });
  }
});
