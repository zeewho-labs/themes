/// <reference path="../../devkit/types/zeewho-theme.d.ts" />
// @include shared/layout-fallback.js
// @include shared/telemetry.js
// @include shared/color.js
// @include shared/speed-battery-fill.js

// AKIRA 1988 · 曜红光轨 (com.zeewho.style.akira-88)
// Spatial skeleton: Eccentric 240-deg open chronograph bezel + 3-layer crimson
// light-trail horizon + frameless hairline telemetry bays + twin-rotor 2WD TPMS
// blueprint + 64-pt phosphor power oscilloscope + seamless nav split.

const AKIRA_ASSETS = {
  titaniumSheen: "assets/titanium_sheen.png"
};

const AKIRA_PALETTES = {
  sport: {
    key: "sport",
    zh: "运动",
    en: "SPORT",
    code: "M-03",
    accent: "#E61E32",
    rgb: [230, 30, 50],
    bright: "#FF5466",
    brightRgb: [255, 84, 102],
    hotCore: "#FFF2F4",
    redline: "#FF6A1A",
    redlineRgb: [255, 106, 26],
    trailDeep: [132, 12, 26],
    trailMid: [230, 30, 50],
    trailLead: [255, 148, 158]
  },
  street: {
    key: "street",
    zh: "街道",
    en: "STREET",
    code: "M-02",
    accent: "#E8A849",
    rgb: [232, 168, 73],
    bright: "#FFD285",
    brightRgb: [255, 210, 133],
    hotCore: "#FFF8EB",
    redline: "#E61E32",
    redlineRgb: [230, 30, 50],
    trailDeep: [118, 74, 18],
    trailMid: [232, 168, 73],
    trailLead: [255, 224, 168]
  },
  eco: {
    key: "eco",
    zh: "经济",
    en: "ECO",
    code: "M-01",
    accent: "#2EE6B8",
    rgb: [46, 230, 184],
    bright: "#8BF7DA",
    brightRgb: [139, 247, 218],
    hotCore: "#EEFFF9",
    redline: "#E8A849",
    redlineRgb: [232, 168, 73],
    trailDeep: [16, 98, 78],
    trailMid: [46, 230, 184],
    trailLead: [182, 255, 236]
  }
};

const REGEN_RGB = [28, 224, 160];
const REGEN_HEX = "#1CE0A0";
const ALERT_RGB = [255, 46, 59];
const ALERT_HEX = "#FF2E3B";

ZeewhoTheme.register({
  onInit(env, state) {
    state.env = env || { width: 1024, height: 600, pixelWidth: 1024, pixelHeight: 600 };
    if (!state.inited) {
      state.smoothSpeed = 0;
      state.smoothSpeedVel = 0;
      state.smoothPower = 0;
      state.smoothPowerVel = 0;
      state.smoothSoc = 0;
      state.smoothLean = 0;
      state.smoothG = 0;
      state.navMix = 0;
      state.boostMix = 0;
      state.palR = 230;
      state.palG = 30;
      state.palB = 50;
      state.brightR = 255;
      state.brightG = 84;
      state.brightB = 102;
      state.speedDisplayInt = 0;
      state.powerUseKw = false;
      state.powerHistory = [];
      state.histTimer = 0;
      state.warmedAssets = false;
    }
  },

  onRender(ctx, d, state) {
    const hw = resolveHardwareTelemetry(d);
    d = enrichTelemetryFrame(d, hw);

    const L = resolveLayoutAPI();
    const m = L.metrics(d, state, { refW: 1024, refH: 600 });
    const safe = m.safe;
    const W = safe.w;
    const H = safe.h;
    const u = m.u;
    const aspect = W / Math.max(1, H);
    const isUltraWide = aspect >= 2.28;
    const isNarrow = aspect < 1.72;

    const settings = (d && d.settings) || {};
    const rideModeSet = String(settings.rideMode || "车辆同步");
    const accentPaletteSet = String(settings.accentPalette || "模式联动");
    const powerUnitSet = String(settings.powerUnit || "自适应");
    const redlinePct = ZeewhoUtils.clamp(
      settings.redlinePct != null && isFinite(Number(settings.redlinePct)) ? Number(settings.redlinePct) : 85,
      65,
      95
    );
    const showLeadingZeros = settings.showLeadingZeros !== false;
    const showLightTrail = settings.showLightTrail !== false;
    const showScope = settings.showScope !== false;
    const showTirePressure = settings.showTirePressure !== false;
    const showStatusBars = settings.showStatusBars !== false;
    const speedFontScale = resolveScalePercent(settings.speedFontScale, 0.75, 1.35);
    const barFontScale = resolveScalePercent(settings.barFontScale, 0.80, 1.30);

    const dt = ZeewhoUtils.clamp((d.time && d.time.dt) || 0.016, 0.001, 0.25);
    const now = (d.time && d.time.nowSec) || 0;

    // Frame-0 silent preload for offline brushed-titanium texture
    if (!state.warmedAssets) {
      ctx.drawImage(AKIRA_ASSETS.titaniumSheen, -2, -2, 1, 1, { alpha: 0 });
      state.warmedAssets = true;
    }

    // Telemetry extraction with strict null-safety
    const dev = d.device || {};
    const bleOn = Boolean(dev.bleConnected);
    const navActive = Boolean(d.nav && d.nav.active);

    const spd = d.speed || {};
    const hasSpeed = spd.kmh != null && isFinite(Number(spd.kmh)) && spd.source !== "none";
    const rawSpeed = hasSpeed ? Math.max(0, Number(spd.kmh)) : 0;
    const scaleMax = Math.max(40, Number(spd.maxScaleKmh) || 100);

    const bat = d.battery || {};
    const hasSoc = bat.soc != null && isFinite(Number(bat.soc));
    const rawSoc = hasSoc ? ZeewhoUtils.clamp(Number(bat.soc), 0, 100) : 0;
    const hasPower = bat.powerW != null && isFinite(Number(bat.powerW));
    const rawPower = hasPower ? Number(bat.powerW) : 0;
    const hasVolt = bat.voltage != null && isFinite(Number(bat.voltage));
    const isCharging = Boolean(bat.isCharging);

    const drv = d.drive || {};
    const rawGear = drv.gear != null ? String(drv.gear).trim().toUpperCase() : null;
    const validGear = (rawGear === "P" || rawGear === "D" || rawGear === "R") ? rawGear : null;
    const isPark = Boolean(bleOn && validGear === "P" && rawSpeed < 0.5);
    const isCruise = Boolean(drv.isCruise);
    const isFault = Boolean(drv.isFault);
    const rawLean = drv.leanDeg != null && isFinite(Number(drv.leanDeg)) ? Number(drv.leanDeg) : 0;
    const rawG = drv.longitudinalG != null && isFinite(Number(drv.longitudinalG)) ? Number(drv.longitudinalG) : 0;

    const modeKey = resolveModeKey(rideModeSet, drv.mode, bleOn);
    const modeSpec = AKIRA_PALETTES[modeKey] || AKIRA_PALETTES.sport;
    const visualPal = resolveVisualPalette(accentPaletteSet, modeSpec);

    const isLowSoc = hasSoc && rawSoc <= 20;
    const isRegen = hasPower && rawPower < -15;
    const boostTarget = (!isRegen && !isPark)
      ? ZeewhoUtils.clamp(Math.max((rawSpeed - 62) / 28, hasPower ? (rawPower - 3200) / 2200 : 0), 0, 1)
      : 0;

    // First-frame instant settle vs smooth critically-damped runtime tracking
    if (!state.inited) {
      state.smoothSpeed = rawSpeed;
      state.smoothSpeedVel = 0;
      state.smoothPower = rawPower;
      state.smoothPowerVel = 0;
      state.smoothSoc = rawSoc;
      state.smoothLean = rawLean;
      state.smoothG = rawG;
      state.navMix = navActive ? 1 : 0;
      state.boostMix = boostTarget;
      state.palR = visualPal.rgb[0];
      state.palG = visualPal.rgb[1];
      state.palB = visualPal.rgb[2];
      state.brightR = visualPal.brightRgb[0];
      state.brightG = visualPal.brightRgb[1];
      state.brightB = visualPal.brightRgb[2];
      state.speedDisplayInt = Math.round(rawSpeed);
      state.powerUseKw = resolvePowerUseKw(rawPower, powerUnitSet, false, { thresholdW: 1000, hysteresisW: 900 });
      state.powerHistory = buildInitialPowerHistory(hasPower ? rawPower : 0);
      state.histTimer = 0;
      state.inited = true;
    } else {
      const spStep = stepCriticallyDampedSpring(state.smoothSpeed, state.smoothSpeedVel || 0, rawSpeed, 15.0, dt);
      state.smoothSpeed = Math.max(0, spStep[0]);
      state.smoothSpeedVel = spStep[1];

      const pwStep = stepCriticallyDampedSpring(state.smoothPower, state.smoothPowerVel || 0, rawPower, 13.0, dt);
      state.smoothPower = pwStep[0];
      state.smoothPowerVel = pwStep[1];

      state.smoothSoc = ZeewhoUtils.damp(state.smoothSoc, rawSoc, 8.5, dt);
      state.smoothLean = ZeewhoUtils.damp(state.smoothLean, rawLean, 10, dt);
      state.smoothG = ZeewhoUtils.damp(state.smoothG, rawG, 10, dt);
      state.navMix = ZeewhoUtils.damp(state.navMix, navActive ? 1 : 0, 10, dt);
      state.boostMix = ZeewhoUtils.damp(state.boostMix, boostTarget, 6.5, dt);

      state.palR = ZeewhoUtils.damp(state.palR, visualPal.rgb[0], 8, dt);
      state.palG = ZeewhoUtils.damp(state.palG, visualPal.rgb[1], 8, dt);
      state.palB = ZeewhoUtils.damp(state.palB, visualPal.rgb[2], 8, dt);
      state.brightR = ZeewhoUtils.damp(state.brightR, visualPal.brightRgb[0], 8, dt);
      state.brightG = ZeewhoUtils.damp(state.brightG, visualPal.brightRgb[1], 8, dt);
      state.brightB = ZeewhoUtils.damp(state.brightB, visualPal.brightRgb[2], 8, dt);

      state.speedDisplayInt = applySpeedHysteresis(state.speedDisplayInt, state.smoothSpeed, rawSpeed);
      state.powerUseKw = resolvePowerUseKw(state.smoothPower, powerUnitSet, Boolean(state.powerUseKw), {
        thresholdW: 1000,
        hysteresisW: 900
      });
    }

    // 64-point phosphor oscilloscope ring buffer (single step per frame)
    state.histTimer = (state.histTimer || 0) + dt;
    if (state.histTimer >= 0.085) {
      state.histTimer = 0;
      if (!Array.isArray(state.powerHistory)) state.powerHistory = buildInitialPowerHistory(0);
      state.powerHistory.push(hasPower ? state.smoothPower : 0);
      if (state.powerHistory.length > 64) state.powerHistory.shift();
    }

    const smoothRgb = [Math.round(state.palR), Math.round(state.palG), Math.round(state.palB)];
    const smoothBrightRgb = [Math.round(state.brightR), Math.round(state.brightG), Math.round(state.brightB)];
    const smoothRegen = hasPower && state.smoothPower < -15;
    const alertPulse = 0.52 + 0.48 * (0.5 + 0.5 * Math.sin(now * 7.4));
    const lowPulse = isLowSoc ? alertPulse : 1.0;
    const faultPulse = isFault ? alertPulse : 1.0;

    // =========================================================================
    // LAYER 1: Deep Obsidian Anti-Glare Canvas + Pre-baked Brushed Titanium Sheen
    // =========================================================================
    ctx.clear("#050608");
    ctx.fillLinearGradient(
      0, 0, m.w, m.h,
      0, 0, 0, m.h,
      ["#090C12", "#050608", "#030406"],
      [0, 0.52, 1],
      0
    );
    ctx.drawImage(AKIRA_ASSETS.titaniumSheen, 0, 0, m.w, m.h, { anchorX: 0, anchorY: 0, alpha: 0.90 });

    // Subtle atmospheric horizon wash matching current spectrum (no heavy blur)
    drawAmbientCockpitWash(ctx, safe, smoothRgb, smoothRegen, state.boostMix, isFault, alertPulse);

    // =========================================================================
    // LAYOUT METRICS: Kaneda Lacquer Lips + T2 Eyebrow + T3 Bus + Main Body
    // =========================================================================
    const lipW = Math.round(ZeewhoUtils.clamp(W * (isNarrow ? 0.012 : 0.014), 7 * u, 15 * u));
    const lipPad = Math.round(ZeewhoUtils.clamp(W * 0.013, 8 * u, 18 * u));
    const sideGutter = lipW + lipPad;
    const innerX = safe.x + sideGutter;
    const innerW = Math.max(240, W - sideGutter * 2);

    const topBarH = showStatusBars
      ? Math.round(ZeewhoUtils.clamp(H * (aspect > 2.0 ? 0.088 : 0.084), 32 * u, 52 * u))
      : 0;
    const botBarH = showStatusBars
      ? Math.round(ZeewhoUtils.clamp(H * (aspect > 2.0 ? 0.076 : 0.072), 28 * u, 44 * u))
      : 0;
    const topBarY = safe.y + Math.round(2 * u);
    const botBarY = safe.bottom - botBarH - Math.round(2 * u);

    const bodyTop = showStatusBars
      ? (topBarY + topBarH + Math.round(5 * u))
      : (safe.y + Math.round(28 * u));
    const bodyBottom = showStatusBars
      ? (botBarY - Math.round(5 * u))
      : (safe.bottom - Math.round(8 * u));
    const bodyRect = makeRect(innerX, bodyTop, innerW, Math.max(150, bodyBottom - bodyTop));

    // =========================================================================
    // LAYER 2: Kaneda Deep Crimson Lacquer CNC Outer Framing Lips (<=2% width)
    // =========================================================================
    drawKanedaLacquerLips(ctx, safe, bodyRect, lipW, u, modeKey, state.boostMix, isFault, faultPulse);

    // Subtle SOL registration micro-crosshairs at stage corners (fade out during nav to avoid bottom-left dock overlap)
    if (state.navMix < 0.92) {
      drawSolRegistrationMarks(ctx, bodyRect, u, smoothRgb, 1 - state.navMix);
    }

    // Shared view context passed into sub-renderers
    const vc = {
      u: u,
      hw: hw,
      aspect: aspect,
      isNarrow: isNarrow,
      isUltraWide: isUltraWide,
      now: now,
      bleOn: bleOn,
      navActive: navActive,
      hasSpeed: hasSpeed,
      speedKmh: state.smoothSpeed,
      speedInt: state.speedDisplayInt,
      scaleMax: scaleMax,
      hasSoc: hasSoc,
      soc: state.smoothSoc,
      hasPower: hasPower,
      powerW: state.smoothPower,
      powerUseKw: Boolean(state.powerUseKw),
      hasVolt: hasVolt,
      voltage: hasVolt ? Number(bat.voltage) : null,
      isCharging: isCharging,
      isPark: isPark,
      isLowSoc: isLowSoc,
      isRegen: smoothRegen,
      isCruise: isCruise,
      isFault: isFault,
      lowPulse: lowPulse,
      faultPulse: faultPulse,
      alertPulse: alertPulse,
      boostMix: state.boostMix,
      gear: validGear,
      leanDeg: state.smoothLean,
      longG: state.smoothG,
      modeSpec: modeSpec,
      pal: visualPal,
      smoothRgb: smoothRgb,
      smoothBrightRgb: smoothBrightRgb,
      redlinePct: redlinePct,
      powerUnitSet: powerUnitSet,
      showLeadingZeros: showLeadingZeros,
      showLightTrail: showLightTrail,
      showScope: showScope,
      showTirePressure: showTirePressure,
      showStatusBars: showStatusBars,
      speedFontScale: speedFontScale,
      barFontScale: barFontScale,
      powerHistory: state.powerHistory || [],
      speedBatteryFill: resolveSpeedBatteryFill(d, rgbStr(smoothBrightRgb))
    };

    // =========================================================================
    // LAYER 3: Main Driving Stage <-> Seamless Navigation Split-Screen
    // =========================================================================
    const nonNavAlpha = ZeewhoUtils.clamp(1 - state.navMix * 1.85, 0, 1);
    if (nonNavAlpha > 0.01) {
      ctx.save();
      ctx.setAlpha(nonNavAlpha);
      drawMainChronoStage(ctx, bodyRect, d, vc);
      ctx.restore();
    }

    if (state.navMix > 0.02) {
      drawNavSplitStage(ctx, bodyRect, d, state.navMix, vc);
    }

    // =========================================================================
    // LAYER 4: T2 Top Eyebrow Bar & T3 Bottom Engineering Bus (or Fallback)
    // =========================================================================
    const showInfoBadge = Boolean(m.showScreenInfo && !m.hostHandled);
    if (showStatusBars) {
      drawTopEyebrowBar(
        ctx,
        makeRect(innerX, topBarY, innerW, topBarH),
        d,
        vc,
        showInfoBadge
      );

      let badgeReserveW = 0;
      if (showInfoBadge) {
        const infoFs = Math.max(10, Math.min(15, 12 * Math.max(0.8, u)));
        const infoLabel = m.pw + "×" + m.ph + " · " + m.aspectText;
        const tw = ctx.measureText(infoLabel, { size: infoFs, font: "din", weight: "bold", monoDigits: true }).width;
        badgeReserveW = Math.min(innerW * 0.34, tw + Math.max(22, 26 * u));
      }

      drawBottomEngineeringBus(
        ctx,
        makeRect(innerX, botBarY, innerW, botBarH),
        d,
        vc,
        badgeReserveW
      );
    } else {
      drawNoBarsFallbackStrip(ctx, makeRect(innerX, safe.y + Math.round(4 * u), innerW, Math.round(22 * u)), d, vc);
    }

    // =========================================================================
    // LAYER 5: Standard ZEEWHO Screen Resolution Pill (aligned inside inner stage)
    // =========================================================================
    const innerMetrics = copyMetricsWithSafe(m, L.inset(safe, 0, sideGutter, 0, sideGutter));
    L.drawScreenInfo(ctx, innerMetrics, {
      bg: "rgba(10, 12, 18, 0.90)",
      border: rgba(smoothRgb, 0.52),
      color: "#ECF2F8",
      margin: Math.round(6 * u),
      align: "bottom-right"
    });
  }
});

// ============================================================================
// 1. Atmospheric Wash, Kaneda Lacquer Lips & SOL Registration Marks
// ============================================================================

