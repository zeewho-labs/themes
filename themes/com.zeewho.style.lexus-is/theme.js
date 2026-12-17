/// <reference path="../../devkit/types/zeewho-theme.d.ts" />
// @include shared/layout-fallback.js
// @include shared/telemetry.js
// @include shared/color.js
// @include shared/speed-battery-fill.js

const IS_START_DEG = 138;
const IS_SWEEP_DEG = 264;
const IS_END_DEG = IS_START_DEG + IS_SWEEP_DEG; // 402 deg (6 o'clock open notch)

const METAL_FINISHES = {
  "拉丝钛银": {
    hi: hexToRgb(sanitizeHexColor("#EEF3FA", "#EEF3FA")),
    bright: hexToRgb(sanitizeHexColor("#C7D2E0", "#C7D2E0")),
    mid: hexToRgb(sanitizeHexColor("#7F8C9D", "#7F8C9D")),
    shadow: hexToRgb(sanitizeHexColor("#2B333F", "#2B333F")),
    deep: hexToRgb(sanitizeHexColor("#141922", "#141922")),
    bounce: hexToRgb(sanitizeHexColor("#727E90", "#727E90")),
    knurlHi: hexToRgb(sanitizeHexColor("#DDE5F0", "#DDE5F0")),
    knurlLo: hexToRgb(sanitizeHexColor("#181E27", "#181E27")),
    line: hexToRgb(sanitizeHexColor("#98A4B6", "#98A4B6"))
  },
  "曜石枪灰": {
    hi: hexToRgb(sanitizeHexColor("#A8B4C6", "#A8B4C6")),
    bright: hexToRgb(sanitizeHexColor("#768295", "#768295")),
    mid: hexToRgb(sanitizeHexColor("#444D5C", "#444D5C")),
    shadow: hexToRgb(sanitizeHexColor("#181D26", "#181D26")),
    deep: hexToRgb(sanitizeHexColor("#0B0E14", "#0B0E14")),
    bounce: hexToRgb(sanitizeHexColor("#3E4858", "#3E4858")),
    knurlHi: hexToRgb(sanitizeHexColor("#8C99AE", "#8C99AE")),
    knurlLo: hexToRgb(sanitizeHexColor("#0E1218", "#0E1218")),
    line: hexToRgb(sanitizeHexColor("#687487", "#687487"))
  },
  "香槟铂金": {
    hi: hexToRgb(sanitizeHexColor("#F8EFE0", "#F8EFE0")),
    bright: hexToRgb(sanitizeHexColor("#D7C9B3", "#D7C9B3")),
    mid: hexToRgb(sanitizeHexColor("#968872", "#968872")),
    shadow: hexToRgb(sanitizeHexColor("#373127", "#373127")),
    deep: hexToRgb(sanitizeHexColor("#1B1712", "#1B1712")),
    bounce: hexToRgb(sanitizeHexColor("#7E725F", "#7E725F")),
    knurlHi: hexToRgb(sanitizeHexColor("#E8DCC8", "#E8DCC8")),
    knurlLo: hexToRgb(sanitizeHexColor("#221E18", "#221E18")),
    line: hexToRgb(sanitizeHexColor("#B5A790", "#B5A790"))
  }
};

const MODE_THEMES = {
  eco: {
    key: "eco",
    en: "ECO",
    zh: "经济",
    ring: hexToRgb("#32A4FF"),
    ringCore: hexToRgb("#9EE2FF"),
    halo: hexToRgb("#1C7CE8"),
    needle: hexToRgb("#7AD9FF"),
    needleGlow: hexToRgb("#2998FF"),
    wing: hexToRgb("#4BB8FF"),
    ambient: hexToRgb("#144D96"),
    cavity: hexToRgb("#081326"),
    accentHex: "#32A4FF"
  },
  street: {
    key: "street",
    en: "STREET",
    zh: "街道",
    ring: hexToRgb("#DCE6F2"),
    ringCore: hexToRgb("#FFFFFF"),
    halo: hexToRgb("#94A9C4"),
    needle: hexToRgb("#FF3B30"),
    needleGlow: hexToRgb("#FF3B30"),
    wing: hexToRgb("#E6EDF5"),
    ambient: hexToRgb("#3D4F68"),
    cavity: hexToRgb("#0B1018"),
    accentHex: "#DCE6F2"
  },
  sport: {
    key: "sport",
    en: "SPORT",
    zh: "运动",
    ring: hexToRgb("#F7FAFF"),
    ringCore: hexToRgb("#FFFFFF"),
    halo: hexToRgb("#E61E2B"),
    needle: hexToRgb("#FF2630"),
    needleGlow: hexToRgb("#FF1A28"),
    wing: hexToRgb("#EEF3FA"),
    ambient: hexToRgb("#7A121D"),
    cavity: hexToRgb("#08080C"),
    accentHex: "#E61E2B"
  }
};

const REDLINE_RGB = hexToRgb("#FF2434");
const REDLINE_DEEP_RGB = hexToRgb("#E61E2B");
const REGEN_RGB = hexToRgb("#28E0A0");
const LOW_SOC_RGB = hexToRgb("#FF3B30");
const FAULT_RGB = hexToRgb("#FF3B30");
const CRUISE_RGB = hexToRgb("#34E89E");

ZeewhoTheme.register({
  onInit(env, state) {
    state.env = env || { width: 1024, height: 600, pixelWidth: 1024, pixelHeight: 600 };
    if (!state.inited) {
      state.smoothSpeed = 0;
      state.smoothPower = 0;
      state.smoothSoc = 0;
      state.smoothRpm = 0;
      state.smoothNeedleFrac = 0;
      state.peakFrac = 0;
      state.peakHoldSec = 0;
      state.navMix = 0;
      state.prevNavMix = 0;
      state.slideSheen = 0;
      state.redlineMix = 0;
      state.powerUseKw = false;
      state.maxSeenRpm = 2000;
      state.ringRgb = MODE_THEMES.street.ring.slice();
      state.haloRgb = MODE_THEMES.street.halo.slice();
      state.needleRgb = MODE_THEMES.street.needle.slice();
      state.wingRgb = MODE_THEMES.street.wing.slice();
      state.ambientRgb = MODE_THEMES.street.ambient.slice();
      state.cavityRgb = MODE_THEMES.street.cavity.slice();
    }
  },

  onSettingsChange(_settings, _state) {
    // All settings take effect smoothly on the next damped frame.
  },

  onRender(ctx, d, state) {
    const hw = resolveHardwareTelemetry(d);
    d = enrichTelemetryFrame(d, hw);

    const L = resolveLayoutAPI();
    const m = L.metrics(d, state, { refW: 1024, refH: 600 });
    const u = m.u;
    const safe = m.safe;

    const settings = (d && d.settings) || {};
    const rideModeSetting = String(settings.rideMode || "车辆同步");
    const dialMetric = String(settings.dialMetric || "车速");
    const metalKey = String(settings.metalFinish || "拉丝钛银");
    const metal = METAL_FINISHES[metalKey] || METAL_FINISHES["拉丝钛银"];
    const powerUnit = String(settings.powerUnit || "自适应");
    const redlinePct = ZeewhoUtils.clamp(
      settings.redlinePct != null && isFinite(Number(settings.redlinePct)) ? Number(settings.redlinePct) : 80,
      65,
      95
    );
    const showTire = settings.showTire !== false;
    const showStatusBars = settings.showStatusBars !== false;
    const speedFontScale = resolveScalePercent(settings.speedFontScale, 0.75, 1.35);
    const barFontScale = resolveScalePercent(settings.barFontScale, 0.80, 1.30);

    const dt = ZeewhoUtils.clamp((d.time && d.time.dt) || 0.016, 0.001, 0.25);
    const now = (d.time && d.time.nowSec) || 0;

    // Telemetry extraction with strict null-safety
    const dev = d.device || {};
    const bleOn = Boolean(dev.bleConnected);
    const navActive = Boolean(d.nav && d.nav.active);

    const spd = d.speed || {};
    const hasSpeed = spd.kmh != null && isFinite(Number(spd.kmh)) && spd.source !== "none";
    const rawSpeed = hasSpeed ? Math.max(0, Number(spd.kmh)) : 0;
    const maxScaleKmh = Math.max(40, Number(spd.maxScaleKmh) || 100);

    const bat = d.battery || {};
    const hasSoc = bat.soc != null && isFinite(Number(bat.soc));
    const rawSoc = hasSoc ? ZeewhoUtils.clamp(Number(bat.soc), 0, 100) : 0;
    const hasPower = bat.powerW != null && isFinite(Number(bat.powerW));
    const rawPower = hasPower ? Number(bat.powerW) : 0;
    const hasVolt = bat.voltage != null && isFinite(Number(bat.voltage));
    const voltageVal = hasVolt ? Number(bat.voltage) : null;
    const isCharging = Boolean(bat.isCharging);

    const drv = d.drive || {};
    const rawGear = drv.gear != null && String(drv.gear).trim()
      ? String(drv.gear).trim().toUpperCase()
      : null;
    const hasRpm = drv.rpm != null && isFinite(Number(drv.rpm));
    const rawRpm = hasRpm ? Math.max(0, Number(drv.rpm)) : 0;
    const isCruise = Boolean(drv.isCruise);
    const isFault = Boolean(drv.isFault);

    if (hasRpm && rawRpm > (state.maxSeenRpm || 2000)) {
      state.maxSeenRpm = rawRpm;
    }

    // Resolve strict 3-mode state (eco / street / sport) + GPS-null fallback
    const resolvedMode = resolveEffectiveMode(rideModeSetting, drv.mode, drv.modeLabel, bleOn);
    const modeTheme = MODE_THEMES[resolvedMode.visualKey] || MODE_THEMES.street;

    // Compute dial metric scale specification & target fraction
    const dialSpec = buildDialSpec(
      dialMetric,
      rawSpeed,
      maxScaleKmh,
      hasPower,
      rawPower,
      bat.peakPowerW,
      hasRpm,
      rawRpm,
      state.maxSeenRpm || 2000
    );

    const redlineFrac = redlinePct / 100;
    const isSportTarget = resolvedMode.visualKey === "sport";
    // Tightened redline pre-glow: STREET/ECO stay pure platinum/ice-blue well below redline
    const needleRedTarget = dialSpec.hasValue
      ? ZeewhoUtils.clamp((dialSpec.frac - (redlineFrac - 0.05)) / 0.08, 0, 1)
      : 0;
    const powerRedTarget = hasPower
      ? (isSportTarget
          ? ZeewhoUtils.clamp((rawPower - 3800) / 1800, 0, 1) * 0.72
          : ZeewhoUtils.clamp((rawPower - 4400) / 1800, 0, 1) * 0.45)
      : 0;
    const redlineTarget = Math.max(needleRedTarget, powerRedTarget);

    // Smooth transitions via ZeewhoUtils.damp (snap cleanly on frame 0)
    if (!state.inited) {
      state.smoothSpeed = rawSpeed;
      state.smoothPower = rawPower;
      state.smoothSoc = rawSoc;
      state.smoothRpm = rawRpm;
      state.smoothNeedleFrac = dialSpec.hasValue ? dialSpec.frac : 0;
      state.peakFrac = state.smoothNeedleFrac;
      state.peakHoldSec = 0;
      state.navMix = navActive ? 1 : 0;
      state.prevNavMix = state.navMix;
      state.slideSheen = 0;
      state.redlineMix = redlineTarget;
      state.powerUseKw = resolvePowerUseKw(rawPower, powerUnit, false);
      state.ringRgb = modeTheme.ring.slice();
      state.haloRgb = modeTheme.halo.slice();
      state.needleRgb = modeTheme.needle.slice();
      state.wingRgb = modeTheme.wing.slice();
      state.ambientRgb = modeTheme.ambient.slice();
      state.cavityRgb = modeTheme.cavity.slice();
      state.inited = true;
    } else {
      state.smoothSpeed = ZeewhoUtils.damp(state.smoothSpeed, rawSpeed, 12, dt);
      state.smoothPower = ZeewhoUtils.damp(state.smoothPower, rawPower, 10, dt);
      state.smoothSoc = ZeewhoUtils.damp(state.smoothSoc, rawSoc, 8, dt);
      state.smoothRpm = ZeewhoUtils.damp(state.smoothRpm, rawRpm, 12, dt);
      const targetFrac = dialSpec.hasValue ? dialSpec.frac : 0;
      state.smoothNeedleFrac = ZeewhoUtils.damp(state.smoothNeedleFrac, targetFrac, 13, dt);

      if (state.smoothNeedleFrac >= state.peakFrac) {
        state.peakFrac = state.smoothNeedleFrac;
        state.peakHoldSec = 1.1;
      } else if (state.peakHoldSec > 0) {
        state.peakHoldSec = Math.max(0, state.peakHoldSec - dt);
      } else {
        state.peakFrac = ZeewhoUtils.damp(state.peakFrac, state.smoothNeedleFrac, 3.2, dt);
      }

      state.prevNavMix = state.navMix;
      state.navMix = ZeewhoUtils.damp(state.navMix, navActive ? 1 : 0, 8.5, dt);
      if (Math.abs(state.navMix - (navActive ? 1 : 0)) < 0.001) {
        state.navMix = navActive ? 1 : 0;
      }
      const slideVel = Math.abs(state.navMix - state.prevNavMix) / Math.max(0.008, dt);
      state.slideSheen = ZeewhoUtils.damp(state.slideSheen, ZeewhoUtils.clamp(slideVel * 0.55, 0, 1), 10, dt);
      state.redlineMix = ZeewhoUtils.damp(state.redlineMix, redlineTarget, 7.5, dt);
      state.powerUseKw = resolvePowerUseKw(state.smoothPower, powerUnit, Boolean(state.powerUseKw));

      dampRgbInPlace(state.ringRgb, modeTheme.ring, 7.2, dt);
      dampRgbInPlace(state.haloRgb, modeTheme.halo, 7.2, dt);
      dampRgbInPlace(state.needleRgb, modeTheme.needle, 8.5, dt);
      dampRgbInPlace(state.wingRgb, modeTheme.wing, 7.2, dt);
      dampRgbInPlace(state.ambientRgb, modeTheme.ambient, 6.5, dt);
      dampRgbInPlace(state.cavityRgb, modeTheme.cavity, 6.5, dt);
    }

    const isLowSoc = hasSoc && rawSoc <= 20;
    const isRegen = hasPower && state.smoothPower < -15;
    const lowPulse = isLowSoc ? (0.68 + 0.32 * (0.5 + 0.5 * Math.sin(now * 6.8))) : 1.0;
    const faultPulse = isFault ? (0.74 + 0.26 * (0.5 + 0.5 * Math.sin(now * 8.2))) : 1.0;
    const chargePulse = isCharging ? (0.72 + 0.28 * (0.5 + 0.5 * Math.sin(now * 3.4))) : 1.0;

    // Live blended optical ring & halo colors:
    // Sport preserves iconic white-hot inner ring until truly entering redline
    const isSport = resolvedMode.visualKey === "sport";
    const redBlend = ZeewhoUtils.clamp(state.redlineMix * (isSport ? 0.95 : 0.70), 0, 1);
    const liveRingRgb = mixRgb(state.ringRgb, REDLINE_RGB, redBlend * (isSport ? 0.52 : 0.72));
    const liveHaloRgb = mixRgb(state.haloRgb, REDLINE_RGB, redBlend);
    const liveAmbientRgb = mixRgb(state.ambientRgb, REDLINE_DEEP_RGB, redBlend * 0.70);
    const liveNavAccent = rgbStr(mixRgb(state.ringRgb, REDLINE_DEEP_RGB, isSport ? 0.75 : 0));

    // =========================================================================
    // Native Lexus IS Responsive Spatial Topology (no threeZone four-card grid)
    // =========================================================================
    const padX = Math.round(ZeewhoUtils.clamp(safe.w * 0.022, 14 * u, 36 * u));
    const topH = showStatusBars ? Math.round(ZeewhoUtils.clamp(safe.h * 0.078, 32 * u, 48 * u)) : 0;
    const botH = showStatusBars ? Math.round(ZeewhoUtils.clamp(safe.h * 0.070, 28 * u, 44 * u)) : 0;
    const topBar = makeRect(safe.x + padX, safe.y, Math.max(200, safe.w - padX * 2), topH);
    const botBar = makeRect(safe.x + padX, safe.bottom - botH, Math.max(200, safe.w - padX * 2), botH);

    const bodyInsetTop = showStatusBars ? (topBar.bottom + Math.round(4 * u)) : (safe.y + Math.round(8 * u));
    const bodyInsetBot = showStatusBars ? (botBar.y - Math.round(4 * u)) : (safe.bottom - Math.round(8 * u));
    const body = makeRect(
      safe.x + padX,
      bodyInsetTop,
      Math.max(240, safe.w - padX * 2),
      Math.max(140, bodyInsetBot - bodyInsetTop)
    );

    // Normal state mechanical dial geometry (centered)
    const dialCxNormal = body.x + body.w * 0.5;
    const dialCy = body.y + body.h * 0.5;
    const rNormal = Math.max(64, Math.min(body.h * 0.474, body.w * 0.252));

    // Navigation split state: Left Lexus MID Pane + Mechanical Ring Smooth Slide Right
    // On ultrawide screens (e.g. 1920x720), cap pair width and center horizontally to eliminate dead middle voids
    const navGap = Math.round(ZeewhoUtils.clamp(body.w * 0.022, 14 * u, 28 * u));
    const maxNavW = Math.min(body.w * 0.475, body.h * 1.32);
    const navW = Math.round(ZeewhoUtils.clamp(body.w * 0.455, Math.min(280 * u, body.w * 0.46), maxNavW));
    const rawRightW = Math.max(140, body.w - navW - navGap);
    const maxRByRight = Math.floor((rawRightW * 0.5) / 1.095); // Hard invariant: >= 1.06R clearance both sides
    const rNav = Math.max(60, Math.min(body.h * 0.464, maxRByRight));
    const dialFootprintW = Math.min(rawRightW, Math.round(rNav * 2.26));
    const splitPairW = navW + navGap + dialFootprintW;
    const splitOriginX = body.w > splitPairW + 16 * u
      ? body.x + Math.round((body.w - splitPairW) * 0.5)
      : body.x;
    const navPane = makeRect(splitOriginX, body.y + Math.round(4 * u), navW, Math.max(120, body.h - Math.round(8 * u)));
    const rightSlotX = navPane.right + navGap;
    const rightSlotW = body.w > splitPairW + 16 * u ? dialFootprintW : (body.right - rightSlotX);
    const dialCxNav = rightSlotX + rightSlotW * 0.5;

    const slideT = ZeewhoUtils.smoothstep(state.navMix);
    const dialCx = ZeewhoUtils.lerp(dialCxNormal, dialCxNav, slideT);
    const dialR = ZeewhoUtils.lerp(rNormal, rNav, slideT);
    const wingAlpha = ZeewhoUtils.clamp(1 - state.navMix * 2.15, 0, 1);
    const midAlpha = ZeewhoUtils.clamp((state.navMix - 0.14) / 0.86, 0, 1);

    const vc = {
      u: u,
      hw: hw,
      safe: safe,
      body: body,
      now: now,
      bleOn: bleOn,
      navActive: navActive,
      hasSpeed: hasSpeed,
      speedKmh: state.smoothSpeed,
      hasSoc: hasSoc,
      soc: state.smoothSoc,
      hasPower: hasPower,
      rawPowerW: rawPower,
      powerW: state.smoothPower,
      powerUseKw: Boolean(state.powerUseKw),
      hasVolt: hasVolt,
      voltage: voltageVal,
      isCharging: isCharging,
      isLowSoc: isLowSoc,
      isRegen: isRegen,
      isCruise: isCruise,
      isFault: isFault,
      rawGear: rawGear,
      lowPulse: lowPulse,
      faultPulse: faultPulse,
      chargePulse: chargePulse,
      resolvedMode: resolvedMode,
      modeTheme: modeTheme,
      isSport: isSport,
      metal: metal,
      dialMetric: dialMetric,
      dialSpec: dialSpec,
      redlinePct: redlinePct,
      redlineFrac: redlineFrac,
      redlineMix: state.redlineMix,
      redBlend: redBlend,
      needleFrac: state.smoothNeedleFrac,
      peakFrac: state.peakFrac,
      ringRgb: liveRingRgb,
      haloRgb: liveHaloRgb,
      needleRgb: state.needleRgb,
      wingRgb: state.wingRgb,
      ambientRgb: liveAmbientRgb,
      cavityRgb: state.cavityRgb,
      navAccent: liveNavAccent,
      powerUnit: powerUnit,
      showTire: showTire,
      showStatusBars: showStatusBars,
      speedFontScale: speedFontScale,
      barFontScale: barFontScale,
      navMix: state.navMix,
      slideSheen: state.slideSheen,
      speedBatteryFill: resolveSpeedBatteryFill(d, rgbStr(liveRingRgb))
    };

    // =========================================================================
    // 8-Layer Horological Takumi Drawing Stack
    // =========================================================================

    // Layer 1: Anti-Glare Obsidian Cockpit Chassis & Brushed Micro-Texture
    drawCockpitChassis(ctx, m, body, dialCx, dialCy, dialR, vc);

    // Layer 2: Signature Lexus IS Upper & Lower Horizontal Metallic Slide Rails
    drawMechanicalSlideRails(ctx, body, dialCx, dialCy, dialR, dialCxNormal, dialCxNav, vc);

    // Layer 3: Normal Mode Symmetrical Curved Wing Bars + Frameless Telemetry
    if (wingAlpha > 0.01) {
      ctx.save();
      ctx.setAlpha(wingAlpha);
      drawSymmetricalWings(ctx, body, dialCxNormal, dialCy, rNormal, d, vc);
      ctx.restore();
    }

    // Layer 4: Navigation Split Lexus MID Pane (Left Framed Map + Zero-Loss Telemetry Dock)
    if (midAlpha > 0.01) {
      drawLexusMidNavPane(ctx, navPane, d, midAlpha, slideT, vc);
    }

    // Layer 5: 3D Machined Brushed Titanium Mechanical Bezel Ring & Horological Dial
    drawMechanicalBezelCluster(ctx, dialCx, dialCy, dialR, d, vc);

    // Layer 6: T2 Top Eyebrow Bar & T3 Bottom Vehicle Health Bar (or discreet compact overlay)
    if (showStatusBars) {
      drawTopStatusBar(ctx, topBar, d, vc);

      const reserveBadge = Boolean(m.showScreenInfo && !m.hostHandled);
      let badgeReserveW = 0;
      if (reserveBadge) {
        const infoFs = Math.max(10, Math.min(15, 12 * Math.max(0.8, u)));
        const infoLabel = m.pw + "×" + m.ph + " · " + m.aspectText;
        const infoTw = ctx.measureText(infoLabel, {
          size: infoFs, font: "din", weight: "bold", monoDigits: true
        }).width;
        badgeReserveW = Math.min(botBar.w * 0.38, infoTw + Math.max(24, 28 * u) + 16 * u);
      }
      drawBottomHealthBar(ctx, botBar, d, badgeReserveW, vc);
    } else {
      drawCompactNoBarOverlay(ctx, safe, padX, d, vc);
    }

    // Layer 7: Standard ZEEWHO Screen Resolution Pill (when enabled)
    L.drawScreenInfo(ctx, m, {
      bg: "rgba(8, 11, 17, 0.90)",
      border: rgba(metal.line, 0.48),
      color: "#E8EEF7",
      align: "bottom-right",
      margin: Math.round(8 * u)
    });
  }
});

