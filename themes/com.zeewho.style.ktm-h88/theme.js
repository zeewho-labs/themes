/// <reference path="../../devkit/types/zeewho-theme.d.ts" />

ZeewhoTheme.register({
  onInit(env, state) {
    state.env = env || { width: 1024, height: 600, pixelWidth: 1024, pixelHeight: 600 };
    if (!state.inited) {
      state.smoothSpeed = 0;
      state.smoothPower = 0;
      state.smoothSoc = 0;
      state.smoothRibbon = 0;
      state.smoothRpm = 0;
      state.navMix = 0;
      state.modeR = 255;
      state.modeG = 85;
      state.modeB = 0;
      state.inited = true;
    }
  },

  onRender(ctx, d, state) {
    const L = resolveLayoutAPI();
    const m = L.metrics(d, state, { refW: 1024, refH: 600 });
    const u = m.u;
    const sy = m.sy;
    const safe = m.safe;

    const settings = (d && d.settings) || {};
    const cockpitLayout = String(settings.cockpitLayout || "H88 公路线性主表");
    const vehicle = settings.vehicleModel === "KTM 竞速街车" ? MODE_VEHICLES.ktm : MODE_VEHICLES.ae5;
    const rideModeStyle = String(settings.rideModeStyle || "跟随车辆");
    const ribbonMetric = String(settings.ribbonMetric || "车速标尺 (×10 km/h)");
    const customHex = sanitizeHexColor(settings.accentColor, "#FF5500");
    const redlinePct = ZeewhoUtils.clamp(
      settings.redlinePct != null && isFinite(Number(settings.redlinePct)) ? Number(settings.redlinePct) : 85,
      65,
      95
    );
    const powerUnit = String(settings.powerUnit || "自动切换 (W/kW)");
    const showGhostZeros = settings.showGhostZeros !== false;
    const showStatusBars = settings.showStatusBars !== false;
    const modeFxEnabled = settings.modeSwitchFx !== false;
    const speedFontScale = resolveScale(settings.speedFontScale, 0.75, 1.30);
    const auxFontScale = resolveScale(settings.auxFontScale, 0.80, 1.25);
    const wingFontScale = settings.wingFontScale != null ? resolveScale(settings.wingFontScale, 0.80, 1.30) : auxFontScale;
    const barFontScale = settings.barFontScale != null ? resolveScale(settings.barFontScale, 0.80, 1.25) : auxFontScale;

    const dt = ZeewhoUtils.clamp((d.time && d.time.dt) || 0.016, 0.001, 0.25);
    const now = (d.time && d.time.nowSec) || 0;

    if (modeFxEnabled && state.warmedVehicle !== vehicle.hero) {
      const warm = asset => ctx.drawImage(asset, -2, -2, 1, 1, { alpha: 0 });
      if (!state.warmedPlates) {
        for (const key of Object.keys(MODE_SCENES)) warm(MODE_SCENES[key].plate);
        state.warmedPlates = true;
      }
      warm(vehicle.hero);
      warm(vehicle.rider);
      for (const [key] of vehicle.parts) warm(MODE_PARTS_COMMON[key][0]);
      state.warmedVehicle = vehicle.hero;
    }

    const bleOn = Boolean(d.device && d.device.bleConnected);
    const navActive = Boolean(d.nav && d.nav.active);
    const speedObj = d.speed || {};
    const hasSpeed = speedObj.kmh != null && isFinite(Number(speedObj.kmh)) && speedObj.source !== "none";
    const rawSpeed = hasSpeed ? Math.max(0, Number(speedObj.kmh)) : 0;
    const scaleMax = Math.max(40, Number(speedObj.maxScaleKmh) || 100);

    const bat = d.battery || {};
    const hasSoc = bat.soc != null && isFinite(Number(bat.soc));
    const rawSoc = hasSoc ? ZeewhoUtils.clamp(Number(bat.soc), 0, 100) : 0;
    const hasPower = bat.powerW != null && isFinite(Number(bat.powerW));
    const rawPower = hasPower ? Number(bat.powerW) : 0;
    const hasVolt = bat.voltage != null && isFinite(Number(bat.voltage));
    const isCharging = Boolean(bat.isCharging);

    const drv = d.drive || {};
    const rawGear = drv.gear != null ? String(drv.gear).trim().toUpperCase() : null;
    const hasRpm = drv.rpm != null && isFinite(Number(drv.rpm));
    const rawRpm = hasRpm ? Math.max(0, Number(drv.rpm)) : 0;
    const isCruise = Boolean(drv.isCruise);
    const isFault = Boolean(drv.isFault);

    const modeInfo = resolveModeProfile(rideModeStyle, drv.mode, bleOn, customHex);
    const ribbonSpec = resolveRibbonTarget(ribbonMetric, rawSpeed, scaleMax, hasPower, rawPower, hasRpm, rawRpm);

    if (!state.telemetryInited) {
      state.smoothSpeed = rawSpeed;
      state.smoothPower = rawPower;
      state.smoothSoc = rawSoc;
      state.smoothRibbon = ribbonSpec.val;
      state.smoothRpm = rawRpm;
      state.navMix = navActive ? 1 : 0;
      state.modeR = modeInfo.rgb[0];
      state.modeG = modeInfo.rgb[1];
      state.modeB = modeInfo.rgb[2];
      state.telemetryInited = true;
    } else {
      state.smoothSpeed = ZeewhoUtils.damp(state.smoothSpeed, rawSpeed, 14, dt);
      state.smoothPower = ZeewhoUtils.damp(state.smoothPower, rawPower, 11, dt);
      state.smoothSoc = ZeewhoUtils.damp(state.smoothSoc, rawSoc, 8, dt);
      state.smoothRibbon = ZeewhoUtils.damp(state.smoothRibbon, ribbonSpec.val, 14, dt);
      state.smoothRpm = ZeewhoUtils.damp(state.smoothRpm, rawRpm, 13, dt);
      state.navMix = ZeewhoUtils.damp(state.navMix, navActive ? 1 : 0, 10, dt);
      state.modeR = ZeewhoUtils.damp(state.modeR, modeInfo.rgb[0], 8, dt);
      state.modeG = ZeewhoUtils.damp(state.modeG, modeInfo.rgb[1], 8, dt);
      state.modeB = ZeewhoUtils.damp(state.modeB, modeInfo.rgb[2], 8, dt);
    }

    // Mode-switch VFX state machine (first frame settles immediately without false trigger)
    if (!state.modeInited) {
      state.lastModeKey = modeInfo.key;
      state.lastModeProfile = cloneModeProfile(modeInfo);
      state.modeFx = createIdleModeFx(modeInfo);
      state.modeInited = true;
    } else {
      if (modeInfo.key !== state.lastModeKey) {
        if (modeFxEnabled) {
          triggerModeSwitchFx(state.modeFx, state.lastModeProfile, modeInfo);
        } else {
          state.modeFx = createIdleModeFx(modeInfo);
        }
        state.lastModeKey = modeInfo.key;
        state.lastModeProfile = cloneModeProfile(modeInfo);
      } else if (modeInfo.key === "custom") {
        // Keep custom accent live without re-triggering drawer during color picker drag
        state.lastModeProfile = cloneModeProfile(modeInfo);
        if (state.modeFx && state.modeFx.nextMode && state.modeFx.nextMode.key === "custom") {
          state.modeFx.nextMode = cloneModeProfile(modeInfo);
        }
      }
      stepModeSwitchFx(state.modeFx, dt, modeFxEnabled && !isFault);
    }

    const modeFx = state.modeFx;
    const fxActive = Boolean(modeFx && modeFx.active);
    const modeRailSheen = (modeFx && modeFx.resonanceRemaining > 0)
      ? ZeewhoUtils.clamp(modeFx.resonanceRemaining / MODE_FX.RESONANCE_DUR, 0, 1)
      : 0;
    const navModeFx = fxActive && navActive && state.navMix > 0.35 ? modeFx : null;
    const navRideModeOverride = navModeFx && navModeFx.t < MODE_FX.CONFIRM_T ? navModeFx.hudMode : null;

    const isLowSoc = hasSoc && rawSoc <= 20;
    const isRegen = hasPower && state.smoothPower < -15;
    const lowPulse = isLowSoc ? (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now * 7.2))) : 1.0;
    const faultPulse = isFault ? (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now * 8.5))) : 1.0;

    // 1. KISKA Obsidian Matte Anti-Glare Canvas
    ctx.clear("#050507");
    // Subtle deep metallic vignette horizon glow along upper-center
    ctx.fillLinearGradient(
      safe.x,
      safe.y,
      safe.w,
      safe.h,
      safe.x,
      safe.y,
      safe.x,
      safe.bottom,
      ["#08090C", "#050507", "#040406"],
      [0, 0.52, 1],
      0
    );

    const padX = Math.round(ZeewhoUtils.clamp(safe.w * 0.022, 14 * u, 36 * u));
    const innerW = Math.max(240, safe.w - padX * 2);
    const innerX = safe.x + padX;

    const topBarH = showStatusBars ? Math.round(ZeewhoUtils.clamp(safe.h * 0.088, 34 * u, 50 * u)) : 0;
    const botBarH = showStatusBars ? Math.round(ZeewhoUtils.clamp(safe.h * 0.072, 28 * u, 42 * u)) : 0;
    const topBarY = safe.y + Math.round(4 * sy);
    const botBarY = safe.bottom - botBarH - Math.round(2 * sy);

    const bodyTop = showStatusBars ? (topBarY + topBarH + Math.round(6 * sy)) : (safe.y + Math.round(24 * sy));
    const bodyBottom = showStatusBars ? (botBarY - Math.round(6 * sy)) : (safe.bottom - Math.round(8 * sy));
    const bodyRect = makeRect(
      innerX,
      bodyTop,
      innerW,
      Math.max(160, bodyBottom - bodyTop)
    );

    const smoothRgb = [Math.round(state.modeR), Math.round(state.modeG), Math.round(state.modeB)];
    const redlineVal = (redlinePct / 100) * 10;
    const liveRibbon = resolveRibbonDisplay(
      ribbonMetric,
      state.smoothSpeed,
      scaleMax,
      hasPower,
      state.smoothPower,
      hasRpm,
      state.smoothRpm,
      modeInfo,
      smoothRgb
    );

    const viewCtx = {
      u: u,
      sy: sy,
      now: now,
      bleOn: bleOn,
      hasSpeed: hasSpeed,
      speedKmh: state.smoothSpeed,
      scaleMax: scaleMax,
      hasSoc: hasSoc,
      soc: state.smoothSoc,
      hasPower: hasPower,
      powerW: state.smoothPower,
      hasVolt: hasVolt,
      voltage: hasVolt ? Number(bat.voltage) : null,
      isCharging: isCharging,
      isLowSoc: isLowSoc,
      isRegen: isRegen,
      isCruise: isCruise,
      isFault: isFault,
      lowPulse: lowPulse,
      faultPulse: faultPulse,
      rawGear: rawGear,
      modeInfo: modeInfo,
      smoothRgb: smoothRgb,
      redlineVal: redlineVal,
      ribbon: liveRibbon,
      powerUnit: powerUnit,
      showGhostZeros: showGhostZeros,
      speedFontScale: speedFontScale,
      wingFontScale: wingFontScale,
      barFontScale: barFontScale,
      vehicle: vehicle,
      modeRailSheen: modeRailSheen,
      navRideModeOverride: navRideModeOverride
    };

    // 2. Main Non-Navigation Stage & KISKA Ride Mode Switcher VFX
    const nonNavAlpha = ZeewhoUtils.clamp(1 - state.navMix * 1.8, 0, 1);
    if (fxActive && state.navMix <= 0.35) {
      if (nonNavAlpha > 0.01) {
        ctx.save();
        ctx.setAlpha(nonNavAlpha);
        drawKiskaModeSwitchFullStage(ctx, bodyRect, d, viewCtx, cockpitLayout, modeFx);
        ctx.restore();
      }
    } else if (nonNavAlpha > 0.01) {
      ctx.save();
      ctx.setAlpha(nonNavAlpha);
      if (cockpitLayout === "RC R 赛道对称双翼") {
        drawRcrTrackStage(ctx, bodyRect, d, viewCtx);
      } else {
        drawH88StreetStage(ctx, bodyRect, d, viewCtx);
      }
      ctx.restore();
    }

    // Navigation keeps its own viewport; the mode bar takes only a reserved strip above it.
    if (state.navMix > 0.02) {
      drawKiskaNavSplitStage(ctx, bodyRect, d, state.navMix, viewCtx, navModeFx);
    }

    // 4. T2 Top Eyebrow & T3 Bottom Vehicle Health Bar
    if (showStatusBars) {
      drawTopEyebrowBar(
        ctx,
        { x: innerX, y: topBarY, w: innerW, h: topBarH, right: innerX + innerW, bottom: topBarY + topBarH },
        d,
        viewCtx
      );

      const reserveBadge = Boolean(m.showScreenInfo && !m.hostHandled);
      const badgeReserveW = reserveBadge ? Math.round(ZeewhoUtils.clamp(innerW * 0.22, 130 * u, 210 * u)) : 0;
      drawBottomHealthBar(
        ctx,
        { x: innerX, y: botBarY, w: innerW, h: botBarH, right: innerX + innerW, bottom: botBarY + botBarH },
        d,
        badgeReserveW,
        viewCtx
      );
    } else {
      drawCompactStatusFallback(ctx, safe, padX, d, viewCtx);
    }

    // 5. Standard ZEEWHO Screen Resolution Pill (if toggled on)
    L.drawScreenInfo(ctx, m, {
      bg: "rgba(10, 12, 16, 0.90)",
      border: "rgba(255, 85, 0, 0.45)",
      color: "#E8EDF5",
      align: "bottom-right"
    });
  }
});

// ============================================================================
// 1. Primary Layouts: H88 Street Linear Stage & RC R Symmetric Track Stage
// ============================================================================

function drawH88StreetStage(ctx, rect, d, vc) {
  const u = vc.u;
  const sy = vc.sy;
  const upperH = Math.round(rect.h * 0.455);
  const rowGap = Math.round(ZeewhoUtils.clamp(rect.h * 0.042, 10 * sy, 24 * sy));
  const lowerY = rect.y + upperH + rowGap;
  const lowerH = Math.max(92, rect.bottom - lowerY);

  // Upper Stage: Left Linear Ribbon (~78.5%) + Right Giant KISKA Gear (~19.5%)
  const gearColW = Math.round(ZeewhoUtils.clamp(rect.w * 0.195, 118 * u, 260 * u));
  const upperGap = Math.round(ZeewhoUtils.clamp(rect.w * 0.022, 14 * u, 30 * u));
  const ribbonAreaW = Math.max(200, rect.w - gearColW - upperGap);

  const ribbonH = Math.round(ZeewhoUtils.clamp(upperH * 0.64, 78 * sy, 148 * sy));
  const ribbonY = rect.y + Math.round((upperH - ribbonH) * 0.48);

  drawKiskaLinearRibbon(
    ctx,
    { x: rect.x, y: ribbonY, w: ribbonAreaW, h: ribbonH },
    vc.ribbon,
    vc.redlineVal,
    { showAnchorBar: true, chamferRight: true, direction: "ltr" },
    vc
  );

  // Gear Indicator aligned on the right column
  const gearBoxX = rect.x + ribbonAreaW + upperGap;
  const maxGearH = Math.round(ZeewhoUtils.clamp(upperH * 0.84, 84 * sy, 186 * sy));
  const gearH = Math.min(maxGearH, Math.round(gearColW * 1.12));
  const gearW = Math.round(gearH * 0.78);
  const gearCx = gearBoxX + gearColW - gearW * 0.5 - Math.round(4 * u);
  const gearCy = rect.y + upperH * 0.49;
  drawKiskaGear(ctx, gearCx, gearCy, gearW, gearH, vc.rawGear, vc.modeInfo, vc.isFault, vc.faultPulse);

  // Lower Stage: 4 KISKA Modules (Power+Tire | SOC+Range Bar | Ride Mode Box | 3-Digit Speed)
  const colGap = Math.round(ZeewhoUtils.clamp(rect.w * 0.018, 10 * u, 24 * u));
  const availW = Math.max(300, rect.w - colGap * 3);
  const w1 = Math.round(availW * 0.245);
  const w2 = Math.round(availW * 0.255);
  const w3 = Math.round(availW * 0.185);
  const w4 = Math.max(120, availW - w1 - w2 - w3);

  const x1 = rect.x;
  const x2 = x1 + w1 + colGap;
  const x3 = x2 + w2 + colGap;
  const x4 = x3 + w3 + colGap;

  const cardTop = lowerY + Math.round(lowerH * 0.06);
  const cardH = Math.max(82, lowerH - Math.round(lowerH * 0.10));

  drawPowerAndTireBox(ctx, makeRect(x1, cardTop, w1, cardH), d, vc);
  drawSocRangeModule(ctx, makeRect(x2, cardTop, w2, cardH), d, vc);
  drawRideModeBox(ctx, makeRect(x3, cardTop, w3, cardH), d, vc);
  drawRightSpeedModule(ctx, makeRect(x4, lowerY, w4, lowerH), vc);
}

function drawRcrTrackStage(ctx, rect, d, vc) {
  const u = vc.u;
  const sy = vc.sy;
  const upperH = Math.round(rect.h * 0.455);
  const rowGap = Math.round(ZeewhoUtils.clamp(rect.h * 0.042, 10 * sy, 24 * sy));
  const lowerY = rect.y + upperH + rowGap;
  const lowerH = Math.max(92, rect.bottom - lowerY);

  // Upper Stage: Dead-Center Giant KISKA Gear flanked by Symmetric Mirror-Converging Wings
  const centerGap = Math.round(ZeewhoUtils.clamp(rect.w * 0.022, 14 * u, 28 * u));
  const gearMaxH = Math.round(ZeewhoUtils.clamp(upperH * 0.88, 86 * sy, 192 * sy));
  const gearBoxW = Math.round(ZeewhoUtils.clamp(rect.w * 0.145, 90 * u, 180 * u));
  const gearH = Math.min(gearMaxH, Math.round(gearBoxW * 1.15));
  const gearW = Math.round(gearH * 0.78);
  const gearCx = rect.x + rect.w * 0.5;
  const gearCy = rect.y + upperH * 0.49;

  const wingW = Math.max(120, Math.round((rect.w - gearBoxW - centerGap * 2) * 0.5));
  const ribbonH = Math.round(ZeewhoUtils.clamp(upperH * 0.62, 74 * sy, 140 * sy));
  const ribbonY = rect.y + Math.round((upperH - ribbonH) * 0.48);

  // Left wing sweeps Left -> Center
  drawRcrWingRibbon(
    ctx,
    { x: rect.x, y: ribbonY, w: wingW, h: ribbonH },
    vc.ribbon,
    vc.redlineVal,
    "ltr",
    vc
  );

  // Right wing sweeps Right -> Center
  drawRcrWingRibbon(
    ctx,
    { x: rect.x + rect.w - wingW, y: ribbonY, w: wingW, h: ribbonH },
    vc.ribbon,
    vc.redlineVal,
    "rtl",
    vc
  );

  drawKiskaGear(ctx, gearCx, gearCy, gearW, gearH, vc.rawGear, vc.modeInfo, vc.isFault, vc.faultPulse);

  // Subtle ribbon scale micro-label tucked below outer right wing
  const unitFs = Math.max(9, Math.round(10.5 * u));
  ctx.drawText(vc.ribbon.unitOneLine, rect.right - Math.round(4 * u), ribbonY + ribbonH + Math.round(6 * sy), {
    size: unitFs,
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "top",
    color: "#7E8694",
    monoDigits: true
  });

  // Lower Stage: [Slip/Level Arc + Power/Tire] | [SOC/Range] | [Ride Mode] | [3-Digit Speed]
  const colGap = Math.round(ZeewhoUtils.clamp(rect.w * 0.018, 10 * u, 22 * u));
  const availW = Math.max(300, rect.w - colGap * 3);
  const w1 = Math.round(availW * 0.265);
  const w2 = Math.round(availW * 0.245);
  const w3 = Math.round(availW * 0.180);
  const w4 = Math.max(120, availW - w1 - w2 - w3);

  const x1 = rect.x;
  const x2 = x1 + w1 + colGap;
  const x3 = x2 + w2 + colGap;
  const x4 = x3 + w3 + colGap;

  const cardTop = lowerY + Math.round(lowerH * 0.06);
  const cardH = Math.max(82, lowerH - Math.round(lowerH * 0.10));

  drawRcrSlipAndPowerBox(ctx, makeRect(x1, cardTop, w1, cardH), d, vc);
  drawSocRangeModule(ctx, makeRect(x2, cardTop, w2, cardH), d, vc);
  drawRideModeBox(ctx, makeRect(x3, cardTop, w3, cardH), d, vc);
  drawRightSpeedModule(ctx, makeRect(x4, lowerY, w4, lowerH), vc);
}