function drawAmbientCockpitWash(ctx, safe, rgb, isRegen, boostMix, isFault, alertPulse) {
  // Always keep main left chrono atmospheric wash faithful to true riding mode (never green-tint SPORT on regen)
  const glowRgb = isFault ? ALERT_RGB : rgb;
  const baseA = isFault ? (0.14 * alertPulse) : (0.09 + 0.08 * boostMix);
  const cx = safe.x + safe.w * 0.34;
  const cy = safe.y + safe.h * 0.52;
  const r = Math.max(safe.w, safe.h) * 0.56;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1.35, 0.72);
  ctx.drawRadialGlow(0, 0, r, rgba(glowRgb, baseA), "rgba(0, 0, 0, 0)");
  ctx.restore();

  // Subtle lower-right horizon bloom when accelerating hard or regenerating
  if (isRegen && !isFault) {
    ctx.save();
    ctx.translate(safe.x + safe.w * 0.54, safe.y + safe.h * 0.56);
    ctx.scale(1.2, 0.55);
    ctx.drawRadialGlow(0, 0, safe.w * 0.22, rgba(REGEN_RGB, 0.08), "rgba(0, 0, 0, 0)");
    ctx.restore();
  } else if (boostMix > 0.08 && !isFault) {
    ctx.save();
    ctx.translate(safe.x + safe.w * 0.74, safe.y + safe.h * 0.52);
    ctx.scale(1.5, 0.45);
    ctx.drawRadialGlow(0, 0, safe.w * 0.32, rgba(glowRgb, 0.14 * boostMix), "rgba(0, 0, 0, 0)");
    ctx.restore();
  }
}

function drawKanedaLacquerLips(ctx, safe, bodyRect, lipW, u, modeKey, boostMix, isFault, faultPulse) {
  const topY = bodyRect.y + Math.round(bodyRect.h * 0.04);
  const h = Math.max(80, Math.round(bodyRect.h * 0.92));
  const chamY = Math.round(ZeewhoUtils.clamp(lipW * 2.1, 14 * u, 30 * u));
  const satAlpha = isFault ? (0.72 + 0.28 * faultPulse) : (modeKey === "eco" ? 0.64 : (modeKey === "street" ? 0.80 : 0.96));

  const drawLip = (isRight) => {
    const x0 = isRight ? (safe.right - lipW) : safe.x;
    const x1 = isRight ? safe.right : (safe.x + lipW);
    const innerX = isRight ? x0 : x1;
    const outerX = isRight ? x1 : x0;
    const bevelX = isRight ? (x0 + lipW * 0.35) : (x1 - lipW * 0.35);

    ctx.save();
    ctx.setAlpha(satAlpha);

    // Tapered aerodynamic fairing silhouette
    ctx.beginPath();
    ctx.moveTo(outerX, topY);
    ctx.lineTo(innerX, topY + chamY);
    ctx.lineTo(innerX, topY + h - chamY);
    ctx.lineTo(outerX, topY + h);
    ctx.closePath();
    ctx.clipPath(false);

    // Multi-pass automotive crimson metallic lacquer gradient
    ctx.fillLinearGradient(
      x0, topY, lipW, h,
      outerX, topY, innerX, topY,
      ["#38040A", "#9E101D", "#E61E32", "#FF4A58", "#6C0A14"],
      [0, 0.32, 0.64, 0.84, 1],
      0
    );

    // Vertical clearcoat gloss gradient (bright upper-mid crown, deep shadowed bottom)
    ctx.fillLinearGradient(
      x0, topY, lipW, h,
      x0, topY, x0, topY + h,
      ["rgba(255, 225, 228, 0.26)", "rgba(255, 120, 130, 0.06)", "rgba(0, 0, 0, 0.36)"],
      [0, 0.42, 1],
      0
    );

    // Sharp 1px clearcoat specular ridge along inner chamfer
    ctx.drawLine(bevelX, topY + chamY * 0.6, bevelX, topY + h - chamY * 0.6, "rgba(255, 226, 230, 0.56)", Math.max(1, 1.1 * u), "butt");
    ctx.restore();

    // Restrained ruby-crimson reflection bleeding into cockpit rim on high power / boost
    if (boostMix > 0.08) {
      const rubyFactor = modeKey === "sport" ? 0.34 : 0.18;
      const washW = Math.round(lipW * 3.4);
      const wx = isRight ? (innerX - washW) : innerX;
      ctx.fillLinearGradient(
        wx, topY + chamY * 0.5, washW, h - chamY,
        innerX, topY, isRight ? wx : (wx + washW), topY,
        [`rgba(230, 30, 50, ${(rubyFactor * boostMix).toFixed(3)})`, `rgba(255, 72, 90, ${(rubyFactor * 0.35 * boostMix).toFixed(3)})`, "rgba(230, 30, 50, 0)"],
        [0, 0.38, 1],
        0
      );
      // Inner lip luminous ruby edge highlight
      ctx.drawLine(
        innerX, topY + chamY, innerX, topY + h - chamY,
        `rgba(255, 110, 126, ${(0.55 * boostMix).toFixed(3)})`, Math.max(1.2, 1.5 * u), "butt"
      );
    }

    // Recessed titanium CNC countersunk micro-screws (top & bottom)
    if (lipW >= 8) {
      const sx = x0 + lipW * 0.5;
      const sr = Math.max(1.6, lipW * 0.19);
      const screwYs = [topY + chamY + 12 * u, topY + h - chamY - 12 * u];
      for (let i = 0; i < screwYs.length; i++) {
        const syPos = screwYs[i];
        ctx.fillCircle(sx, syPos, sr + 0.8, "rgba(6, 7, 10, 0.85)");
        ctx.strokeCircle(sx, syPos, sr, "rgba(218, 226, 238, 0.45)", 0.8);
        ctx.drawLine(sx - sr * 0.55, syPos - sr * 0.55, sx + sr * 0.55, syPos + sr * 0.55, "rgba(20, 24, 30, 0.9)", 0.8, "butt");
      }
    }
  };

  drawLip(false);
  drawLip(true);
}

function drawSolRegistrationMarks(ctx, rect, u, rgb, alpha) {
  const a = alpha != null ? ZeewhoUtils.clamp(alpha, 0, 1) : 1;
  if (a <= 0.02) return;
  const arm = Math.round(8 * u);
  const col = `rgba(186, 200, 220, ${(0.18 * a).toFixed(3)})`;
  const accentCol = rgba(rgb, 0.32 * a);
  const lw = Math.max(1, 1.0 * u);

  // Subtle optical corner registration marks
  ctx.drawLine(rect.x, rect.y, rect.x + arm, rect.y, accentCol, lw, "square");
  ctx.drawLine(rect.x, rect.y, rect.x, rect.y + arm, accentCol, lw, "square");
  ctx.drawLine(rect.right - arm, rect.y, rect.right, rect.y, col, lw, "square");
  ctx.drawLine(rect.right, rect.y, rect.right, rect.y + arm, col, lw, "square");
  ctx.drawLine(rect.x, rect.bottom, rect.x + arm, rect.bottom, col, lw, "square");
  ctx.drawLine(rect.x, rect.bottom - arm, rect.x, rect.bottom, col, lw, "square");
  ctx.drawLine(rect.right - arm, rect.bottom, rect.right, rect.bottom, col, lw, "square");
  ctx.drawLine(rect.right, rect.bottom - arm, rect.right, rect.bottom, col, lw, "square");
}

// ============================================================================
// 2. Main Driving Stage (3-Tier Aspect Topology: Compact / Wide / Ultra-Wide)
// ============================================================================

function drawMainChronoStage(ctx, body, d, vc) {
  const u = vc.u;
  const cy = body.y + body.h * 0.50;

  let dialR;
  let dialCx;
  let rightWingRect;
  let ultraLeftRect = null;

  if (vc.isUltraWide) {
    // Tier 3 (aspect >= 2.28, e.g. 1920x720):
    // [Left 21% SOL Scope + G/Lean Reticle] | [Center-Left 240° Chrono] ===> [Right 45% Horizon & Telemetry]
    const gap = Math.round(ZeewhoUtils.clamp(body.w * 0.016, 16 * u, 28 * u));
    const leftW = Math.round(ZeewhoUtils.clamp(body.w * 0.215, 220 * u, 390 * u));
    ultraLeftRect = makeRect(body.x, body.y + Math.round(8 * u), leftW, body.h - Math.round(16 * u));

    dialR = Math.round(Math.min(body.h * 0.465, body.w * 0.165));
    dialCx = ultraLeftRect.right + gap + dialR;
    const wingX = dialCx + dialR + Math.round(24 * u);
    rightWingRect = makeRect(wingX, body.y, Math.max(220, body.right - wingX), body.h);
  } else {
    // Tier 1 (Narrow/Standard: 800x480, 1024x600) & Tier 2 (Wide: 848x480, 1280x720, 1600x770, 1024x480):
    // [Left-Eccentric 240° Open Chrono Bezel] ===> [Horizontal Light-Trail Horizon & Right Frameless Stack]
    const maxRByW = body.w * (vc.isNarrow ? 0.236 : 0.246);
    const maxRByH = body.h * 0.468;
    dialR = Math.round(Math.min(maxRByW, maxRByH));
    const leftLeadPad = Math.round(ZeewhoUtils.clamp((body.w - dialR * 4.0) * 0.14, 6 * u, 30 * u));
    dialCx = body.x + dialR + leftLeadPad;
    const wingGap = Math.round(ZeewhoUtils.clamp(body.w * 0.020, 14 * u, 32 * u));
    const wingX = dialCx + dialR + wingGap;
    rightWingRect = makeRect(wingX, body.y, Math.max(180, body.right - wingX), body.h);
  }

  // Horizon Y sits cleanly on the open 3-o'clock portal of the eccentric bezel
  const horizonY = Math.round(cy + dialR * 0.02);

  // 1) Draw Signature 3-Layer Horizontal Light-Trail Horizon (bridges dial portal -> right edge)
  const portalStartX = dialCx + Math.round(dialR * 0.70);
  const trailRect = makeRect(
    portalStartX,
    horizonY - Math.round(18 * u),
    Math.max(120, body.right - portalStartX),
    Math.round(36 * u)
  );
  drawPowerLightTrailHorizon(ctx, trailRect, horizonY, rightWingRect.x, vc, false);

  // 2) Ultra-Wide Dedicated Left SOL Oscilloscope & Optical Dynamics Reticle
  if (ultraLeftRect) {
    drawUltraWideLeftSolWing(ctx, ultraLeftRect, d, vc);
  }

  // 3) Eccentric 240° Open Chronograph Bezel + Custom Vector Speed Engine
  drawChronoBezel(ctx, dialCx, cy, dialR, d, vc, false);

  // 3b) Continuous Optical Horizon Conduit emerging out of the open 3-o'clock bezel portal into the zero-point jewel
  drawPortalConduitBridge(ctx, dialCx, dialR, horizonY, trailRect, vc);

  // 4) Frameless Right Optical Telemetry Wing (Above & Below Light-Trail Horizon)
  drawRightOpticalWing(ctx, rightWingRect, horizonY, d, vc, Boolean(ultraLeftRect));
}

// ============================================================================
// 3. Eccentric 240° Open Chronograph Bezel + Custom Akira Vector Digits
// ============================================================================