// ============================================================================
// Mode & Metric Helpers
// ============================================================================

function resolveEffectiveMode(settingVal, rawMode, rawModeLabel, bleOn) {
  const s = String(settingVal || "车辆同步").trim();
  if (s === "运动") {
    return { key: "sport", visualKey: "sport", plaque: "SPORT · 运动", hasMode: true };
  }
  if (s === "街道") {
    return { key: "street", visualKey: "street", plaque: "STREET · 街道", hasMode: true };
  }
  if (s === "经济") {
    return { key: "eco", visualKey: "eco", plaque: "ECO · 经济", hasMode: true };
  }

  // Sync with vehicle telemetry (strictly eco / street / sport)
  const norm = normalizeRideMode(rawMode) || normalizeRideMode(rawModeLabel);
  if (norm && MODE_THEMES[norm]) {
    const label = formatRideModeLabel(norm, rawModeLabel) || MODE_THEMES[norm].zh;
    return {
      key: norm,
      visualKey: norm,
      plaque: MODE_THEMES[norm].en + " · " + label,
      hasMode: true
    };
  }
  return {
    key: null,
    visualKey: "street",
    plaque: bleOn ? "MODE · --" : "GPS · --",
    hasMode: false
  };
}

function buildDialSpec(metric, speedKmh, maxScaleKmh, hasPower, powerW, peakPowerW, hasRpm, rpm, maxSeenRpm) {
  if (metric === "功率") {
    const dynPeakKw = Math.max(6, Math.ceil(Math.max(Number(peakPowerW) || 0, Math.abs(powerW || 0)) / 1000));
    const maxKw = dynPeakKw <= 6 ? 6 : (dynPeakKw <= 8 ? 8 : 10);
    const posKw = hasPower ? Math.max(0, powerW / 1000) : 0;
    const majorCount = maxKw;
    const labels = [];
    for (let i = 0; i <= majorCount; i++) labels.push(String(i));
    return {
      hasValue: hasPower,
      val: posKw,
      maxVal: maxKw,
      frac: ZeewhoUtils.clamp(posKw / maxKw, 0, 1.03),
      majorCount: majorCount,
      subPerMajor: 10,
      labels: labels,
      badge: "POWER · kW"
    };
  }

  if (metric === "转速") {
    let maxRpm = 2000;
    let divisor = 100;
    let majorCount = 10;
    let badge = "TACH · ×100";
    if (maxSeenRpm > 4500) {
      maxRpm = 8000;
      divisor = 1000;
      majorCount = 8;
      badge = "TACH · ×1000";
    } else if (maxSeenRpm > 2200) {
      maxRpm = 4000;
      divisor = 500;
      majorCount = 8;
      badge = "TACH · ×1000";
    }
    const labels = [];
    for (let i = 0; i <= majorCount; i++) {
      const v = (i / majorCount) * maxRpm;
      if (divisor === 100) {
        labels.push(String(Math.round(v / 100)));
      } else if (divisor === 500) {
        const k = v / 1000;
        labels.push(k % 1 === 0 ? String(k) : k.toFixed(1));
      } else {
        labels.push(String(Math.round(v / 1000)));
      }
    }
    return {
      hasValue: hasRpm,
      val: rpm,
      maxVal: maxRpm,
      frac: ZeewhoUtils.clamp(rpm / maxRpm, 0, 1.03),
      majorCount: majorCount,
      subPerMajor: 10,
      labels: labels,
      badge: badge
    };
  }

  // Default: 车速 (km/h) — subPerMajor = 10 gives crisp 5 km/h medium ticks + 1 km/h micro ticks
  let step = 10;
  if (maxScaleKmh > 130 && maxScaleKmh <= 220) step = 20;
  else if (maxScaleKmh > 220) step = 30;
  const maxSpd = Math.max(step * 4, Math.ceil(maxScaleKmh / step) * step);
  const majorCount = Math.max(4, Math.round(maxSpd / step));
  const labels = [];
  for (let i = 0; i <= majorCount; i++) labels.push(String(i * step));
  return {
    hasValue: true,
    val: speedKmh,
    maxVal: maxSpd,
    frac: ZeewhoUtils.clamp(speedKmh / maxSpd, 0, 1.03),
    majorCount: majorCount,
    subPerMajor: 10,
    labels: labels,
    badge: null
  };
}

function dampRgbInPlace(cur, target, lambda, dt) {
  cur[0] = ZeewhoUtils.damp(cur[0], target[0], lambda, dt);
  cur[1] = ZeewhoUtils.damp(cur[1], target[1], lambda, dt);
  cur[2] = ZeewhoUtils.damp(cur[2], target[2], lambda, dt);
}

function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

// ============================================================================
// Layer 1: Anti-Glare Obsidian Cockpit Chassis & Brushed Micro-Texture
// ============================================================================

function drawCockpitChassis(ctx, m, body, dialCx, dialCy, dialR, vc) {
  const W = m.w;
  const H = m.h;
  const u = vc.u;

  ctx.clear("#040508");

  // Subtle deep metallic vertical studio lighting gradient
  ctx.fillLinearGradient(
    0, 0, W, H,
    0, 0, 0, H,
    ["#0A0D14", "#06080D", "#040509", "#07090F"],
    [0, 0.34, 0.72, 1],
    0
  );

  // Restrained mode ambient halo radiating behind the mechanical dial
  const ambR = Math.max(dialR * 2.05, Math.min(W, H) * 0.72);
  const ambAlpha = vc.isSport ? (0.12 + 0.09 * vc.redBlend) : (0.11 + 0.06 * vc.redBlend);
  ctx.drawRadialGlow(
    dialCx,
    dialCy,
    ambR,
    rgba(vc.ambientRgb, ambAlpha),
    "rgba(0, 0, 0, 0)"
  );

  // Ultra-fine brushed anodized horizontal cockpit micro-texture (restrained luxury grain)
  ctx.save();
  ctx.clipRect(body.x, body.y, body.w, body.h, 0);
  const stepY = Math.max(5, Math.round(6 * u));
  for (let y = body.y + 3; y < body.bottom - 2; y += stepY) {
    const hash = Math.sin(y * 0.73) * 0.5 + 0.5;
    const a = 0.014 + hash * 0.018;
    ctx.drawLine(body.x, y, body.right, y, `rgba(210, 224, 245, ${a.toFixed(3)})`, 1, "butt");
  }
  ctx.restore();

  // Subtle top & bottom binnacle hood shadow framing
  const browH = Math.round(ZeewhoUtils.clamp(H * 0.06, 18 * u, 42 * u));
  ctx.fillLinearGradient(0, 0, W, browH, 0, 0, 0, browH, ["rgba(0,0,0,0.62)", "rgba(0,0,0,0)"], [0, 1], 0);
  ctx.fillLinearGradient(0, H - browH, W, browH, 0, H - browH, 0, H, ["rgba(0,0,0,0)", "rgba(0,0,0,0.66)"], [0, 1], 0);
}

// ============================================================================
// Layer 2: Signature Lexus IS Upper & Lower Horizontal Metallic Slide Rails
// ============================================================================

function drawMechanicalSlideRails(ctx, body, dialCx, dialCy, dialR, dialCxNormal, dialCxNav, vc) {
  const u = vc.u;
  const metal = vc.metal;
  const railOffset = dialR * 0.785;
  const yTop = ZeewhoUtils.clamp(dialCy - railOffset, body.y + 6 * u, dialCy - 20 * u);
  const yBot = ZeewhoUtils.clamp(dialCy + railOffset, dialCy + 20 * u, body.bottom - 6 * u);

  // Rails span generously across the mechanical sliding corridor
  const spanHalf = Math.min(body.w * 0.48, Math.max(dialR * 2.05, Math.abs(dialCxNav - dialCxNormal) + dialR * 1.55));
  const railLeft = Math.max(body.x + 6 * u, Math.min(dialCxNormal - spanHalf * 0.92, dialCx - dialR * 1.15));
  const railRight = Math.min(body.right - 6 * u, Math.max(dialCxNav + dialR * 1.12, dialCxNormal + spanHalf * 0.92));
  const railW = Math.max(80, railRight - railLeft);
  const grooveH = Math.max(4, Math.round(5.4 * u));

  const ys = [yTop, yBot];
  for (let idx = 0; idx < ys.length; idx++) {
    const ry = ys[idx];
    const gy = ry - grooveH * 0.5;

    // 1. Deep recessed machined slot groove
    ctx.fillLinearGradient(
      railLeft, gy, railW, grooveH,
      railLeft, gy, railRight, gy,
      ["rgba(2,3,5,0)", "rgba(2,3,5,0.92)", "rgba(4,6,9,0.96)", "rgba(2,3,5,0.92)", "rgba(2,3,5,0)"],
      [0, 0.12, 0.5, 0.88, 1],
      grooveH * 0.5
    );

    // 2. Top & bottom 1px brushed metallic slot lips
    ctx.fillLinearGradient(
      railLeft, gy - 0.8, railW, 1.1,
      railLeft, gy, railRight, gy,
      [rgba(metal.mid, 0), rgba(metal.bright, 0.34), rgba(metal.hi, 0.52), rgba(metal.bright, 0.34), rgba(metal.mid, 0)],
      [0, 0.16, 0.5, 0.84, 1],
      0
    );
    ctx.fillLinearGradient(
      railLeft, gy + grooveH, railW, 1.0,
      railLeft, gy, railRight, gy,
      [rgba(metal.shadow, 0), rgba(metal.mid, 0.24), rgba(metal.bright, 0.36), rgba(metal.mid, 0.24), rgba(metal.shadow, 0)],
      [0, 0.18, 0.5, 0.82, 1],
      0
    );

    // 3. Center stainless steel linear guide bar inside groove
    const rodH = Math.max(1.2, 1.6 * u);
    ctx.fillLinearGradient(
      railLeft + railW * 0.05, ry - rodH * 0.5, railW * 0.90, rodH,
      railLeft, ry, railRight, ry,
      [rgba(metal.mid, 0), rgba(metal.mid, 0.42), rgba(metal.hi, 0.65), rgba(metal.mid, 0.42), rgba(metal.mid, 0)],
      [0, 0.18, 0.5, 0.82, 1],
      rodH * 0.5
    );

    // 4. Local bright reflection & dynamic sliding metallic gleam near the dial carriage
    const sheenW = dialR * (1.28 + 0.42 * vc.slideSheen);
    const sx = ZeewhoUtils.clamp(dialCx - sheenW * 0.5, railLeft, railRight - 20);
    const sw = Math.min(sheenW, railRight - sx);
    const sheenAlpha = 0.28 + 0.52 * vc.slideSheen;
    ctx.fillLinearGradient(
      sx, ry - rodH * 0.7, sw, rodH * 1.4,
      sx, ry, sx + sw, ry,
      [rgba(metal.hi, 0), rgba(metal.hi, sheenAlpha), rgba(vc.ringRgb, sheenAlpha * 0.55), rgba(metal.hi, 0)],
      [0, 0.46, 0.58, 1],
      rodH
    );

    // 5. Sculpted Trapezoidal Chamfered Machined Titanium Slide Carriages
    const chordHalfX = Math.sqrt(Math.max(0, dialR * dialR - railOffset * railOffset));
    const shoeW = Math.max(18 * u, dialR * 0.135);
    const shoeH = grooveH + Math.round(7.5 * u);
    const isTopRail = idx === 0;
    const shoeOffsets = [-chordHalfX, chordHalfX];
    for (let s = 0; s < shoeOffsets.length; s++) {
      const isRightShoe = s === 1;
      const scx = dialCx + shoeOffsets[s];
      const shx = scx - shoeW * 0.5;
      const shy = ry - shoeH * 0.5;
      const bevelOut = Math.round(shoeH * 0.34);

      // Machined trapezoidal carriage silhouette angled outward along the rail
      ctx.save();
      ctx.beginPath();
      if (!isRightShoe) {
        ctx.moveTo(shx + bevelOut, shy);
        ctx.lineTo(shx + shoeW, shy);
        ctx.lineTo(shx + shoeW, shy + shoeH);
        ctx.lineTo(shx + bevelOut, shy + shoeH);
        ctx.lineTo(shx, shy + shoeH - bevelOut);
        ctx.lineTo(shx, shy + bevelOut);
      } else {
        ctx.moveTo(shx, shy);
        ctx.lineTo(shx + shoeW - bevelOut, shy);
        ctx.lineTo(shx + shoeW, shy + bevelOut);
        ctx.lineTo(shx + shoeW, shy + shoeH - bevelOut);
        ctx.lineTo(shx + shoeW - bevelOut, shy + shoeH);
        ctx.lineTo(shx, shy + shoeH);
      }
      ctx.closePath();
      ctx.clipPath(false);

      ctx.fillLinearGradient(
        shx, shy, shoeW, shoeH,
        shx, shy, shx, shy + shoeH,
        [rgbStr(metal.bright), rgbStr(metal.mid), rgbStr(metal.shadow), rgbStr(metal.deep)],
        [0, 0.32, 0.68, 1],
        0
      );
      // Dark linear bearing rail channel cut through carriage center
      ctx.fillRect(shx, ry - grooveH * 0.36, shoeW, grooveH * 0.72, "rgba(4, 6, 10, 0.72)", 0);
      // Brushed 1px chrome highlight lip along upper bearing shoulder
      ctx.fillRect(shx + 2 * u, isTopRail ? (shy + 1) : (shy + 1.5), shoeW - 4 * u, 1.1, rgba(metal.hi, 0.68), 0);
      ctx.restore();

      // Crisp metallic outline on carriage bracket
      ctx.beginPath();
      if (!isRightShoe) {
        ctx.moveTo(shx + bevelOut, shy);
        ctx.lineTo(shx + shoeW, shy);
        ctx.lineTo(shx + shoeW, shy + shoeH);
        ctx.lineTo(shx + bevelOut, shy + shoeH);
        ctx.lineTo(shx, shy + shoeH - bevelOut);
        ctx.lineTo(shx, shy + bevelOut);
      } else {
        ctx.moveTo(shx, shy);
        ctx.lineTo(shx + shoeW - bevelOut, shy);
        ctx.lineTo(shx + shoeW, shy + bevelOut);
        ctx.lineTo(shx + shoeW, shy + shoeH - bevelOut);
        ctx.lineTo(shx + shoeW - bevelOut, shy + shoeH);
        ctx.lineTo(shx, shy + shoeH);
      }
      ctx.closePath();
      ctx.strokePath(rgba(metal.hi, 0.42), 0.95, "round", "miter", null);

      // Precision recessed micro-rivet on exposed outer shoulder of carriage
      const pinX = isRightShoe ? (shx + shoeW * 0.64) : (shx + shoeW * 0.36);
      ctx.fillCircle(pinX, ry, Math.max(1.2, 1.5 * u), rgba(metal.hi, 0.55));
    }
  }
}