// ============================================================================
// 2. Navigation Split-Screen Stage (KISKA 38% Left Cockpit + 60% Framed Map)
// ============================================================================

function drawKiskaNavSplitStage(ctx, rect, d, navMix, vc, modeFx) {
  const u = vc.u;
  const sy = vc.sy;
  const splitAlpha = ZeewhoUtils.clamp((navMix - 0.12) / 0.88, 0, 1);
  if (splitAlpha <= 0.01) return;

  const splitGap = Math.round(ZeewhoUtils.clamp(rect.w * 0.020, 12 * u, 24 * u));
  const leftW = Math.round(ZeewhoUtils.clamp(rect.w * 0.39, 290 * u, 520 * u));
  const mapW = Math.max(200, rect.w - leftW - splitGap);
  const mapX = rect.x + leftW + splitGap;

  const slideOffset = Math.round((1 - ZeewhoUtils.smoothstep(navMix)) * 24 * u);

  ctx.save();
  ctx.setAlpha(splitAlpha);

  // Left Compact KISKA Cockpit (4 clean horizontal bands)
  const rowGap = Math.round(ZeewhoUtils.clamp(rect.h * 0.026, 6 * sy, 14 * sy));
  const r1H = Math.round(rect.h * 0.24);
  const r2H = Math.round(rect.h * 0.21);
  const r3H = Math.round(rect.h * 0.30);
  const r4H = Math.max(66, rect.h - r1H - r2H - r3H - rowGap * 3);

  const r1Y = rect.y;
  const r2Y = r1Y + r1H + rowGap;
  const r3Y = r2Y + r2H + rowGap;
  const r4Y = r3Y + r3H + rowGap;

  // Row 1: Outer Left White Anchor Bar + Power/Slip Arc + Large Gear
  const anchorW = Math.max(2.5, 3 * u);
  ctx.fillRect(rect.x, r1Y + Math.round(4 * sy), anchorW, r1H - Math.round(8 * sy), "#E8EDF5", 1);

  const r1InX = rect.x + anchorW + Math.round(10 * u);
  const gearH = Math.min(Math.round(r1H * 0.90), Math.round(leftW * 0.28));
  const gearW = Math.round(gearH * 0.78);
  const gearCx = rect.x + leftW - gearW * 0.5 - Math.round(2 * u);
  const gearCy = r1Y + r1H * 0.5;
  drawKiskaGear(ctx, gearCx, gearCy, gearW, gearH, vc.rawGear, vc.modeInfo, vc.isFault, vc.faultPulse);

  // Slip/Power Arc + Readout inside Row 1
  const arcAreaW = Math.max(120, gearCx - gearW * 0.5 - r1InX - Math.round(10 * u));
  const arcR = Math.round(ZeewhoUtils.clamp(r1H * 0.34, 20 * u, 36 * u));
  const arcCx = r1InX + arcR + Math.round(4 * u);
  const arcCy = r1Y + r1H * 0.52;
  const pwrRatio = vc.hasPower ? ZeewhoUtils.clamp(Math.abs(vc.powerW) / 6000, 0, 1) : 0;
  drawKiskaSlipArc(ctx, arcCx, arcCy, arcR, pwrRatio, vc.isRegen, vc.modeInfo.accent, u);

  const pwrFmt = formatKiskaPower(vc.hasPower ? vc.powerW : null, vc.powerUnit);
  const pwrTextX = arcCx + arcR + Math.round(12 * u);
  const pwrMaxW = Math.max(40, r1InX + arcAreaW - pwrTextX);
  const pwrTag = vc.isRegen ? "REGEN" : (vc.isCharging ? "CHG" : "PWR");
  const pwrTagCol = vc.isRegen ? "#00E676" : (vc.isCharging ? "#44D960" : vc.modeInfo.accent);
  const pwrFs = Math.round(ZeewhoUtils.clamp(r1H * 0.25 * vc.wingFontScale, 15 * u, 28 * u));
  ctx.drawText(pwrTag, pwrTextX, r1Y + Math.round(r1H * 0.16), {
    size: Math.max(9, Math.round(10.5 * u)),
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "top",
    color: pwrTagCol
  });
  ctx.drawText(pwrFmt.full, pwrTextX, r1Y + Math.round(r1H * 0.58), {
    size: pwrFs,
    font: "din",
    weight: "heavy",
    align: "left",
    baseline: "middle",
    color: vc.hasPower ? (vc.isRegen ? "#00E676" : "#FFFFFF") : "#6E7480",
    monoDigits: true,
    maxWidth: pwrMaxW
  });

  // Row 2: Compact KISKA Linear Ribbon
  drawKiskaLinearRibbon(
    ctx,
    { x: rect.x, y: r2Y, w: leftW, h: r2H },
    vc.ribbon,
    vc.redlineVal,
    { showAnchorBar: true, chamferRight: true, direction: "ltr", compact: true },
    vc
  );

  // Row 3: Ride Mode Box (left ~41%) + Large 3-Digit KISKA Speed (right ~56%)
  const modeBoxW = Math.round(leftW * 0.41);
  const midGap = Math.round(10 * u);
  drawRideModeBox(ctx, makeRect(rect.x, r3Y + Math.round(2 * sy), modeBoxW, r3H - Math.round(4 * sy)), d, vc, true);
  drawRightSpeedModule(
    ctx,
    makeRect(rect.x + modeBoxW + midGap, r3Y, Math.max(90, leftW - modeBoxW - midGap), r3H),
    vc
  );

  // Row 4: SOC/Range Bar + Dual Tire Pressure & Trip Fallback (Zero Data Loss)
  drawNavSafetyFooter(ctx, makeRect(rect.x, r4Y, leftW, r4H), d, vc);

  // Right Pane: Framed Navigation Viewport with KISKA Glowing Top Highlight Rail
  const navX = mapX + slideOffset;
  const modeSlide = modeFx ? computeDrawerOffsetFrac(modeFx) : 1;
  const modeH = Math.round(Math.min(46 * u, rect.h * 0.16) * (1 - modeSlide));
  const navY = rect.y + modeH;
  const navH = rect.h - modeH;
  const navR = Math.round(4 * u);
  if (modeFx && modeH > 2) {
    drawKiskaNavModeBanner(ctx, makeRect(navX, rect.y, mapW, modeH), modeSlide, u, modeFx);
  }
  ctx.fillRect(navX, navY, mapW, navH, "#080B10", navR);
  if (d.nav && d.nav.active) {
    ctx.drawNavViewport(navX, navY, mapW, navH, {
      style: "seamless",
      accentColor: vc.modeInfo.accent,
      bgColor: "#080B10",
      radius: navR,
      alpha: splitAlpha
    });
  }
  ctx.strokeRect(navX, navY, mapW, navH, "#2A303B", 1, navR);

  // KISKA 2px horizontal glowing mode highlight bar along top bezel edge
  const railH = Math.max(2, Math.round(2.5 * u));
  const ac = vc.smoothRgb;
  const glowMid = `rgba(${ac[0]}, ${ac[1]}, ${ac[2]}, 0.92)`;
  const glowEdge = `rgba(${ac[0]}, ${ac[1]}, ${ac[2]}, 0.04)`;
  ctx.fillLinearGradient(
    navX + navR,
    navY,
    Math.max(10, mapW - navR * 2),
    railH,
    navX + navR,
    navY,
    navX + mapW - navR,
    navY,
    [glowEdge, glowMid, glowEdge],
    [0, 0.5, 1],
    1
  );

  ctx.restore();
}

// ============================================================================
// 3. KISKA Horizontal Linear Ribbon & RC R Twin-Wing Renderers
// ============================================================================

function drawKiskaLinearRibbon(ctx, rect, ribbon, redlineVal, opts, vc) {
  const u = vc.u;
  const o = opts || {};
  const compact = Boolean(o.compact);
  const anchorGap = o.showAnchorBar ? Math.round(ZeewhoUtils.clamp(rect.h * 0.075, 5 * u, 10 * u)) : 0;
  const anchorW = o.showAnchorBar ? Math.max(2.5, Math.round(3.5 * u)) : 0;

  if (o.showAnchorBar) {
    ctx.fillRect(rect.x, rect.y, anchorW, rect.h, "#EEF2F7", 1);
  }

  const bx = rect.x + anchorW + anchorGap;
  const by = rect.y;
  const bw = Math.max(100, rect.w - anchorW - anchorGap);
  const bh = rect.h;
  const cham = Math.round(ZeewhoUtils.clamp(bh * 0.08, 4 * u, 9 * u));

  const traceRibbonShape = () => {
    ctx.beginPath();
    ctx.moveTo(bx, by);
    if (o.chamferRight) {
      ctx.lineTo(bx + bw - cham, by);
      ctx.lineTo(bx + bw, by + cham);
      ctx.lineTo(bx + bw, by + bh - cham);
      ctx.lineTo(bx + bw - cham, by + bh);
    } else {
      ctx.lineTo(bx + bw, by);
      ctx.lineTo(bx + bw, by + bh);
    }
    ctx.lineTo(bx, by + bh);
    ctx.closePath();
  };

  ctx.save();
  traceRibbonShape();
  ctx.clipPath(false);

  // Dark metallic track background
  ctx.fillLinearGradient(bx, by, bw, bh, bx, by, bx + bw, by, ["#101216", "#161920", "#111318"], [0, 0.55, 1], 0);

  // Compute cursor X (scale ticks 1..10 mapped cleanly across 0..maxSpanFrac)
  const spanFrac = compact ? 0.895 : 0.935;
  const valClamped = ZeewhoUtils.clamp(ribbon.val, 0, 10.35);
  const fillRatio = ZeewhoUtils.clamp((valClamped / 10) * spanFrac, 0, 1);
  const cursorX = bx + bw * fillRatio;

  // Main active fill gradient
  if (cursorX > bx + 1) {
    const fillW = cursorX - bx;
    ctx.fillLinearGradient(
      bx,
      by,
      fillW,
      bh,
      bx,
      by,
      cursorX,
      by,
      ribbon.fillColors,
      [0, 0.45, 1],
      0
    );

    // KISKA inner top bevel strip inside filled area (seen in v12_01..v12_03)
    const bevelH = Math.max(2, Math.round(bh * 0.105));
    ctx.fillLinearGradient(
      bx,
      by,
      fillW,
      bevelH,
      bx,
      by,
      cursorX,
      by,
      ribbon.bevelColors,
      [0, 1],
      0
    );
  }

  // Forward warm-ember glow falloff ahead of the cursor blade (seen in v12_01, v12_02)
  const glowW = Math.min(bx + bw - cursorX, bw * 0.21);
  if (glowW > 4 && valClamped > 0.08) {
    ctx.fillLinearGradient(
      cursorX,
      by,
      glowW,
      bh,
      cursorX,
      by,
      cursorX + glowW,
      by,
      [ribbon.emberStart, ribbon.emberMid, "rgba(0,0,0,0)"],
      [0, 0.4, 1],
      0
    );
  }

  // Top border rail (neutral slate up to redline, blazing red-orange from redline to end)
  const railH = Math.max(1.5, Math.round(bh * 0.028));
  const redStartX = bx + bw * ((redlineVal / 10) * spanFrac);
  ctx.fillRect(bx, by, Math.max(0, redStartX - bx), railH, "#4A505C", 0);
  ctx.fillRect(redStartX, by, Math.max(0, bx + bw - redStartX), railH, "#FF3800", 0);

  // Subtle bottom hairline + emerald regen indicator line if regenerating while on speed/rpm mode
  ctx.fillRect(bx, by + bh - 1, bw, 1, "#2A2F38", 0);
  if (vc.isRegen) {
    ctx.fillRect(bx, by + bh - Math.max(2, Math.round(bh * 0.04)), bw * 0.5, Math.max(2, Math.round(bh * 0.04)), "#00E676", 0);
  }

  // Inward ticks & KISKA custom chamfered scale digits 1..10
  const majorTickH = Math.round(bh * 0.205);
  const minorTickH = Math.round(bh * 0.11);
  const tickW = Math.max(1.2, Math.round(1.8 * u));
  const digH = Math.round(ZeewhoUtils.clamp(bh * (compact ? 0.21 : 0.23), 10 * u, 30 * u));
  const digW = Math.round(digH * (compact ? 0.60 : 0.72));
  const digY = by + bh * (compact ? 0.43 : 0.50);

  for (let i = 1; i <= 10; i++) {
    const tx = bx + bw * ((i / 10) * spanFrac);
    const isRed = i >= redlineVal;
    const isLit = i <= valClamped + 0.06;
    const nearAhead = !isLit && (i - valClamped) <= 1.45;
    const tickCol = isRed ? "#FF3800" : (isLit ? "#08090B" : "#404652");

    // Top & bottom inward major ticks
    ctx.fillRect(tx - tickW * 0.5, by + railH, tickW, majorTickH, tickCol, 0);
    ctx.fillRect(tx - tickW * 0.5, by + bh - majorTickH, tickW, majorTickH, tickCol, 0);

    // Optional intermediate half-ticks between numbers (skip before 10)
    if (i < 10) {
      const mx = bx + bw * (((i + 0.5) / 10) * spanFrac);
      const mIsRed = (i + 0.5) >= redlineVal;
      const mIsLit = (i + 0.5) <= valClamped;
      const mCol = mIsRed ? "rgba(255,56,0,0.6)" : (mIsLit ? "rgba(8,9,11,0.75)" : "rgba(70,77,90,0.45)");
      ctx.fillRect(mx - 0.6, by + railH, 1.2, minorTickH, mCol, 0);
    }

    // Numeral color logic matching v12_01..v12_03
    let numCol = "#6C7380";
    let outlineCol = null;
    if (isRed) {
      numCol = "#FF3D00";
      outlineCol = "#08090C";
    } else if (isLit) {
      numCol = "#090A0D";
      outlineCol = null;
    } else if (nearAhead) {
      numCol = "#FFFFFF";
      outlineCol = "#08090C";
    }

    drawKiskaNumberString(ctx, String(i), tx, digY, digW, digH, numCol, outlineCol, 0.14);
  }

  // Crisp pure-white vertical cursor blade (placed after ticks so it cuts cleanly through)
  if (valClamped > 0.03) {
    const bladeW = Math.max(2.5, Math.round(3.2 * u));
    ctx.fillRect(cursorX - bladeW * 0.5, by, bladeW, bh, "#FFFFFF", 0);
  }

  // Micro scale unit caption tucked at bottom-right (X 10 KM/H or X 0.6 KW)
  const unitFs = Math.max(7.5, Math.round(ZeewhoUtils.clamp(bh * (compact ? 0.095 : 0.105), 7.5 * u, 13 * u)));
  const unitX = bx + bw - Math.round(cham + 4 * u);
  ctx.drawText(ribbon.unitTop, unitX, by + bh - unitFs * 1.15 - Math.round(4 * u), {
    size: unitFs,
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "bottom",
    color: "#E4E8EF",
    monoDigits: true
  });
  ctx.drawText(ribbon.unitBot, unitX, by + bh - Math.round(3 * u), {
    size: unitFs,
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "bottom",
    color: "#B4BCC8",
    monoDigits: true
  });

  ctx.restore();
}

function drawRcrWingRibbon(ctx, rect, ribbon, redlineVal, dir, vc) {
  const u = vc.u;
  const bx = rect.x;
  const by = rect.y;
  const bw = rect.w;
  const bh = rect.h;
  const isRtl = dir === "rtl";
  const cham = Math.round(ZeewhoUtils.clamp(bh * 0.12, 6 * u, 13 * u));

  // Trace wing shape with 45-degree chamfer on inner edge facing the central gear
  const traceWing = () => {
    ctx.beginPath();
    if (!isRtl) {
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + bw, by);
      ctx.lineTo(bx + bw - cham, by + bh);
      ctx.lineTo(bx, by + bh);
    } else {
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + bw, by);
      ctx.lineTo(bx + bw, by + bh);
      ctx.lineTo(bx + cham, by + bh);
    }
    ctx.closePath();
  };

  ctx.save();
  traceWing();
  ctx.clipPath(false);

  ctx.fillLinearGradient(bx, by, bw, bh, bx, by, bx + bw, by, ["#101216", "#161920", "#101216"], [0, 0.5, 1], 0);

  const valClamped = ZeewhoUtils.clamp(ribbon.val, 0, 10);
  const fillFrac = ZeewhoUtils.clamp(valClamped / 10.6, 0, 0.96);

  if (!isRtl) {
    const cxPos = bx + bw * fillFrac;
    if (cxPos > bx + 1) {
      ctx.fillLinearGradient(bx, by, cxPos - bx, bh, bx, by, cxPos, by, ribbon.fillColors, [0, 0.5, 1], 0);
      ctx.fillLinearGradient(bx, by, cxPos - bx, Math.max(2, bh * 0.10), bx, by, cxPos, by, ribbon.bevelColors, [0, 1], 0);
    }
    const gw = Math.min(bx + bw - cxPos, bw * 0.18);
    if (gw > 3 && valClamped > 0.1) {
      ctx.fillLinearGradient(cxPos, by, gw, bh, cxPos, by, cxPos + gw, by, [ribbon.emberStart, "rgba(0,0,0,0)"], [0, 1], 0);
    }
  } else {
    const cxPos = bx + bw * (1 - fillFrac);
    if (bx + bw - cxPos > 1) {
      ctx.fillLinearGradient(cxPos, by, bx + bw - cxPos, bh, bx + bw, by, cxPos, by, ribbon.fillColors, [0, 0.5, 1], 0);
      ctx.fillLinearGradient(cxPos, by, bx + bw - cxPos, Math.max(2, bh * 0.10), bx + bw, by, cxPos, by, ribbon.bevelColors, [0, 1], 0);
    }
    const gw = Math.min(cxPos - bx, bw * 0.18);
    if (gw > 3 && valClamped > 0.1) {
      ctx.fillLinearGradient(cxPos - gw, by, gw, bh, cxPos, by, cxPos - gw, by, [ribbon.emberStart, "rgba(0,0,0,0)"], [0, 1], 0);
    }
  }

  // Ticks & scale digits 1..10 (sweeping inward toward central gear)
  const railH = Math.max(1.5, Math.round(bh * 0.03));
  const majorTickH = Math.round(bh * 0.21);
  const tickW = Math.max(1.1, Math.round(1.5 * u));
  const digH = Math.round(ZeewhoUtils.clamp(bh * 0.22, 11 * u, 25 * u));
  const digW = Math.round(digH * 0.68);
  const digY = by + bh * 0.50;

  ctx.fillRect(bx, by, bw, railH, "#383E4A", 0);
  ctx.fillRect(bx, by + bh - 1, bw, 1, "#262B34", 0);

  for (let i = 1; i <= 10; i++) {
    const tNorm = i / 10.75;
    const tx = isRtl ? (bx + bw * (1 - tNorm)) : (bx + bw * tNorm);
    const isRed = i >= redlineVal;
    const isLit = i <= valClamped + 0.06;
    const nearAhead = !isLit && (i - valClamped) <= 1.4;
    const tickCol = isRed ? "#FF3D00" : (isLit ? "#08090B" : "#404652");

    ctx.fillRect(tx - tickW * 0.5, by + railH, tickW, majorTickH, tickCol, 0);
    ctx.fillRect(tx - tickW * 0.5, by + bh - majorTickH, tickW, majorTickH, tickCol, 0);

    let numCol = "#6B7280";
    let outlineCol = null;
    if (isRed) {
      numCol = "#FF3D00";
      outlineCol = "#08090C";
    } else if (isLit) {
      numCol = "#090A0D";
    } else if (nearAhead) {
      numCol = "#FFFFFF";
      outlineCol = "#08090C";
    }
    drawKiskaNumberString(ctx, String(i), tx, digY, digW, digH, numCol, outlineCol, 0.14);
  }

  // White cursor blade
  if (valClamped > 0.03) {
    const bladeW = Math.max(2.2, Math.round(2.8 * u));
    const cursorX = isRtl ? (bx + bw * (1 - fillFrac)) : (bx + bw * fillFrac);
    ctx.fillRect(cursorX - bladeW * 0.5, by, bladeW, bh, "#FFFFFF", 0);
  }

  ctx.restore();

  // Signature KISKA 990 RC R inner 45-degree KTM-orange redline bracket jaw (seen in 01_track.jpg & v12_04.jpg)
  const redZoneW = Math.round(bw * Math.max(0.18, (10.75 - redlineVal) / 10.75));
  const jawLw = Math.max(2, Math.round(2.5 * u));
  ctx.beginPath();
  if (!isRtl) {
    const startX = bx + bw - redZoneW;
    ctx.moveTo(startX, by);
    ctx.lineTo(bx + bw, by);
    ctx.lineTo(bx + bw - cham, by + bh);
    ctx.lineTo(startX, by + bh);
  } else {
    const endX = bx + redZoneW;
    ctx.moveTo(endX, by);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx + cham, by + bh);
    ctx.lineTo(endX, by + bh);
  }
  ctx.strokePath("#FF3D00", jawLw, "square", "miter");
}