function drawChronoBezel(ctx, cx, cy, r, d, vc, isCompactNav) {
  const u = vc.u;
  const startDeg = 105; // 6:30 o'clock (natural tachometer zero)
  const endDeg = 345;   // 2:30 o'clock (just above horizontal light-trail portal)
  const sweepDeg = endDeg - startDeg; // exact 240 deg

  const speedFrac = vc.hasSpeed ? ZeewhoUtils.clamp(vc.speedKmh / vc.scaleMax, 0, 1.03) : 0;
  const clampedFrac = ZeewhoUtils.clamp(speedFrac, 0, 1);
  const activeDeg = startDeg + sweepDeg * clampedFrac;
  const redFrac = ZeewhoUtils.clamp(vc.redlinePct / 100, 0.65, 0.95);
  const redStartDeg = startDeg + sweepDeg * redFrac;

  // Decouple bezel velocity spectrum from REGEN: dial always honors true ride mode (or FAULT)
  const activeRgb = vc.isFault ? ALERT_RGB : vc.smoothRgb;
  const brightRgb = vc.isFault ? [255, 130, 138] : vc.smoothBrightRgb;

  // --- A. Recessed Space-Vision Obsidian Cavity ---
  ctx.fillCircle(cx, cy, r * 0.96, "#06080C");
  ctx.drawRadialGlow(
    cx - r * 0.08,
    cy - r * 0.06,
    r * 0.95,
    rgba(activeRgb, vc.isPark ? 0.04 : (0.10 + 0.08 * vc.boostMix)),
    "rgba(4, 6, 10, 0)"
  );

  // Inner concentric horological engraving rings + 135-deg Zaratsu inner rehaut specular ring
  ctx.strokeCircle(cx, cy, r * 0.74, "rgba(186, 200, 220, 0.08)", Math.max(0.8, 0.9 * u));
  ctx.strokeCircle(cx, cy, r * 0.56, "rgba(186, 200, 220, 0.05)", Math.max(0.7, 0.8 * u));
  // 1px 135-degree cold-silver rehaut bevel highlight ring
  ctx.drawArc(cx, cy, r * 0.922, 135, 295, "rgba(232, 242, 255, 0.34)", Math.max(0.9, 1.1 * u), "butt");
  ctx.drawArc(cx, cy, r * 0.922, 295, 345, "rgba(186, 204, 228, 0.14)", Math.max(0.8, 0.9 * u), "butt");

  // Subtle SOL axis crosshairs at 9, 12, 6 o'clock (zero clutter near center digits)
  const crossCol = "rgba(195, 210, 228, 0.16)";
  ctx.drawLine(cx - r * 0.76, cy, cx - r * 0.68, cy, crossCol, 1, "butt");
  ctx.drawLine(cx, cy - r * 0.76, cx, cy - r * 0.68, crossCol, 1, "butt");
  ctx.drawLine(cx, cy + r * 0.68, cx, cy + r * 0.76, crossCol, 1, "butt");

  // --- B. Zaratsu Double-Bevel Brushed Titanium Outer Bezel (105° -> 345°) ---
  const bezelLw = Math.max(5, r * 0.055);
  const bezelR = r - bezelLw * 0.5;
  // Dark outer groove
  ctx.drawArc(cx, cy, bezelR, startDeg - 1, endDeg + 1, "#020305", bezelLw + 3.2 * u, "butt");
  // Satin smoked titanium body
  ctx.drawArc(cx, cy, bezelR, startDeg, endDeg, "#232934", bezelLw, "butt");
  // Outer Zaratsu mirror specular edge
  ctx.drawArc(cx, cy, r - 0.8, startDeg, endDeg, "rgba(232, 240, 250, 0.50)", Math.max(1.0, 1.3 * u), "butt");
  // Inner diamond-cut chamfer lip
  ctx.drawArc(cx, cy, r - bezelLw + 0.8, startDeg, endDeg, "rgba(146, 160, 180, 0.26)", Math.max(0.8, 1.0 * u), "butt");
  // Signature Akira crimson lacquer accent hairline nested on outer bezel rim
  const lacquerRimCol = vc.modeSpec.key === "sport"
    ? "rgba(230, 30, 50, 0.84)"
    : "rgba(196, 28, 44, 0.36)";
  ctx.drawArc(cx, cy, r + 1.2 * u, startDeg + 6, endDeg - 4, lacquerRimCol, Math.max(1.2, 1.6 * u), "butt");

  // Lower-right stabilizer counter-collar (34° -> 95°), framing open 3-o'clock optical gate (-15°..+34°)
  const subStart = 34;
  const subEnd = 95;
  ctx.drawArc(cx, cy, bezelR, subStart, subEnd, "#171C24", bezelLw * 0.62, "butt");
  ctx.drawArc(cx, cy, r - bezelLw * 0.20, subStart, subEnd, "rgba(210, 224, 242, 0.24)", Math.max(0.8, 1.0 * u), "butt");
  // Precision end-cap bevel ticks flanking the open horizontal optical portal
  drawRadialBezelCap(ctx, cx, cy, r - bezelLw * 1.1, r + 1.5 * u, endDeg, rgba(activeRgb, 0.85), Math.max(1.6, 2.0 * u));
  drawRadialBezelCap(ctx, cx, cy, r - bezelLw * 0.9, r + 1.0 * u, subStart, "rgba(210, 224, 242, 0.45)", Math.max(1.2, 1.6 * u));

  // --- C. Recessed Ceramic Glaze Redline Track & Dual-Zone Luminous Active Sweep ---
  const trackR = r * 0.868;
  const trackW = Math.max(6, r * 0.080);
  // Dark recessed VFD groove
  ctx.drawArc(cx, cy, trackR, startDeg, endDeg, "rgba(18, 22, 30, 0.92)", trackW, "butt");

  // Ceramic ruby-amber redline glaze zone
  const redRgb = vc.pal.redlineRgb;
  const redGlazeA = vc.modeSpec.key === "eco" ? 0.14 : 0.28;
  ctx.drawArc(cx, cy, trackR, redStartDeg, endDeg, rgba(redRgb, redGlazeA), trackW, "butt");
  ctx.drawArc(cx, cy, trackR + trackW * 0.44, redStartDeg, endDeg, rgba(redRgb, vc.modeSpec.key === "eco" ? 0.55 : 0.92), Math.max(1.8, 2.4 * u), "butt");

  // Active illuminated velocity sweep:
  // 0 -> min(activeDeg, redStartDeg) ALWAYS preserves pure mode color (e.g. AKIRA Crimson Ruby #E61E32),
  // ONLY the over-redline segment (redStartDeg -> activeDeg) adds incandescent ruby-orange overdrive flare!
  if (clampedFrac > 0.008 && !vc.isPark) {
    const mainEndDeg = Math.min(activeDeg, redStartDeg);
    if (mainEndDeg > startDeg + 0.5) {
      ctx.drawArc(cx, cy, trackR, startDeg, mainEndDeg, rgba(activeRgb, 0.26), trackW * 1.24, "butt");
      ctx.drawArc(cx, cy, trackR, startDeg, mainEndDeg, rgba(activeRgb, 0.84), trackW * 0.58, "butt");
      const hotStart = Math.max(startDeg, mainEndDeg - 30);
      ctx.drawArc(cx, cy, trackR, hotStart, mainEndDeg, rgba(brightRgb, 0.96), trackW * 0.34, "butt");
    }
    if (activeDeg > redStartDeg + 0.4) {
      // Over-redline blazing crimson-vermilion-white overdrive highlight
      const overRgb = vc.modeSpec.key === "sport" ? [255, 62, 38] : redRgb;
      ctx.drawArc(cx, cy, trackR, redStartDeg, activeDeg, rgba(overRgb, 0.38), trackW * 1.32, "butt");
      ctx.drawArc(cx, cy, trackR, redStartDeg, activeDeg, rgba(overRgb, 0.94), trackW * 0.64, "butt");
      ctx.drawArc(cx, cy, trackR, redStartDeg, activeDeg, "rgba(255, 224, 212, 0.92)", trackW * 0.26, "butt");
    }
  }

  // --- D. 51-Tick Grand Seiko Diamond-Cut Micro-Scale (exact 2 km/h per micro-tick on 100 scale) ---
  const majorCount = 10;
  const subDiv = isCompactNav ? 4 : 5;
  const totalTicks = majorCount * subDiv;
  const outerTickR = r * 0.916;
  const majorInR = r * (isCompactNav ? 0.824 : 0.802);
  const midInR = r * (isCompactNav ? 0.850 : 0.838);
  const microInR = r * (isCompactNav ? 0.872 : 0.865);
  const labelR = r * (isCompactNav ? 0.672 : 0.684);
  const labelFs = Math.max(9.0, Math.round(ZeewhoUtils.clamp(r * (isCompactNav ? 0.086 : 0.075), 9.0, 18.5 * u)));

  for (let i = 0; i <= totalTicks; i++) {
    const frac = i / totalTicks;
    const deg = startDeg + sweepDeg * frac;
    const rad = (deg * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);

    const isMajor = i % subDiv === 0;
    const majorIdx = Math.round(i / subDiv);
    const isHeroMajor = isMajor && (majorIdx % 2 === 0); // 0, 20, 40, 60, 80, 100
    const isRed = frac >= redFrac - 0.002;
    const isLit = !vc.isPark && frac <= clampedFrac + 0.006;

    if (isHeroMajor) {
      // Zaratsu diamond-faceted double-bevel major baton marker
      const tipR = majorInR - r * (isCompactNav ? 0.008 : 0.012);
      const halfW = Math.max(1.4, r * 0.011);
      const px = -sinA * halfW;
      const py = cosA * halfW;
      const xOut = cx + cosA * outerTickR;
      const yOut = cy + sinA * outerTickR;
      const xIn = cx + cosA * tipR;
      const yIn = cy + sinA * tipR;

      const batonFill = isRed
        ? (isLit ? "#FF824A" : rgba(redRgb, 0.88))
        : (isLit ? "#FFFFFF" : "#C4CFDE");

      ctx.beginPath();
      ctx.moveTo(xOut + px, yOut + py);
      ctx.lineTo(xOut - px, yOut - py);
      ctx.lineTo(xIn - px * 0.45, yIn - py * 0.45);
      ctx.lineTo(xIn + px * 0.45, yIn + py * 0.45);
      ctx.closePath();
      ctx.fillPath(batonFill, false);

      // Diamond specular ridge along one side of the baton
      ctx.drawLine(xOut + px * 0.45, yOut + py * 0.45, xIn + px * 0.2, yIn + py * 0.2, "rgba(255, 255, 255, 0.72)", 0.8, "butt");

      // Scale numeral at hero majors (0, 20, 40, 60, 80, 100)
      if (!isCompactNav || majorIdx % 2 === 0) {
        const val = Math.round(vc.scaleMax * frac);
        const lx = cx + cosA * labelR;
        const ly = cy + sinA * labelR;
        const numCol = isRed
          ? (isLit ? "#FF8A54" : rgba(redRgb, 0.82))
          : (isLit ? "#F6FAFF" : "rgba(168, 180, 198, 0.70)");
        ctx.drawText(String(val), lx, ly, {
          size: labelFs,
          font: "din",
          weight: isLit ? "heavy" : "bold",
          align: "center",
          baseline: "middle",
          color: numCol,
          monoDigits: true
        });
      }
    } else if (isMajor) {
      // Mid-step (10, 30, 50, 70, 90) brushed platinum baton
      const col = isRed
        ? rgba(redRgb, isLit ? 0.96 : 0.70)
        : (isLit ? "rgba(246, 250, 255, 0.94)" : "rgba(176, 188, 206, 0.56)");
      ctx.drawLine(
        cx + cosA * midInR, cy + sinA * midInR,
        cx + cosA * outerTickR, cy + sinA * outerTickR,
        col, Math.max(1.4, r * 0.0085), "butt"
      );
    } else {
      // Fine 0.9px horological etched micro-tick
      const col = isRed
        ? rgba(redRgb, isLit ? 0.82 : 0.40)
        : (isLit ? rgba(brightRgb, 0.86) : "rgba(148, 162, 182, 0.28)");
      ctx.drawLine(
        cx + cosA * microInR, cy + sinA * microInR,
        cx + cosA * outerTickR, cy + sinA * outerTickR,
        col, Math.max(0.85, 0.95 * u), "butt"
      );
    }
  }

  // --- E. Zaratsu Faceted Floating Perimeter Sword Needle (strictly outside numeral ring -> ZERO occlusion!) ---
  if (!vc.isPark) {
    const nRad = (activeDeg * Math.PI) / 180;
    const cosN = Math.cos(nRad);
    const sinN = Math.sin(nRad);
    const px = -sinN;
    const py = cosN;

    const tipR = r * 0.945;
    const shoulderR = r * (isCompactNav ? 0.855 : 0.835);
    const tailR = r * (isCompactNav ? 0.798 : 0.772);
    const halfBase = Math.max(2.2, r * (isCompactNav ? 0.019 : 0.021));
    const inRed = clampedFrac >= redFrac;
    const tipGlowCol = inRed ? vc.pal.redline : rgbStr(activeRgb);

    ctx.save();
    // Controlled setShadow #1: luminous optical cursor aura
    ctx.setShadow(9 * u, tipGlowCol, 0, 0);
    // Bright platinum upper facet
    ctx.beginPath();
    ctx.moveTo(cx + cosN * tipR, cy + sinN * tipR);
    ctx.lineTo(cx + cosN * shoulderR + px * halfBase, cy + sinN * shoulderR + py * halfBase);
    ctx.lineTo(cx + cosN * tailR, cy + sinN * tailR);
    ctx.closePath();
    ctx.fillPath("#FFFFFF", false);
    ctx.clearShadow();

    // Darker Zaratsu brushed lower facet (creates genuine 3D knife-edge watch hand)
    ctx.beginPath();
    ctx.moveTo(cx + cosN * tipR, cy + sinN * tipR);
    ctx.lineTo(cx + cosN * shoulderR - px * halfBase, cy + sinN * shoulderR - py * halfBase);
    ctx.lineTo(cx + cosN * tailR, cy + sinN * tailR);
    ctx.closePath();
    ctx.fillPath("#9AA7BA", false);

    // Crimson/mode luminous razor tip accent (street mode keeps signature crimson needle tip!)
    const tipAccent = vc.modeSpec.key === "street" ? "#E61E32" : tipGlowCol;
    ctx.drawLine(
      cx + cosN * (r * 0.86), cy + sinN * (r * 0.86),
      cx + cosN * tipR, cy + sinN * tipR,
      tipAccent, Math.max(1.7, 2.1 * u), "round"
    );
    ctx.restore();
  }

  // --- F. Giant Custom Polygon Vector Speed Digits (T0 Hero Focus) ---
  const spdCy = cy - r * (isCompactNav ? 0.105 : 0.08);
  const baseDigH = r * (isCompactNav ? 0.43 : 0.475) * vc.speedFontScale;
  const maxDigH = Math.min(r * (isCompactNav ? 0.50 : 0.56), (r * 1.22) / 2.08);
  const digH = Math.round(ZeewhoUtils.clamp(Math.min(baseDigH, maxDigH), 32 * u, 165 * u));
  const spdVal = vc.hasSpeed ? Math.min(999, Math.max(0, vc.speedInt)) : null;

  ctx.save();
  // Controlled setShadow #2: deep Space-Vision floating drop shadow
  ctx.setShadow(12 * u, "rgba(0, 0, 0, 0.92)", 0, 3 * u);
  drawAkiraSpeed3(ctx, cx + r * 0.02, spdCy, digH, spdVal, vc.showLeadingZeros, vc.isPark, vc.isFault, u, vc.speedBatteryFill);
  ctx.clearShadow();
  ctx.restore();

  // Wide-tracked KM/H unit directly beneath digits
  const unitY = spdCy + digH * 0.5 + Math.round(Math.max(8, r * (isCompactNav ? 0.068 : 0.075)));
  const unitFs = Math.max(9.5, Math.round(ZeewhoUtils.clamp(r * (isCompactNav ? 0.088 : 0.082), 9.5, 20 * u)));
  ctx.drawText(vc.isPark ? "STANDBY · 驻车" : "KM/H", cx + r * 0.02, unitY, {
    size: unitFs,
    font: "din",
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: vc.isPark ? "#E8A849" : "rgba(208, 220, 236, 0.84)",
    kern: vc.isPark ? 0.8 : 2.2
  });

  // --- G. Mechanical Calendar-Window Gear [P/D/R] + Bilingual Mode Engraving ---
  const rowY = unitY + Math.round(Math.max(19, r * (isCompactNav ? 0.165 : 0.185)));
  const gearH = Math.round(ZeewhoUtils.clamp(r * (isCompactNav ? 0.175 : 0.165), 20 * u, 42 * u));
  const gearW = Math.round(gearH * 1.06);
  const gearText = vc.isFault ? "!" : (vc.gear || (vc.bleOn ? "D" : "G"));
  const gearCol = vc.isFault
    ? ALERT_HEX
    : (gearText === "P" ? "#AEB8C8" : (gearText === "R" ? "#F5A623" : (gearText === "G" ? "#4EA8FF" : "#FFFFFF")));

  const modeLabelText = vc.bleOn
    ? (vc.modeSpec.en + " · " + vc.modeSpec.zh)
    : "GPS · 独立测速";
  const modeFs = Math.max(10.5, Math.round(ZeewhoUtils.clamp(r * (isCompactNav ? 0.095 : 0.086), 10.5, 22 * u)));
  const modeStyle = {
    size: modeFs,
    font: "din",
    weight: "heavy",
    align: "left",
    baseline: "middle",
    color: vc.isFault ? ALERT_HEX : (vc.bleOn ? rgbStr(brightRgb) : "#5CB4FF")
  };
  const modeTw = Math.min(r * 0.92, ctx.measureText(modeLabelText, modeStyle).width);
  const gapGm = Math.round(Math.max(8, r * 0.055));
  const totalRowW = gearW + gapGm + modeTw;
  const gearX = cx + r * 0.02 - totalRowW * 0.5;
  const gearY = rowY - gearH * 0.5;

  // Recessed machined watch calendar window for P / D / R
  const winR = Math.round(3.5 * u);
  ctx.fillLinearGradient(
    gearX, gearY, gearW, gearH,
    gearX, gearY, gearX, gearY + gearH,
    ["#0B0E14", "#151A24", "#0C0F16"],
    [0, 0.5, 1],
    winR
  );
  const gearBorder = vc.isFault
    ? rgba(ALERT_RGB, vc.faultPulse)
    : (gearText === "R" ? "rgba(245, 166, 35, 0.78)" : rgba(activeRgb, 0.64));
  ctx.strokeRect(gearX, gearY, gearW, gearH, gearBorder, Math.max(1.2, 1.4 * u), winR);
  // Top 1px metallic bezel gleam inside gear window
  ctx.drawLine(gearX + 3, gearY + 1, gearX + gearW - 3, gearY + 1, "rgba(255, 255, 255, 0.30)", 1, "butt");

  drawAkiraGlyph(ctx, gearText, gearX + gearW * 0.5, rowY, gearW * 0.52, gearH * 0.62, gearCol);

  // Mode title & optional CRUISE / FAULT micro-status underneath
  ctx.drawText(modeLabelText, gearX + gearW + gapGm, rowY, Object.assign({ maxWidth: r * 0.92 }, modeStyle));

  const hw = vc.hw;
  const chronoAlert = formatHardwareAlertText(hw, "FAULT ALERT", 14);
  if (chronoAlert || vc.isCruise || (hw && hw.isBraking)) {
    const pillY = rowY + gearH * 0.5 + Math.round(11 * u);
    const pillTxt = chronoAlert || (hw && hw.isBraking ? "BRAKE · 制动" : "CRUISE CONTROL");
    const pillCol = chronoAlert ? ALERT_HEX : (hw && hw.isBraking ? "#FF9F43" : "#38BDF8");
    ctx.drawText(pillTxt, cx + r * 0.02, pillY, {
      size: Math.max(8.5, Math.round(modeFs * 0.74)),
      font: "din",
      weight: "heavy",
      align: "center",
      baseline: "middle",
      color: chronoAlert ? rgba(ALERT_RGB, vc.faultPulse) : pillCol,
      kern: 1.0,
      maxWidth: r * 1.15
    });
  } else if (hw && hw.imuActive && hw.leanDeg != null) {
    const pillY = rowY + gearH * 0.5 + Math.round(11 * u);
    const imuBrief = formatHardwareImuSummary(hw);
    ctx.drawText(imuBrief.leanDirText + " · " + imuBrief.gText, cx + r * 0.02, pillY, {
      size: Math.max(8.5, Math.round(modeFs * 0.72)),
      font: "din",
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: "rgba(182, 198, 222, 0.76)",
      monoDigits: true
    });
  }

  // --- H. Ultra-Delicate 35° Sapphire AR Anti-Reflective Crystal Sheen (3.8% alpha max) ---
  ctx.save();
  ctx.beginPath();
  ctx.pathArc(cx, cy, r * 0.92, 0, 360, false);
  ctx.closePath();
  ctx.clipPath(false);
  ctx.fillLinearGradient(
    cx - r, cy - r, r * 2, r * 2,
    cx - r * 0.72, cy - r * 0.85, cx + r * 0.25, cy + r * 0.18,
    ["rgba(220, 236, 255, 0.042)", "rgba(220, 236, 255, 0.014)", "rgba(220, 236, 255, 0)"],
    [0, 0.42, 1],
    0
  );
  ctx.restore();
}

function drawRadialBezelCap(ctx, cx, cy, r1, r2, deg, color, lw) {
  const rad = (deg * Math.PI) / 180;
  ctx.drawLine(
    cx + Math.cos(rad) * r1,
    cy + Math.sin(rad) * r1,
    cx + Math.cos(rad) * r2,
    cy + Math.sin(rad) * r2,
    color,
    lw,
    "butt"
  );
}

function drawPortalConduitBridge(ctx, dialCx, dialR, horizonY, trailRect, vc) {
  // Continuous Zaratsu platinum-to-mode optical conduit emerging straight out of the
  // open 3-o'clock bezel aperture right into the zero-point jewel node
  const u = vc.u;
  const zeroX = Math.round(trailRect.x + trailRect.w * 0.20);
  const startX = dialCx + Math.round(dialR * 0.68);
  const endX = zeroX - Math.round(6 * u);
  if (endX <= startX + 4) return;

  const spanW = endX - startX;
  const conduitRgb = vc.isRegen ? REGEN_RGB : vc.smoothRgb;
  const brightRgb = vc.isRegen ? [155, 255, 226] : vc.smoothBrightRgb;

  // Delicate outer upper/lower guide hairlines framing the open bezel mouth
  const gateX = dialCx + Math.round(dialR * 0.86);
  const guideGap = Math.max(4.5, 6.2 * u);
  ctx.fillLinearGradient(
    gateX, horizonY - guideGap, Math.max(8, endX - gateX), 1,
    gateX, horizonY, endX, horizonY,
    ["rgba(220, 234, 250, 0.04)", "rgba(220, 234, 250, 0.30)", "rgba(220, 234, 250, 0.14)"],
    [0, 0.55, 1],
    0
  );
  ctx.fillLinearGradient(
    gateX, horizonY + guideGap, Math.max(8, endX - gateX), 1,
    gateX, horizonY, endX, horizonY,
    ["rgba(220, 234, 250, 0.04)", "rgba(220, 234, 250, 0.30)", "rgba(220, 234, 250, 0.14)"],
    [0, 0.55, 1],
    0
  );

  // Subtle horizontal luminous axis filament piercing from bezel interior straight to zero node
  if (!vc.isPark) {
    ctx.fillLinearGradient(
      startX, horizonY - 2.2 * u, spanW, 4.4 * u,
      startX, horizonY, endX, horizonY,
      ["rgba(0, 0, 0, 0)", rgba(conduitRgb, 0.22 + 0.18 * vc.boostMix), rgba(brightRgb, 0.36)],
      [0, 0.55, 1],
      0
    );
  }
  ctx.fillLinearGradient(
    startX, horizonY - 0.5, spanW, 1.0,
    startX, horizonY, endX, horizonY,
    ["rgba(220, 234, 250, 0)", rgba(brightRgb, vc.isPark ? 0.24 : 0.78), "#FFFFFF"],
    [0, 0.62, 1],
    0
  );
}

// ============================================================================
// 4. Signature 3-Layer Long-Exposure Crimson Light-Trail Horizon (Power Bar)
// ============================================================================