// ============================================================================
// Layer 3: Symmetrical Curved Wing Bars + Frameless Telemetry (Normal Mode)
// ============================================================================

function drawSymmetricalWings(ctx, body, dialCx, dialCy, dialR, d, vc) {
  const u = vc.u;

  // 1. Left Wing Curved Stepped SOC Arc (148..212 deg, bottom E -> top F)
  drawCurvedSocArc(ctx, dialCx, dialCy, dialR, vc);

  // 2. Right Wing Curved Bidirectional Power / REGEN Arc (-32..+32 deg)
  drawCurvedPowerArc(ctx, dialCx, dialCy, dialR, vc);

  // 3. Frameless Typography Blocks anchored tight to outer edge of curved arcs
  const arcOuterDist = dialR * 1.255;
  const edgePad = Math.round(6 * u);
  const availEachSide = Math.max(88 * u, (body.w * 0.5) - arcOuterDist - edgePad);
  // Keep ultrawide (1920x720) tightly composed around the bezel like an authentic Lexus binnacle
  const wingW = Math.min(availEachSide, dialR * 1.04);
  const wingH = dialR * 1.30;
  const wingTop = dialCy - wingH * 0.5;

  const leftRect = makeRect(dialCx - arcOuterDist - wingW, wingTop, wingW, wingH);
  const rightRect = makeRect(dialCx + arcOuterDist, wingTop, wingW, wingH);

  drawLeftWingReadout(ctx, leftRect, d, vc);
  drawRightWingReadout(ctx, rightRect, d, vc);
}

function drawCurvedSocArc(ctx, cx, cy, R, vc) {
  const u = vc.u;
  const metal = vc.metal;
  const rIn = R * 1.095;
  const rOut = R * 1.192;
  const startDeg = 148; // Bottom-left (E)
  const endDeg = 212;   // Top-left (F)
  const segCount = 20;
  const spanDeg = endDeg - startDeg;
  const stepDeg = spanDeg / segCount;
  const gapDeg = 0.85;

  // Brushed metallic framing guide arcs
  ctx.drawArc(cx, cy, R * 1.074, startDeg - 1.5, endDeg + 1.5, rgba(metal.line, 0.34), Math.max(1, 1.3 * u), "round");
  ctx.drawArc(cx, cy, R * 1.210, startDeg - 1.5, endDeg + 1.5, rgba(metal.mid, 0.24), Math.max(1, 1.1 * u), "round");

  const activeSegs = vc.hasSoc ? (vc.soc / 100) * segCount : 0;

  for (let i = 0; i < segCount; i++) {
    const a0 = startDeg + i * stepDeg + gapDeg * 0.5;
    const a1 = startDeg + (i + 1) * stepDeg - gapDeg * 0.5;
    const isLowZone = i < 4; // Bottom 20%
    const segFill = vc.hasSoc ? ZeewhoUtils.clamp(activeSegs - i, 0, 1) : 0;

    // Subtle stepped taper: wider smoothly in middle, refined bevel feel
    const tPos = (i + 0.5) / segCount;
    const segROut = rOut - (1 - Math.sin(tPos * Math.PI)) * (R * 0.012);

    // Inactive dark metallic slot
    traceAnnularWedge(ctx, cx, cy, rIn, segROut, a0, a1);
    ctx.fillPath(isLowZone ? "rgba(95, 24, 30, 0.36)" : "rgba(38, 46, 60, 0.44)", false);

    if (segFill > 0.05) {
      let segRgb;
      if (vc.isLowSoc) {
        segRgb = LOW_SOC_RGB;
      } else if (vc.isCharging) {
        segRgb = REGEN_RGB;
      } else {
        segRgb = vc.wingRgb;
      }
      const alphaScale = vc.isLowSoc ? vc.lowPulse : (vc.isCharging ? vc.chargePulse : 1.0);
      const col = rgba(segRgb, (0.72 + 0.28 * segFill) * alphaScale);
      ctx.save();
      if (segFill > 0.85 && (vc.isLowSoc || vc.isCharging || i === Math.floor(activeSegs) - 1)) {
        ctx.setShadow(8 * u, col, 0, 0);
      }
      traceAnnularWedge(ctx, cx, cy, rIn, segROut, a0, a1);
      ctx.fillPath(col, false);
      ctx.restore();

      // Subtle inner optical prism highlight along inner edge of lit segment
      traceAnnularWedge(ctx, cx, cy, rIn + 0.8, rIn + (segROut - rIn) * 0.26, a0 + 0.15, a1 - 0.15);
      ctx.fillPath(`rgba(255, 255, 255, ${(0.30 * segFill * alphaScale).toFixed(3)})`, false);
    }
  }

  // Dedicated slim crimson low-reserve rail indicator alongside bottom 20% (E) segments
  ctx.drawArc(
    cx,
    cy,
    R * 1.074,
    startDeg,
    startDeg + stepDeg * 4 - 0.8,
    rgba(LOW_SOC_RGB, vc.isLowSoc ? (0.95 * vc.lowPulse) : 0.78),
    Math.max(2.0, 2.6 * u),
    "round"
  );

  // Crisp F (top) & E (bottom) micro-inscriptions
  const lblR = R * 1.145;
  const lblFs = Math.max(9.5, Math.round(R * 0.056));
  const fRad = degToRad(endDeg + 6.5);
  const eRad = degToRad(startDeg - 6.5);
  ctx.drawText("F", cx + Math.cos(fRad) * lblR, cy + Math.sin(fRad) * lblR, {
    size: lblFs, font: "din", weight: "bold", align: "center", baseline: "middle",
    color: rgba(metal.hi, 0.86)
  });
  ctx.drawText("E", cx + Math.cos(eRad) * lblR, cy + Math.sin(eRad) * lblR, {
    size: lblFs, font: "din", weight: "bold", align: "center", baseline: "middle",
    color: vc.isLowSoc ? rgba(LOW_SOC_RGB, vc.lowPulse) : rgba(LOW_SOC_RGB, 0.86)
  });
}

function drawCurvedPowerArc(ctx, cx, cy, R, vc) {
  const u = vc.u;
  const metal = vc.metal;
  const rIn = R * 1.095;
  const rOut = R * 1.192;
  const topDeg = -32;  // 328 deg (max positive power)
  const zeroDeg = 12;  // Neutral 0W reference divider
  const botDeg = 32;   // Max negative REGEN

  // Framing metallic rails (matching left arc mirror symmetry)
  ctx.drawArc(cx, cy, R * 1.074, topDeg - 1.5, botDeg + 1.5, rgba(metal.line, 0.34), Math.max(1, 1.3 * u), "round");
  ctx.drawArc(cx, cy, R * 1.210, topDeg - 1.5, botDeg + 1.5, rgba(metal.mid, 0.24), Math.max(1, 1.1 * u), "round");

  // 14 Positive Power segments sweeping upward from zeroDeg -> topDeg
  const posCount = 14;
  const posSpan = (zeroDeg - 1.6) - topDeg; // 42.4 deg
  const posStep = posSpan / posCount;
  const gapDeg = 0.85;
  const posMaxW = 6000;
  const posActive = (vc.hasPower && vc.powerW > 15)
    ? ZeewhoUtils.clamp(vc.powerW / posMaxW, 0, 1) * posCount
    : 0;

  for (let i = 0; i < posCount; i++) {
    // i = 0 near zero, i = posCount - 1 near top max
    const a1 = (zeroDeg - 1.6) - i * posStep - gapDeg * 0.5;
    const a0 = (zeroDeg - 1.6) - (i + 1) * posStep + gapDeg * 0.5;
    const isRedZone = i >= posCount - 3;
    const segFill = ZeewhoUtils.clamp(posActive - i, 0, 1);
    const tAll = ((a0 + a1) * 0.5 - topDeg) / (botDeg - topDeg);
    const segROut = rOut - (1 - Math.sin(ZeewhoUtils.clamp(tAll, 0, 1) * Math.PI)) * (R * 0.012);

    traceAnnularWedge(ctx, cx, cy, rIn, segROut, a0, a1);
    ctx.fillPath(isRedZone ? "rgba(105, 22, 30, 0.38)" : "rgba(38, 46, 60, 0.44)", false);

    if (segFill > 0.05) {
      let segRgb;
      if (isRedZone) {
        segRgb = REDLINE_RGB;
      } else if (i >= posCount - 6) {
        segRgb = mixRgb(vc.wingRgb, vc.isSport ? REDLINE_RGB : hexToRgb("#FF9F43"), (i - (posCount - 7)) / 4);
      } else {
        segRgb = vc.wingRgb;
      }
      const col = rgba(segRgb, 0.72 + 0.28 * segFill);
      ctx.save();
      if (isRedZone || i === Math.floor(posActive) - 1) {
        ctx.setShadow(8 * u, col, 0, 0);
      }
      traceAnnularWedge(ctx, cx, cy, rIn, segROut, a0, a1);
      ctx.fillPath(col, false);
      ctx.restore();

      // Subtle inner optical prism highlight on lit power block
      traceAnnularWedge(ctx, cx, cy, rIn + 0.8, rIn + (segROut - rIn) * 0.26, a0 + 0.15, a1 - 0.15);
      ctx.fillPath(`rgba(255, 255, 255, ${(0.28 * segFill).toFixed(3)})`, false);
    }
  }

  // Crisp pure-white zero-point divider tick
  const zRad = degToRad(zeroDeg);
  ctx.drawLine(
    cx + Math.cos(zRad) * (rIn - 3 * u),
    cy + Math.sin(zRad) * (rIn - 3 * u),
    cx + Math.cos(zRad) * (rOut + 4 * u),
    cy + Math.sin(zRad) * (rOut + 4 * u),
    "#F4F8FC",
    Math.max(1.5, 2.0 * u),
    "round"
  );

  // 6 Negative REGEN segments sweeping downward from zeroDeg -> botDeg
  const regCount = 6;
  const regSpan = botDeg - (zeroDeg + 1.6); // 18.4 deg
  const regStep = regSpan / regCount;
  const regMaxW = 1800;
  const regActive = vc.isRegen
    ? ZeewhoUtils.clamp(Math.abs(vc.powerW) / regMaxW, 0, 1) * regCount
    : 0;

  for (let i = 0; i < regCount; i++) {
    const a0 = (zeroDeg + 1.6) + i * regStep + gapDeg * 0.5;
    const a1 = (zeroDeg + 1.6) + (i + 1) * regStep - gapDeg * 0.5;
    const segFill = ZeewhoUtils.clamp(regActive - i, 0, 1);
    const tAll = ((a0 + a1) * 0.5 - topDeg) / (botDeg - topDeg);
    const segROut = rOut - (1 - Math.sin(ZeewhoUtils.clamp(tAll, 0, 1) * Math.PI)) * (R * 0.012);

    traceAnnularWedge(ctx, cx, cy, rIn, segROut, a0, a1);
    ctx.fillPath("rgba(22, 68, 56, 0.40)", false);

    if (segFill > 0.05) {
      const col = rgba(REGEN_RGB, 0.72 + 0.28 * segFill);
      ctx.save();
      ctx.setShadow(8 * u, col, 0, 0);
      traceAnnularWedge(ctx, cx, cy, rIn, segROut, a0, a1);
      ctx.fillPath(col, false);
      ctx.restore();
    }
  }

  // Micro-inscriptions matching left F / E symmetry
  const lblR = R * 1.145;
  const lblFs = Math.max(9.0, Math.round(R * 0.052));
  const pRad = degToRad(topDeg - 7.0);
  const rRad = degToRad(botDeg + 7.0);
  ctx.drawText("PWR", cx + Math.cos(pRad) * lblR, cy + Math.sin(pRad) * lblR, {
    size: lblFs, font: "din", weight: "bold", align: "center", baseline: "middle",
    color: rgba(metal.hi, 0.86)
  });
  ctx.drawText("REG", cx + Math.cos(rRad) * lblR, cy + Math.sin(rRad) * lblR, {
    size: lblFs, font: "din", weight: "bold", align: "center", baseline: "middle",
    color: vc.isRegen ? "#28E0A0" : "rgba(40, 224, 160, 0.72)"
  });
}

function traceAnnularWedge(ctx, cx, cy, rIn, rOut, a0, a1) {
  const rad0 = degToRad(a0);
  const rad1 = degToRad(a1);
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(rad0) * rIn, cy + Math.sin(rad0) * rIn);
  ctx.lineTo(cx + Math.cos(rad0) * rOut, cy + Math.sin(rad0) * rOut);
  ctx.pathArc(cx, cy, rOut, a0, a1, false);
  ctx.lineTo(cx + Math.cos(rad1) * rIn, cy + Math.sin(rad1) * rIn);
  ctx.pathArc(cx, cy, rIn, a1, a0, true);
  ctx.closePath();
}

