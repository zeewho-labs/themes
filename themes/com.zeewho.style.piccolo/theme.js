/// <reference path="../../devkit/types/zeewho-theme.d.ts" />
// @include shared/layout-fallback.js
// @include shared/telemetry.js
// @include shared/color.js
// @include shared/speed-battery-fill.js

// ============================================================================
// 比克 · 魔光对决 (Piccolo · Makankosappo Duel)
// 冷铂金蓝宝石中置速度表 · 无框悬浮烟熏玻璃翼 · 60fps 连续武打动画 · 神殿断柱景深
// ============================================================================

const DIAL_START_DEG = 135;
const DIAL_SWEEP_DEG = 270;
const DIAL_END_DEG = DIAL_START_DEG + DIAL_SWEEP_DEG; // 405 deg
const DUEL_CYCLE_SEC = 10.0;

// 精灵图实测比例与关键动作锚点（归一化相对精灵中心 cx, cy）
const SPRITE_SPECS = {
  "piccolo-guard":  { path: "assets/piccolo-guard.png",  aspect: 0.92857, anchorX: -0.27, anchorY: -0.24 },
  "piccolo-kick":   { path: "assets/piccolo-kick.png",   aspect: 1.48022, anchorX: -0.45, anchorY: -0.02 },
  "piccolo-blast":  { path: "assets/piccolo-blast.png",  aspect: 1.04209, anchorX: -0.41, anchorY: -0.26 },
  "crimson-dash":   { path: "assets/crimson-dash.png",   aspect: 1.28299, anchorX:  0.46, anchorY: -0.25 },
  "crimson-block":  { path: "assets/crimson-block.png",  aspect: 0.95559, anchorX:  0.17, anchorY: -0.26 },
  "crimson-recoil": { path: "assets/crimson-recoil.png", aspect: 0.98932, anchorX:  0.06, anchorY: -0.20 }
};

// 高奢冷调香槟铂金金属体系
const PLATINUM_GOLD = {
  hi: hexToRgb("#F5EFE0"),
  bright: hexToRgb("#EDE0C2"),
  mid: hexToRgb("#B3A280"),
  dark: hexToRgb("#6E5D40"),
  deep: hexToRgb("#1E1A13"),
  line: hexToRgb("#D8C7A4")
};

// 严格三档骑行模式冷翠铂金配色（紫光留给背后比克魔光对波，表盘不撞色）
const MODE_PALETTES = {
  eco: {
    key: "eco",
    en: "ECO",
    zh: "经济",
    arcStart: hexToRgb("#1FB88A"),
    arcEnd: hexToRgb("#9CFCE0"),
    needleGlow: hexToRgb("#4BF2BB"),
    accentHex: "#2EE8A8"
  },
  street: {
    key: "street",
    en: "STREET",
    zh: "街道",
    arcStart: hexToRgb("#2FE098"),
    arcEnd: hexToRgb("#D8FFF0"),
    needleGlow: hexToRgb("#62F7BA"),
    accentHex: "#36F2A2"
  },
  sport: {
    key: "sport",
    en: "SPORT",
    zh: "运动",
    arcStart: hexToRgb("#36F2A2"),
    arcEnd: hexToRgb("#F2FFF9"),
    needleGlow: hexToRgb("#8AFFD4"),
    accentHex: "#36F2A2"
  }
};

const JADE_RGB = hexToRgb("#36F2A2");
const JADE_TIP_RGB = hexToRgb("#D8FFF0");
const REDLINE_RGB = hexToRgb("#FF4353");
const FAULT_RGB = hexToRgb("#FF4353");
const LOW_SOC_RGB = hexToRgb("#FF453A");
const CRUISE_RGB = hexToRgb("#46E8C8");
const REGEN_RGB = hexToRgb("#36F2A2");
const BEAM_VIOLET_RGB = hexToRgb("#B858FF");
const BEAM_CORE_RGB = hexToRgb("#FFFFFF");
const CRIMSON_RGB = hexToRgb("#FF4858");
const SPARK_GOLD_RGB = hexToRgb("#FFE28A");

ZeewhoTheme.register({
  onInit(env, state) {
    state.env = env || { width: 1024, height: 600, pixelWidth: 1024, pixelHeight: 600 };
    if (!state.inited) {
      resetThemeState(state);
    }
  },

  onSettingsChange(_settings, _state) {
    // 变更将在下一帧通过阻尼平滑生效
  },

  onRender(ctx, d, state) {
    const hw = resolveHardwareTelemetry(d);
    d = enrichTelemetryFrame(d, hw);

    const L = resolveLayoutAPI();
    const m = L.metrics(d, state, { refW: 1024, refH: 600 });
    const safe = m.safe;
    const u = m.u;

    const settings = (d && d.settings) || {};
    const rideModeSetting = String(settings.rideMode || "车辆同步");
    const sceneSetting = String(settings.scene || "全程对决");
    const depthModeSetting = String(settings.depthMode || "自适应");
    const powerUnitSetting = String(settings.powerUnit || "自适应");
    const showLeadingZeros = Boolean(settings.showLeadingZeros);
    const showTire = settings.showTire !== false;
    const showStatusBars = settings.showStatusBars !== false;
    const speedFontScale = resolveScalePercent(settings.speedFontScale, 0.75, 1.35);
    const barFontScale = resolveScalePercent(settings.barFontScale, 0.80, 1.30);

    const dt = ZeewhoUtils.clamp((d && d.time && d.time.dt) || 0.016, 0.001, 0.25);
    const now = (d && d.time && d.time.nowSec) || 0;

    // 严格空值安全遥测提取
    const dev = (d && d.device) || {};
    const bleOn = Boolean(dev.bleConnected);
    const navActive = Boolean(d && d.nav && d.nav.active);

    const spd = (d && d.speed) || {};
    const hasSpeed = isFiniteNum(spd.kmh) && spd.source !== "none";
    const rawSpeed = hasSpeed ? Math.max(0, Number(spd.kmh)) : 0;
    const maxScaleKmh = Math.max(40, Number(spd.maxScaleKmh) || 100);

    const bat = (d && d.battery) || {};
    const hasSoc = isFiniteNum(bat.soc);
    const rawSoc = hasSoc ? ZeewhoUtils.clamp(Number(bat.soc), 0, 100) : 0;
    const hasPower = isFiniteNum(bat.powerW);
    const rawPower = hasPower ? Number(bat.powerW) : 0;
    const hasVolt = isFiniteNum(bat.voltage);
    const voltageVal = hasVolt ? Number(bat.voltage) : null;
    const isCharging = Boolean(bat.isCharging);

    const drv = (d && d.drive) || {};
    const rawGear = drv.gear != null && String(drv.gear).trim()
      ? String(drv.gear).trim().toUpperCase()
      : null;
    const validGear = (rawGear === "P" || rawGear === "D" || rawGear === "R") ? rawGear : null;
    const isCruise = Boolean(drv.isCruise);
    const isFault = Boolean(drv.isFault);

    const resolvedMode = resolveEffectiveMode(rideModeSetting, drv.mode, drv.modeLabel, bleOn);
    const palette = MODE_PALETTES[resolvedMode.visualKey] || MODE_PALETTES.street;

    // 刻度规格（60+ 细刻度 + 20 km/h 整数主标，120 表盘红区对齐 100）
    const dialSpec = buildSpeedDialSpec(maxScaleKmh, hasSpeed, rawSpeed);
    const redlineFrac = dialSpec.maxVal === 120 ? (100 / 120) : 0.82;
    const needleTargetFrac = hasSpeed ? ZeewhoUtils.clamp(rawSpeed / dialSpec.maxVal, 0, 1.02) : 0;
    const speedRedTarget = hasSpeed
      ? ZeewhoUtils.clamp((needleTargetFrac - (redlineFrac - 0.05)) / 0.09, 0, 1)
      : 0;
    const powerRedTarget = hasPower && !isCharging
      ? ZeewhoUtils.clamp((rawPower - 3800) / 1800, 0, 1) * 0.65
      : 0;
    const redlineTarget = Math.max(speedRedTarget, powerRedTarget);

    // 光学景深目标
    const speedNorm = ZeewhoUtils.clamp(rawSpeed / Math.max(80, maxScaleKmh), 0, 1);
    let dofTarget;
    if (depthModeSetting === "轻度") {
      dofTarget = 0.06 + (navActive ? 0.45 : 0);
    } else if (depthModeSetting === "浓郁") {
      dofTarget = 0.78;
    } else {
      dofTarget = navActive ? 0.78 : ZeewhoUtils.clamp(0.16 + speedNorm * 0.34, 0.16, 0.50);
    }

    const duelVisibleTarget = sceneSetting === "静谧神殿" ? 0 : 1;

    if (!state.inited) {
      resetThemeState(state);
      state.smoothSpeed = rawSpeed;
      state.smoothPower = rawPower;
      state.smoothSoc = rawSoc;
      state.smoothNeedleFrac = needleTargetFrac;
      state.peakFrac = needleTargetFrac;
      state.peakHoldSec = 0;
      state.navMix = navActive ? 1 : 0;
      state.redlineMix = redlineTarget;
      state.dofMix = dofTarget;
      state.duelOpacity = duelVisibleTarget;
      state.powerUseKw = resolvePowerUseKw(rawPower, powerUnitSetting, false);
      state.arcStartRgb = palette.arcStart.slice();
      state.arcEndRgb = palette.arcEnd.slice();
      state.needleGlowRgb = palette.needleGlow.slice();
      state.inited = true;
    } else {
      state.smoothSpeed = ZeewhoUtils.damp(state.smoothSpeed, rawSpeed, 12, dt);
      state.smoothPower = ZeewhoUtils.damp(state.smoothPower, rawPower, 10, dt);
      state.smoothSoc = ZeewhoUtils.damp(state.smoothSoc, rawSoc, 8, dt);
      state.smoothNeedleFrac = ZeewhoUtils.damp(state.smoothNeedleFrac, needleTargetFrac, 13, dt);

      if (state.smoothNeedleFrac >= state.peakFrac) {
        state.peakFrac = state.smoothNeedleFrac;
        state.peakHoldSec = 1.1;
      } else if (state.peakHoldSec > 0) {
        state.peakHoldSec = Math.max(0, state.peakHoldSec - dt);
      } else {
        state.peakFrac = ZeewhoUtils.damp(state.peakFrac, state.smoothNeedleFrac, 3.4, dt);
      }

      const navTarget = navActive ? 1 : 0;
      state.navMix = ZeewhoUtils.damp(state.navMix, navTarget, 8.5, dt);
      if (Math.abs(state.navMix - navTarget) < 0.001) state.navMix = navTarget;

      state.redlineMix = ZeewhoUtils.damp(state.redlineMix, redlineTarget, 7.5, dt);
      state.dofMix = ZeewhoUtils.damp(state.dofMix, dofTarget, 4.5, dt);
      state.duelOpacity = ZeewhoUtils.damp(state.duelOpacity, duelVisibleTarget, 5.5, dt);
      state.powerUseKw = resolvePowerUseKw(state.smoothPower, powerUnitSetting, Boolean(state.powerUseKw));

      dampRgbInPlace(state.arcStartRgb, palette.arcStart, 7.0, dt);
      dampRgbInPlace(state.arcEndRgb, palette.arcEnd, 7.0, dt);
      dampRgbInPlace(state.needleGlowRgb, palette.needleGlow, 8.0, dt);
    }

    // 10 秒 60fps 连续武打编排时钟与摄影机冲击响应更新
    const duelFx = updateChoreographyEngine(state, sceneSetting, validGear, hasSpeed, rawSpeed, rawPower, bleOn, navActive, maxScaleKmh, dt);
    stepStreamStreaks(state.streaks, dt, ZeewhoUtils.clamp(state.smoothSpeed / maxScaleKmh, 0, 1));

    const isLowSoc = hasSoc && rawSoc <= 20;
    const isRegen = hasPower && state.smoothPower < -15 && !isCharging;
    const lowPulse = isLowSoc ? (0.64 + 0.36 * (0.5 + 0.5 * Math.sin(now * 6.4))) : 1.0;
    const faultPulse = isFault ? (0.68 + 0.32 * (0.5 + 0.5 * Math.sin(now * 8.0))) : 1.0;
    const chargePulse = isCharging ? (0.70 + 0.30 * (0.5 + 0.5 * Math.sin(now * 3.2))) : 1.0;
    const tireWarnPulse = 0.64 + 0.36 * (0.5 + 0.5 * Math.sin(now * 6.8));

    // =========================================================================
    // 全画幅响应拓扑（800x480 / 848x480 / 1024x480 / 1024x600 / 1600x770 / 1920x720）
    // =========================================================================
    const fullRect = makeRect(0, 0, m.w, m.h);
    const padX = Math.round(ZeewhoUtils.clamp(safe.w * 0.020, 12 * u, 32 * u));
    const topH = showStatusBars ? Math.round(ZeewhoUtils.clamp(safe.h * 0.072, 29 * u, 44 * u)) : 0;
    const botH = showStatusBars ? Math.round(ZeewhoUtils.clamp(safe.h * 0.066, 27 * u, 40 * u)) : 0;
    const topBar = makeRect(safe.x + padX, safe.y, Math.max(200, safe.w - padX * 2), topH);
    const botBar = makeRect(safe.x + padX, safe.bottom - botH, Math.max(200, safe.w - padX * 2), botH);

    const bodyTop = showStatusBars ? (topBar.bottom + Math.round(4 * u)) : (safe.y + Math.round(8 * u));
    const bodyBot = showStatusBars ? (botBar.y - Math.round(4 * u)) : (safe.bottom - Math.round(8 * u));
    const body = makeRect(
      safe.x + padX,
      bodyTop,
      Math.max(240, safe.w - padX * 2),
      Math.max(140, bodyBot - bodyTop)
    );

    // 非导航态：通透开阔的超跑级中置圆表 + 左右无框轻烟熏玻璃翼
    const dialCy = body.y + body.h * 0.5;
    const dialCxNormal = body.x + body.w * 0.5;
    const rNormal = Math.max(66, Math.min(body.h * 0.422, body.w * 0.198));
    const wingGapX = Math.round(ZeewhoUtils.clamp(body.w * 0.028, 14 * u, 36 * u));
    const availSideW = Math.max(115, (body.w * 0.5) - rNormal - wingGapX);
    const normWingW = Math.min(availSideW, rNormal * 1.24);
    const normWingTotalH = Math.min(body.h * 0.88, rNormal * 1.88);
    const normWingTop = dialCy - normWingTotalH * 0.5;
    const normWingGapY = Math.round(ZeewhoUtils.clamp(body.h * 0.036, 12 * u, 22 * u));
    const normSecH = Math.max(64, (normWingTotalH - normWingGapY) * 0.5);

    const normLU = makeRect(body.x, normWingTop, normWingW, normSecH);
    const normLL = makeRect(body.x, normLU.bottom + normWingGapY, normWingW, normSecH);
    const normRU = makeRect(body.right - normWingW, normWingTop, normWingW, normSecH);
    const normRL = makeRect(normRU.x, normRU.bottom + normWingGapY, normWingW, normSecH);

    // 导航分屏态：左翼无框三联保底坞 + 平滑左移缩放圆表 + 右侧高德无缝视窗
    const navGap = Math.round(ZeewhoUtils.clamp(body.w * 0.018, 11 * u, 24 * u));
    const navW = Math.round(ZeewhoUtils.clamp(body.w * 0.438, Math.min(240 * u, body.w * 0.45), Math.min(body.w * 0.47, body.h * 1.32)));
    const leftClusterW = Math.max(220, body.w - navW - navGap);
    const dockW = Math.round(ZeewhoUtils.clamp(leftClusterW * 0.386, Math.min(148 * u, leftClusterW * 0.44), 248 * u));
    const dockGapY = Math.round(ZeewhoUtils.clamp(body.h * 0.022, 7 * u, 14 * u));
    const dockCardH = Math.max(58, Math.floor((body.h - dockGapY * 2) / 3));
    const dockTotalH = dockCardH * 3 + dockGapY * 2;
    const dockTopY = body.y + Math.round((body.h - dockTotalH) * 0.5);

    const dock1 = makeRect(body.x, dockTopY, dockW, dockCardH);
    const dock2 = makeRect(body.x, dock1.bottom + dockGapY, dockW, dockCardH);
    const dock3 = makeRect(body.x, dock2.bottom + dockGapY, dockW, dockCardH);

    const dialSlotX = dock1.right + Math.round(ZeewhoUtils.clamp(leftClusterW * 0.022, 8 * u, 18 * u));
    const dialSlotW = Math.max(120, (body.x + leftClusterW) - dialSlotX);
    const dialCxNav = dialSlotX + dialSlotW * 0.5;
    const rNav = Math.max(58, Math.min(body.h * 0.44, dialSlotW * 0.465));
    const navRect = makeRect(body.right - navW, body.y + Math.round(2 * u), navW, Math.max(120, body.h - Math.round(4 * u)));

    const slideT = ZeewhoUtils.smoothstep(state.navMix);
    const dialCx = ZeewhoUtils.lerp(dialCxNormal, dialCxNav, slideT);
    const dialR = ZeewhoUtils.lerp(rNormal, rNav, slideT);

    const cardLU = lerpRect(normLU, dock1, slideT);
    const cardLL = lerpRect(normLL, dock2, slideT);
    const rightWingAlpha = ZeewhoUtils.clamp(1 - slideT * 2.35, 0, 1);
    const dock3Alpha = ZeewhoUtils.clamp((slideT - 0.30) / 0.70, 0, 1);
    const navVpAlpha = ZeewhoUtils.clamp((slideT - 0.14) / 0.86, 0, 1);

    const vc = {
      L: L,
      m: m,
      u: u,
      hw: hw,
      safe: safe,
      fullRect: fullRect,
      body: body,
      now: now,
      dt: dt,
      bleOn: bleOn,
      navActive: navActive,
      navMix: state.navMix,
      slideT: slideT,
      hasSpeed: hasSpeed,
      rawSpeed: rawSpeed,
      speedKmh: state.smoothSpeed,
      maxScaleKmh: maxScaleKmh,
      dialSpec: dialSpec,
      redlineFrac: redlineFrac,
      redlineMix: state.redlineMix,
      needleFrac: state.smoothNeedleFrac,
      peakFrac: state.peakFrac,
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
      validGear: validGear,
      lowPulse: lowPulse,
      faultPulse: faultPulse,
      chargePulse: chargePulse,
      tireWarnPulse: tireWarnPulse,
      resolvedMode: resolvedMode,
      palette: palette,
      arcStartRgb: state.arcStartRgb,
      arcEndRgb: state.arcEndRgb,
      needleGlowRgb: state.needleGlowRgb,
      powerUnit: powerUnitSetting,
      showLeadingZeros: showLeadingZeros,
      showTire: showTire,
      showStatusBars: showStatusBars,
      speedFontScale: speedFontScale,
      barFontScale: barFontScale,
      dofMix: state.dofMix,
      duelOpacity: state.duelOpacity,
      duelClock: state.duelClock,
      speedBatteryFill: resolveSpeedBatteryFill(d, rgbStr(state.arcStartRgb))
    };

    // =========================================================================
    // 四层高奢电影景深绘制栈（严格无泡沫气泡、严格顶底栏安全裁切）
    // =========================================================================
    warmThemeAssets(ctx, state);
    const stageClipRect = showStatusBars
      ? makeRect(0, topBar.bottom, m.w, Math.max(40, botBar.y - topBar.bottom))
      : fullRect;

    // L1: 远景空旷暗绿神殿竞技场 + 摄影机推镜/视差/云光
    const cam = drawLayer1Arena(ctx, state, duelFx, vc);

    // L2: 60fps 连续武打角色精灵层 + 实时矢量能量光束/电弧/残影/针尖流光
    drawLayer2DuelStage(ctx, state, duelFx, cam, stageClipRect, navRect, vc);

    // L2.5: 真透明近景虚化神殿断柱框景（置于舞台之前、HUD 表翼之后，立体景深且零遮挡边缘数值）
    drawLayer4ForegroundColumns(ctx, cam, stageClipRect, navRect, vc);

    // L3: 无框悬浮烟熏玻璃左右翼 + 高奢冷铂金蓝宝石中置速度表 + 导航分屏 + 纤细顶底栏
    if (rightWingAlpha > 0.01) {
      const shiftRight = Math.round(slideT * 18 * u);
      const ruRect = makeRect(normRU.x + shiftRight, normRU.y, normRU.w, normRU.h);
      const rlRect = makeRect(normRL.x + shiftRight, normRL.y, normRL.w, normRL.h);
      ctx.save();
      ctx.setAlpha(rightWingAlpha);
      drawRightTripWing(ctx, ruRect, d, vc, rightWingAlpha);
      drawRightLowerWing(ctx, rlRect, d, vc, rightWingAlpha);
      ctx.restore();
    }

    drawLeftEnergyWing(ctx, cardLU, d, vc, slideT, 1);
    drawLeftPowerWing(ctx, cardLL, d, vc, slideT, 1);

    if (dock3Alpha > 0.01) {
      ctx.save();
      ctx.setAlpha(dock3Alpha);
      drawNavDockSummaryWing(ctx, dock3, d, vc, dock3Alpha);
      ctx.restore();
    }

    if (navVpAlpha > 0.01) {
      drawNavSplitViewport(ctx, navRect, d, navVpAlpha, vc);
    }

    drawSapphirePlatinumDial(ctx, dialCx, dialCy, dialR, d, vc);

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
        badgeReserveW = Math.min(botBar.w * 0.36, infoTw + Math.max(24, 28 * u) + 14 * u);
      }
      drawBottomHealthBar(ctx, botBar, d, badgeReserveW, vc);
    } else {
      drawCompactHiddenBarOverlay(ctx, safe, padX, d, vc);
    }

    // 标准 ZEEWHO 屏幕分辨率与比例角标
    L.drawScreenInfo(ctx, m, {
      bg: "rgba(5, 10, 10, 0.90)",
      border: rgba(PLATINUM_GOLD.line, 0.45),
      color: "#F3EFE4",
      align: "bottom-right",
      margin: Math.round(8 * u)
    });
  }
});