function drawPowerLightTrailHorizon(ctx, rect, midY, rightWingStartX, vc, isCompactNav) {
  const u = vc.u;
  const x = rect.x;
  const w = rect.w;
  const barH = Math.max(6, Math.round((isCompactNav ? 8.5 : 12.0) * u));
  const halfH = barH * 0.5;

  // Zero-point optical node: sits at ~20% along the horizon so REGEN shoots left into
  // the bezel aperture and positive Drive shoots boldly rightward across the right wing
  const zeroFrac = isCompactNav ? 0.24 : 0.20;
  const zeroX = Math.round(x + w * zeroFrac);

  // Full-width architectural hairline horizon rule (Accuphase / Soarer precision beam)
  ctx.fillLinearGradient(
    x, midY - 0.6, w, 1.2,
    x, midY, x + w, midY,
    ["rgba(210, 224, 240, 0.08)", "rgba(220, 234, 250, 0.30)", "rgba(210, 224, 240, 0.12)"],
    [0, 0.35, 1],
    0
  );

  // Dark milled VFD slot track
  const trackR = Math.round(barH * 0.42);
  ctx.fillRect(x, midY - halfH, w, barH, "rgba(16, 20, 28, 0.90)", trackR);
  ctx.strokeRect(x, midY - halfH, w, barH, "rgba(205, 220, 240, 0.16)", 1, trackR);

  // Subtle 12° slanted VFD cell dividers inside the dark slot
  const cellStep = Math.max(7, Math.round((isCompactNav ? 9 : 11.5) * u));
  const slant = barH * 0.36;
  ctx.save();
  ctx.clipRect(x + 1, midY - halfH + 1, Math.max(2, w - 2), Math.max(2, barH - 2), trackR);
  for (let gx = x + cellStep; gx < x + w; gx += cellStep) {
    ctx.drawLine(gx, midY + halfH, gx + slant, midY - halfH, "rgba(4, 6, 10, 0.52)", 1.1, "butt");
  }
  ctx.restore();

  // Compute active power excursion
  const hasPower = vc.hasPower && !vc.isPark;
  const curP = hasPower ? vc.powerW : 0;
  const maxPosW = 6200;
  const maxRegW = 2000;
  const dotR = Math.max(3.2, (isCompactNav ? 3.8 : 4.6) * u);
  const gapZero = dotR + 3 * u;

  if (hasPower && curP > 15) {
    // --- FORWARD POWER: 3-Layer Akira Long-Exposure Light Trail shooting RIGHT ---
    const maxSpan = Math.max(12, x + w - (zeroX + gapZero));
    const ratio = ZeewhoUtils.clamp(Math.pow(curP / maxPosW, 0.84), 0.04, 1);
    const beamW = Math.max(barH * 1.1, maxSpan * ratio);
    const startX = zeroX + gapZero;
    const tipX = startX + beamW;
    const isHighOut = curP >= 4200;

    // Sport boost stays richly Akira Crimson Ruby -> white-rose hot core (never fades to bland yellow)
    const midRgb = vc.smoothRgb;
    const leadRgb = (isHighOut && vc.modeSpec.key === "sport")
      ? [255, 118, 134]
      : (isHighOut ? mixRgb(vc.smoothBrightRgb, [255, 255, 255], 0.32) : vc.smoothBrightRgb);
    const deepRgb = mixRgb(midRgb, [18, 6, 10], 0.54);

    // Layer 1: Velvet Glaze Halo (long-exposure atmospheric bloom around light trail)
    if (vc.showLightTrail) {
      const bloomH = barH * 4.2;
      ctx.fillLinearGradient(
        startX - 8 * u, midY - bloomH * 0.5, beamW + 30 * u, bloomH,
        startX - 8 * u, midY, tipX + 22 * u, midY,
        [rgba(midRgb, 0.04), rgba(midRgb, 0.22), rgba(leadRgb, 0.34), "rgba(0, 0, 0, 0)"],
        [0, 0.45, 0.86, 1],
        0
      );
      // Forward optical spill glow at laser tip
      ctx.save();
      ctx.translate(tipX, midY);
      ctx.scale(2.4, 0.76);
      ctx.drawRadialGlow(0, 0, barH * 2.1, rgba(leadRgb, 0.48), "rgba(0, 0, 0, 0)");
      ctx.restore();
    }

    // Layer 2: Precision VFD Glaze Body with 12° slanted cell notches
    ctx.save();
    ctx.clipRect(startX, midY - halfH, beamW, barH, trackR);
    ctx.fillLinearGradient(
      startX, midY - halfH, beamW, barH,
      startX, midY, tipX, midY,
      [rgba(deepRgb, 0.88), rgba(midRgb, 0.98), rgbStr(leadRgb)],
      [0, 0.52, 1],
      0
    );
    // Crisp dark slanted cell micro-grooves across filled VFD trail
    for (let gx = startX + cellStep; gx < tipX - 4 * u; gx += cellStep) {
      ctx.drawLine(gx, midY + halfH, gx + slant, midY - halfH, "rgba(8, 6, 10, 0.42)", 1.0, "butt");
    }
    ctx.restore();

    // Layer 3: Incandescent White-Hot Core Filament + Laser Blade Tip (controlled setShadow #3)
    const coreH = Math.max(2.0, barH * 0.26);
    ctx.save();
    ctx.setShadow(10 * u, rgbStr(midRgb), 0, 0);
    ctx.fillLinearGradient(
      startX, midY - coreH * 0.5, beamW, coreH,
      startX, midY, tipX, midY,
      ["rgba(255, 255, 255, 0.26)", "rgba(255, 245, 246, 0.92)", vc.pal.hotCore],
      [0, 0.60, 1],
      coreH * 0.5
    );
    // Razor diamond tip cap
    const bladeW = Math.max(2.4, 3.2 * u);
    ctx.fillRect(tipX - bladeW * 0.5, midY - halfH - 2.0 * u, bladeW, barH + 4 * u, "#FFFFFF", 1);
    ctx.clearShadow();
    ctx.restore();

    // Dynamic long-exposure motion wisps trailing behind laser tip (12 layered filaments, zero lag)
    if (vc.showLightTrail && beamW > 22 * u && !isCompactNav) {
      const wispCount = 12;
      const flowSpd = 0.95 + 1.5 * ZeewhoUtils.clamp(vc.speedKmh / 90, 0, 1.2);
      for (let i = 0; i < wispCount; i++) {
        const seed = ((i * 37 + 13) % 23) / 23;
        const phase = (vc.now * flowSpd * (0.72 + seed * 0.68) + seed) % 1;
        const wx1 = ZeewhoUtils.lerp(tipX - 2 * u, startX + 6 * u, phase);
        const wLen = Math.min(wx1 - startX, (18 + 38 * (1 - phase)) * u);
        if (wLen < 4) continue;
        const lane = (i % 3);
        const wy = midY + ((i % 2 === 0 ? -1 : 1) * (halfH + (2.0 + lane * 2.6) * u));
        const wa = Math.sin(phase * Math.PI) * (0.34 + 0.42 * ratio) * (lane === 0 ? 1.0 : 0.72);
        const wCol = lane === 0 ? vc.pal.hotCore : rgbStr(leadRgb);
        ctx.save();
        ctx.setAlpha(ZeewhoUtils.clamp(wa, 0, 0.85));
        ctx.drawLine(wx1 - wLen, wy, wx1, wy, wCol, Math.max(0.85, (lane === 0 ? 1.35 : 0.95) * u), "round");
        ctx.restore();
      }
    }
  } else if (hasPower && curP < -15) {
    // --- REGEN BRAKING: Reverse Electric Jade Light Trail shooting LEFT into Bezel ---
    const maxSpan = Math.max(10, (zeroX - gapZero) - x);
    const ratio = ZeewhoUtils.clamp(Math.pow(Math.abs(curP) / maxRegW, 0.80), 0.12, 1);
    const beamW = Math.max(barH * 1.1, maxSpan * ratio);
    const endX = zeroX - gapZero;
    const tipX = endX - beamW;

    if (vc.showLightTrail) {
      const bloomH = barH * 3.6;
      ctx.fillLinearGradient(
        tipX - 10 * u, midY - bloomH * 0.5, beamW + 10 * u, bloomH,
        endX, midY, tipX - 10 * u, midY,
        ["rgba(28, 224, 160, 0.10)", "rgba(28, 224, 160, 0.36)", "rgba(28, 224, 160, 0)"],
        [0, 0.78, 1],
        0
      );
    }

    ctx.save();
    ctx.setShadow(9 * u, "rgba(28, 224, 160, 0.85)", 0, 0);
    ctx.fillLinearGradient(
      tipX, midY - halfH, beamW, barH,
      endX, midY, tipX, midY,
      ["rgba(14, 118, 86, 0.90)", REGEN_HEX, "#B8FFE8"],
      [0, 0.58, 1],
      trackR
    );
    const coreH = Math.max(1.8, barH * 0.26);
    ctx.fillRect(tipX + 2, midY - coreH * 0.5, Math.max(2, beamW - 4), coreH, "#E8FFF7", coreH * 0.5);
    ctx.clearShadow();
    ctx.restore();
  }

  // Zero-Point Precision Jewel Node
  ctx.fillCircle(zeroX, midY, dotR + 2.2 * u, "#06080C");
  ctx.strokeCircle(zeroX, midY, dotR + 1.3 * u, rgba(vc.isRegen ? REGEN_RGB : vc.smoothBrightRgb, 0.65), 1.1);
  ctx.fillCircle(zeroX, midY, dotR * 0.74, vc.isRegen ? REGEN_HEX : (hasPower ? "#FFFFFF" : "#6D7888"));

  // Subtle scale captions positioned cleanly ABOVE the horizon rail (zero crowding against lower 实时功率 title!)
  if (!isCompactNav && rightWingStartX != null) {
    const capY = midY - halfH - Math.round(5 * u);
    const capFs = Math.max(8, Math.round(9.2 * u));
    const capStyle = {
      size: capFs,
      font: "din",
      weight: "bold",
      baseline: "bottom",
      monoDigits: true
    };
    ctx.drawLine(zeroX, midY - halfH - 3 * u, zeroX, midY - halfH, "rgba(195, 210, 228, 0.45)", 1, "butt");
    ctx.drawText("0", zeroX, capY, Object.assign({ align: "center", color: "rgba(188, 202, 220, 0.72)" }, capStyle));
    ctx.drawText("6.0 kW", x + w, capY, Object.assign({ align: "right", color: "rgba(156, 170, 190, 0.64)" }, capStyle));
  }
}

// ============================================================================
// 5. Right Wing Frameless Hairline Telemetry Stack (Energy / Power / Scope / TPMS)
// ============================================================================

function drawRightOpticalWing(ctx, wing, horizonY, d, vc, scopeMovedToLeft) {
  const u = vc.u;
  const x = wing.x;
  const w = wing.w;
  const upperTop = wing.y + Math.round(4 * u);
  const upperBot = horizonY - Math.round(20 * u);
  const upperH = Math.max(72, upperBot - upperTop);

  const lowerTop = horizonY + Math.round(24 * u);
  const lowerBot = wing.bottom - Math.round(4 * u);
  const lowerH = Math.max(76, lowerBot - lowerTop);

  // ===========================================================================
  // UPPER ZONE: Hero Expected Range + Segmented SOC/Voltage + Trip Distance
  // ===========================================================================
  const upperSplitX = x + Math.round(w * 0.58);
  const leftColW = Math.max(100, upperSplitX - x - Math.round(14 * u));
  const rightColX = upperSplitX + Math.round(14 * u);
  const rightColW = Math.max(80, x + w - rightColX);

  // Vertical Zaratsu hairline separating Energy column from Trip column
  ctx.fillLinearGradient(
    upperSplitX, upperTop + 6 * u, 1, upperH - 12 * u,
    upperSplitX, upperTop, upperSplitX, upperBot,
    ["rgba(210, 224, 240, 0)", "rgba(210, 224, 240, 0.22)", "rgba(210, 224, 240, 0)"],
    [0, 0.5, 1],
    0
  );

  const trip = d.trip || {};
  const hasRange = trip.rangeKm != null && isFinite(Number(trip.rangeKm));
  const rangeNum = hasRange ? String(Math.round(Number(trip.rangeKm))) : "--";
  const socNum = vc.hasSoc ? String(Math.round(vc.soc)) + "%" : "--%";
  const voltStr = vc.hasVolt ? vc.voltage.toFixed(1) + " V" : "-- V";

  const lblFs = Math.max(9.5, Math.round(ZeewhoUtils.clamp(upperH * 0.088, 9.5 * u, 13 * u)));
  const rangeFs = Math.round(ZeewhoUtils.clamp(upperH * 0.34, 28 * u, 58 * u));
  const unitFs = Math.max(12, Math.round(rangeFs * 0.42));

  // Header row: Range caption + Charging/Low-SOC badge
  ctx.drawText("预计续航  RANGE", x, upperTop, {
    size: lblFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "top",
    color: vc.isLowSoc ? rgba(ALERT_RGB, vc.lowPulse) : "#8A97AA",
    kern: 1.0,
    maxWidth: leftColW * 0.76
  });
  if (vc.isLowSoc || vc.isCharging) {
    const tag = vc.isLowSoc ? "低电" : "充电中";
    const tCol = vc.isLowSoc ? ALERT_HEX : REGEN_HEX;
    ctx.drawText(tag, x + leftColW, upperTop, {
      size: lblFs,
      font: "din",
      weight: "heavy",
      align: "right",
      baseline: "top",
      color: vc.isLowSoc ? rgba(ALERT_RGB, vc.lowPulse) : tCol
    });
  }

  // Hero Range readout + SOC% aligned on the right of left column
  const rangeY = upperTop + Math.round(upperH * 0.37);
  const rangeStyle = {
    size: rangeFs,
    font: "din",
    weight: "heavy",
    align: "left",
    baseline: "middle",
    color: vc.isLowSoc ? ALERT_HEX : (hasRange ? "#F6F9FC" : "#646F80"),
    monoDigits: true
  };
  const rNumW = Math.min(leftColW * 0.56, ctx.measureText(rangeNum, rangeStyle).width);
  ctx.drawText(rangeNum, x, rangeY, Object.assign({ maxWidth: leftColW * 0.56 }, rangeStyle));
  ctx.drawText("km", x + rNumW + Math.round(5 * u), rangeY + Math.round(rangeFs * 0.14), {
    size: unitFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: "rgba(186, 200, 218, 0.84)"
  });

  // Bold SOC% readout anchored top-right of the energy bar
  const socFs = Math.round(ZeewhoUtils.clamp(upperH * 0.215, 18 * u, 34 * u));
  const socCol = vc.isLowSoc
    ? rgba(ALERT_RGB, vc.lowPulse)
    : (vc.isCharging ? REGEN_HEX : (vc.hasSoc ? "#EAF0F8" : "#646F80"));
  ctx.drawText(socNum, x + leftColW, rangeY + Math.round(rangeFs * 0.04), {
    size: socFs,
    font: "din",
    weight: "heavy",
    align: "right",
    baseline: "middle",
    color: socCol,
    monoDigits: true,
    maxWidth: leftColW * 0.38
  });

  // Segmented Precision VFD Battery Capsule Bar (20 micro-cells)
  const barY = upperTop + Math.round(upperH * 0.65);
  const barH = Math.max(8, Math.round(ZeewhoUtils.clamp(upperH * 0.105, 8 * u, 14 * u)));
  drawSegmentedSocBar(ctx, x, barY, leftColW, barH, vc.hasSoc ? vc.soc : 0, vc.hasSoc, vc.isLowSoc, vc.isCharging, vc.lowPulse, vc.smoothRgb, u);

  // Voltage & BMS source micro-row beneath SOC bar
  const subY = barY + barH + Math.round(Math.max(8, upperH * 0.11));
  const subFs = Math.max(10.5, Math.round(ZeewhoUtils.clamp(upperH * 0.115, 11 * u, 17 * u)));
  ctx.drawText(voltStr, x, subY, {
    size: subFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: vc.hasVolt ? "#C8D3E2" : "#646F80",
    monoDigits: true,
    maxWidth: leftColW * 0.52
  });
  const curAmp = d.battery && d.battery.current != null && isFinite(Number(d.battery.current))
    ? (Number(d.battery.current) >= 0 ? "+" : "") + Number(d.battery.current).toFixed(1) + " A"
    : "-- A";
  ctx.drawText(curAmp, x + leftColW, subY, {
    size: Math.round(subFs * 0.92),
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: vc.isRegen ? REGEN_HEX : "#8593A8",
    monoDigits: true,
    maxWidth: leftColW * 0.46
  });

  // --- Upper-Right Column: Trip Distance + Avg Speed + Max Speed (zero duplication with bottom bus!) ---
  const hasDist = trip.distanceKm != null && isFinite(Number(trip.distanceKm));
  const distStr = hasDist ? Number(trip.distanceKm).toFixed(1) : "--";
  const avgSpdStr = d.speed && d.speed.avgKmh != null && isFinite(Number(d.speed.avgKmh))
    ? Math.round(Number(d.speed.avgKmh)) + " km/h"
    : "--";
  const rawMaxSpd = d.speed && d.speed.maxKmh != null && isFinite(Number(d.speed.maxKmh))
    ? Math.max(Number(d.speed.maxKmh), vc.hasSpeed ? vc.speedKmh : 0)
    : null;
  const maxSpdStr = rawMaxSpd != null ? Math.round(rawMaxSpd) + " km/h" : "--";

  ctx.drawText("本次里程  TRIP", rightColX, upperTop, {
    size: lblFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "top",
    color: "#8A97AA",
    kern: 1.0,
    maxWidth: rightColW
  });

  const tripFs = Math.round(ZeewhoUtils.clamp(upperH * 0.275, 22 * u, 44 * u));
  const tripStyle = {
    size: tripFs,
    font: "din",
    weight: "heavy",
    align: "left",
    baseline: "middle",
    color: hasDist ? "#F2F6FC" : "#646F80",
    monoDigits: true
  };
  const tripW = Math.min(rightColW * 0.72, ctx.measureText(distStr, tripStyle).width);
  ctx.drawText(distStr, rightColX, rangeY, Object.assign({ maxWidth: rightColW * 0.72 }, tripStyle));
  ctx.drawText("km", rightColX + tripW + Math.round(4 * u), rangeY + Math.round(tripFs * 0.14), {
    size: Math.max(11, Math.round(tripFs * 0.44)),
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: "rgba(186, 200, 218, 0.80)"
  });

  // Secondary micro-rows under Trip: Avg Speed + Max Speed
  const metaRow1Y = barY + Math.round(barH * 0.45);
  ctx.drawText("均速", rightColX, metaRow1Y, {
    size: Math.round(subFs * 0.86),
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: "#768499"
  });
  ctx.drawText(avgSpdStr, rightColX + rightColW, metaRow1Y, {
    size: subFs,
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: "#DCE4F0",
    monoDigits: true,
    maxWidth: rightColW * 0.68
  });

  ctx.drawText("极速", rightColX, subY, {
    size: Math.round(subFs * 0.86),
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: "#768499"
  });
  ctx.drawText(maxSpdStr, rightColX + rightColW, subY, {
    size: subFs,
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: "#C4D0E0",
    monoDigits: true,
    maxWidth: rightColW * 0.68
  });

  // ===========================================================================
  // LOWER ZONE: Real-Time Power + Peak + 64-pt Scope | Twin-Rotor 2WD TPMS
  // ===========================================================================
  if (vc.showTirePressure) {
    const lowSplitX = x + Math.round(w * (scopeMovedToLeft ? 0.48 : 0.54));
    const pwrW = Math.max(110, lowSplitX - x - Math.round(12 * u));
    const tpmsX = lowSplitX + Math.round(12 * u);
    const tpmsW = Math.max(96, x + w - tpmsX);

    // Vertical Zaratsu hairline separating Power/Scope from Twin-Rotor TPMS
    ctx.fillLinearGradient(
      lowSplitX, lowerTop + 4 * u, 1, lowerH - 8 * u,
      lowSplitX, lowerTop, lowSplitX, lowerBot,
      ["rgba(210, 224, 240, 0)", "rgba(210, 224, 240, 0.22)", "rgba(210, 224, 240, 0)"],
      [0, 0.5, 1],
      0
    );

    drawLowerPowerAndScopeBay(ctx, makeRect(x, lowerTop, pwrW, lowerH), d, vc, !scopeMovedToLeft && vc.showScope);
    drawTwinRotorTpmsBay(ctx, makeRect(tpmsX, lowerTop, tpmsW, lowerH), d, vc);
  } else {
    drawLowerPowerAndScopeBay(ctx, makeRect(x, lowerTop, w, lowerH), d, vc, !scopeMovedToLeft && vc.showScope);
  }
}