function drawLeftWingReadout(ctx, rect, d, vc) {
  const u = vc.u;
  const metal = vc.metal;
  const rightX = rect.right;
  const midY = rect.y + rect.h * 0.5;
  const maxW = rect.w;

  const trip = d.trip || {};
  const hasRange = trip.rangeKm != null && isFinite(Number(trip.rangeKm));
  const rangeVal = hasRange ? String(Math.round(Number(trip.rangeKm))) : "--";
  const socText = vc.hasSoc ? Math.round(vc.soc) + "%" : "--%";
  const voltText = vc.hasVolt ? vc.voltage.toFixed(1) + "V" : "--V";
  const hasDist = trip.distanceKm != null && isFinite(Number(trip.distanceKm));
  const distVal = hasDist ? Number(trip.distanceKm).toFixed(1) : "--";
  const durText = trip.durationSec != null && isFinite(Number(trip.durationSec)) && Number(trip.durationSec) > 0
    ? ZeewhoUtils.formatDuration(Number(trip.durationSec))
    : "--";

  const lblFs = Math.max(10.5, Math.round(ZeewhoUtils.clamp(rect.h * 0.044, 10.5 * u, 14 * u)));
  const heroFs = Math.max(24, Math.round(ZeewhoUtils.clamp(rect.h * 0.142, 24 * u, 42 * u)));
  const unitFs = Math.max(11, Math.round(heroFs * 0.40));
  const subFs = Math.max(12, Math.round(ZeewhoUtils.clamp(rect.h * 0.056, 12 * u, 18 * u)));

  // --- Upper Block: Range + SOC + Voltage (zero overlap, clean vertical rhythm) ---
  const topAnchorY = rect.y + Math.round(rect.h * 0.10);
  ctx.drawText("预计续航", rightX, topAnchorY, {
    size: lblFs, font: "system", weight: "semibold", align: "right", baseline: "top",
    color: "#8E9BAE"
  });

  const rangeTopY = topAnchorY + lblFs + Math.round(7 * u);
  const rangeMidY = rangeTopY + heroFs * 0.50;
  const kmW = ctx.measureText(" km", { size: unitFs, font: "din", weight: "bold" }).width;
  const rangeCol = vc.isLowSoc
    ? rgba(LOW_SOC_RGB, vc.lowPulse)
    : (hasRange ? "#F6F9FD" : "#647082");
  ctx.drawText(" km", rightX, rangeTopY + heroFs * 0.84, {
    size: unitFs, font: "din", weight: "bold", align: "right", baseline: "bottom",
    color: "#8E9BAE"
  });
  ctx.drawText(rangeVal, rightX - kmW, rangeMidY, {
    size: heroFs, font: "din", weight: "heavy", align: "right", baseline: "middle",
    color: rangeCol, monoDigits: true, maxWidth: Math.max(40, maxW - kmW - 4 * u)
  });

  // SOC % + Voltage row
  const socRowY = rangeTopY + heroFs + Math.round(14 * u);
  const socCol = vc.isLowSoc
    ? rgba(LOW_SOC_RGB, vc.lowPulse)
    : (vc.isCharging ? "#28E0A0" : (vc.hasSoc ? rgbStr(vc.wingRgb) : "#647082"));
  const voltStyle = {
    size: subFs, font: "din", weight: "bold", align: "right", baseline: "middle",
    color: vc.hasVolt ? "#A6B2C4" : "#5D6879", monoDigits: true
  };
  const sepVoltStr = " · " + voltText;
  const sepVoltW = ctx.measureText(sepVoltStr, voltStyle).width;
  ctx.drawText(sepVoltStr, rightX, socRowY, voltStyle);
  ctx.drawText(socText, rightX - sepVoltW, socRowY, {
    size: Math.round(subFs * 1.12), font: "din", weight: "heavy", align: "right", baseline: "middle",
    color: socCol, monoDigits: true, maxWidth: Math.max(36, maxW - sepVoltW)
  });

  // --- Fine Brushed Metallic Divider Line at Midline ---
  const divW = Math.min(maxW, Math.round(rect.w * 0.88));
  ctx.fillLinearGradient(
    rightX - divW, midY, divW, 1.2,
    rightX - divW, midY, rightX, midY,
    [rgba(metal.mid, 0), rgba(metal.bright, 0.45), rgba(metal.hi, 0.72)],
    [0, 0.55, 1],
    0
  );
  ctx.fillRect(rightX - 3 * u, midY - 1.5 * u, 3 * u, 3 * u, rgba(vc.ringRgb, 0.75), 0);

  // --- Lower Block: Trip Distance + Duration ---
  const botAnchorY = midY + Math.round(18 * u);
  ctx.drawText("本次里程", rightX, botAnchorY, {
    size: lblFs, font: "system", weight: "semibold", align: "right", baseline: "top",
    color: "#8E9BAE"
  });

  const tripFs = Math.max(20, Math.round(heroFs * 0.78));
  const tripUnitFs = Math.max(10.5, Math.round(tripFs * 0.44));
  const tripTopY = botAnchorY + lblFs + Math.round(7 * u);
  const tripMidY = tripTopY + tripFs * 0.50;
  const tKmW = ctx.measureText(" km", { size: tripUnitFs, font: "din", weight: "bold" }).width;
  ctx.drawText(" km", rightX, tripTopY + tripFs * 0.84, {
    size: tripUnitFs, font: "din", weight: "bold", align: "right", baseline: "bottom",
    color: "#8E9BAE"
  });
  ctx.drawText(distVal, rightX - tKmW, tripMidY, {
    size: tripFs, font: "din", weight: "bold", align: "right", baseline: "middle",
    color: hasDist ? "#EDF2F8" : "#647082", monoDigits: true, maxWidth: Math.max(40, maxW - tKmW - 4 * u)
  });

  const durRowY = tripTopY + tripFs + Math.round(14 * u);
  ctx.drawText("时长  " + durText, rightX, durRowY, {
    size: Math.round(subFs * 0.90), font: "din", weight: "bold", align: "right", baseline: "middle",
    color: "#8E9BAE", monoDigits: true, maxWidth: maxW
  });
}

function drawRightWingReadout(ctx, rect, d, vc) {
  const u = vc.u;
  const metal = vc.metal;
  const leftX = rect.x;
  const midY = rect.y + rect.h * 0.5;
  const maxW = rect.w;

  const lblFs = Math.max(10.5, Math.round(ZeewhoUtils.clamp(rect.h * 0.044, 10.5 * u, 14 * u)));
  const heroFs = Math.max(24, Math.round(ZeewhoUtils.clamp(rect.h * 0.142, 24 * u, 42 * u)));
  const unitFs = Math.max(11, Math.round(heroFs * 0.40));
  const subFs = Math.max(12, Math.round(ZeewhoUtils.clamp(rect.h * 0.056, 12 * u, 18 * u)));

  // --- Upper Block: Live Power (fixed unified label "实时功率") + Peak ---
  const topAnchorY = rect.y + Math.round(rect.h * 0.10);
  ctx.drawText("实时功率", leftX, topAnchorY, {
    size: lblFs, font: "system", weight: "semibold", align: "left", baseline: "top",
    color: "#8E9BAE"
  });

  if (vc.isRegen || vc.isCharging) {
    const tagTxt = vc.isRegen ? "REGEN" : "CHG";
    const lblW = ctx.measureText("实时功率", { size: lblFs, font: "system", weight: "semibold" }).width;
    const tagFs = Math.max(8.5, Math.round(lblFs * 0.80));
    const tagW = ctx.measureText(tagTxt, { size: tagFs, font: "din", weight: "heavy" }).width + 10 * u;
    const tagH = Math.max(14, lblFs + 2 * u);
    const tx = leftX + lblW + 7 * u;
    if (tx + tagW <= rect.right) {
      ctx.fillRect(tx, topAnchorY - 1 * u, tagW, tagH, "rgba(40, 224, 160, 0.16)", 3 * u);
      ctx.strokeRect(tx, topAnchorY - 1 * u, tagW, tagH, "rgba(40, 224, 160, 0.65)", 1, 3 * u);
      ctx.drawText(tagTxt, tx + tagW * 0.5, topAnchorY - 1 * u + tagH * 0.5, {
        size: tagFs, font: "din", weight: "heavy", align: "center", baseline: "middle", color: "#28E0A0"
      });
    }
  }

  const pwrParts = formatPowerWithHysteresis(vc.hasPower ? vc.powerW : null, vc.powerUnit, vc.powerUseKw);
  const pwrTopY = topAnchorY + lblFs + Math.round(7 * u);
  const pwrMidY = pwrTopY + heroFs * 0.50;
  let pwrCol = "#647082";
  if (vc.hasPower) {
    if (vc.isRegen) pwrCol = "#28E0A0";
    else if (vc.powerW >= 3600) pwrCol = "#FF4D58";
    else pwrCol = "#F6F9FD";
  }

  const numStyle = {
    size: heroFs, font: "din", weight: "heavy", align: "left", baseline: "middle",
    color: pwrCol, monoDigits: true
  };
  const unitStr = " " + pwrParts.unit;
  const unitW = ctx.measureText(unitStr, { size: unitFs, font: "din", weight: "bold" }).width;
  const numAvailW = Math.max(44, maxW - unitW - 4 * u);
  const rawNumW = ctx.measureText(pwrParts.num, numStyle).width;
  const numDrawW = Math.min(rawNumW, numAvailW);

  ctx.drawText(pwrParts.num, leftX, pwrMidY, Object.assign({}, numStyle, { maxWidth: numAvailW }));
  ctx.drawText(unitStr, leftX + numDrawW, pwrTopY + heroFs * 0.84, {
    size: unitFs, font: "din", weight: "bold", align: "left", baseline: "bottom",
    color: vc.isRegen ? "rgba(40, 224, 160, 0.85)" : "#8E9BAE"
  });

  // Peak Power / Peak Regen row — envelope guarantees displayed peak never trails live power
  const bat = d.battery || {};
  const effPeakW = resolveEnvelopePeakW(bat, vc);
  const hasPeak = effPeakW != null;
  const peakParts = hasPeak
    ? formatPowerParts(effPeakW, vc.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 })
    : { full: "-- " + (parsePowerUnitMode(vc.powerUnit) === "kw" ? "kW" : "W") };
  const peakRowY = pwrTopY + heroFs + Math.round(14 * u);
  ctx.drawText((vc.isRegen ? "峰值回充 " : "峰值 ") + peakParts.full, leftX, peakRowY, {
    size: Math.round(subFs * 0.90), font: "din", weight: "bold", align: "left", baseline: "middle",
    color: hasPeak ? "#9AA7BA" : "#5D6879", monoDigits: true, maxWidth: maxW
  });

  // --- Fine Brushed Metallic Divider Line at Midline ---
  const divW = Math.min(maxW, Math.round(rect.w * 0.88));
  ctx.fillLinearGradient(
    leftX, midY, divW, 1.2,
    leftX, midY, leftX + divW, midY,
    [rgba(metal.hi, 0.72), rgba(metal.bright, 0.45), rgba(metal.mid, 0)],
    [0, 0.45, 1],
    0
  );
  ctx.fillRect(leftX, midY - 1.5 * u, 3 * u, 3 * u, rgba(vc.ringRgb, 0.75), 0);

  // --- Lower Block: Dual Tire Pressure (or Max/Avg Speed when showTire is off) ---
  const botAnchorY = midY + Math.round(18 * u);
  if (vc.showTire) {
    const tire = d.tire || {};
    const fBar = tire.frontBar != null && isFinite(Number(tire.frontBar)) ? Number(tire.frontBar) : null;
    const rBar = tire.rearBar != null && isFinite(Number(tire.rearBar)) ? Number(tire.rearBar) : null;
    const fTemp = tire.frontTempC != null && isFinite(Number(tire.frontTempC)) ? Math.round(Number(tire.frontTempC)) : null;
    const rTemp = tire.rearTempC != null && isFinite(Number(tire.rearTempC)) ? Math.round(Number(tire.rearTempC)) : null;
    const fWarn = fBar != null && (fBar < 1.8 || fBar > 3.2);
    const rWarn = rBar != null && (rBar < 1.8 || rBar > 3.2);
    const anyWarn = fWarn || rWarn;

    ctx.drawText(anyWarn ? "胎压异常" : "双轮胎压", leftX, botAnchorY, {
      size: lblFs, font: "system", weight: "semibold", align: "left", baseline: "top",
      color: anyWarn ? "#FF3B30" : "#8E9BAE"
    });

    const diagW = Math.round(24 * u);
    const diagTop = botAnchorY + lblFs + Math.round(10 * u);
    const diagH = Math.max(46 * u, Math.round(rect.h * 0.25));
    drawMotoAxleMicroDiagram(ctx, leftX + diagW * 0.44, diagTop, diagW, diagH, fWarn, rWarn, fBar != null, rBar != null, vc);

    const textX = leftX + diagW + Math.round(8 * u);
    const textMaxW = Math.max(50, maxW - diagW - Math.round(8 * u));
    const tireValFs = Math.max(13, Math.round(ZeewhoUtils.clamp(rect.h * 0.068, 13 * u, 21 * u)));
    const tireSubFs = Math.max(9.5, Math.round(tireValFs * 0.62));

    const row1Y = diagTop + diagH * 0.26;
    const row2Y = diagTop + diagH * 0.76;

    drawTireLine(ctx, textX, row1Y, textMaxW, "前", fBar, fTemp, fWarn, tireValFs, tireSubFs, u);
    drawTireLine(ctx, textX, row2Y, textMaxW, "后", rBar, rTemp, rWarn, tireValFs, tireSubFs, u);
  } else {
    const spd = d.speed || {};
    const maxK = spd.maxKmh != null && isFinite(Number(spd.maxKmh)) ? Math.round(Number(spd.maxKmh)) + " km/h" : "-- km/h";
    const avgK = spd.avgKmh != null && isFinite(Number(spd.avgKmh)) ? Number(spd.avgKmh).toFixed(1) + " km/h" : "-- km/h";
    ctx.drawText("骑行统计", leftX, botAnchorY, {
      size: lblFs, font: "system", weight: "semibold", align: "left", baseline: "top",
      color: "#8E9BAE"
    });
    const statFs = Math.max(13, Math.round(ZeewhoUtils.clamp(rect.h * 0.064, 13 * u, 20 * u)));
    ctx.drawText("极速  " + maxK, leftX, botAnchorY + lblFs + Math.round(18 * u), {
      size: statFs, font: "din", weight: "bold", align: "left", baseline: "middle",
      color: "#EDF2F8", monoDigits: true, maxWidth: maxW
    });
    ctx.drawText("均速  " + avgK, leftX, botAnchorY + lblFs + Math.round(44 * u), {
      size: Math.round(statFs * 0.90), font: "din", weight: "bold", align: "left", baseline: "middle",
      color: "#9AA7BA", monoDigits: true, maxWidth: maxW
    });
  }
}

function drawTireLine(ctx, x, y, maxW, label, bar, tempC, warn, valFs, subFs, u) {
  const lblW = Math.round(valFs * 1.15);
  ctx.drawText(label, x, y, {
    size: Math.round(valFs * 0.72), font: "system", weight: "semibold", align: "left", baseline: "middle",
    color: warn ? "#FF453A" : "#8E9BAE"
  });
  const barStr = bar != null ? bar.toFixed(1) : "--";
  const valCol = warn ? "#FF3B30" : (bar != null ? "#F2F6FB" : "#647082");
  const suffix = (tempC != null && maxW > 110 * u) ? (" Bar · " + tempC + "°C") : " Bar";
  const mainStyle = { size: valFs, font: "din", weight: "heavy", align: "left", baseline: "middle", color: valCol, monoDigits: true };
  const mainW = ctx.measureText(barStr, mainStyle).width;
  ctx.drawText(barStr, x + lblW, y, mainStyle);
  ctx.drawText(suffix, x + lblW + mainW, y + valFs * 0.08, {
    size: subFs, font: "din", weight: "bold", align: "left", baseline: "middle",
    color: warn ? "rgba(255,69,58,0.85)" : "#8A96A8",
    monoDigits: true,
    maxWidth: Math.max(24, maxW - lblW - mainW)
  });
}

function drawMotoAxleMicroDiagram(ctx, cx, y, w, h, fWarn, rWarn, hasF, hasR, vc) {
  const u = vc.u;
  const wheelW = Math.max(6, Math.round(w * 0.34));
  const wheelH = Math.max(12, Math.round(h * 0.34));
  const topY = y + Math.round(h * 0.04);
  const botY = y + h - wheelH - Math.round(h * 0.04);

  // Subtle chassis spine connecting front and rear axles
  ctx.drawLine(cx, topY + wheelH, cx, botY, rgba(vc.metal.line, 0.45), Math.max(1.2, 1.6 * u), "round");
  // Handlebar cross tick near front wheel
  ctx.drawLine(cx - wheelW * 0.95, topY + wheelH * 0.55, cx + wheelW * 0.95, topY + wheelH * 0.55, rgba(vc.metal.line, 0.38), 1.2, "round");

  const fCol = fWarn ? "#FF3B30" : (hasF ? rgbStr(vc.wingRgb) : "#4C5667");
  const rCol = rWarn ? "#FF3B30" : (hasR ? rgbStr(vc.wingRgb) : "#4C5667");

  // Front tire capsule
  ctx.fillRect(cx - wheelW * 0.5, topY, wheelW, wheelH, fWarn ? "rgba(255,59,48,0.28)" : "rgba(220,232,248,0.12)", wheelW * 0.45);
  ctx.strokeRect(cx - wheelW * 0.5, topY, wheelW, wheelH, fCol, 1.3, wheelW * 0.45);

  // Rear tire capsule
  ctx.fillRect(cx - wheelW * 0.5, botY, wheelW, wheelH, rWarn ? "rgba(255,59,48,0.28)" : "rgba(220,232,248,0.12)", wheelW * 0.45);
  ctx.strokeRect(cx - wheelW * 0.5, botY, wheelW, wheelH, rCol, 1.3, wheelW * 0.45);
}

function resolveEnvelopePeakW(bat, vc) {
  if (!vc.bleOn) return null;
  const b = bat || {};
  if (vc.isRegen) {
    const rawPeak = b.peakRegenW != null && isFinite(Number(b.peakRegenW)) && Number(b.peakRegenW) < 0
      ? Number(b.peakRegenW)
      : null;
    const liveNeg = vc.hasPower ? Math.min(vc.rawPowerW, vc.powerW) : null;
    if (rawPeak != null && liveNeg != null) return Math.min(rawPeak, liveNeg);
    return rawPeak != null ? rawPeak : (liveNeg != null && liveNeg < -15 ? liveNeg : null);
  }
  const rawPeak = b.peakPowerW != null && isFinite(Number(b.peakPowerW)) && Number(b.peakPowerW) > 0
    ? Number(b.peakPowerW)
    : null;
  const livePos = vc.hasPower ? Math.max(vc.rawPowerW, vc.powerW) : null;
  if (rawPeak != null && livePos != null && livePos > 0) return Math.max(rawPeak, livePos);
  return rawPeak != null ? rawPeak : (livePos != null && livePos > 0 ? livePos : null);
}

function formatPowerWithHysteresis(powerW, unitSetting, useKwState) {
  const mode = parsePowerUnitMode(unitSetting);
  if (powerW === null || powerW === undefined || !isFinite(powerW)) {
    const unit = mode === "kw" ? "kW" : "W";
    return { num: "--", unit: unit, full: "-- " + unit };
  }
  if (mode === "kw" || (mode === "auto" && useKwState)) {
    return formatPowerParts(powerW, "kW", { kwDecimals: 1, highKwDecimals: 1 });
  }
  return formatPowerParts(powerW, "W");
}

// ============================================================================
// Layer 4: Left Lexus MID Navigation Split Pane + Zero-Loss Telemetry Dock
// ============================================================================

