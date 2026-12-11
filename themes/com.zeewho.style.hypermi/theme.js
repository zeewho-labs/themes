/// <reference path="../../devkit/types/zeewho-theme.d.ts" />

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
      state.nitroMix = 0;
      state.pillarR = 56;
      state.pillarG = 182;
      state.pillarB = 255;
      state.pwrColR = 255;
      state.pwrColG = 255;
      state.pwrColB = 255;
      state.speedDisplayInt = 0;
      state.powerDisplayW = 0;
      state.powerUseKw = false;
      state.livePowerUnit = "W";
      state.peakPowerUnit = "W";
      state.rollers = {};
      state.symbols = {};
      state.powerHistory = [];
      state.histSampleTimer = 0;
    }
  },

  onRender(ctx, d, state) {
    const L = resolveLayoutAPI();
    const m = L.metrics(d, state, { refW: 1024, refH: 600 });
    const W = m.w;
    const H = m.h;
    const u = m.u;
    const sy = m.sy;
    const safe = m.safe;

    const settings = (d && d.settings) || {};
    const centerView = String(settings.centerView || "智驾主仪表");
    const driveStyle = String(settings.driveStyle || "跟随车辆");
    const ambientGlow = String(settings.ambientGlow || "跟随模式");
    const nitroFx = String(settings.nitroFx || "SU7 Ultra 点阵");
    const powerUnit = String(settings.powerUnit || "自动切换 (<10kW)");
    const mediaTitle = String(settings.mediaTitle != null ? settings.mediaTitle : "Oscillation · SNAP NOW!");
    const showStatusBars = settings.showStatusBars !== false;
    const showPowerWings = settings.showPowerWings !== false;
    const speedFontScale = resolveFontScale(settings.speedFontScale, 0.75, 1.35);
    const hasWingScale = settings.wingFontScale != null;
    const wingFontScale = resolveFontScale(settings.wingFontScale, 0.75, 1.40);
    const powerFontScale = hasWingScale ? wingFontScale : resolveFontScale(settings.powerFontScale, 0.75, 1.40);
    const tripFontScale = hasWingScale ? wingFontScale : resolveFontScale(settings.tripFontScale, 0.75, 1.40);
    const barFontScale = resolveFontScale(settings.barFontScale, 0.80, 1.30);
    const boostSpeedKmh = ZeewhoUtils.clamp(
      settings.boostSpeedKmh != null && isFinite(Number(settings.boostSpeedKmh))
        ? Number(settings.boostSpeedKmh)
        : 60,
      20,
      120
    );

    const rawSpeed = d.speed && d.speed.kmh != null && isFinite(d.speed.kmh) ? Number(d.speed.kmh) : 0;
    const hasPower = Boolean(d.battery && d.battery.powerW != null && isFinite(d.battery.powerW));
    const rawPower = hasPower ? Number(d.battery.powerW) : 0;
    const hasSoc = Boolean(d.battery && d.battery.soc != null && isFinite(d.battery.soc));
    const rawSoc = hasSoc ? Number(d.battery.soc) : 0;
    const bleOn = Boolean(d.device && d.device.bleConnected);
    const navActive = Boolean(d.nav && d.nav.active);
    const dt = ZeewhoUtils.clamp((d.time && d.time.dt) || 0.016, 0.001, 0.25);
    const now = (d.time && d.time.nowSec) || 0;

    const scaleMax = Math.max(40, (d.speed && d.speed.maxScaleKmh) || 100);
    const isFault = Boolean(d.drive && d.drive.isFault);
    const isCruise = Boolean(d.drive && d.drive.isCruise);
    const isLowSoc = hasSoc && d.battery.soc <= 20;
    const isRegen = hasPower && d.battery.powerW < -15;

    const rawGear = d.drive && d.drive.gear ? String(d.drive.gear).toUpperCase() : null;
    const isPark = Boolean(bleOn && rawGear === "P" && rawSpeed < 0.5);

    // 解析当前驾驶模式语义：sport（运动·烈焰红） / comfort（舒适·海湾蓝） / eco（经济·极光绿）
    const modeKey = resolveModeKey(driveStyle, d.drive && d.drive.mode, bleOn);

    // 加速特效连续触发强度：车速 >= boostSpeedKmh（起手 0.40 并在 +10 km/h 满额）或 功率 >= 3200W 均可触发；回充/P 档除外
    const speedBoost = rawSpeed >= boostSpeedKmh
      ? ZeewhoUtils.clamp(0.40 + ((rawSpeed - boostSpeedKmh) / 10) * 0.60, 0.40, 1)
      : 0;
    const powerBoost = hasPower ? ZeewhoUtils.clamp((rawPower - 3200) / 1400, 0, 1) : 0;
    const boostTarget = (!isRegen && !isPark) ? Math.max(speedBoost, powerBoost) : 0;
    const isFullBoost = boostTarget >= 0.70;
    const speedFlowFactor = ZeewhoUtils.clamp(
      Math.max(rawSpeed / Math.max(50, boostSpeedKmh + 15), hasPower ? (rawPower / 5600) : 0),
      0.45,
      1.35
    );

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
      state.nitroMix = boostTarget;
      const initRgb = targetPillarRgb(centerView, isPark, isRegen, isFullBoost, isLowSoc, hasPower, rawPower);
      state.pillarR = initRgb[0];
      state.pillarG = initRgb[1];
      state.pillarB = initRgb[2];
      const initPwrRgb = targetPowerTextRgb(hasPower, isRegen, rawPower);
      state.pwrColR = initPwrRgb[0];
      state.pwrColG = initPwrRgb[1];
      state.pwrColB = initPwrRgb[2];
      state.speedDisplayInt = Math.max(0, Math.round(rawSpeed));
      state.powerDisplayW = Math.round(rawPower);
      state.powerUseKw = resolvePowerUseKw(rawPower, powerUnit, false);
      state.rollers = {};
      state.symbols = {};
      state.powerHistory = [0, 220, 480, 620, 540, 420, 980, 1850, 2400, 1650, rawPower];
      state.histSampleTimer = 0;
      state.inited = true;
    } else {
      // 临界阻尼二阶弹簧追踪速度 / 功率 / SOC / P 档切换（C1 连续速度、零过冲、全帧率无条件稳定）
      const spStep = stepCriticallyDampedSpring(state.smoothSpeed, state.smoothSpeedVel || 0, rawSpeed, 15.5, dt);
      state.smoothSpeed = Math.max(0, spStep[0]);
      state.smoothSpeedVel = spStep[1];

      const pwStep = stepCriticallyDampedSpring(state.smoothPower, state.smoothPowerVel || 0, rawPower, 13.5, dt);
      state.smoothPower = pwStep[0];
      state.smoothPowerVel = pwStep[1];

      const socStep = stepCriticallyDampedSpring(state.smoothSoc, state.smoothSocVel || 0, rawSoc, 9.5, dt);
      state.smoothSoc = ZeewhoUtils.clamp(socStep[0], 0, 100);
      state.smoothSocVel = socStep[1];

      const pkStep = stepCriticallyDampedSpring(state.parkMix != null ? state.parkMix : (isPark ? 1 : 0), state.parkMixVel || 0, isPark ? 1 : 0, 13.0, dt);
      state.parkMix = ZeewhoUtils.clamp(pkStep[0], 0, 1);
      state.parkMixVel = pkStep[1];
      if (Math.abs(state.parkMix - (isPark ? 1 : 0)) < 0.002 && Math.abs(state.parkMixVel) < 0.01) {
        state.parkMix = isPark ? 1 : 0;
        state.parkMixVel = 0;
      }

      state.navMix = ZeewhoUtils.damp(state.navMix, navActive ? 1 : 0, 10, dt);
      state.nitroMix = ZeewhoUtils.damp(state.nitroMix, boostTarget, 7.5, dt);

      const tRgb = targetPillarRgb(centerView, isPark, isRegen, isFullBoost, isLowSoc, hasPower, state.smoothPower);
      state.pillarR = ZeewhoUtils.damp(state.pillarR, tRgb[0], 7, dt);
      state.pillarG = ZeewhoUtils.damp(state.pillarG, tRgb[1], 7, dt);
      state.pillarB = ZeewhoUtils.damp(state.pillarB, tRgb[2], 7, dt);

      const pRgb = targetPowerTextRgb(hasPower, isRegen, state.smoothPower);
      state.pwrColR = ZeewhoUtils.damp(state.pwrColR != null ? state.pwrColR : 255, pRgb[0], 11, dt);
      state.pwrColG = ZeewhoUtils.damp(state.pwrColG != null ? state.pwrColG : 255, pRgb[1], 11, dt);
      state.pwrColB = ZeewhoUtils.damp(state.pwrColB != null ? state.pwrColB : 255, pRgb[2], 11, dt);

      // 动态滞回整数车速：稳态巡航防传感器 .5 抖动，加减速时零延迟顺滑连续步进
      state.speedDisplayInt = applyHysteresisInt(
        state.speedDisplayInt != null ? state.speedDisplayInt : Math.round(state.smoothSpeed),
        state.smoothSpeed,
        rawSpeed,
        0.22,
        0.75,
        true
      );
      state.powerDisplayW = applyPowerDeadband(
        state.powerDisplayW != null ? state.powerDisplayW : Math.round(state.smoothPower),
        state.smoothPower,
        rawPower
      );
      state.powerUseKw = resolvePowerUseKw(state.smoothPower, powerUnit, Boolean(state.powerUseKw));
    }

    // 统一每帧只步进一次所有 3D 滚动数字滚轮与符号槽（避免导航分屏过渡期双重步进 dt）
    updateAllHudRollers(state, d, {
      dt: dt,
      bleOn: bleOn,
      hasSoc: hasSoc,
      hasPower: hasPower,
      isFault: isFault,
      isCruise: isCruise,
      isRegen: isRegen,
      isPark: isPark,
      rawGear: rawGear,
      powerUnit: powerUnit
    });
    const smoothPowerColor = `rgb(${Math.round(state.pwrColR)}, ${Math.round(state.pwrColG)}, ${Math.round(state.pwrColB)})`;

    // 实时功率曲线采样队列
    state.histSampleTimer += dt;
    if (state.histSampleTimer >= 0.12) {
      state.histSampleTimer = 0;
      state.powerHistory.push(hasPower ? state.smoothPower : 0);
      if (state.powerHistory.length > 64) state.powerHistory.shift();
    }

    const socRatio = ZeewhoUtils.clamp(state.smoothSoc / 100, 0, 1);
    const lowPulse = isLowSoc ? (0.46 + 0.54 * (0.5 + 0.5 * Math.sin(now * 7.5))) : 1.0;

    // 1. 纯黑 OLED 无框座舱基底（1:1 复刻原视频无卡片黑底）
    ctx.clear("#000000");

    // 2. 两侧对称全高流光氛围灯柱与内舞台安全边界
    const pillarMarginX = Math.round(ZeewhoUtils.clamp(safe.w * 0.032, 20 * u, 48 * u));
    const pillarW = Math.max(9, Math.round(14 * u));
    const stageGutter = showPowerWings
      ? (pillarMarginX + Math.round(pillarW * 0.5 + 20 * u))
      : Math.round(ZeewhoUtils.clamp(safe.w * 0.032, 20 * u, 44 * u));

    const stageX = safe.x + stageGutter;
    const stageRight = safe.right - stageGutter;
    const stageW = Math.max(240, stageRight - stageX);
    const stageMidX = stageX + stageW * 0.5;

    const topBarY = safe.y + Math.round(safe.h * 0.024);
    const topBarH = Math.round(ZeewhoUtils.clamp(safe.h * 0.106, 44 * u, 68 * u));
    const botLineY = showStatusBars ? (safe.y + Math.round(safe.h * 0.848)) : safe.bottom;
    const stageTop = showStatusBars ? (topBarY + topBarH + Math.round(4 * sy)) : (safe.y + Math.round(safe.h * 0.026));
    const stageH = Math.max(140, (showStatusBars ? botLineY : (safe.bottom - Math.round(safe.h * 0.026))) - stageTop);

    // 3. 底部模式氛围光晕 + 细密斜向碳纤网格纹理（关闭上下栏时直抵屏幕底缘，彻底无黑边）
    const showHudGlow = centerView === "智驾主仪表" && ambientGlow !== "关闭";
    if (showHudGlow) {
      const glowRgb = resolveAmbientGlowRgb(ambientGlow, modeKey, isFault, isLowSoc);
      drawBottomHorizonGlow(ctx, stageX, stageTop, stageW, botLineY - stageTop, stageMidX, botLineY, glowRgb, lowPulse, u);
    }

    // 4. 全电门氮气加速特效（宽域扩散至全屏左右边缘 + 强化透视高速流光速度感）
    if (centerView === "智驾主仪表" && nitroFx !== "关闭" && state.nitroMix > 0.03 && state.navMix < 0.85) {
      const fxAlpha = state.nitroMix * (1 - state.navMix * 0.85);
      const hudMidY = stageTop + stageH * 0.48;
      const fxClipX = safe.x + Math.round(6 * u);
      const fxClipW = Math.max(240, safe.w - Math.round(12 * u));
      const fxClipTop = showStatusBars ? topBarY : safe.y;
      ctx.save();
      ctx.clipRect(fxClipX, fxClipTop, fxClipW, botLineY - fxClipTop, 0);
      if (nitroFx.indexOf("Ultra") >= 0) {
        drawSu7UltraGoldenMatrix(ctx, stageMidX, hudMidY, fxClipW, stageH, now, fxAlpha, speedFlowFactor, u);
      } else {
        drawSu7WarpSpeedRays(ctx, stageMidX, hudMidY, fxClipW, stageH, now, fxAlpha, speedFlowFactor, u);
      }
      ctx.restore();
    }

    // 5. 主舞台中心内容（支持智驾主仪表 / 澎湃GT音乐 / 性能功率曲线，并在导航开启时无缝切换分屏）
    const nonNavAlpha = ZeewhoUtils.clamp(1 - state.navMix * 1.8, 0, 1);
    if (nonNavAlpha > 0.01) {
      ctx.save();
      ctx.setAlpha(nonNavAlpha);
      if (centerView === "澎湃GT音乐") {
        drawFramelessGtMusicStage(ctx, stageX, stageTop, stageW, stageH, d, state, {
          u: u,
          mediaTitle: mediaTitle,
          baseAlpha: nonNavAlpha
        });
      } else if (centerView === "性能功率曲线") {
        drawPowerTelemetryCurveStage(ctx, stageX, stageTop, stageW, stageH, d, state, {
          u: u,
          bleOn: bleOn,
          hasPower: hasPower,
          powerUnit: powerUnit,
          speedFontScale: speedFontScale,
          powerFontScale: powerFontScale,
          smoothPowerColor: smoothPowerColor,
          baseAlpha: nonNavAlpha
        });
      } else {
        drawSu7DrivingHudStage(ctx, stageX, stageTop, stageW, stageH, d, state, {
          u: u,
          bleOn: bleOn,
          hasSoc: hasSoc,
          hasPower: hasPower,
          socRatio: socRatio,
          isLowSoc: isLowSoc,
          isRegen: isRegen,
          isFault: isFault,
          isCruise: isCruise,
          isPark: isPark,
          parkMix: state.parkMix,
          rawGear: rawGear,
          modeKey: modeKey,
          powerUnit: powerUnit,
          smoothPowerColor: smoothPowerColor,
          lowPulse: lowPulse,
          speedFontScale: speedFontScale,
          powerFontScale: powerFontScale,
          tripFontScale: tripFontScale,
          compactNoBars: !showStatusBars,
          baseAlpha: nonNavAlpha
        });
      }
      ctx.restore();
    }

    // 导航激活态：左侧保留无框精简车速与无极功率条，右侧嵌入无缝高德地图视口
    if (navActive && state.navMix > 0.03) {
      drawNavSplitHudStage(ctx, stageX, stageTop, stageW, stageH, d, state, {
        u: u,
        navMix: state.navMix,
        bleOn: bleOn,
        hasSoc: hasSoc,
        hasPower: hasPower,
        socRatio: socRatio,
        isLowSoc: isLowSoc,
        isRegen: isRegen,
        isFault: isFault,
        isCruise: isCruise,
        rawGear: rawGear,
        modeKey: modeKey,
        powerUnit: powerUnit,
        smoothPowerColor: smoothPowerColor,
        lowPulse: lowPulse,
        speedFontScale: speedFontScale,
        powerFontScale: powerFontScale,
        tripFontScale: tripFontScale,
        compactNoBars: !showStatusBars,
        baseAlpha: state.navMix
      });
    }

    // 6. 顶部与底部状态栏（开启时绘制完整顶底栏；关闭时全画幅无上下黑边，并在非主仪表页提供轻量电量兼容浮标）
    const innerM = copyMetricsWithSafe(m, L.inset(safe, 0, stageGutter, 0, stageGutter));
    if (showStatusBars) {
      drawVideoTopStatusBar(ctx, stageX, topBarY, stageW, topBarH, d, state, {
        u: u,
        bleOn: bleOn,
        hasSoc: hasSoc,
        socRatio: socRatio,
        isLowSoc: isLowSoc,
        isPark: isPark,
        isFault: isFault,
        isCruise: isCruise,
        rawGear: rawGear,
        centerView: centerView,
        navActive: navActive,
        lowPulse: lowPulse,
        speedFontScale: speedFontScale,
        tripFontScale: tripFontScale,
        barFontScale: barFontScale
      });

      const reserveBadge = Boolean(m.showScreenInfo && !m.hostHandled);
      let badgeReserveW = 0;
      if (reserveBadge) {
        const infoFs = Math.max(10, Math.min(15, 12 * Math.max(0.8, u)));
        const infoLabel = m.pw + "×" + m.ph + " · " + m.aspectText;
        const infoTw = ctx.measureText(infoLabel, {
          size: infoFs, font: "din", weight: "bold", monoDigits: true
        }).width;
        badgeReserveW = Math.min(stageW * 0.38, infoTw + Math.max(18, 22 * u) + 12 * u);
      }

      const activeDockIdx = navActive ? 1 : (centerView === "澎湃GT音乐" ? 3 : 2);
      drawVideoBottomDockBar(ctx, stageX, botLineY, stageW, safe.bottom - botLineY, d, state, {
        u: u,
        bleOn: bleOn,
        isFault: isFault,
        isCruise: isCruise,
        modeKey: modeKey,
        activeDockIdx: activeDockIdx,
        badgeReserveW: badgeReserveW,
        tripFontScale: tripFontScale,
        barFontScale: barFontScale
      });
    } else if (!navActive && centerView !== "智驾主仪表") {
      // GT 音乐 / 性能功率曲线在隐藏上下栏时，左上角轻量保留电量+续航，右上角轻量保留车速
      drawCompactFloatingBatteryStrip(ctx, stageX + 6 * u, safe.y + 18 * u, Math.min(220 * u, stageW * 0.42), u, d, state, {
        hasSoc: hasSoc,
        socRatio: socRatio,
        isLowSoc: isLowSoc,
        lowPulse: lowPulse,
        baseAlpha: 1
      });
      if (centerView === "澎湃GT音乐") {
        const gTxt = isFault ? "!" : (rawGear || (bleOn ? "D" : "G"));
        const tailStr = ` km/h · ${gTxt}`;
        const spdStyle = {
          size: Math.max(14, Math.round(19 * u)),
          weight: "bold",
          align: "right",
          baseline: "middle",
          color: "#FFFFFF",
          monoDigits: true
        };
        const tailW = ctx.measureText(tailStr, spdStyle).width;
        ctx.drawText(tailStr, stageX + stageW - 6 * u, safe.y + 20 * u, spdStyle);
        drawRollingNumber(ctx, state.rollers.mainSpeed, stageX + stageW - 6 * u - tailW, safe.y + 20 * u, spdStyle, {
          stretchX: 1,
          align: "right",
          baseAlpha: 1
        });
      }
    }

    // 8. 绘制外侧左右对称全高流光氛围灯柱（关闭上下栏时顺势拉满至全屏高度）
    if (showPowerWings) {
      const pillarTop = safe.y + Math.round(safe.h * (showStatusBars ? 0.135 : 0.055));
      const pillarH = Math.max(100, Math.round(safe.h * (showStatusBars ? 0.725 : 0.890)));
      const pRgb = [Math.round(state.pillarR), Math.round(state.pillarG), Math.round(state.pillarB)];
      drawOuterAmbientPillar(ctx, safe.x + pillarMarginX, pillarTop, pillarW, pillarH, pRgb, u);
      drawOuterAmbientPillar(ctx, safe.right - pillarMarginX, pillarTop, pillarW, pillarH, pRgb, u);
    }

    // 9. 屏幕分辨率比例角标（开启时对齐内舞台右下角，零遮挡）
    L.drawScreenInfo(ctx, innerM, { margin: Math.round(8 * u) });
  }
});