function drawSegmentedSocBar(ctx, x, y, w, h, socVal, hasSoc, isLowSoc, isCharging, lowPulse, modeRgb, u) {
  const segCount = 20;
  const segGap = Math.max(1.5, Math.round(2.2 * u));
  const segW = (w - segGap * (segCount - 1)) / segCount;
  const litExact = hasSoc ? ZeewhoUtils.clamp(socVal / 100, 0, 1) * segCount : 0;

  for (let i = 0; i < segCount; i++) {
    const sx = x + i * (segW + segGap);
    const fillFrac = ZeewhoUtils.clamp(litExact - i, 0, 1);

    // Recessed unlit cell
    ctx.fillRect(sx, y, segW, h, "rgba(26, 32, 44, 0.86)", 1);

    if (fillFrac > 0.05) {
      let col;
      if (isLowSoc) {
        col = rgba(ALERT_RGB, lowPulse);
      } else if (isCharging) {
        col = REGEN_HEX;
      } else {
        // Uniform brushed cold platinum-white across all healthy cells (no distracting permanent orange block)
        col = i === Math.floor(litExact) ? "#FFFFFF" : "#DCE5F2";
      }
      ctx.fillRect(sx, y, Math.max(1.5, segW * fillFrac), h, col, 1);
    }
  }
  // Hairline 20% reserve threshold tick (between cell 4 and 5) + 50% midpoint index notch
  const resX = x + 4 * (segW + segGap) - segGap * 0.5;
  ctx.drawLine(resX, y - 2, resX, y + h + 2, isLowSoc ? ALERT_HEX : "rgba(232, 118, 62, 0.68)", Math.max(1, 1.1 * u), "butt");
  const midX = x + w * 0.5;
  ctx.drawLine(midX, y - 2, midX, y + h + 2, rgba(modeRgb, 0.45), 1, "butt");
}

function drawLowerPowerAndScopeBay(ctx, rect, d, vc, drawInlineScope) {
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;

  const lblFs = Math.max(9.5, Math.round(ZeewhoUtils.clamp(h * 0.088, 9.5 * u, 13 * u)));
  // Keep canonical telemetry name "实时功率" consistent across all states (per AGENTS.md)
  const titleText = vc.isRegen ? "实时功率 · REGEN" : "实时功率  POWER";
  const titleCol = vc.isRegen ? REGEN_HEX : "#8A97AA";

  ctx.drawText(titleText, x, y, {
    size: lblFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "top",
    color: titleCol,
    kern: 0.9,
    maxWidth: w * 0.56
  });

  // Safe-clamped peak power readout (never contradicts live instantaneous power!)
  const bat = d.battery || {};
  const displayPeakW = resolveClampedPeakPower(bat, vc);
  const peakFmt = formatAkiraPower(displayPeakW, vc.powerUnitSet, false);
  ctx.drawText("峰值 " + peakFmt.full, x + w, y, {
    size: lblFs,
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "top",
    color: vc.isRegen ? "rgba(28, 224, 160, 0.84)" : "#8492A6",
    monoDigits: true,
    maxWidth: w * 0.44
  });

  // Main live power readout: crisp cold platinum white in sport/boost (with delicate ruby-crimson hint), jade in regen
  const pwrFmt = formatAkiraPower(vc.hasPower ? vc.powerW : null, vc.powerUnitSet, vc.powerUseKw);
  const isHighOut = vc.hasPower && vc.powerW >= 4000;
  const pwrCol = !vc.hasPower
    ? "#646F80"
    : (vc.isRegen ? REGEN_HEX : (isHighOut && vc.modeSpec.key === "street" ? "#FFE4B0" : "#F8FAFE"));

  const pwrFs = Math.round(ZeewhoUtils.clamp(h * (drawInlineScope ? 0.275 : 0.34), 22 * u, 46 * u));
  const pwrY = y + Math.round(h * (drawInlineScope ? 0.295 : 0.44));
  const pwrStyle = {
    size: pwrFs,
    font: "din",
    weight: "heavy",
    align: "left",
    baseline: "middle",
    color: pwrCol,
    monoDigits: true
  };
  if (isHighOut && !vc.isRegen && vc.modeSpec.key === "sport") {
    pwrStyle.glowColor = "rgba(230, 30, 50, 0.45)";
  }
  const pNumW = Math.min(w * 0.74, ctx.measureText(pwrFmt.num, pwrStyle).width);
  ctx.drawText(pwrFmt.num, x, pwrY, Object.assign({ maxWidth: w * 0.74 }, pwrStyle));
  ctx.drawText(pwrFmt.unit, x + pNumW + Math.round(6 * u), pwrY + Math.round(pwrFs * 0.14), {
    size: Math.max(11, Math.round(pwrFs * 0.44)),
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: vc.isRegen ? "rgba(28, 224, 160, 0.88)" : (isHighOut && vc.modeSpec.key === "sport" ? "#FF8A96" : "rgba(186, 200, 218, 0.84)")
  });

  if (drawInlineScope) {
    // 64-Point Akira CRT Phosphor Vector Power Oscilloscope (upgraded with micro-axis ticks & dashed 0W baseline)
    const scopeY = y + Math.round(h * 0.50);
    const scopeH = Math.max(40, rect.bottom - scopeY - Math.round(2 * u));
    drawPhosphorOscilloscope(ctx, makeRect(x, scopeY, w, scopeH), vc, true);
  } else {
    // Clean efficiency / energy summary when scope is hidden or moved to Ultra-Wide Left Wing
    const subY = y + Math.round(h * 0.78);
    const subFs = Math.max(10.5, Math.round(13 * u));
    const wh = bat.energyWh != null && isFinite(Number(bat.energyWh)) ? Math.round(Number(bat.energyWh)) + " Wh" : "-- Wh";
    const eff = (bat.energyWh != null && d.trip && d.trip.distanceKm > 0.2)
      ? Math.round(Number(bat.energyWh) / Number(d.trip.distanceKm)) + " Wh/km"
      : "-- Wh/km";
    ctx.drawText("能耗 " + eff, x, subY, {
      size: subFs, font: "din", weight: "bold", align: "left", baseline: "middle", color: "#9AA8BC", monoDigits: true, maxWidth: w * 0.56
    });
    ctx.drawText(wh, x + w, subY, {
      size: subFs, font: "din", weight: "bold", align: "right", baseline: "middle", color: "#C4D0E0", monoDigits: true, maxWidth: w * 0.42
    });
  }
}

function drawPhosphorOscilloscope(ctx, rect, vc, showAxisLabels) {
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;
  const r = Math.round(3.5 * u);

  // Deep concave CRT optical cavity background + subtle top recessed inner shadow
  ctx.fillRect(x, y, w, h, "rgba(6, 9, 14, 0.88)", r);
  ctx.fillLinearGradient(
    x, y, w, Math.round(h * 0.22),
    x, y, x, y + Math.round(h * 0.22),
    ["rgba(0, 0, 0, 0.48)", "rgba(0, 0, 0, 0)"],
    [0, 1],
    r
  );
  ctx.strokeRect(x, y, w, h, "rgba(186, 204, 226, 0.16)", 1, r);
  // Subtle bottom titanium bezel catch-light
  ctx.drawLine(x + 4, y + h - 0.8, x + w - 4, y + h - 0.8, "rgba(216, 232, 250, 0.12)", 0.9, "butt");

  const padX = Math.round(6 * u);
  const padY = Math.round(6 * u);
  const rightMargin = showAxisLabels ? Math.round(30 * u) : padX;
  const px0 = x + padX;
  const pw = Math.max(30, w - padX - rightMargin);
  const py0 = y + padY;
  const ph = Math.max(22, h - padY * 2);
  const zeroY = py0 + ph * 0.68;

  // Faint CRT coordinate grid (horizontal + vertical hairlines)
  const gridCol = "rgba(164, 184, 210, 0.08)";
  ctx.drawLine(px0, py0, px0 + pw, py0, gridCol, 0.8, "butt");
  ctx.drawLine(px0, (py0 + zeroY) * 0.5, px0 + pw, (py0 + zeroY) * 0.5, gridCol, 0.8, "butt");
  for (let c = 1; c < 4; c++) {
    const vx = px0 + (pw * c) / 4;
    ctx.drawLine(vx, py0, vx, py0 + ph, gridCol, 0.8, "butt");
  }
  // Crisp dashed 0 W reference baseline
  ctx.beginPath();
  ctx.moveTo(px0, zeroY);
  ctx.lineTo(px0 + pw, zeroY);
  ctx.strokePath("rgba(206, 222, 242, 0.30)", 1.0, "butt", "miter", [4 * u, 3 * u]);

  if (showAxisLabels) {
    const axFs = Math.max(7.8, Math.round(9.0 * u));
    const axStyle = { size: axFs, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true };
    ctx.drawText("+6k", x + w - 4 * u, py0 + 3, Object.assign({ color: "#8896AA" }, axStyle));
    ctx.drawText("0", x + w - 4 * u, zeroY, Object.assign({ color: "#C4D2E4" }, axStyle));
    ctx.drawText("-2k", x + w - 4 * u, py0 + ph - 3, Object.assign({ color: REGEN_HEX }, axStyle));
  }

  const hist = vc.powerHistory;
  if (!hist || hist.length < 2) return;
  const n = hist.length;
  const mapY = (val) => val >= 0
    ? (zeroY - ZeewhoUtils.clamp(val / 5800, 0, 1) * (zeroY - py0))
    : (zeroY + ZeewhoUtils.clamp(Math.abs(val) / 1800, 0, 1) * (py0 + ph - zeroY));

  const traceRgb = vc.isRegen ? REGEN_RGB : vc.smoothRgb;
  const brightStroke = vc.isRegen ? REGEN_HEX : rgbStr(vc.smoothBrightRgb);

  // Rich vertical gradient phosphor envelope clipped under waveform
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(px0, zeroY);
  for (let i = 0; i < n; i++) {
    ctx.lineTo(px0 + (pw * i) / (n - 1), mapY(hist[i]));
  }
  ctx.lineTo(px0 + pw, zeroY);
  ctx.closePath();
  ctx.clipPath(false);
  if (vc.isRegen) {
    ctx.fillLinearGradient(
      px0, zeroY, pw, py0 + ph - zeroY,
      px0, zeroY, px0, py0 + ph,
      [rgba(traceRgb, 0.06), rgba(traceRgb, 0.34)],
      [0, 1],
      0
    );
  } else {
    ctx.fillLinearGradient(
      px0, py0, pw, zeroY - py0,
      px0, py0, px0, zeroY,
      [rgba(traceRgb, 0.36), rgba(traceRgb, 0.14), rgba(traceRgb, 0.03)],
      [0, 0.55, 1],
      0
    );
  }
  ctx.restore();

  // Secondary soft phosphor under-glow trace + crisp luminous electron beam
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const gx = px0 + (pw * i) / (n - 1);
    const gy = mapY(hist[i]);
    if (i === 0) ctx.moveTo(gx, gy);
    else ctx.lineTo(gx, gy);
  }
  ctx.strokePath(rgba(traceRgb, 0.34), Math.max(3.0, 3.8 * u), "round", "round");

  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const gx = px0 + (pw * i) / (n - 1);
    const gy = mapY(hist[i]);
    if (i === 0) ctx.moveTo(gx, gy);
    else ctx.lineTo(gx, gy);
  }
  ctx.strokePath(brightStroke, Math.max(1.4, 1.8 * u), "round", "round");

  // Live phosphor electron-beam head dot at rightmost sample
  const lastY = mapY(hist[n - 1]);
  ctx.fillCircle(px0 + pw, lastY, Math.max(3.2, 4.0 * u), rgba(traceRgb, 0.40));
  ctx.fillCircle(px0 + pw, lastY, Math.max(2.0, 2.5 * u), "#FFFFFF");
}

function drawTwinRotorTpmsBay(ctx, rect, d, vc) {
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;

  const tire = d.tire || {};
  const fBar = tire.frontBar != null && isFinite(Number(tire.frontBar)) ? Number(tire.frontBar) : null;
  const rBar = tire.rearBar != null && isFinite(Number(tire.rearBar)) ? Number(tire.rearBar) : null;
  const fTmp = tire.frontTempC != null && isFinite(Number(tire.frontTempC)) ? Math.round(Number(tire.frontTempC)) + "°" : "--";
  const rTmp = tire.rearTempC != null && isFinite(Number(tire.rearTempC)) ? Math.round(Number(tire.rearTempC)) + "°" : "--";

  const fWarn = fBar != null && (fBar < 1.9 || fBar > 2.9);
  const rWarn = rBar != null && (rBar < 1.9 || rBar > 2.9);
  const anyWarn = fWarn || rWarn;

  const lblFs = Math.max(9.5, Math.round(ZeewhoUtils.clamp(h * 0.088, 9.5 * u, 13 * u)));
  ctx.drawText("双轮胎压  2WD", x, y, {
    size: lblFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "top",
    color: anyWarn ? rgba(ALERT_RGB, vc.alertPulse) : "#8A97AA",
    kern: 0.9,
    maxWidth: w
  });

  // Top-Down Kaneda Ceramic Twin-Rotor 2WD Engineering Blueprint (left ~34% of TPMS bay)
  const diagTop = y + Math.round(h * 0.19);
  const diagH = Math.max(58, rect.bottom - diagTop - Math.round(2 * u));
  const diagW = Math.round(ZeewhoUtils.clamp(w * 0.34, 42 * u, 74 * u));
  const diagCx = x + diagW * 0.46;
  const wheelH = Math.round(diagH * 0.31);
  const wheelW = Math.max(13, Math.round(diagW * 0.36));
  const fCy = diagTop + wheelH * 0.54;
  const rCy = diagTop + diagH - wheelH * 0.54;

  drawKanedaChassisBlueprint(ctx, diagCx, fCy, rCy, wheelW, wheelH, diagW, fWarn, rWarn, fBar != null, rBar != null, vc);

  // Leader lines + Independent Front / Rear Pressure & Temp Readouts
  const textX = x + diagW + Math.round(8 * u);
  const textW = Math.max(60, x + w - textX);
  const valFs = Math.round(ZeewhoUtils.clamp(h * 0.195, 16 * u, 30 * u));
  const metaFs = Math.max(9.5, Math.round(valFs * 0.54));

  const drawWheelReadout = (wy, tag, barVal, tmpStr, isWarn) => {
    // Leader line from rotor wheel hub to readout
    const lineCol = isWarn ? rgba(ALERT_RGB, vc.alertPulse) : "rgba(182, 198, 220, 0.32)";
    ctx.drawLine(diagCx + wheelW * 0.58, wy, textX - 4 * u, wy, lineCol, 1, "butt");
    ctx.fillCircle(textX - 4 * u, wy, Math.max(1.5, 1.8 * u), isWarn ? ALERT_HEX : rgbStr(vc.smoothRgb));

    if (isWarn) {
      const boxH = Math.round(valFs * 1.48);
      ctx.fillRect(textX - 4 * u, wy - boxH * 0.5, textW + 4 * u, boxH, rgba(ALERT_RGB, 0.18 * vc.alertPulse), 4 * u);
      ctx.strokeRect(textX - 4 * u, wy - boxH * 0.5, textW + 4 * u, boxH, rgba(ALERT_RGB, 0.72), 1, 4 * u);
    }

    // Position badge (前 / 后)
    const tagS = Math.max(14, Math.round(valFs * 0.78));
    ctx.fillRect(textX, wy - tagS * 0.5, tagS, tagS, isWarn ? ALERT_HEX : "rgba(255, 255, 255, 0.11)", 3 * u);
    ctx.drawText(tag, textX + tagS * 0.5, wy + 0.5, {
      size: Math.max(9, Math.round(tagS * 0.62)),
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: isWarn ? "#FFFFFF" : "#D6E0EE"
    });

    const barStr = barVal != null ? barVal.toFixed(1) : "--";
    const numX = textX + tagS + Math.round(7 * u);
    const numStyle = {
      size: valFs,
      font: "din",
      weight: "heavy",
      align: "left",
      baseline: "middle",
      color: isWarn ? ALERT_HEX : (barVal != null ? "#F4F8FD" : "#646F80"),
      monoDigits: true
    };
    const numW = Math.min(textW * 0.44, ctx.measureText(barStr, numStyle).width);
    ctx.drawText(barStr, numX, wy, Object.assign({ maxWidth: textW * 0.44 }, numStyle));
    ctx.drawText("bar", numX + numW + Math.round(3 * u), wy + Math.round(valFs * 0.12), {
      size: metaFs,
      font: "din",
      weight: "bold",
      align: "left",
      baseline: "middle",
      color: isWarn ? "#FF8086" : "#8A97AA"
    });

    ctx.drawText(tmpStr, textX + textW, wy, {
      size: metaFs,
      font: "din",
      weight: "bold",
      align: "right",
      baseline: "middle",
      color: "#9AA8BC",
      monoDigits: true,
      maxWidth: textW * 0.28
    });
  };

  drawWheelReadout(fCy, "前", fBar, fTmp, fWarn);
  drawWheelReadout(rCy, "后", rBar, rTmp, rWarn);
}