function drawLexusMidNavPane(ctx, pane, d, alpha, slideT, vc) {
  const u = vc.u;
  const metal = vc.metal;
  const shiftX = -Math.round((1 - slideT) * 22 * u);
  const px = pane.x + shiftX;
  const py = pane.y;
  const pw = pane.w;
  const ph = pane.h;

  const dockGap = Math.round(ZeewhoUtils.clamp(ph * 0.022, 7 * u, 13 * u));
  const dockH = Math.round(ZeewhoUtils.clamp(ph * 0.245, 78 * u, 128 * u));
  const vpH = Math.max(100, ph - dockH - dockGap);
  const vpR = Math.round(10 * u);

  ctx.save();
  ctx.setAlpha(alpha);

  // --- Upper Section: Framed High-Precision Navigation Viewport ---
  ctx.fillRect(px, py, pw, vpH, "#080B11", vpR);
  if (d.nav && d.nav.active) {
    ctx.drawNavViewport(px, py, pw, vpH, {
      style: "seamless",
      accentColor: vc.navAccent,
      bgColor: "#080B11",
      radius: vpR,
      alpha: alpha
    });
  }
  ctx.strokeRect(px, py, pw, vpH, rgba(metal.line, 0.36), 1.1, vpR);

  // Top horizontal metallic mode sheen along nav frame upper rim
  ctx.fillLinearGradient(
    px + vpR, py, Math.max(20, pw - vpR * 2), Math.max(1.5, 2 * u),
    px + vpR, py, px + pw - vpR, py,
    [rgba(vc.ringRgb, 0), rgba(vc.ringRgb, 0.85), rgba(vc.haloRgb, 0.65), rgba(vc.ringRgb, 0)],
    [0, 0.42, 0.62, 1],
    1
  );

  // 4 Precision Machined L-Shaped Takumi Corner Brackets
  drawCornerBrackets(ctx, px, py, pw, vpH, Math.round(11 * u), rgba(metal.hi, 0.72), Math.max(1.4, 1.8 * u));

  // --- Lower Section: Zero-Loss Permanent Telemetry Dock (3 Clean Columns) ---
  const dy = py + vpH + dockGap;
  const dockR = Math.round(8 * u);

  ctx.fillLinearGradient(
    px, dy, pw, dockH,
    px, dy, px, dy + dockH,
    ["rgba(13, 17, 25, 0.94)", "rgba(8, 11, 17, 0.96)"],
    [0, 1],
    dockR
  );
  ctx.strokeRect(px, dy, pw, dockH, rgba(metal.mid, 0.36), 1, dockR);

  // Brushed silver top highlight accent edge on telemetry shelf
  ctx.fillLinearGradient(
    px + dockR, dy, Math.max(20, pw - dockR * 2), 1.2,
    px + dockR, dy, px + pw - dockR, dy,
    [rgba(metal.mid, 0), rgba(metal.hi, 0.58), rgba(metal.mid, 0)],
    [0, 0.5, 1],
    0
  );

  const colW = pw / 3;
  const cPadX = Math.round(ZeewhoUtils.clamp(colW * 0.085, 8 * u, 14 * u));
  const cPadY = Math.round(ZeewhoUtils.clamp(dockH * 0.11, 7 * u, 12 * u));

  // Vertical metallic column separators
  for (let i = 1; i <= 2; i++) {
    const sx = px + colW * i;
    ctx.fillLinearGradient(
      sx, dy + cPadY, 1, dockH - cPadY * 2,
      sx, dy + cPadY, sx, dy + dockH - cPadY,
      [rgba(metal.mid, 0), rgba(metal.line, 0.38), rgba(metal.mid, 0)],
      [0, 0.5, 1],
      0
    );
  }

  const eyeFs = Math.max(9.5, Math.round(ZeewhoUtils.clamp(dockH * 0.125, 9.5 * u, 12.5 * u)));
  const mainFs = Math.max(14, Math.round(ZeewhoUtils.clamp(dockH * 0.24, 14 * u, 22 * u)));
  const subFs = Math.max(10, Math.round(ZeewhoUtils.clamp(dockH * 0.145, 10 * u, 14 * u)));

  const trip = d.trip || {};
  const tire = d.tire || {};
  const bat = d.battery || {};

  // Column 1: SOC + Range + Slim Horizontal SOC Bar + Voltage
  const c1x = px + cPadX;
  const c1w = Math.max(40, colW - cPadX * 2);
  const hasRange = trip.rangeKm != null && isFinite(Number(trip.rangeKm));
  const socStr = vc.hasSoc ? Math.round(vc.soc) + "%" : "--%";
  const rangeStr = hasRange ? Math.round(Number(trip.rangeKm)) + " km" : "-- km";
  const voltStr = vc.hasVolt ? vc.voltage.toFixed(1) + "V" : "--V";
  const socCol = vc.isLowSoc ? rgba(LOW_SOC_RGB, vc.lowPulse) : (vc.isCharging ? "#28E0A0" : (vc.hasSoc ? "#F4F8FD" : "#647082"));

  ctx.drawText("电量 / 续航", c1x, dy + cPadY, {
    size: eyeFs, font: "system", weight: "semibold", align: "left", baseline: "top", color: "#8895A8"
  });
  ctx.drawText(socStr, c1x, dy + dockH * 0.44, {
    size: mainFs, font: "din", weight: "heavy", align: "left", baseline: "middle",
    color: socCol, monoDigits: true, maxWidth: c1w * 0.46
  });
  ctx.drawText(rangeStr, c1x + c1w, dy + dockH * 0.44, {
    size: Math.round(mainFs * 0.84), font: "din", weight: "bold", align: "right", baseline: "middle",
    color: hasRange ? "#DCE5F2" : "#647082", monoDigits: true, maxWidth: c1w * 0.54
  });

  // 16-Segment Precision Stepped SOC Bar (unified Lexus family language with curved wing arc)
  const barY = dy + dockH * 0.64;
  const barH = Math.max(5.5, Math.round(7.0 * u));
  const segCount = 16;
  const segGap = Math.max(1.5, Math.round(2.0 * u));
  const segW = Math.max(2, (c1w - segGap * (segCount - 1)) / segCount);
  const activeSegs = vc.hasSoc ? (ZeewhoUtils.clamp(vc.soc, 0, 100) / 100) * segCount : 0;
  for (let i = 0; i < segCount; i++) {
    const sx = c1x + i * (segW + segGap);
    const isLowSeg = i < 3;
    const fill = vc.hasSoc ? ZeewhoUtils.clamp(activeSegs - i, 0, 1) : 0;
    ctx.fillRect(sx, barY, segW, barH, isLowSeg ? "rgba(100, 26, 32, 0.44)" : "rgba(42, 51, 66, 0.56)", 1.2);
    if (fill > 0.05) {
      let sCol;
      if (vc.isLowSoc) {
        sCol = rgba(LOW_SOC_RGB, (0.72 + 0.28 * fill) * vc.lowPulse);
      } else if (vc.isCharging) {
        sCol = rgba(REGEN_RGB, (0.72 + 0.28 * fill) * vc.chargePulse);
      } else {
        sCol = rgba(vc.wingRgb, 0.75 + 0.25 * fill);
      }
      ctx.fillRect(sx, barY, segW, barH, sCol, 1.2);
      ctx.fillRect(sx, barY, segW, Math.max(1, barH * 0.28), `rgba(255, 255, 255, ${(0.28 * fill).toFixed(2)})`, 0.8);
    }
  }
  ctx.drawText(voltStr, c1x, dy + dockH - cPadY, {
    size: subFs, font: "din", weight: "bold", align: "left", baseline: "bottom",
    color: vc.hasVolt ? "#97A4B8" : "#5D6879", monoDigits: true, maxWidth: c1w
  });

  // Column 2: Live Power (REGEN color distinction) + Trip Distance
  const c2x = px + colW + cPadX;
  const c2w = Math.max(40, colW - cPadX * 2);
  const pwrParts = formatPowerWithHysteresis(vc.hasPower ? vc.powerW : null, vc.powerUnit, vc.powerUseKw);
  const pwrCol = !vc.hasPower ? "#647082" : (vc.isRegen ? "#28E0A0" : (vc.powerW >= 3600 ? "#FF4D58" : "#F4F8FD"));
  const distStr = trip.distanceKm != null && isFinite(Number(trip.distanceKm))
    ? Number(trip.distanceKm).toFixed(1) + " km"
    : "-- km";

  ctx.drawText(vc.isRegen ? "实时功率 · REGEN" : "实时功率", c2x, dy + cPadY, {
    size: eyeFs, font: "system", weight: "semibold", align: "left", baseline: "top",
    color: vc.isRegen ? "#28E0A0" : "#8895A8", maxWidth: c2w
  });
  ctx.drawText(pwrParts.full, c2x, dy + dockH * 0.49, {
    size: mainFs, font: "din", weight: "heavy", align: "left", baseline: "middle",
    color: pwrCol, monoDigits: true, maxWidth: c2w
  });
  ctx.drawText("本次 " + distStr, c2x, dy + dockH - cPadY, {
    size: subFs, font: "din", weight: "bold", align: "left", baseline: "bottom",
    color: "#97A4B8", monoDigits: true, maxWidth: c2w
  });

  // Column 3: Dual Tire Pressure (or Peak Power & Duration when showTire is off)
  const c3x = px + colW * 2 + cPadX;
  const c3w = Math.max(40, colW - cPadX * 2);
  if (vc.showTire) {
    const fBar = tire.frontBar != null && isFinite(Number(tire.frontBar)) ? Number(tire.frontBar) : null;
    const rBar = tire.rearBar != null && isFinite(Number(tire.rearBar)) ? Number(tire.rearBar) : null;
    const fWarn = fBar != null && (fBar < 1.8 || fBar > 3.2);
    const rWarn = rBar != null && (rBar < 1.8 || rBar > 3.2);

    ctx.drawText((fWarn || rWarn) ? "胎压异常" : "双轮胎压", c3x, dy + cPadY, {
      size: eyeFs, font: "system", weight: "semibold", align: "left", baseline: "top",
      color: (fWarn || rWarn) ? "#FF3B30" : "#8895A8"
    });
    const tFs = Math.max(12, Math.round(mainFs * 0.78));
    ctx.drawText("前  " + (fBar != null ? fBar.toFixed(1) : "--") + " Bar", c3x, dy + dockH * 0.49, {
      size: tFs, font: "din", weight: "bold", align: "left", baseline: "middle",
      color: fWarn ? "#FF3B30" : (fBar != null ? "#EDF2F8" : "#647082"), monoDigits: true, maxWidth: c3w
    });
    ctx.drawText("后  " + (rBar != null ? rBar.toFixed(1) : "--") + " Bar", c3x, dy + dockH - cPadY, {
      size: tFs, font: "din", weight: "bold", align: "left", baseline: "bottom",
      color: rWarn ? "#FF3B30" : (rBar != null ? "#DCE5F2" : "#647082"), monoDigits: true, maxWidth: c3w
    });
  } else {
    const effPeakW = resolveEnvelopePeakW(bat, vc);
    const hasPeak = effPeakW != null;
    const peakTxt = hasPeak
      ? formatPowerParts(effPeakW, vc.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 }).full
      : "--";
    const durTxt = trip.durationSec != null && isFinite(Number(trip.durationSec)) && Number(trip.durationSec) > 0
      ? ZeewhoUtils.formatDuration(Number(trip.durationSec))
      : "--";
    ctx.drawText("峰值 / 时长", c3x, dy + cPadY, {
      size: eyeFs, font: "system", weight: "semibold", align: "left", baseline: "top", color: "#8895A8"
    });
    ctx.drawText(peakTxt, c3x, dy + dockH * 0.49, {
      size: Math.round(mainFs * 0.85), font: "din", weight: "bold", align: "left", baseline: "middle",
      color: hasPeak ? "#EDF2F8" : "#647082", monoDigits: true, maxWidth: c3w
    });
    ctx.drawText("时长 " + durTxt, c3x, dy + dockH - cPadY, {
      size: subFs, font: "din", weight: "bold", align: "left", baseline: "bottom",
      color: "#97A4B8", monoDigits: true, maxWidth: c3w
    });
  }

  ctx.restore();
}

function drawCornerBrackets(ctx, x, y, w, h, len, color, lw) {
  const r = Math.min(len, w * 0.2, h * 0.2);
  ctx.beginPath();
  // Top-left
  ctx.moveTo(x, y + r); ctx.lineTo(x, y); ctx.lineTo(x + r, y);
  // Top-right
  ctx.moveTo(x + w - r, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + r);
  // Bottom-right
  ctx.moveTo(x + w, y + h - r); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - r, y + h);
  // Bottom-left
  ctx.moveTo(x + r, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - r);
  ctx.strokePath(color, lw, "square", "miter", null);
}

// ============================================================================
// Layer 5: 3D Machined Brushed Titanium Mechanical Bezel Ring & Dial
// ============================================================================

function drawMechanicalBezelCluster(ctx, cx, cy, R, d, vc) {
  const u = vc.u;
  const metal = vc.metal;

  // 5.1 Physical Cast Drop Shadow & Ambient Occlusion Halo under Bezel
  ctx.save();
  ctx.drawRadialGlow(cx, cy + 4 * u, R * 1.09, "rgba(0, 0, 0, 0.86)", "rgba(0, 0, 0, 0)");
  ctx.setShadow(24 * u, "rgba(0, 0, 0, 0.90)", 0, 6 * u);
  ctx.fillCircle(cx, cy, R * 0.992, "#06080C");
  ctx.clearShadow();
  ctx.restore();

  // 5.2 Deep Anti-Glare Obsidian Dial Cavity (r = 0.885R)
  // Keep inner & mid cavity deeply obsidian black (#050609) for maximum F SPORT high-contrast drama
  const cavityR = R * 0.885;
  ctx.fillCircle(cx, cy, cavityR, "#040508");
  ctx.drawRadialGlow(cx, cy, cavityR * 0.86, rgba(vc.cavityRgb, 0.88), "#030407");

  // Tightly concentrated outer perimeter wall glow (strictly confined to 0.77R..0.885R beneath bezel)
  if (vc.isSport || vc.redBlend > 0.04) {
    ctx.save();
    ctx.beginPath();
    ctx.pathArc(cx, cy, cavityR, 0, 360, false);
    ctx.pathArc(cx, cy, R * 0.755, 0, 360, true);
    ctx.closePath();
    ctx.clipPath(true);
    const rimGlowA = (vc.isSport ? 0.14 : 0.02) + 0.30 * vc.redBlend;
    ctx.drawRadialGlow(cx, cy, cavityR * 1.03, "rgba(0,0,0,0)", rgba(vc.haloRgb, rimGlowA));
    ctx.restore();
  }

  // Subtle recessed shadow cast by the elevated titanium bezel onto the outer cavity wall
  ctx.strokeCircle(cx, cy, R * 0.870, "rgba(0, 0, 0, 0.74)", Math.max(4, R * 0.030));

  // Subtle horological concentric micro-track hairlines inside cavity
  ctx.strokeCircle(cx, cy, R * 0.858, "rgba(255, 255, 255, 0.075)", 1);
  ctx.strokeCircle(cx, cy, R * 0.782, "rgba(255, 255, 255, 0.050)", 0.9);
  ctx.strokeCircle(cx, cy, R * 0.535, "rgba(255, 255, 255, 0.055)", 0.9);

  // 5.3 Silky Zero-Seam Optical Comet Wake + Subtle Translucent Inner Optical Guide (drawn UNDER numerals!)
  drawNeedleWakeAndInnerGuide(ctx, cx, cy, R, vc);

  // 5.4 Precision Scale Ticks (10-sub with crisp 5-unit mid ticks), Redline Band & Uncut Scale Numerals
  drawDialScaleAndRedline(ctx, cx, cy, R, vc);

  // 5.5 Floating Outer-Track Backlit Needle Blade (0.720R..0.862R, NEVER overlaps 0..100 numerals!) & Peak Cursor
  drawFloatingOuterNeedleBlade(ctx, cx, cy, R, vc);

  // 5.5 Embedded Mode Breathing Optical Light-Guide Ring (0.872R..0.904R)
  drawInnerOpticalLightRing(ctx, cx, cy, R, vc);

  // 5.6 Multi-Layer 3D Brushed Titanium Bezel & Knurled Crown (0.902R..1.000R)
  drawMachinedTitaniumBezel(ctx, cx, cy, R, metal, vc);

  // 5.7 Central Suspended Metallic Information Core (r = 0.488R, T0 Focus)
  drawCentralSuspendedCore(ctx, cx, cy, R, d, vc);

  // 5.8 Bottom 6 O'Clock Open-Notch Mode Plaque
  drawBottomModePlaque(ctx, cx, cy, R, vc);

  // 5.9 Sapphire Crystal Watch-Glass Micro-Reflection (Upper-Left Quadrant)
  drawSapphireGlassReflection(ctx, cx, cy, R);
}