// ============================================================================
// 状态与资源预热
// ============================================================================

function resetThemeState(state) {
  state.smoothSpeed = 0;
  state.smoothPower = 0;
  state.smoothSoc = 0;
  state.smoothNeedleFrac = 0;
  state.peakFrac = 0;
  state.peakHoldSec = 0;
  state.navMix = 0;
  state.redlineMix = 0;
  state.dofMix = 0.16;
  state.duelOpacity = 1;
  state.duelClock = 0;
  state.camZoom = 1.02;
  state.camShake = 0;
  state.powerUseKw = false;
  state.assetsWarmed = false;
  state.arcStartRgb = MODE_PALETTES.street.arcStart.slice();
  state.arcEndRgb = MODE_PALETTES.street.arcEnd.slice();
  state.needleGlowRgb = MODE_PALETTES.street.needleGlow.slice();
  state.streaks = createStreamStreaks(26);
}

function createStreamStreaks(count) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const h1 = fract(Math.sin(i * 17.31 + 1.2) * 43758.5453);
    const h2 = fract(Math.sin(i * 63.17 + 4.7) * 24634.6345);
    const h3 = fract(Math.sin(i * 41.89 + 2.9) * 19583.2941);
    list.push({
      x: h1,
      y: 0.24 + h2 * 0.56,
      len: 7 + h3 * 16,
      speed: 0.22 + h3 * 0.48,
      phase: h2 * Math.PI * 2,
      kind: i % 3 === 0 ? 1 : 0 // 0 冷翡翠流光丝, 1 魔光紫细丝
    });
  }
  return list;
}

function stepStreamStreaks(streaks, dt, speedRatio) {
  if (!streaks) return;
  const boost = 1 + speedRatio * 1.8;
  for (let i = 0; i < streaks.length; i++) {
    const s = streaks[i];
    s.x -= s.speed * boost * dt;
    if (s.x < -0.06) {
      s.x = 1.06;
      s.y = 0.24 + fract(s.y * 1.73 + 0.19) * 0.56;
    }
  }
}

function warmThemeAssets(ctx, state) {
  if (state.assetsWarmed) return;
  state.assetsWarmed = true;
  const assets = [
    "assets/arena-far.jpg",
    "assets/arena-far-dof.jpg",
    "assets/piccolo-guard.png",
    "assets/piccolo-kick.png",
    "assets/piccolo-blast.png",
    "assets/crimson-dash.png",
    "assets/crimson-block.png",
    "assets/crimson-recoil.png",
    "assets/fg-columns-near.png"
  ];
  for (let i = 0; i < assets.length; i++) {
    ctx.drawImage(assets[i], -120, -120, 16, 16, { alpha: 0 });
  }
}