function drawKanedaChassisBlueprint(ctx, cx, fCy, rCy, wheelW, wheelH, diagW, fWarn, rWarn, hasF, hasR, vc) {
  const u = vc.u;
  const span = rCy - fCy;
  const midY = (fCy + rCy) * 0.5;
  const cowlHalfW = Math.min(diagW * 0.44, wheelW * 1.38);

  // 1. Twin front fork stanchions & rear ceramic box-frame swingarm linkages
  const strutCol = "rgba(184, 198, 218, 0.46)";
  const forkX = wheelW * 0.62;
  ctx.drawLine(cx - forkX, fCy, cx - cowlHalfW * 0.65, midY - span * 0.18, strutCol, Math.max(1.1, 1.3 * u), "round");
  ctx.drawLine(cx + forkX, fCy, cx + cowlHalfW * 0.65, midY - span * 0.18, strutCol, Math.max(1.1, 1.3 * u), "round");
  ctx.drawLine(cx - forkX * 1.05, rCy, cx - cowlHalfW * 0.68, midY + span * 0.22, strutCol, Math.max(1.2, 1.4 * u), "round");
  ctx.drawLine(cx + forkX * 1.05, rCy, cx + cowlHalfW * 0.68, midY + span * 0.22, strutCol, Math.max(1.2, 1.4 * u), "round");

  // 2. Sculpted Kaneda forward-swept aerodynamic crimson cowling & air-intake strakes
  const noseY = fCy + wheelH * 0.18;
  const tailY = rCy - wheelH * 0.14;
  ctx.beginPath();
  ctx.moveTo(cx, noseY);
  ctx.lineTo(cx + cowlHalfW * 0.68, noseY + span * 0.14);
  ctx.lineTo(cx + cowlHalfW, midY - span * 0.04);
  ctx.lineTo(cx + cowlHalfW * 0.86, midY + span * 0.20);
  ctx.lineTo(cx + cowlHalfW * 0.42, tailY);
  ctx.lineTo(cx - cowlHalfW * 0.42, tailY);
  ctx.lineTo(cx - cowlHalfW * 0.86, midY + span * 0.20);
  ctx.lineTo(cx - cowlHalfW, midY - span * 0.04);
  ctx.lineTo(cx - cowlHalfW * 0.68, noseY + span * 0.14);
  ctx.closePath();
  ctx.fillPath("rgba(230, 30, 50, 0.15)", false);
  ctx.strokePath("rgba(230, 30, 50, 0.72)", Math.max(1.0, 1.2 * u), "round", "round");

  // 3. Smoked cockpit canopy windscreen & central dorsal spine ridge
  ctx.beginPath();
  ctx.moveTo(cx, noseY + span * 0.12);
  ctx.lineTo(cx + cowlHalfW * 0.36, midY - span * 0.02);
  ctx.lineTo(cx + cowlHalfW * 0.24, midY + span * 0.22);
  ctx.lineTo(cx - cowlHalfW * 0.24, midY + span * 0.22);
  ctx.lineTo(cx - cowlHalfW * 0.36, midY - span * 0.02);
  ctx.closePath();
  ctx.fillPath("rgba(10, 14, 22, 0.88)", false);
  ctx.strokePath("rgba(198, 214, 236, 0.38)", Math.max(0.8, 0.9 * u), "round", "round");
  // Dorsal fairing centerline highlight
  ctx.drawLine(cx, noseY + span * 0.04, cx, tailY - span * 0.06, "rgba(255, 220, 225, 0.34)", 0.9, "butt");

  // Twin micro crimson tail-light LED bars at rear cowl lip
  ctx.drawLine(cx - cowlHalfW * 0.36, tailY - 1, cx - cowlHalfW * 0.10, tailY - 1, "#FF3344", Math.max(1.3, 1.6 * u), "round");
  ctx.drawLine(cx + cowlHalfW * 0.10, tailY - 1, cx + cowlHalfW * 0.36, tailY - 1, "#FF3344", Math.max(1.3, 1.6 * u), "round");

  // 4. Front & Rear Dual-Layer Wide Tire + Twin Ceramic Rotor Discs
  drawCeramicRotorWheel(ctx, cx, fCy, wheelW, wheelH, fWarn, hasF, vc.alertPulse, vc.smoothRgb, u);
  drawCeramicRotorWheel(ctx, cx, rCy, wheelW, wheelH, rWarn, hasR, vc.alertPulse, vc.smoothRgb, u);
}

function drawCeramicRotorWheel(ctx, cx, cy, w, h, isWarn, hasVal, alertPulse, modeRgb, u) {
  const rx = cx - w * 0.5;
  const ry = cy - h * 0.5;
  const rad = Math.min(w * 0.44, h * 0.30);
  const borderCol = isWarn
    ? rgba(ALERT_RGB, alertPulse)
    : (hasVal ? "rgba(220, 232, 248, 0.84)" : "rgba(120, 134, 154, 0.42)");
  const fillCol = isWarn
    ? rgba(ALERT_RGB, 0.34 * alertPulse)
    : "rgba(18, 23, 33, 0.94)";

  // Outer wide tire tread wall
  ctx.fillRect(rx, ry, w, h, fillCol, rad);
  ctx.strokeRect(rx, ry, w, h, borderCol, Math.max(1.2, 1.45 * u), rad);

  // Inner tire sidewall rim groove
  const inPad = Math.max(2.0, w * 0.17);
  ctx.strokeRect(rx + inPad, ry + inPad, Math.max(2, w - inPad * 2), Math.max(4, h - inPad * 2), "rgba(164, 180, 202, 0.30)", 0.8, Math.max(1, rad - inPad * 0.6));

  // Twin parallel ceramic rotor 2WD brake disc arcs inside wheel hub
  const rotorOffX = Math.max(1.6, w * 0.18);
  const rotorCol = isWarn ? ALERT_HEX : rgba(modeRgb, 0.86);
  ctx.drawLine(cx - rotorOffX, ry + h * 0.24, cx - rotorOffX, ry + h * 0.76, rotorCol, Math.max(1.0, 1.2 * u), "round");
  ctx.drawLine(cx + rotorOffX, ry + h * 0.24, cx + rotorOffX, ry + h * 0.76, rotorCol, Math.max(1.0, 1.2 * u), "round");

  // Precision axle crosshair & hub core pin
  ctx.drawLine(rx - 2.2 * u, cy, rx + w + 2.2 * u, cy, "rgba(200, 214, 234, 0.34)", 0.8, "butt");
  ctx.fillCircle(cx, cy, Math.max(1.4, 1.7 * u), isWarn ? "#FFFFFF" : "#DCE5F2");

  if (isWarn) {
    ctx.strokeRect(rx - 3 * u, ry - 3 * u, w + 6 * u, h + 6 * u, rgba(ALERT_RGB, 0.72 * alertPulse), 1.15, rad + 2);
  }
}

// ============================================================================
// 6. Ultra-Wide Tier (1920x720) Dedicated Left SOL Telemetry Wing
// ============================================================================

function drawUltraWideLeftSolWing(ctx, rect, d, vc) {
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;

  // Vertical hairline separating Left SOL Wing from Chrono Bezel
  ctx.fillLinearGradient(
    rect.right + Math.round(6 * u), y + 10 * u, 1, h - 20 * u,
    rect.right, y, rect.right, rect.bottom,
    ["rgba(210, 224, 240, 0)", "rgba(210, 224, 240, 0.20)", "rgba(210, 224, 240, 0)"],
    [0, 0.5, 1],
    0
  );

  const lblFs = Math.max(10, Math.round(12 * u));

  // Upper 50%: Wide SOL-88 Power Oscilloscope
  const scopeTitleY = y;
  ctx.drawText("SOL-88 功率示波", x, scopeTitleY, {
    size: lblFs, font: "din", weight: "bold", align: "left", baseline: "top", color: "#8A97AA", kern: 1.0
  });
  const scopeBox = makeRect(x, scopeTitleY + Math.round(20 * u), w, Math.round(h * 0.42));
  if (vc.showScope) {
    drawPhosphorOscilloscope(ctx, scopeBox, vc, true);
  } else {
    ctx.fillRect(scopeBox.x, scopeBox.y, scopeBox.w, scopeBox.h, "rgba(8, 11, 16, 0.72)", 4 * u);
    ctx.strokeRect(scopeBox.x, scopeBox.y, scopeBox.w, scopeBox.h, "rgba(186, 204, 226, 0.12)", 1, 4 * u);
    ctx.drawText("SCOPE STANDBY", scopeBox.x + scopeBox.w * 0.5, scopeBox.y + scopeBox.h * 0.5, {
      size: lblFs, font: "din", weight: "bold", align: "center", baseline: "middle", color: "#5D697C", kern: 1.4
    });
  }

  // Lower 46%: Optical Dynamics Reticle (Lean Angle + Longitudinal G)
  const dynTop = scopeBox.bottom + Math.round(16 * u);
  const dynH = Math.max(100, rect.bottom - dynTop);
  ctx.drawText("姿态遥测  G / LEAN", x, dynTop, {
    size: lblFs, font: "din", weight: "bold", align: "left", baseline: "top", color: "#8A97AA", kern: 1.0
  });

  const retR = Math.round(Math.min(w * 0.28, (dynH - 28 * u) * 0.42));
  const retCx = x + retR + Math.round(8 * u);
  const retCy = dynTop + Math.round(24 * u) + (dynH - Math.round(24 * u)) * 0.50;

  ctx.strokeCircle(retCx, retCy, retR, "rgba(190, 206, 228, 0.24)", 1.1);
  ctx.strokeCircle(retCx, retCy, retR * 0.52, "rgba(190, 206, 228, 0.12)", 0.9);
  ctx.drawLine(retCx - retR, retCy, retCx + retR, retCy, "rgba(190, 206, 228, 0.14)", 0.9, "butt");
  ctx.drawLine(retCx, retCy - retR, retCx, retCy + retR, "rgba(190, 206, 228, 0.14)", 0.9, "butt");

  // Tilted horizon bar for Lean Angle
  const leanRad = (ZeewhoUtils.clamp(vc.leanDeg, -55, 55) * Math.PI) / 180;
  const lx = Math.cos(leanRad) * retR * 0.82;
  const ly = Math.sin(leanRad) * retR * 0.82;
  ctx.drawLine(retCx - lx, retCy - ly, retCx + lx, retCy + ly, rgbStr(vc.smoothBrightRgb), Math.max(1.8, 2.2 * u), "round");

  // G-force optical cursor dot
  const gNorm = ZeewhoUtils.clamp(vc.longG / 0.8, -1, 1);
  const gDotY = retCy - gNorm * retR * 0.72;
  ctx.fillCircle(retCx, gDotY, Math.max(3.5, 4.4 * u), vc.longG < -0.05 ? REGEN_HEX : rgbStr(vc.smoothRgb));
  ctx.fillCircle(retCx, gDotY, Math.max(1.6, 2.0 * u), "#FFFFFF");

  // Numeric readouts beside reticle (prefers live IMU)
  const tx = retCx + retR + Math.round(16 * u);
  const tw = Math.max(50, x + w - tx);
  const drv = d.drive || {};
  const hw = vc.hw;
  const imuInfo = formatHardwareImuSummary(hw);
  const leanTxt = hw && hw.leanDeg != null ? imuInfo.leanDirText : (drv.leanDeg != null && isFinite(Number(drv.leanDeg)) ? Math.abs(Math.round(Number(drv.leanDeg))) + "°" : "--°");
  const hasImuG = Boolean(hw && hw.imuActive && hw.accelG != null);
  const gTxt = hasImuG
    ? hw.accelG.toFixed(2) + "G"
    : (drv.longitudinalG != null && isFinite(Number(drv.longitudinalG))
      ? ((Number(drv.longitudinalG) >= 0 ? "+" : "") + Number(drv.longitudinalG).toFixed(2) + "G")
      : "--G");

  ctx.drawText("倾角", tx, retCy - 24 * u, { size: Math.round(11 * u), weight: "semibold", align: "left", baseline: "middle", color: "#7D8B9E" });
  ctx.drawText(leanTxt, tx + tw, retCy - 24 * u, {
    size: Math.round(22 * u), font: "din", weight: "heavy", align: "right", baseline: "middle", color: (hw && hw.tiltWarn) ? ALERT_HEX : "#F2F6FC", monoDigits: true, maxWidth: tw * 0.65
  });
  ctx.drawText(hasImuG ? "合G" : "纵G", tx, retCy + 20 * u, { size: Math.round(11 * u), weight: "semibold", align: "left", baseline: "middle", color: "#7D8B9E" });
  ctx.drawText(gTxt, tx + tw, retCy + 20 * u, {
    size: Math.round(20 * u), font: "din", weight: "heavy", align: "right", baseline: "middle",
    color: vc.longG < -0.05 ? REGEN_HEX : rgbStr(vc.smoothBrightRgb), monoDigits: true, maxWidth: tw * 0.72
  });
}

// ============================================================================
// 7. Seamless Navigation Split-Screen Stage (Zero Critical Data Loss)
// ============================================================================

function drawNavSplitStage(ctx, body, d, navMix, vc) {
  const u = vc.u;
  const splitAlpha = ZeewhoUtils.clamp((navMix - 0.10) / 0.90, 0, 1);
  if (splitAlpha <= 0.01) return;

  const leftRatio = vc.isUltraWide ? 0.34 : (vc.isNarrow ? 0.43 : 0.41);
  const splitGap = Math.round(ZeewhoUtils.clamp(body.w * 0.018, 12 * u, 22 * u));
  const leftW = Math.round(ZeewhoUtils.clamp(body.w * leftRatio, 260 * u, 640 * u));
  const mapW = Math.max(180, body.w - leftW - splitGap);
  const mapX = body.x + leftW + splitGap;
  const slideOffset = Math.round((1 - ZeewhoUtils.smoothstep(navMix)) * 22 * u);

  ctx.save();
  ctx.setAlpha(splitAlpha);

  // --- LEFT COMPACT CHRONO COCKPIT (3 tightly budgeted vertical bands) ---
  const topChronoH = Math.round(body.h * 0.56);
  const midPowerH = Math.round(body.h * 0.145);
  const botDockH = Math.max(76, body.h - topChronoH - midPowerH - Math.round(8 * u));

  // Band 1: Compact 240° Open Chronograph Bezel (Full T0 Speed + Gear + Mode)
  const navDialR = Math.round(Math.min(leftW * 0.45, topChronoH * 0.485));
  const navDialCx = body.x + leftW * 0.50;
  const navDialCy = body.y + topChronoH * 0.50;
  drawChronoBezel(ctx, navDialCx, navDialCy, navDialR, d, vc, true);

  // Band 2: Mini 3-Layer Bidirectional Power Light-Trail + Power Readout
  const midY0 = body.y + topChronoH + Math.round(3 * u);
  const pwrFmt = formatAkiraPower(vc.hasPower ? vc.powerW : null, vc.powerUnitSet, vc.powerUseKw);
  const bat = d.battery || {};
  const displayPeakW = resolveClampedPeakPower(bat, vc);
  const peakFmt = formatAkiraPower(displayPeakW, vc.powerUnitSet, false);

  const midLblFs = Math.max(9.5, Math.round(ZeewhoUtils.clamp(midPowerH * 0.24, 9.5 * u, 13 * u)));
  const midValFs = Math.max(14, Math.round(ZeewhoUtils.clamp(midPowerH * 0.38, 15 * u, 24 * u)));
  const pRowY = midY0 + Math.round(midPowerH * 0.28);

  ctx.drawText(vc.isRegen ? "实时功率 · REGEN" : "实时功率", body.x, pRowY, {
    size: midLblFs, weight: "bold", align: "left", baseline: "middle",
    color: vc.isRegen ? REGEN_HEX : "#8A97AA", maxWidth: leftW * 0.36
  });
  ctx.drawText(pwrFmt.full, body.x + leftW * 0.56, pRowY, {
    size: midValFs, font: "din", weight: "heavy", align: "center", baseline: "middle",
    color: vc.hasPower ? (vc.isRegen ? REGEN_HEX : "#F6F9FC") : "#646F80",
    monoDigits: true, maxWidth: leftW * 0.38
  });
  ctx.drawText("峰 " + peakFmt.full, body.x + leftW, pRowY, {
    size: midLblFs, font: "din", weight: "bold", align: "right", baseline: "middle",
    color: vc.isRegen ? "rgba(28, 224, 160, 0.84)" : "#8492A6", monoDigits: true, maxWidth: leftW * 0.30
  });

  const miniHorizonY = midY0 + Math.round(midPowerH * 0.76);
  drawPowerLightTrailHorizon(ctx, makeRect(body.x, miniHorizonY - Math.round(8 * u), leftW, Math.round(16 * u)), miniHorizonY, null, vc, true);

  // Band 3: Zero-Loss Dual-Row Safety Dock (Row 1: Range + SOC + Volt | Row 2: Dual TPMS + Trip)
  const dockY = midY0 + midPowerH + Math.round(5 * u);
  drawNavZeroLossDock(ctx, makeRect(body.x, dockY, leftW, Math.max(70, body.bottom - dockY - Math.round(2 * u))), d, vc);

  // --- RIGHT PANE: Seamless High-Contrast Akira CRT Auto-Nav Viewport ---
  const navX = mapX + slideOffset;
  const navY = body.y + Math.round(2 * u);
  const navH = Math.max(120, body.h - Math.round(4 * u));
  const navR = Math.round(Math.max(8, 11 * u));

  ctx.fillRect(navX, navY, mapW, navH, "#06080D", navR);
  if (d.nav && d.nav.active) {
    ctx.drawNavViewport(navX, navY, mapW, navH, {
      style: "seamless",
      accentColor: rgbStr(vc.smoothRgb),
      bgColor: "#06080D",
      radius: navR,
      alpha: splitAlpha
    });
  }

  // Machined dark titanium frame + glowing top Zaratsu mode rail + 45° CNC optical corner brackets
  ctx.strokeRect(navX, navY, mapW, navH, "rgba(190, 206, 228, 0.22)", 1.1, navR);

  const railH = Math.max(2, Math.round(2.6 * u));
  ctx.fillLinearGradient(
    navX + navR, navY, Math.max(12, mapW - navR * 2), railH,
    navX + navR, navY, navX + mapW - navR, navY,
    [rgba(vc.smoothRgb, 0.05), rgba(vc.smoothBrightRgb, 0.96), rgba(vc.smoothRgb, 0.05)],
    [0, 0.5, 1],
    1
  );

  // 4 CNC optical corner targeting brackets (Akira CRT navigation cue)
  const bLen = Math.round(14 * u);
  const bLw = Math.max(1.8, 2.2 * u);
  const bCol = rgba(vc.smoothRgb, 0.85);
  // Top-left
  ctx.drawLine(navX - 1, navY + bLen, navX - 1, navY + 3, bCol, bLw, "square");
  ctx.drawLine(navX + 3, navY - 1, navX + bLen, navY - 1, bCol, bLw, "square");
  // Top-right
  ctx.drawLine(navX + mapW + 1, navY + bLen, navX + mapW + 1, navY + 3, bCol, bLw, "square");
  ctx.drawLine(navX + mapW - bLen, navY - 1, navX + mapW - 3, navY - 1, bCol, bLw, "square");
  // Bottom-left
  ctx.drawLine(navX - 1, navY + navH - bLen, navX - 1, navY + navH - 3, bCol, bLw, "square");
  ctx.drawLine(navX + 3, navY + navH + 1, navX + bLen, navY + navH + 1, bCol, bLw, "square");
  // Bottom-right
  ctx.drawLine(navX + mapW + 1, navY + navH - bLen, navX + mapW + 1, navY + navH - 3, bCol, bLw, "square");
  ctx.drawLine(navX + mapW - bLen, navY + navH + 1, navX + mapW - 3, navY + navH + 1, bCol, bLw, "square");

  ctx.restore();
}