function drawDialScaleAndRedline(ctx, cx, cy, R, vc) {
  const u = vc.u;
  const spec = vc.dialSpec;
  const redStartDeg = IS_START_DEG + IS_SWEEP_DEG * vc.redlineFrac;
  const needleDeg = IS_START_DEG + IS_SWEEP_DEG * ZeewhoUtils.clamp(vc.needleFrac, 0, 1.02);

  // Metallic outer scale rail (start -> redline)
  ctx.drawArc(cx, cy, R * 0.852, IS_START_DEG, redStartDeg, rgba(vc.metal.line, 0.36), Math.max(1.2, 1.8 * u), "butt");

  // Glowing crimson redline band (redStartDeg -> IS_END_DEG)
  const redGlowBoost = 0.55 + 0.45 * vc.redBlend;
  ctx.save();
  ctx.setShadow(12 * u * redGlowBoost, rgba(REDLINE_RGB, 0.72), 0, 0);
  ctx.drawArc(cx, cy, R * 0.848, redStartDeg, IS_END_DEG, rgba(REDLINE_DEEP_RGB, 0.94), Math.max(3.0, 4.4 * u), "butt");
  ctx.restore();

  // Translucent redline track wash inside the tick zone
  traceAnnularWedge(ctx, cx, cy, R * 0.780, R * 0.854, redStartDeg, IS_END_DEG);
  ctx.fillPath(rgba(REDLINE_DEEP_RGB, 0.14 + 0.14 * vc.redBlend), false);

  // Subtle fine & 5-unit medium subdivisions + sculpted trapezoidal major ticks
  const totalSubs = spec.majorCount * spec.subPerMajor;
  const halfSub = Math.max(1, Math.round(spec.subPerMajor / 2));
  for (let i = 0; i <= totalSubs; i++) {
    const frac = i / totalSubs;
    const deg = IS_START_DEG + IS_SWEEP_DEG * frac;
    const rad = degToRad(deg);
    const isMajor = (i % spec.subPerMajor === 0);
    const isMid = !isMajor && (spec.subPerMajor % 2 === 0) && (i % halfSub === 0);
    const isRed = frac >= vc.redlineFrac - 0.001;
    const isPassed = spec.hasValue && deg <= needleDeg + 0.6;

    if (isMajor) {
      // Sculpted tapered trapezoidal metallic major tick (wider at outer edge, razor sharp inward)
      const rOuter = R * 0.856;
      const rInner = R * 0.784;
      const wOuter = Math.max(2.2, R * 0.0155);
      const wInner = Math.max(1.3, R * 0.0092);
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);
      const px = -sinA;
      const py = cosA;

      ctx.beginPath();
      ctx.moveTo(cx + cosA * rOuter + px * wOuter, cy + sinA * rOuter + py * wOuter);
      ctx.lineTo(cx + cosA * rOuter - px * wOuter, cy + sinA * rOuter - py * wOuter);
      ctx.lineTo(cx + cosA * rInner - px * wInner, cy + sinA * rInner - py * wInner);
      ctx.lineTo(cx + cosA * rInner + px * wInner, cy + sinA * rInner + py * wInner);
      ctx.closePath();

      let tickCol;
      if (isRed) {
        tickCol = isPassed ? "#FF5C66" : "#EE2835";
      } else if (isPassed) {
        tickCol = "#FFFFFF";
      } else {
        tickCol = "rgba(220, 230, 244, 0.84)";
      }
      ctx.fillPath(tickCol, false);
    } else if (isMid) {
      // Crisp 5-unit horological medium tick (clearly bridges major intervals for 0.2s glance reading)
      const rOuter = R * 0.854;
      const rInner = R * 0.804;
      const lw = Math.max(1.35, 1.85 * u);
      let midCol;
      if (isRed) {
        midCol = isPassed ? "#FF636E" : "rgba(235, 42, 56, 0.85)";
      } else if (isPassed) {
        midCol = rgba(vc.wingRgb, 0.90);
      } else {
        midCol = "rgba(196, 208, 226, 0.66)";
      }
      ctx.drawLine(
        cx + Math.cos(rad) * rInner,
        cy + Math.sin(rad) * rInner,
        cx + Math.cos(rad) * rOuter,
        cy + Math.sin(rad) * rOuter,
        midCol,
        lw,
        "butt"
      );
    } else {
      // Ultra-fine 1-unit micro-tick
      const rOuter = R * 0.852;
      const rInner = R * 0.830;
      const lw = Math.max(0.75, 0.92 * u);
      let subCol;
      if (isRed) {
        subCol = isPassed ? "rgba(255, 92, 102, 0.72)" : "rgba(224, 34, 48, 0.44)";
      } else if (isPassed) {
        subCol = rgba(vc.wingRgb, 0.46);
      } else {
        subCol = "rgba(146, 160, 180, 0.30)";
      }
      ctx.drawLine(
        cx + Math.cos(rad) * rInner,
        cy + Math.sin(rad) * rInner,
        cx + Math.cos(rad) * rOuter,
        cy + Math.sin(rad) * rOuter,
        subCol,
        lw,
        "butt"
      );
    }
  }

  // Concentric monospaced DIN scale numerals tucked cleanly at r = 0.640R (100% clear of outer needle blade!)
  const numR = R * 0.640;
  const numFs = Math.max(11, Math.round(R * (spec.majorCount >= 10 ? 0.086 : 0.094)));
  for (let i = 0; i <= spec.majorCount; i++) {
    const frac = i / spec.majorCount;
    const deg = IS_START_DEG + IS_SWEEP_DEG * frac;
    const rad = degToRad(deg);
    const nx = cx + Math.cos(rad) * numR;
    const ny = cy + Math.sin(rad) * numR;
    const isRed = frac >= vc.redlineFrac - 0.001;
    const degDist = Math.abs(deg - needleDeg);
    const nearNeedle = spec.hasValue && degDist < (IS_SWEEP_DEG / spec.majorCount) * 0.80;
    const passed = spec.hasValue && deg <= needleDeg + 1;

    let col = "#B8C4D6";
    let glow = null;
    if (isRed) {
      col = nearNeedle || passed ? "#FF626C" : "#EB3440";
      if (nearNeedle || passed) glow = "rgba(255, 42, 54, 0.58)";
    } else if (nearNeedle) {
      col = "#FFFFFF";
      glow = rgba(vc.ringRgb, 0.52);
    } else if (passed) {
      col = "#F0F6FD";
    }

    ctx.drawText(spec.labels[i], nx, ny, {
      size: numFs,
      font: "din",
      weight: nearNeedle || isRed ? "heavy" : "bold",
      align: "center",
      baseline: "middle",
      color: col,
      glowColor: glow,
      monoDigits: true
    });
  }
}

function drawNeedleWakeAndInnerGuide(ctx, cx, cy, R, vc) {
  const u = vc.u;
  const spec = vc.dialSpec;
  const clampedFrac = ZeewhoUtils.clamp(vc.needleFrac, 0, 1.02);
  const needleDeg = IS_START_DEG + IS_SWEEP_DEG * clampedFrac;
  const activeNeedleRgb = mixRgb(vc.needleRgb, REDLINE_RGB, vc.redBlend * 0.65);

  // 1. Silky 36-step Cumulative Zero-Seam Optical Comet Wake (every layer terminates cleanly at needleDeg)
  if (spec.hasValue && clampedFrac > 0.008) {
    const maxTrailDeg = 42;
    const trailStart = Math.max(IS_START_DEG, needleDeg - maxTrailDeg);
    const trailSpan = needleDeg - trailStart;
    if (trailSpan > 0.6) {
      const steps = 36;
      const trailRgb = mixRgb(vc.needleRgb, REDLINE_RGB, vc.redBlend * 0.72);
      const peakAlpha = vc.isSport ? 0.30 : 0.22;
      // Nonlinear cumulative alpha: smooth optical glow with ZERO radial seam spokes
      for (let i = 0; i < steps; i++) {
        const fracSpan = Math.pow(1 - i / steps, 1.45);
        const a0 = needleDeg - trailSpan * fracSpan;
        const layerAlpha = (peakAlpha / steps) * (0.45 + 1.10 * (i / steps));
        traceAnnularWedge(ctx, cx, cy, R * 0.535, R * 0.852, a0, needleDeg);
        ctx.fillPath(rgba(trailRgb, layerAlpha), false);
      }

      // Luminous outer arc trailing behind needle tip
      const arcSteps = 12;
      for (let i = 0; i < arcSteps; i++) {
        const spanFrac = Math.pow(1 - i / arcSteps, 1.35);
        const a0 = needleDeg - trailSpan * 0.72 * spanFrac;
        ctx.drawArc(
          cx,
          cy,
          R * 0.854,
          a0,
          needleDeg,
          rgba(trailRgb, (0.68 / arcSteps) * (0.6 + 0.8 * (i / arcSteps))),
          Math.max(1.8, 2.6 * u),
          "butt"
        );
      }
    }
  }

  // 2. Subtle Translucent Inner Optical Guide Beam + Machined Inner-Ring Carrier Lug (drawn UNDER numerals!)
  const guideAlpha = spec.hasValue ? 0.32 : 0.16;
  ctx.save();
  ctx.setAlpha(guideAlpha);
  ctx.translate(cx, cy);
  ctx.rotate(needleDeg);

  // Machined inner-ring sliding carrier lug at r = 0.492R
  const lugX = R * 0.489;
  const lugW = Math.max(4.5, R * 0.024);
  const lugH = Math.max(6.5, R * 0.036);
  ctx.fillLinearGradient(
    lugX, -lugH * 0.5, lugW, lugH,
    lugX, -lugH * 0.5, lugX, lugH * 0.5,
    [rgbStr(vc.metal.hi), rgbStr(vc.metal.mid), rgbStr(vc.metal.deep)],
    [0, 0.5, 1],
    1.2 * u
  );

  // Ultra-slender translucent optical laser guide connecting inner lug to floating outer blade
  ctx.fillLinearGradient(
    R * 0.505, -1.1 * u, R * 0.220, 2.2 * u,
    R * 0.505, 0, R * 0.725, 0,
    [rgba(activeNeedleRgb, 0.55), rgba(activeNeedleRgb, 0.14), rgba(activeNeedleRgb, 0.72)],
    [0, 0.52, 1],
    1
  );
  ctx.restore();
}

function drawFloatingOuterNeedleBlade(ctx, cx, cy, R, vc) {
  const u = vc.u;
  const spec = vc.dialSpec;
  const clampedFrac = ZeewhoUtils.clamp(vc.needleFrac, 0, 1.02);
  const needleDeg = IS_START_DEG + IS_SWEEP_DEG * clampedFrac;

  // 1. Peak Memory Cursor (lingering crimson-white diamond notch on outer track)
  const peakClamped = ZeewhoUtils.clamp(vc.peakFrac, 0, 1.02);
  if (spec.hasValue && peakClamped > clampedFrac + 0.025) {
    const peakDeg = IS_START_DEG + IS_SWEEP_DEG * peakClamped;
    const pFade = ZeewhoUtils.clamp((peakClamped - clampedFrac) * 5.0, 0.25, 0.90);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(peakDeg);
    ctx.beginPath();
    ctx.moveTo(R * 0.860, 0);
    ctx.lineTo(R * 0.824, -2.5 * u);
    ctx.lineTo(R * 0.810, 0);
    ctx.lineTo(R * 0.824, 2.5 * u);
    ctx.closePath();
    ctx.fillPath(rgba(REDLINE_RGB, pFade), false);
    ctx.restore();
  }

  // 2. Signature Lexus IS F SPORT Floating Outer-Track Backlit Optical Blade (0.720R..0.862R)
  // Positioned cleanly OUTSIDE r = 0.640R numerals so 0..100 digits are NEVER sliced even at parked 0 km/h!
  const bladeIn = R * 0.720;
  const bladeOut = R * 0.860;
  const needleAlpha = spec.hasValue ? 1.0 : 0.38;
  const activeNeedleRgb = mixRgb(vc.needleRgb, REDLINE_RGB, vc.redBlend * 0.60);

  ctx.save();
  ctx.setAlpha(needleAlpha);
  ctx.translate(cx, cy);
  ctx.rotate(needleDeg);

  // Sculpted glowing outer blade polygon with chamfered metallic tail collar
  const baseHalf = Math.max(2.6, R * 0.0170);
  const tipHalf = Math.max(0.65, R * 0.0038);
  ctx.save();
  ctx.setShadow(14 * u, rgba(activeNeedleRgb, 0.90), 0, 0);
  ctx.beginPath();
  ctx.moveTo(bladeIn - 2.5 * u, 0);
  ctx.lineTo(bladeIn + 3.5 * u, -baseHalf);
  ctx.lineTo(bladeOut, -tipHalf);
  ctx.lineTo(bladeOut + 2.4 * u, 0);
  ctx.lineTo(bladeOut, tipHalf);
  ctx.lineTo(bladeIn + 3.5 * u, baseHalf);
  ctx.closePath();
  ctx.fillPath(rgbStr(activeNeedleRgb), false);
  ctx.restore();

  // Pure luminous optical-white spine core (signature Lexus backlit acrylic needle)
  const coreBase = Math.max(1.0, baseHalf * 0.42);
  const coreTip = Math.max(0.3, tipHalf * 0.55);
  ctx.beginPath();
  ctx.moveTo(bladeIn + 2.5 * u, 0);
  ctx.lineTo(bladeIn + 5.5 * u, -coreBase);
  ctx.lineTo(bladeOut - 1.5 * u, -coreTip);
  ctx.lineTo(bladeOut + 0.6 * u, 0);
  ctx.lineTo(bladeOut - 1.5 * u, coreTip);
  ctx.lineTo(bladeIn + 5.5 * u, coreBase);
  ctx.closePath();
  ctx.fillPath("#FFFFFF", false);

  ctx.restore();
}

function drawInnerOpticalLightRing(ctx, cx, cy, R, vc) {
  const u = vc.u;
  const rInner = R * 0.874;
  const rMid = R * 0.889;
  const rOuter = R * 0.903;

  // Recessed dark optical diffuser channel
  ctx.strokeCircle(cx, cy, rMid, "rgba(5, 7, 11, 0.94)", rOuter - rInner + 2.2);

  // Mode ambient optical halo bloom
  // In Sport S+, cruise/mid-high speed showcases the iconic blazing white ring with crisp crimson outer aura;
  // entering redline (>= redlinePct) ignites fiery crimson from outer rim inward.
  const haloWidth = Math.max(3.6, (rOuter - rInner) * (vc.isSport ? 1.50 : 1.25));
  const shadowBlur = (vc.isSport ? 16 : 12) * u * (1 + 0.45 * vc.redBlend);
  const shadowAlpha = vc.isSport ? (0.58 + 0.34 * vc.redBlend) : (0.62 + 0.25 * vc.redBlend);

  ctx.save();
  ctx.setShadow(shadowBlur, rgba(vc.haloRgb, shadowAlpha), 0, 0);
  ctx.strokeCircle(cx, cy, rMid, rgba(vc.ringRgb, 0.96), haloWidth * 0.66);
  ctx.restore();

  // Crisp luminous optical diffuser core hairline (blazing pure-white spine in Sport S+ cruise!)
  const coreCol = vc.redBlend > 0.45
    ? rgba(mixRgb([255, 255, 255], [255, 168, 176], (vc.redBlend - 0.45) * 1.15), 0.96)
    : rgba(vc.modeTheme.ringCore, 0.96);
  ctx.strokeCircle(cx, cy, rMid, coreCol, Math.max(1.5, (rOuter - rInner) * (vc.isSport ? 0.44 : 0.36)));

  // Crimson edge ignition: outer-to-inner bloom when approaching/entering redline, crisp signature hairline in Sport
  if (vc.isSport || vc.redBlend > 0.08) {
    const outerCrimsonA = Math.max(vc.isSport ? 0.56 : 0, vc.redBlend * 0.94);
    ctx.strokeCircle(cx, cy, rOuter - 1.0, rgba(REDLINE_RGB, outerCrimsonA), Math.max(1.2, 1.8 * u));
    if (vc.redBlend > 0.15) {
      ctx.strokeCircle(cx, cy, rInner - 0.6, rgba(REDLINE_RGB, vc.redBlend * 0.88), Math.max(1.3, 2.0 * u));
    }
  }
}