// ============================================================================
// 4. Lower Stage Modules (Power/Tire, SOC/Range, Ride Mode, 3-Digit Speed)
// ============================================================================

function drawPowerAndTireBox(ctx, rect, d, vc) {
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;
  const r = Math.round(3 * u);
  const padX = Math.round(ZeewhoUtils.clamp(w * 0.075, 10 * u, 16 * u));
  const padY = Math.round(ZeewhoUtils.clamp(h * 0.075, 7 * u, 13 * u));

  const tire = d.tire || {};
  const fBar = tire.frontBar != null && isFinite(Number(tire.frontBar)) ? Number(tire.frontBar) : null;
  const rBar = tire.rearBar != null && isFinite(Number(tire.rearBar)) ? Number(tire.rearBar) : null;
  const fWarn = fBar != null && (fBar < 1.9 || fBar > 2.9);
  const rWarn = rBar != null && (rBar < 1.9 || rBar > 2.9);
  const anyTireWarn = fWarn || rWarn;

  ctx.fillRect(x, y, w, h, "#0A0C10", r);
  ctx.strokeRect(x, y, w, h, anyTireWarn ? "#FF3333" : "#262A33", anyTireWarn ? 1.5 : 1, r);

  // Subtle 2px top highlight bar
  const topBarCol = vc.isRegen ? "#00E676" : (anyTireWarn ? "#FF3333" : vc.modeInfo.accent);
  ctx.fillRect(x + 1, y, w - 2, Math.max(2, Math.round(2 * u)), topBarCol, 0);

  const midY = y + Math.round(h * 0.52);
  ctx.fillRect(x + padX, midY, w - padX * 2, 1, "#1C2029", 0);

  // --- Upper Cell: Power / Regen + Peak + Center-Zero Bar ---
  const pwrFmt = formatKiskaPower(vc.hasPower ? vc.powerW : null, vc.powerUnit);
  const pwrTag = vc.isRegen ? "REGEN" : (vc.isCharging ? "CHG" : "PWR");
  const pwrCol = vc.isRegen ? "#00E676" : (vc.hasPower ? "#FFFFFF" : "#6D7482");
  const tagCol = vc.isRegen ? "#00E676" : (vc.isCharging ? "#44D960" : vc.modeInfo.accent);
  const labelFs = Math.max(9, Math.round(ZeewhoUtils.clamp(h * 0.068 * vc.wingFontScale, 9 * u, 12.5 * u)));

  const peakRaw = d.battery && d.battery.peakPowerW != null && isFinite(Number(d.battery.peakPowerW))
    ? Number(d.battery.peakPowerW)
    : null;
  const peakFmt = formatKiskaPower(vc.bleOn ? peakRaw : null, vc.powerUnit);

  ctx.drawText(pwrTag, x + padX, y + padY, {
    size: labelFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "top",
    color: tagCol
  });
  ctx.drawText("PK " + peakFmt.full, x + w - padX, y + padY, {
    size: labelFs,
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "top",
    color: "#7C8391",
    monoDigits: true,
    maxWidth: w * 0.62
  });

  const pwrValFs = Math.round(ZeewhoUtils.clamp(h * 0.165 * vc.wingFontScale, 17 * u, 32 * u));
  const pwrNumY = y + Math.round((midY - y) * 0.56);
  ctx.drawText(pwrFmt.num, x + padX, pwrNumY, {
    size: pwrValFs,
    font: "din",
    weight: "heavy",
    align: "left",
    baseline: "middle",
    color: pwrCol,
    monoDigits: true,
    maxWidth: w - padX * 2 - Math.round(28 * u)
  });
  ctx.drawText(pwrFmt.unit, x + w - padX, pwrNumY + Math.round(2 * u), {
    size: Math.max(10, Math.round(labelFs * 1.05)),
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: "#8D95A3"
  });

  // Bidirectional center-zero power bar
  const barW = w - padX * 2;
  const barH = Math.max(4, Math.round(5.5 * u));
  const barY = midY - barH - Math.round(7 * u);
  ctx.fillRect(x + padX, barY, barW, barH, "#171B22", 1);
  const cxBar = x + padX + barW * 0.5;
  if (vc.hasPower) {
    if (vc.powerW >= 0) {
      const fw = Math.round((barW * 0.5) * ZeewhoUtils.clamp(vc.powerW / 6000, 0, 1));
      if (fw > 1) ctx.fillRect(cxBar, barY, fw, barH, vc.modeInfo.accent, 1);
    } else {
      const rw = Math.round((barW * 0.5) * ZeewhoUtils.clamp(Math.abs(vc.powerW) / 2000, 0, 1));
      if (rw > 1) ctx.fillRect(cxBar - rw, barY, rw, barH, "#00E676", 1);
    }
  }
  ctx.fillRect(cxBar - 0.8, barY - 1, 1.6, barH + 2, "#D8DFE8", 0);

  // --- Lower Cell: Dual Tire Pressure F / R ---
  const lowAreaH = y + h - midY;
  const tireLabelY = midY + padY;
  drawTireAxleIcon(ctx, x + padX + Math.round(6 * u), tireLabelY + Math.round(labelFs * 0.5), Math.round(6 * u), anyTireWarn ? "#FF3333" : "#7F8796");
  ctx.drawText("TPMS BAR", x + padX + Math.round(16 * u), tireLabelY, {
    size: labelFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "top",
    color: anyTireWarn ? "#FF5555" : "#8A919E"
  });

  const fTemp = tire.frontTempC != null && isFinite(Number(tire.frontTempC)) ? Math.round(Number(tire.frontTempC)) + "°" : null;
  const rTemp = tire.rearTempC != null && isFinite(Number(tire.rearTempC)) ? Math.round(Number(tire.rearTempC)) + "°" : null;
  if (fTemp || rTemp) {
    ctx.drawText((fTemp || "--") + "/" + (rTemp || "--"), x + w - padX, tireLabelY, {
      size: labelFs,
      font: "din",
      weight: "bold",
      align: "right",
      baseline: "top",
      color: "#6E7685",
      monoDigits: true,
      maxWidth: w * 0.44
    });
  }

  const tpValFs = Math.round(ZeewhoUtils.clamp(h * 0.145 * vc.wingFontScale, 15 * u, 28 * u));
  const tpRowY = midY + Math.round(lowAreaH * 0.64);
  const fText = "F " + (fBar != null ? fBar.toFixed(1) : "--");
  const rText = "R " + (rBar != null ? rBar.toFixed(1) : "--");
  const halfW = (w - padX * 2) * 0.48;

  ctx.drawText(fText, x + padX, tpRowY, {
    size: tpValFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: fWarn ? "#FF3B30" : (fBar != null ? "#F1F5F9" : "#6D7482"),
    monoDigits: true,
    maxWidth: halfW
  });
  ctx.drawText(rText, x + w - padX, tpRowY, {
    size: tpValFs,
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: rWarn ? "#FF3B30" : (rBar != null ? "#F1F5F9" : "#6D7482"),
    monoDigits: true,
    maxWidth: halfW
  });
}

function drawRcrSlipAndPowerBox(ctx, rect, d, vc) {
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;
  const r = Math.round(3 * u);
  const padX = Math.round(ZeewhoUtils.clamp(w * 0.065, 9 * u, 14 * u));
  const padY = Math.round(ZeewhoUtils.clamp(h * 0.07, 6 * u, 12 * u));

  const tire = d.tire || {};
  const fBar = tire.frontBar != null && isFinite(Number(tire.frontBar)) ? Number(tire.frontBar) : null;
  const rBar = tire.rearBar != null && isFinite(Number(tire.rearBar)) ? Number(tire.rearBar) : null;
  const fWarn = fBar != null && (fBar < 1.9 || fBar > 2.9);
  const rWarn = rBar != null && (rBar < 1.9 || rBar > 2.9);
  const anyTireWarn = fWarn || rWarn;

  ctx.fillRect(x, y, w, h, "#0A0C10", r);
  ctx.strokeRect(x, y, w, h, anyTireWarn ? "#FF3333" : "#262A33", anyTireWarn ? 1.5 : 1, r);

  // Left signature RC R Power-Level Digit + Circular Slip/Power Vector Arc (like 01_track.jpg)
  const leftSplitW = Math.round(w * 0.44);
  const arcR = Math.round(ZeewhoUtils.clamp(Math.min(leftSplitW * 0.21, h * 0.185), 14 * u, 24 * u));
  const levelDigit = vc.hasPower ? String(ZeewhoUtils.clamp(Math.ceil((Math.abs(vc.powerW) / 6000) * 9), 1, 9)) : "-";
  const lvlH = Math.round(arcR * 1.85);
  const lvlW = Math.round(lvlH * 0.70);
  const upperMidY = y + Math.round(h * 0.36);

  drawKiskaNumberString(ctx, levelDigit, x + padX + lvlW * 0.5, upperMidY, lvlW, lvlH, vc.hasPower ? "#FFFFFF" : "#5B616E", null, 0.1);
  const arcCx = x + padX + lvlW + Math.round(10 * u) + arcR;
  const pwrRatio = vc.hasPower ? ZeewhoUtils.clamp(Math.abs(vc.powerW) / 6000, 0, 1) : 0;
  drawKiskaSlipArc(ctx, arcCx, upperMidY, arcR, pwrRatio, vc.isRegen, vc.modeInfo.accent, u);

  // Vertical hairline separating arc widget from Power/TPMS telemetry
  const vDivX = Math.max(arcCx + arcR + Math.round(10 * u), x + leftSplitW + Math.round(4 * u));
  ctx.fillRect(vDivX, y + padY, 1, h - padY * 2, "#1C2029", 0);

  // Right Sub-Column: Power (top) + Dual Tire Pressure (bottom)
  const rx = vDivX + Math.round(10 * u);
  const rw = Math.max(60, x + w - padX - rx);
  const labelFs = Math.max(8.5, Math.round(ZeewhoUtils.clamp(h * 0.065 * vc.wingFontScale, 8.5 * u, 12 * u)));
  const pwrFmt = formatKiskaPower(vc.hasPower ? vc.powerW : null, vc.powerUnit);

  ctx.drawText(vc.isRegen ? "REGEN" : "POWER", rx, y + padY, {
    size: labelFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "top",
    color: vc.isRegen ? "#00E676" : vc.modeInfo.accent
  });
  ctx.drawText(pwrFmt.full, rx, y + Math.round(h * 0.32), {
    size: Math.round(ZeewhoUtils.clamp(h * 0.145 * vc.wingFontScale, 15 * u, 26 * u)),
    font: "din",
    weight: "heavy",
    align: "left",
    baseline: "middle",
    color: vc.hasPower ? (vc.isRegen ? "#00E676" : "#FFFFFF") : "#6D7482",
    monoDigits: true,
    maxWidth: rw
  });

  const hDivY = y + Math.round(h * 0.53);
  ctx.fillRect(rx, hDivY, rw, 1, "#1C2029", 0);
  ctx.drawText("TPMS BAR", rx, hDivY + Math.round(6 * u), {
    size: labelFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "top",
    color: anyTireWarn ? "#FF5555" : "#8A919E"
  });

  const tpFs = Math.round(ZeewhoUtils.clamp(h * 0.112 * vc.wingFontScale, 11.5 * u, 20 * u));
  const tpY = y + Math.round(h * 0.84);
  ctx.drawText("F " + (fBar != null ? fBar.toFixed(1) : "--"), rx, tpY, {
    size: tpFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: fWarn ? "#FF3B30" : (fBar != null ? "#F1F5F9" : "#6D7482"),
    monoDigits: true,
    maxWidth: rw * 0.45
  });
  ctx.drawText("R " + (rBar != null ? rBar.toFixed(1) : "--"), rx + rw, tpY, {
    size: tpFs,
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: rWarn ? "#FF3B30" : (rBar != null ? "#F1F5F9" : "#6D7482"),
    monoDigits: true,
    maxWidth: rw * 0.45
  });

  // Left-bottom small peak label under slip widget
  const peakRaw = d.battery && d.battery.peakPowerW != null && isFinite(Number(d.battery.peakPowerW))
    ? Number(d.battery.peakPowerW)
    : null;
  const peakFmt = formatKiskaPower(vc.bleOn ? peakRaw : null, vc.powerUnit);
  ctx.drawText("PK " + peakFmt.full, x + padX, y + h - padY, {
    size: labelFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "bottom",
    color: "#7C8391",
    monoDigits: true,
    maxWidth: leftSplitW - padX
  });
}

function drawSocRangeModule(ctx, rect, d, vc) {
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;
  const padX = Math.round(ZeewhoUtils.clamp(w * 0.04, 6 * u, 12 * u));
  const innerW = Math.max(80, w - padX * 2);
  const bx = x + padX;

  const trip = d.trip || {};
  const hasRange = trip.rangeKm != null && isFinite(Number(trip.rangeKm));
  const rangeStr = hasRange ? Math.round(Number(trip.rangeKm)) + " km" : "-- km";
  const socStr = vc.hasSoc ? Math.round(vc.soc) + "%" : "--%";
  const voltStr = vc.hasVolt ? vc.voltage.toFixed(1) + " V" : "-- V";
  const distStr = trip.distanceKm != null && isFinite(Number(trip.distanceKm))
    ? Number(trip.distanceKm).toFixed(1) + " km"
    : "-- km";

  // Top row: Vector Battery/Energy Icon + Range km + Large SOC %
  const topY = y + Math.round(h * 0.25);
  const iconSz = Math.round(ZeewhoUtils.clamp(h * 0.14, 15 * u, 24 * u));
  const socCol = vc.isLowSoc
    ? `rgba(255, 59, 48, ${vc.lowPulse.toFixed(2)})`
    : (vc.isCharging ? "#00E676" : (vc.hasSoc ? "#FFFFFF" : "#6D7482"));
  drawEnergyPumpIcon(ctx, bx + iconSz * 0.45, topY, iconSz, vc.isLowSoc ? "#FF3B30" : (vc.isCharging ? "#00E676" : "#D4DBE6"));

  const rangeFs = Math.round(ZeewhoUtils.clamp(h * 0.16 * vc.wingFontScale, 16 * u, 28 * u));
  const socFs = Math.round(ZeewhoUtils.clamp(h * 0.18 * vc.wingFontScale, 17 * u, 32 * u));
  ctx.drawText(rangeStr, bx + iconSz + Math.round(8 * u), topY, {
    size: rangeFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: hasRange ? "#F4F6F9" : "#6D7482",
    monoDigits: true,
    maxWidth: innerW * 0.48
  });
  ctx.drawText(socStr, bx + innerW, topY, {
    size: socFs,
    font: "din",
    weight: "heavy",
    align: "right",
    baseline: "middle",
    color: socCol,
    monoDigits: true,
    maxWidth: innerW * 0.36
  });

  // Middle row: Iconic KISKA Rectangular Progress Bar (v05_04.jpg 1:1)
  const barH = Math.round(ZeewhoUtils.clamp(h * 0.115, 13 * u, 21 * u));
  const barY = y + Math.round(h * 0.48);
  ctx.fillRect(bx, barY, innerW, barH, "#20242C", 1);

  const socRatio = vc.hasSoc ? ZeewhoUtils.clamp(vc.soc / 100, 0, 1) : 0;
  const fillCol = vc.isLowSoc
    ? `rgba(255, 59, 48, ${vc.lowPulse.toFixed(2)})`
    : (vc.isCharging ? "#00E676" : "#DCE2EC");
  if (socRatio > 0.01) {
    const fw = Math.round(innerW * socRatio);
    ctx.fillRect(bx, barY, fw, barH, fillCol, 1);
    // Crisp pure-white vertical cursor edge at SOC position
    ctx.fillRect(bx + Math.max(0, fw - 2), barY - 1, Math.max(2, Math.round(2.5 * u)), barH + 2, "#FFFFFF", 0);
  }
  // KISKA 50% midpoint divider tick & right end-cap tick
  ctx.fillRect(bx + innerW * 0.5 - 0.7, barY - 1, 1.4, barH + 2, "#050507", 0);
  ctx.fillRect(bx + innerW - 1.5, barY - 2, 1.5, barH + 4, "#9EA6B5", 0);
  ctx.strokeRect(bx, barY, innerW, barH, "#353B47", 1, 1);

  // Bottom row: Voltage & Trip Distance
  const subFs = Math.max(10, Math.round(ZeewhoUtils.clamp(h * 0.095 * vc.wingFontScale, 10.5 * u, 16 * u)));
  const botY = y + Math.round(h * 0.78);
  ctx.drawText(voltStr, bx, botY, {
    size: subFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: vc.hasVolt ? "#B4BCC9" : "#6D7482",
    monoDigits: true,
    maxWidth: innerW * 0.45
  });
  ctx.drawText("TRIP " + distStr, bx + innerW, botY, {
    size: subFs,
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: "#B4BCC9",
    monoDigits: true,
    maxWidth: innerW * 0.55
  });
}