function drawNavZeroLossDock(ctx, rect, d, vc) {
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;

  const trip = d.trip || {};
  const tire = d.tire || {};
  const hasRange = trip.rangeKm != null && isFinite(Number(trip.rangeKm));
  const rangeStr = hasRange ? Math.round(Number(trip.rangeKm)) + " km" : "-- km";
  const socStr = vc.hasSoc ? Math.round(vc.soc) + "%" : "--%";
  const voltStr = vc.hasVolt ? vc.voltage.toFixed(1) + "V" : "--V";
  const distStr = trip.distanceKm != null && isFinite(Number(trip.distanceKm))
    ? Number(trip.distanceKm).toFixed(1) + " km"
    : "-- km";

  const fBar = tire.frontBar != null && isFinite(Number(tire.frontBar)) ? Number(tire.frontBar) : null;
  const rBar = tire.rearBar != null && isFinite(Number(tire.rearBar)) ? Number(tire.rearBar) : null;
  const fWarn = fBar != null && (fBar < 1.9 || fBar > 2.9);
  const rWarn = rBar != null && (rBar < 1.9 || rBar > 2.9);
  const anyTireWarn = fWarn || rWarn;

  // Hairline top divider
  ctx.fillRect(x, y, w, 1, "rgba(210, 224, 240, 0.14)", 0);

  // Row 1: Expected Range + SOC% + Voltage + Segmented Mini SOC Bar
  const row1Y = y + Math.round(h * 0.21);
  const fs1 = Math.max(12, Math.round(ZeewhoUtils.clamp(h * 0.205, 13 * u, 21 * u)));
  const fsSub = Math.max(10.5, Math.round(fs1 * 0.84));
  const socCol = vc.isLowSoc ? rgba(ALERT_RGB, vc.lowPulse) : (vc.isCharging ? REGEN_HEX : "#F4F8FD");

  ctx.drawText("续航 " + rangeStr, x, row1Y, {
    size: fs1, font: "din", weight: "heavy", align: "left", baseline: "middle",
    color: hasRange ? "#F6F9FC" : "#646F80", monoDigits: true, maxWidth: w * 0.48
  });
  ctx.drawText(socStr + " · " + voltStr, x + w, row1Y, {
    size: fsSub, font: "din", weight: "bold", align: "right", baseline: "middle",
    color: socCol, monoDigits: true, maxWidth: w * 0.50
  });

  const barY = y + Math.round(h * 0.42);
  const barH = Math.max(6, Math.round(ZeewhoUtils.clamp(h * 0.105, 6 * u, 10 * u)));
  drawSegmentedSocBar(ctx, x, barY, w, barH, vc.hasSoc ? vc.soc : 0, vc.hasSoc, vc.isLowSoc, vc.isCharging, vc.lowPulse, vc.smoothRgb, u);

  // Row 2: Independent Dual Tire Pressure F/R (zero loss!) + Trip Distance with clean bottom breathing margin
  const row2Y = y + Math.round(h * 0.74);
  const fs2 = Math.max(11, Math.round(ZeewhoUtils.clamp(h * 0.175, 11.5 * u, 17 * u)));
  const fTxt = "前 " + (fBar != null ? fBar.toFixed(1) : "--");
  const rTxt = "后 " + (rBar != null ? rBar.toFixed(1) : "--");
  const tpFull = fTxt + " / " + rTxt + " bar";

  if (anyTireWarn) {
    const pH = Math.round(fs2 * 1.42);
    ctx.fillRect(x - 3 * u, row2Y - pH * 0.5, w * 0.60, pH, rgba(ALERT_RGB, 0.20 * vc.alertPulse), 4 * u);
    ctx.strokeRect(x - 3 * u, row2Y - pH * 0.5, w * 0.60, pH, rgba(ALERT_RGB, 0.72), 1, 4 * u);
  }

  ctx.drawText(tpFull, x, row2Y, {
    size: fs2, font: "din", weight: "bold", align: "left", baseline: "middle",
    color: anyTireWarn ? ALERT_HEX : ((fBar != null || rBar != null) ? "#D2DCEB" : "#646F80"),
    monoDigits: true, maxWidth: w * 0.58
  });
  ctx.drawText("本次 " + distStr, x + w, row2Y, {
    size: fs2, font: "din", weight: "bold", align: "right", baseline: "middle",
    color: "#B4C0D2", monoDigits: true, maxWidth: w * 0.40
  });
}

// ============================================================================
// 8. T2 Top Eyebrow Bar (with Geometric Akira Pill Capsule Emblem) & T3 Bus
// ============================================================================

function drawTopEyebrowBar(ctx, bar, d, vc, showInfoBadge) {
  const u = vc.u;
  const cy = bar.y + bar.h * 0.50;
  const fs = Math.max(11, Math.round(ZeewhoUtils.clamp(bar.h * 0.36 * vc.barFontScale, 11 * u, 19 * u)));
  const smallFs = Math.max(9.5, Math.round(fs * 0.78));

  // Bottom architectural hairline divider
  ctx.fillLinearGradient(
    bar.x, bar.bottom, bar.w, 1,
    bar.x, bar.bottom, bar.right, bar.bottom,
    ["rgba(210, 224, 240, 0.08)", "rgba(210, 224, 240, 0.24)", "rgba(210, 224, 240, 0.08)"],
    [0, 0.5, 1],
    0
  );

  // --- LEFT: Hardware Link & Speed Source Pill + Vehicle Callsign ---
  const hw = vc.hw;
  const srcRaw = d.speed && d.speed.source ? String(d.speed.source).toUpperCase() : "NONE";
  const srcTag = srcRaw === "VEHICLE" ? "VEH" : (srcRaw === "GPS" ? "GPS" : "OFF");
  const hwLink = formatHardwareSourceLabel(hw, 2);
  const pillTxt = vc.bleOn ? (hwLink + " · " + srcTag) : "GPS · 独立";
  const pillStyle = { size: smallFs, font: "din", weight: "bold", align: "center", baseline: "middle" };
  const pillW = Math.round(ctx.measureText(pillTxt, pillStyle).width + 20 * u);
  const pillH = Math.round(ZeewhoUtils.clamp(bar.h * 0.56, 20 * u, 28 * u));
  const pillBorder = vc.bleOn ? "rgba(210, 224, 240, 0.28)" : "rgba(78, 168, 255, 0.55)";

  ctx.fillRect(bar.x, cy - pillH * 0.5, pillW, pillH, "rgba(16, 20, 28, 0.85)", Math.round(3.5 * u));
  ctx.strokeRect(bar.x, cy - pillH * 0.5, pillW, pillH, pillBorder, 1, Math.round(3.5 * u));
  // Live indicator dot inside left of pill
  ctx.fillCircle(bar.x + 7 * u, cy, Math.max(2.2, 2.6 * u), vc.bleOn ? REGEN_HEX : "#4EA8FF");
  ctx.drawText(pillTxt, bar.x + pillW * 0.5 + 3 * u, cy, Object.assign({ color: vc.bleOn ? "#DCE5F2" : "#6EC0FF" }, pillStyle));

  const dev = d.device || {};
  const vehName = dev.vehicleName ? String(dev.vehicleName) : "";
  if (vehName && bar.w > 640 * u) {
    ctx.drawText(vehName, bar.x + pillW + Math.round(12 * u), cy, {
      size: smallFs, font: "din", weight: "bold", align: "left", baseline: "middle",
      color: "#768499", maxWidth: bar.w * 0.18
    });
  }

  // --- CENTER: Geometric Akira Capsule Micro-Emblem + High-Contrast Monospaced Clock ---
  const hhmm = (d.time && d.time.hhmm) ? String(d.time.hhmm) : "--:--";
  const clkStyle = {
    size: Math.round(fs * 1.12),
    font: "din",
    weight: "heavy",
    align: "left",
    baseline: "middle",
    color: "#F6F9FC",
    monoDigits: true,
    kern: 1.0
  };
  const clkW = ctx.measureText(hhmm, clkStyle).width;
  const capW = Math.round(ZeewhoUtils.clamp(bar.h * 0.44, 16 * u, 24 * u));
  const capH = Math.round(capW * 0.44);
  const capGap = Math.round(9 * u);
  const centerGroupW = capW + capGap + clkW;
  const centerStartX = bar.x + (bar.w - centerGroupW) * 0.5;

  drawAkiraCapsuleEmblem(ctx, centerStartX + capW * 0.5, cy, capW, capH, u);
  ctx.drawText(hhmm, centerStartX + capW + capGap, cy, clkStyle);

  // Active status micro-lamps (right of center clock, only when active -> zero idle clutter)
  const lamps = [];
  const topAlert = formatHardwareAlertText(hw, "FAULT", 8);
  if (topAlert) lamps.push({ text: topAlert, col: ALERT_HEX, pulse: vc.faultPulse });
  if (hw && hw.isBraking) lamps.push({ text: "BRAKE", col: "#FF9F43", pulse: 1 });
  if (hw && hw.anyLock && vc.isPark) lamps.push({ text: hw.lockText, col: "#DCE5F2", pulse: 1 });
  if (vc.isCruise) lamps.push({ text: "CRUISE", col: "#38BDF8", pulse: 1 });
  if (vc.isRegen) lamps.push({ text: "REGEN", col: REGEN_HEX, pulse: 1 });
  if (vc.isCharging) lamps.push({ text: "CHG", col: REGEN_HEX, pulse: 1 });

  let lampX = centerStartX + centerGroupW + Math.round(14 * u);
  for (let i = 0; i < lamps.length; i++) {
    const lp = lamps[i];
    const lw = Math.round(ctx.measureText(lp.text, { size: smallFs * 0.92, font: "din", weight: "heavy" }).width + 14 * u);
    if (lampX + lw > bar.right - 140 * u) break;
    const lh = Math.round(pillH * 0.86);
    ctx.save();
    ctx.setAlpha(lp.pulse);
    ctx.fillRect(lampX, cy - lh * 0.5, lw, lh, "rgba(10, 12, 18, 0.90)", 3 * u);
    ctx.strokeRect(lampX, cy - lh * 0.5, lw, lh, lp.col, 1.1, 3 * u);
    ctx.drawText(lp.text, lampX + lw * 0.5, cy, {
      size: smallFs * 0.92, font: "din", weight: "heavy", align: "center", baseline: "middle", color: lp.col
    });
    ctx.restore();
    lampX += lw + Math.round(7 * u);
  }

  // --- RIGHT: Archive Callsign NT-88 + Phone Battery Icon & % ---
  let rightCur = bar.right;
  const hasPhone = dev.phoneBatteryPct != null && isFinite(Number(dev.phoneBatteryPct));
  const phonePct = hasPhone ? Math.round(ZeewhoUtils.clamp(Number(dev.phoneBatteryPct), 0, 100)) : null;
  const phoneStr = phonePct != null ? phonePct + "%" : "--%";
  const phoneCol = hasPhone && phonePct <= 20 ? ALERT_HEX : (dev.phoneCharging ? REGEN_HEX : "#CFD9E8");
  const phStyle = {
    size: fs, font: "din", weight: "bold", align: "right", baseline: "middle", color: phoneCol, monoDigits: true
  };
  ctx.drawText(phoneStr, rightCur, cy, phStyle);
  rightCur -= ctx.measureText(phoneStr, phStyle).width + Math.round(7 * u);

  drawVerticalPhoneBatIcon(ctx, rightCur - Math.round(5 * u), cy, u * (0.85 + 0.15 * vc.barFontScale), phonePct != null ? phonePct / 100 : null, phoneCol);
  rightCur -= Math.round(20 * u);

  // Engraved archive spec mark (automatically retreats if tight or info badge shown)
  if (!showInfoBadge && rightCur - 64 * u > centerStartX + centerGroupW + 24 * u) {
    ctx.drawLine(rightCur, cy - pillH * 0.34, rightCur, cy + pillH * 0.34, "rgba(186, 200, 220, 0.20)", 1, "butt");
    ctx.drawText("NT-88", rightCur - Math.round(10 * u), cy, {
      size: smallFs, font: "din", weight: "bold", align: "right", baseline: "middle",
      color: "rgba(154, 168, 188, 0.72)", kern: 1.6
    });
  }
}

function drawAkiraCapsuleEmblem(ctx, cx, cy, w, h, u) {
  // Minimalist geometric red-white-blue cloisonne enamel pill capsule jewel (pure geometry, zero text)
  const x = cx - w * 0.5;
  const y = cy - h * 0.5;
  const r = h * 0.5;
  ctx.save();
  ctx.clipRect(x, y, w, h, r);
  // Left half: Akira crimson lacquer
  ctx.fillRect(x, y, w * 0.50, h, "#E61E32", 0);
  // Right half: Neo-Tokyo platinum silver-white
  ctx.fillRect(x + w * 0.50, y, w * 0.50, h, "#EEF3F9", 0);
  // Center precision cobalt-dark split seam
  ctx.fillRect(cx - Math.max(1, 1.2 * u), y, Math.max(2, 2.4 * u), h, "#1E4C9A", 0);
  // Lower subtle cylindrical depth shade
  ctx.fillLinearGradient(x, y + h * 0.55, w, h * 0.45, x, y + h * 0.55, x, y + h, ["rgba(0,0,0,0)", "rgba(0,0,0,0.28)"], [0, 1], 0);
  // Top 1px porcelain enamel specular highlight arc
  ctx.drawLine(x + r * 0.72, y + Math.max(1.2, h * 0.22), x + w - r * 0.72, y + Math.max(1.2, h * 0.22), "rgba(255, 255, 255, 0.72)", Math.max(1.0, 1.15 * u), "round");
  ctx.restore();
  ctx.strokeRect(x, y, w, h, "rgba(255, 255, 255, 0.36)", Math.max(0.8, 0.9 * u), r);
}

function drawVerticalPhoneBatIcon(ctx, cx, cy, sc, ratio, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.fillRect(-1.8, -7.2, 3.6, 1.5, color, 0.5);
  ctx.strokeRect(-4.2, -5.6, 8.4, 11.4, color, 1.2, 1.5);
  if (ratio != null && ratio > 0.01) {
    const fh = Math.max(1.5, 8.2 * ZeewhoUtils.clamp(ratio, 0, 1));
    ctx.fillRect(-2.6, 4.2 - fh, 5.2, fh, color, 0.7);
  }
  ctx.restore();
}

function drawBottomEngineeringBus(ctx, bar, d, vc, badgeReserveW) {
  const u = vc.u;
  const usableW = Math.max(200, bar.w - badgeReserveW);
  const cy = bar.y + bar.h * 0.54;

  // Top hairline architectural bus divider
  ctx.fillLinearGradient(
    bar.x, bar.y, bar.w, 1,
    bar.x, bar.y, bar.right, bar.y,
    ["rgba(210, 224, 240, 0.08)", "rgba(210, 224, 240, 0.24)", "rgba(210, 224, 240, 0.08)"],
    [0, 0.5, 1],
    0
  );

  const fs = Math.max(10, Math.round(ZeewhoUtils.clamp(bar.h * 0.36 * vc.barFontScale, 10 * u, 16 * u)));
  const lblFs = Math.max(8.5, Math.round(fs * 0.80));

  const trip = d.trip || {};
  const drv = d.drive || {};
  const bat = d.battery || {};
  const gps = d.gps || {};

  const hw = vc.hw;
  const odoStr = trip.odometerKm != null && isFinite(Number(trip.odometerKm))
    ? Math.round(Number(trip.odometerKm)) + " km"
    : "-- km";
  const motT = drv.motorTempC != null && isFinite(Number(drv.motorTempC)) ? Math.round(Number(drv.motorTempC)) + "°" : "--";
  const batT = bat.tempC != null && isFinite(Number(bat.tempC)) ? Math.round(Number(bat.tempC)) + "°" : "--";
  const tempVal = hw && hw.mosTempC != null ? (motT + "/" + batT + "/" + Math.round(hw.mosTempC) + "°") : (motT + " / " + batT);
  const vdiff = resolveVdiffStatus(bat.vdiffV, {
    thresholds: [20, 45, 75],
    colors: ["#2EE6B8", "#5CB8FF", "#E8A849", "#FF2E3B"]
  });
  const bmsAlarm = Boolean(hw && hw.bmsAlarm);
  const durStr = trip.durationSec != null && isFinite(Number(trip.durationSec))
    ? ZeewhoUtils.formatDuration(Number(trip.durationSec))
    : "--";
  const hasHdg = gps.headingDeg != null && isFinite(Number(gps.headingDeg));
  const hdgDeg = hasHdg ? (((Number(gps.headingDeg) % 360) + 360) % 360) : null;
  const hdgStr = hdgDeg != null
    ? Math.round(hdgDeg) + "° " + formatCompassDirection(hdgDeg, "zh")
    : "--";

  const items = [
    { lbl: "总里程", val: odoStr, col: "#DCE4F0" },
    { lbl: hw && hw.mosTempC != null ? "电/池/MOS" : "电机/电池", val: tempVal, col: "#CFD9E8" },
    { lbl: "电芯压差", val: bmsAlarm ? "BMS 告警" : (vdiff ? vdiff.text : "--"), col: bmsAlarm ? ALERT_HEX : (vdiff ? vdiff.color : "#646F80"), warn: Boolean(bmsAlarm || (vdiff && vdiff.warn)) },
    { lbl: "时长", val: durStr, col: "#CFD9E8" },
    { lbl: "航向", val: hdgStr, col: "#DCE4F0", compassDeg: hdgDeg }
  ];

  const colW = usableW / items.length;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const cx0 = bar.x + colW * i;
    const isLastRight = (i === items.length - 1 && badgeReserveW === 0);

    if (isLastRight) {
      const valStyle = { size: fs, font: "din", weight: "bold", align: "right", baseline: "middle", color: it.col, monoDigits: true, maxWidth: colW * 0.70 };
      const valW = Math.min(colW * 0.70, ctx.measureText(it.val, valStyle).width);
      ctx.drawText(it.val, bar.x + usableW, cy, valStyle);
      const compX = bar.x + usableW - valW - Math.round(12 * u);
      if (it.compassDeg != null) {
        drawMicroCompassArrow(ctx, compX, cy, Math.max(4.5, 5.5 * u), it.compassDeg, rgbStr(vc.smoothRgb));
        ctx.drawText(it.lbl, compX - Math.round(10 * u), cy, {
          size: lblFs, weight: "semibold", align: "right", baseline: "middle", color: "#768499"
        });
      } else {
        ctx.drawText(it.lbl, bar.x + usableW - valW - Math.round(8 * u), cy, {
          size: lblFs, weight: "semibold", align: "right", baseline: "middle", color: "#768499"
        });
      }
    } else {
      const lblStyle = { size: lblFs, weight: "semibold", align: "left", baseline: "middle", color: "#768499" };
      ctx.drawText(it.lbl, cx0, cy, lblStyle);
      const lblW = ctx.measureText(it.lbl, lblStyle).width;
      let valX = cx0 + lblW + Math.round(6 * u);
      if (it.compassDeg != null) {
        drawMicroCompassArrow(ctx, valX + Math.round(4 * u), cy, Math.max(4.2, 5.0 * u), it.compassDeg, rgbStr(vc.smoothRgb));
        valX += Math.round(13 * u);
      }
      ctx.drawText(it.val, valX, cy, {
        size: fs, font: "din", weight: "bold", align: "left", baseline: "middle",
        color: it.col, monoDigits: true, maxWidth: Math.max(36, colW - (valX - cx0) - Math.round(8 * u))
      });
    }
  }
}

function drawMicroCompassArrow(ctx, cx, cy, r, deg, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(deg);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.62, r * 0.78);
  ctx.lineTo(0, r * 0.34);
  ctx.lineTo(-r * 0.62, r * 0.78);
  ctx.closePath();
  ctx.fillPath(color, false);
  ctx.restore();
}

