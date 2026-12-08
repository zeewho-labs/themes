/// <reference path="../../devkit/types/zeewho-theme.d.ts" />

ZeewhoTheme.register({
  onInit(env, state) {
    state.env = env || { width: 1024, height: 600, pixelWidth: 1024, pixelHeight: 600 };
    if (!state.inited) {
      state.smoothSpeed = 0;
      state.smoothPower = 0;
      state.smoothSoc = 0;
      state.navMix = 0;
      state.nitroMix = 0;
      state.pillarR = 56;
      state.pillarG = 182;
      state.pillarB = 255;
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
    const showPowerWings = settings.showPowerWings !== false;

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

    // 氮气全功率加速触发强度（功率 >= 4200W 或无功率传感器时高速 >= 80% 量程）
    const isFullBoost = !isRegen && !isPark && (hasPower ? (rawPower >= 4200) : (rawSpeed >= scaleMax * 0.82));

    if (!state.inited) {
      state.smoothSpeed = rawSpeed;
      state.smoothPower = rawPower;
      state.smoothSoc = rawSoc;
      state.navMix = navActive ? 1 : 0;
      state.nitroMix = isFullBoost ? 1 : 0;
      const initRgb = targetPillarRgb(centerView, isPark, isRegen, isFullBoost, isLowSoc, hasPower, rawPower);
      state.pillarR = initRgb[0];
      state.pillarG = initRgb[1];
      state.pillarB = initRgb[2];
      state.powerHistory = [0, 220, 480, 620, 540, 420, 980, 1850, 2400, 1650, rawPower];
      state.histSampleTimer = 0;
      state.inited = true;
    } else {
      state.smoothSpeed = ZeewhoUtils.damp(state.smoothSpeed, rawSpeed, 13, dt);
      state.smoothPower = ZeewhoUtils.damp(state.smoothPower, rawPower, 11, dt);
      state.smoothSoc = ZeewhoUtils.damp(state.smoothSoc, rawSoc, 8, dt);
      state.navMix = ZeewhoUtils.damp(state.navMix, navActive ? 1 : 0, 10, dt);
      state.nitroMix = ZeewhoUtils.damp(state.nitroMix, isFullBoost ? 1 : 0, 7.5, dt);

      const tRgb = targetPillarRgb(centerView, isPark, isRegen, isFullBoost, isLowSoc, hasPower, state.smoothPower);
      state.pillarR = ZeewhoUtils.damp(state.pillarR, tRgb[0], 7, dt);
      state.pillarG = ZeewhoUtils.damp(state.pillarG, tRgb[1], 7, dt);
      state.pillarB = ZeewhoUtils.damp(state.pillarB, tRgb[2], 7, dt);
    }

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
    const pillarMarginX = Math.round(ZeewhoUtils.clamp(safe.w * 0.036, 22 * u, 54 * u));
    const pillarW = Math.max(10, Math.round(15 * u));
    const stageGutter = showPowerWings
      ? (pillarMarginX + Math.round(pillarW * 0.5 + 22 * u))
      : Math.round(ZeewhoUtils.clamp(safe.w * 0.035, 22 * u, 48 * u));

    const stageX = safe.x + stageGutter;
    const stageRight = safe.right - stageGutter;
    const stageW = Math.max(240, stageRight - stageX);
    const stageMidX = stageX + stageW * 0.5;

    const topBarY = safe.y + Math.round(safe.h * 0.032);
    const topBarH = Math.round(ZeewhoUtils.clamp(safe.h * 0.092, 38 * u, 60 * u));
    const botLineY = safe.y + Math.round(safe.h * 0.858);
    const stageTop = topBarY + topBarH + Math.round(4 * sy);
    const stageH = Math.max(140, botLineY - stageTop);

    // 3. 底部模式氛围光晕 + 细密斜向碳纤网格纹理（严格裁剪在底部分割线之上）
    const showHudGlow = centerView === "智驾主仪表" && ambientGlow !== "关闭";
    if (showHudGlow) {
      const glowRgb = resolveAmbientGlowRgb(ambientGlow, modeKey, isFault, isLowSoc);
      drawBottomHorizonGlow(ctx, stageX, stageTop, stageW, stageH, stageMidX, botLineY, glowRgb, lowPulse, u);
    }

    // 4. 全电门氮气加速特效（SU7 Ultra 黄金点阵 / SU7 星芒流光）
    if (centerView === "智驾主仪表" && nitroFx !== "关闭" && state.nitroMix > 0.03 && state.navMix < 0.85) {
      const fxAlpha = state.nitroMix * (1 - state.navMix * 0.85);
      const hudMidY = stageTop + stageH * 0.465;
      ctx.save();
      ctx.clipRect(stageX, topBarY, stageW, botLineY - topBarY, 0);
      if (nitroFx.indexOf("Ultra") >= 0) {
        drawSu7UltraGoldenMatrix(ctx, stageMidX, hudMidY, stageW, stageH, now, fxAlpha, u);
      } else {
        drawSu7WarpSpeedRays(ctx, stageMidX, hudMidY, stageW, stageH, now, fxAlpha, u);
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
          mediaTitle: mediaTitle
        });
      } else if (centerView === "性能功率曲线") {
        drawPowerTelemetryCurveStage(ctx, stageX, stageTop, stageW, stageH, d, state, {
          u: u,
          bleOn: bleOn,
          hasPower: hasPower,
          powerUnit: powerUnit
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
          rawGear: rawGear,
          modeKey: modeKey,
          powerUnit: powerUnit,
          lowPulse: lowPulse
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
        powerUnit: powerUnit
      });
    }

    // 6. 原视频 1:1 顶部状态栏（含电池下方绿色圆角电量进度条、居中 READY、蓝牙音符+卫星+信号+温度+时钟）
    drawVideoTopStatusBar(ctx, stageX, topBarY, stageW, topBarH, d, {
      u: u,
      bleOn: bleOn,
      hasSoc: hasSoc,
      socRatio: socRatio,
      isLowSoc: isLowSoc,
      isPark: isPark,
      isFault: isFault,
      isCruise: isCruise,
      lowPulse: lowPulse
    });

    // 7. 原视频 1:1 底部通栏细线 + 总里程 + 前后双轮胎压胎温 + 5 枚无框 Dock 图标 + 右侧彩色模式字
    const innerM = copyMetricsWithSafe(m, L.inset(safe, 0, stageGutter, 0, stageGutter));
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

    // Dock 高亮页签索引：0 消息 | 1 导航 | 2 仪表 | 3 音乐 | 4 设置
    const activeDockIdx = navActive ? 1 : (centerView === "澎湃GT音乐" ? 3 : 2);
    drawVideoBottomDockBar(ctx, stageX, botLineY, stageW, safe.bottom - botLineY, d, {
      u: u,
      bleOn: bleOn,
      isFault: isFault,
      isCruise: isCruise,
      modeKey: modeKey,
      activeDockIdx: activeDockIdx,
      badgeReserveW: badgeReserveW
    });

    // 8. 绘制外侧左右对称全高流光氛围灯柱（置于最上层展现真实物理导光条漫反射光晕）
    if (showPowerWings) {
      const pillarTop = safe.y + Math.round(safe.h * 0.135);
      const pillarH = Math.max(100, Math.round(safe.h * 0.725));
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

function drawSu7UltraGoldenMatrix(ctx, cx, cy, stageW, stageH, now, alpha, u) {
  // 复刻原视频 frame_12：SU7 Ultra 全电门环形黄金点阵脉冲光场
  const step = Math.max(17, Math.round(23 * u));
  const maxRx = Math.min(stageW * 0.36, 300 * u);
  const maxRy = Math.min(stageH * 0.54, 235 * u);
  const cols = Math.floor(maxRx / step);
  const rows = Math.floor(maxRy / step);

  ctx.save();
  for (let r = -rows; r <= rows; r++) {
    for (let c = -cols; c <= cols; c++) {
      const dx = c * step;
      const dy = r * step;
      const nx = dx / Math.max(1, maxRx);
      const ny = dy / Math.max(1, maxRy);
      const radSq = nx * nx + ny * ny;
      if (radSq > 1.0 || radSq < 0.075) continue;

      const dist = Math.sqrt(radSq);
      const wave = 0.55 + 0.45 * Math.sin(dist * 7.2 - now * 9.0);
      const edgeFade = ZeewhoUtils.smoothstep(1.02 - dist);
      const centerClear = ZeewhoUtils.smoothstep((dist - 0.24) / 0.18);
      const a = alpha * edgeFade * centerClear * (0.35 + 0.65 * wave);
      if (a < 0.04) continue;

      const px = cx + dx;
      const py = cy + dy;
      const dotR = (2.8 + 2.0 * wave) * u;

      // 向外微拉伸彗星尾迹（复刻 frame_12 点阵放射感）
      const tailX = px + nx * 6.8 * u;
      const tailY = py + ny * 6.8 * u;
      ctx.drawLine(
        px,
        py,
        tailX,
        tailY,
        `rgba(255, 156, 16, ${(a * 0.72).toFixed(3)})`,
        dotR * 1.75,
        "round"
      );
      ctx.fillCircle(px, py, dotR, `rgba(255, 224, 112, ${Math.min(1, a * 1.05).toFixed(3)})`);
    }
  }
  ctx.restore();
}

function drawSu7WarpSpeedRays(ctx, cx, cy, stageW, stageH, now, alpha, u) {
  // 复刻原视频 frame_14：SU7 星芒放射加速流光线
  const rayCount = 32;
  const innerBase = Math.min(stageH * 0.25, 102 * u);
  const outerMax = Math.min(stageW * 0.42, 285 * u);

  ctx.save();
  for (let i = 0; i < rayCount; i++) {
    const angle = (i / rayCount) * Math.PI * 2 + 0.09;
    const seed = ((i * 73) % 19) / 19;
    const phase = (now * (1.35 + seed * 0.75) + seed) % 1;
    const r0 = ZeewhoUtils.lerp(innerBase, outerMax * 0.72, phase);
    const len = (28 + seed * 48) * u * (0.55 + phase * 0.8);
    const r1 = Math.min(outerMax, r0 + len);
    if (r1 <= r0 + 2) continue;

    const fade = Math.sin(phase * Math.PI) * alpha;
    if (fade < 0.04) continue;

    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const yScale = 0.78;
    ctx.drawLine(
      cx + cosA * r0,
      cy + sinA * r0 * yScale,
      cx + cosA * r1,
      cy + sinA * r1 * yScale,
      i % 3 === 0
        ? `rgba(130, 214, 255, ${(fade * 0.78).toFixed(3)})`
        : `rgba(245, 250, 255, ${(fade * 0.72).toFixed(3)})`,
      (1.2 + phase * 1.4) * u,
      "round"
    );
  }
  ctx.restore();
}

// ============================================================================
// 2. 原视频 1:1 顶部状态眉栏
// ============================================================================

function drawVideoTopStatusBar(ctx, x, y, w, h, d, cfg) {
  const tScale = Math.min(cfg.u, w / 760);
  const midY = y + h * 0.44;

  // --- 左侧：[蓄电池图标] + 136km + 底部绿色圆角 SOC 进度条 + 自动远近光/示廓灯 + TCS ON / ABS ON ---
  let curX = x + 4 * tScale;
  const batStartX = curX;

  const batCol = cfg.isLowSoc ? "#FF3B30" : "rgba(245, 248, 252, 0.92)";
  drawCarBatteryOutlineIcon(ctx, curX + 9 * tScale, midY, tScale, batCol);
  curX += 24 * tScale;

  const rangeValid = d.trip && d.trip.rangeKm != null && isFinite(d.trip.rangeKm);
  const rangeStr = rangeValid ? `${Math.round(d.trip.rangeKm)}km` : "--km";
  const rangeStyle = {
    size: Math.max(12, 16.5 * tScale),
    weight: "bold",
    baseline: "middle",
    color: cfg.isLowSoc ? "#FF453A" : "#F8FAFC",
    monoDigits: true
  };
  ctx.drawText(rangeStr, curX, midY, rangeStyle);
  const rangeW = ctx.measureText(rangeStr, rangeStyle).width;
  curX += rangeW;

  // 蓄电池+续航正下方的 4px 翠绿圆角电量条（原视频极具辨识度的细节！）
  const socBarW = Math.max(54 * tScale, curX - batStartX);
  const socBarH = Math.max(3, 4.2 * tScale);
  const socBarY = midY + 12.5 * tScale;
  ctx.fillRect(batStartX, socBarY, socBarW, socBarH, "rgba(255, 255, 255, 0.18)", socBarH * 0.5);
  if (cfg.hasSoc && cfg.socRatio > 0.01) {
    const socCol = cfg.isLowSoc ? "#FF3B30" : "#3CE669";
    ctx.save();
    ctx.setAlpha(cfg.lowPulse);
    ctx.fillRect(batStartX, socBarY, Math.max(socBarH, socBarW * cfg.socRatio), socBarH, socCol, socBarH * 0.5);
    ctx.restore();
  }

  curX = batStartX + socBarW + 13 * tScale;

  // 绿色自动大灯 (A) 图标 + 绿色双侧示廓灯图标
  const lampCol = cfg.bleOn ? "#3CE669" : "rgba(255, 255, 255, 0.24)";
  if (!cfg.isPark) {
    drawAutoBeamLampIcon(ctx, curX + 8 * tScale, midY + 1 * tScale, tScale, lampCol);
    curX += 21 * tScale;
  }
  drawPositionLampIcon(ctx, curX + 10 * tScale, midY + 1 * tScale, tScale, lampCol);
  curX += 25 * tScale;

  // TCS ON/OFF 与 ABS ON 双层紧凑微标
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
    ) + 5 * tScale;
    curX += drawVideoStackedTag(ctx, curX, midY + 1 * tScale, "ABS", "ON", tScale, "#F8FAFC") + 8 * tScale;
  } else {
    curX += drawVideoStackedTag(ctx, curX, midY + 1 * tScale, "TCS", "--", tScale, "rgba(255,255,255,0.32)") + 5 * tScale;
    curX += drawVideoStackedTag(ctx, curX, midY + 1 * tScale, "ABS", "--", tScale, "rgba(255,255,255,0.32)") + 8 * tScale;
  }

  // 低电量告警醒目红标
  if (cfg.isLowSoc) {
    const lowText = `${Math.round(d.battery.soc)}% 低电`;
    const lowStyle = {
      size: Math.max(9.5, 11.5 * tScale),
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: "#FFFFFF",
      monoDigits: true
    };
    const pillW = ctx.measureText(lowText, lowStyle).width + 12 * tScale;
    const pillH = 18 * tScale;
    ctx.save();
    ctx.setAlpha(cfg.lowPulse);
    ctx.fillRect(curX, midY - pillH * 0.5, pillW, pillH, "#E5252A", 4 * tScale);
    ctx.drawText(lowText, curX + pillW * 0.5, midY, lowStyle);
    ctx.restore();
  }

  // --- 正中央：READY（P 档驻车时隐藏，与原视频 frame_02 一致） ---
  if (!cfg.isPark) {
    let centerTag = "READY";
    let centerCol = "#3CE669";
    if (cfg.isFault) {
      centerTag = "FAULT";
      centerCol = "#FF3B30";
    } else if (cfg.isCruise) {
      centerTag = "CRUISE";
      centerCol = "#38BDF8";
    } else if (!cfg.bleOn) {
      centerTag = "GPS";
      centerCol = "#3898FF";
    }
    ctx.drawText(centerTag, x + w * 0.5, midY + 1 * tScale, {
      size: Math.max(13, 18 * tScale),
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: centerCol,
      kern: 1.2 * tScale
    });
  }

  // --- 右侧：[蓝色蓝牙音符] + [白色卫星雷达] + [4格信号] + 24° + 23:40 ---
  let rightX = x + w - 4 * tScale;
  const clockStr = (d.time && d.time.hhmm) || "--:--";
  const clockStyle = {
    size: Math.max(13, 18 * tScale),
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: "#F8FAFC",
    monoDigits: true
  };
  ctx.drawText(clockStr, rightX, midY + 1 * tScale, clockStyle);
  rightX -= ctx.measureText(clockStr, clockStyle).width + 13 * tScale;

  const tempValid = d.battery && d.battery.tempC != null && isFinite(d.battery.tempC);
  const tempStr = tempValid ? `${Math.round(d.battery.tempC)}°` : "--°";
  const tempStyle = {
    size: Math.max(12.5, 17 * tScale),
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: "#F8FAFC",
    monoDigits: true
  };
  ctx.drawText(tempStr, rightX, midY + 1 * tScale, tempStyle);
  rightX -= ctx.measureText(tempStr, tempStyle).width + 12 * tScale;

  const gpsFix = Boolean((d.gps && d.gps.hasFix) || (d.speed && d.speed.source === "gps"));
  const sigCount = cfg.bleOn ? 4 : (gpsFix ? 3 : 1);
  drawVideoSignalBars(ctx, rightX - 14 * tScale, midY + 7 * tScale, tScale, sigCount);
  rightX -= 22 * tScale;

  drawSatelliteDishIcon(ctx, rightX - 7 * tScale, midY + 1 * tScale, tScale, gpsFix ? "#F1F5F9" : "rgba(255,255,255,0.28)");
  rightX -= 21 * tScale;

  drawBluetoothNoteIcon(ctx, rightX - 7 * tScale, midY + 1 * tScale, tScale, cfg.bleOn ? "#2B7BFF" : "rgba(255,255,255,0.25)");
}

// ============================================================================
// 3. 原视频 1:1 智驾主仪表视图（SU7 翻转屏三列无框架构）
// ============================================================================

function drawSu7DrivingHudStage(ctx, stageX, stageTop, stageW, stageH, d, state, cfg) {
  const cScale = Math.min(stageH / 425, stageW / 850);
  const midX = stageX + stageW * 0.5;
  const midY = stageTop + stageH * 0.475;

  // --- 中央：宽体几何巨幅时速（或 P 档） + 左右对称内弯弧形滚动速度标尺 ---
  if (cfg.isPark) {
    drawWideText(ctx, "P", midX, midY + 2 * cScale, 1.12, {
      size: Math.round(108 * cScale),
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: "#F8FAFC",
      monoDigits: true
    });
  } else {
    const speedStr = String(Math.round(state.smoothSpeed));
    drawWideText(ctx, speedStr, midX, midY - 6 * cScale, 1.16, {
      size: Math.round(112 * cScale),
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: "#FFFFFF",
      monoDigits: true,
      maxWidth: 166 * cScale
    });

    ctx.drawText("km/h", midX, midY + 67 * cScale, {
      size: Math.max(12, Math.round(17.5 * cScale)),
      weight: "medium",
      align: "center",
      baseline: "middle",
      color: "rgba(241, 245, 249, 0.85)"
    });
  }

  // 经济模式（frame_04）自动收起两侧弧形标尺呈现极简视界；运动/舒适模式展开双侧滚动速度带
  if (cfg.modeKey !== "eco") {
    const pointerCol = cfg.isFault
      ? "#FF3B30"
      : (cfg.modeKey === "sport" || cfg.isPark ? "#E62429" : "#F8FAFC");
    drawScrollingSpeedBrackets(ctx, midX, midY, cScale, cfg.isPark ? 0 : state.smoothSpeed, pointerCol);
  }

  // --- 左翼无框模块：本次里程 km + 水平圆角进度条 + 用时 h min ---
  const wingW = Math.round(166 * cScale);
  const leftX = Math.max(stageX + 6 * cScale, midX - Math.round(386 * cScale));
  drawFramelessLeftTripWing(ctx, leftX, midY, wingW, cScale, d, cfg);

  // --- 右翼无框模块：(D) 圆环档位徽章 + 70% 零点双向无极水平功率条（正向左增 / 回充右增） ---
  const gearCx = midX + Math.round(186 * cScale);
  const rightBarX = gearCx + Math.round(30 * cScale);
  const rightBarW = Math.min(wingW, Math.max(92 * cScale, stageX + stageW - 6 * cScale - rightBarX));
  drawFramelessRightPowerWing(ctx, gearCx, rightBarX, midY, rightBarW, cScale, d, state, cfg);
}

function drawScrollingSpeedBrackets(ctx, midX, midY, sc, speedVal, pointerCol) {
  // 左右对称大半径内弯圆弧 ( | 与 | )
  const vertexOffset = 154 * sc;
  const arcR = 295 * sc;
  const halfAngle = 22.8;

  // 左外弧 `(`：圆心在右侧 midX + (arcR - vertexOffset)
  const leftArcCx = midX + (arcR - vertexOffset);
  ctx.drawArc(leftArcCx, midY, arcR, 180 - halfAngle, 180 + halfAngle, "rgba(248, 250, 252, 0.90)", Math.max(1.6, 2.5 * sc), "round");

  // 右外弧 `)`：圆心在左侧 midX - (arcR - vertexOffset)
  const rightArcCx = midX - (arcR - vertexOffset);
  ctx.drawArc(rightArcCx, midY, arcR, -halfAngle, halfAngle, "rgba(248, 250, 252, 0.90)", Math.max(1.6, 2.5 * sc), "round");

  // 内侧垂直滚动速度带（每 1 km/h 一格短刻度，每 10 km/h 一格长刻度并在外弧与刻度之间标注数字）
  const pxPerKmh = 7.4 * sc;
  const maxHalfSpan = 94 * sc;
  const numMaxHalfSpan = 78 * sc;
  const baseKmh = Math.floor(speedVal);
  const minK = baseKmh - 14;
  const maxK = baseKmh + 14;

  const tickInnerOff = 104 * sc;
  const minorOuterOff = 113 * sc;
  const majorOuterOff = 118 * sc;
  const numOff = 131 * sc;

  for (let k = minK; k <= maxK; k++) {
    const dy = (speedVal - k) * pxPerKmh;
    if (Math.abs(dy) > maxHalfSpan) continue;

    const ty = midY + dy;
    const norm = Math.abs(dy) / maxHalfSpan;
    const fade = ZeewhoUtils.clamp(1 - Math.pow(norm, 2.5), 0.14, 1);
    const isMajor = ((k % 10) + 10) % 10 === 0;
    const outerOff = isMajor ? majorOuterOff : minorOuterOff;
    const lw = (isMajor ? 2.0 : 1.35) * sc;
    const col = `rgba(241, 245, 249, ${(fade * (isMajor ? 0.94 : 0.72)).toFixed(3)})`;

    // 左侧水平刻度线与整十数字
    ctx.drawLine(midX - outerOff, ty, midX - tickInnerOff, ty, col, lw, "butt");
    // 右侧镜像水平刻度线
    ctx.drawLine(midX + tickInnerOff, ty, midX + outerOff, ty, col, lw, "butt");

    if (isMajor && k >= 0 && Math.abs(dy) <= numMaxHalfSpan) {
      const numNorm = Math.abs(dy) / numMaxHalfSpan;
      const numFade = ZeewhoUtils.clamp(1 - Math.pow(numNorm, 2.8), 0.20, 1);
      const labelStyle = {
        size: Math.max(9.5, Math.round(12.5 * sc)),
        weight: "bold",
        align: "center",
        baseline: "middle",
        color: `rgba(248, 250, 252, ${(numFade * 0.94).toFixed(3)})`,
        monoDigits: true
      };
      ctx.drawText(String(k), midX - numOff, ty, labelStyle);
      ctx.drawText(String(k), midX + numOff, ty, labelStyle);
    }
  }

  // 正中水平切线指针（从外弯弧贯穿数字区切入刻度梯）
  const ptrOuter = vertexOffset - 1 * sc;
  const ptrInner = tickInnerOff - 3 * sc;
  ctx.drawLine(midX - ptrOuter, midY, midX - ptrInner, midY, pointerCol, Math.max(2, 3.2 * sc), "butt");
  ctx.drawLine(midX + ptrInner, midY, midX + ptrOuter, midY, pointerCol, Math.max(2, 3.2 * sc), "butt");
}

function drawFramelessLeftTripWing(ctx, x, midY, w, sc, d, cfg) {
  // 上方：2.0 km（宽体粗数字 + 次级单位）
  const distValid = d.trip && d.trip.distanceKm != null && isFinite(d.trip.distanceKm);
  const distStr = distValid ? d.trip.distanceKm.toFixed(1) : "--";
  const numSize = Math.max(15, Math.round(25 * sc));
  const unitSize = Math.max(10.5, Math.round(14.5 * sc));
  const topY = midY - 23 * sc;

  const distAdv = drawWideText(ctx, distStr, x, topY, 1.14, {
    size: numSize,
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: "#F8FAFC",
    monoDigits: true
  });
  ctx.drawText("km", x + distAdv + 5 * sc, topY + 2 * sc, {
    size: unitSize,
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: "rgba(203, 213, 225, 0.85)"
  });

  // 中间：水平圆角亮白进度条（低电时脉冲红警）
  const barH = Math.max(3, 4.5 * sc);
  const barY = midY - barH * 0.5;
  ctx.fillRect(x, barY, w, barH, "#485162", barH * 0.5);
  const fillRatio = cfg.hasSoc
    ? ZeewhoUtils.clamp(cfg.socRatio, 0.04, 1)
    : (distValid ? ZeewhoUtils.clamp(0.25 + ((d.trip.distanceKm % 10) / 10) * 0.75, 0.2, 1) : 0);
  if (fillRatio > 0.01) {
    ctx.save();
    if (cfg.isLowSoc) ctx.setAlpha(cfg.lowPulse);
    ctx.fillRect(x, barY, Math.max(barH, w * fillRatio), barH, cfg.isLowSoc ? "#FF3B30" : "#FFFFFF", barH * 0.5);
    ctx.restore();
  }

  // 下方：0 h 12 min（宽体粗数字 + 次级 h / min 单位）
  const botY = midY + 25 * sc;
  const durValid = d.trip && d.trip.durationSec != null && isFinite(d.trip.durationSec);
  const totalMin = durValid ? Math.max(0, Math.floor(d.trip.durationSec / 60)) : null;
  const hrsStr = totalMin != null ? String(Math.floor(totalMin / 60)) : "--";
  const minsStr = totalMin != null ? String(totalMin % 60) : "--";

  let curX = x;
  const durNumSize = Math.max(14, Math.round(23.5 * sc));
  curX += drawWideText(ctx, hrsStr, curX, botY, 1.14, {
    size: durNumSize,
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: "#F8FAFC",
    monoDigits: true
  }) + 4 * sc;

  const hStyle = {
    size: unitSize,
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: "rgba(203, 213, 225, 0.82)"
  };
  ctx.drawText("h", curX, botY + 2 * sc, hStyle);
  curX += ctx.measureText("h", hStyle).width + 7 * sc;

  curX += drawWideText(ctx, minsStr, curX, botY, 1.14, {
    size: durNumSize,
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: "#F8FAFC",
    monoDigits: true
  }) + 4 * sc;

  ctx.drawText("min", curX, botY + 2 * sc, hStyle);
}

function drawFramelessRightPowerWing(ctx, gearCx, barX, midY, barW, sc, d, state, cfg) {
  const barRight = barX + barW;
  const topY = midY - 23 * sc;
  const botY = midY + 25 * sc;
  const barH = Math.max(3, 4.6 * sc);

  // P 档驻车态（复刻原视频 frame_02：隐藏 (D) 环，显示 行程能耗 / 0 Wh/km）
  if (cfg.isPark) {
    ctx.drawText("行程能耗", barRight, topY, {
      size: Math.max(11.5, Math.round(16 * sc)),
      weight: "bold",
      align: "right",
      baseline: "middle",
      color: "rgba(226, 232, 240, 0.88)"
    });
    ctx.fillRect(barX, midY - barH * 0.5, barW, barH, "#485162", barH * 0.5);

    const whValid = d.battery && d.battery.energyWh != null && d.trip && d.trip.distanceKm > 0.2;
    const whNum = whValid ? String(Math.round(d.battery.energyWh / d.trip.distanceKm)) : "0";
    drawRightAlignedValueWithUnit(ctx, whNum, "Wh/km", barRight, botY, sc);
    return;
  }

  // 行驶态：(D) 圆环档位徽章
  const gearR = Math.max(12, 17.5 * sc);
  const gearLetter = cfg.isFault ? "!" : (cfg.isCruise ? "C" : (cfg.rawGear || (cfg.bleOn ? "D" : "G")));
  const ringCol = cfg.isFault ? "#FF3B30" : (cfg.isCruise ? "#38BDF8" : "rgba(241, 245, 249, 0.92)");
  ctx.strokeCircle(gearCx, midY, gearR, ringCol, Math.max(1.4, 2.0 * sc));
  ctx.drawText(gearLetter, gearCx, midY + 0.5 * sc, {
    size: Math.max(11, Math.round(17 * sc)),
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: cfg.isFault ? "#FF3B30" : (cfg.isCruise ? "#38BDF8" : "#FFFFFF"),
    monoDigits: true
  });

  // 上方标题：瞬时功率
  ctx.drawText("瞬时功率", barRight, topY, {
    size: Math.max(11.5, Math.round(16 * sc)),
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: "rgba(235, 241, 248, 0.90)"
  });

  // 中间核心签名组件：70% 零点圆点双向无极功率条（加速纯白向左延伸，动能回收翠绿向右延伸！）
  drawSteplessHorizontalPowerBar(ctx, barX, midY, barW, barH, sc, cfg.hasPower ? state.smoothPower : 0, cfg.hasPower);

  // 下方功率数值与单位（遵循功率显示单位设置，无蓝牙优雅降级为 -- W）
  const fmt = formatVideoPower(cfg.hasPower ? state.smoothPower : null, cfg.powerUnit);
  drawRightAlignedValueWithUnit(ctx, fmt.num, fmt.unit, barRight, botY, sc);
}

function drawSteplessHorizontalPowerBar(ctx, x, midY, w, h, sc, powerW, active) {
  const r = h * 0.5;
  ctx.fillRect(x, midY - r, w, h, "#4B5362", r);

  // 70% 处常驻纯白零点锚点圆珠（1:1 复刻 zoom_power_bar.png）
  const zeroX = x + w * 0.70;
  const dotR = Math.max(2.0, 2.8 * sc);
  ctx.fillCircle(zeroX, midY, dotR, active ? "#FFFFFF" : "rgba(255,255,255,0.42)");

  if (!active) return;

  const gapFromDot = dotR + 2.6 * sc;
  const activeH = h * 1.12;
  const activeR = activeH * 0.5;

  if (powerW > 12) {
    // 正向电门输出：从零点左侧起向左无极生长至左端（峰值基准 ~6800W）
    const maxLeftSpan = Math.max(4, zeroX - gapFromDot - x);
    const ratio = ZeewhoUtils.clamp(Math.pow(powerW / 6800, 0.86), 0.04, 1);
    const fillW = Math.max(activeH, maxLeftSpan * ratio);
    ctx.fillRect(zeroX - gapFromDot - fillW, midY - activeR, fillW, activeH, "#FFFFFF", activeR);
  } else if (powerW < -12) {
    // 负向动能回收：从零点右侧起向右无极生长翠绿能量条（峰值回收基准 ~-1800W）
    const maxRightSpan = Math.max(4, x + w - (zeroX + gapFromDot));
    const ratio = ZeewhoUtils.clamp(Math.pow(Math.abs(powerW) / 1800, 0.85), 0.06, 1);
    const fillW = Math.max(activeH, maxRightSpan * ratio);
    ctx.fillRect(zeroX + gapFromDot, midY - activeR, fillW, activeH, "#2EE585", activeR);
  }
}

function drawRightAlignedValueWithUnit(ctx, numStr, unitStr, rightX, cy, sc) {
  const unitSize = Math.max(10.5, Math.round(14.5 * sc));
  const numSize = Math.max(15, Math.round(25 * sc));
  const unitStyle = {
    size: unitSize,
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: "rgba(210, 220, 232, 0.86)"
  };
  ctx.drawText(unitStr, rightX, cy + 2 * sc, unitStyle);
  const unitW = ctx.measureText(unitStr, unitStyle).width;

  drawWideText(ctx, numStr, rightX - unitW - 5 * sc, cy, 1.14, {
    size: numSize,
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: "#FFFFFF",
    monoDigits: true
  });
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
    size: Math.max(15, Math.round(23 * sc)),
    weight: "bold",
    baseline: "middle",
    color: "#FFFFFF",
    maxWidth: infoW
  });
  ctx.drawText(titleSub, infoX, coverY + coverS * 0.25, {
    size: Math.max(12, Math.round(17.5 * sc)),
    weight: "medium",
    baseline: "middle",
    color: "rgba(186, 198, 214, 0.76)",
    maxWidth: infoW
  });

  // 播放控制三图标 |<   >   >|
  const ctrlY = coverY + coverS * 0.55;
  drawLargeTransportControls(ctx, infoX + infoW * 0.5, ctrlY, Math.min(sc, infoW / 240));

  // 蓝色圆角进度条 + 白色圆头游标 + 左右 mm:ss 时间与本次骑行摘要
  const progY = coverY + coverS * 0.82;
  const progH = Math.max(4, 6 * sc);
  const durSec = d.trip && d.trip.durationSec != null && isFinite(d.trip.durationSec) ? Math.max(0, Math.floor(d.trip.durationSec)) : 122;
  const totalTrackSec = 165;
  const curTrackSec = durSec % totalTrackSec;
  const progRatio = ZeewhoUtils.clamp(curTrackSec / totalTrackSec, 0.03, 1);

  ctx.fillRect(infoX, progY, infoW, progH, "rgba(71, 85, 105, 0.55)", progH * 0.5);
  ctx.fillRect(infoX, progY, infoW * progRatio, progH, "#2B7BFF", progH * 0.5);
  ctx.fillCircle(infoX + infoW * progRatio, progY + progH * 0.5, progH * 0.85, "#FFFFFF");

  const timeStyle = {
    size: Math.max(11, Math.round(15 * sc)),
    weight: "semibold",
    baseline: "middle",
    color: "rgba(203, 213, 225, 0.80)",
    monoDigits: true
  };
  ctx.drawText(formatMmSs(curTrackSec), infoX, progY + 21 * sc, timeStyle);
  ctx.drawText("02:45", infoRight, progY + 21 * sc, {
    size: timeStyle.size,
    weight: "semibold",
    align: "right",
    baseline: "middle",
    color: timeStyle.color,
    monoDigits: true
  });
}