function drawRideModeBox(ctx, rect, d, vc, isCompact) {
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;
  const r = Math.round(3 * u);
  const padX = Math.round(ZeewhoUtils.clamp(w * 0.095, 10 * u, 16 * u));
  const padY = Math.round(ZeewhoUtils.clamp(h * 0.09, 7 * u, 14 * u));
  const boxMode = (isCompact && vc.navRideModeOverride) ? vc.navRideModeOverride : vc.modeInfo;

  const borderCol = vc.isFault
    ? `rgba(255, 51, 51, ${vc.faultPulse.toFixed(2)})`
    : (vc.isCruise ? "#34C759" : "#2A2F3A");
  ctx.fillRect(x, y, w, h, "#0A0C10", r);
  ctx.strokeRect(x, y, w, h, borderCol, vc.isFault ? 1.5 : 1, r);

  // Signature KISKA 2px mode-colored top rail (+ subtle post-settle resonance sheen)
  const railH = Math.max(2, Math.round(2.5 * u));
  ctx.fillRect(x + 1, y, w - 2, railH, vc.isFault ? "#FF3333" : boxMode.accent, 0);
  if (!vc.isFault && vc.modeRailSheen > 0.01) {
    const sheenA = (0.72 * vc.modeRailSheen).toFixed(3);
    ctx.fillLinearGradient(
      x + 1,
      y,
      Math.max(4, w - 2),
      railH,
      x + 1,
      y,
      x + w - 1,
      y,
      ["rgba(255,255,255,0)", `rgba(255,255,255,${sheenA})`, "rgba(255,255,255,0)"],
      [0, 0.5, 1],
      0
    );
  }

  const eyeFs = Math.max(8.5, Math.round(ZeewhoUtils.clamp(h * (isCompact ? 0.11 : 0.072) * vc.wingFontScale, 8.5 * u, 13 * u)));
  ctx.drawText("RIDE MODE", x + padX, y + padY + Math.round(2 * u), {
    size: eyeFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "top",
    color: "#878E9B"
  });

  const titleFs = Math.round(ZeewhoUtils.clamp(h * (isCompact ? 0.24 : 0.195) * vc.wingFontScale, 16 * u, 34 * u));
  const titleY = y + Math.round(h * 0.44);
  ctx.drawText(boxMode.label, x + padX, titleY, {
    size: titleFs,
    font: "din",
    weight: "heavy",
    align: "left",
    baseline: "middle",
    color: boxMode.titleColor,
    maxWidth: w - padX * 2
  });

  const divY = y + Math.round(h * 0.65);
  ctx.fillRect(x + padX, divY, w - padX * 2, 1, "#1D222B", 0);

  // Sub-row: Fault / Cruise priority, else Lean Angle & Longitudinal G
  const subFs = Math.max(9, Math.round(ZeewhoUtils.clamp(h * (isCompact ? 0.12 : 0.088) * vc.wingFontScale, 9.5 * u, 15.5 * u)));
  const subY = y + Math.round(h * 0.82);

  if (vc.isFault) {
    ctx.drawText("FAULT ALERT", x + padX, subY, {
      size: subFs,
      font: "din",
      weight: "heavy",
      align: "left",
      baseline: "middle",
      color: `rgba(255, 59, 48, ${vc.faultPulse.toFixed(2)})`,
      maxWidth: w - padX * 2
    });
  } else if (vc.isCruise) {
    ctx.drawText("CRUISE ON", x + padX, subY, {
      size: subFs,
      font: "din",
      weight: "heavy",
      align: "left",
      baseline: "middle",
      color: "#44D960",
      maxWidth: w - padX * 2
    });
  } else {
    const drv = d.drive || {};
    const lean = drv.leanDeg != null && isFinite(Number(drv.leanDeg)) ? Math.abs(Math.round(Number(drv.leanDeg))) + "°" : null;
    const gVal = drv.longitudinalG != null && isFinite(Number(drv.longitudinalG))
      ? ((Number(drv.longitudinalG) >= 0 ? "+" : "") + Number(drv.longitudinalG).toFixed(2) + "G")
      : "--G";
    const dynText = lean ? (lean + " · " + gVal) : gVal;
    ctx.drawText(dynText, x + padX, subY, {
      size: subFs,
      font: "din",
      weight: "bold",
      align: "left",
      baseline: "middle",
      color: "#B4BCC8",
      monoDigits: true,
      maxWidth: w - padX * 2
    });
  }
}

function drawRightSpeedModule(ctx, rect, vc) {
  const u = vc.u;
  const right = rect.right != null ? rect.right : (rect.x + rect.w);
  const bottom = rect.bottom != null ? rect.bottom : (rect.y + rect.h);
  const unitFs = Math.max(10, Math.round(ZeewhoUtils.clamp(rect.h * 0.088, 10.5 * u, 16 * u)));
  const unitY = rect.y + Math.round(rect.h * 0.04);

  // Crisp unit tucked top-right above the 3rd digit (matching KISKA H88)
  ctx.drawText("km/h", right - Math.round(2 * u), unitY, {
    size: unitFs,
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "top",
    color: "#B8C0CE"
  });

  const spdTop = unitY + unitFs + Math.round(4 * u);
  const spdAvailH = Math.max(48, bottom - spdTop - Math.round(4 * u));
  const rawH = spdAvailH * 0.88 * vc.speedFontScale;
  const maxByW = (rect.w * 0.98) / 2.16;
  const digH = Math.round(ZeewhoUtils.clamp(Math.min(rawH, maxByW, spdAvailH * 0.96), 38 * u, 210 * u));

  const spdVal = vc.hasSpeed ? Math.min(999, Math.max(0, Math.round(vc.speedKmh))) : null;
  const rightEdge = right - Math.round(2 * u);
  const centerY = spdTop + spdAvailH * 0.52;

  drawKiskaSpeed3(ctx, rightEdge, centerY, digH, spdVal, vc.showGhostZeros);
}

function drawNavSafetyFooter(ctx, rect, d, vc) {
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

  const fsTop = Math.max(9.5, Math.round(ZeewhoUtils.clamp(h * 0.19 * vc.wingFontScale, 10.5 * u, 16 * u)));
  const socCol = vc.isLowSoc
    ? `rgba(255, 59, 48, ${vc.lowPulse.toFixed(2)})`
    : (vc.isCharging ? "#00E676" : (vc.hasSoc ? "#FFFFFF" : "#6D7482"));

  // Top line: Icon + Range + SOC + Voltage
  drawEnergyPumpIcon(ctx, x + Math.round(7 * u), y + fsTop * 0.55, Math.round(13 * u), vc.isLowSoc ? "#FF3B30" : "#CBD3E0");
  ctx.drawText(rangeStr, x + Math.round(18 * u), y, {
    size: fsTop,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "top",
    color: hasRange ? "#F1F5F9" : "#6D7482",
    monoDigits: true,
    maxWidth: w * 0.34
  });
  ctx.drawText(socStr + " · " + voltStr, x + w, y, {
    size: fsTop,
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "top",
    color: socCol,
    monoDigits: true,
    maxWidth: w * 0.52
  });

  // Compact SOC progress bar
  const barY = y + fsTop + Math.round(5 * u);
  const barH = Math.max(7, Math.round(ZeewhoUtils.clamp(h * 0.15, 7 * u, 12 * u)));
  ctx.fillRect(x, barY, w, barH, "#20242C", 1);
  if (vc.hasSoc && vc.soc > 0.5) {
    const fw = Math.round(w * ZeewhoUtils.clamp(vc.soc / 100, 0, 1));
    ctx.fillRect(x, barY, fw, barH, vc.isLowSoc ? "#FF3B30" : (vc.isCharging ? "#00E676" : "#DCE2EC"), 1);
    ctx.fillRect(x + Math.max(0, fw - 2), barY - 1, 2, barH + 2, "#FFFFFF", 0);
  }
  ctx.strokeRect(x, barY, w, barH, "#343A46", 1, 1);

  // Bottom line: Dual Tire Pressure & Trip Distance (zero safety loss during nav)
  const botY = barY + barH + Math.round(7 * u);
  const fsBot = Math.max(9.5, Math.round(ZeewhoUtils.clamp(h * 0.175 * vc.wingFontScale, 10 * u, 15 * u)));
  const tpWarn = fWarn || rWarn;
  const fTxt = "F " + (fBar != null ? fBar.toFixed(1) : "--");
  const rTxt = "R " + (rBar != null ? rBar.toFixed(1) : "--");

  ctx.drawText(fTxt + " / " + rTxt + " bar", x, botY, {
    size: fsBot,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "top",
    color: tpWarn ? "#FF3B30" : ((fBar != null || rBar != null) ? "#C8D0DC" : "#6D7482"),
    monoDigits: true,
    maxWidth: w * 0.56
  });
  ctx.drawText("TRIP " + distStr, x + w, botY, {
    size: fsBot,
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "top",
    color: "#9AA2B1",
    monoDigits: true,
    maxWidth: w * 0.42
  });
}

// ============================================================================
// 5. T2 Top Eyebrow Bar & T3 Bottom Vehicle Health Bar
// ============================================================================

function drawTopEyebrowBar(ctx, bar, d, vc) {
  const u = vc.u;
  const cy = bar.y + bar.h * 0.5;
  const fs = Math.max(10, Math.round(ZeewhoUtils.clamp(bar.h * 0.34 * vc.barFontScale, 10.5 * u, 18 * u)));

  // Left: KISKA outlined pill [ ZEEHO ] or [ GPS ] + Clock + Bat/Amb Temp
  const pillText = vc.bleOn ? "KTM · BLE" : "GPS ONLY";
  const pillPadX = Math.round(10 * u);
  const pillStyle = { size: Math.max(9, Math.round(fs * 0.80)), font: "din", weight: "bold", align: "center", baseline: "middle" };
  const pillW = Math.round(ctx.measureText(pillText, pillStyle).width + pillPadX * 2);
  const pillH = Math.round(ZeewhoUtils.clamp(bar.h * 0.60, 20 * u, 28 * u));
  const pillCol = vc.bleOn ? "#DCE2EC" : "#4D88FF";

  ctx.strokeRect(bar.x, cy - pillH * 0.5, pillW, pillH, vc.bleOn ? "#3E4552" : "#2D5AB8", 1.2, Math.round(3 * u));
  ctx.drawText(pillText, bar.x + pillW * 0.5, cy, {
    size: pillStyle.size,
    font: "din",
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: pillCol
  });

  const hhmm = (d.time && d.time.hhmm) ? String(d.time.hhmm) : "--:--";
  const clockX = bar.x + pillW + Math.round(14 * u);
  ctx.drawText(hhmm, clockX, cy, {
    size: fs,
    font: "din",
    weight: "heavy",
    align: "left",
    baseline: "middle",
    color: "#F4F6F9",
    monoDigits: true
  });

  const tempC = d.battery && d.battery.tempC != null && isFinite(Number(d.battery.tempC))
    ? Math.round(Number(d.battery.tempC)) + "°C"
    : "--°C";
  ctx.drawText(tempC, clockX + Math.round(fs * 3.35), cy, {
    size: Math.round(fs * 0.92),
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: "#9AA2B0",
    monoDigits: true
  });

  // Center: Minimal active telltale pills (only shown when active, zero clutter)
  const badges = [];
  if (vc.isFault) badges.push({ label: "FAULT", color: "#FF3B30" });
  if (vc.isCruise) badges.push({ label: "CRUISE", color: "#44D960" });
  if (vc.isRegen) badges.push({ label: "REGEN", color: "#00E676" });
  if (vc.isCharging) badges.push({ label: "CHG", color: "#44D960" });

  if (badges.length > 0) {
    const bFs = Math.max(9, Math.round(fs * 0.76));
    const bH = Math.round(ZeewhoUtils.clamp(bar.h * 0.56, 18 * u, 25 * u));
    const gap = Math.round(8 * u);
    const items = badges.map(b => ({
      label: b.label,
      color: b.color,
      w: Math.round(ctx.measureText(b.label, { size: bFs, font: "din", weight: "bold" }).width + 16 * u)
    }));
    const totalBW = items.reduce((acc, it) => acc + it.w, 0) + gap * (items.length - 1);
    let bx = bar.x + (bar.w - totalBW) * 0.5;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      ctx.fillRect(bx, cy - bH * 0.5, it.w, bH, "#0E1116", Math.round(3 * u));
      ctx.strokeRect(bx, cy - bH * 0.5, it.w, bH, it.color, 1.2, Math.round(3 * u));
      ctx.drawText(it.label, bx + it.w * 0.5, cy, {
        size: bFs,
        font: "din",
        weight: "heavy",
        align: "center",
        baseline: "middle",
        color: it.color
      });
      bx += it.w + gap;
    }
  }

  // Right: Speed Source Tag + Vehicle Name + Phone Battery Vector Icon & %
  const dev = d.device || {};
  const hasPhone = dev.phoneBatteryPct != null && isFinite(Number(dev.phoneBatteryPct));
  const phonePct = hasPhone ? Math.round(ZeewhoUtils.clamp(Number(dev.phoneBatteryPct), 0, 100)) : null;
  const phoneText = phonePct != null ? phonePct + "%" : "--%";
  const srcRaw = d.speed && d.speed.source ? String(d.speed.source).toUpperCase() : "NONE";
  const srcTag = srcRaw === "VEHICLE" ? "VEH" : (srcRaw === "GPS" ? "GPS" : "NO SPD");

  ctx.drawText(phoneText, bar.right, cy, {
    size: Math.round(fs * 0.92),
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: hasPhone && phonePct <= 20 ? "#FF3B30" : "#CBD3E0",
    monoDigits: true
  });

  const batIconW = Math.round(20 * u);
  const batIconH = Math.round(11 * u);
  const batIconX = bar.right - Math.round(fs * 2.55) - batIconW;
  drawPhoneBatIcon(ctx, batIconX, cy - batIconH * 0.5, batIconW, batIconH, phonePct, Boolean(dev.phoneCharging));

  const vehName = dev.vehicleName ? String(dev.vehicleName) : "";
  const rightMeta = vehName ? (vehName + " · " + srcTag) : srcTag;
  ctx.drawText(rightMeta, batIconX - Math.round(12 * u), cy, {
    size: Math.round(fs * 0.80),
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: "#7E8694",
    maxWidth: Math.round(bar.w * 0.24)
  });

  // Subtle bottom separator hairline
  ctx.fillRect(bar.x, bar.bottom, bar.w, 1, "#181C24", 0);
}

function drawBottomHealthBar(ctx, bar, d, badgeReserveW, vc) {
  const u = vc.u;
  const usableW = Math.max(180, bar.w - badgeReserveW);
  ctx.fillRect(bar.x, bar.y, bar.w, 1, "#181C24", 0);

  const cy = bar.y + bar.h * 0.54;
  const fs = Math.max(9.5, Math.round(ZeewhoUtils.clamp(bar.h * 0.36 * vc.barFontScale, 9.5 * u, 15.5 * u)));
  const lblFs = Math.max(8.5, Math.round(fs * 0.82));

  const trip = d.trip || {};
  const drv = d.drive || {};
  const bat = d.battery || {};
  const gps = d.gps || {};

  const odoStr = trip.odometerKm != null && isFinite(Number(trip.odometerKm))
    ? Math.round(Number(trip.odometerKm)) + " km"
    : "-- km";
  const durStr = trip.durationSec != null && isFinite(Number(trip.durationSec))
    ? ZeewhoUtils.formatDuration(Number(trip.durationSec))
    : "--";
  const motT = drv.motorTempC != null && isFinite(Number(drv.motorTempC)) ? Math.round(Number(drv.motorTempC)) + "°" : "--";
  const batT = bat.tempC != null && isFinite(Number(bat.tempC)) ? Math.round(Number(bat.tempC)) + "°" : "--";
  const vdiff = resolveVdiff(bat.vdiffV);
  const hdg = gps.headingDeg != null && isFinite(Number(gps.headingDeg))
    ? Math.round(((Number(gps.headingDeg) % 360) + 360) % 360) + "° " + compassCardinals(Number(gps.headingDeg))
    : "--";

  const items = [
    { lbl: "ODO", val: odoStr, col: "#D4DCE8" },
    { lbl: "TIME", val: durStr, col: "#D4DCE8" },
    { lbl: "MOT/BAT", val: motT + " / " + batT, col: "#D4DCE8" },
    { lbl: "CELL", val: vdiff ? vdiff.text : "--", col: vdiff ? vdiff.color : "#6D7482" },
    { lbl: "HDG", val: hdg, col: "#D4DCE8" }
  ];

  const colW = usableW / items.length;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const cx = bar.x + colW * i;
    const align = i === 0 ? "left" : (i === items.length - 1 && badgeReserveW === 0 ? "right" : "left");
    if (align === "right") {
      ctx.drawText(it.lbl + "  " + it.val, bar.x + usableW, cy, {
        size: fs,
        font: "din",
        weight: "bold",
        align: "right",
        baseline: "middle",
        color: it.col,
        monoDigits: true,
        maxWidth: colW - Math.round(6 * u)
      });
    } else {
      ctx.drawText(it.lbl, cx, cy, {
        size: lblFs,
        font: "din",
        weight: "bold",
        align: "left",
        baseline: "middle",
        color: "#6E7582"
      });
      const lblW = ctx.measureText(it.lbl, { size: lblFs, font: "din", weight: "bold" }).width;
      ctx.drawText(it.val, cx + lblW + Math.round(7 * u), cy, {
        size: fs,
        font: "din",
        weight: "bold",
        align: "left",
        baseline: "middle",
        color: it.col,
        monoDigits: true,
        maxWidth: Math.max(40, colW - lblW - Math.round(14 * u))
      });
    }
  }
}

function drawCompactStatusFallback(ctx, safe, padX, d, vc) {
  const u = vc.u;
  const fs = Math.max(10, Math.round(11.5 * u * vc.barFontScale));
  const y = safe.y + Math.round(8 * vc.sy);
  const hhmm = (d.time && d.time.hhmm) ? String(d.time.hhmm) : "--:--";
  const src = vc.bleOn ? "BLE" : "GPS";
  const soc = vc.hasSoc ? Math.round(vc.soc) + "%" : "--%";
  const phone = d.device && d.device.phoneBatteryPct != null ? Math.round(Number(d.device.phoneBatteryPct)) + "%" : "--%";
  ctx.drawText(`${hhmm}  ·  ${src}  ·  BAT ${soc}  ·  PH ${phone}`, safe.x + padX, y, {
    size: fs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "top",
    color: "#8E96A4",
    monoDigits: true,
    maxWidth: safe.w - padX * 2
  });
}

// ============================================================================
// 6. Custom KISKA Chamfered & Slashed-Zero Vector Glyph Engine
// ============================================================================

function drawKiskaSpeed3(ctx, rightEdge, cy, h, speedVal, showGhostZeros) {
  const w = Math.round(h * 0.65);
  const gap = Math.round(h * 0.09);

  let chars;
  if (speedVal === null) {
    chars = [
      { ch: "-", ghost: true },
      { ch: "-", ghost: true },
      { ch: "-", ghost: false }
    ];
  } else {
    const s = String(speedVal).padStart(3, "0");
    const leadZeroCount = speedVal < 10 ? 2 : (speedVal < 100 ? 1 : 0);
    chars = [
      { ch: s[0], ghost: leadZeroCount >= 1 },
      { ch: s[1], ghost: leadZeroCount >= 2 },
      { ch: s[2], ghost: false }
    ];
  }

  for (let i = 0; i < 3; i++) {
    const item = chars[i];
    if (item.ghost && !showGhostZeros) continue;
    const cx = rightEdge - (2 - i) * (w + gap) - w * 0.5;
    const col = item.ghost ? "#21242B" : "#FFFFFF";
    drawKiskaGlyph(ctx, item.ch, cx, cy, w, h, col, null, 0);
  }
}

function drawKiskaGear(ctx, cx, cy, w, h, rawGear, modeInfo, isFault, faultPulse) {
  let ch = "-";
  let col = "#444B57";

  if (rawGear && rawGear.length > 0) {
    const g0 = rawGear[0];
    if ("0123456789NDPRSA".indexOf(g0) >= 0) {
      ch = g0;
    } else {
      ch = g0;
    }
    if (ch === "N" || ch === "P") {
      col = "#44D960";
    } else {
      col = modeInfo.gearColor;
    }
  }
  if (isFault) {
    col = `rgba(255, 51, 51, ${faultPulse.toFixed(2)})`;
  }

  if ("0123456789NDPRSA-".indexOf(ch) >= 0) {
    drawKiskaGlyph(ctx, ch, cx, cy, w, h, col, null, 0);
  } else {
    ctx.drawText(ch, cx, cy, {
      size: Math.round(h * 0.96),
      font: "din",
      weight: "heavy",
      align: "center",
      baseline: "middle",
      color: col
    });
  }
}