function fract(v) { return v - Math.floor(v); }
function isFiniteNum(v) { return v !== null && v !== undefined && isFinite(Number(v)); }
function degToRad(deg) { return (deg * Math.PI) / 180; }
function easeOutCubic(t) { const x = 1 - ZeewhoUtils.clamp(t, 0, 1); return 1 - x * x * x; }
function easeOutQuart(t) { const x = 1 - ZeewhoUtils.clamp(t, 0, 1); return 1 - x * x * x * x; }
function easeInOutQuad(t) {
  const x = ZeewhoUtils.clamp(t, 0, 1);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function dampRgbInPlace(cur, target, lambda, dt) {
  cur[0] = ZeewhoUtils.damp(cur[0], target[0], lambda, dt);
  cur[1] = ZeewhoUtils.damp(cur[1], target[1], lambda, dt);
  cur[2] = ZeewhoUtils.damp(cur[2], target[2], lambda, dt);
}

function lerpRect(a, b, t) {
  return makeRect(
    ZeewhoUtils.lerp(a.x, b.x, t),
    ZeewhoUtils.lerp(a.y, b.y, t),
    ZeewhoUtils.lerp(a.w, b.w, t),
    ZeewhoUtils.lerp(a.h, b.h, t)
  );
}

function resolveCoverRect(L, container, targetAspect) {
  if (L && typeof L.coverRect === "function") {
    return L.coverRect(container, targetAspect);
  }
  const ta = targetAspect > 0 ? targetAspect : 16 / 9;
  const ca = container.w / Math.max(1, container.h);
  const w = ca > ta ? container.w : container.h * ta;
  const h = ca > ta ? container.w / ta : container.h;
  const x = container.x + (container.w - w) * 0.5;
  const y = container.y + (container.h - h) * 0.5;
  return { x: x, y: y, w: w, h: h, right: x + w, bottom: y + h, scale: 1 };
}

function resolveOverlayCover(L, container, baseAspect) {
  const ca = container.w / Math.max(1, container.h);
  const effAspect = ca > 1.85 ? ZeewhoUtils.lerp(baseAspect, Math.min(ca, 2.35), 0.78) : baseAspect;
  return resolveCoverRect(L, container, effAspect);
}

function resolveEffectiveMode(settingVal, rawMode, rawModeLabel, bleOn) {
  const s = String(settingVal || "车辆同步").trim();
  if (s === "运动") return { key: "sport", visualKey: "sport", text: "SPORT", hasMode: true };
  if (s === "街道") return { key: "street", visualKey: "street", text: "STREET", hasMode: true };
  if (s === "经济") return { key: "eco", visualKey: "eco", text: "ECO", hasMode: true };
  const norm = normalizeRideMode(rawMode) || normalizeRideMode(rawModeLabel);
  if (norm && MODE_PALETTES[norm]) {
    return { key: norm, visualKey: norm, text: MODE_PALETTES[norm].en, hasMode: true };
  }
  return { key: null, visualKey: "street", text: "--", hasMode: false };
}

function buildSpeedDialSpec(maxScaleKmh, hasSpeed, rawSpeed) {
  const majorStep = maxScaleKmh > 220 ? 40 : 20;
  const maxVal = Math.max(120, Math.ceil(maxScaleKmh / majorStep) * majorStep);
  const majorCount = Math.max(6, Math.round(maxVal / majorStep));
  const labels = [];
  for (let i = 0; i <= majorCount; i++) labels.push(String(i * majorStep));
  return { hasValue: hasSpeed, val: rawSpeed, maxVal: maxVal, majorCount: majorCount, subPerMajor: 10, labels: labels };
}

// ============================================================================
// 60fps 连续武打编排引擎（10 秒无缝循环：突进撞击 -> 飞踢震退 -> 魔光对波 -> 归位）
// ============================================================================

function updateChoreographyEngine(state, sceneSetting, validGear, hasSpeed, rawSpeed, rawPower, bleOn, navActive, maxScaleKmh, dt) {
  const prevT = state.duelClock || 0;
  let nextT = prevT;
  const speedNorm = hasSpeed ? ZeewhoUtils.clamp(rawSpeed / Math.max(80, maxScaleKmh), 0, 1) : 0;

  if (sceneSetting === "全程对决") {
    const pace = 1.0 + 0.36 * speedNorm + (rawPower > 2600 ? 0.16 : 0);
    nextT = (prevT + dt * pace) % DUEL_CYCLE_SEC;
  } else if (sceneSetting === "驻车对决") {
    const isParked = !navActive && rawSpeed < 0.8 && (validGear === "P" || (!bleOn && validGear !== "R"));
    if (isParked) {
      nextT = (prevT + dt) % DUEL_CYCLE_SEC;
    } else {
      // 行驶时平滑回归静谧对峙起手式
      const distToRest = 9.35 - prevT;
      nextT = prevT + distToRest * (1 - Math.exp(-3.2 * dt));
    }
  } else {
    nextT = 9.35;
  }

  state.duelClock = nextT;

  // 触发撞击瞬间推镜与微震（第 1 幕 1.05s 对撞、第 2 幕 2.58s 飞踢命中）
  const hit1 = prevT < 1.05 && nextT >= 1.05;
  const hit2 = prevT < 2.58 && nextT >= 2.58;
  let targetZoom = 1.02 + speedNorm * 0.02;
  if (nextT >= 1.02 && nextT <= 1.35) targetZoom = 1.07;
  else if (nextT >= 2.55 && nextT <= 2.90) targetZoom = 1.055;
  else if (nextT >= 5.10 && nextT <= 8.10) targetZoom = 1.04 + 0.015 * Math.sin(nextT * 9);

  if (hit1) state.camShake = 1.0;
  else if (hit2) state.camShake = 0.85;
  else if (nextT >= 5.10 && nextT <= 8.10) state.camShake = Math.max(state.camShake, 0.16);

  state.camZoom = ZeewhoUtils.damp(state.camZoom || 1.02, targetZoom, hit1 || hit2 ? 18 : 6, dt);
  state.camShake = ZeewhoUtils.damp(state.camShake || 0, 0, 10.5, dt);

  return { t: nextT, camZoom: state.camZoom, camShake: state.camShake };
}

// ============================================================================
// L1: 远景神殿竞技场（60fps 推镜/视差/光学景深混合 + 云层闪电呼吸）
// ============================================================================

function drawLayer1Arena(ctx, state, fx, vc) {
  const full = vc.fullRect;
  const u = vc.u;
  const now = vc.now;
  const t = fx.t;

  ctx.clear("#040808");
  ctx.drawRadialGlow(full.w * 0.5, full.h * 0.42, Math.max(100, full.w * 0.65), "#0C211B", "#030707");

  const cover = resolveCoverRect(vc.L, full, 16 / 9);
  const zoom = Math.max(1.04, fx.camZoom + 0.012 * Math.sin(now * 0.45));
  const maxPanX = cover.w * (zoom - 1) * 0.36;
  const maxPanY = cover.h * (zoom - 1) * 0.36;

  // 摄影机微幅跟随交锋重心
  let trackX = 0;
  if (t < 2.0) trackX = ZeewhoUtils.lerp(-10 * u, 4 * u, easeInOutQuad(t / 2.0));
  else if (t < 4.3) trackX = ZeewhoUtils.lerp(4 * u, -14 * u, easeInOutQuad((t - 2.0) / 2.3));
  else if (t < 8.2) trackX = -6 * u * Math.sin((t - 4.3) * 0.8);

  const shakeX = fx.camShake > 0.01 ? Math.sin(now * 56) * 4.5 * u * fx.camShake : 0;
  const shakeY = fx.camShake > 0.01 ? Math.cos(now * 43) * 3.2 * u * fx.camShake : 0;
  const panX = ZeewhoUtils.clamp(Math.sin(now * 0.24) * 9 * u + trackX + shakeX, -maxPanX, maxPanX);
  const panY = ZeewhoUtils.clamp(Math.cos(now * 0.20) * 6 * u + shakeY, -maxPanY, maxPanY);

  const cx = cover.x + cover.w * 0.5 + panX;
  const cy = cover.y + cover.h * 0.5 + panY;
  const drawW = cover.w * zoom;
  const drawH = cover.h * zoom;

  ctx.drawImage("assets/arena-far.jpg", cx, cy, drawW, drawH, { alpha: 1 });
  if (vc.dofMix > 0.01) {
    ctx.drawImage("assets/arena-far-dof.jpg", cx, cy, drawW, drawH, { alpha: vc.dofMix });
  }

  // L1 -> L2 空气透视翡翠月光薄雾（拉开远景神殿与武打角色的立体空气层）
  ctx.drawRadialGlow(
    full.w * 0.50,
    full.h * 0.54,
    Math.max(120, full.w * 0.52),
    "rgba(24, 112, 80, 0.15)",
    "rgba(3, 8, 8, 0)"
  );

  // 第 3 幕魔光对波期间神殿上空微弱翡翠/紫云光辉映射
  if (vc.duelOpacity > 0.05 && t >= 4.3 && t <= 8.5) {
    const glowEnv = Math.sin(ZeewhoUtils.clamp((t - 4.3) / 4.2, 0, 1) * Math.PI);
    ctx.drawRadialGlow(
      full.w * 0.5,
      full.h * 0.26,
      Math.max(80, full.w * 0.45),
      rgba(BEAM_VIOLET_RGB, 0.16 * glowEnv * vc.duelOpacity),
      "rgba(0, 0, 0, 0)"
    );
  }

  return { panX: panX, panY: panY, shakeX: shakeX, shakeY: shakeY, zoom: zoom };
}

// ============================================================================
// L2: 连续 60fps 武打角色精灵层 & 实时矢量能量光束/电弧/残影
// ============================================================================

function drawLayer2DuelStage(ctx, state, fx, cam, stageClipRect, navRect, vc) {
  const full = vc.fullRect;
  const u = vc.u;
  const now = vc.now;
  const t = fx.t;
  const slideT = vc.slideT;

  // 在非导航与导航态均严格避免遮挡地图，并让角色居于可欣赏舞台区
  const navLimitRight = vc.navMix > 0.01
    ? ZeewhoUtils.lerp(stageClipRect.right, Math.max(stageClipRect.x + 40, navRect.x - 4 * u), slideT)
    : stageClipRect.right;
  const clipW = Math.max(40, navLimitRight - stageClipRect.x);

  ctx.save();
  ctx.clipRect(stageClipRect.x, stageClipRect.y, clipW, stageClipRect.h, 0);

  // 高对比轻微环境纵深暗幕（既不发灰掩盖神殿，又确保数字与光束对比）
  const edgeScrimA = ZeewhoUtils.clamp(0.30 + vc.navMix * 0.18, 0, 0.58);
  ctx.fillLinearGradient(
    0, stageClipRect.y, clipW, stageClipRect.h,
    0, stageClipRect.y, 0, stageClipRect.bottom,
    [`rgba(3, 8, 8, ${edgeScrimA.toFixed(2)})`, "rgba(4, 10, 10, 0.08)", `rgba(3, 8, 8, ${(edgeScrimA + 0.08).toFixed(2)})`],
    [0, 0.46, 1],
    0
  );

  // 方向性 Needle-Tip 流光丝（零气泡圆点！）
  drawDirectionalSpeedStreaks(ctx, state.streaks, stageClipRect.x, clipW, stageClipRect.h, stageClipRect.y, vc);

  if (vc.duelOpacity <= 0.01) {
    ctx.restore();
    return;
  }

  ctx.setAlpha(vc.duelOpacity * (1 - vc.navMix * 0.44));

  // 舞台角色基准尺：适度紧凑人物身高并精确落位于左右表翼与中央表盘之间的开阔廊道
  const arenaCx = ZeewhoUtils.lerp(full.w * 0.5, navLimitRight * 0.52, slideT) + cam.panX * 0.32;
  const spanW = Math.min(clipW * 0.92, vc.body.h * 1.66);
  const charH = ZeewhoUtils.clamp(vc.body.h * (0.545 - slideT * 0.135), 125 * u, 330 * u);
  const floorY = vc.body.y + vc.body.h * 0.89 + cam.panY * 0.25;

  // 计算连续角色位置、姿态交叉权重与特效锚点
  const stage = computeActGeometry(t, arenaCx, spanW, floorY, charH, now, u);

  // 1. 绘制红甲战士（含 Act 1 高速残影拖尾 & 平滑换姿）
  if (stage.crimsonAfterimages > 0.02) {
    for (let g = 3; g >= 1; g--) {
      drawCharacterSprite(ctx, "crimson-dash", stage.crimX - g * 26 * u, stage.crimY, charH, 0.12 * (4 - g) * stage.crimsonAfterimages);
    }
  }
  drawBlendedCharacter(ctx, stage.crimPoseA, stage.crimPoseB, stage.crimBlend, stage.crimX, stage.crimY, charH);

  // 2. 绘制比克（含 Act 2 腾空飞踢翡翠残影 & 平滑换姿）
  if (stage.piccoloAfterimages > 0.02) {
    for (let g = 3; g >= 1; g--) {
      drawCharacterSprite(ctx, "piccolo-kick", stage.picX + g * 24 * u, stage.picY + g * 5 * u, charH, 0.12 * (4 - g) * stage.piccoloAfterimages);
    }
  }
  drawBlendedCharacter(ctx, stage.picPoseA, stage.picPoseB, stage.picBlend, stage.picX, stage.picY, charH);

  // 3. Act 1 撞击瞬间锐利矢量撞击射线与扩张气环（1.02..1.88s）
  if (t >= 1.00 && t <= 1.88) {
    const impT = (t - 1.00) / 0.88;
    const fistPt = getSpriteAnchor("crimson-dash", stage.crimX, stage.crimY, charH);
    const guardPt = getSpriteAnchor("piccolo-guard", stage.picX, stage.picY, charH);
    const impX = (fistPt.x + guardPt.x) * 0.5;
    const impY = (fistPt.y + guardPt.y) * 0.5;
    drawImpactClashBurst(ctx, impX, impY, impT, charH * 0.42, u);
  }

  // 4. Act 2 飞踢命中火星线（2.54..3.65s）
  if (t >= 2.54 && t <= 3.65) {
    const spkT = (t - 2.54) / 1.11;
    drawGroundFrictionSparks(ctx, stage.crimX, floorY, spkT, charH, u, now);
    if (spkT < 0.45) {
      const kickPt = getSpriteAnchor("piccolo-kick", stage.picX, stage.picY, charH);
      drawImpactClashBurst(ctx, kickPt.x, kickPt.y, spkT / 0.45, charH * 0.30, u);
    }
  }

  // 5. Act 3 & Act 4 魔光聚气 + 实时 60fps 高压离子对波（4.30..8.85s）
  if (t >= 4.30 && t <= 8.85) {
    const palm = getSpriteAnchor("piccolo-blast", stage.picX, stage.picY, charH);
    const shield = getSpriteAnchor("crimson-block", stage.crimX, stage.crimY, charH);
    drawMakankosappoBeamClash(ctx, t, palm, shield, charH, now, u, vc);
  }

  ctx.restore();
}

function computeActGeometry(t, cx, spanW, floorY, charH, now, u) {
  const breath = Math.sin(now * 2.6) * 2.5 * u;
  const xCrimStart = cx - spanW * 0.40;
  const xPicStart = cx + spanW * 0.36;
  const xCrimClash = cx - charH * 0.56;
  const xPicClash = cx + charH * 0.26;
  const xCrimRecoil1 = Math.min(xCrimClash - charH * 0.08, cx - spanW * 0.25);
  const xPicRecoil1 = Math.max(xPicClash + charH * 0.08, cx + spanW * 0.19);
  const xPicKickPeak = xCrimRecoil1 + charH * 0.62;

  // Act 1: 0.0..2.0s 高速突进格挡
  if (t < 2.0) {
    let crimX, picX;
    let crimAfter = 0;
    if (t < 1.05) {
      const k = easeOutCubic(t / 1.05);
      crimX = ZeewhoUtils.lerp(xCrimStart, xCrimClash, k);
      picX = ZeewhoUtils.lerp(xPicStart, xPicClash, easeInOutQuad(t / 1.05));
      crimAfter = Math.sin((t / 1.05) * Math.PI);
    } else {
      const rec = easeOutQuart((t - 1.05) / 0.95);
      crimX = ZeewhoUtils.lerp(xCrimClash, xCrimRecoil1, rec);
      picX = ZeewhoUtils.lerp(xPicClash, xPicRecoil1, rec);
    }
    return {
      crimPoseA: "crimson-dash", crimPoseB: "crimson-dash", crimBlend: 0,
      picPoseA: "piccolo-guard", picPoseB: "piccolo-guard", picBlend: 0,
      crimX: crimX, crimY: floorY - charH * 0.48,
      picX: picX, picY: floorY - charH * 0.48 + breath * 0.4,
      crimsonAfterimages: crimAfter, piccoloAfterimages: 0
    };
  }

  // Act 2: 2.0..4.3s 腾空飞踢震退
  if (t < 4.3) {
    const localT = t - 2.0; // 0..2.3
    const kArc = localT / 2.3;
    const picPoseBlend = ZeewhoUtils.clamp(localT / 0.18, 0, 1);
    const picX = localT < 0.65
      ? ZeewhoUtils.lerp(xPicRecoil1, xPicKickPeak, easeOutCubic(localT / 0.65))
      : ZeewhoUtils.lerp(xPicKickPeak, cx + spanW * 0.33, easeInOutQuad((localT - 0.65) / 1.65));
    const picLift = Math.sin(kArc * Math.PI) * charH * 0.21;
    const picAfter = localT < 0.85 ? Math.sin((localT / 0.85) * Math.PI) : 0;

    let crimPoseA = "crimson-dash", crimPoseB = "crimson-recoil", crimBlend = 0;
    let crimX = xCrimRecoil1;
    if (localT < 0.55) {
      crimBlend = ZeewhoUtils.clamp(localT / 0.25, 0, 0.45);
    } else {
      crimBlend = ZeewhoUtils.clamp((localT - 0.35) / 0.25, 0, 1);
      const slideK = easeOutQuart((localT - 0.55) / 1.15);
      crimX = localT < 1.70
        ? ZeewhoUtils.lerp(xCrimRecoil1, cx - spanW * 0.36, slideK)
        : ZeewhoUtils.lerp(cx - spanW * 0.36, cx - spanW * 0.34, easeInOutQuad((localT - 1.70) / 0.60));
    }

    return {
      crimPoseA: crimPoseA, crimPoseB: crimPoseB, crimBlend: crimBlend,
      picPoseA: "piccolo-guard", picPoseB: "piccolo-kick", picBlend: picPoseBlend,
      crimX: crimX, crimY: floorY - charH * 0.48,
      picX: picX, picY: floorY - charH * 0.48 - picLift,
      crimsonAfterimages: 0, piccoloAfterimages: picAfter
    };
  }

  // Act 3: 4.3..8.2s 魔光能量对波高潮（双人站位落入左右廊道，减少对翼区数值的长驻遮挡）
  if (t < 8.2) {
    const localT = t - 4.3;
    const blendIn = ZeewhoUtils.clamp(localT / 0.24, 0, 1);
    const recoilShake = t >= 5.10 ? Math.sin(now * 44) * 2.0 * u : 0;
    return {
      crimPoseA: "crimson-recoil", crimPoseB: "crimson-block", crimBlend: blendIn,
      picPoseA: "piccolo-kick", picPoseB: "piccolo-blast", picBlend: blendIn,
      crimX: cx - spanW * 0.34 + recoilShake, crimY: floorY - charH * 0.48,
      picX: cx + spanW * 0.33, picY: floorY - charH * 0.48,
      crimsonAfterimages: 0, piccoloAfterimages: 0
    };
  }

  // Act 4: 8.2..10.0s 能量收束与无缝归位
  const localT = t - 8.2; // 0..1.8
  const returnK = easeInOutQuad(ZeewhoUtils.clamp((localT - 0.45) / 1.35, 0, 1));
  const poseRet = ZeewhoUtils.clamp((localT - 0.55) / 0.55, 0, 1);
  return {
    crimPoseA: "crimson-block", crimPoseB: "crimson-dash", crimBlend: poseRet,
    picPoseA: "piccolo-blast", picPoseB: "piccolo-guard", picBlend: poseRet,
    crimX: ZeewhoUtils.lerp(cx - spanW * 0.34, xCrimStart, returnK),
    crimY: floorY - charH * 0.48 + breath * 0.6,
    picX: ZeewhoUtils.lerp(cx + spanW * 0.33, xPicStart, returnK),
    picY: floorY - charH * 0.48 + breath * 0.5,
    crimsonAfterimages: 0, piccoloAfterimages: 0
  };
}

function drawBlendedCharacter(ctx, poseA, poseB, blend, cx, cy, charH) {
  if (blend <= 0.02 || poseA === poseB) {
    drawCharacterSprite(ctx, poseA, cx, cy, charH, 1);
  } else if (blend >= 0.98) {
    drawCharacterSprite(ctx, poseB, cx, cy, charH, 1);
  } else {
    drawCharacterSprite(ctx, poseA, cx, cy, charH, 1 - blend * 0.85);
    drawCharacterSprite(ctx, poseB, cx, cy, charH, blend);
  }
}

function drawCharacterSprite(ctx, key, cx, cy, charH, alpha) {
  const spec = SPRITE_SPECS[key];
  if (!spec || alpha <= 0.01) return;
  const w = charH * spec.aspect;
  ctx.drawImage(spec.path, cx, cy, w, charH, { alpha: alpha });
}

function getSpriteAnchor(key, cx, cy, charH) {
  const spec = SPRITE_SPECS[key] || SPRITE_SPECS["piccolo-blast"];
  const w = charH * spec.aspect;
  return { x: cx + w * spec.anchorX, y: cy + charH * spec.anchorY };
}

function drawImpactClashBurst(ctx, cx, cy, prog, maxR, u) {
  const p = ZeewhoUtils.clamp(prog, 0, 1);
  const fade = 1 - p;
  if (fade <= 0.02) return;

  // 核心瞬间炽金-冷白径向闪烁
  ctx.drawRadialGlow(cx, cy, Math.max(10, maxR * (0.45 + 0.55 * fade)), `rgba(255, 250, 224, ${(fade * 0.72).toFixed(2)})`, "rgba(0, 0, 0, 0)");

  // 锐利四角星芒冲击闪光（完全取代同心圆圈，绝无任何气泡感）
  const starR = maxR * (0.42 + 0.58 * easeOutCubic(p));
  const starInner = Math.max(3, starR * 0.14 * fade);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.12;
    const rad = i % 2 === 0 ? starR : starInner;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillPath(`rgba(255, 248, 226, ${(fade * 0.85).toFixed(2)})`, false);

  // 14 道锐利白金与炽金冲击飞针
  const rayCount = 14;
  for (let i = 0; i < rayCount; i++) {
    const ang = (i / rayCount) * Math.PI * 2 + 0.18;
    const r0 = maxR * (0.10 + 0.32 * p);
    const r1 = maxR * (0.52 + (i % 2 === 0 ? 0.68 : 0.44) * easeOutCubic(p));
    const col = i % 2 === 0 ? rgba(SPARK_GOLD_RGB, fade * 0.94) : `rgba(255, 255, 255, ${(fade * 0.92).toFixed(2)})`;
    ctx.drawLine(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0, cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1, col, Math.max(1.2, (2.6 - p * 1.4) * u), "round");
  }

  // 半月形高频激波破风弧（单侧开口气浪而非闭环圆）
  const waveR = Math.max(6, maxR * (0.24 + 0.78 * easeOutCubic(p)));
  ctx.drawArc(cx, cy, waveR, -55, 55, `rgba(255, 255, 255, ${(fade * 0.64).toFixed(2)})`, Math.max(1.0, 2.0 * fade * u), "round");
  ctx.drawArc(cx, cy, waveR, 125, 235, rgba(SPARK_GOLD_RGB, fade * 0.68), Math.max(1.0, 2.0 * fade * u), "round");
}

function drawGroundFrictionSparks(ctx, crimX, floorY, prog, charH, u, now) {
  const fade = Math.sin(ZeewhoUtils.clamp(prog, 0, 1) * Math.PI);
  if (fade <= 0.02) return;
  const baseX = crimX + charH * 0.14;
  const baseY = floorY - 3 * u;
  for (let i = 0; i < 11; i++) {
    const h1 = fract(Math.sin(i * 23.7 + Math.floor(now * 24) * 0.37) * 43758.5);
    const h2 = fract(Math.sin(i * 41.3 + 2.1) * 19583.2);
    const sx = baseX - h1 * charH * 0.36;
    const sy = baseY - h2 * 18 * u;
    const len = (10 + h1 * 22) * u;
    const ang = -0.22 - h2 * 0.34;
    const col = i % 2 === 0 ? rgba(SPARK_GOLD_RGB, fade * 0.90) : rgba(CRIMSON_RGB, fade * 0.82);
    ctx.drawLine(sx, sy, sx + Math.cos(ang) * len, sy + Math.sin(ang) * len, col, Math.max(1.1, 1.8 * u), "round");
  }
}

function drawMakankosappoBeamClash(ctx, t, palm, shield, charH, now, u, vc) {
  const chargeStart = 4.30;
  const fireStart = 5.10;
  const fadeStart = 8.15;
  const endT = 8.85;

  // 实时遥测调制：功率越高魔光越粗越猛、碰撞点压向红甲；回充态护盾转冷翠流光
  const powerDrive = vc.hasPower
    ? ZeewhoUtils.clamp(vc.powerW / 5500, -0.35, 1.0)
    : ZeewhoUtils.clamp(vc.speedKmh / 90, 0, 1.0);
  const shieldRgb = vc.isRegen ? REGEN_RGB : CRIMSON_RGB;

  // 1. 掌心聚气阶段 (4.30..5.10s)
  if (t < fireStart + 0.25) {
    const chT = ZeewhoUtils.clamp((t - chargeStart) / (fireStart - chargeStart), 0, 1);
    const orbR = Math.max(6, (8 + 22 * easeInOutQuad(chT)) * u);
    const fadeOut = t > fireStart ? (1 - (t - fireStart) / 0.25) : 1;

    ctx.drawRadialGlow(palm.x, palm.y, orbR * 2.4, rgba(BEAM_VIOLET_RGB, 0.55 * chT * fadeOut), "rgba(0, 0, 0, 0)");
    ctx.drawRadialGlow(palm.x, palm.y, orbR, `rgba(255, 255, 255, ${(0.95 * chT * fadeOut).toFixed(2)})`, rgba(BEAM_VIOLET_RGB, 0));

    // 向掌心汇聚的锐利紫白电弧针（零圆圈气泡）
    for (let i = 0; i < 8; i++) {
      const ang = now * 9.5 + (i / 8) * Math.PI * 2;
      const rIn = orbR * 0.45;
      const rOut = orbR * (1.4 + 0.6 * (1 - chT));
      ctx.drawLine(
        palm.x + Math.cos(ang) * rIn,
        palm.y + Math.sin(ang) * rIn,
        palm.x + Math.cos(ang + 0.18) * rOut,
        palm.y + Math.sin(ang + 0.18) * rOut,
        i % 2 === 0 ? `rgba(255, 255, 255, ${(0.85 * fadeOut).toFixed(2)})` : rgba(BEAM_VIOLET_RGB, 0.88 * fadeOut),
        Math.max(1.0, 1.8 * u),
        "round"
      );
    }
  }

  if (t < fireStart) return;

  // 2. 高压离子对波阶段 (5.10..8.85s)
  let beamEnv = 1;
  if (t < fireStart + 0.22) beamEnv = easeOutCubic((t - fireStart) / 0.22);
  else if (t > fadeStart) beamEnv = Math.max(0, 1 - (t - fadeStart) / (endT - fadeStart));
  if (beamEnv <= 0.01) return;

  const pushBias = 0.78 + 0.10 * Math.max(0, powerDrive) + 0.025 * Math.sin(now * 16);
  const clashX = ZeewhoUtils.lerp(palm.x, shield.x, ZeewhoUtils.clamp(pushBias, 0.55, 0.94));
  const clashY = ZeewhoUtils.lerp(palm.y, shield.y, 0.76);

  const halfBeam = (16 + 8 * Math.max(0, powerDrive) + 1.8 * Math.sin(now * 34)) * u * beamEnv;

  // 电影级纵向多段柔羽渐变等离子光束（彻底消除上下硬边梯形边界）
  drawFeatheredPlasmaBeam(ctx, palm.x, palm.y, clashX, clashY, halfBeam, beamEnv, u);

  // 掌心发射口层次化星芒耀斑 + 聚气电环
  drawBeamStarFlare(ctx, palm.x, palm.y, Math.max(18, halfBeam * 2.2), BEAM_VIOLET_RGB, 0.92 * beamEnv, u, now * 0.6);
  ctx.drawArc(palm.x, palm.y, halfBeam * 1.45, 132, 228, "rgba(232, 185, 255, " + (0.72 * beamEnv).toFixed(2) + ")", Math.max(1.4, 2.2 * u), "round");

  // 两条相位平滑 quadTo 贝塞尔正弦魔贯螺旋光丝（彻底取代尖刺三角折线）
  drawSmoothQuadSpiralWave(ctx, palm.x, palm.y, clashX, clashY, halfBeam * 0.95, 3.6, now * 22, "rgba(255, 245, 255, " + (0.90 * beamEnv).toFixed(2) + ")", Math.max(1.3, 2.1 * u));
  drawSmoothQuadSpiralWave(ctx, palm.x, palm.y, clashX, clashY, halfBeam * 1.18, 2.8, now * 22 + Math.PI * 0.85, rgba(BEAM_VIOLET_RGB, 0.82 * beamEnv), Math.max(1.1, 1.6 * u));

  // 碰撞点凸面能量护盾（面向右侧来袭魔光呈 ")" 型迎击弧，叠加受击星芒耀斑）
  const shieldR = Math.max(22, charH * 0.27 * beamEnv);
  const shieldCx = clashX - shieldR * 0.90;
  ctx.drawArc(shieldCx, clashY, shieldR, -56, 56, rgba(shieldRgb, 0.94 * beamEnv), Math.max(2.6, 4.4 * u), "round");
  ctx.drawArc(shieldCx, clashY, shieldR * 0.88, -50, 50, `rgba(255, 255, 255, ${(0.92 * beamEnv).toFixed(2)})`, Math.max(1.4, 2.2 * u), "round");
  drawBeamStarFlare(ctx, clashX, clashY, Math.max(24, shieldR * 1.05), shieldRgb, 0.95 * beamEnv, u, -now * 0.8);

  for (let i = 0; i < 10; i++) {
    const sideAng = -1.18 + (i / 9) * 2.36 + Math.sin(now * 28 + i) * 0.12;
    const len = (18 + (i % 3) * 14) * u * beamEnv;
    const col = i % 2 === 0 ? rgba(shieldRgb, 0.90 * beamEnv) : `rgba(236, 195, 255, ${(0.88 * beamEnv).toFixed(2)})`;
    ctx.drawLine(clashX, clashY, clashX + Math.cos(sideAng) * len, clashY + Math.sin(sideAng) * len, col, Math.max(1.1, 1.7 * u), "round");
  }
}

function drawFeatheredPlasmaBeam(ctx, x0, y0, x1, y1, halfBeam, env, u) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.max(8, Math.hypot(dx, dy));
  const angDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  const outerPlume = Math.max(14 * u, halfBeam * 1.95);
  const innerPlume = Math.max(6 * u, halfBeam * 0.72);

  ctx.save();
  ctx.translate(x0, y0);
  ctx.rotate(angDeg);

  // 外层大羽化紫罗兰等离子光羽（纵向 7 阶平滑羽化至完全透明）
  ctx.fillLinearGradient(
    -outerPlume * 0.25, -outerPlume, len + outerPlume * 0.5, outerPlume * 2,
    0, -outerPlume, 0, outerPlume,
    [
      "rgba(148, 48, 255, 0)",
      `rgba(168, 66, 255, ${(0.24 * env).toFixed(3)})`,
      `rgba(196, 102, 255, ${(0.62 * env).toFixed(3)})`,
      `rgba(226, 168, 255, ${(0.82 * env).toFixed(3)})`,
      `rgba(196, 102, 255, ${(0.62 * env).toFixed(3)})`,
      `rgba(168, 66, 255, ${(0.24 * env).toFixed(3)})`,
      "rgba(148, 48, 255, 0)"
    ],
    [0, 0.17, 0.35, 0.50, 0.65, 0.83, 1.0],
    outerPlume
  );

  // 内层高亮白热魔光核心光羽（上下羽化消融）
  ctx.fillLinearGradient(
    -innerPlume * 0.15, -innerPlume, len + innerPlume * 0.3, innerPlume * 2,
    0, -innerPlume, 0, innerPlume,
    [
      "rgba(205, 130, 255, 0)",
      `rgba(232, 182, 255, ${(0.76 * env).toFixed(3)})`,
      `rgba(255, 255, 255, ${(0.98 * env).toFixed(3)})`,
      `rgba(232, 182, 255, ${(0.76 * env).toFixed(3)})`,
      "rgba(205, 130, 255, 0)"
    ],
    [0, 0.26, 0.50, 0.74, 1.0],
    innerPlume
  );

  ctx.restore();
}

