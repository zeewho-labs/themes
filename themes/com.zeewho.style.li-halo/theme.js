/// <reference path="../../devkit/types/zeewho-theme.d.ts" />
// @include shared/layout-fallback.js
// @include shared/telemetry.js
// @include shared/color.js
// @include shared/speed-battery-fill.js

// ============================================================================
// 理想星环 · 曜石鎏金 (Li Halo · Obsidian & Gold)
// 融合 MEGA Home / L9 Livis 无断点三色星环、3500K 曜石鎏金建筑留白与高德无损分屏
// ============================================================================

const LI_PALETTES = {
  sport: {
    key: "sport",
    warmHighTicks: true,
    bgCenter: [28, 17, 16],
    bgMid: [15, 10, 10],
    bgEdge: [8, 6, 7],
    haloCore: [255, 245, 234],
    haloMid: [240, 166, 108],
    haloWash: [214, 94, 66],
    rim: [236, 186, 146],
    accent: [230, 118, 78],
    speedInk: "#FCF6EE",
    glassTop: [40, 26, 24],
    glassBot: [15, 11, 11]
  },
  street: {
    key: "street",
    warmHighTicks: true,
    bgCenter: [21, 20, 19],
    bgMid: [12, 11, 11],
    bgEdge: [6, 6, 6],
    haloCore: [255, 251, 244],
    haloMid: [226, 208, 178],
    haloWash: [174, 152, 118],
    rim: [236, 224, 204],
    accent: [216, 196, 162],
    speedInk: "#FDFBF6",
    glassTop: [33, 31, 29],
    glassBot: [13, 12, 12]
  },
  eco: {
    key: "eco",
    warmHighTicks: false,
    bgCenter: [14, 24, 21],
    bgMid: [8, 13, 12],
    bgEdge: [5, 8, 7],
    haloCore: [242, 252, 248],
    haloMid: [104, 204, 162],
    haloWash: [44, 132, 100],
    rim: [190, 218, 206],
    accent: [68, 186, 142],
    speedInk: "#F5FBF8",
    glassTop: [20, 34, 29],
    glassBot: [10, 15, 13]
  },
  adBlue: {
    key: "adBlue",
    warmHighTicks: false,
    bgCenter: [14, 21, 32],
    bgMid: [8, 12, 18],
    bgEdge: [5, 7, 11],
    haloCore: [240, 248, 255],
    haloMid: [96, 178, 255],
    haloWash: [44, 120, 212],
    rim: [180, 216, 250],
    accent: [77, 168, 255],
    speedInk: "#F4F9FF",
    glassTop: [22, 32, 46],
    glassBot: [10, 14, 20]
  },
  snowAmber: {
    key: "snowAmber",
    warmHighTicks: true,
    bgCenter: [26, 20, 13],
    bgMid: [14, 11, 8],
    bgEdge: [7, 6, 5],
    haloCore: [255, 247, 230],
    haloMid: [246, 176, 59],
    haloWash: [201, 120, 20],
    rim: [250, 209, 132],
    accent: [245, 166, 35],
    speedInk: "#FFE7B8",
    glassTop: [38, 30, 19],
    glassBot: [15, 12, 9]
  },
  gpsSilver: {
    key: "gpsSilver",
    warmHighTicks: false,
    bgCenter: [18, 21, 26],
    bgMid: [10, 12, 15],
    bgEdge: [6, 7, 9],
    haloCore: [244, 248, 252],
    haloMid: [184, 200, 216],
    haloWash: [104, 124, 148],
    rim: [206, 218, 232],
    accent: [152, 174, 198],
    speedInk: "#F4F8FC",
    glassTop: [26, 31, 38],
    glassBot: [11, 13, 17]
  }
};

const COLOR_REGEN_RGB = [70, 201, 158];
const COLOR_AD_BLUE_RGB = [77, 168, 255];
const COLOR_WARN_RGB = [229, 83, 75];
const COLOR_CHARGE_RGB = [62, 214, 144];