function drawPowerTelemetryCurveStage(ctx, stageX, stageTop, stageW, stageH, d, state, cfg) {
  // 1:1 复刻原视频 frame_15：性能与行程 -> 实时功率面积曲线视图
  const sc = Math.min(stageH / 420, stageW / 860);
  const sideW = Math.round(Math.min(stageW * 0.21, 168 * sc));
  const sideX = stageX + 6 * sc;
  const topY = stageTop + 14 * sc;

  ctx.drawText("性能与行程", sideX + 8 * sc, topY + 12 * sc, {
    size: Math.max(14, Math.round(21 * sc)),
    weight: "bold",
    baseline: "middle",
    color: "#F8FAFC"
  });

  const tabs = ["赛道工具", "实时功率", "行程能耗", "本次行程"];
  for (let i = 0; i < tabs.length; i++) {
    const ty = topY + (62 + i * 56) * sc;
    const isSel = i === 1;
    if (isSel) {
      ctx.fillRect(sideX, ty - 19 * sc, sideW - 12 * sc, 38 * sc, "rgba(38, 48, 64, 0.72)", 8 * sc);
    }
    ctx.drawText(tabs[i], sideX + 12 * sc, ty, {
      size: Math.max(11.5, Math.round(16 * sc)),
      weight: isSel ? "bold" : "medium",
      baseline: "middle",
      color: isSel ? "#FFFFFF" : "rgba(180, 192, 208, 0.72)"
    });
  }

  const mainX = sideX + sideW + 10 * sc;
  const mainW = Math.max(140, stageX + stageW - 6 * sc - mainX);
  const tileGap = Math.round(12 * sc);
  const tileW = (mainW - tileGap * 2) / 3;
  const tileH = Math.round(74 * sc);

  const curP = cfg.hasPower ? Math.round(state.smoothPower) : null;
  const peakOut = cfg.bleOn && cfg.hasPower && d.battery.peakPowerW != null ? Math.round(d.battery.peakPowerW) : null;
  const peakReg = cfg.bleOn && cfg.hasPower && d.battery.peakRegenW != null ? Math.round(d.battery.peakRegenW) : null;

  const tiles = [
    { label: "当前功率", val: curP != null ? String(curP) : "--", col: curP != null && curP < 0 ? "#2EE585" : "#F8FAFC" },
    { label: "峰值输出", val: peakOut != null ? String(peakOut) : "--", col: "#FFA826" },
    { label: "峰值回收", val: peakReg != null ? String(peakReg) : "--", col: "#2EE585" }
  ];

  for (let i = 0; i < 3; i++) {
    const tx = mainX + i * (tileW + tileGap);
    ctx.fillRect(tx, topY, tileW, tileH, "rgba(18, 23, 31, 0.88)", 10 * sc);
    ctx.drawText(tiles[i].label, tx + 14 * sc, topY + 18 * sc, {
      size: Math.max(10, Math.round(13 * sc)),
      weight: "semibold",
      baseline: "middle",
      color: "rgba(186, 198, 214, 0.76)"
    });
    drawRightAlignedValueWithUnit(ctx, tiles[i].val, "W", tx + tileW - 14 * sc, topY + 50 * sc, sc * 0.92);
    // 用彩色高亮覆盖数值主色
    if (tiles[i].col !== "#F8FAFC") {
      ctx.fillRect(tx + 14 * sc, topY + tileH - 3 * sc, 28 * sc, 2.2 * sc, tiles[i].col, 1);
    }
  }

  // 下方实时功率面积曲线面板
  const chartY = topY + tileH + 14 * sc;
  const chartH = Math.max(90, stageTop + stageH - 12 * sc - chartY);
  ctx.fillRect(mainX, chartY, mainW, chartH, "rgba(15, 20, 27, 0.90)", 12 * sc);
  ctx.drawText("实时功率曲线", mainX + 16 * sc, chartY + 20 * sc, {
    size: Math.max(11, Math.round(14.5 * sc)),
    weight: "bold",
    baseline: "middle",
    color: "rgba(235, 241, 248, 0.90)"
  });

  const plotX = mainX + 18 * sc;
  const plotRight = mainX + mainW - 56 * sc;
  const plotW = Math.max(60, plotRight - plotX);
  const plotTop = chartY + 42 * sc;
  const plotBot = chartY + chartH - 18 * sc;
  const plotH = Math.max(40, plotBot - plotTop);
  const zeroY = plotTop + plotH * 0.66;

  ctx.drawLine(plotX, zeroY, plotRight, zeroY, "rgba(255,255,255,0.18)", 1);
  const axisLabels = [
    { txt: "+100%", y: plotTop + 4 * sc },
    { txt: "+50%", y: (plotTop + zeroY) * 0.5 },
    { txt: "0 W", y: zeroY },
    { txt: "-REG", y: plotBot - 2 * sc }
  ];
  for (let i = 0; i < axisLabels.length; i++) {
    ctx.drawText(axisLabels[i].txt, mainX + mainW - 12 * sc, axisLabels[i].y, {
      size: Math.max(8.5, Math.round(10.5 * sc)),
      font: "din",
      weight: "semibold",
      align: "right",
      baseline: "middle",
      color: "rgba(160, 174, 192, 0.65)",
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
    ctx.fillPath(curP != null && curP < -15 ? "rgba(46, 229, 133, 0.18)" : "rgba(43, 138, 255, 0.20)");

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
      const segCol = (v0 < -10 || v1 < -10) ? "#2EE585" : "#2B8AFF";
      ctx.drawLine(x0, y0, x1, y1, segCol, Math.max(1.5, 2.3 * sc), "round");
    }
  }
}

// ============================================================================
// 5. 高德导航无缝分屏舞台（保留顶栏、外侧光柱、底栏 5-Dock 与左侧无框速度+无极功率条）
// ============================================================================

function drawNavSplitHudStage(ctx, stageX, stageTop, stageW, stageH, d, state, cfg) {
  const sc = Math.min(stageH / 425, stageW / 850);
  const leftPaneW = Math.round(stageW * 0.37);
  const leftCx = stageX + leftPaneW * 0.48;
  const midY = stageTop + stageH * 0.46;

  ctx.save();
  ctx.setAlpha(cfg.navMix);

  // 左侧无框精简澎湃智驾列：巨幅车速 + (D) + 双向无极功率条 + 本次里程兜底
  const speedStr = String(Math.round(state.smoothSpeed));
  drawWideText(ctx, speedStr, leftCx, midY - 46 * sc, 1.15, {
    size: Math.round(88 * sc),
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: "#FFFFFF",
    monoDigits: true,
    maxWidth: leftPaneW * 0.88
  });
  ctx.drawText("km/h", leftCx, midY + 12 * sc, {
    size: Math.max(11, Math.round(15 * sc)),
    weight: "medium",
    align: "center",
    baseline: "middle",
    color: "rgba(226, 232, 240, 0.80)"
  });

  // 紧凑 (D) + 双向无极水平功率条
  const barBlockW = Math.min(leftPaneW * 0.88, 228 * sc);
  const blockStart = leftCx - barBlockW * 0.5;
  const gearR = Math.max(11, 15 * sc);
  const gearCx = blockStart + gearR;
  const pBarY = midY + 58 * sc;
  const gearLetter = cfg.isFault ? "!" : (cfg.isCruise ? "C" : (cfg.rawGear || (cfg.bleOn ? "D" : "G")));
  ctx.strokeCircle(gearCx, pBarY, gearR, "rgba(241,245,249,0.90)", Math.max(1.3, 1.8 * sc));
  ctx.drawText(gearLetter, gearCx, pBarY + 0.5 * sc, {
    size: Math.max(10.5, Math.round(15 * sc)),
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: "#FFFFFF"
  });

  const pBarX = gearCx + gearR + 12 * sc;
  const pBarW = Math.max(60, blockStart + barBlockW - pBarX);
  drawSteplessHorizontalPowerBar(ctx, pBarX, pBarY, pBarW, Math.max(3, 4.4 * sc), sc, cfg.hasPower ? state.smoothPower : 0, cfg.hasPower);

  const fmt = formatVideoPower(cfg.hasPower ? state.smoothPower : null, cfg.powerUnit);
  const distStr = d.trip && d.trip.distanceKm != null && isFinite(d.trip.distanceKm)
    ? `本次 ${d.trip.distanceKm.toFixed(1)} km`
    : "本次 -- km";
  ctx.drawText(distStr, blockStart, pBarY + 28 * sc, {
    size: Math.max(10.5, Math.round(13.5 * sc)),
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: "rgba(203, 213, 225, 0.82)",
    monoDigits: true
  });
  ctx.drawText(`${fmt.num} ${fmt.unit}`, blockStart + barBlockW, pBarY + 28 * sc, {
    size: Math.max(10.5, Math.round(14 * sc)),
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: "#F8FAFC",
    monoDigits: true
  });

  // 右侧嵌入高德导航地图视口
  const navX = stageX + leftPaneW + Math.round(12 * sc);
  const navY = stageTop + Math.round(8 * sc);
  const navW = Math.max(140, stageX + stageW - navX);
  const navH = Math.max(110, stageH - Math.round(20 * sc));
  const navR = Math.max(12, Math.round(16 * cfg.u));

  ctx.fillRect(navX - 1, navY - 1, navW + 2, navH + 2, "#070B12", navR + 1);
  ctx.strokeRect(navX - 1, navY - 1, navW + 2, navH + 2, "rgba(255, 255, 255, 0.14)", 1, navR + 1);
  ctx.restore();

  const navAccent = cfg.modeKey === "eco" ? "#2EE585" : (cfg.modeKey === "comfort" ? "#3898FF" : "#2B7BFF");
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

function drawVideoBottomDockBar(ctx, x, lineY, w, h, d, cfg) {
  // 贯穿式极细暗灰水平分割线
  ctx.drawLine(x, lineY, x + w, lineY, "rgba(255, 255, 255, 0.14)", 1);

  const availW = Math.max(220, w - cfg.badgeReserveW);
  const availRight = x + availW;
  const bScale = Math.min(cfg.u, availW / 760);
  const midY = lineY + h * 0.50;

  // 1) 最左侧：11323.8 km（总里程）
  const odoValid = d.trip && d.trip.odometerKm != null && isFinite(d.trip.odometerKm);
  const odoNum = odoValid ? d.trip.odometerKm.toFixed(1) : "--";
  let leftCur = x + 4 * bScale;
  const odoNumStyle = {
    size: Math.max(12, Math.round(17.5 * bScale)),
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: "#F8FAFC",
    monoDigits: true
  };
  ctx.drawText(odoNum, leftCur, midY, odoNumStyle);
  leftCur += ctx.measureText(odoNum, odoNumStyle).width + 3 * bScale;

  const smallUnitStyle = {
    size: Math.max(9.5, Math.round(12 * bScale)),
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: "rgba(186, 198, 214, 0.75)"
  };
  ctx.drawText("km", leftCur, midY + 2 * bScale, smallUnitStyle);
  leftCur += ctx.measureText("km", smallUnitStyle).width + Math.round(26 * bScale);

  // 2) 左内侧：前轮胎压与温度（1.9 bar  27°C，异常气压标红预警）
  drawBottomTireReadout(ctx, leftCur, midY, bScale, d.tire && d.tire.frontBar, d.tire && d.tire.frontTempC, "left");

  // 5) 最右侧：彩色驾驶模式字（运动 #E53935 / 舒适 #3898FF / 经济 #2EE585）
  let modeTxt = "运动";
  let modeCol = "#E53935";
  if (cfg.isFault) {
    modeTxt = "故障";
    modeCol = "#FF3B30";
  } else if (cfg.isCruise) {
    modeTxt = "巡航";
    modeCol = "#38BDF8";
  } else if (!cfg.bleOn && cfg.modeKey === "comfort") {
    modeTxt = "GPS";
    modeCol = "#3898FF";
  } else if (cfg.modeKey === "comfort") {
    modeTxt = "舒适";
    modeCol = "#3898FF";
  } else if (cfg.modeKey === "eco") {
    modeTxt = "经济";
    modeCol = "#2EE585";
  }
  const modeStyle = {
    size: Math.max(12, Math.round(16.5 * bScale)),
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: modeCol
  };
  ctx.drawText(modeTxt, availRight - 4 * bScale, midY, modeStyle);
  const rightTireAnchor = availRight - 4 * bScale - ctx.measureText(modeTxt, modeStyle).width - Math.round(28 * bScale);

  // 4) 右内侧：后轮胎压与温度（2.3 bar  29°C，异常气压标红预警）
  drawBottomTireReadout(ctx, rightTireAnchor, midY, bScale, d.tire && d.tire.rearBar, d.tire && d.tire.rearTempC, "right");

  // 3) 正中央：原视频 5 枚无框矢量 Dock 图标（消息 / 导航 / 仪表 / 音乐 / 设置）+ 激活态纯白圆角方块与底部小白横条
  const dockCenterX = cfg.badgeReserveW > 0 ? (x + availW * 0.50) : (x + w * 0.50);
  const iconStep = Math.round(37 * bScale);
  for (let i = 0; i < 5; i++) {
    const icx = dockCenterX + (i - 2) * iconStep;
    const isAct = i === cfg.activeDockIdx;
    if (isAct) {
      const boxS = Math.max(20, Math.round(28 * bScale));
      const boxR = Math.max(5, Math.round(7 * bScale));
      ctx.fillRect(icx - boxS * 0.5, midY - boxS * 0.5 - 1 * bScale, boxS, boxS, "#F1F5F9", boxR);
      // 方块正下方标志性纯白短横条指示器
      const pillW = Math.max(8, Math.round(11 * bScale));
      const pillH = Math.max(2, 2.6 * bScale);
      ctx.fillRect(icx - pillW * 0.5, midY + boxS * 0.5 + 2.2 * bScale, pillW, pillH, "#FFFFFF", pillH * 0.5);
    }
    drawVideoDockIcon(ctx, i, icx, midY - 1 * bScale, bScale, isAct ? "#12151C" : "rgba(203, 213, 225, 0.56)");
  }
}

function drawBottomTireReadout(ctx, anchorX, midY, sc, rawBar, rawTemp, alignMode) {
  const hasBar = rawBar != null && isFinite(rawBar);
  const hasTemp = rawTemp != null && isFinite(rawTemp);
  const barVal = hasBar ? Number(rawBar) : null;
  const isWarn = barVal != null && (barVal < 1.8 || barVal > 3.2);

  const barNum = barVal != null ? barVal.toFixed(1) : "--";
  const tempNum = hasTemp ? String(Math.round(rawTemp)) : "--";

  const numStyle = {
    size: Math.max(12, Math.round(17.5 * sc)),
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: isWarn ? "#FF3B30" : "#F8FAFC",
    monoDigits: true
  };
  const tempNumStyle = {
    size: numStyle.size,
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: "#F8FAFC",
    monoDigits: true
  };
  const unitStyle = {
    size: Math.max(9.5, Math.round(12 * sc)),
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: isWarn ? "#FF6B6B" : "rgba(186, 198, 214, 0.76)"
  };
  const degUnitStyle = {
    size: unitStyle.size,
    weight: "semibold",
    align: "left",
    baseline: "middle",
    color: "rgba(186, 198, 214, 0.76)"
  };

  const w1 = ctx.measureText(barNum, numStyle).width;
  const w2 = ctx.measureText("bar", unitStyle).width;
  const w3 = ctx.measureText(tempNum, tempNumStyle).width;
  const w4 = ctx.measureText("°C", degUnitStyle).width;
  const g1 = 3 * sc;
  const g2 = 9 * sc;
  const g3 = 2 * sc;
  const totalW = w1 + g1 + w2 + g2 + w3 + g3 + w4;

  let curX = alignMode === "right" ? (anchorX - totalW) : anchorX;
  ctx.drawText(barNum, curX, midY, numStyle);
  curX += w1 + g1;
  ctx.drawText("bar", curX, midY + 2 * sc, unitStyle);
  curX += w2 + g2;
  ctx.drawText(tempNum, curX, midY, tempNumStyle);
  curX += w3 + g3;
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
  const tagW = 22 * sc;
  const st = {
    size: Math.max(7, Math.round(8.6 * sc)),
    weight: "heavy",
    align: "center",
    baseline: "middle",
    color: col
  };
  ctx.drawText(line1, x + tagW * 0.5, cy - 4.5 * sc, st);
  ctx.drawText(line2, x + tagW * 0.5, cy + 4.5 * sc, st);
  return tagW;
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
// 8. 状态颜色映射、格式化与 ZeewhoLayout 兼容降级辅助函数
// ============================================================================

function resolveModeKey(driveStyle, vehicleMode, bleOn) {
  if (driveStyle.indexOf("舒适") >= 0) return "comfort";
  if (driveStyle.indexOf("经济") >= 0) return "eco";
  if (driveStyle.indexOf("运动") >= 0) return "sport";
  const m = String(vehicleMode || "");
  if (m.indexOf("经济") >= 0 || m.toLowerCase().indexOf("eco") >= 0) return "eco";
  if (m.indexOf("舒适") >= 0 || m.toLowerCase().indexOf("comfort") >= 0) return "comfort";
  if (!bleOn && !m) return "comfort";
  return "sport";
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