function drawKiskaNumberString(ctx, str, cx, cy, charW, charH, color, outlineColor, spacingRatio) {
  const n = str.length;
  const gap = Math.round(charW * (spacingRatio || 0.14));
  const totalW = n * charW + Math.max(0, n - 1) * gap;
  const startX = cx - totalW * 0.5 + charW * 0.5;
  for (let i = 0; i < n; i++) {
    drawKiskaGlyph(ctx, str[i], startX + i * (charW + gap), cy, charW, charH, color, outlineColor, Math.max(2, charH * 0.12));
  }
}

function drawKiskaGlyph(ctx, ch, cx, cy, w, h, fillColor, outlineColor, outlineLw) {
  const x0 = cx - w * 0.5;
  const y0 = cy - h * 0.5;
  const px = u => x0 + u * w;
  const py = v => y0 + v * h;

  const poly = (pts) => {
    ctx.moveTo(px(pts[0][0]), py(pts[0][1]));
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(px(pts[i][0]), py(pts[i][1]));
    }
    ctx.closePath();
  };

  const renderShape = (traceFn, evenOdd) => {
    if (outlineColor) {
      ctx.beginPath();
      traceFn();
      ctx.strokePath(outlineColor, outlineLw || 2.5, "round", "round");
    }
    ctx.beginPath();
    traceFn();
    ctx.fillPath(fillColor, Boolean(evenOdd));
  };

  // Special Case: KISKA Slashed-Zero (`0`) drawn in two separate passes (never XORed into evenOdd)
  if (ch === "0") {
    const traceOuterAndHole = () => {
      poly([
        [0.24, 0.00], [0.76, 0.00], [0.96, 0.16], [0.96, 0.84],
        [0.76, 1.00], [0.24, 1.00], [0.04, 0.84], [0.04, 0.16]
      ]);
      poly([
        [0.27, 0.19], [0.73, 0.19], [0.76, 0.22], [0.76, 0.78],
        [0.73, 0.81], [0.27, 0.81], [0.24, 0.78], [0.24, 0.22]
      ]);
    };
    const traceSlash = () => {
      // Strictly bounded inside inner counter [0.24..0.76] x [0.19..0.81]
      poly([
        [0.24, 0.68], [0.64, 0.19], [0.76, 0.19],
        [0.76, 0.32], [0.36, 0.81], [0.24, 0.81]
      ]);
    };

    if (outlineColor) {
      ctx.beginPath();
      traceOuterAndHole();
      ctx.strokePath(outlineColor, outlineLw || 2.5, "round", "round");
    }
    ctx.beginPath();
    traceOuterAndHole();
    ctx.fillPath(fillColor, true);

    ctx.beginPath();
    traceSlash();
    ctx.fillPath(fillColor, false);
    return;
  }

  switch (ch) {
    case "1":
      renderShape(() => {
        poly([
          [0.44, 0.00], [0.64, 0.00], [0.64, 0.83], [0.85, 0.83],
          [0.85, 1.00], [0.18, 1.00], [0.18, 0.83], [0.43, 0.83],
          [0.43, 0.21], [0.24, 0.31], [0.15, 0.18]
        ]);
      }, false);
      break;

    case "2":
      renderShape(() => {
        // Modeled from KISKA v12_05.jpg full-frame macro
        poly([
          [0.22, 0.00], [0.77, 0.00], [0.94, 0.14], [0.94, 0.42],
          [0.79, 0.54], [0.33, 0.83], [0.94, 0.83], [0.94, 1.00],
          [0.08, 1.00], [0.08, 0.76], [0.22, 0.65], [0.68, 0.38],
          [0.74, 0.33], [0.74, 0.21], [0.68, 0.17], [0.29, 0.17],
          [0.20, 0.31], [0.06, 0.22]
        ]);
      }, false);
      break;

    case "3":
      renderShape(() => {
        // Modeled from KISKA v12_04.jpg
        poly([
          [0.22, 0.00], [0.78, 0.00], [0.94, 0.14], [0.94, 0.37],
          [0.81, 0.49], [0.94, 0.60], [0.94, 0.86], [0.78, 1.00],
          [0.22, 1.00], [0.06, 0.86], [0.20, 0.73], [0.29, 0.83],
          [0.69, 0.83], [0.74, 0.78], [0.74, 0.62], [0.68, 0.57],
          [0.34, 0.57], [0.34, 0.41], [0.68, 0.41], [0.74, 0.36],
          [0.74, 0.22], [0.69, 0.17], [0.29, 0.17], [0.20, 0.27],
          [0.06, 0.14]
        ]);
      }, false);
      break;

    case "4":
      renderShape(() => {
        poly([
          [0.54, 0.00], [0.77, 0.00], [0.77, 0.62], [0.95, 0.62],
          [0.95, 0.79], [0.77, 0.79], [0.77, 1.00], [0.57, 1.00],
          [0.57, 0.79], [0.06, 0.79], [0.06, 0.62]
        ]);
        poly([
          [0.57, 0.22], [0.28, 0.62], [0.57, 0.62]
        ]);
      }, true);
      break;

    case "5":
      renderShape(() => {
        poly([
          [0.12, 0.00], [0.90, 0.00], [0.90, 0.17], [0.32, 0.17],
          [0.32, 0.39], [0.78, 0.39], [0.94, 0.53], [0.94, 0.86],
          [0.78, 1.00], [0.22, 1.00], [0.06, 0.86], [0.20, 0.73],
          [0.29, 0.83], [0.68, 0.83], [0.74, 0.78], [0.74, 0.59],
          [0.68, 0.54], [0.12, 0.54]
        ]);
      }, false);
      break;

    case "6":
      renderShape(() => {
        poly([
          [0.26, 0.00], [0.80, 0.00], [0.92, 0.12], [0.78, 0.24],
          [0.71, 0.17], [0.31, 0.17], [0.25, 0.22], [0.25, 0.42],
          [0.78, 0.42], [0.94, 0.55], [0.94, 0.86], [0.78, 1.00],
          [0.22, 1.00], [0.06, 0.86], [0.06, 0.15]
        ]);
        poly([
          [0.27, 0.58], [0.71, 0.58], [0.74, 0.61], [0.74, 0.80],
          [0.71, 0.83], [0.27, 0.83], [0.25, 0.80], [0.25, 0.61]
        ]);
      }, true);
      break;

    case "7":
      renderShape(() => {
        poly([
          [0.10, 0.00], [0.92, 0.00], [0.92, 0.17], [0.51, 1.00],
          [0.29, 1.00], [0.69, 0.17], [0.10, 0.17]
        ]);
      }, false);
      break;

    case "8":
      renderShape(() => {
        poly([
          [0.23, 0.00], [0.77, 0.00], [0.93, 0.13], [0.93, 0.39],
          [0.82, 0.49], [0.94, 0.59], [0.94, 0.86], [0.77, 1.00],
          [0.23, 1.00], [0.06, 0.86], [0.06, 0.59], [0.18, 0.49],
          [0.07, 0.39], [0.07, 0.13]
        ]);
        poly([
          [0.28, 0.17], [0.72, 0.17], [0.74, 0.19], [0.74, 0.39],
          [0.72, 0.41], [0.28, 0.41], [0.26, 0.39], [0.26, 0.19]
        ]);
        poly([
          [0.27, 0.57], [0.73, 0.57], [0.75, 0.59], [0.75, 0.81],
          [0.73, 0.83], [0.27, 0.83], [0.25, 0.81], [0.25, 0.59]
        ]);
      }, true);
      break;

    case "9":
      renderShape(() => {
        poly([
          [0.22, 0.00], [0.78, 0.00], [0.94, 0.14], [0.94, 0.85],
          [0.74, 1.00], [0.20, 1.00], [0.08, 0.88], [0.22, 0.76],
          [0.29, 0.83], [0.69, 0.83], [0.75, 0.78], [0.75, 0.58],
          [0.22, 0.58], [0.06, 0.45], [0.06, 0.14]
        ]);
        poly([
          [0.27, 0.17], [0.73, 0.17], [0.75, 0.20], [0.75, 0.39],
          [0.73, 0.42], [0.27, 0.42], [0.25, 0.39], [0.25, 0.20]
        ]);
      }, true);
      break;

    case "N":
      renderShape(() => {
        poly([
          [0.10, 0.00], [0.33, 0.00], [0.69, 0.65], [0.69, 0.00],
          [0.90, 0.00], [0.90, 1.00], [0.67, 1.00], [0.31, 0.35],
          [0.31, 1.00], [0.10, 1.00]
        ]);
      }, false);
      break;

    case "D":
      renderShape(() => {
        poly([
          [0.10, 0.00], [0.72, 0.00], [0.94, 0.18], [0.94, 0.82],
          [0.72, 1.00], [0.10, 1.00]
        ]);
        poly([
          [0.31, 0.18], [0.64, 0.18], [0.74, 0.26], [0.74, 0.74],
          [0.64, 0.82], [0.31, 0.82]
        ]);
      }, true);
      break;

    case "P":
      renderShape(() => {
        poly([
          [0.12, 0.00], [0.78, 0.00], [0.94, 0.14], [0.94, 0.49],
          [0.78, 0.63], [0.33, 0.63], [0.33, 1.00], [0.12, 1.00]
        ]);
        poly([
          [0.33, 0.18], [0.69, 0.18], [0.74, 0.22], [0.74, 0.41],
          [0.69, 0.45], [0.33, 0.45]
        ]);
      }, true);
      break;

    case "R":
      renderShape(() => {
        poly([
          [0.10, 0.00], [0.76, 0.00], [0.92, 0.14], [0.92, 0.46],
          [0.76, 0.60], [0.94, 1.00], [0.71, 1.00], [0.55, 0.60],
          [0.31, 0.60], [0.31, 1.00], [0.10, 1.00]
        ]);
        poly([
          [0.31, 0.18], [0.67, 0.18], [0.72, 0.22], [0.72, 0.39],
          [0.67, 0.43], [0.31, 0.43]
        ]);
      }, true);
      break;

    case "S":
      renderShape(() => {
        poly([
          [0.22, 0.00], [0.78, 0.00], [0.94, 0.13], [0.80, 0.26],
          [0.71, 0.17], [0.29, 0.17], [0.24, 0.21], [0.24, 0.37],
          [0.30, 0.41], [0.78, 0.41], [0.94, 0.54], [0.94, 0.86],
          [0.78, 1.00], [0.22, 1.00], [0.06, 0.86], [0.20, 0.73],
          [0.29, 0.83], [0.71, 0.83], [0.75, 0.79], [0.75, 0.62],
          [0.70, 0.58], [0.22, 0.58], [0.06, 0.45], [0.06, 0.13]
        ]);
      }, false);
      break;

    case "A":
      renderShape(() => {
        poly([
          [0.26, 0.00], [0.74, 0.00], [0.94, 1.00], [0.73, 1.00],
          [0.68, 0.74], [0.32, 0.74], [0.27, 1.00], [0.06, 1.00]
        ]);
        poly([
          [0.41, 0.19], [0.59, 0.19], [0.65, 0.56], [0.35, 0.56]
        ]);
      }, true);
      break;

    default:
      renderShape(() => {
        poly([
          [0.16, 0.42], [0.84, 0.42], [0.84, 0.58], [0.16, 0.58]
        ]);
      }, false);
      break;
  }
}

// ============================================================================
// 7. Custom Vector Micro-Icons (Zero Emojis)
// ============================================================================

function drawKiskaSlipArc(ctx, cx, cy, r, ratio, isRegen, accentColor, u) {
  const startDeg = -105;
  const endDeg = 105;
  const sweep = endDeg - startDeg;
  const col = isRegen ? "#00E676" : accentColor;
  const lw = Math.max(2.5, Math.round(3.5 * u));

  // Background track arc
  ctx.drawArc(cx, cy, r, startDeg, endDeg, "#232833", lw, "butt");

  // Active sweep arc
  if (ratio > 0.01) {
    const activeEnd = startDeg + sweep * ZeewhoUtils.clamp(ratio, 0, 1);
    ctx.drawArc(cx, cy, r, startDeg, activeEnd, col, lw + 0.5, "butt");
  }

  // KISKA signature outer '+' and '-' symbols & radial ticks
  const tickR1 = r - lw * 0.8;
  const tickR2 = r + lw * 0.8;
  [startDeg, 0, endDeg].forEach(deg => {
    const rad = (deg * Math.PI) / 180;
    ctx.drawLine(
      cx + Math.cos(rad) * tickR1,
      cy + Math.sin(rad) * tickR1,
      cx + Math.cos(rad) * tickR2,
      cy + Math.sin(rad) * tickR2,
      "#9EA7B6",
      Math.max(1, 1.2 * u),
      "butt"
    );
  });

  // Inner kinetic chevron arcs (matching 01_track.jpg's traction/power icon)
  ctx.drawArc(cx - r * 0.12, cy, r * 0.46, -55, 55, "#B0B8C6", Math.max(1.2, 1.6 * u), "round");
  ctx.fillCircle(cx - r * 0.18, cy, Math.max(2, 2.5 * u), col);

  const symFs = Math.max(8, Math.round(9.5 * u));
  ctx.drawText("+", cx, cy - r - Math.round(2 * u), {
    size: symFs,
    font: "din",
    weight: "bold",
    align: "center",
    baseline: "bottom",
    color: "#DCE2EC"
  });
  ctx.drawText("-", cx, cy + r + Math.round(1 * u), {
    size: symFs,
    font: "din",
    weight: "bold",
    align: "center",
    baseline: "top",
    color: "#8A92A0"
  });
}

function drawEnergyPumpIcon(ctx, cx, cy, size, color) {
  const w = size * 0.72;
  const h = size * 0.92;
  const x = cx - w * 0.5;
  const y = cy - h * 0.5;
  ctx.strokeRect(x, y, w, h, color, 1.6, 2);
  ctx.fillRect(x + w * 0.18, y + h * 0.16, w * 0.64, h * 0.28, color, 1);
  // Side energy cable / nozzle
  ctx.drawLine(x + w, y + h * 0.35, x + w + size * 0.24, y + h * 0.52, color, 1.5, "round");
  ctx.drawLine(x + w + size * 0.24, y + h * 0.52, x + w + size * 0.24, y + h * 0.85, color, 1.5, "round");
}

function drawTireAxleIcon(ctx, cx, cy, r, color) {
  ctx.strokeCircle(cx, cy, r, color, 1.6);
  ctx.fillCircle(cx, cy, Math.max(1.5, r * 0.32), color);
}

function drawPhoneBatIcon(ctx, x, y, w, h, pct, isCharging) {
  const capW = Math.max(2, Math.round(w * 0.1));
  const bodyW = w - capW;
  const warn = pct != null && pct <= 20;
  const col = isCharging ? "#44D960" : (warn ? "#FF3B30" : "#CBD3E0");
  ctx.strokeRect(x, y, bodyW, h, "#7C8492", 1.2, 2);
  ctx.fillRect(x + bodyW, y + h * 0.28, capW, h * 0.44, "#7C8492", 1);
  if (pct != null && pct > 0) {
    const innerW = Math.max(1, Math.round((bodyW - 4) * ZeewhoUtils.clamp(pct / 100, 0, 1)));
    ctx.fillRect(x + 2, y + 2, innerW, h - 4, col, 1);
  }
}

// ============================================================================
// 8. Telemetry & Mode Resolution Helpers
// ============================================================================

function resolveModeProfile(rideModeStyle, vehicleMode, bleOn, customHex) {
  let key = "sport";
  if (rideModeStyle.indexOf("TRACK") >= 0) key = "track";
  else if (rideModeStyle.indexOf("STREET") >= 0) key = "street";
  else if (rideModeStyle.indexOf("RAIN") >= 0) key = "rain";
  else if (rideModeStyle.indexOf("CUSTOM") >= 0) key = "custom";
  else if (rideModeStyle.indexOf("SPORT") >= 0) key = "sport";
  else {
    const m = String(vehicleMode || "").toLowerCase();
    if (!bleOn && !m) key = "gps";
    else if (m.indexOf("自定义") >= 0 || m.indexOf("custom") >= 0) key = "custom";
    else if (m.indexOf("赛道") >= 0 || m.indexOf("track") >= 0 || m.indexOf("race") >= 0) key = "track";
    else if (m.indexOf("雨") >= 0 || m.indexOf("rain") >= 0 || m.indexOf("经济") >= 0 || m.indexOf("eco") >= 0) key = "rain";
    else if (m.indexOf("舒适") >= 0 || m.indexOf("street") >= 0 || m.indexOf("comfort") >= 0 || m.indexOf("标准") >= 0) key = "street";
    else key = "sport";
  }

  if (key === "track") {
    return {
      key: "track",
      label: "TRACK",
      accent: "#FF2E00",
      titleColor: "#FF3B1F",
      gearColor: "#FF3800",
      rgb: [255, 46, 0],
      fillColors: ["#6E0400", "#D11800", "#FF3800"],
      bevelColors: ["#9E0B00", "#FF521B"],
      emberStart: "rgba(255, 48, 0, 0.36)",
      emberMid: "rgba(180, 20, 0, 0.14)"
    };
  }
  if (key === "street") {
    return {
      key: "street",
      label: "STREET",
      accent: "#D4DCE8",
      titleColor: "#F1F5F9",
      gearColor: "#FF4400",
      rgb: [212, 220, 232],
      fillColors: ["#8C1200", "#DC3400", "#FF5500"],
      bevelColors: ["#B82400", "#FF6E26"],
      emberStart: "rgba(255, 78, 16, 0.34)",
      emberMid: "rgba(190, 42, 0, 0.12)"
    };
  }
  if (key === "rain") {
    return {
      key: "rain",
      label: "RAIN",
      accent: "#4D88FF",
      titleColor: "#5C98FF",
      gearColor: "#5C98FF",
      rgb: [77, 136, 255],
      fillColors: ["#082563", "#1A56DB", "#4D88FF"],
      bevelColors: ["#1743A8", "#75A8FF"],
      emberStart: "rgba(77, 136, 255, 0.34)",
      emberMid: "rgba(26, 86, 219, 0.12)"
    };
  }
  if (key === "gps") {
    return {
      key: "gps",
      label: "GPS",
      accent: "#4D88FF",
      titleColor: "#5C98FF",
      gearColor: "#464C58",
      rgb: [77, 136, 255],
      fillColors: ["#8C1200", "#DC3400", "#FF5500"],
      bevelColors: ["#B82400", "#FF6E26"],
      emberStart: "rgba(255, 78, 16, 0.34)",
      emberMid: "rgba(190, 42, 0, 0.12)"
    };
  }
  if (key === "custom") {
    const rgb = hexToRgb(customHex);
    const dark = mixRgb(rgb, [16, 10, 8], 0.65);
    const mid = mixRgb(rgb, [20, 14, 12], 0.25);
    return {
      key: "custom",
      label: "CUSTOM",
      accent: customHex,
      titleColor: customHex,
      gearColor: customHex,
      rgb: rgb,
      fillColors: [rgbStr(dark), rgbStr(mid), customHex],
      bevelColors: [rgbStr(mid), rgbStr(mixRgb(rgb, [255, 255, 255], 0.28))],
      emberStart: `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.36)`,
      emberMid: `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.12)`
    };
  }
  return {
    key: "sport",
    label: "SPORT",
    accent: "#FF5500",
    titleColor: "#FF5E00",
    gearColor: "#FF4400",
    rgb: [255, 85, 0],
    fillColors: ["#941200", "#DF3600", "#FF5800"],
    bevelColors: ["#BC2400", "#FF722B"],
    emberStart: "rgba(255, 78, 0, 0.36)",
    emberMid: "rgba(200, 38, 0, 0.13)"
  };
}

function resolveRibbonTarget(metricSetting, rawSpeed, scaleMax, hasPower, rawPower, hasRpm, rawRpm) {
  if (metricSetting.indexOf("功率") >= 0 && hasPower) {
    return { val: (Math.abs(rawPower) / 6000) * 10 };
  }
  if (metricSetting.indexOf("转速") >= 0 && hasRpm) {
    return { val: (rawRpm / 2000) * 10 };
  }
  return { val: (rawSpeed / scaleMax) * 10 };
}