function drawSmoothQuadSpiralWave(ctx, x0, y0, x1, y1, amp, cycles, phase, color, lw) {
  const halfWaves = Math.max(4, Math.round(cycles * 2));
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;

  ctx.beginPath();
  for (let i = 0; i < halfWaves; i++) {
    const f0 = i / halfWaves;
    const fMid = (i + 0.5) / halfWaves;
    const f1 = (i + 1) / halfWaves;
    const env0 = Math.sin(f0 * Math.PI);
    const envMid = Math.sin(fMid * Math.PI);
    const env1 = Math.sin(f1 * Math.PI);

    const s0 = Math.sin(f0 * halfWaves * Math.PI - phase) * amp * (0.28 + 0.72 * env0);
    const sMid = Math.sin(fMid * halfWaves * Math.PI - phase) * amp * 1.42 * (0.28 + 0.72 * envMid);
    const s1 = Math.sin(f1 * halfWaves * Math.PI - phase) * amp * (0.28 + 0.72 * env1);

    if (i === 0) {
      ctx.moveTo(x0 + dx * f0 + nx * s0, y0 + dy * f0 + ny * s0);
    }
    ctx.quadTo(
      x0 + dx * fMid + nx * sMid,
      y0 + dy * fMid + ny * sMid,
      x0 + dx * f1 + nx * s1,
      y0 + dy * f1 + ny * s1
    );
  }
  ctx.strokePath(color, lw, "round", "round", null);
}

function drawBeamStarFlare(ctx, fx, fy, radius, glowRgb, alpha, u, rotPhase) {
  if (alpha <= 0.02) return;
  // 1. 三层柔羽光学辉光（外彩晕 -> 受击色光冠 -> 内白炽核心，无实体贴纸感）
  ctx.drawRadialGlow(fx, fy, Math.max(18, radius * 2.1), rgba(BEAM_VIOLET_RGB, 0.52 * alpha), "rgba(0, 0, 0, 0)");
  ctx.drawRadialGlow(fx, fy, Math.max(12, radius * 1.25), rgba(glowRgb, 0.48 * alpha), "rgba(0, 0, 0, 0)");
  ctx.drawRadialGlow(fx, fy, Math.max(8, radius * 0.58), `rgba(255, 255, 255, ${(0.92 * alpha).toFixed(2)})`, rgba(BEAM_VIOLET_RGB, 0));

  // 2. 纤细锐利变形镜头十字星芒（极窄凹弧星角，绝无大面积色块遮脸）
  const rMajor = radius * 0.48;
  const rCross = radius * 0.26;
  const cPull = radius * 0.032;
  ctx.beginPath();
  ctx.moveTo(fx, fy - rCross);
  ctx.quadTo(fx + cPull, fy - cPull, fx + rMajor, fy);
  ctx.quadTo(fx + cPull, fy + cPull, fx, fy + rCross);
  ctx.quadTo(fx - cPull, fy + cPull, fx - rMajor, fy);
  ctx.quadTo(fx - cPull, fy - cPull, fx, fy - rCross);
  ctx.closePath();
  ctx.fillPath(`rgba(255, 250, 255, ${(0.82 * alpha).toFixed(2)})`, false);

  // 3. 四道纤细斜向微旋转光学耀斑针线
  for (let k = 0; k < 4; k++) {
    const a = rotPhase + k * (Math.PI * 0.5) + Math.PI * 0.25;
    const rl = radius * (k % 2 === 0 ? 0.62 : 0.46);
    ctx.drawLine(
      fx - Math.cos(a) * rl * 0.22,
      fy - Math.sin(a) * rl * 0.22,
      fx + Math.cos(a) * rl,
      fy + Math.sin(a) * rl,
      rgba(glowRgb, 0.78 * alpha),
      Math.max(0.9, 1.25 * u),
      "round"
    );
  }
}

function drawDirectionalSpeedStreaks(ctx, streaks, clipX, clipW, clipH, clipY, vc) {
  if (!streaks) return;
  const u = vc.u;
  const speedBoost = 0.35 + 0.65 * ZeewhoUtils.clamp(vc.speedKmh / vc.maxScaleKmh, 0, 1);
  for (let i = 0; i < streaks.length; i++) {
    const s = streaks[i];
    const x0 = clipX + s.x * clipW;
    const y0 = clipY + s.y * clipH;
    const len = s.len * speedBoost * u;
    const col = s.kind === 1
      ? rgba(BEAM_VIOLET_RGB, 0.28 * speedBoost)
      : rgba(JADE_RGB, 0.32 * speedBoost);
    ctx.drawLine(x0, y0, x0 + len, y0, col, Math.max(0.9, 1.2 * u), "round");
  }
}

// ============================================================================
// L3A: 现代超跑级冷铂金蓝宝石中置速度表（极细金属光环 + 通透蓝宝石表盘 + 冷白激光指针）
// ============================================================================

function drawSapphirePlatinumDial(ctx, cx, cy, R, d, vc) {
  const u = vc.u;
  const metal = PLATINUM_GOLD;

  // 1. 表壳轻盈投影（仅外缘轻影，保持内腔蓝宝石高通透度，帧内 setShadow #1）
  ctx.save();
  ctx.setShadow(18 * u, "rgba(0, 0, 0, 0.75)", 0, 4 * u);
  ctx.strokeCircle(cx, cy, R * 0.986, "rgba(8, 14, 14, 0.82)", Math.max(4, R * 0.028));
  ctx.clearShadow();
  ctx.restore();

  // 2. 通透暗黑蓝宝石表盘内腔（外周及刻度环约 0.60~0.62、中央读数区约 0.72，兼具锐利对比与魔光透射感）
  const cavityR = R * 0.962;
  ctx.fillCircle(cx, cy, cavityR, "rgba(4, 9, 10, 0.42)");
  ctx.drawRadialGlow(cx, cy, cavityR * 0.90, "rgba(4, 9, 10, 0.52)", "rgba(4, 9, 10, 0.26)");

  // 左上方斜角蓝宝石玻璃极淡反光切面
  ctx.save();
  traceAnnularWedge(ctx, cx, cy, R * 0.25, cavityR, 202, 260);
  ctx.clipPath(false);
  ctx.fillLinearGradient(
    cx - R * 0.9, cy - R * 0.9, R * 1.2, R * 0.8,
    cx - R * 0.68, cy - R * 0.85, cx - R * 0.12, cy - R * 0.25,
    ["rgba(220, 245, 255, 0.055)", "rgba(210, 240, 255, 0.015)", "rgba(255, 255, 255, 0)"],
    [0, 0.5, 1],
    0
  );
  ctx.restore();

  // 3. 冷翠玉青能量速度弧（100 km/h 以上分段优雅染红）
  drawSapphireSpeedArc(ctx, cx, cy, R, vc);

  // 4. 60 道极细发丝银白刻度 + 20 km/h 清晰无衬线刻度字
  drawSapphireScaleTicks(ctx, cx, cy, R, vc);

  // 5. 锐利修长冷白铂金激光指针（帧内 setShadow #2）
  drawPlatinumLaserNeedle(ctx, cx, cy, R, vc);

  // 6. 极细多层冷调香槟铂金倒角光环（0.964R..1.000R，告别老气黄齿轮圈！）
  drawSlimPlatinumBezel(ctx, cx, cy, R, metal, vc);

  // 7. 6 点钟底部开口窗极简暗金「魔」微雕徽标（绝不压 12 点 60 刻度与中央车速）
  const markY = cy + R * 0.72;
  ctx.drawLine(cx - R * 0.13, markY, cx - R * 0.06, markY, rgba(metal.line, 0.34), Math.max(0.8, 0.9 * u), "round");
  ctx.drawLine(cx + R * 0.06, markY, cx + R * 0.13, markY, rgba(metal.line, 0.34), Math.max(0.8, 0.9 * u), "round");
  ctx.drawText("魔", cx, markY, {
    size: Math.max(9.5, Math.round(R * 0.060)),
    font: "system",
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: rgba(metal.bright, 0.48)
  });

  // 8. 中央超净车速 + km/h + 一体化胶囊 (D · SPORT)
  drawDialCentralReadout(ctx, cx, cy, R, vc);
}

function drawSlimPlatinumBezel(ctx, cx, cy, R, metal, vc) {
  const u = vc.u;
  const rOut = R;
  const rIn = R * 0.966;

  // 2.5~3.5px 极细冷调香槟铂金倒角光环
  ctx.save();
  ctx.beginPath();
  ctx.pathArc(cx, cy, rOut, 0, 360, false);
  ctx.pathArc(cx, cy, rIn, 0, 360, true);
  ctx.closePath();
  ctx.clipPath(true);
  ctx.fillLinearGradient(
    cx - rOut, cy - rOut, rOut * 2, rOut * 2,
    cx - rOut * 0.85, cy - rOut * 0.85, cx + rOut * 0.85, cy + rOut * 0.85,
    [
      rgbStr(metal.mid),
      rgbStr(metal.hi),
      rgbStr(metal.bright),
      rgbStr(metal.dark),
      rgbStr(metal.mid),
      rgbStr(metal.hi)
    ],
    [0, 0.18, 0.34, 0.58, 0.82, 1],
    0
  );
  ctx.restore();

  // 极细 1px 暗影内槽 + 冷白左上高光切边
  ctx.strokeCircle(cx, cy, rOut - 0.5, rgba(metal.hi, 0.48), Math.max(0.85, 1.05 * u));
  ctx.strokeCircle(cx, cy, rIn, "rgba(4, 8, 8, 0.86)", Math.max(1.0, 1.3 * u));
  ctx.strokeCircle(cx, cy, rIn - 1.2 * u, rgba(metal.line, 0.26), 0.75);
  ctx.drawArc(cx, cy, rIn - 0.4, 200, 260, rgba(metal.hi, 0.58), Math.max(0.9, 1.1 * u), "round");
}

function drawSapphireSpeedArc(ctx, cx, cy, R, vc) {
  const u = vc.u;
  const trackR = R * 0.904;
  const trackW = Math.max(3.2, R * 0.022);
  const clampedFrac = ZeewhoUtils.clamp(vc.needleFrac, 0, 1.02);
  const needleDeg = DIAL_START_DEG + DIAL_SWEEP_DEG * clampedFrac;
  const redStartDeg = DIAL_START_DEG + DIAL_SWEEP_DEG * vc.redlineFrac;

  // 基底细轨
  ctx.drawArc(cx, cy, trackR, DIAL_START_DEG, DIAL_END_DEG, "rgba(210, 232, 224, 0.09)", trackW, "butt");
  ctx.drawArc(cx, cy, trackR, redStartDeg, DIAL_END_DEG, rgba(REDLINE_RGB, 0.32), trackW, "butt");

  if (!vc.dialSpec.hasValue || clampedFrac <= 0.005) return;

  const baseCol = vc.isFault ? FAULT_RGB : vc.arcStartRgb;
  const redCol = vc.isFault ? FAULT_RGB : REDLINE_RGB;
  const tipCol = vc.isFault
    ? FAULT_RGB
    : mixRgb(vc.arcEndRgb, REDLINE_RGB, vc.redlineMix * 0.85);

  // 18° 平滑拖尾辉光
  const trailSpan = Math.min(28, needleDeg - DIAL_START_DEG);
  if (trailSpan > 0.5) {
    const steps = 14;
    for (let i = 0; i < steps; i++) {
      const a0 = needleDeg - trailSpan * Math.pow(1 - i / steps, 1.4);
      const aAlpha = (0.16 / steps) * (0.4 + 1.1 * (i / steps));
      traceAnnularWedge(ctx, cx, cy, R * 0.78, R * 0.93, a0, needleDeg);
      ctx.fillPath(rgba(tipCol, aAlpha), false);
    }
  }

  // 主体冷翠光弧（0..红线前保持纯粹冷翠，红线区平滑接力炫红！）
  const greenEndDeg = Math.min(needleDeg, redStartDeg - 8);
  if (greenEndDeg > DIAL_START_DEG + 0.5) {
    ctx.drawArc(cx, cy, trackR, DIAL_START_DEG, greenEndDeg, rgba(baseCol, 0.42), trackW * 1.45, "butt");
    ctx.drawArc(cx, cy, trackR, DIAL_START_DEG, greenEndDeg, rgba(baseCol, 0.92), trackW * 0.72, "butt");
  }
  if (needleDeg > redStartDeg - 8) {
    const segStart = Math.max(DIAL_START_DEG, redStartDeg - 8);
    ctx.drawArc(cx, cy, trackR, segStart, needleDeg, rgba(redCol, 0.48), trackW * 1.50, "butt");
    ctx.drawArc(cx, cy, trackR, segStart, needleDeg, rgba(redCol, 0.96), trackW * 0.76, "butt");
  }
  const tipSpan = Math.min(18, needleDeg - DIAL_START_DEG);
  if (tipSpan > 0.5) {
    ctx.drawArc(cx, cy, trackR, needleDeg - tipSpan, needleDeg, rgba(tipCol, 0.96), trackW * 0.84, "round");
  }
}