// ============================================================================
// 1. 外侧流光氛围灯柱 & 底部模式碳纤光晕 & 氮气特效
// ============================================================================

function drawOuterAmbientPillar(ctx, cx, y, w, h, rgb, u) {
  const r = w * 0.5;
  const x = cx - r;
  const colOuter = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.24)`;
  const colHalo = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.36)`;
  const colBody = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
  const coreR = Math.min(255, Math.round(rgb[0] * 0.42 + 148));
  const coreG = Math.min(255, Math.round(rgb[1] * 0.42 + 148));
  const coreB = Math.min(255, Math.round(rgb[2] * 0.42 + 148));
  const colCore = `rgba(${coreR}, ${coreG}, ${coreB}, 0.94)`;

  // 多层柔光漫反射光晕
  ctx.drawRadialGlow(cx, y + h * 0.5, h * 0.54, colOuter, "rgba(0,0,0,0)");
  ctx.fillRect(cx - w * 1.35, y - 4 * u, w * 2.7, h + 8 * u, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.10)`, w * 1.35);
  ctx.fillRect(cx - w * 0.85, y - 2 * u, w * 1.7, h + 4 * u, colHalo, w * 0.85);

  // 主体高饱和流光灯管
  ctx.save();
  ctx.setShadow(18 * u, colBody, 0, 0);
  ctx.fillRect(x, y, w, h, colBody, r);
  ctx.clearShadow();
  ctx.restore();

  // 中轴高光导光灯芯（呈现原视频圆润立体亚克力导光柱质感）
  const innerW = Math.max(3.5, w * 0.46);
  const insetY = Math.max(3, 4 * u);
  ctx.fillRect(cx - innerW * 0.5, y + insetY, innerW, h - insetY * 2, colCore, innerW * 0.5);
}

function drawBottomHorizonGlow(ctx, stageX, stageTop, stageW, stageH, midX, botLineY, rgb, pulse, u) {
  ctx.save();
  ctx.clipRect(stageX, stageTop, stageW, botLineY - stageTop, 0);

  // 椭圆形地平线径向柔光
  const glowR = Math.max(120, Math.min(stageW * 0.34, stageH * 0.64));
  ctx.save();
  ctx.translate(midX, botLineY + 12 * u);
  ctx.scale(1.68, 0.72);
  ctx.drawRadialGlow(
    0,
    0,
    glowR,
    `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(0.76 * pulse).toFixed(3)})`,
    "rgba(0, 0, 0, 0)"
  );
  ctx.restore();

  // 细密斜向碳纤维编织纹理（仅在底部光晕区域极低透明度浮现，复刻原视频 frame_03 质感）
  const meshW = glowR * 2.6;
  const meshH = glowR * 0.75;
  const meshTop = botLineY - meshH;
  ctx.save();
  ctx.clipRect(midX - meshW * 0.5, meshTop, meshW, meshH, 0);
  const step = Math.max(6, Math.round(8 * u));
  for (let ox = -meshH; ox < meshW + meshH; ox += step) {
    const x1 = midX - meshW * 0.5 + ox;
    const distNorm = Math.abs((x1 + meshH * 0.5) - midX) / (meshW * 0.5);
    if (distNorm > 0.95) continue;
    const lineAlpha = 0.055 * (1 - distNorm * distNorm);
    ctx.drawLine(
      x1,
      botLineY,
      x1 + meshH * 0.85,
      meshTop,
      `rgba(255, 255, 255, ${lineAlpha.toFixed(3)})`,
      1
    );
  }
  ctx.restore();

  ctx.restore();
}

function drawSu7UltraGoldenMatrix(ctx, cx, cy, fxW, stageH, now, alpha, speedFactor, u) {
  // 宽域 SU7 Ultra 黄金点阵 + 透视放射高速拖尾流光线（横向铺满全屏左右边缘，强烈速度推进感）
  const stepX = Math.max(20, Math.round(27 * u));
  const stepY = Math.max(18, Math.round(23 * u));
  const maxRx = fxW * 0.52;
  const maxRy = Math.max(stageH * 0.62, 235 * u);
  const cols = Math.floor(maxRx / stepX);
  const rows = Math.floor(maxRy / stepY);
  const spd = ZeewhoUtils.clamp(speedFactor || 1, 0.4, 1.4);

  ctx.save();

  // 底层：36 道宽域径向高速流光速度线（向外拉伸疾驰，直接营造贴地飞行速度感）
  const streakCount = 36;
  for (let i = 0; i < streakCount; i++) {
    const angle = (i / streakCount) * Math.PI * 2 + 0.06;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    // 强化横向水平象限射线，让速度感大幅向屏幕左右扩散
    const horizBias = 0.55 + 0.45 * Math.abs(cosA);
    const seed = ((i * 53 + 11) % 23) / 23;
    const phase = (now * (1.55 + seed * 0.95) * (0.75 + 0.45 * spd) + seed) % 1;
    const rNorm0 = ZeewhoUtils.lerp(0.28, 0.84, Math.pow(phase, 1.25));
    const lenNorm = (0.10 + 0.24 * Math.pow(phase, 1.15)) * (0.75 + 0.40 * spd);
    const rNorm1 = Math.min(1.06, rNorm0 + lenNorm);
    if (rNorm1 <= rNorm0 + 0.02) continue;

    const x0 = cx + cosA * maxRx * rNorm0;
    const y0 = cy + sinA * maxRy * rNorm0 * 0.92;
    const x1 = cx + cosA * maxRx * rNorm1;
    const y1 = cy + sinA * maxRy * rNorm1 * 0.92;

    // 避让左右翼核心文字水平带，柔化亮度不抢读数
    const midNy = Math.abs((y0 + y1) * 0.5 - cy) / Math.max(1, maxRy);
    const midNx = Math.abs((x0 + x1) * 0.5 - cx) / Math.max(1, maxRx);
    const wingSoft = (midNy < 0.34 && midNx > 0.36 && midNx < 0.86) ? 0.30 : 1.0;

    const sFade = Math.sin(phase * Math.PI) * alpha * horizBias * wingSoft;
    if (sFade < 0.03) continue;

    const lw = (1.1 + phase * 2.1) * u;
    ctx.drawLine(
      x0,
      y0,
      x1,
      y1,
      i % 3 === 0
        ? `rgba(255, 228, 138, ${(sFade * 0.66).toFixed(3)})`
        : `rgba(255, 152, 24, ${(sFade * 0.58).toFixed(3)})`,
      lw,
      "round"
    );
  }

  // 上层：全宽透视脉冲黄金点阵（越靠外侧彗星尾迹越长，动感外冲）
  for (let r = -rows; r <= rows; r++) {
    for (let c = -cols; c <= cols; c++) {
      const dx = c * stepX;
      const dy = r * stepY;
      const nx = dx / Math.max(1, maxRx);
      const ny = dy / Math.max(1, maxRy);
      const radSq = nx * nx + ny * ny;
      if (radSq > 1.04 || radSq < 0.095) continue;

      const dist = Math.sqrt(radSq);
      const wave = 0.52 + 0.48 * Math.sin(dist * 8.6 - now * (9.5 + 3.5 * spd));
      const edgeFade = ZeewhoUtils.smoothstep(1.06 - dist);
      // 保护中央巨幅车速与刻度数字净空区
      const centerClear = ZeewhoUtils.smoothstep((dist - 0.27) / 0.20);
      // 左右翼数字水平带柔化亮度保障读数清晰
      const wingBandDamp = (Math.abs(ny) < 0.28 && Math.abs(nx) > 0.38 && Math.abs(nx) < 0.84) ? 0.42 : 1.0;
      const a = alpha * edgeFade * centerClear * wingBandDamp * (0.28 + 0.58 * wave);
      if (a < 0.035) continue;

      const px = cx + dx;
      const py = cy + dy;
      const dotR = (2.1 + 1.9 * wave) * u * (0.85 + 0.35 * dist);

      // 透视速度拉伸彗星尾迹：越靠近左右外沿拖尾越长越凌厉
      const stretch = (8.5 + 18.0 * Math.pow(dist, 1.55)) * (0.75 + 0.40 * spd) * u;
      const tailX = px + nx * stretch;
      const tailY = py + ny * stretch * 0.62;
      ctx.drawLine(
        px,
        py,
        tailX,
        tailY,
        `rgba(255, 148, 14, ${(a * 0.72).toFixed(3)})`,
        dotR * 1.55,
        "round"
      );
      ctx.fillCircle(px, py, dotR, `rgba(255, 228, 122, ${Math.min(0.95, a * 1.0).toFixed(3)})`);
    }
  }
  ctx.restore();
}

function drawSu7WarpSpeedRays(ctx, cx, cy, fxW, stageH, now, alpha, speedFactor, u) {
  // 宽域 SU7 双层星芒放射高速流光线（直达左右边缘 + 强烈透视疾驰速度感）
  const rayCount = 56;
  const maxRx = fxW * 0.53;
  const maxRy = Math.max(stageH * 0.62, 235 * u);
  const spd = ZeewhoUtils.clamp(speedFactor || 1, 0.4, 1.4);

  ctx.save();
  for (let i = 0; i < rayCount; i++) {
    const angle = (i / rayCount) * Math.PI * 2 + 0.05;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const seed = ((i * 73 + 17) % 29) / 29;
    const isOuterLayer = i % 2 === 0;
    const phase = (now * (isOuterLayer ? 1.75 : 1.25 + seed * 0.85) * (0.75 + 0.45 * spd) + seed) % 1;

    const rNorm0 = ZeewhoUtils.lerp(0.27, 0.82, Math.pow(phase, 1.3));
    const lenNorm = (isOuterLayer ? 0.14 : 0.09) + 0.24 * Math.pow(phase, 1.15);
    const rNorm1 = Math.min(1.06, rNorm0 + lenNorm * (0.78 + 0.35 * spd));
    if (rNorm1 <= rNorm0 + 0.02) continue;

    const x0 = cx + cosA * maxRx * rNorm0;
    const y0 = cy + sinA * maxRy * rNorm0 * 0.90;
    const x1 = cx + cosA * maxRx * rNorm1;
    const y1 = cy + sinA * maxRy * rNorm1 * 0.90;

    const midNy = Math.abs((y0 + y1) * 0.5 - cy) / Math.max(1, maxRy);
    const midNx = Math.abs((x0 + x1) * 0.5 - cx) / Math.max(1, maxRx);
    const wingSoft = (midNy < 0.34 && midNx > 0.36 && midNx < 0.86) ? 0.28 : 1.0;

    const horizBoost = 0.62 + 0.38 * Math.abs(cosA);
    const fade = Math.sin(phase * Math.PI) * alpha * horizBoost * wingSoft;
    if (fade < 0.035) continue;

    let col;
    if (i % 4 === 0) {
      col = `rgba(116, 212, 255, ${(fade * 0.86).toFixed(3)})`;
    } else if (i % 4 === 2) {
      col = `rgba(196, 132, 255, ${(fade * 0.72).toFixed(3)})`;
    } else {
      col = `rgba(245, 250, 255, ${(fade * 0.78).toFixed(3)})`;
    }
    ctx.drawLine(
      x0,
      y0,
      x1,
      y1,
      col,
      (1.1 + phase * (isOuterLayer ? 2.2 : 1.5)) * u,
      "round"
    );
  }
  ctx.restore();
}

// ============================================================================
// 2. 原视频 1:1 顶部状态眉栏
// ============================================================================

function drawVideoTopStatusBar(ctx, x, y, w, h, d, state, cfg) {
  const baseTScale = Math.min(cfg.u, w / 800);
  const tScale = Math.min(baseTScale * (cfg.barFontScale || 1), w / 720, (h / 52) * 1.12);
  const midY = y + h * 0.43;

  // --- 左侧：[蓄电池图标] + SOC 百分比 + 预计续航 + 加粗绿色圆角 SOC 进度条 + 自动远近光/示廓灯 + TCS / ABS ---
  let curX = x + 4 * tScale;
  const batStartX = curX;

  const batCol = cfg.isLowSoc ? "#FF453A" : "#F8FAFC";
  drawCarBatteryOutlineIcon(ctx, curX + 10 * tScale, midY, tScale * 1.15, batCol);
  curX += 27 * tScale;

  const socStyle = {
    size: Math.max(14.5, Math.round(21.5 * tScale)),
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: cfg.isLowSoc ? "#FF453A" : "#FFFFFF",
    monoDigits: true
  };
  const socNumW = drawRollingNumber(ctx, state.rollers.soc, curX, midY, socStyle, {
    stretchX: 1,
    align: "left",
    fallbackText: "--",
    baseAlpha: 1
  });
  curX += socNumW;
  ctx.drawText("%", curX, midY, socStyle);
  curX += ctx.measureText("%", socStyle).width + 9 * tScale;

  const rangeBoost = ZeewhoUtils.clamp(0.70 + 0.30 * (cfg.tripFontScale || 1), 0.88, 1.16);
  const rangeStyle = {
    size: Math.max(15, Math.round(22.5 * tScale * rangeBoost)),
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: cfg.isLowSoc ? "#FF6B6B" : "#E6F4FF",
    monoDigits: true
  };
  const rangeNumW = drawRollingNumber(ctx, state.rollers.range, curX, midY, rangeStyle, {
    stretchX: 1,
    align: "left",
    fallbackText: "--",
    baseAlpha: 1
  });
  curX += rangeNumW;
  ctx.drawText("km", curX, midY, rangeStyle);
  curX += ctx.measureText("km", rangeStyle).width;

  // 蓄电池+电量+续航正下方的加粗翠绿圆角电量进度条
  const socBarW = Math.max(96 * tScale, curX - batStartX);
  const socBarH = Math.max(4, 5.8 * tScale);
  const socBarY = midY + 15 * tScale;
  ctx.fillRect(batStartX, socBarY, socBarW, socBarH, "rgba(255, 255, 255, 0.22)", socBarH * 0.5);
  if (cfg.hasSoc && cfg.socRatio > 0.01) {
    const socCol = cfg.isLowSoc ? "#FF453A" : "#3CE669";
    ctx.save();
    ctx.setAlpha(cfg.lowPulse);
    ctx.fillRect(batStartX, socBarY, Math.max(socBarH, socBarW * cfg.socRatio), socBarH, socCol, socBarH * 0.5);
    ctx.restore();
  }

  curX = batStartX + socBarW + 15 * tScale;

  // 绿色自动大灯 (A) 图标 + 绿色双侧示廓灯图标
  const lampCol = cfg.bleOn ? "#3CE669" : "rgba(255, 255, 255, 0.30)";
  if (!cfg.isPark) {
    drawAutoBeamLampIcon(ctx, curX + 9 * tScale, midY + 1 * tScale, tScale * 1.12, lampCol);
    curX += 24 * tScale;
  }
  drawPositionLampIcon(ctx, curX + 11 * tScale, midY + 1 * tScale, tScale * 1.12, lampCol);
  curX += 28 * tScale;

  // TCS ON/OFF 与 ABS ON 高对比双层微标（放大字号保障实车可读性）
  const tcsOff = cfg.isPark || cfg.isFault;
  if (cfg.bleOn) {
    curX += drawVideoStackedTag(
      ctx,
      curX,
      midY + 1 * tScale,
      "TCS",
      tcsOff ? "OFF" : "ON",
      tScale,
      tcsOff ? "#FF453A" : "#F8FAFC"
    ) + 6 * tScale;
    curX += drawVideoStackedTag(ctx, curX, midY + 1 * tScale, "ABS", "ON", tScale, "#F8FAFC") + 8 * tScale;
  } else {
    curX += drawVideoStackedTag(ctx, curX, midY + 1 * tScale, "TCS", "--", tScale, "rgba(255,255,255,0.40)") + 6 * tScale;
    curX += drawVideoStackedTag(ctx, curX, midY + 1 * tScale, "ABS", "--", tScale, "rgba(255,255,255,0.40)") + 8 * tScale;
  }

  // 低电量告警醒目红标（保留安全边距不撞中央标签）
  if (cfg.isLowSoc && curX + 44 * tScale < x + w * 0.42) {
    const lowText = "低电";
    const lowStyle = {
      size: Math.max(10.5, Math.round(12.5 * tScale)),
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: "#FFFFFF"
    };
    const pillW = ctx.measureText(lowText, lowStyle).width + 14 * tScale;
    const pillH = Math.max(19, 22 * tScale);
    ctx.save();
    ctx.setAlpha(cfg.lowPulse);
    ctx.fillRect(curX, midY - pillH * 0.5, pillW, pillH, "#E5252A", 5 * tScale);
    ctx.drawText(lowText, curX + pillW * 0.5, midY, lowStyle);
    ctx.restore();
  }

  // --- 正中央：READY / CRUISE / FAULT / GPS（GT 音乐视图下常驻醒目车速+档位保障安全） ---
  if (cfg.centerView === "澎湃GT音乐" && !cfg.navActive) {
    const gearTxt = cfg.isFault ? "!" : (cfg.rawGear || (cfg.bleOn ? "D" : "G"));
    const suffixTxt = ` km/h · ${gearTxt}`;
    const hudScale = ZeewhoUtils.clamp(0.70 + 0.30 * (cfg.speedFontScale || 1), 0.88, 1.16);
    const hudStyle = {
      size: Math.max(15, Math.round(20.5 * tScale * hudScale)),
      weight: "bold",
      align: "left",
      baseline: "middle",
      color: "#FFFFFF",
      monoDigits: true
    };
    const spdW = measureRollingWidth(ctx, state.rollers.mainSpeed, hudStyle, 1);
    const suffixW = ctx.measureText(suffixTxt, hudStyle).width;
    const totalW = spdW + suffixW;
    const pillW = totalW + 24 * tScale;
    const pillH = Math.max(26, 32 * tScale);
    const startX = x + w * 0.5 - totalW * 0.5;
    ctx.fillRect(x + w * 0.5 - pillW * 0.5, midY - pillH * 0.5 + 1 * tScale, pillW, pillH, "rgba(255, 255, 255, 0.12)", pillH * 0.5);
    ctx.strokeRect(x + w * 0.5 - pillW * 0.5, midY - pillH * 0.5 + 1 * tScale, pillW, pillH, "rgba(255, 255, 255, 0.24)", 1, pillH * 0.5);
    drawRollingNumber(ctx, state.rollers.mainSpeed, startX, midY + 1 * tScale, hudStyle, {
      stretchX: 1,
      align: "left",
      baseAlpha: 1
    });
    ctx.drawText(suffixTxt, startX + spdW, midY + 1 * tScale, hudStyle);
  } else if (!cfg.isPark) {
    let centerTag = "READY";
    let centerCol = "#3CE669";
    if (cfg.isFault) {
      centerTag = "FAULT";
      centerCol = "#FF453A";
    } else if (cfg.isCruise) {
      centerTag = "CRUISE";
      centerCol = "#38BDF8";
    } else if (!cfg.bleOn) {
      centerTag = "GPS";
      centerCol = "#47A6FF";
    }
    ctx.drawText(centerTag, x + w * 0.5, midY + 1 * tScale, {
      size: Math.max(15, Math.round(21 * tScale)),
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: centerCol,
      kern: 1.4 * tScale
    });
  }

  // --- 右侧：[手机电量(可选)] + [蓝色蓝牙音符] + [白色卫星雷达] + [4格信号] + 32° + 14:28 ---
  let rightX = x + w - 4 * tScale;
  const clockStyle = {
    size: Math.max(15, Math.round(21.5 * tScale)),
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: "#FFFFFF",
    monoDigits: true
  };
  if (state.rollers.clockH && state.rollers.clockH.valid && state.rollers.clockM && state.rollers.clockM.valid) {
    const mW = drawRollingNumber(ctx, state.rollers.clockM, rightX, midY + 1 * tScale, clockStyle, {
      stretchX: 1,
      align: "right",
      baseAlpha: 1
    });
    const colonW = ctx.measureText(":", clockStyle).width;
    ctx.drawText(":", rightX - mW, midY + 1 * tScale, clockStyle);
    const hW = drawRollingNumber(ctx, state.rollers.clockH, rightX - mW - colonW, midY + 1 * tScale, clockStyle, {
      stretchX: 1,
      align: "right",
      baseAlpha: 1
    });
    rightX -= (mW + colonW + hW) + 14 * tScale;
  } else {
    const clockStr = (d.time && d.time.hhmm) || "--:--";
    ctx.drawText(clockStr, rightX, midY + 1 * tScale, clockStyle);
    rightX -= ctx.measureText(clockStr, clockStyle).width + 14 * tScale;
  }

  const tempStyle = {
    size: Math.max(14.5, Math.round(20 * tScale)),
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: "#F8FAFC",
    monoDigits: true
  };
  const degW = ctx.measureText("°", tempStyle).width;
  ctx.drawText("°", rightX, midY + 1 * tScale, tempStyle);
  const tempNumW = drawRollingNumber(ctx, state.rollers.batTemp, rightX - degW, midY + 1 * tScale, tempStyle, {
    stretchX: 1,
    align: "right",
    fallbackText: "--",
    baseAlpha: 1
  });
  rightX -= (degW + tempNumW) + 14 * tScale;

  const gpsFix = Boolean((d.gps && d.gps.hasFix) || (d.speed && d.speed.source === "gps"));
  const sigCount = cfg.bleOn ? 4 : (gpsFix ? 3 : 1);
  drawVideoSignalBars(ctx, rightX - 16 * tScale, midY + 8 * tScale, tScale * 1.12, sigCount);
  rightX -= 25 * tScale;

  drawSatelliteDishIcon(ctx, rightX - 8 * tScale, midY + 1 * tScale, tScale * 1.12, gpsFix ? "#F1F5F9" : "rgba(255,255,255,0.34)");
  rightX -= 24 * tScale;

  drawBluetoothNoteIcon(ctx, rightX - 8 * tScale, midY + 1 * tScale, tScale * 1.12, cfg.bleOn ? "#3898FF" : "rgba(255,255,255,0.30)");
  rightX -= 24 * tScale;

  // 宽度充裕时轻量展示手机电量（极简竖向手机电芯图标，绝不与左电车电量混淆）
  const phoneBat = d.device && d.device.phoneBatteryPct != null && isFinite(d.device.phoneBatteryPct)
    ? ZeewhoUtils.clamp(Math.round(d.device.phoneBatteryPct), 0, 100)
    : null;
  if (phoneBat != null && rightX - 46 * tScale > x + w * 0.60) {
    const pCol = phoneBat <= 20 ? "#FF453A" : "rgba(218, 228, 240, 0.88)";
    const pbStyle = {
      size: Math.max(11, Math.round(13.5 * tScale)),
      weight: "semibold",
      align: "right",
      baseline: "middle",
      color: pCol,
      monoDigits: true
    };
    const pctW = ctx.measureText("%", pbStyle).width;
    ctx.drawText("%", rightX, midY + 1.5 * tScale, pbStyle);
    const pbNumW = drawRollingNumber(ctx, state.rollers.phoneBat, rightX - pctW, midY + 1.5 * tScale, pbStyle, {
      stretchX: 1,
      align: "right",
      baseAlpha: 1
    });
    drawMiniPhoneBatteryIcon(ctx, rightX - (pctW + pbNumW) - 9 * tScale, midY + 1 * tScale, tScale, phoneBat / 100, pCol);
  }
}

// ============================================================================
// 3. 原视频 1:1 智驾主仪表视图（SU7 翻转屏三列无框架构）
// ============================================================================

function drawSu7DrivingHudStage(ctx, stageX, stageTop, stageW, stageH, d, state, cfg) {
  const cScale = Math.min(stageH / 425, stageW / 860);
  const midX = stageX + stageW * 0.5;
  const midY = stageTop + stageH * (cfg.compactNoBars ? 0.50 : 0.475);

  // --- 中央：宽体几何巨幅时速（临界阻尼 3D 滚动数字滚轮，并与 P 档顺滑交叉过渡） + 左右对称内弯弧形滚动速度标尺 ---
  const spdSc = cfg.speedFontScale || 1;
  const baseAlpha = cfg.baseAlpha != null ? cfg.baseAlpha : 1;
  const parkMix = cfg.parkMix != null ? cfg.parkMix : (cfg.isPark ? 1 : 0);

  if (parkMix > 0.005) {
    const pAlpha = baseAlpha * parkMix;
    const pScale = 0.86 + 0.14 * parkMix;
    const pShiftY = -(1 - parkMix) * 28 * cScale;
    ctx.save();
    ctx.setAlpha(pAlpha);
    ctx.setShadow(14 * cScale, "rgba(0, 0, 0, 0.90)", 0, 2 * cScale);
    ctx.translate(midX, midY + 2 * cScale + pShiftY);
    ctx.scale(pScale, pScale);
    drawWideText(ctx, "P", 0, 0, 1.12, {
      size: Math.round(132 * cScale * spdSc),
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: "#FFFFFF",
      monoDigits: true,
      maxWidth: 196 * cScale
    });
    ctx.clearShadow();
    ctx.restore();
  }

  if (parkMix < 0.995) {
    const driveAlpha = baseAlpha * (1 - parkMix);
    const sShiftY = parkMix * 28 * cScale;
    ctx.save();
    if (parkMix > 0.005) ctx.setAlpha(driveAlpha);
    ctx.setShadow(16 * cScale, "rgba(0, 0, 0, 0.92)", 0, 2 * cScale);
    drawRollingNumber(ctx, state.rollers.mainSpeed, midX, midY - 10 * cScale + sShiftY, {
      size: Math.round(138 * cScale * spdSc),
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: "#FFFFFF",
      monoDigits: true
    }, {
      stretchX: 1.12,
      align: "center",
      maxWidth: 202 * cScale,
      baseAlpha: driveAlpha,
      alwaysPerDigit: true,
      clipHalfFactor: 0.54
    });
    ctx.clearShadow();

    ctx.drawText("km/h", midX, midY + Math.round((62 + 14 * spdSc) * cScale) + sShiftY * 0.45, {
      size: Math.max(13.5, Math.round(20 * cScale * (0.72 + 0.28 * spdSc))),
      weight: "semibold",
      align: "center",
      baseline: "middle",
      color: "rgba(235, 242, 250, 0.92)"
    });
    ctx.restore();
  }

  // 关闭上下栏时，若任一轮胎胎压异常则在中下区浮出红警胶囊，保障行车安全不丢告警
  if (cfg.compactNoBars) {
    const fBar = d.tire && d.tire.frontBar != null && isFinite(d.tire.frontBar) ? Number(d.tire.frontBar) : null;
    const rBar = d.tire && d.tire.rearBar != null && isFinite(d.tire.rearBar) ? Number(d.tire.rearBar) : null;
    const fWarn = fBar != null && (fBar < 1.8 || fBar > 3.2);
    const rWarn = rBar != null && (rBar < 1.8 || rBar > 3.2);
    if (fWarn || rWarn) {
      const parts = [];
      if (fWarn) parts.push(`前胎 ${fBar.toFixed(1)}bar`);
      if (rWarn) parts.push(`后胎 ${rBar.toFixed(1)}bar`);
      const warnTxt = parts.join(" · ");
      const warnStyle = {
        size: Math.max(12, Math.round(15.5 * cScale)),
        weight: "bold",
        align: "center",
        baseline: "middle",
        color: "#FFFFFF",
        monoDigits: true
      };
      const ww = ctx.measureText(warnTxt, warnStyle).width + 20 * cScale;
      const wh = Math.max(22, Math.round(27 * cScale));
      const wy = midY + Math.round((102 + 14 * spdSc) * cScale);
      ctx.fillRect(midX - ww * 0.5, wy - wh * 0.5, ww, wh, "rgba(229, 37, 42, 0.88)", wh * 0.5);
      ctx.drawText(warnTxt, midX, wy, warnStyle);
    }
  }

  // 经济模式（frame_04）自动收起两侧弧形标尺呈现极简视界；运动/舒适模式展开双侧滚动速度带
  if (cfg.modeKey !== "eco") {
    const pointerCol = cfg.isFault
      ? "#FF453A"
      : (cfg.modeKey === "sport" || cfg.isPark ? "#FF3B30" : "#FFFFFF");
    drawScrollingSpeedBrackets(ctx, midX, midY, cScale, cfg.isPark ? 0 : state.smoothSpeed, pointerCol);
  }

  // --- 左翼无框模块：本次里程 km + 水平圆角进度条 + 用时 h min + 电池电压 ---
  const leftAvailRight = midX - Math.round(190 * cScale);
  const leftMinX = stageX + Math.round(8 * cScale);
  const wingW = Math.round(ZeewhoUtils.clamp(leftAvailRight - leftMinX, 126 * cScale, 224 * cScale));
  const leftX = Math.max(leftMinX, leftAvailRight - wingW);
  drawFramelessLeftTripWing(ctx, leftX, midY, wingW, cScale, d, state, cfg);

  // --- 右翼无框模块：(D) 圆环档位徽章 + 66% 零点双向无极水平功率条（正向左增 / 回充右增） ---
  const gearCx = midX + Math.round(202 * cScale);
  const gearR = Math.max(13.5, 20.5 * cScale);
  const rightBarX = gearCx + Math.round(gearR + 14 * cScale);
  const rightMaxRight = stageX + stageW - Math.round(8 * cScale);
  const rightBarW = Math.min(wingW, Math.max(106 * cScale, rightMaxRight - rightBarX));
  drawFramelessRightPowerWing(ctx, gearCx, gearR, rightBarX, midY, rightBarW, cScale, d, state, cfg);
}

function drawScrollingSpeedBrackets(ctx, midX, midY, sc, speedVal, pointerCol) {
  // 左右对称大半径内弯圆弧 ( | 与 | )
  const vertexOffset = 172 * sc;
  const arcR = 320 * sc;
  const halfAngle = 23.5;

  // 左外弧 `(`：圆心在右侧 midX + (arcR - vertexOffset)
  const leftArcCx = midX + (arcR - vertexOffset);
  ctx.drawArc(leftArcCx, midY, arcR, 180 - halfAngle, 180 + halfAngle, "rgba(248, 250, 252, 0.94)", Math.max(1.8, 2.8 * sc), "round");

  // 右外弧 `)`：圆心在左侧 midX - (arcR - vertexOffset)
  const rightArcCx = midX - (arcR - vertexOffset);
  ctx.drawArc(rightArcCx, midY, arcR, -halfAngle, halfAngle, "rgba(248, 250, 252, 0.94)", Math.max(1.8, 2.8 * sc), "round");

  // 内侧垂直滚动速度带（每 1 km/h 一格短刻度，每 10 km/h 一格长刻度并在外弧与刻度之间标注数字）
  const pxPerKmh = 7.8 * sc;
  const maxHalfSpan = 104 * sc;
  const numMaxHalfSpan = 86 * sc;
  const baseKmh = Math.floor(speedVal);
  const minK = baseKmh - 14;
  const maxK = baseKmh + 14;

  const tickInnerOff = 112 * sc;
  const minorOuterOff = 121 * sc;
  const majorOuterOff = 128 * sc;
  const numOff = 145 * sc;

  for (let k = minK; k <= maxK; k++) {
    const dy = (speedVal - k) * pxPerKmh;
    if (Math.abs(dy) > maxHalfSpan) continue;

    const ty = midY + dy;
    const norm = Math.abs(dy) / maxHalfSpan;
    const fade = ZeewhoUtils.clamp(1 - Math.pow(norm, 2.3), 0.24, 1);
    const isMajor = ((k % 10) + 10) % 10 === 0;
    const isFive = !isMajor && ((k % 5) + 5) % 5 === 0;
    const outerOff = isMajor ? majorOuterOff : (isFive ? minorOuterOff + 3 * sc : minorOuterOff);
    const lw = (isMajor ? 2.4 : (isFive ? 1.75 : 1.45)) * sc;
    const col = `rgba(241, 245, 249, ${(fade * (isMajor ? 0.98 : (isFive ? 0.86 : 0.72))).toFixed(3)})`;

    // 左侧水平刻度线与整十数字
    ctx.drawLine(midX - outerOff, ty, midX - tickInnerOff, ty, col, lw, "butt");
    // 右侧镜像水平刻度线
    ctx.drawLine(midX + tickInnerOff, ty, midX + outerOff, ty, col, lw, "butt");

    if (isMajor && k >= 0 && Math.abs(dy) <= numMaxHalfSpan) {
      const numNorm = Math.abs(dy) / numMaxHalfSpan;
      const numFade = ZeewhoUtils.clamp(1 - Math.pow(numNorm, 2.5), 0.30, 1);
      const labelStyle = {
        size: Math.max(11.5, Math.round(15.5 * sc)),
        weight: "bold",
        align: "center",
        baseline: "middle",
        color: `rgba(255, 255, 255, ${(numFade * 0.96).toFixed(3)})`,
        monoDigits: true
      };
      ctx.drawText(String(k), midX - numOff, ty, labelStyle);
      ctx.drawText(String(k), midX + numOff, ty, labelStyle);
    }
  }

  // 正中水平切线指针（从外弯弧贯穿数字区切入刻度梯，内端配精巧三角标头提升瞬间锁定感）
  const ptrOuter = vertexOffset - 1 * sc;
  const ptrInner = tickInnerOff - 4 * sc;
  const ptrLw = Math.max(2.4, 3.6 * sc);
  ctx.drawLine(midX - ptrOuter, midY, midX - ptrInner, midY, pointerCol, ptrLw, "butt");
  ctx.drawLine(midX + ptrInner, midY, midX + ptrOuter, midY, pointerCol, ptrLw, "butt");

  // 内侧微型指向箭头尖端
  const tipH = 3.8 * sc;
  const tipW = 5.5 * sc;
  ctx.beginPath();
  ctx.moveTo(midX - ptrInner + tipW, midY);
  ctx.lineTo(midX - ptrInner, midY - tipH);
  ctx.lineTo(midX - ptrInner, midY + tipH);
  ctx.closePath();
  ctx.fillPath(pointerCol);

  ctx.beginPath();
  ctx.moveTo(midX + ptrInner - tipW, midY);
  ctx.lineTo(midX + ptrInner, midY - tipH);
  ctx.lineTo(midX + ptrInner, midY + tipH);
  ctx.closePath();
  ctx.fillPath(pointerCol);
}

function drawFramelessLeftTripWing(ctx, x, midY, w, sc, d, state, cfg) {
  // 上方：12.6 km（支持公里/里程字号滑杆缩放 + 安全最大宽度防撞 + 3D 滚动数字）
  const baseAlpha = cfg.baseAlpha != null ? cfg.baseAlpha : 1;
  const tSc = cfg.tripFontScale || 1;
  const numSize = Math.max(20, Math.round(42 * sc * tSc));
  const unitSize = Math.max(13, Math.round(20.5 * sc * (0.55 + 0.45 * tSc)));
  const topY = midY - Math.round((24 + 12 * tSc) * sc);

  // 关闭上下状态栏时：在左翼顶部兼容呈现 [蓄电池图标] SOC% + 预计续航 km（低电脉冲红警）
  if (cfg.compactNoBars) {
    const batY = topY - Math.round((30 + 14 * tSc) * sc);
    const batSc = sc * (0.78 + 0.22 * tSc);
    let bx = x;
    const batCol = cfg.isLowSoc ? "#FF453A" : "#3CE669";
    drawCarBatteryOutlineIcon(ctx, bx + 10 * batSc, batY, batSc * 1.18, batCol);
    bx += 28 * batSc;

    const socStyle = {
      size: Math.max(16, Math.round(25 * batSc)),
      weight: "bold",
      align: "left",
      baseline: "middle",
      color: cfg.isLowSoc ? "#FF453A" : "#FFFFFF",
      monoDigits: true
    };
    const socW = drawRollingNumber(ctx, state.rollers.soc, bx, batY, socStyle, {
      stretchX: 1,
      align: "left",
      fallbackText: "--",
      baseAlpha: baseAlpha
    });
    bx += socW;
    ctx.drawText("%", bx, batY, socStyle);
    bx += ctx.measureText("%", socStyle).width + 10 * batSc;

    const rangeStyle = {
      size: Math.max(14.5, Math.round(22.5 * batSc)),
      weight: "bold",
      align: "left",
      baseline: "middle",
      color: cfg.isLowSoc ? "#FF6B6B" : "#C8F5D8",
      monoDigits: true
    };
    const kmUnitW = ctx.measureText("km", rangeStyle).width;
    const rangeMaxW = Math.max(30 * sc, (x + w + 18 * sc) - bx - kmUnitW);
    const rangeW = drawRollingNumber(ctx, state.rollers.range, bx, batY + 0.5 * batSc, rangeStyle, {
      stretchX: 1,
      align: "left",
      maxWidth: rangeMaxW,
      fallbackText: "--",
      baseAlpha: baseAlpha
    });
    ctx.drawText("km", bx + rangeW, batY + 0.5 * batSc, rangeStyle);
  }

  const kmStyle = {
    size: unitSize,
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: "rgba(226, 236, 248, 0.92)"
  };
  const kmW = ctx.measureText("km", kmStyle).width;
  const maxDistW = Math.max(60 * sc, w - kmW - 8 * sc);
  const distAdv = drawRollingNumber(ctx, state.rollers.tripDist, x, topY, {
    size: numSize,
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: "#FFFFFF",
    monoDigits: true
  }, {
    stretchX: 1.10,
    align: "left",
    maxWidth: maxDistW,
    fallbackText: "--",
    baseAlpha: baseAlpha,
    alwaysPerDigit: true
  });
  ctx.drawText("km", x + Math.min(distAdv, maxDistW) + 6 * sc, topY + Math.round(numSize * 0.12), kmStyle);

  // 中间：加粗高对比水平圆角电量进度条（关闭上下栏时切换为翠绿电量色，与上方电量百分比呼应）
  const barH = Math.max(4.5, 7.2 * sc);
  const barY = midY - barH * 0.5;
  ctx.fillRect(x, barY, w, barH, "#3C4658", barH * 0.5);
  ctx.strokeRect(x, barY, w, barH, "rgba(255, 255, 255, 0.12)", 1, barH * 0.5);
  const fillRatio = cfg.hasSoc ? ZeewhoUtils.clamp(cfg.socRatio, 0.04, 1) : 0;
  if (fillRatio > 0.01) {
    const barFillCol = cfg.isLowSoc ? "#FF453A" : (cfg.compactNoBars ? "#3CE669" : "#FFFFFF");
    ctx.save();
    if (cfg.isLowSoc) ctx.setAlpha(baseAlpha * cfg.lowPulse);
    ctx.fillRect(x, barY, Math.max(barH, w * fillRatio), barH, barFillCol, barH * 0.5);
    ctx.restore();
  }

  // 下方：0 h 20 min（温和跟随里程字号缩放，避免越界 + 滚轮平滑进位）
  const subSc = 0.65 + 0.35 * tSc;
  const botY = midY + Math.round((24 + 11 * subSc) * sc);

  let curX = x;
  const durNumSize = Math.max(17, Math.round(31 * sc * subSc));
  const durUnitSize = Math.max(12.5, Math.round(18 * sc * subSc));
  const durStyle = {
    size: durNumSize,
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: "#FFFFFF",
    monoDigits: true
  };
  curX += drawRollingNumber(ctx, state.rollers.tripHrs, curX, botY, durStyle, {
    stretchX: 1.10,
    align: "left",
    fallbackText: "--",
    baseAlpha: baseAlpha
  }) + 5 * sc;

  const hStyle = {
    size: durUnitSize,
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: "rgba(222, 232, 244, 0.88)"
  };
  ctx.drawText("h", curX, botY + 3 * sc, hStyle);
  curX += ctx.measureText("h", hStyle).width + 8 * sc;

  curX += drawRollingNumber(ctx, state.rollers.tripMins, curX, botY, durStyle, {
    stretchX: 1.10,
    align: "left",
    fallbackText: "--",
    baseAlpha: baseAlpha
  }) + 5 * sc;

  ctx.drawText("min", curX, botY + 3 * sc, hStyle);

  // 次级行：电池实时电压 + 电芯压差（放大高对比度，压差按数值四级语义着色）
  const voltValid = d.battery && d.battery.voltage != null && isFinite(d.battery.voltage);
  const vdiffInfo = resolveVdiffInfo(d.battery && d.battery.vdiffV);
  if (voltValid || vdiffInfo) {
    const infoSc = 0.72 + 0.28 * tSc;
    const voltY = botY + Math.round(39 * sc * subSc);
    const voltSize = Math.max(15, Math.round(22 * sc * infoSc));
    const vdiffSize = Math.max(14, Math.round(20.5 * sc * infoSc));
    const voltStyle = {
      size: voltSize,
      weight: "bold",
      align: "left",
      baseline: "middle",
      color: cfg.isLowSoc ? "#FF6B6B" : "#E6F0FA",
      monoDigits: true
    };
    const voltNumW = drawRollingNumber(ctx, state.rollers.voltage, x, voltY, voltStyle, {
      stretchX: 1,
      align: "left",
      fallbackText: "--",
      baseAlpha: baseAlpha
    });
    ctx.drawText("V", x + voltNumW, voltY, voltStyle);
    const voltW = voltNumW + ctx.measureText("V", voltStyle).width;

    if (vdiffInfo) {
      const gapX = Math.round(12 * sc);
      const vdX = x + voltW + gapX;
      const vdStyle = {
        size: vdiffSize,
        weight: "bold",
        align: "left",
        baseline: "middle",
        color: vdiffInfo.color,
        monoDigits: true
      };
      const deltaW = ctx.measureText("Δ", vdStyle).width;
      const mvW = ctx.measureText("mV", vdStyle).width;
      const vdMaxW = Math.max(48 * sc, (x + w + 18 * sc) - vdX);
      const numMaxW = Math.max(20 * sc, vdMaxW - deltaW - mvW);
      const numW = measureRollingWidth(ctx, state.rollers.vdiff, vdStyle, 1, numMaxW);
      const vdW = Math.min(vdMaxW, deltaW + numW + mvW);
      if (vdiffInfo.warn) {
        const pX = 6 * sc;
        const pH = Math.max(20, Math.round(vdiffSize + 8 * sc));
        ctx.fillRect(vdX - pX, voltY - pH * 0.5, vdW + pX * 2, pH, "rgba(255, 69, 58, 0.22)", 6 * sc);
        ctx.strokeRect(vdX - pX, voltY - pH * 0.5, vdW + pX * 2, pH, "rgba(255, 69, 58, 0.72)", 1.1, 6 * sc);
      }
      ctx.drawText("Δ", vdX, voltY, vdStyle);
      const drawnNumW = drawRollingNumber(ctx, state.rollers.vdiff, vdX + deltaW, voltY, vdStyle, {
        stretchX: 1,
        align: "left",
        maxWidth: numMaxW,
        baseAlpha: baseAlpha
      });
      ctx.drawText("mV", vdX + deltaW + drawnNumW, voltY, vdStyle);
    }
  }
}

function drawFramelessRightPowerWing(ctx, gearCx, gearR, barX, midY, barW, sc, d, state, cfg) {
  const baseAlpha = cfg.baseAlpha != null ? cfg.baseAlpha : 1;
  const pSc = cfg.powerFontScale || 1;
  const barRight = barX + barW;
  const topY = midY - Math.round((25 + 11 * (0.65 + 0.35 * pSc)) * sc);
  const botY = midY + Math.round((23 + 12 * pSc) * sc);
  const barH = Math.max(4.5, 7.2 * sc);

  // P 档驻车态（复刻原视频 frame_02：隐藏 (D) 环，显示 行程能耗 / 0 Wh/km）
  if (cfg.isPark) {
    ctx.drawText("行程能耗", barRight, topY, {
      size: Math.max(14, Math.round(22 * sc * (0.65 + 0.35 * pSc))),
      weight: "bold",
      align: "right",
      baseline: "middle",
      color: "rgba(235, 242, 250, 0.94)"
    });
    ctx.fillRect(barX, midY - barH * 0.5, barW, barH, "#3C4658", barH * 0.5);

    drawRightAlignedValueWithUnit(ctx, state.rollers.parkWh, "Wh/km", barRight, botY, sc, "#FFFFFF", null, {
      numSize: Math.max(20, Math.round(40 * sc * pSc)),
      unitSize: Math.max(13, Math.round(19.5 * sc * (0.55 + 0.45 * pSc))),
      maxWidth: barW + 12 * sc,
      baseAlpha: baseAlpha
    });
    return;
  }

  // 行驶态：放大高对比 (D) 圆环档位徽章（档位切换平滑垂直翻转）
  const ringCol = cfg.isFault
    ? "#FF453A"
    : (cfg.isCruise ? "#38BDF8" : (cfg.isRegen ? "#34EE8E" : "#F8FAFC"));
  const gearTextCol = cfg.isFault ? "#FF453A" : (cfg.isCruise ? "#38BDF8" : (cfg.isRegen ? "#34EE8E" : "#FFFFFF"));
  ctx.fillCircle(gearCx, midY, gearR, "rgba(255, 255, 255, 0.06)");
  ctx.strokeCircle(gearCx, midY, gearR, ringCol, Math.max(1.8, 2.5 * sc));
  drawRollingSymbol(ctx, state.symbols.gearSym, gearCx, midY + 0.5 * sc, {
    size: Math.max(13.5, Math.round(21 * sc)),
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: gearTextCol,
    monoDigits: true
  }, { baseAlpha: baseAlpha, clipW: gearR * 1.75 });

  // 关闭上下状态栏时：在右翼顶部与左翼电量行对称展示 [手机电量] + 模式/状态微胶囊
  if (cfg.compactNoBars) {
    const badgeY = topY - Math.round((30 + 14 * (0.65 + 0.35 * pSc)) * sc);
    let mTxt = "运动";
    let mCol = "#FF4D4F";
    let mBg = "rgba(255, 77, 79, 0.16)";
    let mBd = "rgba(255, 77, 79, 0.45)";
    if (cfg.isFault) {
      mTxt = "故障"; mCol = "#FF453A"; mBg = "rgba(255, 69, 58, 0.24)"; mBd = "rgba(255, 69, 58, 0.65)";
    } else if (cfg.isCruise) {
      mTxt = "巡航"; mCol = "#38BDF8"; mBg = "rgba(56, 189, 248, 0.18)"; mBd = "rgba(56, 189, 248, 0.48)";
    } else if (!cfg.bleOn && cfg.modeKey === "comfort") {
      mTxt = "GPS"; mCol = "#47A6FF"; mBg = "rgba(71, 166, 255, 0.18)"; mBd = "rgba(71, 166, 255, 0.48)";
    } else if (cfg.modeKey === "comfort") {
      mTxt = "舒适"; mCol = "#47A6FF"; mBg = "rgba(71, 166, 255, 0.18)"; mBd = "rgba(71, 166, 255, 0.48)";
    } else if (cfg.modeKey === "eco") {
      mTxt = "经济"; mCol = "#34EE8E"; mBg = "rgba(52, 238, 142, 0.16)"; mBd = "rgba(52, 238, 142, 0.46)";
    }
    const mStyle = {
      size: Math.max(13, Math.round(18 * sc)),
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: mCol
    };
    const mTw = ctx.measureText(mTxt, mStyle).width;
    const mPw = mTw + 18 * sc;
    const mPh = Math.max(22, Math.round(28 * sc));
    const mPx = barRight - mPw;
    ctx.fillRect(mPx, badgeY - mPh * 0.5, mPw, mPh, mBg, mPh * 0.5);
    ctx.strokeRect(mPx, badgeY - mPh * 0.5, mPw, mPh, mBd, 1, mPh * 0.5);
    ctx.drawText(mTxt, mPx + mPw * 0.5, badgeY, mStyle);

    // 模式胶囊左侧紧跟手机电量（竖向手机电芯图标 + 百分比，低电 <=20% 变红）
    drawCompactPhoneBatteryRight(ctx, mPx - Math.round(12 * sc), badgeY, sc * 1.15, d, state, baseAlpha);
  }

  // 上方语义标题：正向“瞬时功率” / 负向回充高亮翠绿“动能回收” / 高能爆发“高能输出”（切换平滑滚入）
  const curPower = cfg.hasPower ? state.smoothPower : 0;
  const isHighOut = cfg.hasPower && curPower >= 4000;
  const titleCol = cfg.isRegen ? "#34EE8E" : (isHighOut ? "#FFB84D" : "rgba(238, 244, 252, 0.94)");
  drawRollingSymbol(ctx, state.symbols.powerTitleSym, barRight, topY, {
    size: Math.max(14, Math.round(22 * sc * (0.65 + 0.35 * pSc))),
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: titleCol
  }, { baseAlpha: baseAlpha, clipW: barW + 40 * sc });

  // 中间核心签名组件：66% 零点圆点加粗双向无极功率条（加速纯白/高能金向左延伸，动能回收翠绿向右延伸）
  drawSteplessHorizontalPowerBar(ctx, barX, midY, barW, barH, sc, curPower, cfg.hasPower);

  // 下方大幅功率数值与单位（临界阻尼 3D 滚动数字 + 丝滑变色 + 安全防撞宽度）
  const valCol = cfg.smoothPowerColor || (cfg.isRegen ? "#34EE8E" : (isHighOut ? "#FFE099" : "#FFFFFF"));
  const unitCol = cfg.isRegen ? "rgba(52, 238, 142, 0.90)" : "rgba(226, 236, 248, 0.92)";
  drawRightAlignedValueWithUnit(ctx, state.rollers.livePower, state.livePowerUnit || "W", barRight, botY, sc, valCol, unitCol, {
    numSize: Math.max(20, Math.round(42 * sc * pSc)),
    unitSize: Math.max(13, Math.round(21 * sc * (0.55 + 0.45 * pSc))),
    maxWidth: barW + 12 * sc,
    baseAlpha: baseAlpha,
    alwaysPerDigit: true,
    clipHalfFactor: 0.52
  });

  // 与左翼电压+压差水平对称的峰值功率行（同步放大清晰度，与实时正向功率取较大值）
  if (state.rollers.peakPower && state.rollers.peakPower.valid) {
    const peakY = botY + Math.round((30 + 9 * pSc) * sc);
    const peakStyle = {
      size: Math.max(14, Math.round(19.5 * sc * (0.72 + 0.28 * pSc))),
      weight: "semibold",
      align: "right",
      baseline: "middle",
      color: "rgba(212, 226, 242, 0.90)",
      monoDigits: true
    };
    const unitTail = ` ${state.peakPowerUnit || "W"}`;
    const unitTailW = ctx.measureText(unitTail, peakStyle).width;
    ctx.drawText(unitTail, barRight, peakY, peakStyle);
    const numW = drawRollingNumber(ctx, state.rollers.peakPower, barRight - unitTailW, peakY, peakStyle, {
      stretchX: 1,
      align: "right",
      baseAlpha: baseAlpha
    });
    ctx.drawText("峰值 ", barRight - unitTailW - numW, peakY, peakStyle);
  }
}

function drawSteplessHorizontalPowerBar(ctx, x, midY, w, h, sc, powerW, active) {
  const r = h * 0.5;
  ctx.fillRect(x, midY - r, w, h, "#3C4658", r);
  ctx.strokeRect(x, midY - r, w, h, "rgba(255, 255, 255, 0.14)", 1, r);

  // 66% 处常驻纯白零点锚点圆珠（为正向出力和负向回充留出更均衡可读的行程空间）
  const zeroX = x + w * 0.66;
  const dotR = Math.max(2.6, 3.8 * sc);
  ctx.fillCircle(zeroX, midY, dotR + 1.5 * sc, "#0A0E15");
  ctx.fillCircle(zeroX, midY, dotR, active ? "#FFFFFF" : "rgba(255,255,255,0.45)");

  if (!active) return;

  const gapFromDot = dotR + 3.2 * sc;
  const activeH = h * 1.12;
  const activeR = activeH * 0.5;

  if (powerW > 12) {
    // 正向电门输出：从零点左侧起向左无极生长至左端（高功率 >= 4000W 切换亮琥珀金增强反馈）
    const maxLeftSpan = Math.max(4, zeroX - gapFromDot - x);
    const ratio = ZeewhoUtils.clamp(Math.pow(powerW / 6800, 0.86), 0.05, 1);
    const fillW = Math.max(activeH, maxLeftSpan * ratio);
    const fillCol = powerW >= 4000 ? "#FFB84D" : "#FFFFFF";
    ctx.fillRect(zeroX - gapFromDot - fillW, midY - activeR, fillW, activeH, fillCol, activeR);
  } else if (powerW < -12) {
    // 负向动能回收：从零点右侧起向右无极生长亮翠绿能量条（带柔和绿光提升扫视辨识）
    const maxRightSpan = Math.max(4, x + w - (zeroX + gapFromDot));
    const ratio = ZeewhoUtils.clamp(Math.pow(Math.abs(powerW) / 1800, 0.82), 0.08, 1);
    const fillW = Math.max(activeH, maxRightSpan * ratio);
    ctx.save();
    ctx.setShadow(8 * sc, "rgba(52, 238, 142, 0.65)", 0, 0);
    ctx.fillRect(zeroX + gapFromDot, midY - activeR, fillW, activeH, "#34EE8E", activeR);
    ctx.clearShadow();
    ctx.restore();
  }
}

function drawRightAlignedValueWithUnit(ctx, numOrRoller, unitStr, rightX, cy, sc, numColor, unitColor, opts) {
  const o = opts || {};
  const unitSize = o.unitSize != null ? o.unitSize : Math.max(12, Math.round(17 * sc));
  const numSize = o.numSize != null ? o.numSize : Math.max(18, Math.round(31 * sc));
  const unitStyle = {
    size: unitSize,
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: unitColor || "rgba(222, 232, 244, 0.90)"
  };
  ctx.drawText(unitStr, rightX, cy + Math.round(numSize * 0.11), unitStyle);
  const unitW = ctx.measureText(unitStr, unitStyle).width;
  const maxNumW = o.maxWidth ? Math.max(48 * sc, o.maxWidth - unitW - 8 * sc) : undefined;
  const numStyle = {
    size: numSize,
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: numColor || "#FFFFFF",
    monoDigits: true
  };

  if (numOrRoller && typeof numOrRoller === "object" && numOrRoller.slots) {
    drawRollingNumber(ctx, numOrRoller, rightX - unitW - 6 * sc, cy, numStyle, {
      stretchX: 1.10,
      align: "right",
      maxWidth: maxNumW,
      fallbackText: "--",
      baseAlpha: o.baseAlpha != null ? o.baseAlpha : 1,
      alwaysPerDigit: Boolean(o.alwaysPerDigit),
      clipHalfFactor: o.clipHalfFactor
    });
  } else {
    drawWideText(ctx, String(numOrRoller), rightX - unitW - 6 * sc, cy, 1.10, {
      size: numSize,
      weight: "bold",
      align: "right",
      baseline: "middle",
      color: numColor || "#FFFFFF",
      monoDigits: true,
      maxWidth: maxNumW
    });
  }
}

// ============================================================================
// 4. 原视频 1:1 澎湃 GT 音乐全画幅无框视图（frame_07） & 性能实时功率曲线视图（frame_15）
// ============================================================================

function drawFramelessGtMusicStage(ctx, stageX, stageTop, stageW, stageH, d, state, cfg) {
  const sc = Math.min(stageH / 420, stageW / 840);
  const midY = stageTop + stageH * 0.49;

  // 左侧大尺寸圆角正方形 GT 专辑封面（~72% 舞台高度，1:1 复刻 frame_07.png）
  const coverS = Math.round(Math.min(stageH * 0.76, stageW * 0.34, 305 * sc));
  const totalContentW = Math.min(stageW * 0.94, coverS + 440 * sc);
  const startX = stageX + (stageW - totalContentW) * 0.5;
  const coverX = startX;
  const coverY = midY - coverS * 0.5;
  const coverR = Math.max(12, Math.round(20 * sc));

  ctx.save();
  ctx.clipRect(coverX, coverY, coverS, coverS, coverR);
  ctx.fillLinearGradient(
    coverX, coverY, coverS, coverS,
    coverX, coverY, coverX + coverS, coverY + coverS,
    ["#3B1203", "#D95B08", "#FFB84D", "#3B1203"],
    [0, 0.45, 0.72, 1]
  );
  ctx.drawText("GT", coverX + coverS * 0.5, coverY + coverS * 0.52, {
    size: Math.round(coverS * 0.42),
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: "#FFE0A3",
    skew: -0.18
  });
  ctx.drawImage("assets/gt_cover.png", coverX + coverS * 0.5, coverY + coverS * 0.5, coverS, coverS);
  ctx.restore();
  ctx.strokeRect(coverX, coverY, coverS, coverS, "rgba(255, 255, 255, 0.12)", 1, coverR);

  // 最右侧竖向半透明海湾蓝大胶囊音量滑条 + 底部扬声器图标
  const sliderW = Math.max(36, Math.round(58 * sc));
  const sliderH = Math.round(coverS * 0.90);
  const sliderX = startX + totalContentW - sliderW;
  const sliderY = midY - sliderH * 0.5;
  const sliderR = Math.round(18 * sc);
  ctx.fillRect(sliderX, sliderY, sliderW, sliderH, "rgba(38, 98, 152, 0.42)", sliderR);
  const volRatio = ZeewhoUtils.clamp(0.62 + (state.smoothSpeed / 120) * 0.25, 0.45, 0.92);
  const volH = Math.round(sliderH * volRatio);
  ctx.save();
  ctx.clipRect(sliderX, sliderY, sliderW, sliderH, sliderR);
  ctx.fillRect(sliderX, sliderY + sliderH - volH, sliderW, volH, "rgba(52, 132, 204, 0.52)", 0);
  ctx.restore();
  ctx.strokeRect(sliderX, sliderY, sliderW, sliderH, "rgba(148, 210, 255, 0.22)", 1, sliderR);
  drawMusicSpeakerGlyph(ctx, sliderX + sliderW * 0.5, sliderY + sliderH - 24 * sc, sc * 1.15, "#3BA6FF");

  // 中间曲目信息、三枚大号播放控制图标、蓝色进度条与时间戳
  const infoX = coverX + coverS + Math.round(32 * sc);
  const infoRight = sliderX - Math.round(32 * sc);
  const infoW = Math.max(100, infoRight - infoX);

  let titleMain = cfg.mediaTitle;
  let titleSub = "SNAP NOW!";
  const dotIdx = cfg.mediaTitle.indexOf("·");
  if (dotIdx > 0) {
    titleMain = cfg.mediaTitle.slice(0, dotIdx).trim();
    titleSub = cfg.mediaTitle.slice(dotIdx + 1).trim() || "SNAP NOW!";
  }

  ctx.drawText(titleMain || "Oscillation", infoX, coverY + coverS * 0.11, {
    size: Math.max(17, Math.round(25 * sc)),
    weight: "bold",
    baseline: "middle",
    color: "#FFFFFF",
    maxWidth: infoW
  });
  ctx.drawText(titleSub, infoX, coverY + coverS * 0.26, {
    size: Math.max(13.5, Math.round(18.5 * sc)),
    weight: "medium",
    baseline: "middle",
    color: "rgba(214, 224, 236, 0.88)",
    maxWidth: infoW
  });

  // 播放控制三图标 |<   >   >|
  const ctrlY = coverY + coverS * 0.55;
  drawLargeTransportControls(ctx, infoX + infoW * 0.5, ctrlY, Math.min(sc, infoW / 240));

  // 蓝色圆角进度条 + 白色圆头游标 + 左右 mm:ss 时间与本次骑行摘要
  const progY = coverY + coverS * 0.81;
  const progH = Math.max(5, 7 * sc);
  const durSec = d.trip && d.trip.durationSec != null && isFinite(d.trip.durationSec) ? Math.max(0, Math.floor(d.trip.durationSec)) : 122;
  const totalTrackSec = 165;
  const curTrackSec = durSec % totalTrackSec;
  const progRatio = ZeewhoUtils.clamp(curTrackSec / totalTrackSec, 0.03, 1);

  ctx.fillRect(infoX, progY, infoW, progH, "rgba(100, 116, 139, 0.55)", progH * 0.5);
  ctx.fillRect(infoX, progY, infoW * progRatio, progH, "#3898FF", progH * 0.5);
  ctx.fillCircle(infoX + infoW * progRatio, progY + progH * 0.5, progH * 0.88, "#FFFFFF");

  const baseAlpha = cfg.baseAlpha != null ? cfg.baseAlpha : 1;
  const timeStyle = {
    size: Math.max(12.5, Math.round(16 * sc)),
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: "rgba(222, 232, 244, 0.90)",
    monoDigits: true
  };
  const mMinW = drawRollingNumber(ctx, state.rollers.musicMin, infoX, progY + 23 * sc, timeStyle, {
    stretchX: 1,
    align: "left",
    baseAlpha: baseAlpha
  });
  ctx.drawText(":", infoX + mMinW, progY + 23 * sc, timeStyle);
  const colonW = ctx.measureText(":", timeStyle).width;
  drawRollingNumber(ctx, state.rollers.musicSec, infoX + mMinW + colonW, progY + 23 * sc, timeStyle, {
    stretchX: 1,
    align: "left",
    baseAlpha: baseAlpha
  });
  ctx.drawText("02:45", infoRight, progY + 23 * sc, {
    size: timeStyle.size,
    weight: "semibold",
    align: "right",
    baseline: "middle",
    color: timeStyle.color,
    monoDigits: true
  });
}

function drawPowerTelemetryCurveStage(ctx, stageX, stageTop, stageW, stageH, d, state, cfg) {
  // 1:1 复刻原视频 frame_15：性能与行程 -> 实时功率面积曲线视图（增强车速常驻、色标与坐标可读性）
  const sc = Math.min(stageH / 420, stageW / 860);
  const sideW = Math.round(Math.min(stageW * 0.22, 178 * sc));
  const sideX = stageX + 6 * sc;
  const topY = stageTop + 12 * sc;

  ctx.drawText("性能与行程", sideX + 8 * sc, topY + 12 * sc, {
    size: Math.max(15, Math.round(22 * sc)),
    weight: "bold",
    baseline: "middle",
    color: "#FFFFFF"
  });

  const tabs = ["赛道工具", "实时功率", "行程能耗", "本次行程"];
  for (let i = 0; i < tabs.length; i++) {
    const ty = topY + (58 + i * 48) * sc;
    const isSel = i === 1;
    if (isSel) {
      ctx.fillRect(sideX, ty - 18 * sc, sideW - 12 * sc, 36 * sc, "rgba(44, 58, 78, 0.85)", 8 * sc);
    }
    ctx.drawText(tabs[i], sideX + 12 * sc, ty, {
      size: Math.max(12.5, Math.round(17 * sc)),
      weight: isSel ? "bold" : "medium",
      baseline: "middle",
      color: isSel ? "#FFFFFF" : "rgba(203, 214, 228, 0.82)"
    });
  }

  // 左侧栏底部常驻实时车速大读数，确保性能曲线页也能 0.2 秒扫视当前车速（3D 滚动数字）
  const baseAlpha = cfg.baseAlpha != null ? cfg.baseAlpha : 1;
  const spdBoxY = topY + 250 * sc;
  const spdBoxH = Math.max(82 * sc, stageTop + stageH - 12 * sc - spdBoxY);
  if (spdBoxH >= 70 * sc) {
    ctx.fillRect(sideX, spdBoxY, sideW - 12 * sc, spdBoxH, "rgba(18, 24, 34, 0.90)", 10 * sc);
    ctx.strokeRect(sideX, spdBoxY, sideW - 12 * sc, spdBoxH, "rgba(255, 255, 255, 0.12)", 1, 10 * sc);
    drawRollingNumber(ctx, state.rollers.mainSpeed, sideX + (sideW - 12 * sc) * 0.5, spdBoxY + spdBoxH * 0.42, {
      size: Math.max(26, Math.round(44 * sc * (cfg.speedFontScale || 1))),
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: "#FFFFFF",
      monoDigits: true
    }, {
      stretchX: 1.08,
      align: "center",
      maxWidth: sideW - 28 * sc,
      baseAlpha: baseAlpha,
      alwaysPerDigit: true
    });
    ctx.drawText("km/h", sideX + (sideW - 12 * sc) * 0.5, spdBoxY + spdBoxH * 0.80, {
      size: Math.max(11, Math.round(13.5 * sc)),
      weight: "semibold",
      align: "center",
      baseline: "middle",
      color: "rgba(210, 222, 236, 0.86)"
    });
  }

  const mainX = sideX + sideW + 10 * sc;
  const mainW = Math.max(140, stageX + stageW - 6 * sc - mainX);
  const tileGap = Math.round(12 * sc);
  const tileW = (mainW - tileGap * 2) / 3;
  const tileH = Math.round(80 * sc);

  const curP = cfg.hasPower ? Math.round(state.smoothPower) : null;
  const tiles = [
    { label: "当前功率", roller: state.rollers.livePowerW, col: cfg.smoothPowerColor || (curP != null && curP < -15 ? "#34EE8E" : "#FFFFFF"), perDigit: true },
    { label: "峰值输出", roller: state.rollers.peakPowerW, col: "#FFB84D", perDigit: false },
    { label: "峰值回收", roller: state.rollers.peakRegenW, col: "#34EE8E", perDigit: false }
  ];

  for (let i = 0; i < 3; i++) {
    const tx = mainX + i * (tileW + tileGap);
    ctx.fillRect(tx, topY, tileW, tileH, "rgba(18, 24, 34, 0.92)", 10 * sc);
    ctx.strokeRect(tx, topY, tileW, tileH, "rgba(255, 255, 255, 0.12)", 1, 10 * sc);
    ctx.drawText(tiles[i].label, tx + 14 * sc, topY + 20 * sc, {
      size: Math.max(11.5, Math.round(14.5 * sc)),
      weight: "semibold",
      baseline: "middle",
      color: "rgba(214, 224, 236, 0.88)"
    });
    drawRightAlignedValueWithUnit(ctx, tiles[i].roller, "W", tx + tileW - 14 * sc, topY + 54 * sc, sc * 0.86, tiles[i].col, null, {
      numSize: Math.max(18, Math.round(28 * sc * Math.min(1.22, cfg.powerFontScale || 1))),
      unitSize: Math.max(11, Math.round(15 * sc)),
      maxWidth: tileW - 28 * sc,
      baseAlpha: baseAlpha,
      alwaysPerDigit: tiles[i].perDigit
    });
    if (tiles[i].col !== "#FFFFFF") {
      ctx.fillRect(tx + 14 * sc, topY + tileH - 3.5 * sc, 32 * sc, 2.5 * sc, tiles[i].col, 1.2);
    }
  }

  // 下方实时功率面积曲线面板
  const chartY = topY + tileH + 14 * sc;
  const chartH = Math.max(90, stageTop + stageH - 12 * sc - chartY);
  ctx.fillRect(mainX, chartY, mainW, chartH, "rgba(15, 20, 29, 0.94)", 12 * sc);
  ctx.strokeRect(mainX, chartY, mainW, chartH, "rgba(255, 255, 255, 0.12)", 1, 12 * sc);
  ctx.drawText("实时功率曲线", mainX + 16 * sc, chartY + 22 * sc, {
    size: Math.max(12.5, Math.round(16 * sc)),
    weight: "bold",
    baseline: "middle",
    color: "#F8FAFC"
  });

  const plotX = mainX + 18 * sc;
  const plotRight = mainX + mainW - 64 * sc;
  const plotW = Math.max(60, plotRight - plotX);
  const plotTop = chartY + 46 * sc;
  const plotBot = chartY + chartH - 18 * sc;
  const plotH = Math.max(40, plotBot - plotTop);
  const zeroY = plotTop + plotH * 0.66;

  ctx.drawLine(plotX, plotTop, plotRight, plotTop, "rgba(255,255,255,0.08)", 1);
  ctx.drawLine(plotX, (plotTop + zeroY) * 0.5, plotRight, (plotTop + zeroY) * 0.5, "rgba(255,255,255,0.08)", 1);
  ctx.drawLine(plotX, zeroY, plotRight, zeroY, "rgba(255,255,255,0.28)", 1.2);
  const axisLabels = [
    { txt: "+100%", y: plotTop + 4 * sc },
    { txt: "+50%", y: (plotTop + zeroY) * 0.5 },
    { txt: "0 W", y: zeroY },
    { txt: "-REG", y: plotBot - 2 * sc }
  ];
  for (let i = 0; i < axisLabels.length; i++) {
    ctx.drawText(axisLabels[i].txt, mainX + mainW - 12 * sc, axisLabels[i].y, {
      size: Math.max(10, Math.round(12.5 * sc)),
      font: "din",
      weight: "semibold",
      align: "right",
      baseline: "middle",
      color: i === 3 ? "rgba(52, 238, 142, 0.88)" : "rgba(203, 214, 228, 0.84)",
      monoDigits: true
    });
  }

  const hist = state.powerHistory || [];
  if (hist.length >= 2) {
    const n = hist.length;
    ctx.beginPath();
    ctx.moveTo(plotX, zeroY);
    for (let i = 0; i < n; i++) {
      const px = plotX + (plotW * i) / (n - 1);
      const val = hist[i];
      const py = val >= 0
        ? (zeroY - ZeewhoUtils.clamp(val / 6500, 0, 1) * (zeroY - plotTop))
        : (zeroY + ZeewhoUtils.clamp(Math.abs(val) / 2000, 0, 1) * (plotBot - zeroY));
      ctx.lineTo(px, py);
    }
    ctx.lineTo(plotRight, zeroY);
    ctx.closePath();
    ctx.fillPath(curP != null && curP < -15 ? "rgba(52, 238, 142, 0.22)" : "rgba(56, 152, 255, 0.24)");

    for (let i = 1; i < n; i++) {
      const x0 = plotX + (plotW * (i - 1)) / (n - 1);
      const x1 = plotX + (plotW * i) / (n - 1);
      const v0 = hist[i - 1];
      const v1 = hist[i];
      const y0 = v0 >= 0
        ? (zeroY - ZeewhoUtils.clamp(v0 / 6500, 0, 1) * (zeroY - plotTop))
        : (zeroY + ZeewhoUtils.clamp(Math.abs(v0) / 2000, 0, 1) * (plotBot - zeroY));
      const y1 = v1 >= 0
        ? (zeroY - ZeewhoUtils.clamp(v1 / 6500, 0, 1) * (zeroY - plotTop))
        : (zeroY + ZeewhoUtils.clamp(Math.abs(v1) / 2000, 0, 1) * (plotBot - zeroY));
      const segCol = (v0 < -10 || v1 < -10) ? "#34EE8E" : "#3898FF";
      ctx.drawLine(x0, y0, x1, y1, segCol, Math.max(2.0, 2.8 * sc), "round");
    }
  }
}

// ============================================================================
// 5. 高德导航无缝分屏舞台（保留顶栏、外侧光柱、底栏 5-Dock 与左侧大幅无框速度+无极功率条）
// ============================================================================

function drawNavSplitHudStage(ctx, stageX, stageTop, stageW, stageH, d, state, cfg) {
  const sc = Math.min(stageH / 425, stageW / 860);
  const leftPaneW = Math.round(stageW * 0.375);
  const leftCx = stageX + leftPaneW * 0.48;
  const midY = stageTop + stageH * (cfg.compactNoBars ? 0.50 : 0.45);

  ctx.save();
  ctx.setAlpha(cfg.navMix);

  // 关闭上下状态栏时：在导航分屏左栏顶部兼容展示电量百分比 + 预计续航 + 翠绿进度条
  const baseAlpha = cfg.baseAlpha != null ? cfg.baseAlpha : cfg.navMix;
  const barBlockW = Math.min(leftPaneW * 0.92, 286 * sc);
  const blockStart = leftCx - barBlockW * 0.5;
  if (cfg.compactNoBars) {
    drawCompactFloatingBatteryStrip(ctx, blockStart, stageTop + Math.round(22 * sc), barBlockW, sc, d, state, cfg);
  }

  // 左侧无框精简澎湃智驾列：放大巨幅车速 + (D) + 加粗双向无极功率条 + 大号功率与本次里程兜底
  const nSpdSc = cfg.speedFontScale || 1;
  const nPwrSc = cfg.powerFontScale || 1;
  const nTripSc = cfg.tripFontScale || 1;
  drawRollingNumber(ctx, state.rollers.mainSpeed, leftCx, midY - Math.round((56 + 8 * nSpdSc) * sc), {
    size: Math.round(114 * sc * nSpdSc),
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: "#FFFFFF",
    monoDigits: true
  }, {
    stretchX: 1.12,
    align: "center",
    maxWidth: leftPaneW * 0.90,
    baseAlpha: baseAlpha,
    alwaysPerDigit: true,
    clipHalfFactor: 0.54
  });
  ctx.drawText("km/h", leftCx, midY + Math.round((-2 + 12 * nSpdSc) * sc), {
    size: Math.max(13, Math.round(17.5 * sc * (0.75 + 0.25 * nSpdSc))),
    weight: "semibold",
    align: "center",
    baseline: "middle",
    color: "rgba(232, 240, 248, 0.90)"
  });

  // 醒目 (D) 档位环 + 加粗双向无极水平功率条
  const gearR = Math.max(13, 18 * sc);
  const gearCx = blockStart + gearR;
  const pBarY = midY + 52 * sc;
  const gearCol = cfg.isFault ? "#FF453A" : (cfg.isCruise ? "#38BDF8" : (cfg.isRegen ? "#34EE8E" : "#FFFFFF"));
  ctx.fillCircle(gearCx, pBarY, gearR, "rgba(255, 255, 255, 0.06)");
  ctx.strokeCircle(gearCx, pBarY, gearR, gearCol, Math.max(1.6, 2.2 * sc));
  drawRollingSymbol(ctx, state.symbols.gearSym, gearCx, pBarY + 0.5 * sc, {
    size: Math.max(12.5, Math.round(18 * sc)),
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: gearCol,
    monoDigits: true
  }, { baseAlpha: baseAlpha, clipW: gearR * 1.75 });

  const pBarX = gearCx + gearR + 14 * sc;
  const pBarW = Math.max(70, blockStart + barBlockW - pBarX);
  const curPower = cfg.hasPower ? state.smoothPower : 0;
  drawSteplessHorizontalPowerBar(ctx, pBarX, pBarY, pBarW, Math.max(4.5, 6.8 * sc), sc, curPower, cfg.hasPower);

  // 功率大号读数 + 本次里程（临界阻尼 3D 滚动数字，回充翠绿高亮）
  const pwrCol = cfg.smoothPowerColor || (cfg.isRegen ? "#34EE8E" : (cfg.hasPower && curPower >= 4000 ? "#FFE099" : "#FFFFFF"));
  const navReadoutY = pBarY + Math.round((32 + 10 * Math.max(nPwrSc, nTripSc)) * sc);
  const navDistStyle = {
    size: Math.max(15, Math.round(25 * sc * nTripSc)),
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: "#FFFFFF",
    monoDigits: true
  };
  const navKmW = ctx.measureText(" km", navDistStyle).width;
  const navDistMaxW = Math.max(36 * sc, barBlockW * 0.48 - navKmW);
  const navDistW = drawRollingNumber(ctx, state.rollers.tripDist, blockStart, navReadoutY, navDistStyle, {
    stretchX: 1,
    align: "left",
    maxWidth: navDistMaxW,
    fallbackText: "--",
    baseAlpha: baseAlpha
  });
  ctx.drawText(" km", blockStart + navDistW, navReadoutY, navDistStyle);

  const navPwrStyle = {
    size: Math.max(16, Math.round(27.5 * sc * nPwrSc)),
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: pwrCol,
    monoDigits: true
  };
  const navPwrUnit = ` ${state.livePowerUnit || "W"}`;
  const navPwrUnitW = ctx.measureText(navPwrUnit, navPwrStyle).width;
  ctx.drawText(navPwrUnit, blockStart + barBlockW, navReadoutY, navPwrStyle);
  drawRollingNumber(ctx, state.rollers.livePower, blockStart + barBlockW - navPwrUnitW, navReadoutY, navPwrStyle, {
    stretchX: 1,
    align: "right",
    maxWidth: Math.max(40 * sc, barBlockW * 0.50 - navPwrUnitW),
    fallbackText: "--",
    baseAlpha: baseAlpha,
    alwaysPerDigit: true,
    clipHalfFactor: 0.52
  });

  // 副行：本次骑行时长 + 放大电池电压与彩色电芯压差兜底
  const navVdiff = resolveVdiffInfo(d.battery && d.battery.vdiffV);
  const navSubY = navReadoutY + Math.round(35 * sc);
  const durStyle = {
    size: Math.max(13, Math.round(17 * sc)),
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: "rgba(206, 222, 240, 0.88)",
    monoDigits: true
  };
  if (state.rollers.tripHrs && state.rollers.tripHrs.valid && state.rollers.tripMins && state.rollers.tripMins.valid) {
    let dCur = blockStart;
    dCur += drawRollingNumber(ctx, state.rollers.tripHrs, dCur, navSubY, durStyle, { stretchX: 1, align: "left", baseAlpha: baseAlpha });
    ctx.drawText("h ", dCur, navSubY, durStyle);
    dCur += ctx.measureText("h ", durStyle).width;
    dCur += drawRollingNumber(ctx, state.rollers.tripMins, dCur, navSubY, durStyle, { stretchX: 1, align: "left", baseAlpha: baseAlpha });
    ctx.drawText("m", dCur, navSubY, durStyle);
  } else {
    ctx.drawText("--", blockStart, navSubY, durStyle);
  }

  let navRightCursor = blockStart + barBlockW;
  if (navVdiff) {
    const vdStyle = {
      size: Math.max(13.5, Math.round(18 * sc)),
      weight: "bold",
      align: "right",
      baseline: "middle",
      color: navVdiff.color,
      monoDigits: true
    };
    const mvW = ctx.measureText("mV", vdStyle).width;
    const deltaW = ctx.measureText("Δ", vdStyle).width;
    const vdNumW = measureRollingWidth(ctx, state.rollers.vdiff, vdStyle, 1);
    const vdW = deltaW + vdNumW + mvW;
    if (navVdiff.warn) {
      const pX = 5 * sc;
      const pH = Math.max(19, Math.round(vdStyle.size + 7 * sc));
      ctx.fillRect(navRightCursor - vdW - pX, navSubY - pH * 0.5, vdW + pX * 2, pH, "rgba(255, 69, 58, 0.22)", 5 * sc);
      ctx.strokeRect(navRightCursor - vdW - pX, navSubY - pH * 0.5, vdW + pX * 2, pH, "rgba(255, 69, 58, 0.72)", 1, 5 * sc);
    }
    ctx.drawText("mV", navRightCursor, navSubY, vdStyle);
    const drawnVdW = drawRollingNumber(ctx, state.rollers.vdiff, navRightCursor - mvW, navSubY, vdStyle, {
      stretchX: 1,
      align: "right",
      baseAlpha: baseAlpha
    });
    ctx.drawText("Δ", navRightCursor - mvW - drawnVdW, navSubY, vdStyle);
    navRightCursor -= (deltaW + drawnVdW + mvW) + Math.round(10 * sc);
  }
  const navVoltStyle = {
    size: Math.max(14, Math.round(18.5 * sc)),
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: cfg.isLowSoc ? "#FF6B6B" : "#E6F0FA",
    monoDigits: true
  };
  const vUnitW = ctx.measureText("V", navVoltStyle).width;
  ctx.drawText("V", navRightCursor, navSubY, navVoltStyle);
  drawRollingNumber(ctx, state.rollers.voltage, navRightCursor - vUnitW, navSubY, navVoltStyle, {
    stretchX: 1,
    align: "right",
    fallbackText: "--",
    baseAlpha: baseAlpha
  });

  // 右侧嵌入高德导航地图视口
  const navX = stageX + leftPaneW + Math.round(14 * sc);
  const navY = stageTop + Math.round(6 * sc);
  const navW = Math.max(140, stageX + stageW - navX);
  const navH = Math.max(110, stageH - Math.round(16 * sc));
  const navR = Math.max(12, Math.round(16 * cfg.u));

  ctx.fillRect(navX - 1, navY - 1, navW + 2, navH + 2, "#070B12", navR + 1);
  ctx.strokeRect(navX - 1, navY - 1, navW + 2, navH + 2, "rgba(255, 255, 255, 0.22)", 1.2, navR + 1);
  ctx.restore();

  const navAccent = cfg.modeKey === "eco" ? "#34EE8E" : (cfg.modeKey === "comfort" ? "#47A6FF" : "#2B7BFF");
  ctx.drawNavViewport(navX, navY, navW, navH, {
    style: "seamless",
    accentColor: navAccent,
    bgColor: "#080C14",
    radius: navR,
    alpha: cfg.navMix
  });
}

// ============================================================================
// 6. 原视频 1:1 底部车况通栏与 5 枚无框悬浮 Dock 图标
// ============================================================================

function drawCompactPhoneBatteryRight(ctx, rightX, cy, sc, d, state, baseAlpha) {
  const bAlpha = baseAlpha != null ? baseAlpha : 1;
  const phoneBat = d.device && d.device.phoneBatteryPct != null && isFinite(d.device.phoneBatteryPct)
    ? ZeewhoUtils.clamp(Math.round(d.device.phoneBatteryPct), 0, 100)
    : null;
  if (phoneBat == null) return 0;
  const pCol = phoneBat <= 20 ? "#FF453A" : (d.device.phoneCharging ? "#34EE8E" : "rgba(220, 232, 246, 0.90)");
  const pbStyle = {
    size: Math.max(12, Math.round(15.5 * sc)),
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: pCol,
    monoDigits: true
  };
  const pctW = ctx.measureText("%", pbStyle).width;
  ctx.drawText("%", rightX, cy + 0.5 * sc, pbStyle);
  const pbNumW = drawRollingNumber(ctx, state && state.rollers && state.rollers.phoneBat, rightX - pctW, cy + 0.5 * sc, pbStyle, {
    stretchX: 1,
    align: "right",
    baseAlpha: bAlpha
  });
  const pbW = pctW + pbNumW;
  drawMiniPhoneBatteryIcon(ctx, rightX - pbW - 9 * sc, cy, sc, phoneBat / 100, pCol);
  return pbW + 18 * sc;
}

function drawCompactFloatingBatteryStrip(ctx, x, cy, maxW, sc, d, state, cfg) {
  // 关闭上下栏时的通用轻量电量兼容条（左侧电车电池+SOC+续航+绿条，右侧兼容展示手机电量）
  const baseAlpha = cfg.baseAlpha != null ? cfg.baseAlpha : 1;
  let cx = x;
  const batCol = cfg.isLowSoc ? "#FF453A" : "#3CE669";
  drawCarBatteryOutlineIcon(ctx, cx + 10 * sc, cy, sc * 1.12, batCol);
  cx += 26 * sc;

  const socStyle = {
    size: Math.max(14.5, Math.round(21.5 * sc)),
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: cfg.isLowSoc ? "#FF453A" : "#FFFFFF",
    monoDigits: true
  };
  const socNumW = drawRollingNumber(ctx, state.rollers.soc, cx, cy, socStyle, {
    stretchX: 1,
    align: "left",
    fallbackText: "--",
    baseAlpha: baseAlpha
  });
  cx += socNumW;
  ctx.drawText("%", cx, cy, socStyle);
  cx += ctx.measureText("%", socStyle).width + 9 * sc;

  // 右侧若空间充裕同步展示手机电量
  const rightUsed = maxW >= 210 * sc ? drawCompactPhoneBatteryRight(ctx, x + maxW, cy, sc * 1.05, d, state, baseAlpha) : 0;
  const rangeAvailW = Math.max(40 * sc, x + maxW - (rightUsed > 0 ? rightUsed + 10 * sc : 0) - cx);

  const rangeStyle = {
    size: Math.max(13.5, Math.round(19.5 * sc)),
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: cfg.isLowSoc ? "#FF6B6B" : "#C8F5D8",
    monoDigits: true
  };
  const kmW = ctx.measureText("km", rangeStyle).width;
  const rangeNumW = drawRollingNumber(ctx, state.rollers.range, cx, cy + 0.5 * sc, rangeStyle, {
    stretchX: 1,
    align: "left",
    maxWidth: Math.max(24 * sc, rangeAvailW - kmW),
    fallbackText: "--",
    baseAlpha: baseAlpha
  });
  ctx.drawText("km", cx + rangeNumW, cy + 0.5 * sc, rangeStyle);
  const rangeW = Math.min(rangeAvailW, rangeNumW + kmW);

  const barW = Math.min(maxW, Math.max(120 * sc, (cx - x) + rangeW));
  const barH = Math.max(3.8, 5.4 * sc);
  const barY = cy + 14.5 * sc;
  ctx.fillRect(x, barY, barW, barH, "rgba(255, 255, 255, 0.20)", barH * 0.5);
  if (cfg.hasSoc && cfg.socRatio > 0.01) {
    ctx.save();
    if (cfg.isLowSoc) ctx.setAlpha(baseAlpha * (cfg.lowPulse != null ? cfg.lowPulse : 1));
    ctx.fillRect(x, barY, Math.max(barH, barW * cfg.socRatio), barH, cfg.isLowSoc ? "#FF453A" : "#3CE669", barH * 0.5);
    ctx.restore();
  }
}

function drawVideoBottomDockBar(ctx, x, lineY, w, h, d, state, cfg) {
  // 贯穿式清晰分割线
  ctx.drawLine(x, lineY, x + w, lineY, "rgba(255, 255, 255, 0.20)", 1.2);

  const availW = Math.max(220, w - cfg.badgeReserveW);
  const availRight = x + availW;
  // 按可用宽度与顶底栏字号滑杆自适应底栏比例，并自动钳制防窄屏碰撞
  const baseBScale = Math.min(cfg.u, availW / 860);
  const bScale = Math.min(baseBScale * (cfg.barFontScale || 1), availW / 760, (h / 70) * 1.15);
  const midY = lineY + h * 0.50;

  // 1) 最左侧：总里程 ODO（放大加粗高对比 + 3D 滚动数字，温和响应公里/里程字号滑杆）
  const odoBoost = ZeewhoUtils.clamp(0.75 + 0.25 * (cfg.tripFontScale || 1), 0.90, 1.12);
  let leftCur = x + 4 * bScale;
  const odoNumStyle = {
    size: Math.max(13.5, Math.round(20.5 * bScale * odoBoost)),
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: "#FFFFFF",
    monoDigits: true
  };
  leftCur += drawRollingNumber(ctx, state.rollers.odo, leftCur, midY, odoNumStyle, {
    stretchX: 1,
    align: "left",
    fallbackText: "--",
    baseAlpha: 1
  }) + 3.5 * bScale;

  const smallUnitStyle = {
    size: Math.max(10.5, Math.round(13.5 * bScale)),
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: "rgba(210, 222, 236, 0.86)"
  };
  ctx.drawText("km", leftCur, midY + 2 * bScale, smallUnitStyle);
  leftCur += ctx.measureText("km", smallUnitStyle).width + Math.round(20 * bScale);

  // 2) 左内侧：前轮胎压与温度（带“前”微标 + 异常气压红警胶囊 + 平滑滚动数值）
  drawBottomTireReadout(ctx, leftCur, midY, bScale, "前", d.tire && d.tire.frontBar, state.rollers.tireFBar, state.rollers.tireFTemp, "left");

  // 5) 最右侧：高对比彩色驾驶模式微胶囊（亮红运动 / 海湾蓝舒适 / 极光绿经济）
  let modeTxt = "运动";
  let modeCol = "#FF4D4F";
  let modeBg = "rgba(255, 77, 79, 0.16)";
  let modeBd = "rgba(255, 77, 79, 0.45)";
  if (cfg.isFault) {
    modeTxt = "故障";
    modeCol = "#FF453A";
    modeBg = "rgba(255, 69, 58, 0.24)";
    modeBd = "rgba(255, 69, 58, 0.65)";
  } else if (cfg.isCruise) {
    modeTxt = "巡航";
    modeCol = "#38BDF8";
    modeBg = "rgba(56, 189, 248, 0.18)";
    modeBd = "rgba(56, 189, 248, 0.48)";
  } else if (!cfg.bleOn && cfg.modeKey === "comfort") {
    modeTxt = "GPS";
    modeCol = "#47A6FF";
    modeBg = "rgba(71, 166, 255, 0.18)";
    modeBd = "rgba(71, 166, 255, 0.48)";
  } else if (cfg.modeKey === "comfort") {
    modeTxt = "舒适";
    modeCol = "#47A6FF";
    modeBg = "rgba(71, 166, 255, 0.18)";
    modeBd = "rgba(71, 166, 255, 0.48)";
  } else if (cfg.modeKey === "eco") {
    modeTxt = "经济";
    modeCol = "#34EE8E";
    modeBg = "rgba(52, 238, 142, 0.16)";
    modeBd = "rgba(52, 238, 142, 0.46)";
  }
  const modeStyle = {
    size: Math.max(13.5, Math.round(19.5 * bScale)),
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: modeCol
  };
  const modeTw = ctx.measureText(modeTxt, modeStyle).width;
  const modePillW = modeTw + 18 * bScale;
  const modePillH = Math.max(24, 30 * bScale);
  const modePillX = availRight - 4 * bScale - modePillW;
  ctx.fillRect(modePillX, midY - modePillH * 0.5, modePillW, modePillH, modeBg, modePillH * 0.5);
  ctx.strokeRect(modePillX, midY - modePillH * 0.5, modePillW, modePillH, modeBd, 1, modePillH * 0.5);
  ctx.drawText(modeTxt, modePillX + modePillW * 0.5, midY, modeStyle);
  const rightTireAnchor = modePillX - Math.round(18 * bScale);

  // 4) 右内侧：后轮胎压与温度（带“后”微标 + 异常气压红警胶囊 + 平滑滚动数值）
  drawBottomTireReadout(ctx, rightTireAnchor, midY, bScale, "后", d.tire && d.tire.rearBar, state.rollers.tireRBar, state.rollers.tireRTemp, "right");

  // 3) 正中央：原视频 5 枚无框矢量 Dock 图标（消息 / 导航 / 仪表 / 音乐 / 设置）
  const dockCenterX = cfg.badgeReserveW > 0 ? (x + availW * 0.50) : (x + w * 0.50);
  const iconStep = Math.round(39 * bScale);
  for (let i = 0; i < 5; i++) {
    const icx = dockCenterX + (i - 2) * iconStep;
    const isAct = i === cfg.activeDockIdx;
    if (isAct) {
      const boxS = Math.max(22, Math.round(31 * bScale));
      const boxR = Math.max(5.5, Math.round(7.5 * bScale));
      ctx.fillRect(icx - boxS * 0.5, midY - boxS * 0.5 - 1 * bScale, boxS, boxS, "#F8FAFC", boxR);
      const pillW = Math.max(9, Math.round(12 * bScale));
      const pillH = Math.max(2.2, 3.0 * bScale);
      ctx.fillRect(icx - pillW * 0.5, midY + boxS * 0.5 + 2.6 * bScale, pillW, pillH, "#FFFFFF", pillH * 0.5);
    }
    drawVideoDockIcon(ctx, i, icx, midY - 1 * bScale, bScale * 1.08, isAct ? "#0E1218" : "rgba(216, 226, 238, 0.74)");
  }
}

function drawBottomTireReadout(ctx, anchorX, midY, sc, posLabel, rawBar, barRoller, tempRoller, alignMode) {
  const hasBar = rawBar != null && isFinite(rawBar);
  const barVal = hasBar ? Number(rawBar) : null;
  const isWarn = barVal != null && (barVal < 1.8 || barVal > 3.2);

  const tagStyle = {
    size: Math.max(9.5, Math.round(11.5 * sc)),
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: isWarn ? "#FFFFFF" : "rgba(226, 234, 244, 0.90)"
  };
  const tagS = Math.max(15, Math.round(19 * sc));

  const numStyle = {
    size: Math.max(13.5, Math.round(20.5 * sc)),
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: isWarn ? "#FF453A" : "#FFFFFF",
    monoDigits: true
  };
  const tempNumStyle = {
    size: Math.max(13, Math.round(19.5 * sc)),
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: "#F8FAFC",
    monoDigits: true
  };
  const unitStyle = {
    size: Math.max(10.5, Math.round(13.2 * sc)),
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: isWarn ? "#FF7A73" : "rgba(210, 222, 236, 0.86)"
  };
  const degUnitStyle = {
    size: unitStyle.size,
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: "rgba(210, 222, 236, 0.86)"
  };

  const w1 = measureRollingWidth(ctx, barRoller, numStyle, 1, undefined, "--");
  const w2 = ctx.measureText("bar", unitStyle).width;
  const w3 = measureRollingWidth(ctx, tempRoller, tempNumStyle, 1, undefined, "--");
  const w4 = ctx.measureText("°C", degUnitStyle).width;
  const gTag = 6 * sc;
  const g1 = 3 * sc;
  const g2 = 9 * sc;
  const g3 = 2 * sc;
  const totalW = tagS + gTag + w1 + g1 + w2 + g2 + w3 + g3 + w4;

  let curX = alignMode === "right" ? (anchorX - totalW) : anchorX;

  // 异常胎压整组高亮红警胶囊底衬，保障余光零遗漏
  if (isWarn) {
    const padX = 7 * sc;
    const warnH = Math.max(24, 30 * sc);
    ctx.fillRect(curX - padX, midY - warnH * 0.5, totalW + padX * 2, warnH, "rgba(255, 59, 48, 0.22)", 8 * sc);
    ctx.strokeRect(curX - padX, midY - warnH * 0.5, totalW + padX * 2, warnH, "rgba(255, 69, 58, 0.72)", 1.2, 8 * sc);
  }

  // 前 / 后 轮胎方位微标
  ctx.fillRect(curX, midY - tagS * 0.5, tagS, tagS, isWarn ? "#E5252A" : "rgba(255, 255, 255, 0.14)", 4.5 * sc);
  ctx.drawText(posLabel, curX + tagS * 0.5, midY + 0.5 * sc, tagStyle);
  curX += tagS + gTag;

  curX += drawRollingNumber(ctx, barRoller, curX, midY, numStyle, { stretchX: 1, align: "left", fallbackText: "--", baseAlpha: 1 }) + g1;
  ctx.drawText("bar", curX, midY + 2 * sc, unitStyle);
  curX += w2 + g2;
  curX += drawRollingNumber(ctx, tempRoller, curX, midY, tempNumStyle, { stretchX: 1, align: "left", fallbackText: "--", baseAlpha: 1 }) + g3;
  ctx.drawText("°C", curX, midY + 1.5 * sc, degUnitStyle);
}

// ============================================================================
// 7. 宽体几何字排版与原视频纯矢量图标集（零 Emoji）
// ============================================================================

function drawWideText(ctx, text, x, y, stretchX, style) {
  const s = style || {};
  const measured = ctx.measureText(text, s).width;
  const drawStyle = {
    size: s.size,
    color: s.color,
    font: s.font,
    weight: s.weight,
    align: s.align || "left",
    baseline: s.baseline || "middle",
    monoDigits: s.monoDigits !== false,
    maxWidth: s.maxWidth ? (s.maxWidth / stretchX) : undefined
  };
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(stretchX, 1);
  ctx.drawText(text, 0, 0, drawStyle);
  ctx.restore();
  return measured * stretchX;
}

function drawVideoStackedTag(ctx, x, cy, line1, line2, sc, col) {
  const tagW = 28 * sc;
  const st = {
    size: Math.max(9, Math.round(10.8 * sc)),
    weight: "heavy",
    align: "center",
    baseline: "middle",
    color: col
  };
  ctx.drawText(line1, x + tagW * 0.5, cy - 5.6 * sc, st);
  ctx.drawText(line2, x + tagW * 0.5, cy + 5.6 * sc, st);
  return tagW;
}

function drawMiniPhoneBatteryIcon(ctx, cx, cy, sc, ratio, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  // 竖向迷你手机电芯轮廓（明显区别于左上角横向汽车蓄电池图标）
  ctx.fillRect(-1.8, -7.2, 3.6, 1.6, color, 0.6);
  ctx.strokeRect(-4.0, -5.6, 8.0, 11.4, color, 1.25, 1.6);
  const fillH = Math.max(1.5, 8.2 * ZeewhoUtils.clamp(ratio, 0, 1));
  ctx.fillRect(-2.4, 4.2 - fillH, 4.8, fillH, color, 0.8);
  ctx.restore();
}

function drawCarBatteryOutlineIcon(ctx, cx, cy, sc, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  // 蓄电池顶部左右极柱与矩形外框
  ctx.fillRect(-5.6, -6.6, 3.0, 1.8, color, 0.5);
  ctx.fillRect(2.6, -6.6, 3.0, 1.8, color, 0.5);
  ctx.strokeRect(-8.2, -4.8, 16.4, 10.4, color, 1.45, 1.8);
  // 内部 - 与 + 极性微标
  ctx.drawLine(-5.2, 0.4, -2.4, 0.4, color, 1.25, "round");
  ctx.drawLine(2.4, 0.4, 5.2, 0.4, color, 1.25, "round");
  ctx.drawLine(3.8, -1.0, 3.8, 1.8, color, 1.25, "round");
  ctx.restore();
}

function drawAutoBeamLampIcon(ctx, cx, cy, sc, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.drawLine(-8.0, -3.4, -3.8, -2.2, color, 1.3, "round");
  ctx.drawLine(-8.0, 0.0, -3.8, 1.2, color, 1.3, "round");
  ctx.drawLine(-8.0, 3.4, -3.8, 4.6, color, 1.3, "round");
  ctx.beginPath();
  ctx.moveTo(-2.2, -5.2);
  ctx.lineTo(1.6, -5.2);
  ctx.quadTo(7.4, -5.2, 7.4, 0);
  ctx.quadTo(7.4, 5.2, 1.6, 5.2);
  ctx.lineTo(-2.2, 5.2);
  ctx.closePath();
  ctx.strokePath(color, 1.4, "round", "round");
  ctx.drawText("A", 2.2, 0.4, {
    size: 7.2,
    weight: "heavy",
    align: "center",
    baseline: "middle",
    color: color
  });
  ctx.restore();
}

function drawPositionLampIcon(ctx, cx, cy, sc, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  // 左侧灯碗与三束光线
  ctx.drawArc(-1.4, 0, 3.4, 100, 260, color, 1.35, "round");
  ctx.drawLine(-6.2, -3.4, -8.8, -4.6, color, 1.2, "round");
  ctx.drawLine(-6.5, 0, -9.2, 0, color, 1.2, "round");
  ctx.drawLine(-6.2, 3.4, -8.8, 4.6, color, 1.2, "round");
  // 右侧对称灯碗与三束光线
  ctx.drawArc(1.4, 0, 3.4, -80, 80, color, 1.35, "round");
  ctx.drawLine(6.2, -3.4, 8.8, -4.6, color, 1.2, "round");
  ctx.drawLine(6.5, 0, 9.2, 0, color, 1.2, "round");
  ctx.drawLine(6.2, 3.4, 8.8, 4.6, color, 1.2, "round");
  ctx.restore();
}

function drawBluetoothNoteIcon(ctx, cx, cy, sc, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.beginPath();
  ctx.moveTo(-4.4, -3.6);
  ctx.lineTo(2.4, 3.2);
  ctx.lineTo(-1.0, 6.6);
  ctx.lineTo(-1.0, -6.6);
  ctx.lineTo(2.4, -3.2);
  ctx.lineTo(-4.4, 3.6);
  ctx.strokePath(color, 1.45, "round", "round");
  // 右下角迷你音符角标（复刻原视频蓝牙音乐连接标）
  ctx.fillCircle(4.2, 4.6, 1.6, color);
  ctx.drawLine(5.5, 4.5, 5.5, -0.4, color, 1.2, "round");
  ctx.drawLine(5.5, -0.4, 7.6, 0.5, color, 1.2, "round");
  ctx.restore();
}

function drawSatelliteDishIcon(ctx, cx, cy, sc, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.drawArc(-1.2, 1.4, 5.2, 40, 225, color, 1.5, "round");
  ctx.drawLine(-1.2, 1.4, 2.6, -2.4, color, 1.4, "round");
  ctx.fillCircle(2.8, -2.6, 1.3, color);
  ctx.drawArc(0.2, 0.0, 4.5, -65, 10, color, 1.2, "round");
  ctx.drawArc(0.2, 0.0, 7.2, -62, 8, color, 1.2, "round");
  ctx.restore();
}

function drawVideoSignalBars(ctx, x, baseY, sc, litBars) {
  const bw = Math.max(1.8, 2.3 * sc);
  const step = 3.8 * sc;
  for (let i = 0; i < 4; i++) {
    const bh = (4.0 + i * 2.8) * sc;
    const col = i < litBars ? "#F8FAFC" : "rgba(255, 255, 255, 0.22)";
    ctx.fillRect(x + i * step, baseY - bh, bw, bh, col, 0.9 * sc);
  }
}

function drawVideoDockIcon(ctx, kind, cx, cy, sc, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  if (kind === 0) {
    // 1. 消息气泡图标
    ctx.beginPath();
    ctx.moveTo(-5.8, -4.8);
    ctx.lineTo(5.8, -4.8);
    ctx.lineTo(5.8, 2.8);
    ctx.lineTo(-1.2, 2.8);
    ctx.lineTo(-4.4, 5.6);
    ctx.lineTo(-4.4, 2.8);
    ctx.lineTo(-5.8, 2.8);
    ctx.closePath();
    ctx.strokePath(color, 1.4, "round", "round");
  } else if (kind === 1) {
    // 2. 导航纸飞机箭头图标
    ctx.beginPath();
    ctx.moveTo(5.6, -5.4);
    ctx.lineTo(-5.8, -0.4);
    ctx.lineTo(-0.9, 1.1);
    ctx.lineTo(0.6, 5.8);
    ctx.closePath();
    ctx.fillPath(color);
  } else if (kind === 2) {
    // 3. 仪表盘指针图标
    ctx.drawArc(0, 1.0, 6.2, 150, 390, color, 1.65, "round");
    ctx.drawLine(0, 1.2, 3.6, -2.3, color, 1.65, "round");
    ctx.fillCircle(0, 1.2, 1.4, color);
  } else if (kind === 3) {
    // 4. 双八分连音符图标
    ctx.fillCircle(-3.4, 3.8, 2.0, color);
    ctx.fillCircle(2.8, 2.8, 2.0, color);
    ctx.drawLine(-1.6, 3.6, -1.6, -4.2, color, 1.5, "round");
    ctx.drawLine(4.6, 2.6, 4.6, -5.2, color, 1.5, "round");
    ctx.drawLine(-1.6, -4.2, 4.6, -5.2, color, 2.0, "round");
  } else {
    // 5. 三横杆均衡设置图标
    ctx.drawLine(-5.6, -4.0, 5.6, -4.0, color, 1.35, "round");
    ctx.fillCircle(-1.8, -4.0, 1.5, color);
    ctx.drawLine(-5.6, 0.0, 5.6, 0.0, color, 1.35, "round");
    ctx.fillCircle(2.2, 0.0, 1.5, color);
    ctx.drawLine(-5.6, 4.0, 5.6, 4.0, color, 1.35, "round");
    ctx.fillCircle(-2.4, 4.0, 1.5, color);
  }
  ctx.restore();
}

function drawMusicSpeakerGlyph(ctx, cx, cy, sc, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.beginPath();
  ctx.moveTo(-5.8, -2.8);
  ctx.lineTo(-2.4, -2.8);
  ctx.lineTo(2.4, -6.6);
  ctx.lineTo(2.4, 6.6);
  ctx.lineTo(-2.4, 2.8);
  ctx.lineTo(-5.8, 2.8);
  ctx.closePath();
  ctx.fillPath(color);
  ctx.drawArc(2.4, 0, 4.6, -42, 42, color, 1.5, "round");
  ctx.restore();
}

function drawLargeTransportControls(ctx, cx, cy, sc) {
  const col = "#FFFFFF";
  const gap = 74 * sc;

  // 上一曲 |<
  ctx.save();
  ctx.translate(cx - gap, cy);
  ctx.scale(sc, sc);
  ctx.fillRect(-10, -9.5, 3.0, 19, col, 1);
  ctx.beginPath();
  ctx.moveTo(8.5, -9.5);
  ctx.lineTo(-5.5, 0);
  ctx.lineTo(8.5, 9.5);
  ctx.closePath();
  ctx.fillPath(col);
  ctx.restore();

  // 播放 >
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.beginPath();
  ctx.moveTo(-7.5, -11.5);
  ctx.lineTo(11.0, 0);
  ctx.lineTo(-7.5, 11.5);
  ctx.closePath();
  ctx.fillPath(col);
  ctx.restore();

  // 下一曲 >|
  ctx.save();
  ctx.translate(cx + gap, cy);
  ctx.scale(sc, sc);
  ctx.beginPath();
  ctx.moveTo(-8.5, -9.5);
  ctx.lineTo(5.5, 0);
  ctx.lineTo(-8.5, 9.5);
  ctx.closePath();
  ctx.fillPath(col);
  ctx.fillRect(7.0, -9.5, 3.0, 19, col, 1);
  ctx.restore();
}

// ============================================================================
// 8. 临界阻尼 3D 滚动数字引擎（HyperOS / SU7 丝滑数字滚轮与物理弹簧）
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

function resolvePowerUseKw(powerW, unitSetting, prevUseKw) {
  if (unitSetting.indexOf("始终千瓦") >= 0) return true;
  if (unitSetting.indexOf("始终瓦特") >= 0) return false;
  const absP = Math.abs(powerW || 0);
  if (prevUseKw) return absP >= 9800;
  return absP >= 10000;
}

function targetPowerTextRgb(hasPower, isRegen, powerW) {
  if (!hasPower) return [255, 255, 255];
  if (isRegen) return [52, 238, 142];
  if (powerW >= 4000) return [255, 224, 153];
  return [255, 255, 255];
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
      motionEcho: false,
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

  r.motionEcho = Boolean(o.motionEcho);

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

  // 精度切换（如 W <-> kW 自动切档）时做轻柔单步入场而非跨量级暴冲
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

  // 60 进制分钟/秒表 59 -> 00 顺向上滚（而非倒转 59 格）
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

  // 负号平滑淡入/滑展
  const targetSignPres = isNeg ? 1 : 0;
  const sgStep = stepCriticallyDampedSpring(r.signPres, r.signPresVel, targetSignPres, presOmega, dt);
  r.signPres = ZeewhoUtils.clamp(sgStep[0], 0, 1);
  r.signPresVel = sgStep[1];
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
    // 新高位激活（如 9 -> 10）：从略低于目标 0.55 格柔和上浮入场
    if (active && s.pres < 0.02) {
      s.pos = target - 0.55;
      s.vel = 0;
      s.holdTarget = target;
    }

    let slotTarget = target;
    if (active) {
      s.holdTarget = target;
      // 同余无损最短前向追赶：按 radix 整数倍快进隐藏圈数，当前可见数字与相位绝不跳变，方向 100% 保持
      const diff = target - s.pos;
      if (diff >= radix) {
        s.pos += Math.floor(diff / radix) * radix;
      } else if (diff <= -radix) {
        s.pos += Math.ceil(diff / radix) * radix;
      }
    } else {
      // 高位退场（如 10 -> 9）：轻柔下沉淡出并收窄宽度
      slotTarget = s.holdTarget - 0.55;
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
      if (
        (s.pres < 0.997) ||
        (frac > 0.002 && frac < 0.998) ||
        Math.abs(s.vel) > 0.02
      ) {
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
  const mStyle = {
    size: s.size,
    font: s.font,
    weight: s.weight,
    monoDigits: true
  };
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
    if (r.decimals > 0 && p === r.decimals) {
      totalW += slotDotW;
    }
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

function measureRollingWidth(ctx, r, style, stretchX, maxWidth, fallbackText) {
  return computeRollingLayout(ctx, r, style, stretchX, maxWidth, fallbackText).renderedW;
}

function quantizeAlpha(a) {
  const c = ZeewhoUtils.clamp(a, 0, 1);
  if (c >= 0.992) return 1;
  if (c <= 0.012) return 0;
  return Math.round(c * 24) / 24;
}

function drawRollingGlyph(ctx, ch, cx, cy, yOff, scaleX, scaleY, alpha, baseAlpha, charStyle) {
  const finalAlpha = quantizeAlpha(baseAlpha * alpha);
  if (finalAlpha <= 0) return;
  ctx.save();
  ctx.translate(cx, cy + yOff);
  ctx.scale(scaleX, scaleY);
  if (finalAlpha < 0.999) {
    ctx.setAlpha(finalAlpha);
  }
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
      maxWidth: o.maxWidth
    };
    if (stX !== 1) {
      drawWideText(ctx, layout.fallbackText, x, y, stX, fbStyle);
    } else {
      ctx.drawText(layout.fallbackText, x, y, fbStyle);
    }
    return layout.renderedW;
  }

  // 非主舞台次级数字在完全静止时走单次绘制极速通道（零额外开销）
  if (!r.animating && !o.alwaysPerDigit) {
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
      return Math.min(o.maxWidth || Infinity, drawWideText(ctx, txt, x, y, stX, staticStyle));
    }
    ctx.drawText(txt, x, y, staticStyle);
    const measured = ctx.measureText(txt, staticStyle).width;
    return o.maxWidth ? Math.min(o.maxWidth, measured) : measured;
  }

  const fontSize = Number(s.size) || 24;
  const charStyle = {
    size: fontSize,
    color: s.color || "#FFFFFF",
    font: s.font,
    weight: s.weight || "bold",
    align: "center",
    baseline: "middle",
    monoDigits: true
  };

  let leftX = x;
  if (align === "center") {
    leftX = x - layout.renderedW * 0.5;
  } else if (align === "right") {
    leftX = x - layout.renderedW;
  }

  const shouldClip = r.animating;
  if (shouldClip) {
    const clipHalfH = fontSize * (o.clipHalfFactor || 0.56);
    const clipPadX = Math.max(8, fontSize * 0.52);
    ctx.save();
    ctx.clipRect(leftX - clipPadX, y - clipHalfH, layout.renderedW + clipPadX * 2, clipHalfH * 2, 0);
  }

  let curX = leftX;
  const travel = fontSize * 0.72;

  // 负号滑入槽
  if (r.signPres > 0.004) {
    const sw = layout.slotSignW * r.signPres;
    const signAlpha = Math.pow(r.signPres, 1.2);
    const signScale = 0.78 + 0.22 * r.signPres;
    drawRollingGlyph(
      ctx,
      "-",
      curX + sw * 0.5,
      y,
      (1 - r.signPres) * fontSize * 0.16,
      layout.effStretchX * signScale,
      signScale,
      signAlpha,
      baseAlpha,
      charStyle
    );
    curX += sw;
  }

  // 高位 -> 低位逐槽绘制 3D 圆柱滚动滚轮
  for (let p = layout.highest; p >= 0; p--) {
    const slot = r.slots[p];
    const pres = slot.pres;
    const sw = layout.slotDigitW * pres;
    if (pres > 0.004) {
      const slotCx = curX + sw * 0.5;
      const radix = getSlotRadix(p, r.wrapMod);
      const lo = Math.floor(slot.pos);
      const frac = slot.pos - lo;
      const presScaleX = 0.84 + 0.16 * pres;
      const presScaleY = 0.82 + 0.18 * pres;
      const presAlpha = Math.pow(pres, 1.2);

      if (frac < 0.0025 || frac > 0.9975) {
        const snapped = frac > 0.5 ? (lo + 1) : lo;
        const digitChar = String(((snapped % radix) + radix) % radix);
        drawRollingGlyph(
          ctx,
          digitChar,
          slotCx,
          y,
          0,
          layout.effStretchX * presScaleX,
          presScaleY,
          presAlpha,
          baseAlpha,
          charStyle
        );
      } else {
        const dLo = String(((lo % radix) + radix) % radix);
        const dHi = String((((lo + 1) % radix) + radix) % radix);

        // 离开数字（数值增加时向上滚出，减少时从上方滚入；3D 柱面透视压扁 + 边缘自然消隐零硬切）
        const pLo = -frac;
        const absLo = frac;
        const aLo = Math.pow(Math.cos(absLo * Math.PI * 0.5), 2.15) * presAlpha;
        const syLo = (1 - 0.36 * absLo * absLo) * presScaleY;
        const sxLo = (1 - 0.10 * absLo * absLo) * presScaleX;
        const yLo = pLo * travel;

        // 进入数字（数值增加时从下方滚入，减少时向下滚出）
        const pHi = 1 - frac;
        const absHi = 1 - frac;
        const aHi = Math.pow(Math.cos(absHi * Math.PI * 0.5), 2.15) * presAlpha;
        const syHi = (1 - 0.36 * absHi * absHi) * presScaleY;
        const sxHi = (1 - 0.10 * absHi * absHi) * presScaleX;
        const yHi = pHi * travel;

        // 急加速/急减速时的微弱方向运动残影（仅高速滚动时浮现，赋予 120Hz 视觉丝滑感）
        if (r.motionEcho && Math.abs(slot.vel) > 3.2) {
          const echoStrength = ZeewhoUtils.smoothstep((Math.abs(slot.vel) - 3.2) / 6.5);
          const echoShift = ZeewhoUtils.clamp(slot.vel * 0.014, -0.13, 0.13) * travel;
          if (aLo >= aHi) {
            drawRollingGlyph(ctx, dLo, slotCx, y, yLo + echoShift, layout.effStretchX * sxLo, syLo, aLo * 0.13 * echoStrength, baseAlpha, charStyle);
          } else {
            drawRollingGlyph(ctx, dHi, slotCx, y, yHi + echoShift, layout.effStretchX * sxHi, syHi, aHi * 0.13 * echoStrength, baseAlpha, charStyle);
          }
        }

        drawRollingGlyph(ctx, dLo, slotCx, y, yLo, layout.effStretchX * sxLo, syLo, aLo, baseAlpha, charStyle);
        drawRollingGlyph(ctx, dHi, slotCx, y, yHi, layout.effStretchX * sxHi, syHi, aHi, baseAlpha, charStyle);
      }
      curX += sw;
    }

    if (r.decimals > 0 && p === r.decimals) {
      drawRollingGlyph(ctx, ".", curX + layout.slotDotW * 0.5, y, 0, layout.effStretchX, 1, 1, baseAlpha, charStyle);
      curX += layout.slotDotW;
    }
  }

  if (shouldClip) {
    ctx.restore();
  }
  return layout.renderedW;
}

function updateSymbolSlot(state, key, text, dt, omega) {
  if (!state.symbols) state.symbols = {};
  let sym = state.symbols[key];
  const nextText = String(text || "");
  if (!sym) {
    sym = { curr: nextText, prev: nextText, prog: 1, vel: 0 };
    state.symbols[key] = sym;
    return sym;
  }
  if (nextText !== sym.curr) {
    sym.prev = sym.curr;
    sym.curr = nextText;
    sym.prog = 0;
    sym.vel = 0;
  }
  if (sym.prog < 1) {
    const step = stepCriticallyDampedSpring(sym.prog, sym.vel, 1, omega || 17.0, dt);
    sym.prog = ZeewhoUtils.clamp(step[0], 0, 1);
    sym.vel = step[1];
    if (1 - sym.prog < 0.003 && Math.abs(sym.vel) < 0.02) {
      sym.prog = 1;
      sym.vel = 0;
    }
  }
  return sym;
}

function drawRollingSymbol(ctx, sym, x, y, style, opts) {
  if (!sym) return;
  const o = opts || {};
  const s = style || {};
  const baseAlpha = o.baseAlpha != null ? o.baseAlpha : 1;
  if (sym.prog >= 0.997) {
    ctx.drawText(sym.curr, x, y, s);
    return;
  }

  const fontSize = Number(s.size) || 20;
  const align = s.align || "center";
  const clipW = o.clipW || Math.max(fontSize * 5, 120);
  const clipHalfH = fontSize * 0.64;
  let clipX = x - clipW * 0.5;
  if (align === "left") clipX = x - 8;
  else if (align === "right") clipX = x - clipW + 8;

  const p = sym.prog;
  const travel = fontSize * 0.86;
  const aPrev = quantizeAlpha(baseAlpha * Math.pow(Math.cos(p * Math.PI * 0.5), 1.5));
  const aCurr = quantizeAlpha(baseAlpha * Math.pow(Math.sin(p * Math.PI * 0.5), 1.35));

  ctx.save();
  ctx.clipRect(clipX, y - clipHalfH, clipW, clipHalfH * 2, 0);

  if (aPrev > 0) {
    ctx.save();
    ctx.translate(x, y - p * travel);
    ctx.scale(1, 1 - 0.22 * p * p);
    if (aPrev < 0.999) ctx.setAlpha(aPrev);
    ctx.drawText(sym.prev, 0, 0, s);
    ctx.restore();
  }
  if (aCurr > 0) {
    const q = 1 - p;
    ctx.save();
    ctx.translate(x, y + q * travel);
    ctx.scale(1, 1 - 0.22 * q * q);
    if (aCurr < 0.999) ctx.setAlpha(aCurr);
    ctx.drawText(sym.curr, 0, 0, s);
    ctx.restore();
  }

  ctx.restore();
}

function updateAllHudRollers(state, d, cfg) {
  const dt = cfg.dt;

  // 1. 中央/导航/曲线主车速滚轮
  updateNumericRoller(state, "mainSpeed", state.speedDisplayInt, {
    dt: dt,
    decimals: 0,
    minDigits: 1,
    omega: 20.5,
    placeDecay: 2.6,
    presOmega: 17.5,
    motionEcho: true,
    valid: true
  });

  // 2. 瞬时功率滚轮（支持 W / kW 单位设置与滞回切档，负向回充平滑滑出负号）
  const liveUseKw = Boolean(state.powerUseKw);
  state.livePowerUnit = liveUseKw ? "kW" : "W";
  const liveVal = cfg.hasPower ? (liveUseKw ? (state.smoothPower / 1000) : state.powerDisplayW) : null;
  updateNumericRoller(state, "livePower", liveVal, {
    dt: dt,
    decimals: liveUseKw ? 1 : 0,
    minDigits: liveUseKw ? 2 : 1,
    omega: 21.5,
    placeDecay: 2.2,
    presOmega: 18.0,
    motionEcho: true,
    valid: cfg.hasPower
  });

  // 性能功率曲线瓦特实时瓦特槽
  updateNumericRoller(state, "livePowerW", cfg.hasPower ? state.powerDisplayW : null, {
    dt: dt,
    decimals: 0,
    minDigits: 1,
    omega: 21.0,
    placeDecay: 2.2,
    presOmega: 18.0,
    motionEcho: true,
    valid: cfg.hasPower
  });

  // 峰值输出 / 峰值回收
  const curPower = cfg.hasPower ? state.smoothPower : 0;
  const rawPeakW = cfg.bleOn && cfg.hasPower && d.battery && d.battery.peakPowerW != null && isFinite(d.battery.peakPowerW)
    ? Number(d.battery.peakPowerW)
    : null;
  const peakW = rawPeakW != null ? Math.max(rawPeakW, curPower > 0 ? curPower : 0) : null;
  const peakValid = peakW != null && peakW > 100;
  const peakUseKw = peakValid ? resolvePowerUseKw(peakW, cfg.powerUnit, false) : (cfg.powerUnit.indexOf("始终千瓦") >= 0);
  state.peakPowerUnit = peakUseKw ? "kW" : "W";
  updateNumericRoller(state, "peakPower", peakValid ? (peakUseKw ? (peakW / 1000) : Math.round(peakW)) : null, {
    dt: dt,
    decimals: peakUseKw ? 1 : 0,
    minDigits: peakUseKw ? 2 : 1,
    omega: 16.5,
    placeDecay: 2.0,
    presOmega: 16.0,
    valid: peakValid
  });

  updateNumericRoller(state, "peakPowerW", peakW != null ? Math.round(peakW) : null, {
    dt: dt,
    decimals: 0,
    minDigits: 1,
    omega: 16.5,
    placeDecay: 2.0,
    presOmega: 16.0,
    valid: peakW != null
  });

  const rawPeakReg = cfg.bleOn && cfg.hasPower && d.battery && d.battery.peakRegenW != null && isFinite(d.battery.peakRegenW)
    ? Number(d.battery.peakRegenW)
    : null;
  const peakReg = rawPeakReg != null ? Math.min(rawPeakReg, curPower < 0 ? curPower : 0) : null;
  updateNumericRoller(state, "peakRegenW", peakReg != null ? Math.round(peakReg) : null, {
    dt: dt,
    decimals: 0,
    minDigits: 1,
    omega: 16.5,
    placeDecay: 2.0,
    presOmega: 16.0,
    valid: peakReg != null
  });

  // P 档行程能耗 Wh/km
  const whValid = d.battery && d.battery.energyWh != null && d.trip && d.trip.distanceKm > 0.2;
  const whVal = whValid ? Math.round(d.battery.energyWh / d.trip.distanceKm) : 0;
  updateNumericRoller(state, "parkWh", whVal, {
    dt: dt,
    decimals: 0,
    minDigits: 1,
    omega: 16.0,
    placeDecay: 2.0,
    valid: true
  });

  // 3. 左翼里程 / 时长 / 电压 / 压差
  const distValid = d.trip && d.trip.distanceKm != null && isFinite(d.trip.distanceKm);
  updateNumericRoller(state, "tripDist", distValid ? Number(d.trip.distanceKm) : null, {
    dt: dt,
    decimals: 1,
    minDigits: 2,
    omega: 16.5,
    placeDecay: 2.2,
    valid: distValid
  });

  const durValid = d.trip && d.trip.durationSec != null && isFinite(d.trip.durationSec);
  const totalMin = durValid ? Math.max(0, Math.floor(d.trip.durationSec / 60)) : null;
  updateNumericRoller(state, "tripHrs", totalMin != null ? Math.floor(totalMin / 60) : null, {
    dt: dt,
    decimals: 0,
    minDigits: 1,
    omega: 15.0,
    valid: durValid
  });
  updateNumericRoller(state, "tripMins", totalMin != null ? (totalMin % 60) : null, {
    dt: dt,
    decimals: 0,
    minDigits: 1,
    omega: 15.5,
    wrapMod: 60,
    valid: durValid
  });

  const voltValid = d.battery && d.battery.voltage != null && isFinite(d.battery.voltage);
  updateNumericRoller(state, "voltage", voltValid ? Number(d.battery.voltage) : null, {
    dt: dt,
    decimals: 1,
    minDigits: 2,
    omega: 16.0,
    valid: voltValid
  });

  const vdiffInfo = resolveVdiffInfo(d.battery && d.battery.vdiffV);
  updateNumericRoller(state, "vdiff", vdiffInfo ? vdiffInfo.mv : null, {
    dt: dt,
    decimals: 0,
    minDigits: 1,
    omega: 16.0,
    valid: Boolean(vdiffInfo)
  });

  // 4. 顶部状态栏 SOC / 续航 / 电池温度 / 手机电量 / 时钟
  updateNumericRoller(state, "soc", cfg.hasSoc ? Math.round(d.battery.soc) : null, {
    dt: dt,
    decimals: 0,
    minDigits: 1,
    omega: 15.5,
    valid: cfg.hasSoc
  });

  const rangeValid = d.trip && d.trip.rangeKm != null && isFinite(d.trip.rangeKm);
  updateNumericRoller(state, "range", rangeValid ? Math.round(d.trip.rangeKm) : null, {
    dt: dt,
    decimals: 0,
    minDigits: 1,
    omega: 15.5,
    valid: rangeValid
  });

  const tempValid = d.battery && d.battery.tempC != null && isFinite(d.battery.tempC);
  updateNumericRoller(state, "batTemp", tempValid ? Math.round(d.battery.tempC) : null, {
    dt: dt,
    decimals: 0,
    minDigits: 1,
    omega: 14.5,
    valid: tempValid
  });

  const phoneBat = d.device && d.device.phoneBatteryPct != null && isFinite(d.device.phoneBatteryPct)
    ? ZeewhoUtils.clamp(Math.round(d.device.phoneBatteryPct), 0, 100)
    : null;
  updateNumericRoller(state, "phoneBat", phoneBat, {
    dt: dt,
    decimals: 0,
    minDigits: 1,
    omega: 14.5,
    valid: phoneBat != null
  });

  const hhmmStr = d.time && typeof d.time.hhmm === "string" ? d.time.hhmm : "";
  const clockMatch = /^(\d{1,2}):(\d{2})$/.exec(hhmmStr);
  updateNumericRoller(state, "clockH", clockMatch ? Number(clockMatch[1]) : null, {
    dt: dt,
    decimals: 0,
    minDigits: 2,
    omega: 14.5,
    valid: Boolean(clockMatch)
  });
  updateNumericRoller(state, "clockM", clockMatch ? Number(clockMatch[2]) : null, {
    dt: dt,
    decimals: 0,
    minDigits: 2,
    omega: 14.5,
    wrapMod: 60,
    valid: Boolean(clockMatch)
  });

  // 5. 底部车况通栏 ODO / 前后轮胎压与温度
  const odoValid = d.trip && d.trip.odometerKm != null && isFinite(d.trip.odometerKm);
  updateNumericRoller(state, "odo", odoValid ? Number(d.trip.odometerKm) : null, {
    dt: dt,
    decimals: 1,
    minDigits: 2,
    omega: 15.5,
    valid: odoValid
  });

  const fBar = d.tire && d.tire.frontBar != null && isFinite(d.tire.frontBar) ? Number(d.tire.frontBar) : null;
  const fTmp = d.tire && d.tire.frontTempC != null && isFinite(d.tire.frontTempC) ? Math.round(d.tire.frontTempC) : null;
  const rBar = d.tire && d.tire.rearBar != null && isFinite(d.tire.rearBar) ? Number(d.tire.rearBar) : null;
  const rTmp = d.tire && d.tire.rearTempC != null && isFinite(d.tire.rearTempC) ? Math.round(d.tire.rearTempC) : null;
  updateNumericRoller(state, "tireFBar", fBar, { dt: dt, decimals: 1, minDigits: 2, omega: 14.5, valid: fBar != null });
  updateNumericRoller(state, "tireFTemp", fTmp, { dt: dt, decimals: 0, minDigits: 1, omega: 14.5, valid: fTmp != null });
  updateNumericRoller(state, "tireRBar", rBar, { dt: dt, decimals: 1, minDigits: 2, omega: 14.5, valid: rBar != null });
  updateNumericRoller(state, "tireRTemp", rTmp, { dt: dt, decimals: 0, minDigits: 1, omega: 14.5, valid: rTmp != null });

  // 6. GT 音乐计时器 mm:ss
  const durSec = durValid ? Math.max(0, Math.floor(d.trip.durationSec)) : 122;
  const curTrackSec = durSec % 165;
  updateNumericRoller(state, "musicMin", Math.floor(curTrackSec / 60), {
    dt: dt,
    decimals: 0,
    minDigits: 2,
    omega: 15.0,
    valid: true
  });
  updateNumericRoller(state, "musicSec", curTrackSec % 60, {
    dt: dt,
    decimals: 0,
    minDigits: 2,
    omega: 16.5,
    wrapMod: 60,
    valid: true
  });

  // 7. 档位字母徽章与功率状态标题垂直滚入槽
  const gearLetter = cfg.isFault ? "!" : (cfg.isCruise ? "C" : (cfg.rawGear || (cfg.bleOn ? "D" : "G")));
  updateSymbolSlot(state, "gearSym", gearLetter, dt, 18.0);

  const isHighOut = cfg.hasPower && curPower >= 4000;
  const powerTitle = cfg.isRegen ? "动能回收" : (isHighOut ? "高能输出" : "瞬时功率");
  updateSymbolSlot(state, "powerTitleSym", powerTitle, dt, 16.0);
}

// ============================================================================
// 9. 状态颜色映射、格式化与 ZeewhoLayout 兼容降级辅助函数
// ============================================================================

function resolveVdiffInfo(vdiffV) {
  if (vdiffV === null || vdiffV === undefined || !isFinite(vdiffV)) return null;
  const raw = Number(vdiffV);
  const mv = Math.max(0, Math.round(raw > 5 ? raw : raw * 1000));
  const text = `Δ${mv}mV`;
  if (mv <= 20) return { mv: mv, text: text, color: "#34EE8E", warn: false };
  if (mv <= 40) return { mv: mv, text: text, color: "#5CC8FF", warn: false };
  if (mv <= 70) return { mv: mv, text: text, color: "#FFC43D", warn: false };
  return { mv: mv, text: text, color: "#FF453A", warn: true };
}

function resolveFontScale(rawVal, minRatio, maxRatio) {
  const n = Number(rawVal);
  if (!isFinite(n) || n <= 0) return 1.0;
  // 兼容百分比（如 75..140）与小数倍率（如 0.75..1.40）两种写法
  const ratio = n > 5 ? (n / 100) : n;
  return ZeewhoUtils.clamp(ratio, minRatio, maxRatio);
}

function resolveModeKey(driveStyle, vehicleMode, bleOn) {
  if (driveStyle.indexOf("舒适") >= 0) return "comfort";
  if (driveStyle.indexOf("经济") >= 0) return "eco";
  if (driveStyle.indexOf("运动") >= 0) return "sport";
  // data.drive.mode 标准键：eco / street / sport（0x59 01AA 模式档）
  const m = String(vehicleMode || "").trim();
  const lower = m.toLowerCase();
  if (!bleOn && !m) return "comfort";
  if (lower === "eco" || m.indexOf("经济") >= 0) return "eco";
  if (lower === "sport" || m.indexOf("运动") >= 0) return "sport";
  if (lower === "street" || m.indexOf("街道") >= 0 || m.indexOf("标准") >= 0) return "comfort";
  return "comfort";
}

function resolveAmbientGlowRgb(ambientGlow, modeKey, isFault, isLowSoc) {
  if (isFault || isLowSoc) return [226, 28, 36];
  if (ambientGlow === "烈焰红") return [218, 24, 34];
  if (ambientGlow === "海湾蓝") return [24, 108, 232];
  if (ambientGlow === "极光绿") return [22, 184, 88];
  if (modeKey === "comfort") return [24, 108, 232];
  if (modeKey === "eco") return [22, 184, 88];
  return [218, 24, 34];
}

function targetPillarRgb(centerView, isPark, isRegen, isFullBoost, isLowSoc, hasPower, powerW) {
  if (isLowSoc) return [255, 48, 48];
  if (isRegen) return [0, 232, 96];
  if (isFullBoost) return [184, 51, 255];
  if (isPark) return [255, 218, 92];
  if (centerView === "澎湃GT音乐") return [116, 226, 255];
  if (hasPower && powerW > 380) {
    const t = ZeewhoUtils.clamp((powerW - 380) / 2200, 0, 1);
    return [
      Math.round(ZeewhoUtils.lerp(56, 24, t)),
      Math.round(ZeewhoUtils.lerp(184, 96, t)),
      255
    ];
  }
  return [64, 188, 255];
}

function formatVideoPower(powerW, unitSetting) {
  if (powerW === null || powerW === undefined || !isFinite(powerW)) {
    return { num: "--", unit: unitSetting.indexOf("千瓦") >= 0 ? "kW" : "W" };
  }
  const alwaysKw = unitSetting.indexOf("始终千瓦") >= 0;
  const alwaysW = unitSetting.indexOf("始终瓦特") >= 0;
  if (alwaysKw || (!alwaysW && Math.abs(powerW) >= 10000)) {
    return { num: (powerW / 1000).toFixed(1), unit: "kW" };
  }
  return { num: String(Math.round(powerW)), unit: "W" };
}

function formatMmSs(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return (mm < 10 ? "0" : "") + mm + ":" + (ss < 10 ? "0" : "") + ss;
}

function copyMetricsWithSafe(m, safeRect) {
  return {
    w: m.w, h: m.h, pw: m.pw, ph: m.ph, sx: m.sx, sy: m.sy, u: m.u,
    aspect: m.aspect, logicalAspect: m.logicalAspect, aspectText: m.aspectText,
    insets: m.insets, safe: safeRect,
    isNarrow: m.isNarrow, isUltraWide: m.isUltraWide,
    showScreenInfo: m.showScreenInfo, hostHandled: m.hostHandled,
    px: m.px, py: m.py, sp: m.sp
  };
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
      const aspectText = s.aspectText || (typeof U.formatAspectRatio === "function" ? U.formatAspectRatio(pw, ph) : `${(pw / ph).toFixed(2)}:1`);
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