function drawMachinedTitaniumBezel(ctx, cx, cy, R, metal, vc) {
  const u = vc.u;
  const rOuter = R;
  const rKnurlIn = R * 0.960;
  const rBezelOut = R * 0.963;
  const rBezelIn = R * 0.903;

  // 1. Outer Machined Flange Base Annulus (0.960R..1.000R)
  ctx.save();
  ctx.beginPath();
  ctx.pathArc(cx, cy, rOuter, 0, 360, false);
  ctx.pathArc(cx, cy, rKnurlIn, 0, 360, true);
  ctx.closePath();
  ctx.clipPath(true);
  ctx.fillLinearGradient(
    cx - rOuter, cy - rOuter, rOuter * 2, rOuter * 2,
    cx - rOuter * 0.82, cy - rOuter * 0.82, cx + rOuter * 0.82, cy + rOuter * 0.82,
    [
      rgbStr(metal.mid),
      rgbStr(metal.bright),
      rgbStr(metal.hi),
      rgbStr(metal.shadow),
      rgbStr(metal.deep),
      rgbStr(metal.bounce),
      rgbStr(metal.mid)
    ],
    [0, 0.14, 0.28, 0.54, 0.72, 0.88, 1],
    0
  );
  ctx.restore();

  // 2. 156 Ultra-Fine Low-Contrast CNC Micro-Milled Knurling Grooves (eliminates coarse gear/cap look)
  const knurlCount = 156;
  const keyLightRad = degToRad(-135); // 10:30 studio key light
  const bounceRad = degToRad(45);     // 4:30 secondary fill
  const kr0 = R * 0.963;
  const kr1 = R * 0.997;
  const knurlLw = Math.max(0.65, (2 * Math.PI * R / knurlCount) * 0.28);

  for (let i = 0; i < knurlCount; i++) {
    const aDeg = (i / knurlCount) * 360;
    const rad = degToRad(aDeg);
    const keyDot = 0.5 + 0.5 * Math.cos(rad - keyLightRad);
    const bncDot = 0.5 + 0.5 * Math.cos(rad - bounceRad);
    const light = ZeewhoUtils.clamp(keyDot * 0.76 + bncDot * 0.30, 0.14, 1.0);

    const rHi = degToRad(aDeg - 0.34);
    ctx.drawLine(
      cx + Math.cos(rHi) * kr0,
      cy + Math.sin(rHi) * kr0,
      cx + Math.cos(rHi) * kr1,
      cy + Math.sin(rHi) * kr1,
      rgba(metal.knurlHi, 0.08 + light * 0.26),
      knurlLw,
      "butt"
    );

    const rLo = degToRad(aDeg + 0.34);
    ctx.drawLine(
      cx + Math.cos(rLo) * kr0,
      cy + Math.sin(rLo) * kr0,
      cx + Math.cos(rLo) * kr1,
      cy + Math.sin(rLo) * kr1,
      rgba(metal.knurlLo, 0.18 + (1 - light) * 0.24),
      knurlLw,
      "butt"
    );
  }

  // Crisp outer diamond-cut edge + recessed CNC step seam between micro-knurling & wider sloped bezel
  ctx.strokeCircle(cx, cy, rOuter - 0.6, rgba(metal.hi, 0.36), Math.max(0.9, 1.1 * u));
  ctx.strokeCircle(cx, cy, rBezelOut, rgba(metal.deep, 0.86), Math.max(1.1, 1.45 * u));

  // 3. Widened Primary Sloped Conical Brushed Titanium Bezel Face (0.903R..0.963R)
  ctx.save();
  ctx.beginPath();
  ctx.pathArc(cx, cy, rBezelOut, 0, 360, false);
  ctx.pathArc(cx, cy, rBezelIn, 0, 360, true);
  ctx.closePath();
  ctx.clipPath(true);

  // 7-stop refined diagonal brushed titanium base
  ctx.fillLinearGradient(
    cx - rBezelOut, cy - rBezelOut, rBezelOut * 2, rBezelOut * 2,
    cx - rBezelOut * 0.85, cy - rBezelOut * 0.85, cx + rBezelOut * 0.85, cy + rBezelOut * 0.85,
    [
      rgbStr(metal.shadow),
      rgbStr(metal.mid),
      rgbStr(metal.bright),
      rgbStr(metal.mid),
      rgbStr(metal.deep),
      rgbStr(metal.bounce),
      rgbStr(metal.mid)
    ],
    [0, 0.14, 0.26, 0.48, 0.68, 0.86, 1],
    0
  );

  // 24-Layer Liquid-Smooth Anisotropic Conical Turned-Metal Sheen (10:30 primary + 4:30 bounce + orthogonal troughs)
  drawAnisotropicBezelSheen(ctx, cx, cy, rBezelIn, rBezelOut, 225, 56, "rgba(248, 252, 255, 0.34)", 24);
  drawAnisotropicBezelSheen(ctx, cx, cy, rBezelIn, rBezelOut, 45, 50, rgba(metal.hi, 0.22), 20);
  drawAnisotropicBezelSheen(ctx, cx, cy, rBezelIn, rBezelOut, 135, 48, "rgba(6, 9, 14, 0.34)", 20);
  drawAnisotropicBezelSheen(ctx, cx, cy, rBezelIn, rBezelOut, 315, 48, "rgba(6, 9, 14, 0.34)", 20);

  // Subtle ambient bounce reflection from the illuminated mode ring onto the inner bevel face
  ctx.strokeCircle(cx, cy, rBezelIn + (rBezelOut - rBezelIn) * 0.14, rgba(vc.ringRgb, 0.20), Math.max(1.8, 2.6 * u));

  // 7 Ultra-Fine CNC Concentric Lathe-Turned Brushed Micro-Grooves
  const latheRadii = [0.910, 0.918, 0.926, 0.934, 0.942, 0.950, 0.957];
  for (let i = 0; i < latheRadii.length; i++) {
    const col = i % 2 === 0 ? "rgba(255, 255, 255, 0.115)" : "rgba(8, 12, 18, 0.20)";
    ctx.strokeCircle(cx, cy, R * latheRadii[i], col, Math.max(0.7, 0.85 * u));
  }
  ctx.restore();

  // 4. Razor-Sharp Inner & Outer Diamond-Cut Chamfer Catch-Lights
  ctx.strokeCircle(cx, cy, rBezelIn, rgba(metal.mid, 0.58), Math.max(1.0, 1.25 * u));
  ctx.drawArc(cx, cy, rBezelIn, 192, 266, "rgba(246, 250, 255, 0.62)", Math.max(1.1, 1.45 * u), "round");
  ctx.drawArc(cx, cy, rBezelIn, 16, 78, rgba(metal.hi, 0.30), Math.max(0.95, 1.2 * u), "round");
  ctx.drawArc(cx, cy, rBezelOut - 0.6, 198, 260, "rgba(246, 250, 255, 0.44)", Math.max(0.95, 1.2 * u), "round");
}

function drawAnisotropicBezelSheen(ctx, cx, cy, rIn, rOut, centerDeg, halfSpanDeg, peakColor, layers) {
  // Smooth Gaussian-like concentric wedge stack produces liquid-silky brushed sheen with zero step banding
  for (let i = 0; i < layers; i++) {
    const t = (i + 0.5) / layers;
    const span = halfSpanDeg * Math.pow(1 - t * 0.92, 0.88);
    ctx.save();
    ctx.setAlpha(1 / layers);
    traceAnnularWedge(ctx, cx, cy, rIn - 1, rOut + 1, centerDeg - span, centerDeg + span);
    ctx.fillPath(peakColor, false);
    ctx.restore();
  }
}

function drawCentralSuspendedCore(ctx, cx, cy, R, d, vc) {
  const u = vc.u;
  const metal = vc.metal;
  const rOuter = R * 0.489;
  const rInner = R * 0.466; // Refined slimmer 0.023R concentric machined titanium ring

  // Cast shadow beneath the inner floating metallic ring
  ctx.save();
  ctx.setShadow(14 * u, "rgba(0, 0, 0, 0.88)", 0, 3 * u);
  ctx.fillCircle(cx, cy, rOuter, "#06080D");
  ctx.clearShadow();
  ctx.restore();

  // Inner Concentric Machined Brushed Titanium Ring (0.466R..0.489R — restrained cool titanium, zero flat-white overexposure)
  ctx.save();
  ctx.beginPath();
  ctx.pathArc(cx, cy, rOuter, 0, 360, false);
  ctx.pathArc(cx, cy, rInner, 0, 360, true);
  ctx.closePath();
  ctx.clipPath(true);
  ctx.fillLinearGradient(
    cx - rOuter, cy - rOuter, rOuter * 2, rOuter * 2,
    cx - rOuter * 0.85, cy - rOuter * 0.85, cx + rOuter * 0.85, cy + rOuter * 0.85,
    [
      rgbStr(metal.shadow),
      rgbStr(metal.mid),
      rgbStr(metal.bright),
      rgbStr(metal.shadow),
      rgbStr(metal.deep),
      rgbStr(metal.bounce),
      rgbStr(metal.mid)
    ],
    [0, 0.16, 0.28, 0.50, 0.68, 0.86, 1],
    0
  );
  // Restrained cool silver anisotropic sheen (eliminates 8-11 o'clock white overexposure)
  drawAnisotropicBezelSheen(ctx, cx, cy, rInner, rOuter, 225, 48, rgba(metal.hi, 0.24), 16);
  drawAnisotropicBezelSheen(ctx, cx, cy, rInner, rOuter, 45, 42, rgba(metal.hi, 0.15), 14);
  drawAnisotropicBezelSheen(ctx, cx, cy, rInner, rOuter, 135, 42, "rgba(6, 9, 14, 0.30)", 14);
  drawAnisotropicBezelSheen(ctx, cx, cy, rInner, rOuter, 315, 42, "rgba(6, 9, 14, 0.30)", 14);
  // 2 delicate concentric CNC lathe lines on inner metal ring
  ctx.strokeCircle(cx, cy, R * 0.474, "rgba(255, 255, 255, 0.11)", 0.75);
  ctx.strokeCircle(cx, cy, R * 0.481, "rgba(8, 12, 18, 0.22)", 0.75);
  ctx.restore();

  // Crisp outer chamfer catch-light + deep 1px inner fitment groove
  ctx.strokeCircle(cx, cy, rOuter - 0.4, rgba(metal.mid, 0.48), 0.9);
  ctx.drawArc(cx, cy, rOuter - 0.5, 196, 262, "rgba(242, 248, 255, 0.52)", Math.max(0.95, 1.15 * u), "round");
  ctx.drawArc(cx, cy, rOuter - 0.5, 20, 72, rgba(metal.hi, 0.24), Math.max(0.85, 1.0 * u), "round");
  if (vc.isSport || vc.redBlend > 0.2) {
    ctx.strokeCircle(cx, cy, rOuter + 0.9, rgba(REDLINE_RGB, Math.max(vc.isSport ? 0.34 : 0, vc.redBlend * 0.72)), Math.max(1.0, 1.35 * u));
  }

  // Deep matte obsidian central digital display cavity (maximum contrast for 0.2s glance!)
  ctx.fillCircle(cx, cy, rInner, "#04060A");
  ctx.drawRadialGlow(cx, cy, rInner, "#090D15", "#030407");
  // Deep 1.2px recessed shadow seam kissing the inside of the inner metallic bezel
  ctx.strokeCircle(cx, cy, rInner - 0.7, "rgba(0, 0, 0, 0.88)", Math.max(1.4, 1.8 * u));
  ctx.strokeCircle(cx, cy, rInner - 2.0, "rgba(255, 255, 255, 0.08)", 0.8);

  // --- Top Micro-Status Slot (y = cy - 0.300R) ---
  const topY = cy - R * 0.295;
  const badgeFs = Math.max(8.5, Math.round(R * 0.064));
  if (vc.isFault) {
    const bw = R * 0.34;
    const bh = Math.max(15, R * 0.105);
    ctx.fillRect(cx - bw * 0.5, topY - bh * 0.5, bw, bh, rgba(FAULT_RGB, 0.20 * vc.faultPulse), bh * 0.5);
    ctx.strokeRect(cx - bw * 0.5, topY - bh * 0.5, bw, bh, rgba(FAULT_RGB, 0.92 * vc.faultPulse), 1.2, bh * 0.5);
    ctx.drawText("FAULT", cx, topY, {
      size: badgeFs, font: "din", weight: "heavy", align: "center", baseline: "middle",
      color: rgba(FAULT_RGB, vc.faultPulse)
    });
  } else if (vc.isCruise) {
    const bw = R * 0.36;
    const bh = Math.max(15, R * 0.105);
    ctx.fillRect(cx - bw * 0.5, topY - bh * 0.5, bw, bh, "rgba(52, 232, 158, 0.16)", bh * 0.5);
    ctx.strokeRect(cx - bw * 0.5, topY - bh * 0.5, bw, bh, "rgba(52, 232, 158, 0.84)", 1.2, bh * 0.5);
    ctx.drawText("CRUISE", cx, topY, {
      size: badgeFs, font: "din", weight: "heavy", align: "center", baseline: "middle",
      color: "#34E89E"
    });
  } else if (vc.dialSpec.badge) {
    ctx.drawText(vc.dialSpec.badge, cx, topY, {
      size: Math.max(8.5, Math.round(R * 0.056)), font: "din", weight: "bold", align: "center", baseline: "middle",
      color: rgba(metal.bright, 0.86)
    });
  } else if (vc.isSport) {
    // Authentic restrained F SPORT emblem micro-signature (silver + tiny crimson slash accent)
    const emTxt = "F SPORT";
    const emStyle = { size: Math.max(9, Math.round(R * 0.062)), font: "din", weight: "heavy", align: "center", baseline: "middle", color: "#E6ECF5" };
    const emW = ctx.measureText(emTxt, emStyle).width;
    const barX = cx - emW * 0.5 - 7 * u;
    ctx.beginPath();
    ctx.moveTo(barX + 2.5 * u, topY - 4.5 * u);
    ctx.lineTo(barX + 5.2 * u, topY - 4.5 * u);
    ctx.lineTo(barX + 2.7 * u, topY + 4.5 * u);
    ctx.lineTo(barX, topY + 4.5 * u);
    ctx.closePath();
    ctx.fillPath("#E61E2B", false);
    ctx.drawText(emTxt, cx + 3 * u, topY, emStyle);
  } else {
    ctx.drawText("LEXUS · IS", cx, topY, {
      size: Math.max(8.5, Math.round(R * 0.056)), font: "din", weight: "bold", align: "center", baseline: "middle",
      color: rgba(metal.line, 0.78)
    });
  }

  // --- Hero Monospaced Digital Speed (T0 Primary Focus, Center) ---
  const spdStr = vc.hasSpeed ? String(Math.max(0, Math.round(vc.speedKmh))) : "--";
  const maxCoreTextW = rInner * 1.66;
  let spdFs = Math.round(R * 0.355 * vc.speedFontScale);
  spdFs = ZeewhoUtils.clamp(spdFs, Math.round(R * 0.24), Math.round(R * 0.44));
  // Guarantee 3-digit speed (e.g. 120) never overflows inner ring
  const measuredW = ctx.measureText(spdStr, { size: spdFs, font: "din", weight: "heavy", monoDigits: true }).width;
  if (measuredW > maxCoreTextW && measuredW > 0) {
    spdFs = Math.max(18, Math.floor(spdFs * (maxCoreTextW / measuredW)));
  }

  const spdY = cy - R * 0.025;
  drawSpeedBatteryText(ctx, spdStr, cx, spdY, {
    size: spdFs,
    font: "din",
    weight: "heavy",
    align: "center",
    baseline: "middle",
    color: vc.hasSpeed ? "#FFFFFF" : "#6B778A",
    glowColor: vc.hasSpeed ? rgba(vc.ringRgb, vc.isSport ? 0.28 : 0.20) : null,
    monoDigits: true,
    maxWidth: maxCoreTextW
  }, vc.hasSpeed ? vc.speedBatteryFill : null);

  // --- Unit Caption ("km/h") ---
  const unitY = cy + R * 0.168;
  ctx.drawText("km/h", cx, unitY, {
    size: Math.max(9.5, Math.round(R * 0.068)),
    font: "din",
    weight: "semibold",
    align: "center",
    baseline: "middle",
    color: "#8E9BAE"
  });

  // --- Signature Lexus IS Chamfered Precision Gear Box (P / D / R / --) ---
  const gearY = cy + R * 0.312;
  const gBoxW = Math.max(28, R * 0.245);
  const gBoxH = Math.max(19, R * 0.148);
  const gCham = Math.max(3, gBoxH * 0.22);
  const gx = cx - gBoxW * 0.5;
  const gy = gearY - gBoxH * 0.5;

  const gearTxt = (vc.rawGear === "P" || vc.rawGear === "D" || vc.rawGear === "R") ? vc.rawGear : "--";
  let gearCol = "#6B778A";
  let gearBorder = rgba(metal.line, 0.52);
  let gearBg = "rgba(12, 16, 24, 0.94)";
  if (gearTxt === "D") {
    gearCol = "#FFFFFF";
    gearBorder = vc.isSport ? rgba(REDLINE_DEEP_RGB, 0.85) : rgba(metal.hi, 0.72);
  } else if (gearTxt === "P") {
    gearCol = "#E8C690";
    gearBorder = "rgba(232, 198, 144, 0.65)";
  } else if (gearTxt === "R") {
    gearCol = "#FF3B30";
    gearBorder = "rgba(255, 59, 48, 0.88)";
    gearBg = "rgba(62, 14, 18, 0.65)";
  }

  traceChamferRect(ctx, gx, gy, gBoxW, gBoxH, gCham);
  ctx.fillPath(gearBg, false);
  ctx.strokePath(gearBorder, Math.max(1.1, 1.35 * u), "round", "miter", null);

  // Delicate metallic top catch-light inside gear box
  ctx.drawLine(gx + gCham, gy + 1, gx + gBoxW - gCham, gy + 1, "rgba(255, 255, 255, 0.28)", 1, "butt");

  ctx.drawText(gearTxt, cx, gearY + 0.5, {
    size: Math.max(12, Math.round(gBoxH * 0.72)),
    font: "din",
    weight: "heavy",
    align: "center",
    baseline: "middle",
    color: gearCol,
    monoDigits: true
  });
}

function drawBottomModePlaque(ctx, cx, cy, R, vc) {
  const u = vc.u;
  const metal = vc.metal;
  const hw = vc.hw;
  const py = cy + R * 0.735;
  const pFs = Math.max(9.5, Math.round(R * 0.064));
  const alertTxt = formatHardwareAlertText(hw, "FAULT", 12);
  let label = vc.resolvedMode.plaque;
  if (alertTxt) {
    label = alertTxt;
  } else if (hw && hw.isBraking) {
    label = "BRAKE";
  } else if (hw && hw.imuActive && hw.leanDeg != null && Math.abs(hw.leanDeg) >= 3) {
    label = vc.resolvedMode.plaque + " · " + formatHardwareImuSummary(hw).leanDirText;
  }
  const tw = ctx.measureText(label, { size: pFs, font: "din", weight: "bold" }).width;
  const pw = Math.min(R * 0.84, Math.max(R * 0.44, tw + 22 * u));
  const ph = Math.max(20, Math.round(R * 0.125));
  const px = cx - pw * 0.5;
  const topY = py - ph * 0.5;
  const cham = Math.max(3, ph * 0.24);

  traceChamferRect(ctx, px, topY, pw, ph, cham);
  ctx.fillPath("rgba(9, 12, 18, 0.90)", false);
  ctx.strokePath(alertTxt ? rgba(FAULT_RGB, 0.85) : rgba(metal.line, 0.42), 1, "round", "miter", null);

  ctx.drawText(label, cx, py - 1 * u, {
    size: pFs,
    font: "din",
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: alertTxt ? "#FF5C58" : ((hw && hw.isBraking) ? "#FF9F43" : (vc.resolvedMode.hasMode ? "#F0F5FC" : "#8A96A8")),
    maxWidth: pw - 12 * u
  });

  // Glowing mode-colored signature bottom accent line
  const lineW = pw * 0.62;
  const accentRgb = alertTxt ? FAULT_RGB : (vc.isSport ? REDLINE_RGB : vc.ringRgb);
  ctx.fillLinearGradient(
    cx - lineW * 0.5, topY + ph - 2.2 * u, lineW, Math.max(1.8, 2.2 * u),
    cx - lineW * 0.5, topY + ph, cx + lineW * 0.5, topY + ph,
    [rgba(accentRgb, 0), rgba(accentRgb, 0.95), rgba(accentRgb, 0)],
    [0, 0.5, 1],
    1
  );
}