function drawSapphireScaleTicks(ctx, cx, cy, R, vc) {
  const u = vc.u;
  const spec = vc.dialSpec;
  const needleDeg = DIAL_START_DEG + DIAL_SWEEP_DEG * ZeewhoUtils.clamp(vc.needleFrac, 0, 1.02);
  const totalSubs = spec.majorCount * spec.subPerMajor; // 60+ 细刻度
  const halfSub = Math.round(spec.subPerMajor / 2);

  for (let i = 0; i <= totalSubs; i++) {
    const frac = i / totalSubs;
    const deg = DIAL_START_DEG + DIAL_SWEEP_DEG * frac;
    const rad = degToRad(deg);
    const isMajor = (i % spec.subPerMajor === 0);
    const isMid = !isMajor && (i % halfSub === 0);
    const isRed = frac >= vc.redlineFrac - 0.001;
    const isLit = spec.hasValue && deg <= needleDeg + 0.6;

    const rOut = R * 0.936;
    let rIn, lw, col;
    if (isMajor) {
      rIn = R * 0.858;
      lw = Math.max(1.5, 2.0 * u);
      col = isRed ? (isLit ? "#FF6874" : "#E83848") : (isLit ? "#FFFFFF" : "rgba(232, 240, 238, 0.82)");
    } else if (isMid) {
      rIn = R * 0.884;
      lw = Math.max(1.0, 1.25 * u);
      col = isRed ? "rgba(255, 67, 83, 0.72)" : (isLit ? rgba(vc.arcEndRgb, 0.86) : "rgba(218, 230, 228, 0.45)");
    } else {
      rIn = R * 0.908;
      lw = Math.max(0.65, 0.82 * u);
      col = isRed ? "rgba(255, 67, 83, 0.38)" : (isLit ? rgba(vc.arcStartRgb, 0.56) : "rgba(210, 224, 222, 0.24)");
    }

    ctx.drawLine(
      cx + Math.cos(rad) * rIn,
      cy + Math.sin(rad) * rIn,
      cx + Math.cos(rad) * rOut,
      cy + Math.sin(rad) * rOut,
      col,
      lw,
      "butt"
    );
  }

  // 20 km/h 现代无衬线刻度字
  const numR = R * 0.742;
  const numFs = Math.max(10, Math.round(R * (spec.majorCount >= 8 ? 0.080 : 0.088)));
  const stepDeg = DIAL_SWEEP_DEG / spec.majorCount;
  for (let i = 0; i <= spec.majorCount; i++) {
    const frac = i / spec.majorCount;
    const deg = DIAL_START_DEG + DIAL_SWEEP_DEG * frac;
    const rad = degToRad(deg);
    const isRed = frac >= vc.redlineFrac - 0.001;
    const nearNeedle = spec.hasValue && Math.abs(deg - needleDeg) < stepDeg * 0.72;
    const passed = spec.hasValue && deg <= needleDeg + 1;

    let col = "#9CB2AC";
    if (isRed) col = nearNeedle || passed ? "#FF6874" : "#E4404E";
    else if (nearNeedle) col = "#FFFFFF";
    else if (passed) col = "#E9F4F0";

    ctx.drawText(spec.labels[i], cx + Math.cos(rad) * numR, cy + Math.sin(rad) * numR, {
      size: numFs,
      font: "din",
      weight: nearNeedle || isRed ? "heavy" : "semibold",
      align: "center",
      baseline: "middle",
      color: col,
      monoDigits: true
    });
  }
}

function drawPlatinumLaserNeedle(ctx, cx, cy, R, vc) {
  const u = vc.u;
  const clampedFrac = ZeewhoUtils.clamp(vc.needleFrac, 0, 1.02);
  const needleDeg = DIAL_START_DEG + DIAL_SWEEP_DEG * clampedFrac;
  const glowRgb = vc.isFault ? FAULT_RGB : mixRgb(vc.needleGlowRgb, REDLINE_RGB, vc.redlineMix * 0.80);

  // 峰值速度微标
  const peakClamped = ZeewhoUtils.clamp(vc.peakFrac, 0, 1.02);
  if (vc.dialSpec.hasValue && peakClamped > clampedFrac + 0.025) {
    const peakDeg = DIAL_START_DEG + DIAL_SWEEP_DEG * peakClamped;
    const pFade = ZeewhoUtils.clamp((peakClamped - clampedFrac) * 5.0, 0.25, 0.86);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(peakDeg);
    ctx.drawLine(R * 0.895, 0, R * 0.936, 0, rgba(PLATINUM_GOLD.hi, pFade), Math.max(1.5, 2.2 * u), "round");
    ctx.restore();
  }

  // 锐利修长冷白铂金激光指针（置于外轨 0.79R..0.942R，永不碰 0.742R 数字，帧内 setShadow #2）
  const rTail = R * 0.790;
  const rTip = R * 0.944;
  const baseHalf = Math.max(2.0, R * 0.0125);
  const tipHalf = Math.max(0.45, R * 0.003);

  ctx.save();
  ctx.setAlpha(vc.dialSpec.hasValue ? 1.0 : 0.38);
  ctx.translate(cx, cy);
  ctx.rotate(needleDeg);

  // 极细延伸激光尾迹线（0.56R..0.79R 半透不挡字）
  ctx.fillLinearGradient(
    R * 0.56, -0.7 * u, R * 0.23, 1.4 * u,
    R * 0.56, 0, rTail, 0,
    [rgba(glowRgb, 0), rgba(glowRgb, 0.42)],
    [0, 1],
    0
  );

  ctx.setShadow(10 * u, rgba(glowRgb, 0.85), 0, 0);
  ctx.beginPath();
  ctx.moveTo(rTail - 2 * u, 0);
  ctx.lineTo(rTail + 4 * u, -baseHalf);
  ctx.lineTo(rTip, -tipHalf);
  ctx.lineTo(rTip + 2 * u, 0);
  ctx.lineTo(rTip, tipHalf);
  ctx.lineTo(rTail + 4 * u, baseHalf);
  ctx.closePath();
  ctx.fillPath("#F6FFFC", false);
  ctx.clearShadow();

  ctx.restore();
}