function resolveRibbonDisplay(metricSetting, smoothSpeed, scaleMax, hasPower, smoothPower, hasRpm, smoothRpm, modeInfo) {
  const isPowerMode = metricSetting.indexOf("功率") >= 0 && hasPower;
  const isRpmMode = metricSetting.indexOf("转速") >= 0 && hasRpm;

  if (isPowerMode) {
    const isRegenFill = smoothPower < -15;
    return {
      val: (Math.abs(smoothPower) / 6000) * 10,
      unitTop: isRegenFill ? "REGEN" : "X 0.6",
      unitBot: "KW",
      unitOneLine: isRegenFill ? "REGEN KW" : "X 0.6 KW",
      fillColors: isRegenFill ? ["#053B24", "#00A859", "#00E676"] : modeInfo.fillColors,
      bevelColors: isRegenFill ? ["#085C38", "#4DFF9E"] : modeInfo.bevelColors,
      emberStart: isRegenFill ? "rgba(0, 230, 118, 0.34)" : modeInfo.emberStart,
      emberMid: isRegenFill ? "rgba(0, 168, 89, 0.12)" : modeInfo.emberMid
    };
  }
  if (isRpmMode) {
    return {
      val: (smoothRpm / 2000) * 10,
      unitTop: "X 200",
      unitBot: "RPM",
      unitOneLine: "X 200 RPM",
      fillColors: modeInfo.fillColors,
      bevelColors: modeInfo.bevelColors,
      emberStart: modeInfo.emberStart,
      emberMid: modeInfo.emberMid
    };
  }
  const stepUnit = Math.round(scaleMax / 10);
  return {
    val: (smoothSpeed / scaleMax) * 10,
    unitTop: "X " + stepUnit,
    unitBot: "KM/H",
    unitOneLine: "X " + stepUnit + " KM/H",
    fillColors: modeInfo.fillColors,
    bevelColors: modeInfo.bevelColors,
    emberStart: modeInfo.emberStart,
    emberMid: modeInfo.emberMid
  };
}

function formatKiskaPower(powerW, unitSetting) {
  if (powerW === null || powerW === undefined || !isFinite(powerW)) {
    const u = unitSetting && unitSetting.indexOf("始终千瓦") >= 0 ? "kW" : "W";
    return { num: "--", unit: u, full: "-- " + u };
  }
  const alwaysKw = unitSetting && unitSetting.indexOf("始终千瓦") >= 0;
  const alwaysW = unitSetting && unitSetting.indexOf("始终瓦特") >= 0;
  if (alwaysKw || (!alwaysW && Math.abs(powerW) >= 1000)) {
    const num = (powerW / 1000).toFixed(Math.abs(powerW) >= 10000 ? 1 : 2);
    return { num: num, unit: "kW", full: num + " kW" };
  }
  const numW = String(Math.round(powerW));
  return { num: numW, unit: "W", full: numW + " W" };
}

function resolveVdiff(vdiffV) {
  if (vdiffV === null || vdiffV === undefined || !isFinite(Number(vdiffV))) return null;
  const raw = Number(vdiffV);
  const mv = Math.max(0, Math.round(raw > 5 ? raw : raw * 1000));
  const text = "Δ" + mv + "mV";
  if (mv <= 20) return { text: text, color: "#44D960" };
  if (mv <= 45) return { text: text, color: "#5C98FF" };
  if (mv <= 75) return { text: text, color: "#FFB800" };
  return { text: text, color: "#FF3B30" };
}

function compassCardinals(deg) {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

function makeRect(x, y, w, h) {
  const rw = Math.max(0, Number(w) || 0);
  const rh = Math.max(0, Number(h) || 0);
  return { x: x, y: y, w: rw, h: rh, right: x + rw, bottom: y + rh };
}

function resolveScale(rawVal, minR, maxR) {
  const n = Number(rawVal);
  if (!isFinite(n) || n <= 0) return 1.0;
  const ratio = n > 5 ? (n / 100) : n;
  return ZeewhoUtils.clamp(ratio, minR, maxR);
}

function sanitizeHexColor(raw, fallback) {
  const s = String(raw || "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toUpperCase();
  return fallback;
}

function hexToRgb(hex) {
  const h = sanitizeHexColor(hex, "#FF5500").slice(1);
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16)
  ];
}

function mixRgb(a, b, t) {
  const k = ZeewhoUtils.clamp(t, 0, 1);
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k)
  ];
}