ZeewhoTheme.register({
  onInit(env, state) {
    state.env = env || { width: 1024, height: 600, pixelWidth: 1024, pixelHeight: 600 };
    if (!state.inited) {
      state.smoothSpeed = 0;
      state.smoothSpeedVel = 0;
      state.smoothPower = 0;
      state.smoothPowerVel = 0;
      state.smoothSoc = 0;
      state.smoothSocVel = 0;
      state.parkMix = 0;
      state.parkMixVel = 0;
      state.navMix = 0;
      state.navMixVel = 0;
      state.cruiseMix = 0;
      state.regenMix = 0;
      state.boostMix = 0;
      state.unfurlProg = 1;
      state.wasPark = false;
      state.speedDisplayInt = 0;
      state.powerDisplayW = 0;
      state.powerUseKw = false;
      state.livePowerUnit = "W";
      state.peakPowerUnit = "W";
      state.rollers = {};
      state.powerHistory = [];
      state.histTimer = 0;
      state.cMid = [240, 166, 108];
      state.cWash = [214, 94, 66];
      state.cRim = [236, 186, 146];
      state.cAccent = [230, 118, 78];
      state.cCore = [255, 245, 234];
      state.cPwrText = [252, 246, 238];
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

    const settings = (d && d.settings) || {};
    const rideModeSetting = String(settings.rideMode || "车辆同步");
    const haloColorSetting = String(settings.haloColor || "模式联动");
    const haloMotionSetting = String(settings.haloMotion || "呼吸流光");
    const powerUnitSetting = String(settings.powerUnit || "自适应");
    const showPowerCurve = settings.showPowerCurve !== false;
    const showLeadingZero = Boolean(settings.showLeadingZero);
    const showTire = settings.showTire !== false;
    const showStatusBars = settings.showStatusBars !== false;
    const speedFontScale = resolveScalePercent(settings.speedFontScale, 0.75, 1.35);
    const barFontScale = resolveScalePercent(settings.barFontScale, 0.80, 1.30);

    const dt = ZeewhoUtils.clamp((d && d.time && d.time.dt) || 0.016, 0.001, 0.25);
    const now = (d && d.time && d.time.nowSec) || 0;

    const bleOn = Boolean(d && d.device && d.device.bleConnected);
    const navActive = Boolean(d && d.nav && d.nav.active);

    const speedObj = (d && d.speed) || {};
    const hasSpeed = speedObj.kmh != null && isFinite(Number(speedObj.kmh)) && speedObj.source !== "none";
    const rawSpeed = hasSpeed ? Math.max(0, Number(speedObj.kmh)) : 0;
    const scaleMax = Math.max(40, Number(speedObj.maxScaleKmh) || 100);

    const bat = (d && d.battery) || {};
    const hasSoc = bat.soc != null && isFinite(Number(bat.soc));
    const rawSoc = hasSoc ? ZeewhoUtils.clamp(Number(bat.soc), 0, 100) : 0;
    const hasPower = bat.powerW != null && isFinite(Number(bat.powerW));
    const rawPower = hasPower ? Number(bat.powerW) : 0;
    const hasVolt = bat.voltage != null && isFinite(Number(bat.voltage));
    const isCharging = Boolean(bat.isCharging);
    const isLowSoc = hasSoc && rawSoc <= 20;

    const drv = (d && d.drive) || {};
    const rawGear = drv.gear != null ? String(drv.gear).trim().toUpperCase() : null;
    const validGear = (rawGear === "P" || rawGear === "D" || rawGear === "R") ? rawGear : null;
    const isCruise = Boolean(drv.isCruise);
    const isFault = Boolean(drv.isFault);
    const isPark = Boolean(bleOn && validGear === "P" && rawSpeed < 0.5);
    // 严格区分动能回充与插枪充电：充电态绝不误标回收
    const isRegen = hasPower && rawPower < -15 && !isCharging;

    // 纯 GPS 断蓝牙且模式为「车辆同步」时 modeKey 严格返回 null（绝不虚构街道/运动模式）
    const modeKey = resolveModeKey(rideModeSetting, drv.mode);
    const palette = resolveActivePalette(modeKey, haloColorSetting, bleOn);

    // 高功率爆发连续强度（仅行驶正向输出时激发克制星环涟漪）
    const speedBoost = rawSpeed >= 68 ? ZeewhoUtils.clamp((rawSpeed - 68) / 24, 0, 1) : 0;
    const powerBoost = hasPower ? ZeewhoUtils.clamp((rawPower - 3200) / 1800, 0, 1) : 0;
    const boostTarget = (!isPark && !isRegen && !isFault && !isCharging) ? Math.max(speedBoost, powerBoost) : 0;

    const fBar = d && d.tire && d.tire.frontBar != null && isFinite(Number(d.tire.frontBar)) ? Number(d.tire.frontBar) : null;
    const rBar = d && d.tire && d.tire.rearBar != null && isFinite(Number(d.tire.rearBar)) ? Number(d.tire.rearBar) : null;
    const fTireWarn = fBar != null && (fBar < 1.8 || fBar > 3.2);
    const rTireWarn = rBar != null && (rBar < 1.8 || rBar > 3.2);
    const anyTireWarn = fTireWarn || rTireWarn;

    const pwrTargetRgb = resolvePowerInkRgb(hasPower, isRegen, isCharging, rawPower, palette);

    if (!state.inited) {
      state.smoothSpeed = rawSpeed;
      state.smoothSpeedVel = 0;
      state.smoothPower = rawPower;
      state.smoothPowerVel = 0;
      state.smoothSoc = rawSoc;
      state.smoothSocVel = 0;
      state.parkMix = isPark ? 1 : 0;
      state.parkMixVel = 0;
      state.navMix = navActive ? 1 : 0;
      state.navMixVel = 0;
      state.cruiseMix = isCruise ? 1 : 0;
      state.regenMix = isRegen ? 1 : 0;
      state.boostMix = boostTarget;
      state.unfurlProg = 1;
      state.wasPark = isPark;
      state.cMid = palette.haloMid.slice();
      state.cWash = palette.haloWash.slice();
      state.cRim = palette.rim.slice();
      state.cAccent = palette.accent.slice();
      state.cCore = palette.haloCore.slice();
      state.cPwrText = pwrTargetRgb.slice();
      state.speedDisplayInt = Math.max(0, Math.round(rawSpeed));
      state.powerDisplayW = Math.round(rawPower);
      state.powerUseKw = resolvePowerUseKw(rawPower, powerUnitSetting, false);
      state.rollers = {};
      state.powerHistory = seedPowerHistory(hasPower ? rawPower : 0, isRegen, isCharging);
      state.histTimer = 0;
      state.inited = true;
    } else {
      const sp = stepCriticallyDampedSpring(state.smoothSpeed, state.smoothSpeedVel || 0, rawSpeed, 14.5, dt);
      state.smoothSpeed = Math.max(0, sp[0]);
      state.smoothSpeedVel = sp[1];

      const pw = stepCriticallyDampedSpring(state.smoothPower, state.smoothPowerVel || 0, rawPower, 13.0, dt);
      state.smoothPower = pw[0];
      state.smoothPowerVel = pw[1];

      const scStep = stepCriticallyDampedSpring(state.smoothSoc, state.smoothSocVel || 0, rawSoc, 9.0, dt);
      state.smoothSoc = ZeewhoUtils.clamp(scStep[0], 0, 100);
      state.smoothSocVel = scStep[1];

      const pkTarget = isPark ? 1 : 0;
      const pk = stepCriticallyDampedSpring(state.parkMix, state.parkMixVel || 0, pkTarget, 11.5, dt);
      state.parkMix = ZeewhoUtils.clamp(pk[0], 0, 1);
      state.parkMixVel = pk[1];
      if (Math.abs(state.parkMix - pkTarget) < 0.002 && Math.abs(state.parkMixVel) < 0.01) {
        state.parkMix = pkTarget;
        state.parkMixVel = 0;
      }

      const nvTarget = navActive ? 1 : 0;
      const nv = stepCriticallyDampedSpring(state.navMix, state.navMixVel || 0, nvTarget, 11.0, dt);
      state.navMix = ZeewhoUtils.clamp(nv[0], 0, 1);
      state.navMixVel = nv[1];
      if (Math.abs(state.navMix - nvTarget) < 0.002 && Math.abs(state.navMixVel) < 0.01) {
        state.navMix = nvTarget;
        state.navMixVel = 0;
      }

      // P -> D 展翼启动流光仪式触发
      if (state.wasPark && !isPark) {
        state.unfurlProg = 0;
      }
      state.wasPark = isPark;
      if (state.unfurlProg < 1) {
        state.unfurlProg = Math.min(1, state.unfurlProg + dt / 0.72);
      }

      state.cruiseMix = ZeewhoUtils.damp(state.cruiseMix, isCruise ? 1 : 0, 6.5, dt);
      state.regenMix = ZeewhoUtils.damp(state.regenMix, isRegen ? 1 : 0, 8.0, dt);
      state.boostMix = ZeewhoUtils.damp(state.boostMix, boostTarget, 6.0, dt);

      dampRgbInPlace(state.cMid, palette.haloMid, 6.5, dt);
      dampRgbInPlace(state.cWash, palette.haloWash, 6.5, dt);
      dampRgbInPlace(state.cRim, palette.rim, 6.5, dt);
      dampRgbInPlace(state.cAccent, palette.accent, 6.5, dt);
      dampRgbInPlace(state.cCore, palette.haloCore, 6.5, dt);
      dampRgbInPlace(state.cPwrText, pwrTargetRgb, 9.5, dt);

      state.speedDisplayInt = applyHysteresisInt(
        state.speedDisplayInt,
        state.smoothSpeed,
        rawSpeed,
        0.22,
        0.75,
        true
      );
      state.powerDisplayW = applyPowerDeadband(
        state.powerDisplayW,
        state.smoothPower,
        rawPower
      );
      state.powerUseKw = resolvePowerUseKw(state.smoothPower, powerUnitSetting, Boolean(state.powerUseKw));
    }

    // 实时功率微波形采样队列
    state.histTimer += dt;
    if (state.histTimer >= 0.14) {
      state.histTimer = 0;
      state.powerHistory.push(hasPower ? state.smoothPower : 0);
      if (state.powerHistory.length > 44) state.powerHistory.shift();
    }

    // 每帧统一更新全部临界阻尼 3D 滚轮（避免导航过渡期重复步进 dt）
    updateAllRollers(state, d, {
      dt: dt,
      bleOn: bleOn,
      hasSpeed: hasSpeed,
      hasSoc: hasSoc,
      hasPower: hasPower,
      hasVolt: hasVolt,
      showLeadingZero: showLeadingZero,
      powerUnitSetting: powerUnitSetting,
      isPark: isPark,
      isRegen: isRegen,
      isCharging: isCharging
    });

    const socRatio = ZeewhoUtils.clamp(state.smoothSoc / 100, 0, 1);
    const warnPulse = (isFault || isLowSoc || anyTireWarn)
      ? (0.56 + 0.44 * (0.5 + 0.5 * Math.sin(now * 5.2)))
      : 1.0;

    // 呼吸灯节奏：P 档舒缓 4.6s，定速巡航 3.2s，常规 3.8s
    let breathFactor = 1.0;
    if (haloMotionSetting === "呼吸流光") {
      const period = isPark ? 4.6 : (isCruise ? 3.2 : 3.8);
      breathFactor = 0.84 + 0.16 * (0.5 + 0.5 * Math.sin((now / period) * Math.PI * 2));
    }
    const haloEnabled = haloMotionSetting !== "关闭";

    const dynColors = {
      core: roundRgb(state.cCore),
      mid: roundRgb(state.cMid),
      wash: roundRgb(state.cWash),
      rim: roundRgb(state.cRim),
      accent: roundRgb(state.cAccent),
      pwrText: roundRgb(state.cPwrText),
      speedInk: palette.speedInk,
      warmHighTicks: palette.warmHighTicks,
      bgCenter: palette.bgCenter,
      bgMid: palette.bgMid,
      bgEdge: palette.bgEdge,
      glassTop: palette.glassTop,
      glassBot: palette.glassBot
    };

    // ========================================================================
    // 1. 暖曜石纵深底幕 + 克制 Nappa 几何暗纹
    // ========================================================================
    drawObsidianBackdrop(ctx, safe, W, H, u, dynColors, state.cruiseMix, state.regenMix, isCharging);

    // ========================================================================
    // 2. 全画幅响应空间拓扑计算（兼容 1024x600 / 1024x480 / 848x480 / 1600x770 / 1920x720）
    // ========================================================================
    const padX = Math.round(ZeewhoUtils.clamp(W * 0.030, 16 * u, 46 * u));
    const innerX = safe.x + padX;
    const innerW = Math.max(240, W - padX * 2);
    const midX = innerX + innerW * 0.5;

    const topH = showStatusBars ? Math.round(ZeewhoUtils.clamp(H * 0.088, 34, 58 * u)) : 0;
    const botH = showStatusBars ? Math.round(ZeewhoUtils.clamp(H * 0.094, 38, 60 * u)) : 0;
    const bodyTop = safe.y + topH;
    const bodyBot = safe.bottom - botH;
    const bodyH = Math.max(160, bodyBot - bodyTop);

    const frameCtx = {
      u: u,
      W: W,
      H: H,
      innerX: innerX,
      innerW: innerW,
      midX: midX,
      bodyTop: bodyTop,
      bodyBot: bodyBot,
      bodyH: bodyH,
      now: now,
      bleOn: bleOn,
      navActive: navActive,
      navMix: state.navMix,
      parkMix: state.parkMix,
      cruiseMix: state.cruiseMix,
      regenMix: state.regenMix,
      boostMix: state.boostMix,
      unfurlProg: state.unfurlProg,
      hasSpeed: hasSpeed,
      hasSoc: hasSoc,
      hasPower: hasPower,
      hasVolt: hasVolt,
      socRatio: socRatio,
      scaleMax: scaleMax,
      isCharging: isCharging,
      isLowSoc: isLowSoc,
      isPark: isPark,
      isRegen: isRegen,
      isCruise: isCruise,
      isFault: isFault,
      hw: hw,
      validGear: validGear,
      modeKey: modeKey,
      powerUnitSetting: powerUnitSetting,
      fBar: fBar,
      rBar: rBar,
      fTireWarn: fTireWarn,
      rTireWarn: rTireWarn,
      anyTireWarn: anyTireWarn,
      warnPulse: warnPulse,
      haloEnabled: haloEnabled,
      haloMotion: haloMotionSetting,
      breathFactor: breathFactor,
      showPowerCurve: showPowerCurve,
      showLeadingZero: showLeadingZero,
      showTire: showTire,
      showStatusBars: showStatusBars,
      speedFontScale: speedFontScale,
      barFontScale: barFontScale,
      colors: dynColors,
      speedBatteryFill: resolveSpeedBatteryFill(d, rgbStr(dynColors.accent))
    };

    // ========================================================================
    // 3. 主体舞台：非导航全景星环建筑态 <-> 高德无损分屏态 临界阻尼过渡
    // ========================================================================
    const mainAlpha = ZeewhoUtils.clamp(1 - state.navMix * 1.85, 0, 1);
    if (mainAlpha > 0.01) {
      ctx.save();
      if (mainAlpha < 0.999) ctx.setAlpha(mainAlpha);
      drawMainSanctuaryStage(ctx, d, state, frameCtx, mainAlpha);
      ctx.restore();
    }

    if (navActive && state.navMix > 0.02) {
      drawNavSplitSanctuaryStage(ctx, d, state, frameCtx);
    }

    // ========================================================================
    // 4. T2 顶部极简眉栏 & T3 底部拉丝铂金双腰线通栏（含 showScreenInfo 精确避让）
    // ========================================================================
    if (showStatusBars) {
      drawTopLuxuryBar(ctx, innerX, safe.y, innerW, topH, d, state, frameCtx);

      const reserveBadge = Boolean(m.showScreenInfo && !m.hostHandled);
      let badgeReserveW = 0;
      if (reserveBadge) {
        const infoFs = Math.max(10, Math.min(15, 12 * Math.max(0.8, u)));
        const infoLabel = m.pw + "×" + m.ph + " · " + m.aspectText;
        const infoTw = ctx.measureText(infoLabel, {
          size: infoFs, font: "din", weight: "bold", monoDigits: true
        }).width;
        badgeReserveW = Math.min(innerW * 0.36, infoTw + Math.max(18, 22 * u) + 14 * u);
      }
      drawBottomPlatinumBar(ctx, innerX, bodyBot, innerW, botH, badgeReserveW, d, state, frameCtx);
    } else {
      drawHiddenBarsFloatingFallback(ctx, innerX, safe.y, innerW, safe.bottom, d, state, frameCtx);
    }

    // ========================================================================
    // 5. 屏幕分辨率与比例角标（对齐内舞台右下角，零重叠）
    // ========================================================================
    const innerM = copyMetricsWithSafe(m, L.inset(safe, 0, Math.round(padX * 0.5), 0, Math.round(padX * 0.5)));
    L.drawScreenInfo(ctx, innerM, {
      bg: "rgba(14, 13, 12, 0.88)",
      border: rgba(dynColors.rim, 0.28),
      color: "#F4EFE8",
      margin: Math.round(8 * u)
    });
  }
});

// ============================================================================
// 一、暖曜石纵深底幕与克制 Nappa 几何暗纹
// ============================================================================

function drawObsidianBackdrop(ctx, safe, W, H, u, col, cruiseMix, regenMix, isCharging) {
  ctx.clear(rgbStr(col.bgEdge));

  // 纵向暖曜石纵深渐变（上微暖下深邃，营造 3500K 顶光漫反射空间感）
  ctx.fillLinearGradient(
    safe.x, safe.y, W, H,
    safe.x, safe.y, safe.x, safe.bottom,
    [rgbStr(col.bgMid), rgbStr(col.bgCenter), rgbStr(col.bgEdge)],
    [0, 0.32, 1],
    0
  );

  // 顶部中央柔和环境光穹晕
  const cx = safe.x + W * 0.5;
  ctx.save();
  ctx.translate(cx, safe.y + H * 0.22);
  ctx.scale(1.65, 0.72);
  ctx.drawRadialGlow(0, 0, Math.min(W * 0.45, H * 0.75), rgba(col.wash, 0.14), "rgba(0, 0, 0, 0)");
  ctx.restore();

  // 定速巡航智驾蓝 / 回充玉青 / 5C 充能翡翠 地平线微晕
  if (cruiseMix > 0.02) {
    ctx.save();
    ctx.translate(cx, safe.y + H * 0.48);
    ctx.scale(2.1, 0.45);
    ctx.drawRadialGlow(0, 0, Math.min(W * 0.36, H * 0.55), rgba(COLOR_AD_BLUE_RGB, 0.13 * cruiseMix), "rgba(0, 0, 0, 0)");
    ctx.restore();
  }
  if (regenMix > 0.02) {
    ctx.save();
    ctx.translate(cx - W * 0.12, safe.y + H * 0.54);
    ctx.scale(1.6, 0.5);
    ctx.drawRadialGlow(0, 0, Math.min(W * 0.28, H * 0.45), rgba(COLOR_REGEN_RGB, 0.11 * regenMix), "rgba(0, 0, 0, 0)");
    ctx.restore();
  } else if (isCharging) {
    ctx.save();
    ctx.translate(cx, safe.y + H * 0.56);
    ctx.scale(1.8, 0.48);
    ctx.drawRadialGlow(0, 0, Math.min(W * 0.32, H * 0.48), rgba(COLOR_CHARGE_RGB, 0.09), "rgba(0, 0, 0, 0)");
    ctx.restore();
  }

  // 极克制 Nappa 菱形暗纹（仅在左右外侧暗区浮现 ~2.4%，低绘制开销）
  const texW = Math.round(W * 0.18);
  const texH = Math.round(H * 0.34);
  const step = Math.max(24, Math.round(30 * u));
  drawSubtleNappaCornerMesh(ctx, safe.x, safe.bottom - texH, texW, texH, step, col.rim, false);
  drawSubtleNappaCornerMesh(ctx, safe.right - texW, safe.bottom - texH, texW, texH, step, col.rim, true);
}

function drawSubtleNappaCornerMesh(ctx, x, y, w, h, step, rimRgb, mirror) {
  ctx.save();
  ctx.clipRect(x, y, w, h, 0);
  const strokeCol = rgba(rimRgb, 0.024);
  for (let d = -h; d < w + h; d += step) {
    const x0 = mirror ? (x + w - d) : (x + d);
    const x1 = mirror ? (x + w - (d + h * 0.72)) : (x + d + h * 0.72);
    ctx.drawLine(x0, y + h, x1, y, strokeCol, 0.8, "butt");
    const rx0 = mirror ? (x + w - (d + h * 0.72)) : (x + d + h * 0.72);
    const rx1 = mirror ? (x + w - d) : (x + d);
    ctx.drawLine(rx0, y + h, rx1, y, strokeCol, 0.8, "butt");
  }
  ctx.restore();
}

// ============================================================================
// 二、贯穿无断点星环光穹（4 层光学厚壁光导）& 精密钟表线性速尺
// ============================================================================

function traceTaperedArchPath(ctx, xL, xR, peakY, drop, hCenter, hTip) {
  const midX = (xL + xR) * 0.5;
  const endY = peakY + drop;
  const ctrlY = peakY - drop;
  const topCtrlY = ctrlY - (2 * hCenter - hTip);
  const botCtrlY = ctrlY + (2 * hCenter - hTip);

  ctx.beginPath();
  ctx.moveTo(xL, endY - hTip);
  ctx.quadTo(midX, topCtrlY, xR, endY - hTip);
  ctx.lineTo(xR, endY + hTip);
  ctx.quadTo(midX, botCtrlY, xL, endY + hTip);
  ctx.closePath();
}

function computeArchCenterY(x, xL, xR, peakY, drop) {
  const t = ZeewhoUtils.clamp((x - xL) / Math.max(1, xR - xL), 0, 1);
  const uNorm = 2 * t - 1;
  return peakY + drop * uNorm * uNorm;
}

function computeArchBottomY(x, xL, xR, peakY, drop, hCenter, hTip) {
  const t = ZeewhoUtils.clamp((x - xL) / Math.max(1, xR - xL), 0, 1);
  const uNorm = 2 * t - 1;
  const centerY = peakY + drop * uNorm * uNorm;
  const halfH = hCenter - (hCenter - hTip) * uNorm * uNorm;
  return centerY + halfH;
}

function drawPanoramicStarRing(ctx, xL, xR, peakY, drop, sc, cfg, opts) {
  const o = opts || {};
  const archW = Math.max(80, xR - xL);
  const midX = (xL + xR) * 0.5;
  const col = cfg.colors;
  const baseAlpha = o.baseAlpha != null ? o.baseAlpha : 1;

  // P -> D 展翼启动缩放系数（从中心向两翼舒展）
  const unfurlEase = ZeewhoUtils.smoothstep(cfg.unfurlProg);
  const spanScale = 0.72 + 0.28 * unfurlEase;
  const curW = archW * spanScale;
  const cxL = midX - curW * 0.5;
  const cxR = midX + curW * 0.5;

  // 若关闭星环光效，仅保留一根极克制的拉丝香槟结构细丝
  if (!cfg.haloEnabled) {
    traceTaperedArchPath(ctx, cxL, cxR, peakY, drop, Math.max(0.8, 1.0 * sc), 0.25);
    ctx.save();
    ctx.clipPath();
    ctx.fillLinearGradient(
      cxL, peakY - 4, curW, drop + 8,
      cxL, peakY, cxR, peakY,
      [rgba(col.rim, 0), rgba(col.rim, 0.34 * baseAlpha), rgba(col.rim, 0.52 * baseAlpha), rgba(col.rim, 0.34 * baseAlpha), rgba(col.rim, 0)],
      [0, 0.18, 0.5, 0.82, 1],
      0
    );
    ctx.restore();
    return;
  }

  const intensity = cfg.breathFactor * (cfg.isFault ? cfg.warnPulse : 1.0) * baseAlpha;
  const washRgb = cfg.isFault ? COLOR_WARN_RGB : col.wash;
  const midRgb = cfg.isFault ? mixRgb(COLOR_WARN_RGB, [255, 210, 196], 0.32) : col.mid;
  const wingTipRgb = cfg.regenMix > 0.05
    ? mixRgb(washRgb, COLOR_REGEN_RGB, cfg.regenMix * 0.85)
    : (cfg.isCharging ? mixRgb(washRgb, COLOR_CHARGE_RGB, 0.55) : washRgb);
  const centerMidRgb = (!cfg.isFault && cfg.cruiseMix > 0.02)
    ? mixRgb(midRgb, COLOR_AD_BLUE_RGB, cfg.cruiseMix * 0.92)
    : midRgb;
  const centerCoreRgb = (!cfg.isFault && cfg.cruiseMix > 0.02)
    ? mixRgb(col.core, [214, 240, 255], cfg.cruiseMix * 0.85)
    : col.core;

  // 第 1 层：宽域 3500K 漫反射光穹环境晕（椭圆拉伸 radial glow，零阴影开销）
  ctx.save();
  ctx.translate(midX, peakY + drop * 0.22);
  ctx.scale(2.55, 0.42);
  ctx.drawRadialGlow(
    0, 0, curW * 0.26,
    rgba(centerMidRgb, 0.16 * intensity),
    "rgba(0, 0, 0, 0)"
  );
  ctx.restore();

  // 第 2 层：宽幅外漫反射光晕带（羽化收尖，无颗粒）
  const outerH = Math.max(7.5, 11.5 * sc);
  traceTaperedArchPath(ctx, cxL, cxR, peakY, drop, outerH, Math.max(1.2, 1.8 * sc));
  ctx.save();
  ctx.clipPath();
  ctx.fillLinearGradient(
    cxL, peakY - outerH - 2, curW, drop + outerH * 2 + 4,
    cxL, peakY, cxR, peakY,
    [
      rgba(wingTipRgb, 0),
      rgba(wingTipRgb, 0.16 * intensity),
      rgba(washRgb, 0.24 * intensity),
      rgba(centerMidRgb, 0.30 * intensity),
      rgba(washRgb, 0.24 * intensity),
      rgba(wingTipRgb, 0.16 * intensity),
      rgba(wingTipRgb, 0)
    ],
    [0, 0.09, 0.26, 0.50, 0.74, 0.91, 1],
    0
  );
  ctx.restore();

  // 第 3 层：厚壁光导柔和主光带（82%+ 均匀连续光体）
  const bodyH = Math.max(2.6, 4.1 * sc);
  traceTaperedArchPath(ctx, cxL, cxR, peakY, drop, bodyH, Math.max(0.6, 0.9 * sc));
  ctx.save();
  ctx.clipPath();
  ctx.fillLinearGradient(
    cxL, peakY - bodyH - 2, curW, drop + bodyH * 2 + 4,
    cxL, peakY, cxR, peakY,
    [
      rgba(wingTipRgb, 0.02),
      rgba(midRgb, 0.56 * intensity),
      rgba(midRgb, 0.82 * intensity),
      rgba(centerMidRgb, 0.92 * intensity),
      rgba(midRgb, 0.82 * intensity),
      rgba(midRgb, 0.56 * intensity),
      rgba(wingTipRgb, 0.02)
    ],
    [0, 0.07, 0.24, 0.50, 0.76, 0.93, 1],
    0
  );
  ctx.restore();

  // 第 4 层：无断点丝绸高纯灯芯（温润 3500K / 智驾中段微蓝融合）
  const coreH = Math.max(1.0, 1.55 * sc);
  traceTaperedArchPath(ctx, cxL, cxR, peakY, drop, coreH, Math.max(0.25, 0.35 * sc));
  ctx.save();
  ctx.clipPath();
  ctx.fillLinearGradient(
    cxL, peakY - coreH - 1, curW, drop + coreH * 2 + 2,
    cxL, peakY, cxR, peakY,
    [
      rgba(col.core, 0),
      rgba(col.core, 0.78 * intensity),
      rgba(centerCoreRgb, 0.98 * intensity),
      rgba(col.core, 0.78 * intensity),
      rgba(col.core, 0)
    ],
    [0, 0.14, 0.50, 0.86, 1],
    0
  );
  ctx.restore();

  // 随车速游标 X 坐标 100% 垂直锁定的局域镜面高光冠
  if (o.showCrownSpot && o.crownX != null && cfg.parkMix < 0.92) {
    const spotX = ZeewhoUtils.clamp(o.crownX, cxL + curW * 0.06, cxR - curW * 0.06);
    const spotY = computeArchCenterY(spotX, cxL, cxR, peakY, drop);
    const spotAlpha = 0.58 * intensity * (1 - cfg.parkMix);
    ctx.save();
    ctx.translate(spotX, spotY);
    ctx.scale(2.15, 0.62);
    ctx.drawRadialGlow(
      0, 0, Math.max(16, 28 * sc),
      rgba(centerCoreRgb, spotAlpha),
      "rgba(0, 0, 0, 0)"
    );
    ctx.restore();
  }

  // P -> D 展翼镜面流光扫掠
  if (cfg.unfurlProg < 0.99) {
    const sweepAlpha = Math.sin(cfg.unfurlProg * Math.PI) * 0.75 * baseAlpha;
    const offset = cfg.unfurlProg * 0.46;
    const spots = [0.5 - offset, 0.5 + offset];
    for (let i = 0; i < 2; i++) {
      const t = spots[i];
      const sx = cxL + t * curW;
      const sy = computeArchCenterY(sx, cxL, cxR, peakY, drop);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(2.0, 0.55);
      ctx.drawRadialGlow(0, 0, 26 * sc, rgba(col.core, sweepAlpha), "rgba(0, 0, 0, 0)");
      ctx.restore();
    }
  }

  // 高爆发加速态克制星环光学涟漪（2 道柔和香槟金弧波）
  if (cfg.boostMix > 0.05 && cfg.haloMotion === "呼吸流光") {
    for (let k = 0; k < 2; k++) {
      const ph = (cfg.now * 0.95 + k * 0.5) % 1;
      const rippleAlpha = Math.sin(ph * Math.PI) * 0.16 * cfg.boostMix * baseAlpha;
      if (rippleAlpha < 0.015) continue;
      const rPeakY = peakY + (4 + ph * 14) * sc;
      const rDrop = drop + ph * 4 * sc;
      traceTaperedArchPath(ctx, cxL + 10 * sc, cxR - 10 * sc, rPeakY, rDrop, Math.max(0.9, 1.3 * sc), 0.2);
      ctx.fillPath(rgba(col.rim, rippleAlpha));
    }
  }
}

function drawPrecisionSpeedRuler(ctx, xL, xR, rulerY, sc, speedVal, scaleMax, cfg, baseAlpha, archGeom) {
  const w = Math.max(120, xR - xL);
  const col = cfg.colors;
  // P 档 Home 态时标尺优雅淡退至 22% 静谧存在感，让位给中央静谧驻车徽章
  const rulerAlpha = baseAlpha * (1 - 0.78 * cfg.parkMix);
  const speedRatio = ZeewhoUtils.clamp(speedVal / Math.max(40, scaleMax), 0, 1);
  const cursorX = xL + w * speedRatio;
  const activeCol = cfg.isFault
    ? COLOR_WARN_RGB
    : (cfg.cruiseMix > 0.35 ? mixRgb(col.rim, COLOR_AD_BLUE_RGB, cfg.cruiseMix) : col.rim);

  // 基底钟表细轨
  ctx.fillLinearGradient(
    xL, rulerY - 0.6, w, 1.2,
    xL, rulerY, xR, rulerY,
    [rgba(col.rim, 0.05 * rulerAlpha), rgba(col.rim, 0.22 * rulerAlpha), rgba(col.rim, 0.22 * rulerAlpha), rgba(col.rim, 0.05 * rulerAlpha)],
    [0, 0.12, 0.88, 1],
    0.6
  );

  // 已达成车速鎏金进度细光带
  const fillW = Math.max(0, cursorX - xL);
  if (fillW > 2 && cfg.parkMix < 0.95) {
    const driveA = rulerAlpha * (1 - cfg.parkMix);
    const lineH = Math.max(1.8, 2.4 * sc);
    ctx.fillLinearGradient(
      xL, rulerY - lineH * 0.5, fillW, lineH,
      xL, rulerY, cursorX, rulerY,
      [rgba(col.wash, 0.18 * driveA), rgba(col.mid, 0.72 * driveA), rgba(col.core, 0.96 * driveA)],
      [0, 0.62, 1],
      lineH * 0.5
    );
  }

  // 精密刻度（纯色系 eco / gps / adBlue 取消未点亮高段位暖铜红串色，保持色温纯粹）
  const minorStep = scaleMax > 140 ? 10 : 5;
  const majorStep = scaleMax > 140 ? 30 : 20;
  const labelStyle = {
    size: Math.max(9.5, Math.round(11 * sc)),
    font: "din",
    weight: "semibold",
    align: "center",
    baseline: "top",
    monoDigits: true
  };

  for (let v = 0; v <= scaleMax; v += minorStep) {
    const t = v / scaleMax;
    const tx = xL + w * t;
    const isMajor = (v % majorStep) === 0 || v === scaleMax;
    const isMid = !isMajor && (v % (minorStep * 2)) === 0;
    const isHighZone = t >= 0.80;
    const isLit = cfg.parkMix < 0.5 && v <= speedVal + 0.5;
    const nearCursor = cfg.parkMix < 0.5 ? Math.max(0, 1 - Math.abs(tx - cursorX) / (56 * sc)) : 0;

    const tickH = (isMajor ? 8.5 : (isMid ? 5.8 : 3.6)) * sc;
    const tickW = (isMajor ? 1.35 : 0.85) * sc;
    let tickCol;
    if (isHighZone && isLit) {
      tickCol = rgba(col.warmHighTicks ? [232, 120, 88] : activeCol, (0.78 + 0.22 * nearCursor) * rulerAlpha);
    } else if (isLit) {
      tickCol = rgba(activeCol, (0.56 + 0.40 * nearCursor) * rulerAlpha);
    } else if (isHighZone && col.warmHighTicks) {
      tickCol = rgba([220, 118, 92], 0.30 * rulerAlpha);
    } else {
      tickCol = rgba(col.rim, (isMajor ? 0.30 : 0.16) * rulerAlpha);
    }

    ctx.drawLine(tx, rulerY + 1.5 * sc, tx, rulerY + 1.5 * sc + tickH, tickCol, tickW, "round");

    if (isMajor && (v < scaleMax || (scaleMax % majorStep) === 0)) {
      labelStyle.color = isLit
        ? rgba(col.core, (0.55 + 0.42 * nearCursor) * rulerAlpha)
        : rgba(col.rim, 0.36 * rulerAlpha);
      ctx.drawText(String(v), tx, rulerY + tickH + 4.5 * sc, labelStyle);
    }
  }

  // 精密钻石切面游标 + 按星环抛物线公式精确吻合星环弧底的光学细丝光针
  if (cfg.parkMix < 0.92) {
    const cAlpha = baseAlpha * (1 - cfg.parkMix);
    let targetTopY = rulerY - Math.max(12, 18 * sc);
    if (archGeom) {
      const archBotY = computeArchBottomY(
        cursorX,
        archGeom.xL,
        archGeom.xR,
        archGeom.peakY,
        archGeom.drop,
        archGeom.bodyH,
        archGeom.tipH
      );
      targetTopY = Math.min(rulerY - 6 * sc, archBotY - 0.5 * sc);
    }
    const beamH = Math.max(6, rulerY - targetTopY);
    ctx.fillLinearGradient(
      cursorX - 0.6, targetTopY, 1.2, beamH,
      cursorX, targetTopY, cursorX, rulerY,
      [rgba(col.core, 0.72 * cAlpha), rgba(col.core, 0.22 * cAlpha), rgba(col.core, 0.78 * cAlpha)],
      [0, 0.48, 1],
      0
    );

    const dR = Math.max(3.2, 4.4 * sc);
    ctx.beginPath();
    ctx.moveTo(cursorX, rulerY - dR * 1.15);
    ctx.lineTo(cursorX + dR * 0.85, rulerY);
    ctx.lineTo(cursorX, rulerY + dR * 1.15);
    ctx.lineTo(cursorX - dR * 0.85, rulerY);
    ctx.closePath();
    ctx.fillPath(rgba(col.core, 0.98 * cAlpha));
  }
}

// ============================================================================
// 三、非导航全景主舞台（星环穹顶 + 曜石留白车速 + 双向功率轨 + 底部双联曜石浮台）
// ============================================================================

function drawMainSanctuaryStage(ctx, d, state, cfg, baseAlpha) {
  const innerW = cfg.innerW;
  const midX = cfg.midX;
  const bodyTop = cfg.bodyTop;
  const bodyBot = cfg.bodyBot;
  const bodyH = cfg.bodyH;
  const u = cfg.u;
  const sc = Math.min(bodyH / 490, innerW / 960);

  // 1) 顶部无断点星环光穹 + 精密钟表线性速尺（光冠与游标 100% 垂直锁定吻合）
  const haloSpanW = Math.min(innerW * 0.92, Math.max(innerW * 0.86, cfg.H * 2.05));
  const archXL = midX - haloSpanW * 0.5;
  const archXR = midX + haloSpanW * 0.5;
  const haloPeakY = bodyTop + Math.round(bodyH * 0.036);
  const haloDrop = Math.round(ZeewhoUtils.clamp(bodyH * 0.048, 14 * sc, 28 * sc));

  const rulerW = Math.min(haloSpanW * 0.78, Math.max(420 * sc, innerW * 0.70));
  const rulerXL = midX - rulerW * 0.5;
  const rulerXR = midX + rulerW * 0.5;
  const rulerY = haloPeakY + Math.round(ZeewhoUtils.clamp(bodyH * 0.068, 22 * sc, 36 * sc));
  const speedRatio = ZeewhoUtils.clamp(state.smoothSpeed / cfg.scaleMax, 0, 1);
  const cursorX = rulerXL + rulerW * speedRatio;

  drawPanoramicStarRing(ctx, archXL, archXR, haloPeakY, haloDrop, sc, cfg, {
    crownX: cursorX,
    showCrownSpot: true,
    baseAlpha: baseAlpha
  });

  const unfurlEase = ZeewhoUtils.smoothstep(cfg.unfurlProg);
  const curW = haloSpanW * (0.72 + 0.28 * unfurlEase);
  const archGeom = {
    xL: midX - curW * 0.5,
    xR: midX + curW * 0.5,
    peakY: haloPeakY,
    drop: haloDrop,
    bodyH: Math.max(2.6, 4.1 * sc),
    tipH: Math.max(0.6, 0.9 * sc)
  };
  drawPrecisionSpeedRuler(
    ctx,
    rulerXL,
    rulerXR,
    rulerY,
    sc,
    state.smoothSpeed,
    cfg.scaleMax,
    cfg,
    baseAlpha,
    archGeom
  );

  // 2) 中央 T0 曜石大留白主舞台（巨幅 3D 滚动车速 / P 档 Home 剧场 + 双向零点功率轨）
  const heroTop = rulerY + Math.round(bodyH * 0.055);
  const wingsH = Math.round(ZeewhoUtils.clamp(bodyH * 0.315, 114, 178 * u));
  const wingsTop = bodyBot - wingsH - Math.round(ZeewhoUtils.clamp(bodyH * 0.024, 6, 14 * u));
  const heroH = Math.max(120, wingsTop - heroTop);
  const speedCy = heroTop + heroH * 0.40;
  const powerRailY = heroTop + heroH * 0.83;

  drawHeroSpeedAndParkStage(ctx, midX, speedCy, innerW, heroH, sc, d, state, cfg, baseAlpha);

  // 双向零点鎏金功率细轨（驻车态支持 5C 充电功率 / 行程能耗能效亮条）
  const railW = Math.round(ZeewhoUtils.clamp(innerW * 0.52, 300 * sc, 540 * sc));
  drawBiDirectionalPowerRail(ctx, midX - railW * 0.5, powerRailY, railW, sc, d, state, cfg, baseAlpha);

  // 3) 底部 T1 双联曜石磨砂玻璃浮台 + 中央星环微光核（左右网格严格水平齐平）
  const wingsSpanW = Math.min(innerW, Math.round(cfg.H * 2.18));
  const wingsLeftX = midX - wingsSpanW * 0.5;
  const coreGapW = Math.round(ZeewhoUtils.clamp(wingsSpanW * 0.088, 52 * u, 92 * u));
  const wingW = Math.round((wingsSpanW - coreGapW) * 0.5);
  const rightWingX = wingsLeftX + wingW + coreGapW;

  drawLeftEnergyObsidianWing(ctx, wingsLeftX, wingsTop, wingW, wingsH, sc, d, state, cfg, baseAlpha);
  drawCenterBreathingHaloCore(ctx, midX, wingsTop + wingsH * 0.50, coreGapW * 0.44, sc, cfg, baseAlpha);
  drawRightTripTireObsidianWing(ctx, rightWingX, wingsTop, wingW, wingsH, sc, d, state, cfg, baseAlpha);
}

function drawHeroSpeedAndParkStage(ctx, midX, cy, availW, heroH, sc, d, state, cfg, baseAlpha) {
  const col = cfg.colors;
  const parkMix = cfg.parkMix;
  const spdSc = cfg.speedFontScale || 1;
  const baseSpeedSize = Math.round(Math.min(heroH * 0.62, availW * 0.165, 146 * sc) * spdSc);

  // 底层极克制焦点衬光
  ctx.save();
  ctx.translate(midX, cy);
  ctx.scale(1.85, 0.72);
  ctx.drawRadialGlow(0, 0, Math.max(80, baseSpeedSize * 1.15), rgba(col.wash, 0.09 * baseAlpha), "rgba(0, 0, 0, 0)");
  ctx.restore();

  // --- P 档 Home 驻车静谧剧场态（充电时无缝切入超充仪式） ---
  if (parkMix > 0.005) {
    const pAlpha = baseAlpha * parkMix;
    const pShiftY = -(1 - parkMix) * 20 * sc;
    const pScale = 0.90 + 0.10 * parkMix;
    const ringRgb = cfg.isCharging ? COLOR_CHARGE_RGB : col.rim;
    const ringR = Math.max(34, Math.min(heroH * 0.24, Math.round(baseSpeedSize * 0.39)));

    ctx.save();
    ctx.setAlpha(pAlpha);
    ctx.translate(midX, cy - 13 * sc + pShiftY);
    ctx.scale(pScale, pScale);

    // 静谧双同心光环 + 柔和内晕
    ctx.drawRadialGlow(0, 0, ringR * 1.45, rgba(ringRgb, 0.10 * cfg.breathFactor), "rgba(0, 0, 0, 0)");
    ctx.strokeCircle(0, 0, ringR, rgba(ringRgb, 0.38), Math.max(1.1, 1.35 * sc));
    ctx.strokeCircle(0, 0, ringR + 7.5 * sc, rgba(ringRgb, 0.13 * cfg.breathFactor), Math.max(0.75, 0.95 * sc));

    ctx.setShadow(14 * sc, "rgba(0, 0, 0, 0.65)", 0, 3 * sc);
    ctx.drawText("P", 0, 2 * sc, {
      size: Math.round(ringR * 1.28),
      weight: "semibold",
      align: "center",
      baseline: "middle",
      color: col.speedInk
    });
    ctx.clearShadow();

    const parkCaption = cfg.isCharging ? "超充进行中" : "驻车待机 · 静谧座舱";
    ctx.drawText(parkCaption, 0, ringR + 17 * sc, {
      size: Math.max(10.5, Math.round(13 * sc)),
      weight: "medium",
      align: "center",
      baseline: "middle",
      color: rgba(cfg.isCharging ? COLOR_CHARGE_RGB : col.rim, 0.78),
      kern: 1.6 * sc
    });
    ctx.restore();
  }

  // --- 行驶态：巨幅等宽温润象牙白车速 + 左右对称极简挡位/模式侧翼 ---
  if (parkMix < 0.995) {
    const dAlpha = baseAlpha * (1 - parkMix);
    const dShiftY = parkMix * 20 * sc;
    const speedStyle = {
      size: baseSpeedSize,
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: col.speedInk,
      monoDigits: true
    };
    const maxSpeedW = Math.min(availW * 0.44, baseSpeedSize * 2.55);

    ctx.save();
    if (dAlpha < 0.999) ctx.setAlpha(dAlpha);

    // 核心巨幅 3D 滚动车速（整帧 shadow 预算 #1）
    ctx.setShadow(18 * sc, "rgba(0, 0, 0, 0.72)", 0, 4 * sc);
    const renderedW = drawRollingNumber(ctx, state.rollers.mainSpeed, midX, cy + dShiftY, speedStyle, {
      stretchX: 1.04,
      align: "center",
      maxWidth: maxSpeedW,
      fallbackText: "--",
      baseAlpha: dAlpha,
      alwaysPerDigit: true,
      clipHalfFactor: 0.56,
      dimLeadingZeros: cfg.showLeadingZero,
      ghostColor: rgba(col.rim, 0.20),
      batteryFill: cfg.speedBatteryFill
    });
    ctx.clearShadow();

    const halfSpdW = Math.max(baseSpeedSize * 0.62, renderedW * 0.5);
    const flankGap = Math.round(ZeewhoUtils.clamp(28 * sc, 18 * sc, 42 * sc));

    // 左翼侧锚：P / D / R 触感挡位胶囊列（纯 GPS 态优雅呈现 GPS 光学标）
    drawTactileGearColumn(ctx, midX - halfSpdW - flankGap, cy + dShiftY, sc, cfg, dAlpha);

    // 右翼侧锚：km/h 单位 + 骑行模式胶囊（断蓝牙未锁定模式时降级为低饱和 -- 微胶囊）
    drawRightUnitAndModeStack(ctx, midX + halfSpdW + flankGap, cy + dShiftY, sc, cfg, dAlpha);

    ctx.restore();
  }
}

function drawTactileGearColumn(ctx, rightEdgeX, cy, sc, cfg, baseAlpha) {
  const col = cfg.colors;

  if (!cfg.bleOn) {
    const pillW = Math.max(44, Math.round(54 * sc));
    const pillH = Math.max(22, Math.round(27 * sc));
    const px = rightEdgeX - pillW;
    ctx.fillRect(px, cy - pillH * 0.5, pillW, pillH, rgba(col.rim, 0.09 * baseAlpha), pillH * 0.5);
    ctx.strokeRect(px, cy - pillH * 0.5, pillW, pillH, rgba(col.rim, 0.30 * baseAlpha), 0.9, pillH * 0.5);
    ctx.drawText("GPS", px + pillW * 0.5, cy + 0.5 * sc, {
      size: Math.max(11, Math.round(13.5 * sc)),
      font: "din",
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: rgba(col.core, 0.88 * baseAlpha),
      kern: 0.8 * sc
    });
    return;
  }

  const gears = ["P", "D", "R"];
  const activeGear = cfg.validGear || "D";
  const boxW = Math.max(26, Math.round(32 * sc));
  const itemH = Math.max(19, Math.round(24 * sc));
  const gapY = Math.max(4, Math.round(5.5 * sc));
  const totalH = itemH * 3 + gapY * 2;
  const startY = cy - totalH * 0.5;
  const px = rightEdgeX - boxW;

  ctx.fillRect(px - 3 * sc, startY - 4 * sc, boxW + 6 * sc, totalH + 8 * sc, "rgba(12, 11, 10, 0.58)", 10 * sc);
  ctx.strokeRect(px - 3 * sc, startY - 4 * sc, boxW + 6 * sc, totalH + 8 * sc, rgba(col.rim, 0.14 * baseAlpha), 0.9, 10 * sc);

  for (let i = 0; i < 3; i++) {
    const g = gears[i];
    const iy = startY + i * (itemH + gapY);
    const isAct = g === activeGear;
    if (isAct) {
      const pillRgb = cfg.isFault
        ? COLOR_WARN_RGB
        : (cfg.cruiseMix > 0.4 ? COLOR_AD_BLUE_RGB : col.mid);
      ctx.fillLinearGradient(
        px, iy, boxW, itemH,
        px, iy, px, iy + itemH,
        [rgba(mixRgb(pillRgb, col.core, 0.32), 0.95 * baseAlpha), rgba(pillRgb, 0.88 * baseAlpha)],
        [0, 1],
        6 * sc
      );
      ctx.drawText(g, px + boxW * 0.5, iy + itemH * 0.5 + 0.5 * sc, {
        size: Math.max(12, Math.round(15 * sc)),
        font: "din",
        weight: "heavy",
        align: "center",
        baseline: "middle",
        color: "#120F0D"
      });
    } else {
      ctx.drawText(g, px + boxW * 0.5, iy + itemH * 0.5 + 0.5 * sc, {
        size: Math.max(11, Math.round(13.5 * sc)),
        font: "din",
        weight: "semibold",
        align: "center",
        baseline: "middle",
        color: rgba(col.rim, 0.26 * baseAlpha)
      });
    }
  }
}

function drawRightUnitAndModeStack(ctx, leftEdgeX, cy, sc, cfg, baseAlpha) {
  const col = cfg.colors;

  ctx.drawText("km/h", leftEdgeX, cy - 16 * sc, {
    size: Math.max(13, Math.round(18 * sc)),
    font: "din",
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: rgba(col.rim, 0.82 * baseAlpha),
    kern: 0.9 * sc
  });

  const py = cy + 16 * sc;
  const pillH = Math.max(22, Math.round(27 * sc));

  // 断蓝牙且未手动选择模式（modeKey === null）且无故障/巡航时：优雅降级低饱和 -- 微胶囊
  if (!cfg.isFault && !cfg.isCruise && cfg.modeKey == null) {
    const pillW = Math.max(42, Math.round(50 * sc));
    ctx.fillRect(leftEdgeX, py - pillH * 0.5, pillW, pillH, rgba(col.rim, 0.08 * baseAlpha), pillH * 0.5);
    ctx.strokeRect(leftEdgeX, py - pillH * 0.5, pillW, pillH, rgba(col.rim, 0.26 * baseAlpha), 0.9, pillH * 0.5);
    ctx.drawText("--", leftEdgeX + pillW * 0.5, py + 0.5 * sc, {
      size: Math.max(11.5, Math.round(14 * sc)),
      font: "din",
      weight: "semibold",
      align: "center",
      baseline: "middle",
      color: rgba(col.rim, 0.62 * baseAlpha),
      monoDigits: true
    });
    return;
  }

  let labelTxt = RIDE_MODE_LABELS[cfg.modeKey] || "--";
  let dotRgb = col.mid;
  let borderRgb = col.rim;
  let textCol = rgba(col.core, 0.92 * baseAlpha);

  if (cfg.isFault) {
    labelTxt = "故障";
    dotRgb = COLOR_WARN_RGB;
    borderRgb = COLOR_WARN_RGB;
    textCol = rgba([255, 198, 194], 0.96 * baseAlpha);
  } else if (cfg.isCruise) {
    labelTxt = "定速巡航";
    dotRgb = COLOR_AD_BLUE_RGB;
    borderRgb = COLOR_AD_BLUE_RGB;
    textCol = rgba([214, 238, 255], 0.96 * baseAlpha);
  }

  const mStyle = {
    size: Math.max(11.5, Math.round(14.5 * sc)),
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: textCol
  };
  const tw = ctx.measureText(labelTxt, mStyle).width;
  const dotR = Math.max(2.6, 3.3 * sc);
  const pillW = tw + dotR * 2 + 22 * sc;

  ctx.fillRect(leftEdgeX, py - pillH * 0.5, pillW, pillH, rgba(dotRgb, 0.13 * baseAlpha), pillH * 0.5);
  ctx.strokeRect(leftEdgeX, py - pillH * 0.5, pillW, pillH, rgba(borderRgb, 0.36 * baseAlpha), 0.9, pillH * 0.5);
  ctx.fillCircle(leftEdgeX + 10 * sc + dotR, py, dotR, rgba(dotRgb, 0.95 * baseAlpha));
  ctx.drawText(labelTxt, leftEdgeX + 15 * sc + dotR * 2, py + 0.5 * sc, mStyle);
}

// ============================================================================
// 四、双向零点液态鎏金功率细轨（含 P 档 5C 超充 / 行程能效亮条）
// ============================================================================

function drawBiDirectionalPowerRail(ctx, x, cy, w, sc, d, state, cfg, baseAlpha) {
  const col = cfg.colors;
  const railH = Math.max(4.5, 5.8 * sc);
  const r = railH * 0.5;
  const labelY = cy - Math.max(14, 18 * sc);

  // P 档驻车态：插枪充电时展示 5C 实时充电功率与翡翠充能条；未充电时展示行程能耗与柔和香槟能效微亮条
  if (cfg.isPark) {
    if (cfg.isCharging) {
      ctx.drawText("充电功率", x, labelY, {
        size: Math.max(11.5, Math.round(14 * sc)),
        weight: "semibold",
        align: "left",
        baseline: "middle",
        color: rgba(COLOR_CHARGE_RGB, 0.94 * baseAlpha)
      });
      const absChgW = cfg.hasPower ? Math.abs(state.smoothPower) : null;
      const pParts = formatPowerParts(absChgW, cfg.powerUnitSetting, { autoKwThresholdW: 1000, kwDecimals: 2, highKwDecimals: 1 });
      const unitStr = " " + pParts.unit;
      const uStyle = {
        size: Math.max(11, Math.round(13.5 * sc)),
        font: "din",
        weight: "semibold",
        align: "right",
        baseline: "middle",
        color: rgba(COLOR_CHARGE_RGB, 0.80 * baseAlpha)
      };
      const uW = ctx.measureText(unitStr, uStyle).width;
      ctx.drawText(unitStr, x + w, labelY + 0.5 * sc, uStyle);
      ctx.drawText(pParts.num, x + w - uW, labelY, {
        size: Math.max(16, Math.round(21 * sc)),
        font: "din",
        weight: "bold",
        align: "right",
        baseline: "middle",
        color: rgba([174, 250, 214], 0.98 * baseAlpha),
        monoDigits: true
      });

      ctx.fillRect(x, cy - r, w, railH, "rgba(255, 250, 240, 0.08)", r);
      ctx.strokeRect(x, cy - r, w, railH, rgba(COLOR_CHARGE_RGB, 0.22 * baseAlpha), 0.7, r);
      const chgRatio = absChgW != null ? ZeewhoUtils.clamp(Math.pow(absChgW / 3200, 0.78), 0.14, 0.96) : 0.28;
      const fillW = Math.max(railH, w * chgRatio);
      ctx.fillLinearGradient(
        x, cy - r, fillW, railH,
        x, cy, x + fillW, cy,
        [rgba([32, 146, 98], 0.72 * baseAlpha), rgba(COLOR_CHARGE_RGB, 0.94 * baseAlpha), rgba([188, 255, 224], 0.98 * baseAlpha)],
        [0, 0.65, 1],
        r
      );
      const waveX = x + fillW * ((cfg.now * 0.75) % 1);
      ctx.drawRadialGlow(waveX, cy, Math.max(10, 18 * sc), rgba([224, 255, 238], 0.65 * baseAlpha), "rgba(0, 0, 0, 0)");
      return;
    }

    ctx.drawText("行程能耗", x, labelY, {
      size: Math.max(11, Math.round(13.5 * sc)),
      weight: "medium",
      align: "left",
      baseline: "middle",
      color: rgba(col.rim, 0.64 * baseAlpha)
    });
    const unitStyle = {
      size: Math.max(11, Math.round(13 * sc)),
      font: "din",
      weight: "semibold",
      align: "right",
      baseline: "middle",
      color: rgba(col.rim, 0.72 * baseAlpha)
    };
    const uW = ctx.measureText(" Wh/km", unitStyle).width;
    ctx.drawText(" Wh/km", x + w, labelY + 0.5 * sc, unitStyle);
    drawRollingNumber(ctx, state.rollers.parkWh, x + w - uW, labelY, {
      size: Math.max(15, Math.round(19.5 * sc)),
      font: "din",
      weight: "bold",
      align: "right",
      baseline: "middle",
      color: col.speedInk,
      monoDigits: true
    }, { align: "right", fallbackText: "--", baseAlpha: baseAlpha });

    ctx.fillRect(x, cy - r, w, railH, "rgba(255, 250, 240, 0.08)", r);
    ctx.strokeRect(x, cy - r, w, railH, rgba(col.rim, 0.14 * baseAlpha), 0.7, r);
    if (state.rollers.parkWh && state.rollers.parkWh.valid) {
      const effRatio = ZeewhoUtils.clamp(state.rollers.parkWh.scaledInt / 75, 0.14, 0.88);
      const fillW = Math.max(railH, w * effRatio);
      ctx.fillLinearGradient(
        x, cy - r, fillW, railH,
        x, cy, x + fillW, cy,
        [rgba(col.wash, 0.35 * baseAlpha), rgba(col.mid, 0.72 * baseAlpha), rgba(col.core, 0.88 * baseAlpha)],
        [0, 0.65, 1],
        r
      );
      ctx.drawRadialGlow(x + fillW - 1, cy, Math.max(7, 11 * sc), rgba(col.core, 0.35 * baseAlpha), "rgba(0, 0, 0, 0)");
    }
    return;
  }

  // 左端语义标题（动能回收高亮玉青 / 常规实时功率 + 峰值水印）
  const leftTitle = cfg.isRegen ? "动能回收" : "实时功率";
  const leftTitleCol = cfg.isRegen
    ? rgba(COLOR_REGEN_RGB, 0.95 * baseAlpha)
    : rgba(col.rim, 0.72 * baseAlpha);
  const titleStyle = {
    size: Math.max(11.5, Math.round(14 * sc)),
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: leftTitleCol
  };
  ctx.drawText(leftTitle, x, labelY, titleStyle);

  // 峰值功率优雅水印
  if (state.rollers.peakPower && state.rollers.peakPower.valid && !cfg.isRegen) {
    const tW = ctx.measureText(leftTitle, titleStyle).width;
    const peakStyle = {
      size: Math.max(10.5, Math.round(12.5 * sc)),
      font: "din",
      weight: "medium",
      align: "left",
      baseline: "middle",
      color: rgba(col.rim, 0.44 * baseAlpha),
      monoDigits: true
    };
    let px = x + tW + 10 * sc;
    ctx.drawText("峰值 ", px, labelY + 0.5 * sc, peakStyle);
    px += ctx.measureText("峰值 ", peakStyle).width;
    const numW = drawRollingNumber(ctx, state.rollers.peakPower, px, labelY + 0.5 * sc, peakStyle, {
      align: "left",
      baseAlpha: baseAlpha
    });
    ctx.drawText(" " + (state.peakPowerUnit || "W"), px + numW, labelY + 0.5 * sc, peakStyle);
  }

  // 右端实时功率大读数（临界阻尼 3D 滚轮）
  const pwrUnitStr = " " + (state.livePowerUnit || "W");
  const pwrUnitStyle = {
    size: Math.max(11.5, Math.round(14 * sc)),
    font: "din",
    weight: "semibold",
    align: "right",
    baseline: "middle",
    color: cfg.isRegen ? rgba(COLOR_REGEN_RGB, 0.88 * baseAlpha) : rgba(col.rim, 0.76 * baseAlpha)
  };
  const pwrUnitW = ctx.measureText(pwrUnitStr, pwrUnitStyle).width;
  ctx.drawText(pwrUnitStr, x + w, labelY + 1 * sc, pwrUnitStyle);
  drawRollingNumber(ctx, state.rollers.livePower, x + w - pwrUnitW, labelY, {
    size: Math.max(17, Math.round(23 * sc)),
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: rgba(col.pwrText, 0.98 * baseAlpha),
    monoDigits: true
  }, {
    align: "right",
    maxWidth: w * 0.48,
    fallbackText: "--",
    baseAlpha: baseAlpha,
    alwaysPerDigit: true
  });

  // 光学玻璃功率槽底轨
  ctx.fillRect(x, cy - r, w, railH, "rgba(255, 250, 240, 0.075)", r);
  ctx.strokeRect(x, cy - r, w, railH, rgba(col.rim, 0.14 * baseAlpha), 0.7, r);

  // 零点锚点位于 32%（左侧 32% 为回充玉青域，右侧 68% 为正向鎏金输出域）
  const zeroX = x + w * 0.32;
  const zeroGap = Math.max(4, 5.5 * sc);
  const curP = cfg.hasPower ? state.smoothPower : 0;

  if (cfg.hasPower && curP > 15) {
    const maxRight = Math.max(6, x + w - (zeroX + zeroGap));
    const ratio = ZeewhoUtils.clamp(Math.pow(curP / 6500, 0.85), 0.04, 1);
    const fillW = Math.max(railH, maxRight * ratio);
    const tipRgb = curP >= 3800 ? mixRgb(col.mid, [255, 214, 146], 0.55) : col.core;
    ctx.fillLinearGradient(
      zeroX + zeroGap, cy - r, fillW, railH,
      zeroX + zeroGap, cy, zeroX + zeroGap + fillW, cy,
      [rgba(col.wash, 0.65 * baseAlpha), rgba(col.mid, 0.92 * baseAlpha), rgba(tipRgb, 0.98 * baseAlpha)],
      [0, 0.58, 1],
      r
    );
    ctx.drawRadialGlow(
      zeroX + zeroGap + fillW - 1, cy, Math.max(8, (11 + 8 * cfg.boostMix) * sc),
      rgba(tipRgb, (0.42 + 0.25 * cfg.boostMix) * baseAlpha),
      "rgba(0, 0, 0, 0)"
    );
  } else if (cfg.hasPower && curP < -15 && !cfg.isCharging) {
    const maxLeft = Math.max(6, zeroX - zeroGap - x);
    const ratio = ZeewhoUtils.clamp(Math.pow(Math.abs(curP) / 1800, 0.82), 0.06, 1);
    const fillW = Math.max(railH, maxLeft * ratio);
    const fillX = zeroX - zeroGap - fillW;
    ctx.fillLinearGradient(
      fillX, cy - r, fillW, railH,
      fillX, cy, zeroX - zeroGap, cy,
      [rgba([168, 246, 216], 0.98 * baseAlpha), rgba(COLOR_REGEN_RGB, 0.86 * baseAlpha), rgba([32, 130, 98], 0.55 * baseAlpha)],
      [0, 0.45, 1],
      r
    );
    ctx.drawRadialGlow(
      fillX + 1, cy, Math.max(8, 13 * sc),
      rgba(COLOR_REGEN_RGB, 0.52 * baseAlpha),
      "rgba(0, 0, 0, 0)"
    );
  }

  // 零点精密铂金锚珠
  ctx.fillCircle(zeroX, cy, Math.max(2.6, 3.4 * sc), "#0B0A0A");
  ctx.fillCircle(zeroX, cy, Math.max(1.7, 2.3 * sc), cfg.hasPower ? rgba(col.core, 0.92 * baseAlpha) : rgba(col.rim, 0.35 * baseAlpha));
}

// ============================================================================
// 五、底部双联曜石磨砂玻璃浮台（4 层光学玻璃工艺）& 中央星环微光核
// ============================================================================

function drawObsidianGlassPanel(ctx, x, y, w, h, radius, col, baseAlpha, highlightRgb) {
  const r = Math.min(radius, Math.min(w, h) * 0.42);
  const rimCol = highlightRgb || col.rim;

  // 1) 深邃曜石垂直微渐变本体
  ctx.fillLinearGradient(
    x, y, w, h,
    x, y, x, y + h,
    [rgba(col.glassTop, 0.72 * baseAlpha), rgba(col.glassBot, 0.86 * baseAlpha)],
    [0, 1],
    r
  );

  // 2) 顶部 38% 3500K 柔和暖光斜向内漫反射
  ctx.save();
  ctx.clipRect(x, y, w, h, r);
  ctx.fillLinearGradient(
    x, y, w, h * 0.44,
    x + w * 0.5, y, x + w * 0.5, y + h * 0.44,
    [rgba(col.core, 0.052 * baseAlpha), rgba(col.core, 0.012 * baseAlpha), "rgba(0, 0, 0, 0)"],
    [0, 0.45, 1],
    0
  );
  ctx.restore();

  // 3) 极细四周低对比轮廓线（绝无厚重粗边框）
  ctx.strokeRect(x, y, w, h, rgba(rimCol, 0.095 * baseAlpha), 0.9, r);

  // 4) 标志性 0.8px 顶光香槟铂金渐变切边（中央柔亮，两端渐隐至 3%）
  const insetX = Math.min(r * 0.72, w * 0.12);
  const topW = Math.max(20, w - insetX * 2);
  ctx.fillLinearGradient(
    x + insetX, y, topW, 1.15,
    x + insetX, y, x + insetX + topW, y,
    [rgba(rimCol, 0.03 * baseAlpha), rgba(rimCol, 0.48 * baseAlpha), rgba(col.core, 0.56 * baseAlpha), rgba(rimCol, 0.48 * baseAlpha), rgba(rimCol, 0.03 * baseAlpha)],
    [0, 0.25, 0.50, 0.75, 1],
    0.5
  );
}

// 统一高奢曜石半透微胶囊（替代实心高饱和色块，保持全舱材质同源）
function drawSmokedStatusPill(ctx, rightX, cy, sc, text, accentRgb, baseAlpha, pulseAlpha) {
  const effA = baseAlpha * (pulseAlpha != null ? pulseAlpha : 1);
  const textCol = rgba(mixRgb(accentRgb, [255, 252, 246], 0.58), 0.96 * effA);
  const tStyle = {
    size: Math.max(9.5, Math.round(11.5 * sc)),
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: textCol
  };
  const tw = ctx.measureText(text, tStyle).width;
  const dotR = Math.max(2.1, 2.5 * sc);
  const pillH = Math.max(17, Math.round(20 * sc));
  const pillW = tw + dotR * 2 + 16 * sc;
  const px = rightX - pillW;

  ctx.fillRect(px, cy - pillH * 0.5, pillW, pillH, rgba(accentRgb, 0.16 * effA), pillH * 0.5);
  ctx.strokeRect(px, cy - pillH * 0.5, pillW, pillH, rgba(accentRgb, 0.52 * effA), 0.85, pillH * 0.5);
  ctx.fillCircle(px + 7.5 * sc + dotR, cy, dotR, rgba(accentRgb, 0.96 * effA));
  ctx.drawText(text, px + 11.5 * sc + dotR * 2, cy + 0.5 * sc, tStyle);
  return pillW;
}

function drawLeftEnergyObsidianWing(ctx, x, y, w, h, sc, d, state, cfg, baseAlpha) {
  const col = cfg.colors;
  const r = Math.max(12, Math.round(18 * cfg.u));
  const panelRim = cfg.isLowSoc ? COLOR_WARN_RGB : (cfg.isCharging ? COLOR_CHARGE_RGB : col.rim);
  drawObsidianGlassPanel(ctx, x, y, w, h, r, col, baseAlpha, panelRim);

  const padX = Math.round(ZeewhoUtils.clamp(w * 0.060, 14 * sc, 26 * sc));
  const padY = Math.round(ZeewhoUtils.clamp(h * 0.125, 12 * sc, 22 * sc));
  const contentW = Math.max(100, w - padX * 2);
  const headerY = y + padY + 4 * sc;

  // 顶行微标题：能源与续航 | 电压 + 曜石磨砂状态胶囊（充电/低电）
  ctx.drawText("能源与续航", x + padX, headerY, {
    size: Math.max(10.5, Math.round(13 * sc)),
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: rgba(col.rim, 0.64 * baseAlpha),
    kern: 0.6 * sc
  });

  let rightCur = x + w - padX;
  const voltStyle = {
    size: Math.max(11.5, Math.round(14.5 * sc)),
    font: "din",
    weight: "semibold",
    align: "right",
    baseline: "middle",
    color: cfg.isLowSoc ? rgba(COLOR_WARN_RGB, 0.94 * baseAlpha) : rgba(col.rim, 0.80 * baseAlpha),
    monoDigits: true
  };
  const vUnitW = ctx.measureText(" V", voltStyle).width;
  ctx.drawText(" V", rightCur, headerY + 0.5 * sc, voltStyle);
  const vNumW = drawRollingNumber(ctx, state.rollers.voltage, rightCur - vUnitW, headerY, voltStyle, {
    align: "right",
    fallbackText: "--",
    baseAlpha: baseAlpha
  });
  rightCur -= (vUnitW + vNumW) + 10 * sc;

  if (cfg.isLowSoc || cfg.isCharging) {
    drawSmokedStatusPill(
      ctx,
      rightCur,
      headerY,
      sc,
      cfg.isLowSoc ? "低电" : "充电",
      cfg.isLowSoc ? COLOR_WARN_RGB : COLOR_CHARGE_RGB,
      baseAlpha,
      cfg.isLowSoc ? cfg.warnPulse : 1
    );
  }

  // 中部双主数字区（严格对齐右浮台主数字与副行基准线）
  const mainY = y + h * 0.45;
  const capY = y + h * 0.67;
  const colSplitX = x + padX + contentW * 0.47;

  ctx.fillLinearGradient(
    colSplitX, y + h * 0.26, 0.9, h * 0.46,
    colSplitX, y + h * 0.26, colSplitX, y + h * 0.72,
    [rgba(col.rim, 0), rgba(col.rim, 0.24 * baseAlpha), rgba(col.rim, 0)],
    [0, 0.5, 1],
    0
  );

  const heroNumSize = Math.max(24, Math.round(Math.min(h * 0.27, contentW * 0.125, 43 * sc)));
  const unitSize = Math.max(12, Math.round(heroNumSize * 0.42));
  const capStyle = {
    size: Math.max(10, Math.round(12 * sc)),
    weight: "medium",
    align: "left",
    baseline: "middle",
    color: rgba(col.rim, 0.50 * baseAlpha)
  };

  // 左半：SOC %
  const socInk = cfg.isLowSoc ? rgba(COLOR_WARN_RGB, 0.98 * baseAlpha) : col.speedInk;
  const socNumStyle = {
    size: heroNumSize,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: socInk,
    monoDigits: true
  };
  const pctStyle = {
    size: unitSize,
    font: "din",
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: cfg.isLowSoc ? rgba(COLOR_WARN_RGB, 0.82 * baseAlpha) : rgba(col.rim, 0.70 * baseAlpha)
  };
  const pctW = ctx.measureText("%", pctStyle).width;
  const socMaxW = Math.max(40, (colSplitX - 10 * sc) - (x + padX) - pctW - 4 * sc);
  const socW = drawRollingNumber(ctx, state.rollers.soc, x + padX, mainY, socNumStyle, {
    align: "left",
    maxWidth: socMaxW,
    fallbackText: "--",
    baseAlpha: baseAlpha
  });
  ctx.drawText("%", x + padX + socW + 3 * sc, mainY + heroNumSize * 0.14, pctStyle);
  ctx.drawText("剩余电量", x + padX, capY, capStyle);

  // 右半：预计续航 km
  const rangeX = colSplitX + Math.round(ZeewhoUtils.clamp(contentW * 0.06, 12 * sc, 24 * sc));
  const rangeInk = cfg.isLowSoc
    ? rgba(COLOR_WARN_RGB, 0.95 * baseAlpha)
    : rgba(mixRgb(col.core, col.mid, 0.38), 0.98 * baseAlpha);
  const rangeNumStyle = {
    size: heroNumSize,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: rangeInk,
    monoDigits: true
  };
  const kmStyle = {
    size: unitSize,
    font: "din",
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: rgba(col.rim, 0.72 * baseAlpha)
  };
  const kmW = ctx.measureText("km", kmStyle).width;
  const rangeMaxW = Math.max(42, (x + w - padX) - rangeX - kmW - 5 * sc);
  const rangeW = drawRollingNumber(ctx, state.rollers.range, rangeX, mainY, rangeNumStyle, {
    align: "left",
    maxWidth: rangeMaxW,
    fallbackText: "--",
    baseAlpha: baseAlpha
  });
  ctx.drawText("km", rangeX + rangeW + 4 * sc, mainY + heroNumSize * 0.14, kmStyle);
  ctx.drawText("预计续航", rangeX, capY, capStyle);

  // 底部：无断点连续能量细光带（底边与右浮台功率波形槽基线像素级对齐）
  const barH = Math.max(4, 5.2 * sc);
  const barY = y + h - padY - barH * 0.5;
  ctx.fillRect(x + padX, barY - barH * 0.5, contentW, barH, "rgba(255, 250, 242, 0.09)", barH * 0.5);

  if (cfg.hasSoc && cfg.socRatio > 0.01) {
    const fillW = Math.max(barH, contentW * cfg.socRatio);
    let barLeftRgb = col.wash;
    let barRightRgb = col.core;
    if (cfg.isLowSoc) {
      barLeftRgb = [180, 44, 42];
      barRightRgb = [255, 118, 108];
    } else if (cfg.isCharging) {
      barLeftRgb = [36, 152, 102];
      barRightRgb = [148, 252, 198];
    }
    ctx.save();
    if (cfg.isLowSoc) ctx.setAlpha(baseAlpha * cfg.warnPulse);
    ctx.fillLinearGradient(
      x + padX, barY - barH * 0.5, fillW, barH,
      x + padX, barY, x + padX + fillW, barY,
      [rgba(barLeftRgb, 0.78), rgba(cfg.isLowSoc ? COLOR_WARN_RGB : (cfg.isCharging ? COLOR_CHARGE_RGB : col.mid), 0.94), rgba(barRightRgb, 0.98)],
      [0, 0.65, 1],
      barH * 0.5
    );
    if (cfg.isCharging) {
      const waveT = (cfg.now * 0.85) % 1;
      const wx = x + padX + fillW * waveT;
      ctx.drawRadialGlow(wx, barY, Math.max(10, 18 * sc), "rgba(220, 255, 236, 0.72)", "rgba(0, 0, 0, 0)");
    }
    ctx.restore();
  }
}

function drawCenterBreathingHaloCore(ctx, cx, cy, maxR, sc, cfg, baseAlpha) {
  const col = cfg.colors;
  const r = Math.min(maxR, Math.max(15, 21.5 * sc));

  // 严格优先级：故障 > 充电 > 定速巡航 > 动能回收 > P 档静谧 > 纯 GPS
  let coreRgb = col.mid;
  let subLabel = "";
  if (cfg.isFault) {
    coreRgb = COLOR_WARN_RGB;
    subLabel = "告警";
  } else if (cfg.isCharging) {
    coreRgb = COLOR_CHARGE_RGB;
    subLabel = "充电";
  } else if (cfg.isCruise) {
    coreRgb = COLOR_AD_BLUE_RGB;
    subLabel = "智驾";
  } else if (cfg.isRegen) {
    coreRgb = COLOR_REGEN_RGB;
    subLabel = "回收";
  } else if (cfg.isPark) {
    coreRgb = col.mid;
    subLabel = "静谧";
  } else if (!cfg.bleOn) {
    coreRgb = col.rim;
    subLabel = "GPS";
  }

  // 有下方状态字时微上移 5*sc 保持「核体 + 文案」整体视觉居中
  const orbY = subLabel ? (cy - 5 * sc) : cy;

  const pulse = cfg.haloMotion === "呼吸流光"
    ? (0.5 + 0.5 * Math.sin(cfg.now * (cfg.isPark ? 1.4 : 2.1)))
    : 0.5;
  const whisperR = r * (1.16 + 0.12 * pulse);
  const outerR = r * (0.90 + 0.12 * pulse);
  const midR = r * (0.60 + 0.08 * pulse);
  const pearlR = Math.max(3.0, r * 0.21);

  // 极细 0.65px 外圈 + 柔光呼吸环 + 珍珠内核晕
  ctx.drawRadialGlow(cx, orbY, whisperR * 1.38, rgba(coreRgb, (0.18 + 0.10 * pulse) * baseAlpha), "rgba(0, 0, 0, 0)");
  ctx.strokeCircle(cx, orbY, whisperR, rgba(coreRgb, (0.09 + 0.05 * pulse) * baseAlpha), 0.65);
  ctx.strokeCircle(cx, orbY, outerR, rgba(coreRgb, (0.20 + 0.10 * pulse) * baseAlpha), Math.max(0.8, 1.0 * sc));
  ctx.strokeCircle(cx, orbY, midR, rgba(mixRgb(coreRgb, col.core, 0.45), (0.38 + 0.18 * pulse) * baseAlpha), Math.max(1.0, 1.35 * sc));
  ctx.drawRadialGlow(cx, orbY, pearlR * 2.6, rgba(mixRgb(coreRgb, col.core, 0.65), (0.38 + 0.16 * pulse) * baseAlpha), "rgba(0, 0, 0, 0)");
  ctx.fillCircle(cx, orbY, pearlR, rgba(mixRgb(coreRgb, col.core, 0.78), (0.88 + 0.10 * pulse) * baseAlpha));

  if (subLabel) {
    ctx.drawText(subLabel, cx, orbY + r + 13 * sc, {
      size: Math.max(9.5, Math.round(11 * sc)),
      weight: "semibold",
      align: "center",
      baseline: "middle",
      color: rgba(mixRgb(coreRgb, col.core, 0.35), 0.78 * baseAlpha),
      kern: 0.8 * sc
    });
  }
}

function drawRightTripTireObsidianWing(ctx, x, y, w, h, sc, d, state, cfg, baseAlpha) {
  const col = cfg.colors;
  const r = Math.max(12, Math.round(18 * cfg.u));
  const panelRim = cfg.anyTireWarn ? COLOR_WARN_RGB : col.rim;
  drawObsidianGlassPanel(ctx, x, y, w, h, r, col, baseAlpha, panelRim);

  const padX = Math.round(ZeewhoUtils.clamp(w * 0.058, 13 * sc, 24 * sc));
  const padY = Math.round(ZeewhoUtils.clamp(h * 0.125, 12 * sc, 22 * sc));
  const contentW = Math.max(100, w - padX * 2);
  const headerY = y + padY + 4 * sc;

  const tripZoneW = cfg.showTire ? Math.round(contentW * 0.50) : contentW;

  // 左半：本次行程里程 + 时长 + 均速（严格与左浮台 45% / 67% 水平网格齐平）
  ctx.drawText("本次行程", x + padX, headerY, {
    size: Math.max(10.5, Math.round(13 * sc)),
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: rgba(col.rim, 0.64 * baseAlpha),
    kern: 0.6 * sc
  });

  const distY = y + h * 0.45;
  const subY = y + h * 0.67;
  const distSize = Math.max(22, Math.round(Math.min(h * 0.255, tripZoneW * 0.22, 38 * sc)));
  const kmUnitSize = Math.max(11.5, Math.round(distSize * 0.44));
  const kmStyle = {
    size: kmUnitSize,
    font: "din",
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: rgba(col.rim, 0.72 * baseAlpha)
  };
  const kmW = ctx.measureText("km", kmStyle).width;
  const distMaxW = Math.max(46, tripZoneW - kmW - 14 * sc);
  const distW = drawRollingNumber(ctx, state.rollers.tripDist, x + padX, distY, {
    size: distSize,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: col.speedInk,
    monoDigits: true
  }, {
    align: "left",
    maxWidth: distMaxW,
    fallbackText: "--",
    baseAlpha: baseAlpha
  });
  ctx.drawText("km", x + padX + distW + 4 * sc, distY + distSize * 0.14, kmStyle);

  // 副行：骑行时长 + 均速（严格位于功率微波形槽之上，永不重叠）
  const subStyle = {
    size: Math.max(11, Math.round(13.5 * sc)),
    font: "din",
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: rgba(col.rim, 0.78 * baseAlpha),
    monoDigits: true
  };
  const subMuted = {
    size: Math.max(10, Math.round(11.5 * sc)),
    weight: "medium",
    align: "left",
    baseline: "middle",
    color: rgba(col.rim, 0.48 * baseAlpha)
  };

  let curX = x + padX;
  if (state.rollers.tripHrs && state.rollers.tripHrs.valid && state.rollers.tripMins && state.rollers.tripMins.valid) {
    curX += drawRollingNumber(ctx, state.rollers.tripHrs, curX, subY, subStyle, { align: "left", baseAlpha: baseAlpha });
    ctx.drawText("h ", curX + 1 * sc, subY + 0.5 * sc, subMuted);
    curX += ctx.measureText("h ", subMuted).width + 2 * sc;
    curX += drawRollingNumber(ctx, state.rollers.tripMins, curX, subY, subStyle, { align: "left", baseAlpha: baseAlpha });
    ctx.drawText("m", curX + 1 * sc, subY + 0.5 * sc, subMuted);
    curX += ctx.measureText("m", subMuted).width;
  } else {
    ctx.drawText("--", curX, subY, subStyle);
    curX += ctx.measureText("--", subStyle).width;
  }

  const avgKmh = d && d.speed && d.speed.avgKmh != null && isFinite(Number(d.speed.avgKmh))
    ? Math.round(Number(d.speed.avgKmh))
    : null;
  if (avgKmh != null && curX + 52 * sc < x + padX + tripZoneW) {
    ctx.drawText(" · 均 ", curX + 4 * sc, subY + 0.5 * sc, subMuted);
    curX += ctx.measureText(" · 均 ", subMuted).width + 4 * sc;
    ctx.drawText(String(avgKmh), curX, subY, subStyle);
  }

  // 独立低区槽带：丝绒实时功率微波形（顶边严格低于 subY 10px+，底边与左浮台能量条像素级对齐）
  if (cfg.showPowerCurve && cfg.hasPower) {
    const curveBotY = y + h - padY;
    const curveTopLimit = subY + Math.max(11, 13 * sc);
    const curveH = Math.max(12, Math.min(20 * sc, curveBotY - curveTopLimit));
    const curveY = curveBotY - curveH;
    const curveW = Math.max(48, tripZoneW - (cfg.showTire ? 12 * sc : 0));
    if (curveH >= 10) {
      ctx.save();
      ctx.clipRect(x + padX - 2, curveY - 3, curveW + 6, curveH + 6, 0);
      drawVelvetPowerCurve(ctx, x + padX, curveY, curveW, curveH, sc, state.powerHistory, col, baseAlpha, cfg.isCharging);
      ctx.restore();
    }
  }

  // 右半：极简工业俯视两轮轴线胎压雕塑（受 showTire 控制）
  if (cfg.showTire) {
    const splitX = x + padX + tripZoneW + 2 * sc;
    ctx.fillLinearGradient(
      splitX, y + h * 0.22, 0.9, h * 0.58,
      splitX, y + h * 0.22, splitX, y + h * 0.80,
      [rgba(col.rim, 0), rgba(col.rim, 0.22 * baseAlpha), rgba(col.rim, 0)],
      [0, 0.5, 1],
      0
    );

    const tireZoneX = splitX + 10 * sc;
    const tireZoneW = Math.max(70, (x + w - padX) - tireZoneX);
    drawTwoWheelTireSculpture(ctx, tireZoneX, y + padY * 0.8, tireZoneW, h - padY * 1.6, sc, state, cfg, baseAlpha);
  }
}

function drawVelvetPowerCurve(ctx, x, y, w, h, sc, history, col, baseAlpha, isCharging) {
  if (!history || history.length < 2 || w < 40 || h < 10) return;
  const n = history.length;
  const zeroY = y + h * 0.78;

  ctx.drawLine(x, zeroY, x + w, zeroY, rgba(col.rim, 0.12 * baseAlpha), 0.7, "butt");

  ctx.beginPath();
  ctx.moveTo(x, zeroY);
  let lastVal = 0;
  let lastPx = x;
  let lastPy = zeroY;
  for (let i = 0; i < n; i++) {
    const px = x + (w * i) / (n - 1);
    const val = history[i];
    const py = val >= 0
      ? zeroY - ZeewhoUtils.clamp(val / 6200, 0, 1) * (zeroY - y)
      : zeroY + ZeewhoUtils.clamp(Math.abs(val) / 1800, 0, 1) * (y + h - zeroY);
    ctx.lineTo(px, py);
    lastVal = val;
    lastPx = px;
    lastPy = py;
  }
  ctx.lineTo(x + w, zeroY);
  ctx.closePath();
  const areaRgb = isCharging ? COLOR_CHARGE_RGB : (lastVal < -15 ? COLOR_REGEN_RGB : col.mid);
  ctx.fillPath(rgba(areaRgb, 0.16 * baseAlpha));

  for (let i = 1; i < n; i++) {
    const x0 = x + (w * (i - 1)) / (n - 1);
    const x1 = x + (w * i) / (n - 1);
    const v0 = history[i - 1];
    const v1 = history[i];
    const y0 = v0 >= 0
      ? zeroY - ZeewhoUtils.clamp(v0 / 6200, 0, 1) * (zeroY - y)
      : zeroY + ZeewhoUtils.clamp(Math.abs(v0) / 1800, 0, 1) * (y + h - zeroY);
    const y1 = v1 >= 0
      ? zeroY - ZeewhoUtils.clamp(v1 / 6200, 0, 1) * (zeroY - y)
      : zeroY + ZeewhoUtils.clamp(Math.abs(v1) / 1800, 0, 1) * (y + h - zeroY);
    const segRgb = isCharging ? COLOR_CHARGE_RGB : ((v0 < -15 || v1 < -15) ? COLOR_REGEN_RGB : col.rim);
    const fade = 0.28 + 0.64 * (i / n);
    ctx.drawLine(x0, y0, x1, y1, rgba(segRgb, fade * 0.78 * baseAlpha), Math.max(1.15, 1.45 * sc), "round");
  }

  const tipRgb = isCharging ? COLOR_CHARGE_RGB : (lastVal < -15 ? COLOR_REGEN_RGB : col.core);
  ctx.fillCircle(lastPx, lastPy, Math.max(1.8, 2.3 * sc), rgba(tipRgb, 0.94 * baseAlpha));
}

// 理想/Poliform 级极简工业俯视两轮轮廓（水滴对称车身、车把轻拱置前轮后方不压胎、干净外侧引线）
function drawTwoWheelTireSculpture(ctx, x, y, w, h, sc, state, cfg, baseAlpha) {
  const col = cfg.colors;
  const headerY = y + 6 * sc;
  ctx.drawText("双轮胎压", x, headerY, {
    size: Math.max(10.5, Math.round(13 * sc)),
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: cfg.anyTireWarn ? rgba(COLOR_WARN_RGB, 0.95 * baseAlpha) : rgba(col.rim, 0.64 * baseAlpha),
    kern: 0.6 * sc
  });

  const diagramTop = y + Math.max(20, 24 * sc);
  const diagramH = Math.max(58, h - (diagramTop - y) - 4 * sc);
  const bikeCx = x + Math.max(16 * sc, Math.min(25 * sc, w * 0.17));
  const frontY = diagramTop + diagramH * 0.22;
  const rearY = diagramTop + diagramH * 0.78;

  const fwW = Math.max(5.8, 7.4 * sc);
  const fwH = Math.max(14, 18.5 * sc);
  const rwW = Math.max(7.0, 9.0 * sc);
  const rwH = Math.max(16, 20.5 * sc);

  // 1) 单一对称流线水滴车身剪影（前轮后缘平滑延展至后轮前缘，无内部杂乱交叉线）
  const bodyTopY = frontY + fwH * 0.42;
  const bodyBotY = rearY - rwH * 0.42;
  const bodyMidY = bodyTopY + (bodyBotY - bodyTopY) * 0.44;
  const bodyHalfW = Math.max(5.5, 7.2 * sc);

  ctx.beginPath();
  ctx.moveTo(bikeCx, bodyTopY);
  ctx.quadTo(bikeCx + bodyHalfW * 1.15, bodyMidY, bikeCx + rwW * 0.34, bodyBotY);
  ctx.lineTo(bikeCx - rwW * 0.34, bodyBotY);
  ctx.quadTo(bikeCx - bodyHalfW * 1.15, bodyMidY, bikeCx, bodyTopY);
  ctx.closePath();
  ctx.fillPath(rgba(col.rim, 0.08 * baseAlpha));
  ctx.strokePath(rgba(col.rim, 0.30 * baseAlpha), 0.85, "round", "round");

  // 2) 短车把轻拱置于前轮略后方（绝不横穿前轮胶囊）
  const barY = frontY + fwH * 0.52;
  const barSpan = Math.max(10, 13 * sc);
  ctx.beginPath();
  ctx.moveTo(bikeCx - barSpan, barY + 3.2 * sc);
  ctx.quadTo(bikeCx, barY - 1.2 * sc, bikeCx + barSpan, barY + 3.2 * sc);
  ctx.strokePath(rgba(col.rim, 0.52 * baseAlpha), Math.max(1.15, 1.4 * sc), "round", "round");

  // 3) 饱满圆角胶囊前后轮（深曜石填心 + 金属描边，异常轮位柔和绯红泛光）
  drawSculptedTireWheel(ctx, bikeCx, frontY, fwW, fwH, cfg.fTireWarn, cfg.fBar != null, col, cfg.warnPulse, baseAlpha);
  drawSculptedTireWheel(ctx, bikeCx, rearY, rwW, rwH, cfg.rTireWarn, cfg.rBar != null, col, cfg.warnPulse, baseAlpha);

  // 4) 轮缘外侧干净水平标引线 + 前后独立读数
  const readoutX = bikeCx + barSpan + 11 * sc;
  const readoutMaxW = Math.max(56, (x + w) - readoutX);

  drawTireMetricRow(ctx, bikeCx + fwW * 0.5 + 3.5 * sc, readoutX, frontY, readoutMaxW, sc, "前", state.rollers.tireFBar, state.rollers.tireFTemp, cfg.fTireWarn, col, cfg.warnPulse, baseAlpha);
  drawTireMetricRow(ctx, bikeCx + rwW * 0.5 + 3.5 * sc, readoutX, rearY, readoutMaxW, sc, "后", state.rollers.tireRBar, state.rollers.tireRTemp, cfg.rTireWarn, col, cfg.warnPulse, baseAlpha);
}

function drawSculptedTireWheel(ctx, cx, cy, w, h, isWarn, hasVal, col, warnPulse, baseAlpha) {
  const r = w * 0.48;
  if (isWarn) {
    ctx.drawRadialGlow(cx, cy, Math.max(w, h) * 0.95, rgba(COLOR_WARN_RGB, 0.46 * warnPulse * baseAlpha), "rgba(0, 0, 0, 0)");
  }
  const fillCol = isWarn
    ? rgba(COLOR_WARN_RGB, 0.62 * warnPulse * baseAlpha)
    : (hasVal ? "rgba(14, 13, 12, 0.88)" : "rgba(18, 19, 22, 0.65)");
  const strokeCol = isWarn
    ? rgba([255, 160, 152], 0.96 * baseAlpha)
    : (hasVal ? rgba(col.rim, 0.82 * baseAlpha) : rgba(col.rim, 0.28 * baseAlpha));
  ctx.fillRect(cx - w * 0.5, cy - h * 0.5, w, h, fillCol, r);
  ctx.strokeRect(cx - w * 0.5, cy - h * 0.5, w, h, strokeCol, 1.15, r);
}

function drawTireMetricRow(ctx, lineFromX, x, cy, maxW, sc, posTag, barRoller, tempRoller, isWarn, col, warnPulse, baseAlpha) {
  const lineEndX = x - 5 * sc;
  const lineCol = isWarn ? rgba(COLOR_WARN_RGB, 0.72 * baseAlpha) : rgba(col.rim, 0.28 * baseAlpha);
  if (lineEndX > lineFromX + 2) {
    ctx.drawLine(lineFromX, cy, lineEndX, cy, lineCol, 0.8, "round");
    ctx.fillCircle(lineEndX, cy, Math.max(1.2, 1.5 * sc), lineCol);
  }

  if (isWarn) {
    const pH = Math.max(22, 26 * sc);
    ctx.save();
    ctx.setAlpha(baseAlpha * warnPulse);
    ctx.fillRect(x - 3 * sc, cy - pH * 0.5, maxW + 5 * sc, pH, rgba(COLOR_WARN_RGB, 0.18), 7 * sc);
    ctx.strokeRect(x - 3 * sc, cy - pH * 0.5, maxW + 5 * sc, pH, rgba(COLOR_WARN_RGB, 0.62), 0.85, 7 * sc);
    ctx.restore();
  }

  let curX = x + 1 * sc;
  const tagSize = Math.max(10, Math.round(12 * sc));
  ctx.drawText(posTag, curX, cy + 0.5 * sc, {
    size: tagSize,
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: isWarn ? rgba([255, 188, 182], 0.96 * baseAlpha) : rgba(col.rim, 0.58 * baseAlpha)
  });
  curX += tagSize + 5 * sc;

  const numStyle = {
    size: Math.max(15, Math.round(20.5 * sc)),
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: isWarn ? rgba([255, 132, 124], 0.98 * baseAlpha) : col.speedInk,
    monoDigits: true
  };
  const unitStyle = {
    size: Math.max(9.5, Math.round(11.5 * sc)),
    font: "din",
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: isWarn ? rgba([255, 168, 160], 0.85 * baseAlpha) : rgba(col.rim, 0.56 * baseAlpha)
  };
  const numW = drawRollingNumber(ctx, barRoller, curX, cy, numStyle, {
    align: "left",
    fallbackText: "--",
    baseAlpha: baseAlpha
  });
  curX += numW + 2.5 * sc;
  ctx.drawText("bar", curX, cy + 2 * sc, unitStyle);
  curX += ctx.measureText("bar", unitStyle).width;

  const tempStyle = {
    size: Math.max(10.5, Math.round(13 * sc)),
    font: "din",
    weight: "semibold",
    align: "right",
    baseline: "middle",
    color: rgba(col.rim, 0.62 * baseAlpha),
    monoDigits: true
  };
  if (tempRoller && tempRoller.valid && curX + 34 * sc <= x + maxW) {
    const degW = ctx.measureText("°", tempStyle).width;
    ctx.drawText("°", x + maxW, cy + 0.5 * sc, tempStyle);
    drawRollingNumber(ctx, tempRoller, x + maxW - degW, cy + 0.5 * sc, tempStyle, {
      align: "right",
      baseAlpha: baseAlpha
    });
  }
}

// ============================================================================
// 六、高德导航无损分屏（左 45% 驾驶圣殿 + 轻盈 HUD 红绿灯薄条 + 右 53% 齐平无界地图）
// ============================================================================

function drawNavSplitSanctuaryStage(ctx, d, state, cfg) {
  const navMix = cfg.navMix;
  const col = cfg.colors;
  const innerX = cfg.innerX;
  const innerW = cfg.innerW;
  const bodyTop = cfg.bodyTop;
  const bodyBot = cfg.bodyBot;
  const bodyH = cfg.bodyH;
  const u = cfg.u;
  const sc = Math.min(bodyH / 485, innerW / 960);

  const gapX = Math.round(ZeewhoUtils.clamp(innerW * 0.020, 12 * u, 24 * u));
  const leftW = Math.round(innerW * 0.445);
  const rightX = innerX + leftW + gapX;
  const rightW = Math.max(160, innerX + innerW - rightX);
  const leftCx = innerX + leftW * 0.5;

  ctx.save();
  ctx.setAlpha(navMix);

  // 1) 左翼主驾专属星环光拱（自然羽化收尾，取消右图上方孤立悬空细线）
  const haloPeakY = bodyTop + Math.round(bodyH * 0.022);
  const haloDrop = Math.round(ZeewhoUtils.clamp(bodyH * 0.024, 7 * sc, 14 * sc));
  drawPanoramicStarRing(ctx, innerX + 6 * sc, innerX + leftW - 6 * sc, haloPeakY, haloDrop, sc * 0.88, cfg, {
    showCrownSpot: false,
    baseAlpha: navMix
  });

  // 2) OTA 8.0 轻盈 HUD 悬浮薄条（转向引导 + 曜石红宝石红绿灯读秒胶囊）
  const pillTop = haloPeakY + haloDrop + Math.round(bodyH * 0.022);
  const pillH = Math.round(ZeewhoUtils.clamp(bodyH * 0.106, 40, 52 * u));
  drawNavTurnRedLightPill(ctx, innerX, pillTop, leftW, pillH, sc, d.nav, col, navMix);

  // 3) 左侧底部：紧凑曜石玻璃能源（含电压 V！）+ 里程 + 双轮胎压 100% T1 零丢失兜底舱
  const dockH = Math.round(ZeewhoUtils.clamp(bodyH * (cfg.showTire ? 0.242 : 0.172), cfg.showTire ? 88 : 64, cfg.showTire ? 124 * u : 90 * u));
  const dockTop = bodyBot - dockH - Math.round(ZeewhoUtils.clamp(bodyH * 0.018, 5, 10 * u));
  drawNavLeftSanctuaryDock(ctx, innerX, dockTop, leftW, dockH, sc, d, state, cfg, navMix);

  // 4) 左侧中区：T0 巨幅等宽车速 + 同源鎏金立体挡位 + 精致模式胶囊 + 双向零点功率轨
  const midTop = pillTop + pillH + Math.round(bodyH * 0.014);
  const midH = Math.max(100, dockTop - midTop - Math.round(bodyH * 0.016));
  const spdCy = midTop + midH * 0.37;
  const pwrY = midTop + midH * 0.83;

  const spdSize = Math.round(Math.min(midH * 0.56, leftW * 0.29, 108 * sc) * cfg.speedFontScale);
  ctx.setShadow(14 * sc, "rgba(0, 0, 0, 0.72)", 0, 3 * sc);
  const spdW = drawRollingNumber(ctx, state.rollers.mainSpeed, leftCx - 12 * sc, spdCy, {
    size: spdSize,
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: col.speedInk,
    monoDigits: true
  }, {
    stretchX: 1.03,
    align: "center",
    maxWidth: leftW * 0.52,
    fallbackText: "--",
    baseAlpha: navMix,
    alwaysPerDigit: true,
    clipHalfFactor: 0.55,
    dimLeadingZeros: cfg.showLeadingZero,
    ghostColor: rgba(col.rim, 0.20),
    batteryFill: cfg.speedBatteryFill
  });
  ctx.clearShadow();

  // 左侧挡位：与主舞台同源的立体鎏金挡位徽章（断蓝牙显示 GPS 胶囊）
  const spdHalf = Math.max(spdSize * 0.52, spdW * 0.5);
  const gearRightX = Math.max(innerX + 34 * sc, (leftCx - 12 * sc) - spdHalf - 16 * sc);
  if (cfg.bleOn) {
    const gBoxW = Math.max(26, Math.round(31 * sc));
    const gBoxH = Math.max(24, Math.round(29 * sc));
    const gx = gearRightX - gBoxW;
    const gy = spdCy - gBoxH * 0.5;
    const gearLetter = cfg.isFault ? "!" : (cfg.validGear || "D");
    const gearRgb = cfg.isFault ? COLOR_WARN_RGB : (cfg.cruiseMix > 0.4 ? COLOR_AD_BLUE_RGB : col.mid);
    ctx.fillRect(gx - 3 * sc, gy - 3 * sc, gBoxW + 6 * sc, gBoxH + 6 * sc, "rgba(12, 11, 10, 0.56)", 9 * sc);
    ctx.strokeRect(gx - 3 * sc, gy - 3 * sc, gBoxW + 6 * sc, gBoxH + 6 * sc, rgba(col.rim, 0.16 * navMix), 0.85, 9 * sc);
    ctx.fillLinearGradient(
      gx, gy, gBoxW, gBoxH,
      gx, gy, gx, gy + gBoxH,
      [rgba(mixRgb(gearRgb, col.core, 0.32), 0.95 * navMix), rgba(gearRgb, 0.88 * navMix)],
      [0, 1],
      6.5 * sc
    );
    ctx.drawText(gearLetter, gx + gBoxW * 0.5, spdCy + 0.5 * sc, {
      size: Math.max(12.5, Math.round(15.5 * sc)),
      font: "din",
      weight: "heavy",
      align: "center",
      baseline: "middle",
      color: "#120F0D"
    });
  } else {
    const gW = Math.max(38, Math.round(44 * sc));
    const gH = Math.max(20, Math.round(24 * sc));
    ctx.fillRect(gearRightX - gW, spdCy - gH * 0.5, gW, gH, rgba(col.rim, 0.10 * navMix), gH * 0.5);
    ctx.strokeRect(gearRightX - gW, spdCy - gH * 0.5, gW, gH, rgba(col.rim, 0.30 * navMix), 0.85, gH * 0.5);
    ctx.drawText("GPS", gearRightX - gW * 0.5, spdCy + 0.5 * sc, {
      size: Math.max(10.5, Math.round(12 * sc)),
      font: "din",
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: rgba(col.core, 0.88 * navMix)
    });
  }

  // 右侧：km/h + 同源曜石磨砂骑行模式微胶囊
  const rightStackX = (leftCx - 12 * sc) + spdHalf + 14 * sc;
  ctx.drawText("km/h", rightStackX, spdCy - 13 * sc, {
    size: Math.max(11.5, Math.round(15 * sc)),
    font: "din",
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: rgba(col.rim, 0.78 * navMix)
  });

  const navModeY = spdCy + 13 * sc;
  const navPillH = Math.max(19, Math.round(23 * sc));
  if (!cfg.isFault && !cfg.isCruise && cfg.modeKey == null) {
    const pW = Math.max(34, Math.round(40 * sc));
    ctx.fillRect(rightStackX, navModeY - navPillH * 0.5, pW, navPillH, rgba(col.rim, 0.08 * navMix), navPillH * 0.5);
    ctx.strokeRect(rightStackX, navModeY - navPillH * 0.5, pW, navPillH, rgba(col.rim, 0.24 * navMix), 0.85, navPillH * 0.5);
    ctx.drawText("--", rightStackX + pW * 0.5, navModeY + 0.5 * sc, {
      size: Math.max(10.5, Math.round(12.5 * sc)),
      font: "din",
      weight: "semibold",
      align: "center",
      baseline: "middle",
      color: rgba(col.rim, 0.62 * navMix)
    });
  } else {
    const mTxt = cfg.isFault ? "故障" : (cfg.isCruise ? "巡航" : (RIDE_MODE_LABELS[cfg.modeKey] || "--"));
    const mRgb = cfg.isFault ? COLOR_WARN_RGB : (cfg.isCruise ? COLOR_AD_BLUE_RGB : col.mid);
    const mStyle = {
      size: Math.max(10.5, Math.round(12.5 * sc)),
      weight: "semibold",
      align: "left",
      baseline: "middle",
      color: rgba(mixRgb(mRgb, col.core, 0.55), 0.94 * navMix)
    };
    const mTw = ctx.measureText(mTxt, mStyle).width;
    const dotR = Math.max(2.1, 2.6 * sc);
    const mPw = mTw + dotR * 2 + 16 * sc;
    ctx.fillRect(rightStackX, navModeY - navPillH * 0.5, mPw, navPillH, rgba(mRgb, 0.14 * navMix), navPillH * 0.5);
    ctx.strokeRect(rightStackX, navModeY - navPillH * 0.5, mPw, navPillH, rgba(mRgb, 0.38 * navMix), 0.85, navPillH * 0.5);
    ctx.fillCircle(rightStackX + 7.5 * sc + dotR, navModeY, dotR, rgba(mRgb, 0.95 * navMix));
    ctx.drawText(mTxt, rightStackX + 11.5 * sc + dotR * 2, navModeY + 0.5 * sc, mStyle);
  }

  // 紧凑双向零点功率轨
  drawBiDirectionalPowerRail(ctx, innerX + 6 * sc, pwrY, leftW - 12 * sc, sc * 0.90, d, state, cfg, navMix);

  // 5) 右侧高德无界圆角导航视窗（顶底与左侧上下边界像素级完全齐平！）
  const navY = pillTop;
  const navH = Math.max(130, (dockTop + dockH) - navY);
  const navR = Math.max(14, Math.round(18 * u));

  ctx.fillRect(rightX, navY, rightW, navH, "#090A0D", navR);
  ctx.restore();

  const navAccentHex = cfg.isCruise ? "#4DA8FF" : rgbToHex(col.mid);
  ctx.drawNavViewport(rightX, navY, rightW, navH, {
    style: "seamless",
    accentColor: navAccentHex,
    bgColor: "#0A0B0F",
    radius: navR,
    alpha: navMix
  });

  // 贴合右侧视窗顶沿倒角的 0.8px 渐隐香槟顶光切边 + 极细周框（消除任何双线错位）
  ctx.save();
  ctx.setAlpha(navMix);
  ctx.strokeRect(rightX, navY, rightW, navH, rgba(col.rim, 0.12), 0.9, navR);
  const sheenInset = Math.min(navR * 0.85, rightW * 0.10);
  ctx.fillLinearGradient(
    rightX + sheenInset, navY, Math.max(20, rightW - sheenInset * 2), 1.1,
    rightX + sheenInset, navY, rightX + rightW - sheenInset, navY,
    [rgba(col.rim, 0.02), rgba(col.rim, 0.48), rgba(col.core, 0.56), rgba(col.rim, 0.48), rgba(col.rim, 0.02)],
    [0, 0.25, 0.50, 0.75, 1],
    0.5
  );
  ctx.restore();
}

function drawNavTurnRedLightPill(ctx, x, y, w, h, sc, nav, col, baseAlpha) {
  const r = Math.max(11, Math.round(13 * sc));
  drawObsidianGlassPanel(ctx, x, y, w, h, r, col, baseAlpha, col.rim);
  if (!nav) return;

  const padX = Math.max(10, Math.round(13 * sc));
  const midY = y + h * 0.5;

  // 左侧矢量转向箭头
  const iconCx = x + padX + 11 * sc;
  drawNavManeuverGlyph(ctx, nav.maneuver || "straight", iconCx, midY, sc * 0.96, rgba(col.core, 0.96 * baseAlpha));

  // 右侧：高奢半透曜石红宝石/翡翠红绿灯读秒胶囊（与地图内置实心红标拉开质感层级、零打架）
  const hasRed = nav.redLightSec != null && Number(nav.redLightSec) > 0;
  const hasGreen = !hasRed && Boolean(nav.greenLight);
  let rightReserve = padX;

  if (hasRed || hasGreen) {
    const tlTxt = hasRed ? (Math.round(Number(nav.redLightSec)) + "s") : "绿灯";
    const tlRgb = hasRed ? COLOR_WARN_RGB : COLOR_CHARGE_RGB;
    const tlStyle = {
      size: Math.max(12, Math.round(14.5 * sc)),
      font: "din",
      weight: "bold",
      align: "left",
      baseline: "middle",
      color: rgba(mixRgb(tlRgb, [255, 255, 255], 0.78), 0.98 * baseAlpha),
      monoDigits: true
    };
    const dotR = Math.max(2.6, 3.2 * sc);
    const tw = ctx.measureText(tlTxt, tlStyle).width;
    const pillW = Math.max(50 * sc, tw + dotR * 2 + 22 * sc);
    const pillH = Math.max(22, Math.min(h - 12 * sc, 26 * sc));
    const px = x + w - padX - pillW;
    ctx.fillRect(px, midY - pillH * 0.5, pillW, pillH, rgba(tlRgb, 0.22 * baseAlpha), pillH * 0.5);
    ctx.strokeRect(px, midY - pillH * 0.5, pillW, pillH, rgba(tlRgb, 0.72 * baseAlpha), 0.95, pillH * 0.5);
    ctx.fillCircle(px + 9 * sc + dotR, midY, dotR, rgba(tlRgb, 0.98 * baseAlpha));
    ctx.drawText(tlTxt, px + 13.5 * sc + dotR * 2, midY + 0.5 * sc, tlStyle);
    rightReserve = padX + pillW + 10 * sc;
  } else if (nav.remainDistanceM != null && isFinite(Number(nav.remainDistanceM))) {
    const remTxt = "剩 " + ZeewhoUtils.formatDistance(Number(nav.remainDistanceM));
    const remStyle = {
      size: Math.max(11, Math.round(12.5 * sc)),
      font: "din",
      weight: "semibold",
      align: "right",
      baseline: "middle",
      color: rgba(col.rim, 0.78 * baseAlpha),
      monoDigits: true
    };
    ctx.drawText(remTxt, x + w - padX, midY, remStyle);
    rightReserve = padX + ctx.measureText(remTxt, remStyle).width + 10 * sc;
  }

  // 中间距离 + 路口路名
  const textX = iconCx + 19 * sc;
  const textMaxW = Math.max(60, (x + w - rightReserve) - textX);
  const turnDist = nav.turnDistanceM != null && isFinite(Number(nav.turnDistanceM))
    ? ZeewhoUtils.formatDistance(Number(nav.turnDistanceM))
    : "--";
  const maneuverName = formatManeuverShortName(nav.maneuver);
  ctx.drawText(turnDist + "  " + maneuverName, textX, y + h * 0.34, {
    size: Math.max(12.5, Math.round(15.5 * sc)),
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: col.speedInk,
    monoDigits: true,
    maxWidth: textMaxW
  });

  const roadLabel = nav.nextRoadName
    ? ("进入 " + nav.nextRoadName)
    : (nav.roadName || "沿当前道路行驶");
  ctx.drawText(roadLabel, textX, y + h * 0.72, {
    size: Math.max(10, Math.round(11.5 * sc)),
    weight: "medium",
    align: "left",
    baseline: "middle",
    color: rgba(col.rim, 0.64 * baseAlpha),
    maxWidth: textMaxW
  });
}

function drawNavLeftSanctuaryDock(ctx, x, y, w, h, sc, d, state, cfg, baseAlpha) {
  const col = cfg.colors;
  const r = Math.max(12, Math.round(15 * sc));
  const rimCol = (cfg.isLowSoc || cfg.anyTireWarn) ? COLOR_WARN_RGB : col.rim;
  drawObsidianGlassPanel(ctx, x, y, w, h, r, col, baseAlpha, rimCol);

  const padX = Math.max(11, Math.round(15 * sc));
  const contentW = Math.max(80, w - padX * 2);

  // 第一行：SOC% + 预计续航 km + 电池电压 V（左） | 本次里程 km（右）—— T1 100% 零丢失
  const row1Y = cfg.showTire ? (y + h * 0.27) : (y + h * 0.40);
  const numSize = Math.max(15.5, Math.round(20.5 * sc));
  const unitSize = Math.max(10, Math.round(12 * sc));

  // 先测量右对齐本次里程，确保左区电压永不碰撞
  const tripUnitStyle = {
    size: unitSize,
    font: "din",
    weight: "semibold",
    align: "right",
    baseline: "middle",
    color: rgba(col.rim, 0.66 * baseAlpha)
  };
  const tripNumStyle = {
    size: Math.max(14.5, Math.round(18.5 * sc)),
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: col.speedInk,
    monoDigits: true
  };
  const tripLblStyle = {
    size: Math.max(9.5, Math.round(11 * sc)),
    weight: "medium",
    align: "right",
    baseline: "middle",
    color: rgba(col.rim, 0.50 * baseAlpha)
  };
  const tripKmW = ctx.measureText(" km", tripUnitStyle).width;
  ctx.drawText(" km", x + w - padX, row1Y + 2 * sc, tripUnitStyle);
  const tripNumW = drawRollingNumber(ctx, state.rollers.tripDist, x + w - padX - tripKmW, row1Y, tripNumStyle, {
    align: "right", fallbackText: "--", baseAlpha: baseAlpha
  });
  const tripLblW = ctx.measureText("本次 ", tripLblStyle).width;
  ctx.drawText("本次 ", x + w - padX - tripKmW - tripNumW - 2 * sc, row1Y + 1.5 * sc, tripLblStyle);
  const rightBlockLeft = x + w - padX - tripKmW - tripNumW - tripLblW - 10 * sc;

  let curX = x + padX;
  const socStyle = {
    size: numSize,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: cfg.isLowSoc ? rgba(COLOR_WARN_RGB, 0.98 * baseAlpha) : col.speedInk,
    monoDigits: true
  };
  const uStyle = {
    size: unitSize,
    font: "din",
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: rgba(col.rim, 0.68 * baseAlpha)
  };
  curX += drawRollingNumber(ctx, state.rollers.soc, curX, row1Y, socStyle, { align: "left", fallbackText: "--", baseAlpha: baseAlpha });
  ctx.drawText("%", curX + 1.5 * sc, row1Y + 2 * sc, uStyle);
  curX += ctx.measureText("%", uStyle).width + 10 * sc;

  const rangeStyle = {
    size: numSize,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: cfg.isLowSoc ? rgba(COLOR_WARN_RGB, 0.95 * baseAlpha) : rgba(mixRgb(col.core, col.mid, 0.36), 0.98 * baseAlpha),
    monoDigits: true
  };
  curX += drawRollingNumber(ctx, state.rollers.range, curX, row1Y, rangeStyle, { align: "left", fallbackText: "--", baseAlpha: baseAlpha });
  ctx.drawText(" km", curX, row1Y + 2 * sc, uStyle);
  curX += ctx.measureText(" km", uStyle).width + 10 * sc;

  // 补齐 T1 电池电压 V（空间充裕时优雅展现）
  if (curX + 46 * sc <= rightBlockLeft) {
    const vStyle = {
      size: Math.max(11, Math.round(13.5 * sc)),
      font: "din",
      weight: "semibold",
      align: "left",
      baseline: "middle",
      color: cfg.isLowSoc ? rgba(COLOR_WARN_RGB, 0.88 * baseAlpha) : rgba(col.rim, 0.68 * baseAlpha),
      monoDigits: true
    };
    const vNumW = drawRollingNumber(ctx, state.rollers.voltage, curX, row1Y + 1.5 * sc, vStyle, {
      align: "left",
      maxWidth: Math.max(24, rightBlockLeft - curX - 12 * sc),
      fallbackText: "--",
      baseAlpha: baseAlpha
    });
    ctx.drawText("V", curX + vNumW + 1.5 * sc, row1Y + 1.5 * sc, {
      size: Math.max(9.5, Math.round(11 * sc)),
      font: "din",
      weight: "semibold",
      align: "left",
      baseline: "middle",
      color: rgba(col.rim, 0.54 * baseAlpha)
    });
  }

  // 能量微细条
  const barY = cfg.showTire ? (y + h * 0.51) : (y + h * 0.78);
  const barH = Math.max(3.5, 4.4 * sc);
  ctx.fillRect(x + padX, barY - barH * 0.5, contentW, barH, "rgba(255, 250, 240, 0.09)", barH * 0.5);
  if (cfg.hasSoc && cfg.socRatio > 0.01) {
    const fW = Math.max(barH, contentW * cfg.socRatio);
    ctx.fillLinearGradient(
      x + padX, barY - barH * 0.5, fW, barH,
      x + padX, barY, x + padX + fW, barY,
      [rgba(cfg.isLowSoc ? COLOR_WARN_RGB : col.wash, 0.80 * baseAlpha), rgba(cfg.isLowSoc ? [255, 132, 124] : col.core, 0.96 * baseAlpha)],
      [0, 1],
      barH * 0.5
    );
  }

  // 第二行：前后双轮胎压零丢失兜底条
  if (cfg.showTire) {
    const row2Y = y + h * 0.77;
    const halfW = (contentW - 10 * sc) * 0.5;
    drawCompactNavTireChip(ctx, x + padX, row2Y, halfW, sc, "前胎", state.rollers.tireFBar, state.rollers.tireFTemp, cfg.fTireWarn, col, cfg.warnPulse, baseAlpha);
    drawCompactNavTireChip(ctx, x + padX + halfW + 10 * sc, row2Y, halfW, sc, "后胎", state.rollers.tireRBar, state.rollers.tireRTemp, cfg.rTireWarn, col, cfg.warnPulse, baseAlpha);
  }
}

function drawCompactNavTireChip(ctx, x, cy, w, sc, label, barRoller, tempRoller, isWarn, col, warnPulse, baseAlpha) {
  const chipH = Math.max(20, 24 * sc);
  if (isWarn) {
    ctx.save();
    ctx.setAlpha(baseAlpha * warnPulse);
    ctx.fillRect(x, cy - chipH * 0.5, w, chipH, rgba(COLOR_WARN_RGB, 0.20), 6 * sc);
    ctx.strokeRect(x, cy - chipH * 0.5, w, chipH, rgba(COLOR_WARN_RGB, 0.64), 0.9, 6 * sc);
    ctx.restore();
  } else {
    ctx.fillRect(x, cy - chipH * 0.5, w, chipH, "rgba(255, 250, 242, 0.04)", 6 * sc);
  }

  let cx = x + 7 * sc;
  ctx.drawText(label, cx, cy + 0.5 * sc, {
    size: Math.max(9.5, Math.round(11.5 * sc)),
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: isWarn ? rgba([255, 186, 180], 0.96 * baseAlpha) : rgba(col.rim, 0.58 * baseAlpha)
  });
  cx += Math.max(24, 29 * sc);

  const nStyle = {
    size: Math.max(12, Math.round(15 * sc)),
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: isWarn ? rgba([255, 134, 126], 0.98 * baseAlpha) : col.speedInk,
    monoDigits: true
  };
  const nw = drawRollingNumber(ctx, barRoller, cx, cy, nStyle, { align: "left", fallbackText: "--", baseAlpha: baseAlpha });
  ctx.drawText(" bar", cx + nw, cy + 1 * sc, {
    size: Math.max(9.5, Math.round(11 * sc)),
    font: "din",
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: isWarn ? rgba([255, 168, 160], 0.85 * baseAlpha) : rgba(col.rim, 0.56 * baseAlpha)
  });

  if (tempRoller && tempRoller.valid && w >= 122 * sc) {
    const tStyle = {
      size: Math.max(10, Math.round(12 * sc)),
      font: "din",
      weight: "semibold",
      align: "right",
      baseline: "middle",
      color: rgba(col.rim, 0.60 * baseAlpha),
      monoDigits: true
    };
    const degW = ctx.measureText("°", tStyle).width;
    ctx.drawText("°", x + w - 6 * sc, cy + 0.5 * sc, tStyle);
    drawRollingNumber(ctx, tempRoller, x + w - 6 * sc - degW, cy + 0.5 * sc, tStyle, { align: "right", baseAlpha: baseAlpha });
  }
}

// ============================================================================
// 七、T2 顶部极简眉栏 & T3 底部 L9 Livis 双腰线通栏
// ============================================================================

function drawTopLuxuryBar(ctx, x, y, w, h, d, state, cfg) {
  const col = cfg.colors;
  const baseSc = Math.min(cfg.u, w / 860, (h / 48) * 1.08);
  const sc = Math.min(baseSc * cfg.barFontScale, w / 720, (h / 44) * 1.12);
  const midY = y + h * 0.52;

  let curX = x;
  const hw = cfg.hw;
  const srcRgb = cfg.bleOn ? col.mid : COLOR_AD_BLUE_RGB;
  const srcText = cfg.bleOn ? formatHardwareSourceLabel(hw, 2) : "GPS";
  const badgeH = Math.max(18, Math.round(21 * sc));
  const badgeStyle = {
    size: Math.max(9.5, Math.round(11 * sc)),
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: rgba(mixRgb(srcRgb, col.core, 0.45), 0.94)
  };
  const bTw = ctx.measureText(srcText, badgeStyle).width;
  const badgeW = bTw + 19 * sc;
  ctx.fillRect(curX, midY - badgeH * 0.5, badgeW, badgeH, rgba(srcRgb, 0.14), badgeH * 0.5);
  ctx.strokeRect(curX, midY - badgeH * 0.5, badgeW, badgeH, rgba(srcRgb, 0.36), 0.85, badgeH * 0.5);
  ctx.fillCircle(curX + 7.5 * sc, midY, Math.max(2.2, 2.7 * sc), rgba(srcRgb, 0.95));
  ctx.drawText(srcText, curX + 13 * sc, midY + 0.5 * sc, badgeStyle);
  curX += badgeW + 10 * sc;

  const vName = (d && d.device && d.device.vehicleName) ? String(d.device.vehicleName) : "ZEEWHO";
  const maxNameW = Math.max(60, w * 0.28 - (curX - x));
  ctx.drawText(vName, curX, midY + 0.5 * sc, {
    size: Math.max(11, Math.round(13.5 * sc)),
    weight: "medium",
    align: "left",
    baseline: "middle",
    color: rgba(col.rim, 0.66),
    maxWidth: maxNameW
  });

  // 正中央：宽松字距时钟 hh:mm + 克制状态微标
  const midX = x + w * 0.5;
  const clockStyle = {
    size: Math.max(14, Math.round(19 * sc)),
    font: "din",
    weight: "semibold",
    align: "center",
    baseline: "middle",
    color: col.speedInk,
    monoDigits: true
  };
  const hhmm = (d && d.time && d.time.hhmm) || "--:--";
  ctx.drawText(hhmm, midX, midY, clockStyle);

  const topAlert = formatHardwareAlertText(hw, "FAULT", 10);
  let stLabel = "READY";
  let stRgb = col.mid;
  if (topAlert) {
    stLabel = topAlert;
    stRgb = COLOR_WARN_RGB;
  } else if (hw && hw.isBraking) {
    stLabel = "BRAKE";
    stRgb = [255, 159, 67];
  } else if (cfg.isCharging) {
    stLabel = "CHARGING";
    stRgb = COLOR_CHARGE_RGB;
  } else if (cfg.isCruise) {
    stLabel = "AD CRUISE";
    stRgb = COLOR_AD_BLUE_RGB;
  } else if (cfg.isPark) {
    stLabel = (hw && hw.anyLock) ? hw.lockText : "PARK";
    stRgb = col.rim;
  } else if (!cfg.bleOn) {
    stLabel = "GPS";
    stRgb = col.rim;
  } else if (hw && hw.imuActive && hw.leanDeg != null && Math.abs(hw.leanDeg) >= 3) {
    stLabel = "READY · " + formatHardwareImuSummary(hw).leanDirText;
    stRgb = col.mid;
  }
  const clockW = ctx.measureText(hhmm, clockStyle).width;
  const stX = midX + clockW * 0.5 + 12 * sc;
  if (stX + 68 * sc < x + w * 0.78) {
    const stStyle = {
      size: Math.max(9.5, Math.round(11 * sc)),
      font: "din",
      weight: "bold",
      align: "left",
      baseline: "middle",
      color: rgba(mixRgb(stRgb, col.core, 0.35), topAlert ? cfg.warnPulse : 0.88),
      kern: 0.6 * sc,
      maxWidth: Math.max(54, x + w * 0.78 - stX - 10 * sc)
    };
    ctx.fillCircle(stX, midY, Math.max(2.1, 2.5 * sc), rgba(stRgb, topAlert ? cfg.warnPulse : 0.92));
    ctx.drawText(stLabel, stX + 6.5 * sc, midY + 0.5 * sc, stStyle);
  }

  // 右侧：手机电量胶囊 + 信号强度
  let rightCur = x + w;
  const phoneBat = d && d.device && d.device.phoneBatteryPct != null && isFinite(Number(d.device.phoneBatteryPct))
    ? ZeewhoUtils.clamp(Math.round(Number(d.device.phoneBatteryPct)), 0, 100)
    : null;
  if (phoneBat != null) {
    const pLow = phoneBat <= 20;
    const pChg = Boolean(d.device && d.device.phoneCharging);
    const pCol = pLow ? rgba(COLOR_WARN_RGB, 0.96) : (pChg ? rgba(COLOR_CHARGE_RGB, 0.94) : rgba(col.rim, 0.82));
    const pbStyle = {
      size: Math.max(11.5, Math.round(14 * sc)),
      font: "din",
      weight: "semibold",
      align: "right",
      baseline: "middle",
      color: pCol,
      monoDigits: true
    };
    const pctW = ctx.measureText("%", pbStyle).width;
    ctx.drawText("%", rightCur, midY + 0.5 * sc, pbStyle);
    const numW = drawRollingNumber(ctx, state.rollers.phoneBat, rightCur - pctW, midY + 0.5 * sc, pbStyle, {
      align: "right",
      baseAlpha: 1
    });
    const iconX = rightCur - pctW - numW - 9 * sc;
    drawSleekPhoneBatteryIcon(ctx, iconX, midY, sc, phoneBat / 100, pCol);
    rightCur = iconX - 16 * sc;
  }

  const gpsFix = Boolean((d && d.gps && d.gps.hasFix) || (d && d.speed && d.speed.source === "gps"));
  const bars = cfg.bleOn ? 4 : (gpsFix ? 3 : 1);
  if (rightCur - 24 * sc > x + w * 0.70) {
    drawSleekSignalBars(ctx, rightCur - 16 * sc, midY + 5 * sc, sc, bars, col.rim);
  }
}

function drawBottomPlatinumBar(ctx, x, y, w, h, badgeReserveW, d, state, cfg) {
  const col = cfg.colors;

  // 致敬 L9 Livis 双色车身腰线的清晰「双发丝腰线」（上 0.85px 主丝 + 2.6px 暗隙 + 下 0.55px 伴随丝）
  ctx.fillLinearGradient(
    x, y, w, 0.85,
    x, y, x + w, y,
    [rgba(col.rim, 0.02), rgba(col.rim, 0.36), rgba(col.core, 0.48), rgba(col.rim, 0.36), rgba(col.rim, 0.02)],
    [0, 0.18, 0.50, 0.82, 1],
    0
  );
  ctx.fillLinearGradient(
    x + w * 0.06, y + 3.4, w * 0.88, 0.55,
    x + w * 0.06, y + 3.4, x + w * 0.94, y + 3.4,
    [rgba(col.rim, 0), rgba(col.rim, 0.16), rgba(col.core, 0.20), rgba(col.rim, 0.16), rgba(col.rim, 0)],
    [0, 0.24, 0.50, 0.76, 1],
    0
  );

  const availW = Math.max(220, w - badgeReserveW);
  const baseSc = Math.min(cfg.u, availW / 860, (h / 52) * 1.08);
  const sc = Math.min(baseSc * cfg.barFontScale, availW / 740, (h / 46) * 1.12);
  const midY = y + h * 0.55;

  const lblStyle = {
    size: Math.max(10, Math.round(12 * sc)),
    weight: "medium",
    align: "left",
    baseline: "middle",
    color: rgba(col.rim, 0.52)
  };
  const valStyle = {
    size: Math.max(12, Math.round(15 * sc)),
    font: "din",
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: rgba(col.core, 0.92),
    monoDigits: true
  };

  const slotW = availW / 4;

  // 1) 总里程 ODO
  let c0 = x;
  ctx.drawText("总里程 ", c0, midY + 0.5 * sc, lblStyle);
  c0 += ctx.measureText("总里程 ", lblStyle).width;
  const odoW = drawRollingNumber(ctx, state.rollers.odo, c0, midY, valStyle, {
    align: "left",
    maxWidth: Math.max(46, slotW - 62 * sc),
    fallbackText: "--",
    baseAlpha: 1
  });
  ctx.drawText(" km", c0 + odoW, midY + 0.5 * sc, lblStyle);

  // 2) 电机 / 电池 / MOS 温度
  const hwTel = cfg.hw;
  const mTemp = d && d.drive && d.drive.motorTempC != null && isFinite(Number(d.drive.motorTempC))
    ? Math.round(Number(d.drive.motorTempC))
    : null;
  const bTemp = d && d.battery && d.battery.tempC != null && isFinite(Number(d.battery.tempC))
    ? Math.round(Number(d.battery.tempC))
    : null;
  const mosTemp = hwTel && hwTel.mosTempC != null ? Math.round(hwTel.mosTempC) : null;
  const tempTxt = mosTemp != null
    ? ((mTemp != null ? mTemp + "°" : "--") + "/" + (bTemp != null ? bTemp + "°" : "--") + "/" + mosTemp + "°")
    : ((mTemp != null ? mTemp + "°" : "--") + " / " + (bTemp != null ? bTemp + "°" : "--"));
  let c1 = x + slotW;
  const tempLbl = mosTemp != null ? "机/电/M " : "机/电 ";
  ctx.drawText(tempLbl, c1, midY + 0.5 * sc, lblStyle);
  c1 += ctx.measureText(tempLbl, lblStyle).width;
  ctx.drawText(tempTxt, c1, midY, {
    size: valStyle.size,
    font: "din",
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: (mTemp != null && mTemp >= 85) || (bTemp != null && bTemp >= 55) || (mosTemp != null && mosTemp >= 65) ? rgba(COLOR_WARN_RGB, 0.96) : valStyle.color,
    monoDigits: true,
    maxWidth: Math.max(46, slotW - 48 * sc)
  });

  // 3) 电芯压差 ΔmV / BMS 告警（克制高奢四级语义色，告别刺眼荧光绿）
  const vdiffInfo = resolveVdiffStatus(d && d.battery && d.battery.vdiffV, {
    colors: ["#5AC49A", "#68B4F0", "#E8B054", "#E5534B"]
  });
  const bmsAlarm = Boolean(hwTel && hwTel.bmsAlarm);
  let c2 = x + slotW * 2;
  ctx.drawText("压差 ", c2, midY + 0.5 * sc, lblStyle);
  c2 += ctx.measureText("压差 ", lblStyle).width;
  if (bmsAlarm || vdiffInfo) {
    const vdText = bmsAlarm ? "BMS告警" : vdiffInfo.text;
    const vdWarn = bmsAlarm || vdiffInfo.warn;
    const vdStyle = {
      size: valStyle.size,
      font: "din",
      weight: "semibold",
      align: "left",
      baseline: "middle",
      color: bmsAlarm ? "#E5534B" : vdiffInfo.color,
      monoDigits: true
    };
    const vdTextW = ctx.measureText(vdText, vdStyle).width;
    if (vdWarn) {
      const pH = Math.max(18, Math.round(valStyle.size + 6 * sc));
      ctx.fillRect(c2 - 5 * sc, midY - pH * 0.5, vdTextW + 10 * sc, pH, rgba(COLOR_WARN_RGB, 0.22), 5 * sc);
      ctx.strokeRect(c2 - 5 * sc, midY - pH * 0.5, vdTextW + 10 * sc, pH, rgba(COLOR_WARN_RGB, 0.65), 0.9, 5 * sc);
    }
    ctx.drawText(vdText, c2, midY, vdStyle);
  } else {
    ctx.drawText("--", c2, midY, valStyle);
  }

  // 4) 实时航向
  const heading = d && d.gps && d.gps.headingDeg != null && isFinite(Number(d.gps.headingDeg))
    ? Math.round(((Number(d.gps.headingDeg) % 360) + 360) % 360)
    : null;
  const headingStr = heading != null ? (formatCompassDirection(heading, "zh") + " " + heading + "°") : "--";
  const hValStyle = {
    size: valStyle.size,
    font: "din",
    weight: "semibold",
    align: "right",
    baseline: "middle",
    color: valStyle.color,
    monoDigits: true
  };
  const rightEdge = x + availW;
  ctx.drawText(headingStr, rightEdge, midY, hValStyle);
  const hw = ctx.measureText(headingStr, hValStyle).width;
  ctx.drawText("航向 ", rightEdge - hw - 2 * sc, midY + 0.5 * sc, {
    size: lblStyle.size,
    weight: "medium",
    align: "right",
    baseline: "middle",
    color: lblStyle.color
  });
}

function drawHiddenBarsFloatingFallback(ctx, innerX, safeTop, innerW, safeBot, d, state, cfg) {
  const col = cfg.colors;
  const sc = cfg.u;
  const topY = safeTop + Math.max(14, 18 * sc);

  const hhmm = (d && d.time && d.time.hhmm) || "--:--";
  const prefix = cfg.bleOn ? hhmm : (hhmm + " · GPS");
  ctx.drawText(prefix, innerX, topY, {
    size: Math.max(11, Math.round(13.5 * sc)),
    font: "din",
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: rgba(col.rim, 0.58),
    monoDigits: true
  });

  // 统一曜石磨砂告警胶囊
  if (cfg.isFault || cfg.isLowSoc) {
    drawSmokedStatusPill(
      ctx,
      innerX + innerW,
      topY,
      sc * 1.08,
      cfg.isFault ? "系统故障" : "低电量",
      COLOR_WARN_RGB,
      1,
      cfg.warnPulse
    );
  }
}

// ============================================================================
// 八、极简纯矢量图标集（零 Emoji，圆融无尖角风格）
// ============================================================================

function drawSleekPhoneBatteryIcon(ctx, cx, cy, sc, ratio, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.fillRect(-1.8, -6.8, 3.6, 1.4, color, 0.6);
  ctx.strokeRect(-4.0, -5.2, 8.0, 10.8, color, 1.15, 1.8);
  const fh = Math.max(1.4, 7.6 * ZeewhoUtils.clamp(ratio, 0, 1));
  ctx.fillRect(-2.3, 4.0 - fh, 4.6, fh, color, 0.8);
  ctx.restore();
}

function drawSleekSignalBars(ctx, x, baseY, sc, litCount, rimRgb) {
  const bw = Math.max(1.8, 2.2 * sc);
  const step = 3.6 * sc;
  for (let i = 0; i < 4; i++) {
    const bh = (3.4 + i * 2.5) * sc;
    const col = i < litCount ? rgba(rimRgb, 0.84) : rgba(rimRgb, 0.20);
    ctx.fillRect(x + i * step, baseY - bh, bw, bh, col, 0.9 * sc);
  }
}

function drawNavManeuverGlyph(ctx, maneuver, cx, cy, sc, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  const lw = 2.2;
  if (maneuver === "left" || maneuver === "slight_left" || maneuver === "sharp_left") {
    ctx.beginPath();
    ctx.moveTo(4, 8);
    ctx.lineTo(4, -2);
    ctx.quadTo(4, -5, 0, -5);
    ctx.lineTo(-6, -5);
    ctx.strokePath(color, lw, "round", "round");
    ctx.beginPath();
    ctx.moveTo(-2.5, -9);
    ctx.lineTo(-7.5, -5);
    ctx.lineTo(-2.5, -1);
    ctx.strokePath(color, lw, "round", "round");
  } else if (maneuver === "right" || maneuver === "slight_right" || maneuver === "sharp_right") {
    ctx.beginPath();
    ctx.moveTo(-4, 8);
    ctx.lineTo(-4, -2);
    ctx.quadTo(-4, -5, 0, -5);
    ctx.lineTo(6, -5);
    ctx.strokePath(color, lw, "round", "round");
    ctx.beginPath();
    ctx.moveTo(2.5, -9);
    ctx.lineTo(7.5, -5);
    ctx.lineTo(2.5, -1);
    ctx.strokePath(color, lw, "round", "round");
  } else if (maneuver === "u_turn") {
    ctx.beginPath();
    ctx.moveTo(4.5, 8);
    ctx.lineTo(4.5, -2);
    ctx.pathArc(0, -2, 4.5, 0, 180, true);
    ctx.lineTo(-4.5, 5);
    ctx.strokePath(color, lw, "round", "round");
    ctx.beginPath();
    ctx.moveTo(-8, 1.5);
    ctx.lineTo(-4.5, 6);
    ctx.lineTo(-1, 1.5);
    ctx.strokePath(color, lw, "round", "round");
  } else if (maneuver === "roundabout") {
    ctx.strokeCircle(0, 0, 5.2, color, lw);
    ctx.drawLine(0, 5.2, 0, 9.5, color, lw, "round");
    ctx.drawLine(3.8, -3.8, 7.5, -7.5, color, lw, "round");
  } else if (maneuver === "arrive") {
    ctx.strokeCircle(0, -1, 5.5, color, lw);
    ctx.fillCircle(0, -1, 2.2, color);
    ctx.drawLine(0, 4.5, 0, 9, color, lw, "round");
  } else {
    ctx.drawLine(0, 8.5, 0, -7, color, lw, "round");
    ctx.beginPath();
    ctx.moveTo(-4.5, -2.5);
    ctx.lineTo(0, -8);
    ctx.lineTo(4.5, -2.5);
    ctx.strokePath(color, lw, "round", "round");
  }
  ctx.restore();
}

function formatManeuverShortName(m) {
  if (m === "left") return "左转";
  if (m === "right") return "右转";
  if (m === "slight_left") return "左前方";
  if (m === "slight_right") return "右前方";
  if (m === "sharp_left") return "左后转";
  if (m === "sharp_right") return "右后转";
  if (m === "u_turn") return "掉头";
  if (m === "roundabout") return "环岛";
  if (m === "arrive") return "到达";
  return "直行";
}

// ============================================================================
// 九、临界阻尼 3D 滚动数字引擎与滞回防抖
// ============================================================================

function stepCriticallyDampedSpring(pos, vel, target, omega, dt) {
  const diff = pos - target;
  const e = Math.exp(-omega * dt);
  const b = vel + omega * diff;
  const nextPos = target + (diff + b * dt) * e;
  const nextVel = (vel - omega * b * dt) * e;
  return [nextPos, nextVel];
}

function applyHysteresisInt(currInt, smoothVal, rawVal, baseDeadband, fastThreshold, snapZero) {
  if (snapZero && rawVal < 0.35 && smoothVal < 0.45) return 0;
  const delta = Math.abs(rawVal - smoothVal);
  const fastRatio = ZeewhoUtils.clamp(delta / Math.max(0.1, fastThreshold), 0, 1);
  const deadband = baseDeadband * (1 - fastRatio);
  let res = currInt;
  if (smoothVal > res + 0.5 + deadband) {
    res = Math.round(smoothVal);
  } else if (smoothVal < res - 0.5 - deadband) {
    res = Math.round(smoothVal);
  }
  return snapZero ? Math.max(0, res) : res;
}

function applyPowerDeadband(currW, smoothW, rawW) {
  if (Math.abs(rawW) < 4 && Math.abs(smoothW) < 6) return 0;
  const delta = Math.abs(rawW - smoothW);
  const fastRatio = ZeewhoUtils.clamp(delta / 18, 0, 1);
  const deadband = 2.2 * (1 - fastRatio);
  if (Math.abs(smoothW - currW) > 0.5 + deadband) {
    return Math.round(smoothW);
  }
  return currW;
}

function getOrCreateRoller(state, key, maxSlots) {
  if (!state.rollers) state.rollers = {};
  let r = state.rollers[key];
  if (!r) {
    const count = maxSlots || 7;
    const slots = [];
    for (let i = 0; i < count; i++) {
      slots.push({ pos: 0, vel: 0, pres: 0, presVel: 0, holdTarget: 0 });
    }
    r = {
      inited: false,
      valid: false,
      decimals: 0,
      minDigits: 1,
      wrapMod: 0,
      wrapOffset: 0,
      lastRawInt: 0,
      scaledInt: 0,
      isNeg: false,
      signPres: 0,
      signPresVel: 0,
      animating: false,
      slots: slots
    };
    state.rollers[key] = r;
  }
  return r;
}

function getSlotRadix(placeIdx, wrapMod) {
  if (wrapMod === 60 && placeIdx === 1) return 6;
  return 10;
}

function updateNumericRoller(state, key, rawNum, opts) {
  const o = opts || {};
  const r = getOrCreateRoller(state, key, o.maxSlots || 7);
  const dt = o.dt || 0.016;
  const decimals = o.decimals || 0;
  const minDigits = Math.max(decimals + 1, o.minDigits || 1);
  const wrapMod = o.wrapMod || 0;
  const valid = o.valid !== false && rawNum != null && isFinite(rawNum);

  if (!valid) {
    r.valid = false;
    r.inited = false;
    r.animating = false;
    return r;
  }

  const pow10 = decimals === 0 ? 1 : (decimals === 1 ? 10 : Math.pow(10, decimals));
  const numVal = Number(rawNum);
  const scaledInt = Math.round(Math.abs(numVal) * pow10);
  const isNeg = numVal < 0 && scaledInt > 0;
  const activeCount = Math.min(r.slots.length, Math.max(minDigits, String(scaledInt).length));
  const formatSwitched = r.inited && r.decimals !== decimals;

  r.valid = true;
  r.decimals = decimals;
  r.minDigits = minDigits;
  r.wrapMod = wrapMod;
  r.scaledInt = scaledInt;
  r.isNeg = isNeg;

  if (!r.inited) {
    r.wrapOffset = 0;
    r.lastRawInt = scaledInt;
    r.signPres = isNeg ? 1 : 0;
    r.signPresVel = 0;
    let div = 1;
    for (let p = 0; p < r.slots.length; p++) {
      const s = r.slots[p];
      const active = p < activeCount;
      const t = Math.floor(scaledInt / div);
      s.pos = t;
      s.vel = 0;
      s.holdTarget = t;
      s.pres = active ? 1 : 0;
      s.presVel = 0;
      div *= 10;
    }
    r.animating = false;
    r.inited = true;
    return r;
  }

  if (wrapMod > 0 && !formatSwitched) {
    if (scaledInt < r.lastRawInt && (r.lastRawInt - scaledInt) > wrapMod * 0.5) {
      r.wrapOffset += wrapMod;
    } else if (scaledInt > r.lastRawInt && (scaledInt - r.lastRawInt) > wrapMod * 0.5) {
      r.wrapOffset -= wrapMod;
    }
  } else if (formatSwitched) {
    r.wrapOffset = 0;
  }
  r.lastRawInt = scaledInt;

  const effectiveInt = scaledInt + r.wrapOffset;
  const baseOmega = o.omega || 18.0;
  const placeDecay = o.placeDecay != null ? o.placeDecay : 2.2;
  const presOmega = o.presOmega || 16.5;

  const targetSignPres = isNeg ? 1 : 0;
  const sg = stepCriticallyDampedSpring(r.signPres, r.signPresVel, targetSignPres, presOmega, dt);
  r.signPres = ZeewhoUtils.clamp(sg[0], 0, 1);
  r.signPresVel = sg[1];
  if (Math.abs(r.signPres - targetSignPres) < 0.003 && Math.abs(r.signPresVel) < 0.015) {
    r.signPres = targetSignPres;
    r.signPresVel = 0;
  }

  let animating = r.signPres > 0.003 && r.signPres < 0.997;
  let div = 1;

  for (let p = 0; p < r.slots.length; p++) {
    const s = r.slots[p];
    const active = p < activeCount;
    const radix = getSlotRadix(p, wrapMod);
    const target = Math.floor(effectiveInt / div);
    div *= 10;

    if (formatSwitched) {
      s.pos = active ? (target - 0.50) : target;
      s.vel = 0;
      s.holdTarget = target;
      s.pres = active ? 0.25 : 0;
      s.presVel = 0;
    }

    const targetPres = active ? 1 : 0;
    if (active && s.pres < 0.02) {
      s.pos = target - 0.50;
      s.vel = 0;
      s.holdTarget = target;
    }

    let slotTarget = target;
    if (active) {
      s.holdTarget = target;
      const diff = target - s.pos;
      if (diff >= radix) s.pos += Math.floor(diff / radix) * radix;
      else if (diff <= -radix) s.pos += Math.ceil(diff / radix) * radix;
    } else {
      slotTarget = s.holdTarget - 0.50;
    }

    const placeOmega = Math.max(10.5, baseOmega - p * placeDecay);
    if (active || s.pres > 0.003) {
      const pStep = stepCriticallyDampedSpring(s.pos, s.vel, slotTarget, placeOmega, dt);
      s.pos = pStep[0];
      s.vel = pStep[1];
      if (active && Math.abs(s.pos - slotTarget) < 0.0025 && Math.abs(s.vel) < 0.018) {
        s.pos = slotTarget;
        s.vel = 0;
      }
    } else {
      s.pos = target;
      s.vel = 0;
    }

    const prStep = stepCriticallyDampedSpring(s.pres, s.presVel, targetPres, presOmega, dt);
    s.pres = ZeewhoUtils.clamp(prStep[0], 0, 1);
    s.presVel = prStep[1];
    if (Math.abs(s.pres - targetPres) < 0.003 && Math.abs(s.presVel) < 0.015) {
      s.pres = targetPres;
      s.presVel = 0;
    }

    if (s.pres > 0.003) {
      const frac = s.pos - Math.floor(s.pos);
      if (s.pres < 0.997 || (frac > 0.002 && frac < 0.998) || Math.abs(s.vel) > 0.02) {
        animating = true;
      }
    }
  }

  r.animating = animating;
  return r;
}

function formatRollerStaticText(r) {
  let raw = String(r.scaledInt);
  while (raw.length < r.minDigits) raw = "0" + raw;
  if (r.decimals > 0) {
    const splitAt = raw.length - r.decimals;
    raw = raw.slice(0, splitAt) + "." + raw.slice(splitAt);
  }
  return (r.isNeg ? "-" : "") + raw;
}

function computeRollingLayout(ctx, r, style, stretchX, maxWidth, fallbackText) {
  const s = style || {};
  const stX = stretchX || 1;
  const mStyle = { size: s.size, font: s.font, weight: s.weight, monoDigits: true };
  if (!r || !r.valid) {
    const fb = fallbackText != null ? fallbackText : "--";
    const rawW = ctx.measureText(fb, mStyle).width * stX;
    const fitX = maxWidth && rawW > maxWidth ? (maxWidth / rawW) : 1;
    return {
      isFallback: true,
      fallbackText: fb,
      totalW: rawW,
      renderedW: rawW * fitX,
      fitX: fitX,
      effStretchX: stX * fitX
    };
  }

  const digitW = ctx.measureText("8", mStyle).width;
  const dotW = r.decimals > 0 ? ctx.measureText(".", mStyle).width : 0;
  const signW = r.signPres > 0.004 ? ctx.measureText("-", mStyle).width : 0;
  const slotDigitW = digitW * stX;
  const slotDotW = dotW * stX;
  const slotSignW = signW * stX;

  let highest = r.minDigits - 1;
  for (let p = r.slots.length - 1; p >= r.minDigits; p--) {
    if (r.slots[p].pres > 0.004) {
      highest = p;
      break;
    }
  }

  let totalW = r.signPres > 0.004 ? (slotSignW * r.signPres) : 0;
  for (let p = highest; p >= 0; p--) {
    totalW += slotDigitW * r.slots[p].pres;
    if (r.decimals > 0 && p === r.decimals) totalW += slotDotW;
  }
  const fitX = maxWidth && totalW > maxWidth ? (maxWidth / totalW) : 1;
  return {
    isFallback: false,
    highest: highest,
    digitW: digitW,
    slotDigitW: slotDigitW * fitX,
    slotDotW: slotDotW * fitX,
    slotSignW: slotSignW * fitX,
    totalW: totalW,
    renderedW: totalW * fitX,
    fitX: fitX,
    effStretchX: stX * fitX
  };
}

function drawRollingGlyph(ctx, ch, cx, cy, yOff, scaleX, scaleY, alpha, baseAlpha, charStyle) {
  const finalAlpha = ZeewhoUtils.clamp(baseAlpha * alpha, 0, 1);
  if (finalAlpha <= 0.012) return;
  ctx.save();
  ctx.translate(cx, cy + yOff);
  ctx.scale(scaleX, scaleY);
  if (finalAlpha < 0.995) ctx.setAlpha(finalAlpha);
  ctx.drawText(ch, 0, 0, charStyle);
  ctx.restore();
}

function drawRollingNumber(ctx, r, x, y, style, opts) {
  const o = opts || {};
  const s = style || {};
  const stX = o.stretchX || 1;
  const align = o.align || s.align || "left";
  const baseAlpha = o.baseAlpha != null ? o.baseAlpha : 1;
  const fallbackText = o.fallbackText != null ? o.fallbackText : "--";
  const batterySpec = o.batteryFill || null;
  const layout = computeRollingLayout(ctx, r, s, stX, o.maxWidth, fallbackText);

  if (layout.isFallback) {
    const fbStyle = {
      size: s.size,
      color: s.color,
      font: s.font,
      weight: s.weight,
      align: align,
      baseline: s.baseline || "middle",
      monoDigits: true,
      maxWidth: o.maxWidth,
      skipBatteryFill: Boolean(batterySpec)
    };
    ctx.drawText(layout.fallbackText, x, y, fbStyle);
    return layout.renderedW;
  }

  if (!r.animating && !o.alwaysPerDigit && !o.dimLeadingZeros && !batterySpec) {
    const txt = formatRollerStaticText(r);
    const staticStyle = {
      size: s.size,
      color: s.color,
      font: s.font,
      weight: s.weight,
      align: align,
      baseline: s.baseline || "middle",
      monoDigits: true,
      maxWidth: o.maxWidth
    };
    if (stX !== 1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(layout.effStretchX, 1);
      ctx.drawText(txt, 0, 0, {
        size: s.size,
        color: s.color,
        font: s.font,
        weight: s.weight,
        align: align,
        baseline: s.baseline || "middle",
        monoDigits: true
      });
      ctx.restore();
      return layout.renderedW;
    }
    ctx.drawText(txt, x, y, staticStyle);
    const measured = ctx.measureText(txt, staticStyle).width;
    return o.maxWidth ? Math.min(o.maxWidth, measured) : measured;
  }

  const fontSize = Number(s.size) || 24;
  const baseColor = s.color || "#FFFFFF";
  const ghostCharStyle = {
    size: fontSize,
    color: o.ghostColor || "rgba(235, 224, 210, 0.20)",
    font: s.font,
    weight: s.weight || "bold",
    align: "center",
    baseline: "middle",
    monoDigits: true,
    skipBatteryFill: Boolean(batterySpec)
  };

  let leftX = x;
  if (align === "center") leftX = x - layout.renderedW * 0.5;
  else if (align === "right") leftX = x - layout.renderedW;

  const shouldClip = r.animating;
  if (shouldClip) {
    const clipHalfH = fontSize * (o.clipHalfFactor || 0.56);
    const clipPadX = Math.max(8, fontSize * 0.45);
    ctx.save();
    ctx.clipRect(leftX - clipPadX, y - clipHalfH, layout.renderedW + clipPadX * 2, clipHalfH * 2, 0);
  }

  const travel = fontSize * 0.72;
  const sigDigits = Math.max(1, String(r.scaledInt).length);

  const renderPass = function (activeColor, mode) {
    const activeCharStyle = {
      size: fontSize,
      color: activeColor,
      font: s.font,
      weight: s.weight || "bold",
      align: "center",
      baseline: "middle",
      monoDigits: true,
      skipBatteryFill: Boolean(batterySpec)
    };
    let curX = leftX;

    if (r.signPres > 0.004) {
      const sw = layout.slotSignW * r.signPres;
      if (mode !== "ghost") {
        drawRollingGlyph(
          ctx, "-", curX + sw * 0.5, y, (1 - r.signPres) * fontSize * 0.14,
          layout.effStretchX * (0.80 + 0.20 * r.signPres), 0.80 + 0.20 * r.signPres,
          Math.pow(r.signPres, 1.2), baseAlpha, activeCharStyle
        );
      }
      curX += sw;
    }

    for (let p = layout.highest; p >= 0; p--) {
      const slot = r.slots[p];
      const pres = slot.pres;
      const sw = layout.slotDigitW * pres;
      const isLeadingGhost = Boolean(o.dimLeadingZeros && r.decimals === 0 && p >= sigDigits);
      const shouldDrawSlot = mode === "all" || (mode === "ghost" ? isLeadingGhost : !isLeadingGhost);
      const cStyle = isLeadingGhost ? ghostCharStyle : activeCharStyle;

      if (pres > 0.004) {
        if (shouldDrawSlot) {
          const slotCx = curX + sw * 0.5;
          const radix = getSlotRadix(p, r.wrapMod);
          const lo = Math.floor(slot.pos);
          const frac = slot.pos - lo;
          const presScaleX = 0.86 + 0.14 * pres;
          const presScaleY = 0.84 + 0.16 * pres;
          const presAlpha = Math.pow(pres, 1.2);

          if (frac < 0.0025 || frac > 0.9975) {
            const snapped = frac > 0.5 ? (lo + 1) : lo;
            const digitChar = String(((snapped % radix) + radix) % radix);
            drawRollingGlyph(ctx, digitChar, slotCx, y, 0, layout.effStretchX * presScaleX, presScaleY, presAlpha, baseAlpha, cStyle);
          } else {
            const dLo = String(((lo % radix) + radix) % radix);
            const dHi = String((((lo + 1) % radix) + radix) % radix);
            const aLo = Math.pow(Math.cos(frac * Math.PI * 0.5), 2.0) * presAlpha;
            const aHi = Math.pow(Math.cos((1 - frac) * Math.PI * 0.5), 2.0) * presAlpha;
            const syLo = (1 - 0.34 * frac * frac) * presScaleY;
            const syHi = (1 - 0.34 * (1 - frac) * (1 - frac)) * presScaleY;
            drawRollingGlyph(ctx, dLo, slotCx, y, -frac * travel, layout.effStretchX * presScaleX, syLo, aLo, baseAlpha, cStyle);
            drawRollingGlyph(ctx, dHi, slotCx, y, (1 - frac) * travel, layout.effStretchX * presScaleX, syHi, aHi, baseAlpha, cStyle);
          }
        }
        curX += sw;
      }

      if (r.decimals > 0 && p === r.decimals) {
        if (mode !== "ghost") {
          drawRollingGlyph(ctx, ".", curX + layout.slotDotW * 0.5, y, 0, layout.effStretchX, 1, 1, baseAlpha, activeCharStyle);
        }
        curX += layout.slotDotW;
      }
    }
  };

  if (batterySpec) {
    if (o.dimLeadingZeros) {
      renderPass(baseColor, "ghost");
    }
    const glyphH = fontSize * 0.72;
    const unfilledCol = resolveSpeedUnfilledColor(baseColor, batterySpec.fillColor);
    paintSpeedBatterySplit(
      ctx,
      {
        x: leftX,
        y: y - glyphH * 0.5,
        w: layout.renderedW,
        h: glyphH,
        padX: Math.max(24, fontSize * 0.45),
        padY: Math.max(8, fontSize * 0.22)
      },
      batterySpec,
      function () { renderPass(unfilledCol, "active"); },
      function (fillColor) { renderPass(fillColor, "active"); }
    );
  } else {
    renderPass(baseColor, "all");
  }

  if (shouldClip) ctx.restore();
  return layout.renderedW;
}

function updateAllRollers(state, d, cfg) {
  const dt = cfg.dt;
  const bat = (d && d.battery) || {};
  const trip = (d && d.trip) || {};
  const tire = (d && d.tire) || {};
  const dev = (d && d.device) || {};

  updateNumericRoller(state, "mainSpeed", cfg.hasSpeed ? state.speedDisplayInt : null, {
    dt: dt,
    decimals: 0,
    minDigits: cfg.showLeadingZero ? 3 : 1,
    omega: 19.5,
    placeDecay: 2.5,
    presOmega: 17.0,
    valid: cfg.hasSpeed
  });

  const liveUseKw = Boolean(state.powerUseKw);
  state.livePowerUnit = liveUseKw ? "kW" : "W";
  const liveVal = cfg.hasPower ? (liveUseKw ? (state.smoothPower / 1000) : state.powerDisplayW) : null;
  updateNumericRoller(state, "livePower", liveVal, {
    dt: dt,
    decimals: liveUseKw ? 1 : 0,
    minDigits: liveUseKw ? 2 : 1,
    omega: 20.5,
    placeDecay: 2.2,
    valid: cfg.hasPower
  });

  const curP = cfg.hasPower ? state.smoothPower : 0;
  const rawPeakW = cfg.bleOn && cfg.hasPower && bat.peakPowerW != null && isFinite(Number(bat.peakPowerW))
    ? Number(bat.peakPowerW)
    : null;
  const peakW = rawPeakW != null ? Math.max(rawPeakW, curP > 0 ? curP : 0) : null;
  const peakValid = peakW != null && peakW > 100;
  const peakUseKw = peakValid ? resolvePowerUseKw(peakW, cfg.powerUnitSetting, false) : (parsePowerUnitMode(cfg.powerUnitSetting) === "kw");
  state.peakPowerUnit = peakUseKw ? "kW" : "W";
  updateNumericRoller(state, "peakPower", peakValid ? (peakUseKw ? (peakW / 1000) : Math.round(peakW)) : null, {
    dt: dt,
    decimals: peakUseKw ? 1 : 0,
    minDigits: peakUseKw ? 2 : 1,
    omega: 16.0,
    valid: peakValid
  });

  const whValid = bat.energyWh != null && isFinite(Number(bat.energyWh)) && trip.distanceKm != null && Number(trip.distanceKm) > 0.2;
  const whVal = whValid ? Math.round(Number(bat.energyWh) / Number(trip.distanceKm)) : null;
  updateNumericRoller(state, "parkWh", whVal, { dt: dt, decimals: 0, minDigits: 1, omega: 15.5, valid: whValid });

  updateNumericRoller(state, "soc", cfg.hasSoc ? Math.round(state.smoothSoc) : null, {
    dt: dt, decimals: 0, minDigits: 1, omega: 15.0, valid: cfg.hasSoc
  });
  const rangeValid = trip.rangeKm != null && isFinite(Number(trip.rangeKm));
  updateNumericRoller(state, "range", rangeValid ? Math.round(Number(trip.rangeKm)) : null, {
    dt: dt, decimals: 0, minDigits: 1, omega: 15.0, valid: rangeValid
  });
  updateNumericRoller(state, "voltage", cfg.hasVolt ? Number(bat.voltage) : null, {
    dt: dt, decimals: 1, minDigits: 2, omega: 15.5, valid: cfg.hasVolt
  });

  const distValid = trip.distanceKm != null && isFinite(Number(trip.distanceKm));
  updateNumericRoller(state, "tripDist", distValid ? Number(trip.distanceKm) : null, {
    dt: dt, decimals: 1, minDigits: 2, omega: 16.0, valid: distValid
  });
  const durValid = trip.durationSec != null && isFinite(Number(trip.durationSec));
  const totalMin = durValid ? Math.max(0, Math.floor(Number(trip.durationSec) / 60)) : null;
  updateNumericRoller(state, "tripHrs", totalMin != null ? Math.floor(totalMin / 60) : null, {
    dt: dt, decimals: 0, minDigits: 1, omega: 15.0, valid: durValid
  });
  updateNumericRoller(state, "tripMins", totalMin != null ? (totalMin % 60) : null, {
    dt: dt, decimals: 0, minDigits: 1, omega: 15.5, wrapMod: 60, valid: durValid
  });
  const odoValid = trip.odometerKm != null && isFinite(Number(trip.odometerKm));
  updateNumericRoller(state, "odo", odoValid ? Number(trip.odometerKm) : null, {
    dt: dt, decimals: 1, minDigits: 2, omega: 15.0, valid: odoValid
  });

  const fBar = tire.frontBar != null && isFinite(Number(tire.frontBar)) ? Number(tire.frontBar) : null;
  const fTmp = tire.frontTempC != null && isFinite(Number(tire.frontTempC)) ? Math.round(Number(tire.frontTempC)) : null;
  const rBar = tire.rearBar != null && isFinite(Number(tire.rearBar)) ? Number(tire.rearBar) : null;
  const rTmp = tire.rearTempC != null && isFinite(Number(tire.rearTempC)) ? Math.round(Number(tire.rearTempC)) : null;
  updateNumericRoller(state, "tireFBar", fBar, { dt: dt, decimals: 1, minDigits: 2, omega: 14.5, valid: fBar != null });
  updateNumericRoller(state, "tireFTemp", fTmp, { dt: dt, decimals: 0, minDigits: 1, omega: 14.5, valid: fTmp != null });
  updateNumericRoller(state, "tireRBar", rBar, { dt: dt, decimals: 1, minDigits: 2, omega: 14.5, valid: rBar != null });
  updateNumericRoller(state, "tireRTemp", rTmp, { dt: dt, decimals: 0, minDigits: 1, omega: 14.5, valid: rTmp != null });

  const phoneBat = dev.phoneBatteryPct != null && isFinite(Number(dev.phoneBatteryPct))
    ? ZeewhoUtils.clamp(Math.round(Number(dev.phoneBatteryPct)), 0, 100)
    : null;
  updateNumericRoller(state, "phoneBat", phoneBat, { dt: dt, decimals: 0, minDigits: 1, omega: 14.5, valid: phoneBat != null });
}

// ============================================================================
// 十、模式解析、色板插值与辅助工具
// ============================================================================

function resolveModeKey(rideModeSetting, vehicleMode) {
  const fromSetting = normalizeRideMode(rideModeSetting);
  if (fromSetting) return fromSetting;
  return normalizeRideMode(vehicleMode);
}

function resolveActivePalette(modeKey, haloColorSetting, bleOn) {
  if (haloColorSetting === "晨曦香槟") return LI_PALETTES.street;
  if (haloColorSetting === "墨玉深绿") return LI_PALETTES.eco;
  if (haloColorSetting === "赤曜鎏金") return LI_PALETTES.sport;
  if (haloColorSetting === "智驾蓝") return LI_PALETTES.adBlue;
  if (haloColorSetting === "雪地琥珀") return LI_PALETTES.snowAmber;
  if (!bleOn && modeKey == null) return LI_PALETTES.gpsSilver;
  return LI_PALETTES[modeKey] || LI_PALETTES.street;
}

function resolvePowerInkRgb(hasPower, isRegen, isCharging, powerW, palette) {
  if (!hasPower) return palette.rim;
  if (isCharging) return [154, 246, 206];
  if (isRegen) return [96, 224, 178];
  if (powerW >= 3800) return [255, 222, 162];
  return [252, 246, 238];
}

function dampRgbInPlace(cur, target, lambda, dt) {
  cur[0] = ZeewhoUtils.damp(cur[0], target[0], lambda, dt);
  cur[1] = ZeewhoUtils.damp(cur[1], target[1], lambda, dt);
  cur[2] = ZeewhoUtils.damp(cur[2], target[2], lambda, dt);
}

function roundRgb(rgb) {
  return [Math.round(rgb[0]), Math.round(rgb[1]), Math.round(rgb[2])];
}

function rgbToHex(rgb) {
  const toHex = v => ZeewhoUtils.clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0");
  return "#" + toHex(rgb[0]) + toHex(rgb[1]) + toHex(rgb[2]);
}

function seedPowerHistory(curPower, isRegen, isCharging) {
  if (isCharging) {
    const chg = Math.abs(curPower);
    return [-chg * 0.4, -chg * 0.6, -chg * 0.78, -chg * 0.88, -chg * 0.94, -chg, -chg, -chg];
  }
  if (isRegen) {
    return [420, 310, 160, 0, -240, -480, -680, -820, -900, curPower, curPower];
  }
  const base = Math.max(0, curPower);
  return [
    Math.round(base * 0.25),
    Math.round(base * 0.38),
    Math.round(base * 0.52),
    Math.round(base * 0.46),
    Math.round(base * 0.64),
    Math.round(base * 0.78),
    Math.round(base * 0.72),
    Math.round(base * 0.88),
    Math.round(base * 0.94),
    base,
    base
  ];
}