function drawNoBarsFallbackStrip(ctx, rect, d, vc) {
  const u = vc.u;
  const cy = rect.y + rect.h * 0.5;
  const fs = Math.max(10.5, Math.round(12 * u * vc.barFontScale));
  const hhmm = (d.time && d.time.hhmm) ? String(d.time.hhmm) : "--:--";
  const src = vc.bleOn ? "BLE" : "GPS";
  const soc = vc.hasSoc ? Math.round(vc.soc) + "%" : "--%";
  const phone = d.device && d.device.phoneBatteryPct != null ? Math.round(Number(d.device.phoneBatteryPct)) + "%" : "--%";

  drawAkiraCapsuleEmblem(ctx, rect.x + 10 * u, cy, 16 * u, 7 * u, u);
  ctx.drawText(`${hhmm}  ·  ${src}  ·  电量 ${soc}  ·  手机 ${phone}`, rect.x + 24 * u, cy, {
    size: fs, font: "din", weight: "bold", align: "left", baseline: "middle",
    color: "#99A6BA", monoDigits: true, maxWidth: rect.w * 0.62
  });

  // Safety tire warning pill if abnormal while bars are hidden
  const tire = d.tire || {};
  const fBar = tire.frontBar != null && isFinite(Number(tire.frontBar)) ? Number(tire.frontBar) : null;
  const rBar = tire.rearBar != null && isFinite(Number(tire.rearBar)) ? Number(tire.rearBar) : null;
  const fWarn = fBar != null && (fBar < 1.9 || fBar > 2.9);
  const rWarn = rBar != null && (rBar < 1.9 || rBar > 2.9);
  if (fWarn || rWarn) {
    const parts = [];
    if (fWarn) parts.push("前胎 " + fBar.toFixed(1));
    if (rWarn) parts.push("后胎 " + rBar.toFixed(1));
    ctx.drawText("胎压异常 " + parts.join(" / "), rect.right, cy, {
      size: fs, font: "din", weight: "heavy", align: "right", baseline: "middle",
      color: rgba(ALERT_RGB, vc.alertPulse), monoDigits: true, maxWidth: rect.w * 0.36
    });
  }
}

// ============================================================================
// 9. Custom Neo-Tokyo Chamfered & Slashed-Zero Polygon Vector Glyph Engine
//    (Zero cross-platform font drift; slashed '0' drawn in two clean passes)
// ============================================================================

function drawAkiraSpeed3(ctx, cx, cy, h, speedVal, showLeadingZeros, isPark, isFault, u, batterySpec) {
  const charW = Math.round(h * 0.62);
  const gap = Math.round(h * 0.095);
  const totalW = charW * 3 + gap * 2;
  const startX = cx - totalW * 0.5 + charW * 0.5;

  let slots;
  if (speedVal === null) {
    slots = [
      { ch: "-", ghost: true },
      { ch: "-", ghost: false },
      { ch: "-", ghost: false }
    ];
  } else {
    const s = String(speedVal).padStart(3, "0");
    const leadZeros = speedVal < 10 ? 2 : (speedVal < 100 ? 1 : 0);
    slots = [
      { ch: s[0], ghost: leadZeros >= 1 },
      { ch: s[1], ghost: leadZeros >= 2 },
      { ch: s[2], ghost: false }
    ];
  }

  // If leading zeros are hidden, visually center active digits inside the chrono dial
  let visibleCount = 0;
  for (let i = 0; i < 3; i++) {
    if (!slots[i].ghost || showLeadingZeros) visibleCount++;
  }
  const activeTotalW = visibleCount * charW + Math.max(0, visibleCount - 1) * gap;
  let drawCursor = showLeadingZeros ? startX : (cx - activeTotalW * 0.5 + charW * 0.5);

  const litCol = isFault ? ALERT_HEX : (isPark ? "#7A8494" : "#F8FAFE");
  const unfilledCol = batterySpec ? resolveSpeedUnfilledColor(litCol, batterySpec.fillColor) : litCol;
  // Luxury smoked-glass extinguished VFD filament look for leading zeros
  const ghostFill = "rgba(18, 22, 30, 0.36)";
  const ghostStroke = "rgba(148, 168, 196, 0.24)";
  const ghostLw = Math.max(0.9, 1.05 * (u || 1));

  for (let i = 0; i < 3; i++) {
    const item = slots[i];
    if (item.ghost && !showLeadingZeros) continue;
    if (item.ghost) {
      drawAkiraGlyph(ctx, item.ch, drawCursor, cy, charW, h, ghostFill, ghostStroke, ghostLw);
    } else {
      paintSpeedBatterySplit(
        ctx,
        {
          x: drawCursor - charW * 0.5,
          y: cy - h * 0.5,
          w: charW,
          h: h,
          padX: Math.max(8, charW * 0.16),
          padY: Math.max(4, h * 0.08)
        },
        batterySpec || null,
        function () {
          drawAkiraGlyph(ctx, item.ch, drawCursor, cy, charW, h, unfilledCol);
        },
        function (fillColor) {
          drawAkiraGlyph(ctx, item.ch, drawCursor, cy, charW, h, fillColor);
        }
      );
    }
    drawCursor += charW + gap;
  }
}

function drawAkiraGlyph(ctx, ch, cx, cy, w, h, fillColor, strokeColor, strokeLw) {
  const x0 = cx - w * 0.5;
  const y0 = cy - h * 0.5;
  const px = t => x0 + t * w;
  const py = t => y0 + t * h;

  const poly = (pts) => {
    ctx.moveTo(px(pts[0][0]), py(pts[0][1]));
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(px(pts[i][0]), py(pts[i][1]));
    }
    ctx.closePath();
  };

  const fill = (fn, evenOdd) => {
    ctx.beginPath();
    fn();
    ctx.fillPath(fillColor, Boolean(evenOdd));
    if (strokeColor) {
      ctx.beginPath();
      fn();
      ctx.strokePath(strokeColor, strokeLw || 1, "round", "miter");
    }
  };

  // Two-pass Slashed Zero: outer+hole with evenOdd, then inner diagonal slash separately
  if (ch === "0") {
    fill(() => {
      poly([
        [0.22, 0.00], [0.78, 0.00], [0.96, 0.14], [0.96, 0.86],
        [0.78, 1.00], [0.22, 1.00], [0.04, 0.86], [0.04, 0.14]
      ]);
      poly([
        [0.26, 0.16], [0.74, 0.16], [0.77, 0.19], [0.77, 0.81],
        [0.74, 0.84], [0.26, 0.84], [0.23, 0.81], [0.23, 0.19]
      ]);
    }, true);
    fill(() => {
      poly([
        [0.23, 0.70], [0.66, 0.16], [0.77, 0.16],
        [0.77, 0.29], [0.34, 0.84], [0.23, 0.84]
      ]);
    }, false);
    return;
  }

  switch (ch) {
    case "1":
      fill(() => {
        poly([
          [0.44, 0.00], [0.64, 0.00], [0.64, 0.85], [0.86, 0.85],
          [0.86, 1.00], [0.18, 1.00], [0.18, 0.85], [0.43, 0.85],
          [0.43, 0.19], [0.24, 0.29], [0.15, 0.16]
        ]);
      }, false);
      break;
    case "2":
      fill(() => {
        poly([
          [0.20, 0.00], [0.78, 0.00], [0.95, 0.13], [0.95, 0.41],
          [0.80, 0.53], [0.30, 0.85], [0.95, 0.85], [0.95, 1.00],
          [0.06, 1.00], [0.06, 0.77], [0.20, 0.66], [0.70, 0.37],
          [0.75, 0.32], [0.75, 0.19], [0.70, 0.15], [0.28, 0.15],
          [0.19, 0.28], [0.05, 0.19]
        ]);
      }, false);
      break;
    case "3":
      fill(() => {
        poly([
          [0.20, 0.00], [0.79, 0.00], [0.95, 0.13], [0.95, 0.37],
          [0.82, 0.48], [0.95, 0.59], [0.95, 0.87], [0.79, 1.00],
          [0.20, 1.00], [0.05, 0.87], [0.18, 0.75], [0.27, 0.85],
          [0.70, 0.85], [0.75, 0.80], [0.75, 0.61], [0.69, 0.56],
          [0.35, 0.56], [0.35, 0.42], [0.69, 0.42], [0.75, 0.37],
          [0.75, 0.20], [0.70, 0.15], [0.27, 0.15], [0.18, 0.25],
          [0.05, 0.13]
        ]);
      }, false);
      break;
    case "4":
      fill(() => {
        poly([
          [0.54, 0.00], [0.77, 0.00], [0.77, 0.63], [0.95, 0.63],
          [0.95, 0.78], [0.77, 0.78], [0.77, 1.00], [0.57, 1.00],
          [0.57, 0.78], [0.05, 0.78], [0.05, 0.63]
        ]);
        poly([
          [0.57, 0.20], [0.26, 0.63], [0.57, 0.63]
        ]);
      }, true);
      break;
    case "5":
      fill(() => {
        poly([
          [0.10, 0.00], [0.91, 0.00], [0.91, 0.15], [0.30, 0.15],
          [0.30, 0.39], [0.79, 0.39], [0.95, 0.52], [0.95, 0.87],
          [0.79, 1.00], [0.20, 1.00], [0.05, 0.87], [0.18, 0.75],
          [0.27, 0.85], [0.70, 0.85], [0.75, 0.80], [0.75, 0.58],
          [0.69, 0.53], [0.10, 0.53]
        ]);
      }, false);
      break;
    case "6":
      fill(() => {
        poly([
          [0.24, 0.00], [0.80, 0.00], [0.93, 0.11], [0.80, 0.23],
          [0.72, 0.15], [0.30, 0.15], [0.24, 0.20], [0.24, 0.42],
          [0.79, 0.42], [0.95, 0.54], [0.95, 0.87], [0.79, 1.00],
          [0.21, 1.00], [0.05, 0.87], [0.05, 0.14]
        ]);
        poly([
          [0.26, 0.57], [0.72, 0.57], [0.75, 0.60], [0.75, 0.82],
          [0.72, 0.85], [0.26, 0.85], [0.24, 0.82], [0.24, 0.60]
        ]);
      }, true);
      break;
    case "7":
      fill(() => {
        poly([
          [0.08, 0.00], [0.93, 0.00], [0.93, 0.15], [0.50, 1.00],
          [0.28, 1.00], [0.70, 0.15], [0.08, 0.15]
        ]);
      }, false);
      break;
    case "8":
      fill(() => {
        poly([
          [0.21, 0.00], [0.79, 0.00], [0.94, 0.12], [0.94, 0.39],
          [0.83, 0.48], [0.95, 0.58], [0.95, 0.87], [0.79, 1.00],
          [0.21, 1.00], [0.05, 0.87], [0.05, 0.58], [0.17, 0.48],
          [0.06, 0.39], [0.06, 0.12]
        ]);
        poly([
          [0.27, 0.15], [0.73, 0.15], [0.75, 0.18], [0.75, 0.39],
          [0.73, 0.41], [0.27, 0.41], [0.25, 0.39], [0.25, 0.18]
        ]);
        poly([
          [0.26, 0.56], [0.74, 0.56], [0.76, 0.59], [0.76, 0.82],
          [0.74, 0.85], [0.26, 0.85], [0.24, 0.82], [0.24, 0.59]
        ]);
      }, true);
      break;
    case "9":
      fill(() => {
        poly([
          [0.21, 0.00], [0.79, 0.00], [0.95, 0.13], [0.95, 0.86],
          [0.75, 1.00], [0.20, 1.00], [0.07, 0.89], [0.20, 0.77],
          [0.28, 0.85], [0.70, 0.85], [0.76, 0.80], [0.76, 0.58],
          [0.21, 0.58], [0.05, 0.45], [0.05, 0.13]
        ]);
        poly([
          [0.26, 0.15], [0.74, 0.15], [0.76, 0.18], [0.76, 0.40],
          [0.74, 0.43], [0.26, 0.43], [0.24, 0.40], [0.24, 0.18]
        ]);
      }, true);
      break;
    case "D":
      fill(() => {
        poly([
          [0.08, 0.00], [0.72, 0.00], [0.94, 0.18], [0.94, 0.82],
          [0.72, 1.00], [0.08, 1.00]
        ]);
        poly([
          [0.29, 0.17], [0.64, 0.17], [0.74, 0.25], [0.74, 0.75],
          [0.64, 0.83], [0.29, 0.83]
        ]);
      }, true);
      break;
    case "P":
      fill(() => {
        poly([
          [0.10, 0.00], [0.78, 0.00], [0.94, 0.14], [0.94, 0.49],
          [0.78, 0.63], [0.31, 0.63], [0.31, 1.00], [0.10, 1.00]
        ]);
        poly([
          [0.31, 0.17], [0.69, 0.17], [0.74, 0.21], [0.74, 0.41],
          [0.69, 0.45], [0.31, 0.45]
        ]);
      }, true);
      break;
    case "R":
      fill(() => {
        poly([
          [0.08, 0.00], [0.76, 0.00], [0.92, 0.14], [0.92, 0.46],
          [0.76, 0.60], [0.94, 1.00], [0.71, 1.00], [0.55, 0.60],
          [0.29, 0.60], [0.29, 1.00], [0.08, 1.00]
        ]);
        poly([
          [0.29, 0.17], [0.67, 0.17], [0.72, 0.21], [0.72, 0.39],
          [0.67, 0.43], [0.29, 0.43]
        ]);
      }, true);
      break;
    case "G":
      fill(() => {
        poly([
          [0.22, 0.00], [0.80, 0.00], [0.93, 0.12], [0.80, 0.24],
          [0.71, 0.16], [0.30, 0.16], [0.25, 0.21], [0.25, 0.79],
          [0.30, 0.84], [0.70, 0.84], [0.75, 0.79], [0.75, 0.58],
          [0.50, 0.58], [0.50, 0.43], [0.94, 0.43], [0.94, 0.87],
          [0.78, 1.00], [0.22, 1.00], [0.05, 0.86], [0.05, 0.14]
        ]);
      }, false);
      break;
    case "!":
      fill(() => {
        poly([[0.40, 0.00], [0.60, 0.00], [0.58, 0.68], [0.42, 0.68]]);
        poly([[0.40, 0.80], [0.60, 0.80], [0.60, 1.00], [0.40, 1.00]]);
      }, false);
      break;
    default:
      fill(() => {
        poly([[0.16, 0.43], [0.84, 0.43], [0.84, 0.57], [0.16, 0.57]]);
      }, false);
      break;
  }
}

// ============================================================================
// 10. Physics Damping, Mode/Palette Resolution & Power Formatting Helpers
// ============================================================================

function stepCriticallyDampedSpring(pos, vel, target, omega, dt) {
  const diff = pos - target;
  const e = Math.exp(-omega * dt);
  const b = vel + omega * diff;
  return [
    target + (diff + b * dt) * e,
    (vel - omega * b * dt) * e
  ];
}

function applySpeedHysteresis(currInt, smoothVal, rawVal) {
  if (rawVal < 0.35 && smoothVal < 0.45) return 0;
  const delta = Math.abs(rawVal - smoothVal);
  const fastRatio = ZeewhoUtils.clamp(delta / 0.75, 0, 1);
  const deadband = 0.22 * (1 - fastRatio);
  if (smoothVal > currInt + 0.5 + deadband || smoothVal < currInt - 0.5 - deadband) {
    return Math.max(0, Math.round(smoothVal));
  }
  return Math.max(0, currInt);
}

function resolveModeKey(rideModeSet, vehicleMode, bleOn) {
  if (rideModeSet === "运动") return "sport";
  if (rideModeSet === "街道") return "street";
  if (rideModeSet === "经济") return "eco";
  const norm = normalizeRideMode(vehicleMode);
  if (norm) return norm;
  return bleOn ? "sport" : "street";
}

function resolveVisualPalette(accentPaletteSet, modeSpec) {
  if (accentPaletteSet === "曜红") return AKIRA_PALETTES.sport;
  if (accentPaletteSet === "琥珀金") return AKIRA_PALETTES.street;
  if (accentPaletteSet === "冷翡翠") return AKIRA_PALETTES.eco;
  return modeSpec || AKIRA_PALETTES.sport;
}

function formatAkiraPower(powerW, unitSetting, hysteresisUseKw) {
  const mode = parsePowerUnitMode(unitSetting);
  if (powerW === null || powerW === undefined || !isFinite(powerW)) {
    const unit = mode === "kw" ? "kW" : "W";
    return { num: "--", unit: unit, full: "-- " + unit };
  }
  if (mode === "auto") {
    const useKw = hysteresisUseKw ? Math.abs(powerW) >= 900 : Math.abs(powerW) >= 1000;
    if (useKw) {
      const dec = Math.abs(powerW) >= 10000 ? 1 : 2;
      const num = (powerW / 1000).toFixed(dec);
      return { num: num, unit: "kW", full: num + " kW" };
    }
    const numW = String(Math.round(powerW));
    return { num: numW, unit: "W", full: numW + " W" };
  }
  return formatPowerParts(powerW, unitSetting, {
    autoKwThresholdW: 1000,
    kwDecimals: 2,
    highKwDecimals: 1,
    highKwThresholdW: 10000
  });
}

function resolveClampedPeakPower(bat, vc) {
  if (!vc.bleOn) return null;
  const rawLive = bat && bat.powerW != null && isFinite(Number(bat.powerW)) ? Number(bat.powerW) : null;
  if (vc.isRegen) {
    const rawPeakReg = bat && bat.peakRegenW != null && isFinite(Number(bat.peakRegenW)) ? Number(bat.peakRegenW) : null;
    const liveMin = Math.min(0, vc.hasPower ? vc.powerW : 0, rawLive != null ? rawLive : 0);
    if (rawPeakReg == null && liveMin >= 0) return null;
    return Math.min(rawPeakReg != null ? rawPeakReg : 0, liveMin);
  }
  const rawPeakPos = bat && bat.peakPowerW != null && isFinite(Number(bat.peakPowerW)) ? Number(bat.peakPowerW) : null;
  const liveMax = Math.max(0, vc.hasPower ? vc.powerW : 0, rawLive != null ? rawLive : 0);
  if (rawPeakPos == null && liveMax <= 0) return null;
  return Math.max(rawPeakPos != null ? rawPeakPos : 0, liveMax);
}

function buildInitialPowerHistory(seedPower) {
  const arr = [];
  const base = isFinite(seedPower) ? seedPower : 0;
  for (let i = 0; i < 40; i++) {
    const t = i / 39;
    const wave = Math.sin(t * Math.PI * 3.0) * 0.14 + Math.cos(t * Math.PI * 1.4) * 0.08;
    const val = base === 0 ? 0 : base * (0.68 + 0.32 * t + wave * (1 - t * 0.65));
    arr.push(val);
  }
  return arr;
}