function drawDialCentralReadout(ctx, cx, cy, R, vc) {
  const u = vc.u;

  // 故障 / BMS告警 / 制动 / 定速巡航 / IMU 倾角紧凑顶部提示
  const hw = vc.hw;
  const alertTxt = formatHardwareAlertText(hw, "FAULT · 故障", 14);
  if (alertTxt || vc.isCruise || (hw && hw.isBraking)) {
    const tagTxt = alertTxt || (hw && hw.isBraking ? "BRAKE · 制动" : "CRUISE · 巡航");
    const tagCol = alertTxt ? rgba(FAULT_RGB, vc.faultPulse) : (hw && hw.isBraking ? "#FF9F43" : rgbStr(CRUISE_RGB));
    const ty = cy - R * 0.43;
    const bw = Math.max(72, R * 0.50);
    const bh = Math.max(17, R * 0.115);
    ctx.fillRect(cx - bw * 0.5, ty - bh * 0.5, bw, bh, "rgba(8, 16, 15, 0.84)", bh * 0.5);
    ctx.strokeRect(cx - bw * 0.5, ty - bh * 0.5, bw, bh, tagCol, 1.0, bh * 0.5);
    ctx.drawText(tagTxt, cx, ty, {
      size: Math.max(8.5, Math.round(R * 0.056)), font: "din", weight: "heavy",
      align: "center", baseline: "middle", color: tagCol, maxWidth: bw - 10 * u
    });
  } else if (hw && hw.imuActive && hw.leanDeg != null) {
    const imuBrief = formatHardwareImuSummary(hw);
    const imuTag = imuBrief.leanDirText + " · " + imuBrief.gText;
    ctx.drawText(imuTag, cx, cy - R * 0.43, {
      size: Math.max(8.5, Math.round(R * 0.056)), font: "din", weight: "bold",
      align: "center", baseline: "middle", color: rgba(PLATINUM_GOLD.bright, 0.72), monoDigits: true
    });
  }

  // 超大清晰等宽数字车速（T0 核心，帧内 setShadow #3）
  const maxTextW = R * 1.18;
  let spdFs = Math.round(R * 0.46 * vc.speedFontScale);
  spdFs = ZeewhoUtils.clamp(spdFs, Math.round(R * 0.30), Math.round(R * 0.56));

  const spdY = cy - R * 0.04;
  const spdInt = Math.max(0, Math.round(vc.speedKmh));
  const rawStr = vc.hasSpeed ? String(spdInt) : "--";
  const sampleStr = (vc.hasSpeed && vc.showLeadingZeros && rawStr.length < 3) ? "000" : rawStr;
  const probeW = ctx.measureText(sampleStr, { size: spdFs, font: "din", weight: "heavy", monoDigits: true }).width;
  if (probeW > maxTextW && probeW > 0) {
    spdFs = Math.max(20, Math.floor(spdFs * (maxTextW / probeW)));
  }

  ctx.save();
  ctx.setShadow(14 * u, "rgba(0, 0, 0, 0.88)", 0, 2 * u);
  const batterySpec = vc.hasSpeed ? vc.speedBatteryFill : null;
  if (vc.hasSpeed && vc.showLeadingZeros && spdInt < 100) {
    const padded = ("000" + rawStr).slice(-3);
    const leadCount = 3 - rawStr.length;
    const dStyle = { size: spdFs, font: "din", weight: "heavy", align: "center", baseline: "middle", monoDigits: true };
    const slotW = Math.min(maxTextW / 3, Math.max(ctx.measureText("0", dStyle).width, ctx.measureText("8", dStyle).width));
    const startX = cx - slotW * 1.5;
    for (let i = 0; i < leadCount; i++) {
      ctx.drawText(padded[i], startX + (i + 0.5) * slotW, spdY, {
        size: spdFs, font: "din", weight: "heavy", align: "center", baseline: "middle",
        color: "rgba(235, 242, 240, 0.24)", monoDigits: true, skipBatteryFill: true
      });
    }
    const activeW = (3 - leadCount) * slotW;
    const glyphH = spdFs * 0.72;
    const unfilledCol = batterySpec ? resolveSpeedUnfilledColor("#FFFFFF", batterySpec.fillColor) : "#FFFFFF";
    const drawActiveDigits = function (col) {
      for (let i = leadCount; i < 3; i++) {
        ctx.drawText(padded[i], startX + (i + 0.5) * slotW, spdY, {
          size: spdFs, font: "din", weight: "heavy", align: "center", baseline: "middle",
          color: col, monoDigits: true, skipBatteryFill: true
        });
      }
    };
    paintSpeedBatterySplit(
      ctx,
      {
        x: startX + leadCount * slotW,
        y: spdY - glyphH * 0.5,
        w: activeW,
        h: glyphH,
        padX: Math.max(16, spdFs * 0.35),
        padY: Math.max(6, spdFs * 0.18)
      },
      batterySpec,
      function () { drawActiveDigits(unfilledCol); },
      function (fillColor) { drawActiveDigits(fillColor); }
    );
  } else {
    drawSpeedBatteryText(ctx, rawStr, cx, spdY, {
      size: spdFs, font: "din", weight: "heavy", align: "center", baseline: "middle",
      color: vc.hasSpeed ? "#FFFFFF" : "#62736D", monoDigits: true, maxWidth: maxTextW
    }, batterySpec);
  }
  ctx.clearShadow();
  ctx.restore();

  // km/h
  ctx.drawText("km/h", cx, cy + R * 0.215, {
    size: Math.max(10, Math.round(R * 0.072)),
    font: "din",
    weight: "semibold",
    align: "center",
    baseline: "middle",
    color: rgba(PLATINUM_GOLD.bright, 0.78)
  });

  // 精致一体胶囊：D · SPORT（不切碎）
  const pillY = cy + R * 0.435;
  const gearTxt = vc.validGear || (vc.bleOn ? "--" : "GPS");
  const modeTxt = vc.resolvedMode.hasMode ? vc.resolvedMode.text : "--";
  const capTxt = gearTxt + " · " + modeTxt;
  const capFs = Math.max(10, Math.round(R * 0.070));
  const tw = ctx.measureText(capTxt, { size: capFs, font: "din", weight: "heavy" }).width;
  const dotR = Math.max(2.4, 3.0 * u);
  const pw = Math.min(R * 0.92, tw + dotR * 2 + 24 * u);
  const ph = Math.max(20, Math.round(R * 0.140));
  const px = cx - pw * 0.5;
  const py = pillY - ph * 0.5;

  let dotCol = "#7C918A";
  if (vc.isFault) dotCol = "#FF4353";
  else if (vc.validGear === "R") dotCol = "#FF453A";
  else if (vc.validGear === "P") dotCol = rgbStr(PLATINUM_GOLD.bright);
  else if (vc.validGear === "D") dotCol = "#36F2A2";

  ctx.fillRect(px, py, pw, ph, "rgba(7, 14, 14, 0.80)", ph * 0.5);
  ctx.strokeRect(px, py, pw, ph, rgba(PLATINUM_GOLD.line, 0.44), 0.85, ph * 0.5);
  ctx.fillCircle(px + 10 * u + dotR, pillY, dotR, dotCol);
  ctx.drawText(capTxt, px + 14 * u + dotR * 2, pillY + 0.5, {
    size: capFs,
    font: "din",
    weight: "heavy",
    align: "left",
    baseline: "middle",
    color: "#F4F2EA",
    maxWidth: Math.max(30, pw - (18 * u + dotR * 2))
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

// ============================================================================
// L3B: 无框悬浮烟熏玻璃左右翼 & 导航无损三联坞
// ============================================================================

function drawFramelessSmokedWing(ctx, rect, side, accentRgb, alpha) {
  // 告别四边方框：仅轻柔渐变烟熏底面（向内边缘消隐为 0）+ 顶部 1px 发丝香槟铂金切线光条
  const a = alpha != null ? alpha : 1;
  const x0 = side === "right" ? rect.right : rect.x;
  const x1 = side === "right" ? rect.x : rect.right;
  const r = Math.min(12, Math.min(rect.w, rect.h) * 0.16);

  ctx.fillLinearGradient(
    rect.x, rect.y, rect.w, rect.h,
    x0, rect.y, x1, rect.y,
    [
      `rgba(4, 8, 8, ${(0.82 * a).toFixed(3)})`,
      `rgba(4, 8, 8, ${(0.72 * a).toFixed(3)})`,
      `rgba(4, 8, 8, ${(0.58 * a).toFixed(3)})`,
      `rgba(4, 8, 8, ${(0.46 * a).toFixed(3)})`
    ],
    [0, 0.50, 0.82, 1],
    r
  );

  // 顶部极细 1px 香槟铂金渐隐切线光条（两端淡出到 0，零呆板边框）
  const rim = accentRgb || PLATINUM_GOLD.line;
  ctx.fillLinearGradient(
    rect.x, rect.y, rect.w, 1.15,
    rect.x, rect.y, rect.right, rect.y,
    [rgba(rim, 0), rgba(PLATINUM_GOLD.hi, 0.56 * a), rgba(rim, 0)],
    [0, 0.5, 1],
    0
  );
}

function drawLeftEnergyWing(ctx, rect, d, vc, slideT, alpha) {
  const u = vc.u;
  const trip = (d && d.trip) || {};
  const rimRgb = vc.isLowSoc ? LOW_SOC_RGB : (vc.isCharging ? REGEN_RGB : PLATINUM_GOLD.line);
  drawFramelessSmokedWing(ctx, rect, "left", rimRgb, alpha);

  const padX = Math.round(ZeewhoUtils.clamp(rect.w * 0.068, 8 * u, 16 * u));
  const padY = Math.round(ZeewhoUtils.clamp(rect.h * 0.10, 8 * u, 15 * u));
  const ix = rect.x + padX;
  const iw = Math.max(60, rect.w - padX * 2);
  const ir = rect.x + rect.w - padX;
  const isCompact = rect.w < 210 * u || rect.h < 160 * u;

  const lblFs = Math.max(9.5, Math.round(ZeewhoUtils.clamp(rect.h * 0.084, 9.5 * u, 13 * u)));
  const heroFs = Math.max(20, Math.round(ZeewhoUtils.clamp(Math.min(rect.h * 0.25, iw * 0.19), 20 * u, 38 * u)));
  const unitFs = Math.max(10, Math.round(heroFs * 0.44));
  const subFs = Math.max(10, Math.round(ZeewhoUtils.clamp(rect.h * 0.092, 10 * u, 14 * u)));

  const headY = rect.y + padY + lblFs * 0.5;
  ctx.drawText(vc.isLowSoc ? "低电量" : "剩余电量", ix, headY, {
    size: lblFs, font: "system", weight: "semibold", align: "left", baseline: "middle",
    color: vc.isLowSoc ? rgba(LOW_SOC_RGB, vc.lowPulse) : rgba(PLATINUM_GOLD.bright, 0.86)
  });

  const voltStr = vc.hasVolt ? (vc.voltage.toFixed(1) + " V") : "-- V";
  ctx.drawText(voltStr, ir, headY, {
    size: subFs, font: "din", weight: "bold", align: "right", baseline: "middle",
    color: vc.hasVolt ? "#B7C8C2" : "#62736D", monoDigits: true, maxWidth: iw * 0.48
  });

  // 电量 %（左）+ 预计续航 km（右）
  const midY = rect.y + rect.h * (isCompact ? 0.55 : 0.52);
  const socNum = vc.hasSoc ? String(Math.round(vc.soc)) : "--";
  const socCol = vc.isLowSoc ? rgba(LOW_SOC_RGB, vc.lowPulse) : (vc.isCharging ? "#36F2A2" : (vc.hasSoc ? "#F8FBF9" : "#62736D"));

  const pctStyle = { size: unitFs, font: "din", weight: "bold", align: "left", baseline: "middle", color: "#93AAA3" };
  const pctW = ctx.measureText("%", pctStyle).width;
  const socAvailW = iw * 0.48 - pctW;
  const socNumStyle = { size: heroFs, font: "din", weight: "heavy", align: "left", baseline: "middle", color: socCol, monoDigits: true };
  const socDrawnW = Math.min(socAvailW, ctx.measureText(socNum, socNumStyle).width);
  ctx.drawText(socNum, ix, midY, Object.assign({}, socNumStyle, { maxWidth: socAvailW }));
  ctx.drawText("%", ix + socDrawnW + 2 * u, midY + heroFs * 0.16, pctStyle);

  const hasRange = isFiniteNum(trip.rangeKm);
  const rangeNum = hasRange ? String(Math.round(Number(trip.rangeKm))) : "--";
  const rangeFs = Math.max(16, Math.round(heroFs * (isCompact ? 0.78 : 0.86)));
  const rangeUnitFs = Math.max(9.5, Math.round(rangeFs * 0.48));
  const kmStyle = { size: rangeUnitFs, font: "din", weight: "bold", align: "right", baseline: "middle", color: "#93AAA3" };
  const kmW = ctx.measureText(" km", kmStyle).width;
  const rangeCol = vc.isLowSoc ? rgba(LOW_SOC_RGB, vc.lowPulse) : (hasRange ? "#EAF6F1" : "#62736D");

  const rangeLblTxt = isCompact ? "续航" : "预计续航";
  const rangeLblFs = isCompact ? Math.max(9, Math.round(lblFs * 0.86)) : Math.max(9.5, Math.round(lblFs * 0.88));
  const rangeLblY = Math.max(headY + lblFs * 0.85, midY - rangeFs * 0.56 - 5 * u);
  ctx.drawText(rangeLblTxt, ir, rangeLblY, {
    size: rangeLblFs, font: "system", weight: "semibold", align: "right", baseline: "bottom", color: "#8BA19A"
  });
  ctx.drawText(" km", ir, midY + rangeFs * 0.16, kmStyle);
  ctx.drawText(rangeNum, ir - kmW, midY, {
    size: rangeFs, font: "din", weight: "bold", align: "right", baseline: "middle",
    color: rangeCol, monoDigits: true, maxWidth: Math.max(32, iw * 0.50 - kmW)
  });

  // 10 格精致冷翠进度条
  const barH = Math.max(5.5, Math.round(ZeewhoUtils.clamp(rect.h * 0.064, 5.5 * u, 10 * u)));
  const barY = rect.bottom - padY - barH;
  const segCount = 10;
  const segGap = Math.max(2, Math.round(3.5 * u));
  const segW = Math.max(2, (iw - segGap * (segCount - 1)) / segCount);
  const activeSegs = vc.hasSoc ? (ZeewhoUtils.clamp(vc.soc, 0, 100) / 100) * segCount : 0;

  for (let i = 0; i < segCount; i++) {
    const sx = ix + i * (segW + segGap);
    const fill = vc.hasSoc ? ZeewhoUtils.clamp(activeSegs - i, 0, 1) : 0;
    const isLowSeg = i < 2;
    ctx.fillRect(sx, barY, segW, barH, isLowSeg ? "rgba(110, 26, 34, 0.36)" : "rgba(210, 232, 224, 0.10)", 1.5);
    if (fill > 0.05) {
      const segRgb = vc.isLowSoc ? LOW_SOC_RGB : (vc.isCharging ? REGEN_RGB : JADE_RGB);
      const segA = (0.74 + 0.26 * fill) * (vc.isLowSoc ? vc.lowPulse : (vc.isCharging ? vc.chargePulse : 1.0));
      ctx.fillRect(sx, barY, segW, barH, rgba(segRgb, segA), 1.5);
    }
  }
}

function drawLeftPowerWing(ctx, rect, d, vc, slideT, alpha) {
  const u = vc.u;
  const bat = (d && d.battery) || {};
  const rimRgb = vc.isRegen || vc.isCharging ? REGEN_RGB : PLATINUM_GOLD.line;
  drawFramelessSmokedWing(ctx, rect, "left", rimRgb, alpha);

  const padX = Math.round(ZeewhoUtils.clamp(rect.w * 0.068, 8 * u, 16 * u));
  const padY = Math.round(ZeewhoUtils.clamp(rect.h * 0.10, 8 * u, 15 * u));
  const ix = rect.x + padX;
  const iw = Math.max(60, rect.w - padX * 2);
  const ir = rect.x + rect.w - padX;
  const isCompact = rect.w < 210 * u || rect.h < 160 * u;

  const lblFs = Math.max(9.5, Math.round(ZeewhoUtils.clamp(rect.h * 0.084, 9.5 * u, 13 * u)));
  const heroFs = Math.max(19, Math.round(ZeewhoUtils.clamp(Math.min(rect.h * 0.24, iw * 0.18), 19 * u, 36 * u)));
  const unitFs = Math.max(10, Math.round(heroFs * 0.44));
  const subFs = Math.max(10, Math.round(ZeewhoUtils.clamp(rect.h * 0.088, 10 * u, 13.5 * u)));

  const headY = rect.y + padY + lblFs * 0.5;
  ctx.drawText("实时功率", ix, headY, {
    size: lblFs, font: "system", weight: "semibold", align: "left", baseline: "middle",
    color: rgba(PLATINUM_GOLD.bright, 0.86)
  });

  if (vc.isRegen || vc.isCharging) {
    const tagTxt = vc.isRegen ? "REGEN" : "CHG";
    const lblW = ctx.measureText("实时功率", { size: lblFs, font: "system", weight: "semibold" }).width;
    const tagFs = Math.max(8, Math.round(lblFs * 0.78));
    const tagW = ctx.measureText(tagTxt, { size: tagFs, font: "din", weight: "heavy" }).width + 8 * u;
    const tagH = Math.max(13, lblFs + 2 * u);
    const tx = ix + lblW + 6 * u;
    if (tx + tagW < ir - 36 * u) {
      ctx.fillRect(tx, headY - tagH * 0.5, tagW, tagH, "rgba(54, 242, 162, 0.16)", 3 * u);
      ctx.strokeRect(tx, headY - tagH * 0.5, tagW, tagH, "rgba(54, 242, 162, 0.65)", 0.85, 3 * u);
      ctx.drawText(tagTxt, tx + tagW * 0.5, headY, {
        size: tagFs, font: "din", weight: "heavy", align: "center", baseline: "middle", color: "#36F2A2"
      });
    }
  }

  const effPeakW = resolveEnvelopePeakW(bat, vc);
  const peakParts = effPeakW != null
    ? formatPowerParts(effPeakW, vc.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 })
    : { full: "-- " + (parsePowerUnitMode(vc.powerUnit) === "kw" ? "kW" : "W") };

  if (!isCompact) {
    ctx.drawText((vc.isRegen ? "峰值回充 " : "峰值 ") + peakParts.full, ir, headY, {
      size: Math.max(9.5, Math.round(subFs * 0.92)), font: "din", weight: "bold",
      align: "right", baseline: "middle", color: effPeakW != null ? "#B5C8C2" : "#62736D",
      monoDigits: true, maxWidth: iw * 0.52
    });
  }

  const pwrParts = formatPowerWithHysteresis(vc.hasPower ? vc.powerW : null, vc.powerUnit, vc.powerUseKw);
  let pwrCol = "#62736D";
  if (vc.hasPower) {
    if (vc.isRegen || vc.isCharging) pwrCol = "#36F2A2";
    else if (vc.powerW >= 3800) pwrCol = "#FF4353";
    else pwrCol = "#F8FBF9";
  }

  const midY = rect.y + rect.h * (isCompact ? 0.45 : 0.44);
  const unitStr = " " + pwrParts.unit;
  const uStyle = { size: unitFs, font: "din", weight: "bold", align: "left", baseline: "middle", color: vc.isRegen ? "#36F2A2" : "#93AAA3" };
  const uW = ctx.measureText(unitStr, uStyle).width;
  const numAvailW = Math.max(40, iw - uW - 4 * u);
  const numStyle = { size: heroFs, font: "din", weight: "heavy", align: "left", baseline: "middle", color: pwrCol, monoDigits: true };
  const drawnNumW = Math.min(numAvailW, ctx.measureText(pwrParts.num, numStyle).width);
  ctx.drawText(pwrParts.num, ix, midY, Object.assign({}, numStyle, { maxWidth: numAvailW }));
  ctx.drawText(unitStr, ix + drawnNumW, midY + heroFs * 0.16, uStyle);

  // 双向流光动能尺
  const barH = Math.max(5, Math.round(ZeewhoUtils.clamp(rect.h * 0.056, 5 * u, 8 * u)));
  const barY = isCompact
    ? (rect.bottom - padY - subFs - Math.round(6 * u) - barH)
    : (rect.bottom - padY - barH - Math.round(13 * u));
  const zeroX = ix + iw * 0.30;
  const barR = barH * 0.5;

  if (!isCompact) {
    const scaleFs = Math.max(8.5, Math.round(9.5 * u));
    ctx.drawText("回充", ix, rect.bottom - padY, { size: scaleFs, font: "system", weight: "semibold", align: "left", baseline: "bottom", color: "#5CCFB0" });
    ctx.drawText("0", zeroX, rect.bottom - padY, { size: scaleFs, font: "din", weight: "bold", align: "center", baseline: "bottom", color: rgba(PLATINUM_GOLD.bright, 0.78) });
    ctx.drawText("6kW+", ir, rect.bottom - padY, { size: scaleFs, font: "din", weight: "bold", align: "right", baseline: "bottom", color: "#90A6A0" });
  }

  ctx.fillRect(ix, barY, iw, barH, "rgba(210, 232, 224, 0.10)", barR);

  if (vc.hasPower && vc.powerW > 15) {
    const posRatio = ZeewhoUtils.clamp(vc.powerW / 6200, 0.03, 1);
    const fillW = Math.max(barH, (ix + iw - zeroX - 2) * posRatio);
    ctx.fillLinearGradient(
      zeroX + 2, barY, fillW, barH,
      zeroX + 2, barY, zeroX + 2 + fillW, barY,
      [rgba(JADE_RGB, 0.78), rgba(JADE_TIP_RGB, 0.94), rgba(vc.powerW >= 3800 ? REDLINE_RGB : PLATINUM_GOLD.bright, 0.96)],
      [0, 0.62, 1],
      barR
    );
  } else if (vc.hasPower && vc.powerW < -15 && !vc.isCharging) {
    const regRatio = ZeewhoUtils.clamp(Math.abs(vc.powerW) / 1800, 0.05, 1);
    const fillW = Math.max(barH, (zeroX - ix - 2) * regRatio);
    const fx = zeroX - 2 - fillW;
    ctx.fillLinearGradient(
      fx, barY, fillW, barH,
      fx, barY, zeroX - 2, barY,
      [rgba(JADE_TIP_RGB, 0.96), rgba(REGEN_RGB, 0.85), rgba(JADE_RGB, 0.45)],
      [0, 0.5, 1],
      barR
    );
  }

  ctx.fillCircle(zeroX, barY + barH * 0.5, Math.max(2.4, barH * 0.60), "#060C0B");
  ctx.fillCircle(zeroX, barY + barH * 0.5, Math.max(1.5, barH * 0.36), rgba(PLATINUM_GOLD.hi, 0.94));

  if (isCompact) {
    ctx.drawText((vc.isRegen ? "峰值回充 " : "峰值 ") + peakParts.full, ix, rect.bottom - padY, {
      size: Math.max(9.5, Math.round(subFs * 0.92)), font: "din", weight: "bold",
      align: "left", baseline: "bottom", color: effPeakW != null ? "#B5C8C2" : "#62736D",
      monoDigits: true, maxWidth: iw
    });
  }
}

function drawRightTripWing(ctx, rect, d, vc, alpha) {
  const u = vc.u;
  const trip = (d && d.trip) || {};
  const spd = (d && d.speed) || {};
  drawFramelessSmokedWing(ctx, rect, "right", PLATINUM_GOLD.line, alpha);

  const padX = Math.round(ZeewhoUtils.clamp(rect.w * 0.068, 8 * u, 16 * u));
  const padY = Math.round(ZeewhoUtils.clamp(rect.h * 0.10, 8 * u, 15 * u));
  const ix = rect.x + padX;
  const iw = Math.max(60, rect.w - padX * 2);
  const ir = rect.x + rect.w - padX;

  const lblFs = Math.max(9.5, Math.round(ZeewhoUtils.clamp(rect.h * 0.084, 9.5 * u, 13 * u)));
  const heroFs = Math.max(20, Math.round(ZeewhoUtils.clamp(Math.min(rect.h * 0.25, iw * 0.19), 20 * u, 38 * u)));
  const unitFs = Math.max(10, Math.round(heroFs * 0.44));
  const subFs = Math.max(10, Math.round(ZeewhoUtils.clamp(rect.h * 0.092, 10 * u, 14 * u)));

  const headY = rect.y + padY + lblFs * 0.5;
  ctx.drawText("本次里程", ix, headY, {
    size: lblFs, font: "system", weight: "semibold", align: "left", baseline: "middle",
    color: rgba(PLATINUM_GOLD.bright, 0.86)
  });

  const hasDur = isFiniteNum(trip.durationSec) && Number(trip.durationSec) > 0;
  const durStr = hasDur ? ZeewhoUtils.formatDuration(Number(trip.durationSec)) : "--";
  ctx.drawText("时长 " + durStr, ir, headY, {
    size: subFs, font: "din", weight: "bold", align: "right", baseline: "middle",
    color: hasDur ? "#B7C8C2" : "#62736D", monoDigits: true, maxWidth: iw * 0.52
  });

  const hasDist = isFiniteNum(trip.distanceKm);
  const distStr = hasDist ? Number(trip.distanceKm).toFixed(1) : "--";
  const midY = rect.y + rect.h * 0.40;
  const kmStyle = { size: unitFs, font: "din", weight: "bold", align: "left", baseline: "middle", color: "#93AAA3" };
  const kmW = ctx.measureText(" km", kmStyle).width;
  const numAvailW = Math.max(40, iw - kmW - 4 * u);
  const numStyle = {
    size: heroFs, font: "din", weight: "heavy", align: "left", baseline: "middle",
    color: hasDist ? "#F8FBF9" : "#62736D", monoDigits: true
  };
  const drawnW = Math.min(numAvailW, ctx.measureText(distStr, numStyle).width);
  ctx.drawText(distStr, ix, midY, Object.assign({}, numStyle, { maxWidth: numAvailW }));
  ctx.drawText(" km", ix + drawnW, midY + heroFs * 0.16, kmStyle);

  // 无框均速 / 极速对比行（上收避让比克前伸手臂廊道）
  const botY = rect.y + rect.h * 0.72;
  const divY = botY - subFs * 1.18;
  ctx.fillLinearGradient(
    ix, divY, iw, 0.85,
    ix, divY, ir, divY,
    [rgba(PLATINUM_GOLD.line, 0.04), rgba(PLATINUM_GOLD.line, 0.30), rgba(PLATINUM_GOLD.line, 0.04)],
    [0, 0.5, 1],
    0
  );

  const avgStr = isFiniteNum(spd.avgKmh) ? (Number(spd.avgKmh).toFixed(1) + " km/h") : "--";
  const maxStr = isFiniteNum(spd.maxKmh) ? (Math.round(Number(spd.maxKmh)) + " km/h") : "--";
  ctx.drawText("均速 " + avgStr, ix, botY, {
    size: subFs, font: "din", weight: "bold", align: "left", baseline: "middle",
    color: "#B7C8C2", monoDigits: true, maxWidth: iw * 0.50
  });
  ctx.drawText("极速 " + maxStr, ir, botY, {
    size: subFs, font: "din", weight: "bold", align: "right", baseline: "middle",
    color: rgba(PLATINUM_GOLD.bright, 0.94), monoDigits: true, maxWidth: iw * 0.48
  });
}

function drawRightLowerWing(ctx, rect, d, vc, alpha) {
  const u = vc.u;
  if (vc.showTire) {
    const tire = (d && d.tire) || {};
    const fBar = isFiniteNum(tire.frontBar) ? Number(tire.frontBar) : null;
    const rBar = isFiniteNum(tire.rearBar) ? Number(tire.rearBar) : null;
    const fTemp = isFiniteNum(tire.frontTempC) ? Math.round(Number(tire.frontTempC)) : null;
    const rTemp = isFiniteNum(tire.rearTempC) ? Math.round(Number(tire.rearTempC)) : null;
    const fWarn = fBar != null && (fBar < 1.8 || fBar > 3.2);
    const rWarn = rBar != null && (rBar < 1.8 || rBar > 3.2);
    const anyWarn = fWarn || rWarn;

    drawFramelessSmokedWing(ctx, rect, "right", anyWarn ? FAULT_RGB : PLATINUM_GOLD.line, alpha);

    const padX = Math.round(ZeewhoUtils.clamp(rect.w * 0.068, 8 * u, 16 * u));
    const padY = Math.round(ZeewhoUtils.clamp(rect.h * 0.10, 8 * u, 15 * u));
    const ix = rect.x + padX;
    const iw = Math.max(60, rect.w - padX * 2);

    const lblFs = Math.max(9.5, Math.round(ZeewhoUtils.clamp(rect.h * 0.084, 9.5 * u, 13 * u)));
    const headY = rect.y + padY + lblFs * 0.5;
    ctx.drawText(anyWarn ? "胎压异常" : "双轮胎压", ix, headY, {
      size: lblFs, font: "system", weight: "semibold", align: "left", baseline: "middle",
      color: anyWarn ? rgba(FAULT_RGB, vc.tireWarnPulse) : rgba(PLATINUM_GOLD.bright, 0.88),
      glowColor: anyWarn ? "rgba(4, 8, 8, 0.95)" : "rgba(4, 8, 8, 0.70)"
    });

    const diagTop = headY + lblFs * 0.9 + 6 * u;
    const diagH = Math.max(46, rect.bottom - padY - diagTop);
    const diagW = Math.round(ZeewhoUtils.clamp(iw * 0.20, 22 * u, 34 * u));
    drawMinimalTwoWheelWireframe(ctx, ix + diagW * 0.45, diagTop, diagW, diagH, fWarn, rWarn, fBar != null, rBar != null, vc);

    const textX = ix + diagW + Math.round(8 * u);
    const textMaxW = Math.max(48, (rect.x + rect.w - padX) - textX);
    const valFs = Math.max(14, Math.round(ZeewhoUtils.clamp(rect.h * 0.135, 14 * u, 22 * u)));
    const subFs = Math.max(9.5, Math.round(valFs * 0.58));

    drawTireMetricLine(ctx, textX, diagTop + diagH * 0.26, textMaxW, "前", fBar, fTemp, fWarn, valFs, subFs, vc);
    drawTireMetricLine(ctx, textX, diagTop + diagH * 0.76, textMaxW, "后", rBar, rTemp, rWarn, valFs, subFs, vc);
  } else {
    const drv = (d && d.drive) || {};
    const bat = (d && d.battery) || {};
    drawFramelessSmokedWing(ctx, rect, "right", PLATINUM_GOLD.line, alpha);

    const padX = Math.round(ZeewhoUtils.clamp(rect.w * 0.068, 8 * u, 16 * u));
    const padY = Math.round(ZeewhoUtils.clamp(rect.h * 0.10, 8 * u, 15 * u));
    const ix = rect.x + padX;
    const ir = rect.x + rect.w - padX;
    const iw = Math.max(60, rect.w - padX * 2);

    const lblFs = Math.max(9.5, Math.round(ZeewhoUtils.clamp(rect.h * 0.084, 9.5 * u, 13 * u)));
    const headY = rect.y + padY + lblFs * 0.5;
    ctx.drawText("电驱热况", ix, headY, {
      size: lblFs, font: "system", weight: "semibold", align: "left", baseline: "middle",
      color: rgba(PLATINUM_GOLD.bright, 0.86)
    });

    const hw = vc.hw;
    const rowFs = Math.max(12.5, Math.round(ZeewhoUtils.clamp(rect.h * 0.115, 12.5 * u, 18 * u)));
    const motStr = isFiniteNum(drv.motorTempC) ? (Math.round(Number(drv.motorTempC)) + "°C") : "--";
    const ctrlStr = isFiniteNum(drv.controllerTempC) ? (Math.round(Number(drv.controllerTempC)) + "°C") : "--";
    const batStr = hw && hw.mosTempC != null
      ? (Math.round(hw.mosTempC) + "°C")
      : (isFiniteNum(bat.tempC) ? (Math.round(Number(bat.tempC)) + "°C") : "--");
    const batLbl = hw && hw.mosTempC != null ? "MOS " : "电池 ";
    const rpmStr = hw && hw.phaseCurrentA != null
      ? ("相 " + Math.round(hw.phaseCurrentA) + "A")
      : (isFiniteNum(drv.rpm) ? (Math.round(Number(drv.rpm)) + " rpm") : "--");

    const r1Y = rect.y + rect.h * 0.46;
    const r2Y = rect.y + rect.h * 0.76;
    ctx.drawText("电机 " + motStr, ix, r1Y, { size: rowFs, font: "din", weight: "bold", align: "left", baseline: "middle", color: "#EDF4F2", monoDigits: true, maxWidth: iw * 0.50 });
    ctx.drawText("电控 " + ctrlStr, ir, r1Y, { size: rowFs, font: "din", weight: "bold", align: "right", baseline: "middle", color: "#C6D5D0", monoDigits: true, maxWidth: iw * 0.48 });
    ctx.drawText(batLbl + batStr, ix, r2Y, { size: rowFs, font: "din", weight: "bold", align: "left", baseline: "middle", color: "#C6D5D0", monoDigits: true, maxWidth: iw * 0.48 });
    ctx.drawText(rpmStr, ir, r2Y, { size: rowFs, font: "din", weight: "bold", align: "right", baseline: "middle", color: rgba(PLATINUM_GOLD.bright, 0.90), monoDigits: true, maxWidth: iw * 0.50 });
  }
}

function drawMinimalTwoWheelWireframe(ctx, cx, y, w, h, fWarn, rWarn, hasF, hasR, vc) {
  const u = vc.u;
  const wheelW = Math.max(5.5, Math.round(w * 0.34));
  const wheelH = Math.max(12, Math.round(h * 0.34));
  const topY = y + Math.round(h * 0.04);
  const botY = y + h - wheelH - Math.round(h * 0.04);

  ctx.drawLine(cx, topY + wheelH, cx, botY, rgba(PLATINUM_GOLD.line, 0.48), Math.max(1.0, 1.3 * u), "round");
  const barY = topY + wheelH * 0.65;
  ctx.drawLine(cx - wheelW * 1.15, barY, cx + wheelW * 1.15, barY, rgba(PLATINUM_GOLD.bright, 0.45), 1.1, "round");

  const fCol = fWarn ? rgba(FAULT_RGB, vc.tireWarnPulse) : (hasF ? "#36F2A2" : "#51645E");
  const rCol = rWarn ? rgba(FAULT_RGB, vc.tireWarnPulse) : (hasR ? "#36F2A2" : "#51645E");

  ctx.strokeRect(cx - wheelW * 0.5, topY, wheelW, wheelH, fCol, 1.25, wheelW * 0.45);
  ctx.strokeRect(cx - wheelW * 0.5, botY, wheelW, wheelH, rCol, 1.25, wheelW * 0.45);
}

function drawTireMetricLine(ctx, x, y, maxW, tag, bar, tempC, isWarn, valFs, subFs, vc) {
  const u = vc.u;
  const tagW = Math.round(valFs * 1.15);
  ctx.drawText(tag, x, y, {
    size: Math.round(valFs * 0.68), font: "system", weight: "semibold", align: "left", baseline: "middle",
    color: isWarn ? rgba(FAULT_RGB, vc.tireWarnPulse) : "#8DA29C"
  });

  const barStr = bar != null ? bar.toFixed(1) : "--";
  const valCol = isWarn ? rgba(FAULT_RGB, vc.tireWarnPulse) : (bar != null ? "#F5FAF8" : "#62736D");
  const mainStyle = { size: valFs, font: "din", weight: "heavy", align: "left", baseline: "middle", color: valCol, monoDigits: true };
  const mainW = ctx.measureText(barStr, mainStyle).width;
  ctx.drawText(barStr, x + tagW, y, mainStyle);

  const showTemp = tempC != null && maxW > 105 * u;
  const suffix = showTemp ? (" bar · " + tempC + "°C") : " bar";
  ctx.drawText(suffix, x + tagW + mainW, y + valFs * 0.08, {
    size: subFs, font: "din", weight: "bold", align: "left", baseline: "middle",
    color: isWarn ? rgba(FAULT_RGB, 0.88 * vc.tireWarnPulse) : "#8CA19B",
    monoDigits: true,
    maxWidth: Math.max(20, maxW - tagW - mainW)
  });
}

function drawNavDockSummaryWing(ctx, rect, d, vc, alpha) {
  const u = vc.u;
  const trip = (d && d.trip) || {};
  const spd = (d && d.speed) || {};
  const tire = (d && d.tire) || {};
  const fBar = isFiniteNum(tire.frontBar) ? Number(tire.frontBar) : null;
  const rBar = isFiniteNum(tire.rearBar) ? Number(tire.rearBar) : null;
  const fWarn = fBar != null && (fBar < 1.8 || fBar > 3.2);
  const rWarn = rBar != null && (rBar < 1.8 || rBar > 3.2);
  const anyWarn = vc.showTire && (fWarn || rWarn);

  drawFramelessSmokedWing(ctx, rect, "left", anyWarn ? FAULT_RGB : PLATINUM_GOLD.line, alpha);

  const padX = Math.round(ZeewhoUtils.clamp(rect.w * 0.068, 8 * u, 16 * u));
  const padY = Math.round(ZeewhoUtils.clamp(rect.h * 0.10, 8 * u, 14 * u));
  const ix = rect.x + padX;
  const ir = rect.x + rect.w - padX;
  const iw = Math.max(60, rect.w - padX * 2);

  const lblFs = Math.max(9.5, Math.round(ZeewhoUtils.clamp(rect.h * 0.086, 9.5 * u, 12.5 * u)));
  const headY = rect.y + padY + lblFs * 0.5;

  ctx.drawText(anyWarn ? "胎压异常" : "本次行程", ix, headY, {
    size: lblFs, font: "system", weight: "semibold", align: "left", baseline: "middle",
    color: anyWarn ? rgba(FAULT_RGB, vc.tireWarnPulse) : rgba(PLATINUM_GOLD.bright, 0.86)
  });

  const durStr = (isFiniteNum(trip.durationSec) && Number(trip.durationSec) > 0)
    ? ZeewhoUtils.formatDuration(Number(trip.durationSec))
    : "--";
  ctx.drawText(durStr, ir, headY, {
    size: Math.max(9.5, Math.round(lblFs * 0.95)), font: "din", weight: "bold",
    align: "right", baseline: "middle", color: "#9FB3AD", monoDigits: true
  });

  const midY = rect.y + rect.h * 0.43;
  const distFs = Math.max(16, Math.round(ZeewhoUtils.clamp(rect.h * 0.19, 16 * u, 26 * u)));
  const distStr = isFiniteNum(trip.distanceKm) ? (Number(trip.distanceKm).toFixed(1) + " km") : "-- km";
  ctx.drawText(distStr, ix, midY, {
    size: distFs, font: "din", weight: "heavy", align: "left", baseline: "middle",
    color: isFiniteNum(trip.distanceKm) ? "#F7FBF9" : "#62736D", monoDigits: true, maxWidth: iw * 0.62
  });

  const avgStr = isFiniteNum(spd.avgKmh) ? ("均 " + Math.round(Number(spd.avgKmh))) : "均 --";
  ctx.drawText(avgStr, ir, midY, {
    size: Math.max(10, Math.round(distFs * 0.56)), font: "din", weight: "bold",
    align: "right", baseline: "middle", color: "#9FB3AD", monoDigits: true, maxWidth: iw * 0.36
  });

  const chipH = Math.max(22, Math.round(ZeewhoUtils.clamp(rect.h * 0.25, 22 * u, 32 * u)));
  const chipY = rect.bottom - padY - chipH;
  if (vc.showTire) {
    const gap = Math.max(5, Math.round(6 * u));
    const chipW = (iw - gap) * 0.5;
    drawNavCompactTireChip(ctx, ix, chipY, chipW, chipH, "前", fBar, fWarn, vc);
    drawNavCompactTireChip(ctx, ix + chipW + gap, chipY, chipW, chipH, "后", rBar, rWarn, vc);
  } else {
    const maxStr = isFiniteNum(spd.maxKmh) ? (Math.round(Number(spd.maxKmh)) + " km/h") : "--";
    ctx.drawText("极速 " + maxStr, ix, chipY + chipH * 0.5, {
      size: Math.max(11, Math.round(lblFs * 1.1)), font: "din", weight: "bold",
      align: "left", baseline: "middle", color: rgba(PLATINUM_GOLD.bright, 0.90), monoDigits: true, maxWidth: iw
    });
  }
}

function drawNavCompactTireChip(ctx, x, y, w, h, tag, bar, isWarn, vc) {
  const r = Math.min(7, h * 0.28);
  const bg = isWarn ? rgba(FAULT_RGB, 0.22 * vc.tireWarnPulse) : "rgba(10, 20, 19, 0.66)";
  const bd = isWarn ? rgba(FAULT_RGB, 0.85 * vc.tireWarnPulse) : rgba(PLATINUM_GOLD.line, 0.30);
  ctx.fillRect(x, y, w, h, bg, r);
  ctx.strokeRect(x, y, w, h, bd, 0.8, r);

  const cy = y + h * 0.5;
  const fs = Math.max(10.5, Math.round(h * 0.46));
  const valStr = bar != null ? bar.toFixed(1) : "--";
  const txt = tag + " " + valStr + (w > 84 * vc.u ? " bar" : "");
  ctx.drawText(txt, x + w * 0.5, cy, {
    size: fs, font: "din", weight: "bold", align: "center", baseline: "middle",
    color: isWarn ? rgba(FAULT_RGB, vc.tireWarnPulse) : (bar != null ? "#EDF5F2" : "#62736D"),
    monoDigits: true, maxWidth: Math.max(24, w - 6)
  });
}

function drawNavSplitViewport(ctx, navRect, d, navAlpha, vc) {
  const u = vc.u;
  const navR = Math.round(14 * u);

  ctx.save();
  ctx.setAlpha(navAlpha);
  ctx.fillRect(navRect.x, navRect.y, navRect.w, navRect.h, "#050B0B", navR);
  ctx.restore();

  if (vc.navActive) {
    ctx.drawNavViewport(navRect.x, navRect.y, navRect.w, navRect.h, {
      style: "seamless",
      accentColor: vc.palette.accentHex,
      bgColor: "#050B0B",
      radius: navR,
      alpha: navAlpha
    });
  }

  ctx.save();
  ctx.setAlpha(navAlpha);
  ctx.strokeRect(navRect.x, navRect.y, navRect.w, navRect.h, rgba(PLATINUM_GOLD.line, 0.46), 0.9, navR);
  const insetX = Math.min(navR * 0.9, navRect.w * 0.14);
  ctx.fillLinearGradient(
    navRect.x + insetX, navRect.y, Math.max(20, navRect.w - insetX * 2), 1.25,
    navRect.x + insetX, navRect.y, navRect.right - insetX, navRect.y,
    [rgba(PLATINUM_GOLD.line, 0.04), rgba(PLATINUM_GOLD.hi, 0.72), rgba(PLATINUM_GOLD.line, 0.04)],
    [0, 0.5, 1],
    0.5
  );
  ctx.restore();
}

function resolveEnvelopePeakW(bat, vc) {
  if (!vc.bleOn) return null;
  const b = bat || {};
  if (vc.isRegen) {
    const rawPeak = isFiniteNum(b.peakRegenW) && Number(b.peakRegenW) < 0 ? Number(b.peakRegenW) : null;
    const liveNeg = vc.hasPower ? Math.min(vc.rawPowerW, vc.powerW) : null;
    if (rawPeak != null && liveNeg != null) return Math.min(rawPeak, liveNeg);
    return rawPeak != null ? rawPeak : (liveNeg != null && liveNeg < -15 ? liveNeg : null);
  }
  const rawPeak = isFiniteNum(b.peakPowerW) && Number(b.peakPowerW) > 0 ? Number(b.peakPowerW) : null;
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
// L3C: T2 顶部状态眉栏 & T3 底部车况通栏
// ============================================================================

function drawTopStatusBar(ctx, bar, d, vc) {
  const u = vc.u;
  const cy = bar.y + bar.h * 0.5;
  const fs = Math.max(10, Math.round(ZeewhoUtils.clamp(bar.h * 0.36 * vc.barFontScale, 10 * u, 22 * u)));
  const subFs = Math.max(9.5, Math.round(fs * 0.84));

  ctx.fillLinearGradient(
    bar.x, bar.bottom - 1, bar.w, 1,
    bar.x, bar.bottom, bar.right, bar.bottom,
    [rgba(PLATINUM_GOLD.line, 0), rgba(PLATINUM_GOLD.line, 0.32), rgba(PLATINUM_GOLD.hi, 0.44), rgba(PLATINUM_GOLD.line, 0.32), rgba(PLATINUM_GOLD.line, 0)],
    [0, 0.2, 0.5, 0.8, 1],
    0
  );

  let curX = bar.x + Math.round(2 * u);
  const srcRaw = d && d.speed && d.speed.source ? String(d.speed.source).toUpperCase() : "NONE";
  drawSignalEmblem(ctx, curX + 7 * u, cy, 6.5 * u, vc.bleOn, srcRaw);
  curX += Math.round(18 * u);

  const hw = vc.hw;
  const connTxt = vc.bleOn ? formatHardwareSourceLabel(hw, 2) : (srcRaw === "GPS" ? "GPS" : "OFFLINE");
  const connCol = vc.bleOn ? "#36F2A2" : (srcRaw === "GPS" ? "#66BFFF" : "#778880");
  const connStyle = { size: subFs, font: "din", weight: "bold", align: "left", baseline: "middle", color: connCol };
  ctx.drawText(connTxt, curX, cy, connStyle);
  curX += ctx.measureText(connTxt, connStyle).width + Math.round(7 * u);

  const vehName = d && d.device && d.device.vehicleName ? String(d.device.vehicleName) : "";
  const srcTag = srcRaw === "VEHICLE" ? "VEH" : (srcRaw === "GPS" ? "GPS" : "--");
  const metaTxt = vc.bleOn
    ? (vehName ? (vehName + " · " + srcTag) : srcTag)
    : (vehName ? vehName : (srcRaw === "GPS" ? "纯GPS测速" : "--"));
  const leftMaxW = Math.max(36, bar.w * 0.30 - (curX - bar.x));
  ctx.drawText(metaTxt, curX, cy, {
    size: subFs, font: "din", weight: "semibold", align: "left", baseline: "middle",
    color: "#8EA49E", maxWidth: leftMaxW
  });

  const hhmm = d && d.time && d.time.hhmm ? String(d.time.hhmm) : "--:--";
  const dateTxt = d && d.time && d.time.dateText ? String(d.time.dateText) : "";
  const weekday = d && d.time && d.time.weekday ? String(d.time.weekday) : "";
  const dateFull = [dateTxt, weekday].filter(Boolean).join(" ");

  const clkStyle = { size: Math.round(fs * 1.12), font: "din", weight: "heavy", align: "left", baseline: "middle", color: "#F6F4EE", monoDigits: true };
  const dtStyle = { size: subFs, font: "system", weight: "semibold", align: "left", baseline: "middle", color: "#9CB2AC", monoDigits: true };
  const clkW = ctx.measureText(hhmm, clkStyle).width;
  const dtW = dateFull ? ctx.measureText(dateFull, dtStyle).width : 0;
  const sepW = dateFull ? Math.round(14 * u) : 0;
  const totalMidW = clkW + sepW + dtW;
  const midStartX = bar.x + (bar.w - totalMidW) * 0.5;

  ctx.drawText(hhmm, midStartX, cy, clkStyle);
  if (dateFull) {
    const divX = midStartX + clkW + sepW * 0.5;
    ctx.drawLine(divX, cy - fs * 0.34, divX, cy + fs * 0.34, rgba(PLATINUM_GOLD.line, 0.36), 1, "round");
    ctx.drawText(dateFull, midStartX + clkW + sepW, cy + 0.5, dtStyle);
  }

  const dev = (d && d.device) || {};
  const hasPhone = isFiniteNum(dev.phoneBatteryPct);
  const phonePct = hasPhone ? Math.round(ZeewhoUtils.clamp(Number(dev.phoneBatteryPct), 0, 100)) : null;
  const phoneTxt = phonePct != null ? (phonePct + "%") : "--%";
  const phoneCol = hasPhone && phonePct <= 20 ? "#FF453A" : "#D9E4E0";
  const pStyle = { size: subFs, font: "din", weight: "bold", align: "right", baseline: "middle", color: phoneCol, monoDigits: true };
  ctx.drawText(phoneTxt, bar.right - 2 * u, cy, pStyle);
  const pTxtW = ctx.measureText(phoneTxt, pStyle).width;

  const batW = Math.round(20 * u);
  const batH = Math.round(10.5 * u);
  const batX = bar.right - 2 * u - pTxtW - Math.round(7 * u) - batW;
  drawPhoneBatteryIcon(ctx, batX, cy - batH * 0.5, batW, batH, phonePct, Boolean(dev.phoneCharging), u);

  const pills = [];
  const topAlertTxt = formatHardwareAlertText(hw, "故障告警", 10);
  if (topAlertTxt) pills.push({ label: topAlertTxt, col: "#FF4353", alpha: vc.faultPulse });
  if (hw && hw.anyLock && vc.rawSpeed < 0.5 && pills.length < 2) pills.push({ label: hw.lockText, col: "#D9E4E0", alpha: 0.95 });
  if (vc.isCruise && pills.length < 2) pills.push({ label: "定速巡航", col: "#46E8C8", alpha: 1.0 });
  if (vc.isLowSoc && pills.length < 2) pills.push({ label: "低电量", col: "#FF453A", alpha: vc.lowPulse });

  if (pills.length > 0) {
    const pFs = Math.max(9.5, Math.round(subFs * 0.86));
    const ph = Math.max(17, bar.h * 0.52);
    const gap = Math.round(6 * u);
    const minLimit = midStartX + totalMidW + Math.round(10 * u);
    let cursorR = batX - Math.round(9 * u);
    for (let i = 0; i < pills.length; i++) {
      const p = pills[i];
      const pw = Math.round(ctx.measureText(p.label, { size: pFs, font: "system", weight: "bold" }).width + 13 * u);
      const px = cursorR - pw;
      if (px < minLimit) break;
      ctx.save();
      ctx.setAlpha(p.alpha);
      ctx.fillRect(px, cy - ph * 0.5, pw, ph, "rgba(8, 14, 14, 0.88)", ph * 0.5);
      ctx.strokeRect(px, cy - ph * 0.5, pw, ph, p.col, 1.0, ph * 0.5);
      ctx.drawText(p.label, px + pw * 0.5, cy, { size: pFs, font: "system", weight: "bold", align: "center", baseline: "middle", color: p.col });
      ctx.restore();
      cursorR = px - gap;
    }
  }
}

function drawSignalEmblem(ctx, cx, cy, r, bleOn, srcUpper) {
  const col = bleOn ? "#36F2A2" : (srcUpper === "GPS" ? "#66BFFF" : "#62736D");
  ctx.fillCircle(cx, cy, Math.max(2.0, r * 0.34), col);
  if (bleOn) {
    ctx.drawArc(cx, cy, r * 0.68, -46, 46, "rgba(54, 242, 162, 0.72)", 1.2, "round");
    ctx.drawArc(cx, cy, r * 1.02, -40, 40, "rgba(54, 242, 162, 0.38)", 1.0, "round");
  } else if (srcUpper === "GPS") {
    ctx.strokeCircle(cx, cy, r * 0.80, "rgba(102, 191, 255, 0.72)", 1.1);
  } else {
    ctx.strokeCircle(cx, cy, r * 0.72, "rgba(98, 115, 109, 0.45)", 1.0);
  }
}

function drawPhoneBatteryIcon(ctx, x, y, w, h, pct, charging, u) {
  const rad = Math.max(1.8, 2.2 * u);
  const bodyW = w - Math.max(2.4, 3 * u);
  const tipW = Math.max(2, 2.4 * u);
  const tipH = Math.max(4, h * 0.46);
  const low = pct != null && pct <= 20;
  const strokeCol = low ? "#FF453A" : "rgba(217, 228, 224, 0.74)";

  ctx.strokeRect(x, y, bodyW, h, strokeCol, 1.05, rad);
  ctx.fillRect(x + bodyW + 0.8, y + (h - tipH) * 0.5, tipW, tipH, strokeCol, 1);

  if (pct != null && pct > 0) {
    const pad = 1.8;
    const fillW = Math.max(1.5, Math.max(1, bodyW - pad * 2) * (pct / 100));
    const fillCol = low ? "#FF453A" : (charging ? "#36F2A2" : "#E6EFEA");
    ctx.fillRect(x + pad, y + pad, fillW, Math.max(1, h - pad * 2), fillCol, Math.max(1, rad - 1));
  }

  if (charging) {
    const mx = x + bodyW * 0.5;
    const my = y + h * 0.5;
    ctx.beginPath();
    ctx.moveTo(mx + 1.1 * u, y + 1.5);
    ctx.lineTo(mx - 2.0 * u, my + 0.4);
    ctx.lineTo(mx + 0.3 * u, my + 0.4);
    ctx.lineTo(mx - 1.1 * u, y + h - 1.5);
    ctx.strokePath("#050D0B", Math.max(1.1, 1.3 * u), "round", "round", null);
  }
}

function drawBottomHealthBar(ctx, bar, d, badgeReserveW, vc) {
  const u = vc.u;
  const cy = bar.y + bar.h * 0.54;
  const usableW = Math.max(200, bar.w - badgeReserveW);
  const fs = Math.max(10, Math.round(ZeewhoUtils.clamp(bar.h * 0.36 * vc.barFontScale, 10 * u, 21 * u)));
  const lblFs = Math.max(9, Math.round(fs * 0.84));

  ctx.fillLinearGradient(
    bar.x, bar.y, bar.w, 1,
    bar.x, bar.y, bar.right, bar.y,
    [rgba(PLATINUM_GOLD.line, 0), rgba(PLATINUM_GOLD.line, 0.32), rgba(PLATINUM_GOLD.hi, 0.44), rgba(PLATINUM_GOLD.line, 0.32), rgba(PLATINUM_GOLD.line, 0)],
    [0, 0.2, 0.5, 0.8, 1],
    0
  );

  const trip = (d && d.trip) || {};
  const drv = (d && d.drive) || {};
  const bat = (d && d.battery) || {};
  const gps = (d && d.gps) || {};

  const hasOdo = isFiniteNum(trip.odometerKm);
  const odoVal = hasOdo ? (Math.round(Number(trip.odometerKm)) + " km") : "-- km";

  const hw = vc.hw;
  const hasMot = isFiniteNum(drv.motorTempC);
  const hasBat = isFiniteNum(bat.tempC);
  const hasMos = Boolean(hw && hw.mosTempC != null);
  const motStr = hasMot ? (Math.round(Number(drv.motorTempC)) + "°") : "--°";
  const batStr = hasBat ? (Math.round(Number(bat.tempC)) + "°") : "--°";
  const tempWarn = (hasMot && Number(drv.motorTempC) >= 75) || (hasBat && Number(bat.tempC) >= 50) || (hasMos && hw.mosTempC >= 65);
  const tempVal = hasMos ? (motStr + "/" + batStr + "/" + Math.round(hw.mosTempC) + "°") : (motStr + " / " + batStr);

  const vdiff = resolveVdiffStatus(bat.vdiffV);
  const bmsAlarm = Boolean(hw && hw.bmsAlarm);
  const vdiffVal = bmsAlarm ? "BMS 告警" : (vdiff ? vdiff.text : "-- mV");
  const vdiffCol = bmsAlarm ? "#FF4353" : (vdiff ? vdiff.color : "#62736D");

  const hasHead = isFiniteNum(gps.headingDeg);
  const headDeg = hasHead ? Math.round(((Number(gps.headingDeg) % 360) + 360) % 360) : null;
  const headVal = headDeg != null ? (formatCompassDirection(headDeg, "zh") + " " + headDeg + "°") : "--";

  const items = [
    { label: "总里程", val: odoVal, col: hasOdo ? "#E4EEEB" : "#62736D" },
    { label: "电机/电池", val: tempVal, col: tempWarn ? "#FF8A3D" : ((hasMot || hasBat) ? "#CFDCD8" : "#62736D") },
    { label: "电芯压差", val: vdiffVal, col: vdiffCol },
    { label: "航向", val: headVal, col: hasHead ? "#CFDCD8" : "#62736D" }
  ];

  const slotW = usableW / items.length;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const slotX = bar.x + slotW * i;
    const align = i === 0 ? "left" : (i === items.length - 1 ? "right" : "center");

    const lblStyle = { size: lblFs, font: "system", weight: "semibold", align: "left", baseline: "middle", color: "#80948E" };
    const valStyle = { size: fs, font: "din", weight: "bold", align: "left", baseline: "middle", color: it.col, monoDigits: true };
    const lblW = ctx.measureText(it.label, lblStyle).width;
    const valW = ctx.measureText(it.val, valStyle).width;
    const gap = Math.round(6 * u);
    const maxContent = Math.max(56, slotW - 10 * u);
    const totalW = Math.min(maxContent, lblW + gap + valW);

    let startX;
    if (align === "left") startX = slotX + 2 * u;
    else if (align === "right") startX = slotX + slotW - totalW - 2 * u;
    else startX = slotX + (slotW - totalW) * 0.5;

    ctx.drawText(it.label, startX, cy, lblStyle);
    ctx.drawText(it.val, startX + lblW + gap, cy, Object.assign({}, valStyle, {
      maxWidth: Math.max(24, maxContent - lblW - gap)
    }));

    if (i > 0) {
      ctx.drawLine(slotX, cy - fs * 0.34, slotX, cy + fs * 0.34, rgba(PLATINUM_GOLD.line, 0.24), 1, "round");
    }
  }
}

function drawCompactHiddenBarOverlay(ctx, safe, padX, d, vc) {
  const u = vc.u;
  const fs = Math.max(11, Math.round(13 * u));
  const y = safe.y + Math.round(14 * u);
  const hhmm = d && d.time && d.time.hhmm ? String(d.time.hhmm) : "--:--";
  const dev = (d && d.device) || {};
  const hasPhone = isFiniteNum(dev.phoneBatteryPct);
  const rightStr = (vc.bleOn ? "BLE" : "GPS") + " · " + (hasPhone ? (Math.round(Number(dev.phoneBatteryPct)) + "%") : "--%");

  ctx.save();
  ctx.setAlpha(0.78);
  ctx.drawText(hhmm, safe.x + padX, y, {
    size: fs, font: "din", weight: "bold", align: "left", baseline: "middle", color: "#EDF4F2", monoDigits: true
  });
  ctx.drawText(rightStr, safe.right - padX, y, {
    size: Math.round(fs * 0.92), font: "din", weight: "bold", align: "right", baseline: "middle", color: "#9FB2AC", monoDigits: true
  });
  ctx.restore();

  if (vc.isFault || vc.isLowSoc) {
    const warnTxt = vc.isFault ? "故障告警" : "低电量";
    const warnAlpha = vc.isFault ? vc.faultPulse : vc.lowPulse;
    const pFs = Math.max(10, Math.round(11.5 * u));
    const pw = Math.round(ctx.measureText(warnTxt, { size: pFs, font: "system", weight: "bold" }).width + 16 * u);
    const ph = Math.max(18, Math.round(22 * u));
    const rightW = ctx.measureText(rightStr, { size: Math.round(fs * 0.92), font: "din", weight: "bold", monoDigits: true }).width;
    const px = safe.right - padX - rightW - Math.round(10 * u) - pw;
    if (px > safe.x + padX + 54 * u) {
      ctx.save();
      ctx.setAlpha(warnAlpha);
      ctx.fillRect(px, y - ph * 0.5, pw, ph, "rgba(24, 12, 14, 0.88)", ph * 0.5);
      ctx.strokeRect(px, y - ph * 0.5, pw, ph, "#FF453A", 1.0, ph * 0.5);
      ctx.drawText(warnTxt, px + pw * 0.5, y, {
        size: pFs, font: "system", weight: "bold", align: "center", baseline: "middle", color: "#FF453A"
      });
      ctx.restore();
    }
  }
}

// ============================================================================
// L4: 真透明近景虚化神殿断柱框景（1.45x 视差，严格裁切避开顶底栏与导航地图）
// ============================================================================

function drawLayer4ForegroundColumns(ctx, cam, stageClipRect, navRect, vc) {
  const full = vc.fullRect;
  const u = vc.u;
  const fgCover = resolveOverlayCover(vc.L, full, 16 / 9);
  const fCx = fgCover.x + fgCover.w * 0.5;
  const fCy = fgCover.y + fgCover.h * 0.5;

  const navLimitRight = vc.navMix > 0.01
    ? ZeewhoUtils.lerp(stageClipRect.right, Math.max(stageClipRect.x + 40, navRect.x - 4 * u), vc.slideT)
    : stageClipRect.right;
  const clipW = Math.max(40, navLimitRight - stageClipRect.x);

  ctx.save();
  ctx.clipRect(stageClipRect.x, stageClipRect.y, clipW, stageClipRect.h, 0);

  const colScale = 1.03 + vc.navMix * 0.08;
  const colX = fCx + cam.panX * 1.45 + cam.shakeX * 0.50;
  const colY = fCy + cam.panY * 1.45 + cam.shakeY * 0.50;
  const colAlpha = ZeewhoUtils.clamp((vc.m.isNarrow ? 0.68 : 0.90) * (1 - vc.navMix * 0.72), 0.16, 0.92);

  ctx.drawImage("assets/fg-columns-near.png", colX, colY, fgCover.w * colScale, fgCover.h * colScale, { alpha: colAlpha });
  ctx.restore();
}