function drawSapphireGlassReflection(ctx, cx, cy, R) {
  // Ultra-restrained curved sapphire crystal micro-reflection (never hinders readability)
  ctx.save();
  traceAnnularWedge(ctx, cx, cy, R * 0.54, R * 0.858, 208, 256);
  ctx.clipPath(false);
  ctx.fillLinearGradient(
    cx - R * 0.86, cy - R * 0.86, R * 1.1, R * 0.72,
    cx - R * 0.65, cy - R * 0.82, cx - R * 0.15, cy - R * 0.35,
    ["rgba(225, 240, 255, 0.075)", "rgba(210, 232, 255, 0.025)", "rgba(255, 255, 255, 0)"],
    [0, 0.48, 1],
    0
  );
  ctx.restore();

  // Crisp subtle crescent catch-light along upper-left crystal edge
  ctx.drawArc(cx, cy, R * 0.856, 214, 248, "rgba(235, 245, 255, 0.13)", 1.3, "round");
}

function traceChamferRect(ctx, x, y, w, h, c) {
  const ch = Math.min(c, w * 0.3, h * 0.3);
  ctx.beginPath();
  ctx.moveTo(x + ch, y);
  ctx.lineTo(x + w - ch, y);
  ctx.lineTo(x + w, y + ch);
  ctx.lineTo(x + w, y + h - ch);
  ctx.lineTo(x + w - ch, y + h);
  ctx.lineTo(x + ch, y + h);
  ctx.lineTo(x, y + h - ch);
  ctx.lineTo(x, y + ch);
  ctx.closePath();
}

// ============================================================================
// Layer 6: T2 Top Status Bar, T3 Bottom Vehicle Health Bar & Compact Overlay
// ============================================================================

function drawTopStatusBar(ctx, bar, d, vc) {
  const u = vc.u;
  const metal = vc.metal;
  const cy = bar.y + bar.h * 0.5;
  const fs = Math.max(10.5, Math.round(ZeewhoUtils.clamp(bar.h * 0.36 * vc.barFontScale, 10.5 * u, 18 * u)));
  const subFs = Math.max(9.5, Math.round(fs * 0.82));

  // Brushed metallic bottom hairline separator
  ctx.fillLinearGradient(
    bar.x, bar.bottom - 1, bar.w, 1,
    bar.x, bar.bottom, bar.right, bar.bottom,
    [rgba(metal.mid, 0), rgba(metal.line, 0.38), rgba(metal.hi, 0.48), rgba(metal.line, 0.38), rgba(metal.mid, 0)],
    [0, 0.2, 0.5, 0.8, 1],
    0
  );

  // --- Left: Vector BLE/GPS Signal Indicator + Speed Source + Vehicle Name ---
  let curX = bar.x + Math.round(2 * u);
  drawConnectivityVectorIcon(ctx, curX + 7 * u, cy, 7 * u, vc.bleOn, d.speed && d.speed.source);
  curX += Math.round(18 * u);

  const hw = vc.hw;
  const srcRaw = d.speed && d.speed.source ? String(d.speed.source).toUpperCase() : "NONE";
  const connText = vc.bleOn ? formatHardwareSourceLabel(hw, 2) : (srcRaw === "GPS" ? "GPS" : "OFFLINE");
  const connCol = vc.bleOn ? "#DCE6F2" : (srcRaw === "GPS" ? "#56B2FF" : "#7A8699");
  const connStyle = { size: subFs, font: "din", weight: "bold", align: "left", baseline: "middle", color: connCol };
  ctx.drawText(connText, curX, cy, connStyle);
  curX += ctx.measureText(connText, connStyle).width + Math.round(8 * u);

  const vehName = d.device && d.device.vehicleName ? String(d.device.vehicleName) : "";
  const srcTag = srcRaw === "VEHICLE" ? "VEH" : (srcRaw === "GPS" ? "GPS" : "--");
  const metaStr = vc.bleOn
    ? (vehName ? (vehName + " · " + srcTag) : srcTag)
    : (vehName ? vehName : (srcRaw === "GPS" ? "纯GPS测速" : "--"));
  const leftMetaMaxW = Math.max(40, bar.w * 0.30 - (curX - bar.x));
  ctx.drawText(metaStr, curX, cy, {
    size: subFs, font: "din", weight: "semibold", align: "left", baseline: "middle",
    color: "#7E8B9E", maxWidth: leftMetaMaxW
  });

  // --- Center: Clock (hhmm) + Date & Weekday ---
  const hhmm = d.time && d.time.hhmm ? String(d.time.hhmm) : "--:--";
  const dateText = d.time && d.time.dateText ? String(d.time.dateText) : "";
  const weekday = d.time && d.time.weekday ? String(d.time.weekday) : "";
  const dateFull = [dateText, weekday].filter(Boolean).join(" ");

  const clockStyle = {
    size: Math.round(fs * 1.12), font: "din", weight: "heavy", align: "left", baseline: "middle",
    color: "#F6F9FD", monoDigits: true
  };
  const dateStyle = {
    size: subFs, font: "system", weight: "semibold", align: "left", baseline: "middle",
    color: "#8E9BAE", monoDigits: true
  };
  const clockW = ctx.measureText(hhmm, clockStyle).width;
  const dateW = dateFull ? ctx.measureText(dateFull, dateStyle).width : 0;
  const sepW = dateFull ? Math.round(14 * u) : 0;
  const totalCenterW = clockW + sepW + dateW;
  const centerStartX = bar.x + (bar.w - totalCenterW) * 0.5;

  ctx.drawText(hhmm, centerStartX, cy, clockStyle);
  if (dateFull) {
    const divX = centerStartX + clockW + sepW * 0.5;
    ctx.drawLine(divX, cy - fs * 0.34, divX, cy + fs * 0.34, rgba(metal.line, 0.42), 1, "round");
    ctx.drawText(dateFull, centerStartX + clockW + sepW, cy + 0.5, dateStyle);
  }

  // --- Right: Active Compact Alert Pill (if low SOC/fault/cruise) + Phone Battery ---
  const dev = d.device || {};
  const hasPhone = dev.phoneBatteryPct != null && isFinite(Number(dev.phoneBatteryPct));
  const phonePct = hasPhone ? Math.round(ZeewhoUtils.clamp(Number(dev.phoneBatteryPct), 0, 100)) : null;
  const phoneText = phonePct != null ? phonePct + "%" : "--%";
  const phoneCol = hasPhone && phonePct <= 20 ? "#FF3B30" : "#CBD5E4";
  const phoneStyle = {
    size: subFs, font: "din", weight: "bold", align: "right", baseline: "middle",
    color: phoneCol, monoDigits: true
  };
  ctx.drawText(phoneText, bar.right - 2 * u, cy, phoneStyle);
  const phoneTextW = ctx.measureText(phoneText, phoneStyle).width;

  const batW = Math.round(21 * u);
  const batH = Math.round(11 * u);
  const batX = bar.right - 2 * u - phoneTextW - Math.round(8 * u) - batW;
  drawPhoneBatteryVectorIcon(ctx, batX, cy - batH * 0.5, batW, batH, phonePct, Boolean(dev.phoneCharging), u);

  // Concurrent status telltale pills (up to 2 side-by-side when width allows, preventing CRUISE from being swallowed)
  const alertPills = [];
  const topAlertTxt = formatHardwareAlertText(hw, "故障告警", 10);
  if (topAlertTxt) {
    alertPills.push({ label: topAlertTxt, col: "#FF3B30", alpha: vc.faultPulse });
  }
  if (hw && hw.anyLock && vc.speedKmh < 0.5 && alertPills.length < 2) {
    alertPills.push({ label: hw.lockText, col: "#DCE6F2", alpha: 0.95 });
  }
  if (vc.isCruise && alertPills.length < 2) {
    alertPills.push({ label: "定速巡航", col: "#34E89E", alpha: 1.0 });
  }
  if (vc.isLowSoc && alertPills.length < 2) {
    alertPills.push({ label: "低电量", col: "#FF3B30", alpha: vc.lowPulse });
  }

  if (alertPills.length > 0) {
    const pFs = Math.max(9.5, Math.round(subFs * 0.88));
    const ph = Math.max(18, bar.h * 0.54);
    const pillGap = Math.round(7 * u);
    const minRightLimit = centerStartX + totalCenterW + Math.round(12 * u);
    let cursorRight = batX - Math.round(10 * u);

    for (let i = 0; i < alertPills.length; i++) {
      const p = alertPills[i];
      const pw = Math.round(ctx.measureText(p.label, { size: pFs, font: "system", weight: "bold" }).width + 14 * u);
      const px = cursorRight - pw;
      if (px < minRightLimit) break;
      ctx.save();
      ctx.setAlpha(p.alpha);
      ctx.fillRect(px, cy - ph * 0.5, pw, ph, "rgba(18, 22, 30, 0.90)", ph * 0.5);
      ctx.strokeRect(px, cy - ph * 0.5, pw, ph, p.col, 1.15, ph * 0.5);
      ctx.drawText(p.label, px + pw * 0.5, cy, {
        size: pFs, font: "system", weight: "bold", align: "center", baseline: "middle", color: p.col
      });
      ctx.restore();
      cursorRight = px - pillGap;
    }
  }
}

function drawConnectivityVectorIcon(ctx, cx, cy, r, bleOn, speedSource) {
  const col = bleOn ? "#34E89E" : (speedSource === "gps" ? "#56B2FF" : "#5D6879");
  // Crisp vector core dot
  ctx.fillCircle(cx, cy, Math.max(2.2, r * 0.34), col);
  if (bleOn) {
    // Two delicate concentric signal arcs (right side)
    ctx.drawArc(cx, cy, r * 0.68, -46, 46, rgba(hexToRgb("#34E89E"), 0.72), 1.2, "round");
    ctx.drawArc(cx, cy, r * 1.02, -40, 40, rgba(hexToRgb("#34E89E"), 0.38), 1.1, "round");
  } else if (speedSource === "gps") {
    // Minimal vector satellite crosshair ring
    ctx.strokeCircle(cx, cy, r * 0.80, "rgba(86, 178, 255, 0.72)", 1.1);
  } else {
    ctx.strokeCircle(cx, cy, r * 0.72, "rgba(122, 134, 153, 0.45)", 1.0);
  }
}

function drawPhoneBatteryVectorIcon(ctx, x, y, w, h, pct, charging, u) {
  const rad = Math.max(1.8, 2.2 * u);
  const bodyW = w - Math.max(2.5, 3 * u);
  const tipW = Math.max(2, 2.4 * u);
  const tipH = Math.max(4, h * 0.46);
  const low = pct != null && pct <= 20;
  const strokeCol = low ? "#FF3B30" : "rgba(203, 213, 228, 0.72)";

  ctx.strokeRect(x, y, bodyW, h, strokeCol, 1.1, rad);
  ctx.fillRect(x + bodyW + 0.8, y + (h - tipH) * 0.5, tipW, tipH, strokeCol, 1);

  if (pct != null && pct > 0) {
    const pad = 2;
    const fillMaxW = Math.max(1, bodyW - pad * 2);
    const fillW = Math.max(1.5, fillMaxW * (pct / 100));
    const fillCol = low ? "#FF3B30" : (charging ? "#28E0A0" : "#DCE6F2");
    ctx.fillRect(x + pad, y + pad, fillW, Math.max(1, h - pad * 2), fillCol, Math.max(1, rad - 1));
  }

  // Vector lightning polyline inside when charging (zero emoji)
  if (charging) {
    const mx = x + bodyW * 0.5;
    const my = y + h * 0.5;
    ctx.beginPath();
    ctx.moveTo(mx + 1.2 * u, y + 1.5);
    ctx.lineTo(mx - 2.2 * u, my + 0.5);
    ctx.lineTo(mx + 0.3 * u, my + 0.5);
    ctx.lineTo(mx - 1.2 * u, y + h - 1.5);
    ctx.strokePath("#071016", Math.max(1.2, 1.4 * u), "round", "round", null);
  }
}

function drawBottomHealthBar(ctx, bar, d, badgeReserveW, vc) {
  const u = vc.u;
  const metal = vc.metal;
  const cy = bar.y + bar.h * 0.54;
  const usableW = Math.max(200, bar.w - badgeReserveW);
  const fs = Math.max(10, Math.round(ZeewhoUtils.clamp(bar.h * 0.36 * vc.barFontScale, 10 * u, 16 * u)));
  const lblFs = Math.max(9, Math.round(fs * 0.84));

  // Brushed metallic top hairline separator
  ctx.fillLinearGradient(
    bar.x, bar.y, bar.w, 1,
    bar.x, bar.y, bar.right, bar.y,
    [rgba(metal.mid, 0), rgba(metal.line, 0.38), rgba(metal.hi, 0.48), rgba(metal.line, 0.38), rgba(metal.mid, 0)],
    [0, 0.2, 0.5, 0.8, 1],
    0
  );

  const trip = d.trip || {};
  const drv = d.drive || {};
  const bat = d.battery || {};
  const gps = d.gps || {};

  // 1. Odometer
  const hasOdo = trip.odometerKm != null && isFinite(Number(trip.odometerKm));
  const odoVal = hasOdo ? Math.round(Number(trip.odometerKm)) + " km" : "-- km";

  // 2. Motor / Battery / MOS Temp
  const hw = vc.hw;
  const hasMotT = drv.motorTempC != null && isFinite(Number(drv.motorTempC));
  const hasBatT = bat.tempC != null && isFinite(Number(bat.tempC));
  const hasMosT = Boolean(hw && hw.mosTempC != null);
  const motStr = hasMotT ? Math.round(Number(drv.motorTempC)) + "°" : "--°";
  const batStr = hasBatT ? Math.round(Number(bat.tempC)) + "°" : "--°";
  const tempWarn = (hasMotT && Number(drv.motorTempC) >= 75) || (hasBatT && Number(bat.tempC) >= 50) || (hasMosT && hw.mosTempC >= 65);
  const tempVal = hasMosT ? (motStr + "/" + batStr + "/" + Math.round(hw.mosTempC) + "°") : (motStr + " / " + batStr);

  // 3. Cell Voltage Diff via shared resolveVdiffStatus
  const vdiff = resolveVdiffStatus(bat.vdiffV);
  const bmsAlarm = Boolean(hw && hw.bmsAlarm);
  const vdiffVal = bmsAlarm ? "BMS 告警" : (vdiff ? vdiff.text : "-- mV");
  const vdiffCol = bmsAlarm ? "#FF3B30" : (vdiff ? vdiff.color : "#647082");

  // 4. Compass Heading via shared formatCompassDirection
  const hasHead = gps.headingDeg != null && isFinite(Number(gps.headingDeg));
  const headDeg = hasHead ? Math.round(((Number(gps.headingDeg) % 360) + 360) % 360) : null;
  const headVal = headDeg != null ? (formatCompassDirection(headDeg, "zh") + " " + headDeg + "°") : "--";

  const items = [
    { label: "总里程", val: odoVal, col: hasOdo ? "#DCE5F2" : "#647082" },
    { label: hasMosT ? "电/池/MOS" : "电机/电池", val: tempVal, col: tempWarn ? "#FF8A3D" : ((hasMotT || hasBatT) ? "#CBD5E4" : "#647082") },
    { label: "电芯压差", val: vdiffVal, col: vdiffCol },
    { label: "航向", val: headVal, col: hasHead ? "#CBD5E4" : "#647082" }
  ];

  const slotW = usableW / items.length;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const slotX = bar.x + slotW * i;
    const align = i === 0 ? "left" : (i === items.length - 1 ? "right" : "center");

    const lblStyle = { size: lblFs, font: "system", weight: "semibold", align: "left", baseline: "middle", color: "#78859A" };
    const valStyle = { size: fs, font: "din", weight: "bold", align: "left", baseline: "middle", color: it.col, monoDigits: true };
    const lblW = ctx.measureText(it.label, lblStyle).width;
    const valW = ctx.measureText(it.val, valStyle).width;
    const gap = Math.round(7 * u);
    const maxSlotContent = Math.max(60, slotW - 10 * u);
    const totalW = Math.min(maxSlotContent, lblW + gap + valW);

    let startX;
    if (align === "left") startX = slotX + 2 * u;
    else if (align === "right") startX = slotX + slotW - totalW - 2 * u;
    else startX = slotX + (slotW - totalW) * 0.5;

    ctx.drawText(it.label, startX, cy, lblStyle);
    ctx.drawText(it.val, startX + lblW + gap, cy, Object.assign({}, valStyle, {
      maxWidth: Math.max(24, maxSlotContent - lblW - gap)
    }));

    // Subtle vertical tick between items
    if (i > 0) {
      ctx.drawLine(slotX, cy - fs * 0.36, slotX, cy + fs * 0.36, rgba(metal.mid, 0.28), 1, "round");
    }
  }
}

function drawCompactNoBarOverlay(ctx, safe, padX, d, vc) {
  const u = vc.u;
  const fs = Math.max(11, Math.round(13.5 * u));
  const y = safe.y + Math.round(14 * u);
  const hhmm = d.time && d.time.hhmm ? String(d.time.hhmm) : "--:--";

  ctx.save();
  ctx.setAlpha(0.76);
  ctx.drawText(hhmm, safe.x + padX, y, {
    size: fs, font: "din", weight: "bold", align: "left", baseline: "middle",
    color: "#E2EAF5", monoDigits: true
  });

  const dev = d.device || {};
  const hasPhone = dev.phoneBatteryPct != null && isFinite(Number(dev.phoneBatteryPct));
  const rightStr = (vc.bleOn ? "BLE" : "GPS") + " · " + (hasPhone ? Math.round(Number(dev.phoneBatteryPct)) + "%" : "--%");
  ctx.drawText(rightStr, safe.right - padX, y, {
    size: Math.round(fs * 0.90), font: "din", weight: "bold", align: "right", baseline: "middle",
    color: "#9AA8BC", monoDigits: true
  });
  ctx.restore();
}