function rgbStr(rgb) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 1)`;
}

// ============================================================================
// 9. KISKA Native Ride Mode Switcher VFX Engine
// ============================================================================

// Pass tuples: start, duration, projected height, tyre contact row, opacity.
const MODE_SCENES = {
  sport: { plate: "assets/scene_sport.jpg", focus: 0.56, ground: 0.829,
    near: [[0.13, 0.34, 0.85, 1.05, 0.98], [0.60, 0.35, 0.94, 1.08, 0.97]] },
  track: { plate: "assets/scene_track.jpg", focus: 0.58, ground: 0.829,
    far: [[0.17, 0.39, 0.32, 0.60, 0.64], [0.68, 0.34, 0.28, 0.57, 0.52]] },
  street: { plate: "assets/scene_street.jpg", focus: 0.48, ground: 0.829,
    near: [[0.12, 0.31, 0.71, 1.16, 0.89], [0.59, 0.32, 0.78, 1.12, 0.91]] },
  custom: { plate: "assets/scene_custom.jpg", focus: 0.49, ground: 0.805 },
  rain: { plate: "assets/scene_rain.jpg", focus: 0.47, ground: 0.821 },
  gps: { plate: "assets/scene_gps.jpg", focus: 0.47, ground: 0.825 }
};

const MODE_VEHICLES = {
  ae5: {
    hero: "assets/ae5_hero.png", heroAspect: 568 / 640,
    rider: "assets/ae5_rider.png", riderAspect: 582 / 402,
    front: [0.862, 0.991], rear: [0.16, 0.881],
    parts: [
      ["shock", 0.159, 0.592, -0.22, 0.16, 0.32, 7, 0.13],
      ["battery", 0.365, 0.582, -0.54, -0.21, 0.37, -4, 0.22],
      ["dash", 0.645, 0.200, 0.02, -0.197, 0.135, -8, 0.20],
      ["fork", 0.787, 0.665, 0.28, -0.084, 0.47, -8, 0.24],
      ["rotor", 0.839, 0.822, 0.31, 0.065, 0.23, 9, 0.29]
    ]
  },
  ktm: {
    hero: "assets/moto_hero.png", heroAspect: 640 / 521,
    rider: "assets/rider_pass.png", riderAspect: 612 / 431,
    front: [0.844, 0.985], rear: [0.141, 0.909],
    parts: [
      ["rotor", 0.124, 0.717, -0.175, 0.048, 0.19, -10, 0.12],
      ["exhaust", 0.276, 0.678, -0.21, -0.263, 0.245, -11, 0.16],
      ["dash", 0.628, 0.192, 0.014, -0.194, 0.13, -8, 0.16],
      ["fork", 0.771, 0.568, 0.22, -0.05, 0.48, -7, 0.23],
      ["rotor", 0.802, 0.747, 0.30, 0.096, 0.245, 8, 0.28]
    ]
  }
};

const MODE_FX = {
  SLIDE_IN_DUR: 0.24,
  FRESH_ROLL_START: 0.13,
  FRESH_ROLL_SWAP: 0.21,
  RESWITCH_T: 0.08,
  RESWITCH_ROLL_SWAP: 0.15,
  PULSE_START: 1.24,
  PULSE_DUR: 0.22,
  CONFIRM_T: 1.46,
  SLIDE_OUT_START: 1.82,
  SLIDE_OUT_DUR: 0.30,
  TOTAL_DUR: 2.12,
  RESONANCE_DUR: 0.28
};

function easeOutCubic(t) {
  const c = ZeewhoUtils.clamp(t, 0, 1);
  const inv = 1 - c;
  return 1 - inv * inv * inv;
}

function rgba(rgb, alpha) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

function cloneModeProfile(p) {
  if (!p) return null;
  return {
    key: p.key,
    label: p.label,
    accent: p.accent,
    titleColor: p.titleColor,
    gearColor: p.gearColor,
    rgb: [p.rgb[0], p.rgb[1], p.rgb[2]],
    fillColors: p.fillColors.slice(),
    bevelColors: p.bevelColors.slice(),
    emberStart: p.emberStart,
    emberMid: p.emberMid
  };
}

function createIdleModeFx(modeProfile) {
  return {
    active: false,
    t: 0,
    prevMode: cloneModeProfile(modeProfile),
    nextMode: cloneModeProfile(modeProfile),
    hudMode: cloneModeProfile(modeProfile),
    isReSwitch: false,
    reEntryStartDxFrac: 0,
    resonanceRemaining: 0
  };
}

function triggerModeSwitchFx(fx, prevProfile, nextProfile) {
  if (!fx) return;
  if (fx.active) {
    const swapT = fx.isReSwitch ? MODE_FX.RESWITCH_ROLL_SWAP : MODE_FX.FRESH_ROLL_SWAP;
    const curCardMode = fx.t >= swapT ? fx.nextMode : fx.prevMode;
    const curHudMode = fx.t >= MODE_FX.CONFIRM_T ? fx.nextMode : fx.hudMode;
    let startFrac = 0;
    if (fx.t >= MODE_FX.SLIDE_OUT_START) {
      const pOut = ZeewhoUtils.clamp((fx.t - MODE_FX.SLIDE_OUT_START) / MODE_FX.SLIDE_OUT_DUR, 0, 1);
      startFrac = ZeewhoUtils.smoothstep(pOut);
    } else if (fx.isReSwitch && fx.reEntryStartDxFrac > 0) {
      const pPull = ZeewhoUtils.clamp((fx.t - MODE_FX.RESWITCH_T) / 0.14, 0, 1);
      startFrac = (1 - easeOutCubic(pPull)) * fx.reEntryStartDxFrac;
    } else if (!fx.isReSwitch && fx.t < MODE_FX.SLIDE_IN_DUR) {
      const pIn = ZeewhoUtils.clamp(fx.t / MODE_FX.SLIDE_IN_DUR, 0, 1);
      startFrac = 1 - easeOutCubic(pIn);
    }
    fx.prevMode = cloneModeProfile(curCardMode);
    fx.nextMode = cloneModeProfile(nextProfile);
    fx.hudMode = cloneModeProfile(curHudMode);
    fx.isReSwitch = true;
    fx.reEntryStartDxFrac = startFrac;
    fx.t = MODE_FX.RESWITCH_T;
    fx.resonanceRemaining = 0;
  } else {
    fx.active = true;
    fx.prevMode = cloneModeProfile(prevProfile);
    fx.nextMode = cloneModeProfile(nextProfile);
    fx.hudMode = cloneModeProfile(prevProfile);
    fx.isReSwitch = false;
    fx.reEntryStartDxFrac = 1.0;
    fx.t = 0;
    fx.resonanceRemaining = 0;
  }
}

function stepModeSwitchFx(fx, dt, enabled) {
  if (!fx) return;
  if (!enabled) {
    fx.active = false;
    fx.resonanceRemaining = 0;
    return;
  }
  if (fx.active) {
    fx.t += dt;
    if (fx.t >= MODE_FX.TOTAL_DUR) {
      fx.active = false;
      fx.t = MODE_FX.TOTAL_DUR;
      fx.hudMode = cloneModeProfile(fx.nextMode);
      fx.resonanceRemaining = MODE_FX.RESONANCE_DUR;
    }
  } else if (fx.resonanceRemaining > 0) {
    fx.resonanceRemaining = Math.max(0, fx.resonanceRemaining - dt);
  }
}

function computeDrawerOffsetFrac(fx) {
  const t = fx.t;
  if (t >= MODE_FX.SLIDE_OUT_START) {
    return ZeewhoUtils.smoothstep(ZeewhoUtils.clamp((t - MODE_FX.SLIDE_OUT_START) / MODE_FX.SLIDE_OUT_DUR, 0, 1));
  }
  if (!fx.isReSwitch) {
    return 1 - easeOutCubic(ZeewhoUtils.clamp(t / MODE_FX.SLIDE_IN_DUR, 0, 1));
  }
  if (fx.reEntryStartDxFrac > 0) {
    const pPull = ZeewhoUtils.clamp((t - MODE_FX.RESWITCH_T) / 0.14, 0, 1);
    return (1 - easeOutCubic(pPull)) * fx.reEntryStartDxFrac;
  }
  return 0;
}

function resolveModeFxPalette(modeProfile) {
  const key = modeProfile ? modeProfile.key : "sport";
  if (key === "track") {
    return {
      titleHex: "#F70813",
      panelBase: "#2C0406",
      panelBaseRgb: [44, 4, 6],
      panelEdge: "#140304",
      glowRgb: [195, 10, 10],
      railRgb: [255, 56, 20],
      confirmBoxHex: "#D92B24",
      pageIndex: 0
    };
  }
  if (key === "sport") {
    return {
      titleHex: "#F16821",
      panelBase: "#210B02",
      panelBaseRgb: [33, 11, 2],
      panelEdge: "#120703",
      glowRgb: [188, 68, 8],
      railRgb: [238, 72, 24],
      confirmBoxHex: "#C76735",
      pageIndex: 1
    };
  }
  if (key === "street") {
    return {
      titleHex: "#D8DDE6",
      panelBase: "#1B1D22",
      panelBaseRgb: [27, 29, 34],
      panelEdge: "#111318",
      glowRgb: [130, 138, 150],
      railRgb: [204, 212, 224],
      confirmBoxHex: "#8E95A0",
      pageIndex: 2
    };
  }
  if (key === "rain") {
    return {
      titleHex: "#4D88FF",
      panelBase: "#071020",
      panelBaseRgb: [7, 16, 32],
      panelEdge: "#050A14",
      glowRgb: [46, 92, 178],
      railRgb: [77, 136, 255],
      confirmBoxHex: "#446AB4",
      pageIndex: 3
    };
  }
  if (key === "gps") {
    return {
      titleHex: "#5C98FF",
      panelBase: "#091322",
      panelBaseRgb: [9, 19, 34],
      panelEdge: "#060B15",
      glowRgb: [38, 84, 156],
      railRgb: [92, 152, 255],
      confirmBoxHex: "#4D88FF",
      pageIndex: 5
    };
  }
  // A neutral workshop exposure; custom color affects the rail, not the entire photograph.
  const rgb = modeProfile.rgb;
  const isDefaultOrange = rgb[0] === 255 && rgb[1] === 85 && rgb[2] === 0;
  const railRgb = isDefaultOrange ? [215, 220, 227] : rgb;
  const baseRgb = [26, 27, 30];
  return {
    titleHex: isDefaultOrange ? "#FFFFFF" : modeProfile.accent,
    panelBase: rgbStr(baseRgb),
    panelBaseRgb: baseRgb,
    panelEdge: "#17181B",
    glowRgb: [145, 149, 159],
    railRgb: railRgb,
    confirmBoxHex: rgba(railRgb, 0.85),
    pageIndex: 4
  };
}

function resolveModeFxTelemetry(d, vc) {
  const { rangeKm, distanceKm } = d.trip || {};
  const { frontBar, rearBar } = d.tire || {};
  const bat = d.battery || {};
  const present = value => Number.isFinite(value);
  const peak = vc.isRegen ? bat.peakRegenW : bat.peakPowerW;
  const tire = (label, pressure) => ({
    label,
    value: present(pressure) ? pressure.toFixed(1) + " bar" : "--",
    color: present(pressure) && (pressure < 1.9 || pressure > 2.9) ? "#FF6258" : null
  });
  // The electric adaptation uses the reference's two rows for actual ride data, not simulated KTM settings.
  return [
    [
      { label: vc.isRegen ? "REGEN" : "PWR", value: vc.hasPower ? formatKiskaPower(vc.powerW, vc.powerUnit).full : "--", color: vc.isRegen ? "#42E794" : null },
      { label: "PEAK", value: vc.hasPower && present(peak) ? formatKiskaPower(peak, vc.powerUnit).full : "--" },
      { label: "SOC", value: vc.hasSoc ? Math.round(vc.soc) + "%" : "--", color: vc.isLowSoc ? "#FF6258" : null },
      { label: "RANGE", value: present(rangeKm) ? Math.round(rangeKm) + " km" : "--" },
      { label: "VOLT", value: vc.hasVolt ? vc.voltage.toFixed(1) + " V" : "--" }
    ],
    [
      { label: "TRIP", value: present(distanceKm) ? distanceKm.toFixed(1) + " km" : "--" },
      tire("FRONT", frontBar),
      tire("REAR", rearBar)
    ]
  ];
}

function drawKiskaModeSwitchFullStage(ctx, bodyRect, d, vc, cockpitLayout, fx) {
  const u = vc.u;
  const dividerGap = Math.round(ZeewhoUtils.clamp(bodyRect.w * 0.016, 10 * u, 20 * u));
  const minLeftW = Math.round(ZeewhoUtils.clamp(bodyRect.w * 0.24, 165 * u, 260 * u));
  const cardW = Math.round(ZeewhoUtils.clamp(bodyRect.w * 0.74, 260 * u, Math.max(260 * u, bodyRect.w - minLeftW - dividerGap)));
  const leftHudW = Math.max(140 * u, bodyRect.w - cardW - dividerGap);
  const slideSpan = cardW + dividerGap;
  // A landscape aperture rather than a stretched portrait shot on taller dashboards.
  const dockH = Math.min(bodyRect.h, Math.round(cardW / 2.14));
  const dockY = bodyRect.y + Math.round((bodyRect.h - dockH) * 0.48);
  const dock = makeRect(bodyRect.x, dockY, bodyRect.w, dockH);
  const hud = makeRect(dock.x, dock.y, leftHudW, dock.h);

  const offsetFrac = computeDrawerOffsetFrac(fx);
  const drawerOffsetX = Math.round(offsetFrac * slideSpan);
  const drawerX = bodyRect.right - cardW + drawerOffsetX;

  ctx.save();
  ctx.clipRect(bodyRect.x, bodyRect.y, bodyRect.w, bodyRect.h, 0);

  if (fx.t >= MODE_FX.SLIDE_OUT_START) {
    // Phase 4: Exact 300ms smoothstep rigid push-coupled slide-out
    const pOut = ZeewhoUtils.clamp((fx.t - MODE_FX.SLIDE_OUT_START) / MODE_FX.SLIDE_OUT_DUR, 0, 1);
    const eOut = ZeewhoUtils.smoothstep(pOut);
    const revealRight = Math.max(bodyRect.x, drawerX - dividerGap);
    const revealW = Math.max(0, revealRight - bodyRect.x);

    const leftHudAlpha = 1 - ZeewhoUtils.smoothstep(ZeewhoUtils.clamp(pOut / 0.22, 0, 1));
    if (leftHudAlpha > 0.01) {
      ctx.save();
      ctx.setAlpha(leftHudAlpha);
      drawKiskaCompactLeftHud(ctx, hud, d, vc, fx.nextMode);
      ctx.restore();
    }

    const clusterOffsetX = -Math.round((1 - eOut) * slideSpan);
    const clusterAlpha = ZeewhoUtils.smoothstep(ZeewhoUtils.clamp(pOut / 0.16, 0, 1));
    if (revealW > 2 && clusterAlpha > 0.01) {
      ctx.save();
      ctx.clipRect(bodyRect.x, bodyRect.y, revealW, bodyRect.h, 0);
      ctx.setAlpha(clusterAlpha);
      ctx.translate(clusterOffsetX, 0);
      if (cockpitLayout === "RC R 赛道对称双翼") {
        drawRcrTrackStage(ctx, bodyRect, d, vc);
      } else {
        drawH88StreetStage(ctx, bodyRect, d, vc);
      }
      ctx.restore();
    }
  } else {
    // Phase 1-3: Rigid push-out of old Main Stage -> clean swap to Left Live Compact HUD (zero double-exposure)
    if (!fx.isReSwitch && fx.t < MODE_FX.SLIDE_IN_DUR) {
      const pIn = ZeewhoUtils.clamp(fx.t / MODE_FX.SLIDE_IN_DUR, 0, 1);
      const eIn = easeOutCubic(pIn);
      const oldClusterAlpha = 1 - ZeewhoUtils.smoothstep(ZeewhoUtils.clamp(pIn / 0.45, 0, 1));
      const revealRight = Math.max(bodyRect.x, drawerX - dividerGap);
      const revealW = Math.max(0, revealRight - bodyRect.x);
      if (oldClusterAlpha > 0.01 && revealW > 2) {
        const prevVc = Object.assign({}, vc, { modeInfo: fx.prevMode });
        ctx.save();
        ctx.clipRect(bodyRect.x, bodyRect.y, revealW, bodyRect.h, 0);
        ctx.setAlpha(oldClusterAlpha);
        ctx.translate(-Math.round(eIn * slideSpan), 0);
        if (cockpitLayout === "RC R 赛道对称双翼") {
          drawRcrTrackStage(ctx, bodyRect, d, prevVc);
        } else {
          drawH88StreetStage(ctx, bodyRect, d, prevVc);
        }
        ctx.restore();
      }
    }

    const hudAlpha = fx.isReSwitch
      ? 1
      : ZeewhoUtils.smoothstep(ZeewhoUtils.clamp((fx.t - 0.115) / 0.105, 0, 1));
    const hudMode = fx.t >= MODE_FX.CONFIRM_T ? fx.nextMode : fx.hudMode;
    if (hudAlpha > 0.01) {
      ctx.save();
      ctx.setAlpha(hudAlpha);
      drawKiskaCompactLeftHud(ctx, hud, d, vc, hudMode);
      ctx.restore();
    }
  }

  if (drawerX < bodyRect.right + 4) {
    drawKiskaModeDrawer(ctx, dock, drawerX, cardW, d, vc, fx);
  }

  ctx.restore();
}

function drawKiskaCompactLeftHud(ctx, rect, d, vc, hudMode) {
  const u = vc.u;
  const sy = vc.sy;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;

  // Subtle far-left KISKA vertical scroll-trim hairline
  const trimW = Math.max(2, Math.round(2.5 * u));
  ctx.fillRect(x, y + Math.round(h * 0.36), trimW, Math.round(h * 0.32), "#2F3643", 1);

  const inX = x + trimW + Math.round(8 * u);
  const inW = Math.max(100, w - trimW - Math.round(10 * u));

  // Upper band: Power/Slip Arc (+ optional level digit) on left, Giant KISKA Gear on right
  const upperH = Math.round(h * 0.44);
  const upperCy = y + upperH * 0.50;

  let gearH = Math.round(ZeewhoUtils.clamp(upperH * 0.78, 56 * u, 148 * u));
  let gearW = Math.round(gearH * 0.76);
  const maxGearW = Math.round(inW * 0.44);
  if (gearW > maxGearW) {
    gearW = maxGearW;
    gearH = Math.round(gearW / 0.76);
  }
  const gearCx = inX + inW - gearW * 0.5 - Math.round(2 * u);
  drawKiskaGear(ctx, gearCx, upperCy, gearW, gearH, vc.rawGear, hudMode, vc.isFault, vc.faultPulse);

  const arcZoneW = Math.max(48, gearCx - gearW * 0.5 - inX - Math.round(10 * u));
  const arcR = Math.round(ZeewhoUtils.clamp(Math.min(arcZoneW * 0.28, upperH * 0.24), 14 * u, 28 * u));
  const pwrRatio = vc.hasPower ? ZeewhoUtils.clamp(Math.abs(vc.powerW) / 6000, 0, 1) : 0;

  if (arcZoneW >= Math.round(92 * u)) {
    const levelDigit = vc.hasPower ? String(ZeewhoUtils.clamp(Math.ceil((Math.abs(vc.powerW) / 6000) * 9), 1, 9)) : "-";
    const lvlH = Math.round(ZeewhoUtils.clamp(arcR * 2.1, 30 * u, 64 * u));
    const lvlW = Math.round(lvlH * 0.68);
    drawKiskaNumberString(ctx, levelDigit, inX + lvlW * 0.5, upperCy, lvlW, lvlH, vc.hasPower ? "#FFFFFF" : "#5B616E", null, 0.1);
    const arcCx = inX + lvlW + Math.round(10 * u) + arcR;
    drawKiskaSlipArc(ctx, arcCx, upperCy, arcR, pwrRatio, vc.isRegen, hudMode.accent, u);
  } else {
    const arcCx = inX + arcZoneW * 0.5;
    drawKiskaSlipArc(ctx, arcCx, upperCy, arcR, pwrRatio, vc.isRegen, hudMode.accent, u);
  }

  // Lower band: RIDE MODE compact box + 3-digit KISKA Speed (side-by-side on wide, stacked on tall)
  const lowerY = y + upperH + Math.round(ZeewhoUtils.clamp(h * 0.04, 8 * sy, 18 * sy));
  const lowerH = Math.max(84, rect.bottom - lowerY);
  const sideBySide = inW >= 300 * u && lowerH < inW * 0.95;

  const drawMiniModeBox = (bx, by, bw, bh) => {
    const br = Math.round(3 * u);
    const padX = Math.round(ZeewhoUtils.clamp(bw * 0.08, 8 * u, 14 * u));
    const padY = Math.round(ZeewhoUtils.clamp(bh * 0.14, 7 * u, 12 * u));
    ctx.fillRect(bx, by, bw, bh, "#0A0C10", br);
    ctx.strokeRect(bx, by, bw, bh, vc.isFault ? "#FF3333" : "#2A2F3A", 1, br);
    ctx.fillRect(bx + 1, by, bw - 2, Math.max(2, Math.round(2 * u)), vc.isFault ? "#FF3333" : hudMode.accent, 0);

    const eyeFs = Math.max(8, Math.round(ZeewhoUtils.clamp(bh * 0.15, 8.5 * u, 12 * u)));
    ctx.drawText("RIDE MODE", bx + padX, by + padY, {
      size: eyeFs,
      font: "din",
      weight: "bold",
      align: "left",
      baseline: "top",
      color: "#878E9B",
      maxWidth: (bw - padX * 2) * (vc.isCruise ? 0.56 : 1)
    });
    if (vc.isCruise) {
      ctx.drawText("CRUISE", bx + bw - padX, by + padY, {
        size: eyeFs, font: "din", weight: "bold", align: "right", baseline: "top",
        color: "#44D960", maxWidth: (bw - padX * 2) * 0.40
      });
    }
    const lblFs = Math.round(ZeewhoUtils.clamp(bh * 0.34, 15 * u, 28 * u));
    ctx.drawText(hudMode.label, bx + padX, by + Math.round(bh * 0.66), {
      size: lblFs,
      font: "din",
      weight: "heavy",
      align: "left",
      baseline: "middle",
      color: hudMode.titleColor,
      maxWidth: bw - padX * 2
    });
  };

  if (sideBySide) {
    const gap = Math.round(10 * u);
    const modeW = Math.round(inW * 0.45);
    drawMiniModeBox(inX, lowerY + Math.round(lowerH * 0.08), modeW, Math.max(54, Math.round(lowerH * 0.84)));
    drawRightSpeedModule(ctx, makeRect(inX + modeW + gap, lowerY, Math.max(80, inW - modeW - gap), lowerH), vc);
  } else {
    const stackGap = Math.round(ZeewhoUtils.clamp(lowerH * 0.07, 8 * sy, 16 * sy));
    const modeH = Math.round(ZeewhoUtils.clamp(lowerH * 0.38, 52 * sy, 86 * sy));
    drawMiniModeBox(inX, lowerY, inW, modeH);
    const spdY = lowerY + modeH + stackGap;
    const spdH = Math.max(46, rect.bottom - spdY);
    drawRightSpeedModule(ctx, makeRect(inX, spdY, inW, spdH), vc);
  }
}

function drawKiskaModeDrawer(ctx, bodyRect, drawerX, cardW, d, vc, fx) {
  const u = vc.u;
  const t = fx.t;
  const rollStart = fx.isReSwitch ? MODE_FX.RESWITCH_T : MODE_FX.FRESH_ROLL_START;
  const rollSwap = fx.isReSwitch ? MODE_FX.RESWITCH_ROLL_SWAP : MODE_FX.FRESH_ROLL_SWAP;
  const visualMode = t >= rollSwap ? fx.nextMode : fx.prevMode;
  const pal = resolveModeFxPalette(visualMode);
  const prevPal = resolveModeFxPalette(fx.prevMode);
  const nextPal = resolveModeFxPalette(fx.nextMode);
  const isConfirmed = t >= MODE_FX.CONFIRM_T;
  const sceneT = Math.max(0, t - rollSwap);

  // 1. Floating Top Light Rail (3-4px bar separated by 2px black seam above card)
  const railH = Math.max(3, Math.round(3.5 * u));
  const railSeam = Math.max(2, Math.round(2.5 * u));
  const railY = bodyRect.y;
  const rRgb = pal.railRgb;
  const railCoreRgb = mixRgb(rRgb, [255, 255, 255], isConfirmed ? 0.22 : 0.08);

  if (isConfirmed) {
    // Ignited full-width mode light rail
    ctx.fillLinearGradient(
      drawerX,
      railY,
      cardW,
      railH,
      drawerX,
      railY,
      drawerX + cardW,
      railY,
      [
        `rgba(${rRgb[0]}, ${rRgb[1]}, ${rRgb[2]}, 0.72)`,
        `rgba(${railCoreRgb[0]}, ${railCoreRgb[1]}, ${railCoreRgb[2]}, 1)`,
        `rgba(${rRgb[0]}, ${rRgb[1]}, ${rRgb[2]}, 0.72)`
      ],
      [0, 0.5, 1],
      1.5
    );
  } else {
    // Subtle preview top rail
    ctx.fillLinearGradient(
      drawerX,
      railY,
      cardW,
      railH,
      drawerX,
      railY,
      drawerX + cardW,
      railY,
      [
        `rgba(${rRgb[0]}, ${rRgb[1]}, ${rRgb[2]}, 0.06)`,
        `rgba(${rRgb[0]}, ${rRgb[1]}, ${rRgb[2]}, 0.42)`,
        `rgba(${rRgb[0]}, ${rRgb[1]}, ${rRgb[2]}, 0.06)`
      ],
      [0, 0.5, 1],
      1.5
    );
  }

  // 2. Clipped Card Body
  const cardY = railY + railH + railSeam;
  const cardH = Math.max(100, bodyRect.h - railH - railSeam);
  const cardR = Math.round(5 * u);
  const cardRight = drawerX + cardW;
  const cardBottom = cardY + cardH;

  ctx.save();
  ctx.clipRect(drawerX, cardY, cardW, cardH, cardR);

  // Dark obsidian mode-tinted panel base (horizontal gradient guarantees seamless scrim blend at graphicW)
  ctx.fillLinearGradient(
    drawerX,
    cardY,
    cardW,
    cardH,
    drawerX,
    cardY,
    cardRight,
    cardY,
    [pal.panelBase, pal.panelBase, pal.panelEdge],
    [0, 0.64, 1],
    0
  );

  drawKiskaModeArtwork(ctx, makeRect(drawerX, cardY, cardW, cardH), visualMode.key, pal, u, sceneT, vc.vehicle);

  // An oblique pool at the far right; don't cover the bike with a full-width orange wash.
  drawKiskaGroundGlow(ctx, cardRight - cardW * 0.15, cardBottom + cardH * 0.035,
    cardW * 0.63, cardH * 0.54, 0, rgba(pal.glowRgb, 0.72));

  // Downward inner ambient bloom from ignited top light rail (Phase 3 & 4)
  if (isConfirmed) {
    const bloomH = Math.round(ZeewhoUtils.clamp(cardH * 0.09, 14 * u, 28 * u));
    ctx.fillLinearGradient(
      drawerX,
      cardY,
      cardW,
      bloomH,
      drawerX,
      cardY,
      drawerX,
      cardY + bloomH,
      [`rgba(${rRgb[0]}, ${rRgb[1]}, ${rRgb[2]}, 0.38)`, "rgba(0, 0, 0, 0)"],
      [0, 1],
      0
    );
  }

  // 3. Far-Left Utility Column: Back Pill + 5/6-Dot Vertical Pagination Rail
  const utilX = drawerX + Math.round(12 * u);
  const backSz = Math.round(ZeewhoUtils.clamp(cardH * 0.145, 28 * u, 42 * u));
  const backY = cardY + Math.round(14 * u);
  ctx.fillRect(utilX, backY, backSz, backSz, "rgba(255, 255, 255, 0.14)", Math.round(4 * u));
  ctx.strokeRect(utilX, backY, backSz, backSz, "rgba(255, 255, 255, 0.30)", 1, Math.round(4 * u));
  drawKiskaBackArrow(ctx, utilX + backSz * 0.5, backY + backSz * 0.5, backSz * 0.44, "#FFFFFF");

  const pageCount = visualMode.key === "gps" ? 6 : 5;
  const activeIdx = Math.min(pageCount - 1, pal.pageIndex);
  const dotW = Math.max(2.5, Math.round(3.2 * u));
  const dotActiveH = Math.round(ZeewhoUtils.clamp(cardH * 0.11, 14 * u, 26 * u));
  const dotIdleH = Math.round(ZeewhoUtils.clamp(cardH * 0.024, 5 * u, 8 * u));
  const dotGap = Math.round(4 * u);
  let dotY = backY + backSz + Math.round(16 * u);
  const dotX = utilX + Math.round(2 * u);
  for (let i = 0; i < pageCount; i++) {
    const isAct = i === activeIdx;
    const dh = isAct ? dotActiveH : dotIdleH;
    ctx.fillRect(dotX, dotY, dotW, dh, isAct ? "#FFFFFF" : "rgba(255, 255, 255, 0.34)", 1.5);
    dotY += dh + dotGap;
  }

  // 4. Right Content Zone: Masked Vertical Title Roll + Confirm Button + 2x5 Matrix
  const contentX = drawerX + Math.round(cardW * 0.471);
  const rightPad = Math.round(ZeewhoUtils.clamp(cardW * 0.026, 14 * u, 26 * u));
  const contentRight = cardRight - rightPad;
  const contentW = Math.max(120, contentRight - contentX);

  const titleTop = cardY + Math.round(cardH * 0.09);
  const titleClipH = Math.round(ZeewhoUtils.clamp(cardH * 0.21, 34 * u, 74 * u));
  const titleCy = titleTop + titleClipH * 0.5;
  const titleFs = Math.round(ZeewhoUtils.clamp(titleClipH * 0.72, 20 * u, 46 * u));

  const btnW = Math.round(ZeewhoUtils.clamp(cardW * 0.135, 62 * u, 114 * u));
  const btnH = Math.round(ZeewhoUtils.clamp(cardH * 0.165, 32 * u, 52 * u));
  const btnX = contentRight - btnW;
  const btnY = titleCy - btnH * 0.5;
  const btnR = Math.round(5 * u);
  const titleMaxW = Math.max(70, btnX - contentX - Math.round(12 * u));

  // Masked Vertical Title Roll (fresh: 130->310ms, rapid re-switch: 80->260ms, 180ms easeOutCubic)
  const rollP = ZeewhoUtils.clamp((t - rollStart) / 0.18, 0, 1);
  const rollE = easeOutCubic(rollP);
  ctx.save();
  ctx.clipRect(contentX - 2, titleTop, titleMaxW + 4, titleClipH, 0);
  if (rollP < 0.999) {
    ctx.drawText(fx.prevMode.label, contentX, titleCy - rollE * titleClipH, {
      size: titleFs,
      font: "din",
      weight: "heavy",
      align: "left",
      baseline: "middle",
      color: prevPal.titleHex,
      maxWidth: titleMaxW
    });
    ctx.drawText(fx.nextMode.label, contentX, titleCy + (1 - rollE) * titleClipH, {
      size: titleFs,
      font: "din",
      weight: "heavy",
      align: "left",
      baseline: "middle",
      color: nextPal.titleHex,
      maxWidth: titleMaxW
    });
  } else {
    ctx.drawText(fx.nextMode.label, contentX, titleCy, {
      size: titleFs,
      font: "din",
      weight: "heavy",
      align: "left",
      baseline: "middle",
      color: nextPal.titleHex,
      maxWidth: titleMaxW
    });
  }
  ctx.restore();

  // Top-Right Confirm Indicator ([ check ] preview -> press pulse -> unboxed pure white check)
  drawKiskaConfirmControl(ctx, btnX, btnY, btnW, btnH, btnR, t, pal, u);

  // Keep the battery, power and both tyres visible during the shot.
  const rows = resolveModeFxTelemetry(d, vc);
  const colGap = Math.round(ZeewhoUtils.clamp(contentW * 0.025, 6 * u, 14 * u));
  const colW = (contentW - colGap * 4) / 5;
  const lblFs = Math.min(13 * u, cardH * 0.055);
  const valFs = Math.min(20 * u, cardH * 0.077);

  const drawParamRow = (items, rowTopY, rowBlockH) => {
    const valY = rowTopY + Math.round(rowBlockH * 0.56);
    const lineY = rowTopY + Math.round(rowBlockH * 0.88);
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const cx = contentX + i * (colW + colGap);
      const isDim = it.value === "--";
      ctx.drawText(it.label, cx, rowTopY, {
        size: lblFs,
        font: "din",
        weight: "bold",
        align: "left",
        baseline: "top",
        color: "#AFB7C3",
        maxWidth: colW
      });
      ctx.drawText(it.value, cx, valY, {
        size: valFs,
        font: "din",
        weight: "bold",
        align: "left",
        baseline: "middle",
        color: it.color || (isDim ? "#A6ADBA" : "#FFFFFF"),
        monoDigits: true,
        maxWidth: colW
      });
      ctx.fillRect(cx, lineY, colW, 1, "rgba(255, 255, 255, 0.25)", 0);
    }
  };

  const rowH = cardH * 0.224;
  drawParamRow(rows[0], cardY + cardH * 0.421, rowH);
  drawParamRow(rows[1], cardY + cardH * 0.660, rowH);

  ctx.restore();

  // Crisp subtle card outer hairline
  ctx.strokeRect(drawerX, cardY, cardW, cardH, "rgba(255, 255, 255, 0.10)", 1, cardR);
}

function drawKiskaConfirmControl(ctx, btnX, btnY, btnW, btnH, btnR, t, pal, u) {
  const cx = btnX + btnW * 0.5;
  const cy = btnY + btnH * 0.5;
  const checkW = Math.round(ZeewhoUtils.clamp(btnH * 0.48, 15 * u, 24 * u));
  const checkH = Math.round(checkW * 0.72);
  const strokeLw = Math.max(2.2, Math.round(2.8 * u));

  if (t >= MODE_FX.CONFIRM_T) {
    // Phase 3 & 4: Confirmed Snap -> Unboxed Pure White Checkmark + 90ms pop
    const popP = ZeewhoUtils.clamp((t - MODE_FX.CONFIRM_T) / 0.09, 0, 1);
    const popScale = popP < 1 ? (1 + 0.12 * Math.sin(popP * Math.PI)) : 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(popScale, popScale);
    drawKiskaModeCheckmark(ctx, 0, 0, checkW * 1.12, checkH * 1.12, "#FFFFFF", strokeLw + 0.5, "#08090C");
    ctx.restore();
    return;
  }

  // Phase 1 & 2: Outlined [ check ] preview + Tactile Press Pulse (220ms before confirm)
  let alpha = 1.0;
  let scale = 1.0;
  if (t >= MODE_FX.PULSE_START) {
    const p = ZeewhoUtils.clamp((t - MODE_FX.PULSE_START) / MODE_FX.PULSE_DUR, 0, 1);
    if (p < 0.5) {
      const k = p / 0.5;
      alpha = ZeewhoUtils.lerp(1.0, 0.42, k);
      scale = ZeewhoUtils.lerp(1.0, 0.96, k);
    } else {
      const k = (p - 0.5) / 0.5;
      alpha = ZeewhoUtils.lerp(0.42, 0.78, k);
      scale = ZeewhoUtils.lerp(0.96, 1.0, k);
    }
  }

  const rRgb = pal.railRgb;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.setAlpha(alpha);
  ctx.fillRect(-btnW * 0.5, -btnH * 0.5, btnW, btnH, `rgba(${rRgb[0]}, ${rRgb[1]}, ${rRgb[2]}, 0.08)`, btnR);
  ctx.strokeRect(-btnW * 0.5, -btnH * 0.5, btnW, btnH, pal.confirmBoxHex, Math.max(1.4, 1.8 * u), btnR);
  drawKiskaModeCheckmark(ctx, 0, 0, checkW, checkH, pal.confirmBoxHex, strokeLw, null);
  ctx.restore();
}

function drawKiskaModeCheckmark(ctx, cx, cy, w, h, color, lw, backingColor) {
  const x1 = cx - w * 0.48;
  const y1 = cy + h * 0.02;
  const x2 = cx - w * 0.10;
  const y2 = cy + h * 0.44;
  const x3 = cx + w * 0.50;
  const y3 = cy - h * 0.44;

  if (backingColor) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.strokePath(backingColor, lw + 2.4, "round", "round");
  }
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.strokePath(color, lw, "round", "round");
}

function drawKiskaBackArrow(ctx, cx, cy, sz, color) {
  const lw = Math.max(1.6, sz * 0.14);
  const r = sz * 0.24;
  const leftX = cx - sz * 0.34;
  const rightX = cx + sz * 0.22;
  const topY = cy - sz * 0.16;
  const botY = cy + sz * 0.32;

  ctx.beginPath();
  ctx.moveTo(leftX, topY);
  ctx.lineTo(rightX, topY);
  ctx.pathArc(rightX, topY + r, r, -90, 90, false);
  ctx.lineTo(cx - sz * 0.06, botY);
  ctx.strokePath(color, lw, "round", "round");

  const ah = sz * 0.22;
  ctx.beginPath();
  ctx.moveTo(leftX + ah, topY - ah * 0.78);
  ctx.lineTo(leftX - sz * 0.04, topY);
  ctx.lineTo(leftX + ah, topY + ah * 0.78);
  ctx.strokePath(color, lw, "round", "round");
}

// Camera framing follows the mode film: clear parked subject, distant plates, and a low foreground pass.
function drawKiskaModeArtwork(ctx, card, modeKey, pal, u, sceneT, vehicle) {
  const scene = MODE_SCENES[modeKey] || MODE_SCENES.sport;
  const { x, y, w, h, bottom } = card;
  const artW = Math.round(w * 0.64);
  const subjectX = x + w * 0.274;
  const photoW = Math.max(artW, h * 2);
  const photoH = photoW / 2;
  const photoX = ZeewhoUtils.clamp(subjectX - photoW * scene.focus, x + artW - photoW, x);
  const bh = Math.min(h * (modeKey === "custom" ? 0.65 : 0.70), w * 0.288 / vehicle.heroAspect);
  const bw = bh * vehicle.heroAspect;
  const groundY = y + h * scene.ground;
  const bike = makeRect(subjectX - bw * 0.5, groundY - bh * vehicle.front[1], bw, bh);

  ctx.save();
  ctx.clipRect(x, y, artW, h, 0);
  ctx.drawImage(scene.plate, photoX, y - (photoH - h) * 0.35, photoW, photoH, { anchorX: 0, anchorY: 0 });
  if (modeKey === "rain") drawKiskaRain(ctx, card, artW, sceneT, false, u);
  if (modeKey === "gps") {
    drawKiskaGpsRadarVfx(ctx, subjectX, y + h * 0.46, Math.min(artW, h) * 0.42, u, sceneT);
  }

  // Pit-lane riders recede behind the parked bike. Roadway passes sit in front of it.
  if (scene.far) drawKiskaPassingRiders(ctx, card, vehicle, scene.far, sceneT, true);
  drawKiskaBikeOnGround(ctx, bike, vehicle);
  if (scene.near) drawKiskaPassingRiders(ctx, card, vehicle, scene.near, sceneT, false);
  if (modeKey === "custom") drawKiskaCustomExplodedVfx(ctx, bike, vehicle, sceneT, u);
  if (modeKey === "rain") drawKiskaRain(ctx, card, artW, sceneT, true, u);

  const footH = h * 0.20;
  ctx.fillLinearGradient(x, bottom - footH, artW, footH, x, bottom - footH, x, bottom,
    ["rgba(5, 7, 10, 0)", "rgba(5, 7, 10, 0.30)"], [0, 1], 0);

  // Dissolve the complete shot to the panel color before the image clip edge.
  const rgb = pal.panelBaseRgb;
  const dissolveAt = x + w * 0.365;
  ctx.fillLinearGradient(dissolveAt, y, x + artW - dissolveAt, h, dissolveAt, y, x + artW - 6 * u, y,
    [rgba(rgb, 0), rgba(rgb, 0.23), rgba(rgb, 0.85), pal.panelBase], [0, 0.24, 0.64, 1], 0);
  ctx.restore();
}

function drawKiskaBikeOnGround(ctx, bike, vehicle) {
  const { x, y, w, h } = bike;
  const fx = x + w * vehicle.front[0];
  const fy = y + h * vehicle.front[1];
  const rx = x + w * vehicle.rear[0];
  const ry = y + h * vehicle.rear[1];
  const pitch = Math.atan2(fy - ry, fx - rx) * 180 / Math.PI;
  // Wide soft umbra plus the two narrow contact patches: no floating PNG edge.
  drawKiskaGroundGlow(ctx, (fx + rx) * 0.5 - w * 0.045, (fy + ry) * 0.5 + h * 0.004,
    w * 0.57, h * 0.056, pitch, "rgba(0, 0, 0, 0.73)");
  drawKiskaGroundGlow(ctx, rx, ry, w * 0.145, h * 0.024, pitch, "rgba(0, 0, 0, 0.82)");
  drawKiskaGroundGlow(ctx, fx, fy, w * 0.18, h * 0.031, pitch, "rgba(0, 0, 0, 0.90)");
  ctx.drawImage(vehicle.hero, x, y, w, h, { anchorX: 0, anchorY: 0 });
}

function drawKiskaGroundGlow(ctx, x, y, rx, ry, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  if (angle) ctx.rotate(angle);
  ctx.scale(1, ry / rx);
  ctx.drawRadialGlow(0, 0, rx, color, "rgba(0, 0, 0, 0)");
  ctx.restore();
}

function drawKiskaPassingRiders(ctx, card, vehicle, passes, sceneT, far) {
  for (const [start, duration, height, tyreY, opacity] of passes) {
    const p = (sceneT - start) / duration;
    if (p <= 0 || p >= 1) continue;
    const depth = 0.92 + 0.12 * p;
    const rh = Math.min(card.h * height, card.w * (far ? 0.23 : 0.65) / vehicle.riderAspect) * depth;
    const rw = rh * vehicle.riderAspect;
    const cx = ZeewhoUtils.lerp(card.x + card.w * (far ? 0.55 : 0.60) + rw * 0.28, card.x - rw * 0.64, p);
    const contactY = card.y + card.h * tyreY + rh * (p - 0.4) * (far ? 0.07 : 0.10);
    const cy = contactY - rh * 0.49;
    const alpha = opacity * ZeewhoUtils.smoothstep(p / 0.09) * ZeewhoUtils.smoothstep((1 - p) / 0.13);
    if (cx - rw * 0.5 >= card.x + card.w * 0.64 || cx + rw * 0.72 <= card.x) continue;
    if (!far) {
      drawKiskaGroundGlow(ctx, cx + rw * 0.10, contactY - rh * 0.023,
        rw * 0.51, rh * 0.11, 0, `rgba(255, 45, 24, ${alpha * 0.34})`);
    }
    // One premultiplied directional exposure, not three sharp ghost copies or per-frame blur.
    ctx.drawImage(vehicle.rider, cx, cy, rw, rh, { alpha });
  }
}

// Model-space attachment points. The detached parts keep the camera's scale and wheel rake.
const MODE_PARTS_COMMON = {
  fork: ["assets/part_forks.png", 155 / 262],
  rotor: ["assets/part_rotor.png", 222 / 214],
  dash: ["assets/part_tft.png", 202 / 123],
  shock: ["assets/part_shock.png", 120 / 242],
  battery: ["assets/part_battery.png", 129 / 232],
  exhaust: ["assets/part_exhaust.png", 242 / 170]
};

function drawKiskaCustomExplodedVfx(ctx, bike, vehicle, t, u) {
  const { x, y, w, h } = bike;
  const partTracks = vehicle.parts;
  const out = easeOutCubic((t - 0.04) / 0.31);
  const back = ZeewhoUtils.smoothstep((t - 0.98) / 0.27);
  const open = out * (1 - back);
  if (open <= 0.01) return;
  const visibility = ZeewhoUtils.smoothstep(open / 0.46);
  const hintColor = `rgba(227, 237, 247, ${0.40 * visibility})`;
  const pinColor = `rgba(236, 245, 250, ${0.64 * visibility})`;
  const lw = Math.max(0.72, u * 0.85);
  const dash = [3 * u, 3 * u];

  // Each part drifts away from its own mounting point; depth also changes its apparent size.
  for (let i = 0; i < partTracks.length; i++) {
    const [key, ox, oy, dx, dy, height, tilt, depth] = partTracks[i];
    const [asset, aspect] = MODE_PARTS_COMMON[key];
    const phase = (i * 1.17 + t * 5.3);
    const sx = x + w * ox;
    const sy = y + h * oy;
    const tx = sx + w * dx * open;
    const ty = sy + (h * dy + Math.sin(phase) * 1.5 * u) * open;
    const ph = h * height * (0.78 + depth * open);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(tx, ty);
    ctx.strokePath(hintColor, lw, "butt", "round", dash);
    ctx.fillCircle(sx, sy, 1.4 * u, pinColor);
    ctx.drawImage(asset, tx, ty, ph * aspect, ph, { rotationDeg: tilt * open, alpha: visibility * 0.94 });
  }

  // A brief optical scan at displacement/reassembly; no full-frame flash.
  const scan = t < 0.39 ? (t - 0.04) / 0.35 : 1 - (t - 0.98) / 0.28;
  if (scan > 0 && scan < 1) {
    const yy = y + h * (0.13 + scan * 0.78);
    const band = h * 0.083;
    const a = Math.sin(scan * Math.PI) * 0.36;
    ctx.fillLinearGradient(x, yy - band / 2, w, band, x, yy - band / 2, x, yy + band / 2,
      ["rgba(220, 235, 249, 0)", `rgba(220, 235, 249, ${a})`, "rgba(220, 235, 249, 0)"], [0, 0.5, 1], 0);
  }
}

function drawKiskaRain(ctx, card, artW, t, near, u) {
  const { x, y, h } = card;
  const count = near ? 13 : 14;
  const speed = near ? 2.2 : 1.16;
  const len = h * (near ? 0.115 : 0.063);
  for (let i = 0; i < count; i++) {
    const px = ((i * 0.3973 + (near ? 0.23 : 0.08)) % 1) * artW;
    const py = ((i * 0.7329 + t * speed) % 1) * (h + len);
    const dx = x + px - py * 0.24;
    const dy = y + py - len;
    const a = (near ? 0.31 : 0.16) * (0.48 + 0.52 * (i % 4) / 3);
    ctx.drawLine(dx, dy, dx - len * 0.24, dy + len, `rgba(206, 228, 247, ${a})`, (near ? 1.2 : 0.75) * u, "round");
  }
  if (near) {
    for (let i = 0; i < 4; i++) {
      const p = (t * 1.82 + i * 0.31) % 1;
      const px = x + artW * (0.12 + i * 0.217);
      const py = y + h * (0.77 + (i % 3) * 0.083);
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(1, 0.27);
      ctx.strokeCircle(0, 0, h * (0.012 + p * 0.045), `rgba(192, 225, 255, ${(1 - p) * 0.27})`, u);
      ctx.restore();
    }
  }
}

function drawKiskaGpsRadarVfx(ctx, cx, cy, maxR, u, st) {
  // Smoothly rotating tactical radar sweep wedge + sonar pulse + satellite blips
  const sweepDeg = (st * 210 - 90) % 360;
  for (let s = 0; s < 5; s++) {
    const a1 = sweepDeg - s * 9;
    const a2 = a1 - 9;
    const al = (0.24 - s * 0.044);
    if (al <= 0) continue;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.pathArc(cx, cy, maxR, a2, a1, false);
    ctx.closePath();
    ctx.fillPath(`rgba(92, 152, 255, ${al.toFixed(2)})`, false);
  }
  const radRad = sweepDeg * (Math.PI / 180);
  ctx.drawLine(cx, cy, cx + Math.cos(radRad) * maxR, cy + Math.sin(radRad) * maxR, "rgba(164, 212, 255, 0.75)", Math.max(1.2, 1.6 * u), "round");

  // Expanding sonar lock ring
  const pulseP = (st * 1.1) % 1;
  ctx.strokeCircle(cx, cy, maxR * pulseP, `rgba(120, 186, 255, ${((1 - pulseP) * 0.48).toFixed(2)})`, Math.max(1.1, 1.4 * u));

  // 3 locked satellite blips
  const blips = [
    { ang: -42, dist: 0.62 },
    { ang: 28, dist: 0.80 },
    { ang: 145, dist: 0.54 }
  ];
  for (let i = 0; i < blips.length; i++) {
    const b = blips[i];
    const br = b.ang * (Math.PI / 180);
    const bx = cx + Math.cos(br) * maxR * b.dist;
    const by = cy + Math.sin(br) * maxR * b.dist;
    const blink = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(st * 7 + i * 2.1));
    ctx.fillCircle(bx, by, Math.max(2.2, 2.8 * u), `rgba(170, 224, 255, ${blink.toFixed(2)})`);
  }
}

function drawKiskaNavModeBanner(ctx, rect, slide, u, fx) {
  const t = fx.t;
  const rollStart = fx.isReSwitch ? MODE_FX.RESWITCH_T : MODE_FX.FRESH_ROLL_START;
  const rollSwap = fx.isReSwitch ? MODE_FX.RESWITCH_ROLL_SWAP : MODE_FX.FRESH_ROLL_SWAP;
  const before = resolveModeFxPalette(fx.prevMode);
  const after = resolveModeFxPalette(fx.nextMode);
  const pal = t < rollSwap ? before : after;
  const p = easeOutCubic((t - rollStart) / 0.18);
  const bx = rect.x + rect.w * slide;
  const h = Math.max(1, rect.h - 4 * u);
  const labelX = bx + 14 * u;
  const available = rect.w - 86 * u;
  const labelY = rect.y + h * 0.53;
  const r = 3 * u;

  ctx.save();
  ctx.clipRect(rect.x, rect.y, rect.w, h, r);
  ctx.fillLinearGradient(bx, rect.y, rect.w, h, bx, rect.y, bx + rect.w, rect.y,
    [pal.panelBase, pal.panelEdge], [0, 1], r);
  ctx.fillRect(bx, rect.y, rect.w, 2 * u, rgba(pal.railRgb, t >= MODE_FX.CONFIRM_T ? 1 : 0.40), 0);
  if (h >= 18 * u && available > 0) {
    const style = { size: Math.min(18 * u, h * 0.63), font: "din", weight: "heavy", baseline: "middle", maxWidth: available };
    if (p < 1) {
      ctx.drawText(fx.prevMode.label, labelX, labelY - p * h, Object.assign({ color: before.titleHex }, style));
    }
    ctx.drawText(fx.nextMode.label, labelX, labelY + (1 - p) * h, Object.assign({ color: after.titleHex }, style));
    if (h >= 29 * u) {
      const btnH = h - 9 * u;
      drawKiskaConfirmControl(ctx, bx + rect.w - 51 * u, rect.y + 5 * u, 42 * u, btnH, r, t, pal, u);
    }
  }
  ctx.restore();
}

function resolveLayoutAPI() {
  if (typeof ZeewhoLayout !== "undefined") return ZeewhoLayout;
  const U = ZeewhoUtils;
  const rect = (x, y, w, h) => {
    const rw = Math.max(0, Number(w) || 0);
    const rh = Math.max(0, Number(h) || 0);
    return { x: x, y: y, w: rw, h: rh, right: x + rw, bottom: y + rh };
  };
  return {
    metrics(d, state, opts) {
      const refW = (opts && opts.refW) || 1024;
      const refH = (opts && opts.refH) || 600;
      const s = (d && d.screen) || (state && state.env) || {};
      const w = Math.max(160, Number(s.width) || refW);
      const h = Math.max(120, Number(s.height) || refH);
      const pw = Math.max(1, Math.round(Number(s.pixelWidth) || w));
      const ph = Math.max(1, Math.round(Number(s.pixelHeight) || h));
      const sx = w / refW;
      const sy = h / refH;
      const u = Math.min(sx, sy);
      const aspectText = s.aspectText || (typeof U.formatAspectRatio === "function"
        ? U.formatAspectRatio(pw, ph)
        : (pw / ph).toFixed(2) + ":1");
      const rawIn = (s && s.insets) || (state && state.env && state.env.insets) || {};
      const insets = {
        top: Math.max(0, Number(rawIn.top) || 0),
        right: Math.max(0, Number(rawIn.right) || 0),
        bottom: Math.max(0, Number(rawIn.bottom) || 0),
        left: Math.max(0, Number(rawIn.left) || 0)
      };
      const safe = rect(insets.left, insets.top, w - insets.left - insets.right, h - insets.top - insets.bottom);
      return {
        w: w, h: h, pw: pw, ph: ph, sx: sx, sy: sy, u: u,
        aspect: pw / ph, logicalAspect: w / h, aspectText: aspectText,
        insets: insets, safe: safe,
        isNarrow: (w / h) < 1.85, isUltraWide: (w / h) >= 2.3,
        showScreenInfo: Boolean((d && d.settings && d.settings.showScreenInfo) || (s && s.showInfo)),
        hostHandled: Boolean(s && s.overlayHandledByHost),
        px: v => v * sx, py: v => v * sy, sp: v => v * u
      };
    },
    inset(r, top, right, bottom, left) {
      const t = Number(top) || 0;
      const ri = right === undefined ? t : (Number(right) || 0);
      const b = bottom === undefined ? t : (Number(bottom) || 0);
      const l = left === undefined ? ri : (Number(left) || 0);
      return rect(r.x + l, r.y + t, r.w - l - ri, r.h - t - b);
    },
    drawScreenInfo(ctx, m, opts) {
      if (!m || !m.showScreenInfo || m.hostHandled) return;
      const o = opts || {};
      const label = `${m.pw}×${m.ph} · ${m.aspectText}`;
      const fs = Math.max(10, Math.min(15, 12 * Math.max(0.8, m.u)));
      const style = { size: fs, font: "din", weight: "bold", align: "center", baseline: "middle", color: o.color || "#F1F5F9", monoDigits: true };
      const tw = ctx.measureText(label, style).width;
      const padX = Math.max(8, 10 * m.u);
      const margin = o.margin != null ? o.margin : Math.max(8, 12 * m.u);
      const pillW = Math.min(m.safe.w - margin * 2, tw + padX * 2);
      const pillH = Math.max(20, fs + 10 * Math.max(0.8, m.u));
      const px = m.safe.right - margin - pillW;
      const py = m.safe.bottom - margin - pillH;
      ctx.fillRect(px, py, pillW, pillH, o.bg || "rgba(12, 16, 24, 0.86)", pillH / 2);
      ctx.strokeRect(px, py, pillW, pillH, o.border || "rgba(255, 255, 255, 0.24)", 1, pillH / 2);
      ctx.drawText(label, px + pillW / 2, py + pillH / 2, style);
    }
  };
}
