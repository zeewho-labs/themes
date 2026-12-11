/// <reference path="../../devkit/types/zeewho-theme.d.ts" />

ZeewhoTheme.register({
  onInit(env, state) {
    state.env = env || { width: 1024, height: 600, pixelWidth: 1024, pixelHeight: 600 };
    if (!state.inited) {
      state.smoothSpeed = 0;
      state.smoothPower = 0;
      state.smoothSoc = 0;
      state.candyDeg = 0;
      state.navMix = 0;
    }
  },

  onRender(ctx, d, state) {
    const heroRed = String(d.settings.heroRed || "#E61E2A");
    const gold = String(d.settings.goldColor || "#FFD000");
    const callsign = String(d.settings.callsign || "GG BOND · FIVE ELEMENTS");
    const showTire = d.settings.showTire !== false;

    const rawSpeed = d.speed && d.speed.kmh != null ? d.speed.kmh : 0;
    const rawPower = d.battery && d.battery.powerW != null ? d.battery.powerW : 0;
    const rawSoc = d.battery && d.battery.soc != null ? d.battery.soc : 0;
    const navActive = Boolean(d.nav && d.nav.active);
    const dt = (d.time && d.time.dt) || 0.016;
    const now = (d.time && d.time.nowSec) || 0;

    if (!state.inited) {
      state.smoothSpeed = rawSpeed;
      state.smoothPower = rawPower;
      state.smoothSoc = rawSoc;
      state.navMix = navActive ? 1 : 0;
      state.inited = true;
    } else {
      state.smoothSpeed = ZeewhoUtils.damp(state.smoothSpeed, rawSpeed, 12, dt);
      state.smoothPower = ZeewhoUtils.damp(state.smoothPower, rawPower, 10, dt);
      state.smoothSoc = ZeewhoUtils.damp(state.smoothSoc, rawSoc, 8, dt);
      state.navMix = ZeewhoUtils.damp(state.navMix, navActive ? 1 : 0, 10, dt);
    }

    const spinRate = 18 + Math.min(240, state.smoothSpeed * 2.2 + Math.abs(state.smoothPower) * 0.02);
    state.candyDeg = (state.candyDeg + spinRate * dt) % 360;

    const navMix = state.navMix;
    const m = resolveMetrics(d, state);
    const W = m.w;
    const H = m.h;
    const sy = m.sy;
    const u = m.u;

    const padX = Math.max(16 * u, m.safe.w * 0.0235);
    const topH = Math.round(46 * sy);
    const botH = Math.round(44 * sy);
    const gap = Math.round(14 * u);
    const z = resolveThreeZone(m, {
      navMix,
      topH,
      botH,
      padX,
      gap,
      leftRatio: 0.25,
      rightRatio: 0.25,
      navRatio: 0.435
    });

    const scaleMax = Math.max(40, (d.speed && d.speed.maxScaleKmh) || 100);
    const speedRatio = ZeewhoUtils.clamp(state.smoothSpeed / scaleMax, 0, 1);
    const socRatio = ZeewhoUtils.clamp(state.smoothSoc / 100, 0, 1);

    const hasSoc = Boolean(d.battery && d.battery.soc != null);
    const isLowSoc = hasSoc && d.battery.soc <= 20;
    const isWarnSoc = hasSoc && d.battery.soc > 20 && d.battery.soc <= 35;
    const isRegen = Boolean(d.battery && d.battery.powerW != null && d.battery.powerW < -10);
    const isFault = Boolean(d.drive && d.drive.isFault);
    const isCruise = Boolean(d.drive && d.drive.isCruise);
    const isBoost = state.smoothSpeed >= scaleMax * 0.72;
    const lowPulse = isLowSoc ? (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now * 8.0))) : 1.0;

    const bgTop = "#080A0F";
    const bgMid = "#0F131D";
    const bgBot = "#07090E";
    const panelBg = "rgba(17, 22, 33, 0.90)";
    const panelBorder = "rgba(255, 255, 255, 0.09)";
    const regenCyan = "#29B6F6";
    const alertRed = "#FF3B30";
    const okGreen = "#32D74B";

    // 动态全画幅三区布局几何（依托 ZeewhoLayout 自动适配任意车机屏比例）
    const topLineY = z.topBar.bottom;
    const botY = z.botBar.y;
    const bodyTop = Math.max(z.body.y, topLineY + Math.round(18 * sy));
    const bodyBot = Math.min(z.body.bottom, botY - Math.round(16 * sy));
    const bodyH = Math.max(160, bodyBot - bodyTop);
    const cardGap = Math.round(14 * sy);
    const topCardH = Math.round((bodyH - cardGap) * 0.503);
    const botCardH = bodyH - cardGap - topCardH;

    const leftX = z.left.x;
    const leftW = z.left.w;
    const rightX = z.right.x;
    const rightW = z.right.w;
    const navMapX = z.nav.x;
    const navMapW = z.nav.w;
    const wingAlpha = z.wingAlpha;

    const dialR = Math.min(
      z.dial.r,
      bodyH * 0.422,
      z.center.w * ZeewhoUtils.lerp(0.39, 0.425, navMix)
    );
    const dScale = dialR / 150;
    const cx = z.dial.cx;
    const cy = bodyTop + bodyH * 0.472;

    const edgeL = z.body.x;
    const edgeR = z.body.right;
    const midX = m.safe.x + m.safe.w * 0.5;

    // 1. 全画幅防眩光暗色座舱基底
    ctx.fillLinearGradient(0, 0, W, H, 0, 0, 0, H, [bgTop, bgMid, bgBot]);

    const glowInner = isLowSoc
      ? "rgba(255, 59, 48, 0.22)"
      : (isRegen ? "rgba(41, 182, 246, 0.17)" : (isBoost ? "rgba(230, 30, 42, 0.22)" : "rgba(255, 208, 0, 0.12)"));
    ctx.drawRadialGlow(cx, cy, dialR + 96 * dScale, glowInner, "rgba(0, 0, 0, 0)");

    ctx.drawLine(edgeL, topLineY, edgeR, topLineY, "rgba(255,255,255,0.08)", Math.max(1, u));
    ctx.drawLine(edgeL, botY, edgeR, botY, "rgba(255,255,255,0.08)", Math.max(1, u));
    ctx.drawLine(edgeL, topLineY, edgeL + 48 * u, topLineY, heroRed, Math.max(2, 2 * u));
    ctx.drawLine(edgeR - 48 * u, topLineY, edgeR, topLineY, gold, Math.max(2, 2 * u));

    // 2. T2 顶部状态眉栏
    const topMidY = z.topBar.y + z.topBar.h * 0.52;
    const bleOn = Boolean(d.device && d.device.bleConnected);
    ctx.fillCircle(edgeL + 8 * u, topMidY, 4.5 * u, bleOn ? okGreen : gold);
    ctx.drawText(bleOn ? "BLE" : "GPS", edgeL + 19 * u, topMidY, {
      size: 13 * u,
      font: "din",
      weight: "heavy",
      baseline: "middle",
      color: "#F1F5F9"
    });
    ctx.drawText(callsign, edgeL + 54 * u, topMidY, {
      size: 12.5 * u,
      font: "din",
      weight: "bold",
      baseline: "middle",
      color: "rgba(255,208,0,0.82)",
      maxWidth: Math.max(80, m.safe.w * 0.34 - (edgeL - m.safe.x) - 54 * u)
    });

    ctx.drawText(d.time.hhmm || "--:--", midX, topMidY, {
      size: 26 * u,
      font: "din",
      weight: "heavy",
      align: "center",
      baseline: "middle",
      color: "#FFFFFF",
      monoDigits: true
    });

    const dateWeekday = [d.time.dateText, d.time.weekday].filter(Boolean).join(" ");
    const phnPct = d.device && d.device.phoneBatteryPct != null
      ? `手机 ${d.device.phoneBatteryPct}%${d.device.phoneCharging ? "+" : ""}`
      : "手机 --";
    ctx.drawText(phnPct, edgeR, topMidY, {
      size: 13.5 * u,
      font: "din",
      weight: "bold",
      align: "right",
      baseline: "middle",
      color: "#F1F5F9",
      monoDigits: true
    });
    const phnWidth = ctx.measureText(phnPct, { size: 13.5 * u, font: "din", weight: "bold", monoDigits: true }).width;
    ctx.drawText(dateWeekday || "--/--", edgeR - 14 * u - phnWidth, topMidY, {
      size: 12.5 * u,
      font: "din",
      weight: "semibold",
      align: "right",
      baseline: "middle",
      color: "rgba(255,255,255,0.52)",
      monoDigits: true
    });

    // 3. T0 中央五灵锁 270° 主时速表盘
    const startDeg = 135;
    const sweepDeg = 270;
    const endDeg = startDeg + sweepDeg;

    ctx.fillCircle(cx, cy, dialR - 8 * dScale, "rgba(9, 12, 19, 0.78)");
    ctx.strokeCircle(cx, cy, dialR - 50 * dScale, "rgba(255, 255, 255, 0.05)", Math.max(1, dScale));

    // 双翼外护弧（仅非导航态且横向空间充足时显示）
    if (wingAlpha > 0.01 && z.center.w + gap >= dialR * 2.38) {
      const outerArcR = dialR + 22 * dScale;
      ctx.save();
      ctx.setAlpha(wingAlpha);
      ctx.drawArc(cx, cy, outerArcR, 148, 212, "rgba(255,255,255,0.08)", 5 * dScale, "round");
      if (hasSoc && socRatio > 0.01) {
        const socCol = isLowSoc ? alertRed : (isWarnSoc ? "#FF9F0A" : gold);
        ctx.drawArc(cx, cy, outerArcR, 148, 148 + 64 * socRatio, socCol, 5 * dScale, "round");
      }
      ctx.drawArc(cx, cy, outerArcR, 328, 392, "rgba(255,255,255,0.08)", 5 * dScale, "round");
      const pWingRatio = ZeewhoUtils.clamp(Math.abs(state.smoothPower) / 4500, 0, 1);
      if (pWingRatio > 0.01) {
        const pSpan = 64 * pWingRatio;
        ctx.drawArc(cx, cy, outerArcR, 392 - pSpan, 392, isRegen ? regenCyan : heroRed, 5 * dScale, "round");
      }
      ctx.restore();
    }

    // 装甲外圈与 12 点钟冠冕
    ctx.strokeCircle(cx, cy, dialR + 12 * dScale, "rgba(255,255,255,0.08)", 1.5 * dScale);
    for (let k = 0; k < 5; k++) {
      if (k === 2) continue;
      const notchCenter = 162 + k * 54;
      ctx.drawArc(cx, cy, dialR + 12 * dScale, notchCenter - 7, notchCenter + 7, "rgba(230,30,42,0.62)", 3 * dScale, "round");
    }
    drawGGBondCrown(ctx, cx, cy - dialR - 13 * dScale, dScale, heroRed, gold);

    // 主速度环与高速红区
    const arcW = 15 * dScale;
    ctx.drawArc(cx, cy, dialR, startDeg, endDeg, "rgba(255,255,255,0.10)", arcW, "round");
    ctx.drawArc(cx, cy, dialR, startDeg + sweepDeg * 0.78, endDeg, "rgba(230,30,42,0.24)", arcW, "butt");

    const activeArcCol = isFault ? alertRed : (isBoost ? heroRed : gold);
    if (speedRatio > 0.005) {
      const curDeg = startDeg + sweepDeg * speedRatio;
      ctx.setShadow(12 * dScale, activeArcCol, 0, 0);
      ctx.drawArc(cx, cy, dialR, startDeg, curDeg, activeArcCol, arcW, "round");
      ctx.clearShadow();

      const tipRad = (curDeg * Math.PI) / 180;
      const tipX = cx + Math.cos(tipRad) * dialR;
      const tipY = cy + Math.sin(tipRad) * dialR;
      drawSolidStar(ctx, tipX, tipY, 8.5 * dScale, 4.0 * dScale, "#FFFFFF", "#10141F", 1.5 * dScale);
    }

    // 刻度与数字标尺
    const totalTicks = 25;
    for (let i = 0; i <= totalTicks; i++) {
      const t = i / totalTicks;
      const deg = startDeg + sweepDeg * t;
      const rad = (deg * Math.PI) / 180;
      const isMajor = i % 5 === 0;
      const rOuter = dialR - 12 * dScale;
      const rInner = dialR - (isMajor ? 22 : 17) * dScale;
      const lit = t <= speedRatio + 0.002;
      const tickCol = lit
        ? (t >= 0.78 ? heroRed : gold)
        : (t >= 0.78 ? "rgba(230,30,42,0.45)" : "rgba(255,255,255,0.24)");

      ctx.drawLine(
        cx + Math.cos(rad) * rInner,
        cy + Math.sin(rad) * rInner,
        cx + Math.cos(rad) * rOuter,
        cy + Math.sin(rad) * rOuter,
        tickCol,
        (isMajor ? 2.4 : 1.2) * dScale,
        "round"
      );

      if (isMajor) {
        const val = Math.round((scaleMax * i) / totalTicks);
        const numR = dialR - 36 * dScale;
        ctx.drawText(String(val), cx + Math.cos(rad) * numR, cy + Math.sin(rad) * numR, {
          size: Math.max(9, 11.5 * dScale),
          font: "din",
          weight: "bold",
          align: "center",
          baseline: "middle",
          color: lit ? "#F8FAFC" : "rgba(255,255,255,0.38)",
          monoDigits: true
        });
      }
    }

    // 中央巨幅纯白车速
    const speedInt = Math.round(state.smoothSpeed);
    const speedFontSize = Math.round(122 * dScale);
    if (isBoost) {
      ctx.drawText(String(speedInt), cx + 3 * dScale, cy - 17 * dScale, {
        size: speedFontSize,
        font: "din",
        weight: "heavy",
        align: "center",
        baseline: "middle",
        color: heroRed,
        monoDigits: true
      });
    }
    ctx.drawText(String(speedInt), cx, cy - 20 * dScale, {
      size: speedFontSize,
      font: "din",
      weight: "heavy",
      align: "center",
      baseline: "middle",
      color: "#FFFFFF",
      monoDigits: true
    });

    ctx.drawText("km/h", cx, cy + 38 * dScale, {
      size: 14 * dScale,
      font: "din",
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: "rgba(255,255,255,0.52)",
      kern: 1.2 * dScale
    });

    // 档位 / 巡航 / 故障胶囊
    const gearModeText = d.drive && d.drive.modeLabel
      ? d.drive.modeLabel
      : (d.drive && d.drive.mode ? d.drive.mode : "");
    const gearBase = d.drive && d.drive.gear
      ? (gearModeText ? `${d.drive.gear} · ${gearModeText}` : d.drive.gear)
      : (bleOn ? "P · 驻车" : "GPS 骑行");
    const pillText = isFault ? "车辆故障告警" : (isCruise ? `定速巡航 · ${gearBase}` : gearBase);
    const pillW = 128 * dScale;
    const pillH = 28 * dScale;
    const pillY = cy + 55 * dScale;
    const pillR = pillH * 0.5;

    if (isFault) {
      ctx.fillRect(cx - pillW / 2, pillY, pillW, pillH, alertRed, pillR);
      ctx.drawText(pillText, cx, pillY + pillH / 2, {
        size: 13.5 * dScale, font: "din", weight: "heavy", align: "center", baseline: "middle", color: "#FFFFFF", maxWidth: pillW - 14 * dScale
      });
    } else if (isCruise) {
      ctx.fillRect(cx - pillW / 2, pillY, pillW, pillH, "rgba(41,182,246,0.22)", pillR);
      ctx.strokeRect(cx - pillW / 2, pillY, pillW, pillH, regenCyan, 1.5 * dScale, pillR);
      ctx.drawText(pillText, cx, pillY + pillH / 2, {
        size: 13.5 * dScale, font: "din", weight: "heavy", align: "center", baseline: "middle", color: regenCyan, maxWidth: pillW - 14 * dScale
      });
    } else {
      ctx.fillRect(cx - pillW / 2, pillY, pillW, pillH, "rgba(230,30,42,0.18)", pillR);
      ctx.strokeRect(cx - pillW / 2, pillY, pillW, pillH, gold, 1.4 * dScale, pillR);
      ctx.drawText(pillText, cx, pillY + pillH / 2, {
        size: 14 * dScale, font: "din", weight: "heavy", align: "center", baseline: "middle", color: gold, maxWidth: pillW - 14 * dScale
      });
    }

    // 底部 90° 缺口五灵锁猪猪侠胸章
    const medalSize = 70 * dScale;
    const medalR = medalSize / 2;
    const medalY = Math.min(bodyBot - medalR - 4 * sy, cy + 132 * dScale);
    ctx.drawLine(cx - medalR - 24 * dScale, medalY, cx - medalR - 7 * dScale, medalY, "rgba(255,208,0,0.45)", 1.5 * dScale, "round");
    ctx.drawLine(cx + medalR + 7 * dScale, medalY, cx + medalR + 24 * dScale, medalY, "rgba(255,208,0,0.45)", 1.5 * dScale, "round");
    ctx.fillCircle(cx, medalY, medalR + 4 * dScale, "#151924");
    ctx.strokeCircle(cx, medalY, medalR + 4 * dScale, heroRed, 2.2 * dScale);
    ctx.strokeCircle(cx, medalY, medalR + 1.5 * dScale, gold, 1.4 * dScale);
    ctx.drawImage("assets/hero.png", cx, medalY, medalSize, medalSize);

    // 4. T1 左侧常驻机甲翼舱
    const lScale = Math.min(leftW / 256, topCardH / 172);
    const lPad = Math.max(11 * u, 16 * lScale);

    // 4.1 剩余电量 & 预计续航
    const bCardY = bodyTop;
    const socAccent = isLowSoc ? alertRed : (isWarnSoc ? "#FF9F0A" : gold);
    drawMechaModule(ctx, leftX, bCardY, leftW, topCardH, panelBg, panelBorder, socAccent, "left", u);

    ctx.drawText(isLowSoc ? "低电量告警" : "剩余电量", leftX + lPad, bCardY + topCardH * 0.09, {
      size: Math.max(10.5, 12.5 * u),
      font: "din",
      weight: "bold",
      color: isLowSoc ? alertRed : "rgba(255,255,255,0.58)"
    });
    const voltStr = d.battery && d.battery.voltage != null ? `${d.battery.voltage.toFixed(1)} V` : "-- V";
    ctx.drawText(voltStr, leftX + leftW - lPad * 0.85, bCardY + topCardH * 0.09, {
      size: Math.max(11, 13.5 * u),
      font: "din",
      weight: "bold",
      align: "right",
      color: "rgba(255,255,255,0.78)",
      monoDigits: true
    });

    const socStr = hasSoc ? `${Math.round(d.battery.soc)}%` : "--%";
    ctx.save();
    ctx.setAlpha(lowPulse);
    ctx.drawText(socStr, leftX + lPad, bCardY + topCardH * 0.21, {
      size: Math.round(Math.min(50 * sy, 52 * lScale)),
      font: "din",
      weight: "heavy",
      color: isLowSoc ? alertRed : "#FFFFFF",
      monoDigits: true
    });
    ctx.restore();

    const cells = 10;
    const barPadX = leftX + lPad;
    const barTotalW = leftW - lPad * 1.85;
    const cellGap = Math.max(2.5, 4 * lScale);
    const cellW = (barTotalW - cellGap * (cells - 1)) / cells;
    const cellY = bCardY + topCardH * 0.57;
    const cellH = Math.max(6, 9 * sy);
    for (let i = 0; i < cells; i++) {
      const lit = hasSoc && (i + 0.4) / cells <= socRatio;
      const cCol = !lit
        ? "rgba(255,255,255,0.10)"
        : (isLowSoc ? alertRed : (i < 2 ? heroRed : gold));
      ctx.fillRect(barPadX + i * (cellW + cellGap), cellY, cellW, cellH, cCol, 2 * u);
    }

    const bDivY = bCardY + topCardH * 0.70;
    ctx.drawLine(barPadX, bDivY, leftX + leftW - lPad * 0.85, bDivY, "rgba(255,255,255,0.07)", 1);
    const rangeRowY = bCardY + topCardH * 0.84;
    ctx.drawText("预计续航", barPadX, rangeRowY, {
      size: Math.max(10.5, 12.5 * u),
      font: "din",
      weight: "semibold",
      baseline: "middle",
      color: "rgba(255,255,255,0.55)"
    });
    const rangeVal = d.trip && d.trip.rangeKm != null ? `${Math.round(d.trip.rangeKm)} km` : "-- km";
    ctx.drawText(rangeVal, leftX + leftW - lPad * 0.85, rangeRowY, {
      size: Math.round(Math.min(26 * sy, 28 * lScale)),
      font: "din",
      weight: "heavy",
      align: "right",
      baseline: "middle",
      color: gold,
      monoDigits: true
    });

    // 4.2 实时功率 & 双向输出/回充条
    const pCardY = bodyTop + topCardH + cardGap;
    const pAccent = isRegen ? regenCyan : heroRed;
    drawMechaModule(ctx, leftX, pCardY, leftW, botCardH, panelBg, panelBorder, pAccent, "left", u);

    ctx.drawText(isRegen ? "能量回充" : "实时功率", leftX + lPad, pCardY + botCardH * 0.09, {
      size: Math.max(10.5, 12.5 * u),
      font: "din",
      weight: "bold",
      color: isRegen ? regenCyan : "rgba(255,255,255,0.58)"
    });
    drawMiniLollipop(ctx, leftX + leftW - lPad - 6 * u, pCardY + botCardH * 0.14, 10.5 * u, state.candyDeg, isRegen ? regenCyan : heroRed, gold);

    ctx.drawText(ZeewhoUtils.formatPower(d.battery && d.battery.powerW), leftX + lPad, pCardY + botCardH * 0.22, {
      size: Math.round(Math.min(44 * sy, 46 * lScale)),
      font: "din",
      weight: "heavy",
      color: isRegen ? regenCyan : "#FFFFFF",
      monoDigits: true
    });

    const pBarY = pCardY + botCardH * 0.58;
    const zeroX = barPadX + barTotalW * 0.28;
    ctx.fillRect(barPadX, pBarY, barTotalW, cellH, "rgba(255,255,255,0.10)", 2 * u);
    if (state.smoothPower < -10) {
      const rRatio = ZeewhoUtils.clamp(Math.abs(state.smoothPower) / 1500, 0, 1);
      const rw = (zeroX - barPadX) * rRatio;
      ctx.fillRect(zeroX - rw, pBarY, rw, cellH, regenCyan, 2 * u);
    } else if (state.smoothPower > 10) {
      const oRatio = ZeewhoUtils.clamp(state.smoothPower / 4500, 0, 1);
      const ow = (barPadX + barTotalW - zeroX) * oRatio;
      ctx.fillLinearGradient(zeroX, pBarY, ow, cellH, zeroX, pBarY, barPadX + barTotalW, pBarY, [gold, heroRed], null, 2 * u);
    }
    ctx.drawLine(zeroX, pBarY - 3 * sy, zeroX, pBarY + cellH + 3 * sy, "rgba(255,255,255,0.65)", 1.5 * u);

    const pDivY = pCardY + botCardH * 0.71;
    ctx.drawLine(barPadX, pDivY, leftX + leftW - lPad * 0.85, pDivY, "rgba(255,255,255,0.07)", 1);
    const pFootY = pCardY + botCardH * 0.85;
    const peakStr = d.battery && d.battery.peakPowerW != null
      ? `峰值 ${(d.battery.peakPowerW / 1000).toFixed(1)} kW`
      : "峰值 --";
    if (navMix > 0.5) {
      const dKm = d.trip && d.trip.distanceKm != null ? `${d.trip.distanceKm.toFixed(1)} km` : "-- km";
      ctx.drawText("本次里程", barPadX, pFootY, {
        size: Math.max(10, 12 * u), font: "din", weight: "semibold", baseline: "middle", color: "rgba(255,255,255,0.55)"
      });
      ctx.drawText(dKm, leftX + leftW - lPad * 0.85, pFootY, {
        size: Math.round(Math.min(19 * sy, 21 * lScale)), font: "din", weight: "heavy", align: "right", baseline: "middle", color: "#F8FAFC", monoDigits: true
      });
    } else {
      ctx.drawText(peakStr, barPadX, pFootY, {
        size: Math.max(11, 13.5 * u), font: "din", weight: "semibold", baseline: "middle", color: "rgba(255,255,255,0.68)", monoDigits: true
      });
      const curStr = d.battery && d.battery.current != null ? `${d.battery.current.toFixed(1)} A` : "-- A";
      ctx.drawText(curStr, leftX + leftW - lPad * 0.85, pFootY, {
        size: Math.max(11, 14 * u), font: "din", weight: "bold", align: "right", baseline: "middle", color: "rgba(255,255,255,0.78)", monoDigits: true
      });
    }

    // 5. T1 右侧翼舱：非导航态（本次里程 + 双轮胎压） / 导航态（高德地图视口）
    if (wingAlpha > 0.01) {
      const rScale = Math.min(rightW / 256, topCardH / 172);
      const rPad = Math.max(12 * u, 16 * rScale);
      ctx.save();
      ctx.setAlpha(wingAlpha);

      // 5.1 本次里程与极速/均速
      drawMechaModule(ctx, rightX, bodyTop, rightW, topCardH, panelBg, panelBorder, gold, "right", u);
      ctx.drawText("本次里程", rightX + rPad, bodyTop + topCardH * 0.09, {
        size: Math.max(10.5, 12.5 * u), font: "din", weight: "bold", color: "rgba(255,255,255,0.58)"
      });
      const durStr = d.trip && d.trip.durationSec != null ? ZeewhoUtils.formatDuration(d.trip.durationSec) : "--";
      ctx.drawText(`用时 ${durStr}`, rightX + rightW - rPad, bodyTop + topCardH * 0.09, {
        size: Math.max(10.5, 13 * u), font: "din", weight: "bold", align: "right", color: "rgba(255,255,255,0.75)", monoDigits: true
      });

      const tripStr = d.trip && d.trip.distanceKm != null ? `${d.trip.distanceKm.toFixed(1)}` : "--";
      const tripSize = Math.round(Math.min(48 * sy, 50 * rScale));
      ctx.drawText(tripStr, rightX + rPad, bodyTop + topCardH * 0.22, {
        size: tripSize, font: "din", weight: "heavy", color: "#FFFFFF", monoDigits: true
      });
      const tripNumW = ctx.measureText(tripStr, { size: tripSize, font: "din", weight: "heavy", monoDigits: true }).width;
      ctx.drawText("km", rightX + rPad + 6 * u + tripNumW, bodyTop + topCardH * 0.37, {
        size: Math.max(12, 16 * rScale), font: "din", weight: "bold", color: "rgba(255,255,255,0.58)"
      });

      const rDivY = bodyTop + topCardH * 0.62;
      ctx.drawLine(rightX + rPad, rDivY, rightX + rightW - rPad, rDivY, "rgba(255,255,255,0.08)", 1);
      ctx.drawLine(rightX + rightW * 0.5, rDivY + 8 * sy, rightX + rightW * 0.5, bodyTop + topCardH - 12 * sy, "rgba(255,255,255,0.08)", 1);

      const maxKmh = d.speed && d.speed.maxKmh != null ? `${Math.round(d.speed.maxKmh)} km/h` : "--";
      const avgKmh = d.speed && d.speed.avgKmh != null ? `${Math.round(d.speed.avgKmh)} km/h` : "--";
      const statValSize = Math.round(Math.min(20 * sy, 21 * rScale));
      ctx.drawText("极速", rightX + rPad, rDivY + 9 * sy, { size: Math.max(10, 11.5 * u), font: "din", weight: "semibold", color: "rgba(255,255,255,0.50)" });
      ctx.drawText(maxKmh, rightX + rPad, rDivY + 26 * sy, { size: statValSize, font: "din", weight: "heavy", color: "#F8FAFC", monoDigits: true });

      ctx.drawText("均速", rightX + rightW * 0.5 + 12 * rScale, rDivY + 9 * sy, { size: Math.max(10, 11.5 * u), font: "din", weight: "semibold", color: "rgba(255,255,255,0.50)" });
      ctx.drawText(avgKmh, rightX + rightW * 0.5 + 12 * rScale, rDivY + 26 * sy, { size: statValSize, font: "din", weight: "heavy", color: "#F8FAFC", monoDigits: true });

      // 5.2 双轮胎压监测专卡
      drawMechaModule(ctx, rightX, pCardY, rightW, botCardH, panelBg, panelBorder, heroRed, "right", u);
      if (showTire) {
        const fVal = d.tire && d.tire.frontBar != null ? d.tire.frontBar : null;
        const rVal = d.tire && d.tire.rearBar != null ? d.tire.rearBar : null;
        const fWarn = fVal != null && (fVal < 1.8 || fVal > 3.2);
        const rWarn = rVal != null && (rVal < 1.8 || rVal > 3.2);

        ctx.drawText("双轮胎压监测", rightX + rPad, pCardY + botCardH * 0.09, {
          size: Math.max(10.5, 12.5 * u), font: "din", weight: "bold", color: (fWarn || rWarn) ? alertRed : "rgba(255,255,255,0.58)"
        });
        ctx.drawText("BAR", rightX + rightW - rPad, pCardY + botCardH * 0.09, {
          size: Math.max(10, 12 * u), font: "din", weight: "heavy", align: "right", color: gold
        });

        const midTireX = rightX + rightW * 0.5;
        ctx.fillRect(midTireX - 3 * u, pCardY + botCardH * 0.29, 6 * u, 22 * sy, fWarn ? alertRed : gold, 3 * u);
        ctx.drawLine(midTireX, pCardY + botCardH * 0.45, midTireX, pCardY + botCardH * 0.67, "rgba(255,255,255,0.18)", 2 * u);
        ctx.fillRect(midTireX - 3 * u, pCardY + botCardH * 0.70, 6 * u, 22 * sy, rWarn ? alertRed : gold, 3 * u);

        const tireSize = Math.round(Math.min(38 * sy, 40 * rScale));
        ctx.drawText("前轮", rightX + rPad, pCardY + botCardH * 0.28, { size: Math.max(10, 12 * u), font: "din", weight: "semibold", color: "rgba(255,255,255,0.52)" });
        ctx.drawText(fVal != null ? fVal.toFixed(1) : "--", rightX + rPad, pCardY + botCardH * 0.40, {
          size: tireSize, font: "din", weight: "heavy", color: fWarn ? alertRed : "#FFFFFF", monoDigits: true
        });
        const fTemp = d.tire && d.tire.frontTempC != null ? `${Math.round(d.tire.frontTempC)}°C` : "--°C";
        ctx.drawText(fTemp, rightX + rPad, pCardY + botCardH * 0.70, { size: Math.max(11, 13.5 * u), font: "din", weight: "bold", color: "rgba(255,255,255,0.62)", monoDigits: true });

        ctx.drawText("后轮", midTireX + 18 * rScale, pCardY + botCardH * 0.28, { size: Math.max(10, 12 * u), font: "din", weight: "semibold", color: "rgba(255,255,255,0.52)" });
        ctx.drawText(rVal != null ? rVal.toFixed(1) : "--", midTireX + 18 * rScale, pCardY + botCardH * 0.40, {
          size: tireSize, font: "din", weight: "heavy", color: rWarn ? alertRed : "#FFFFFF", monoDigits: true
        });
        const rTemp = d.tire && d.tire.rearTempC != null ? `${Math.round(d.tire.rearTempC)}°C` : "--°C";
        ctx.drawText(rTemp, midTireX + 18 * rScale, pCardY + botCardH * 0.70, { size: Math.max(11, 13.5 * u), font: "din", weight: "bold", color: "rgba(255,255,255,0.62)", monoDigits: true });
      } else {
        ctx.drawText("骑行姿态与控制器", rightX + rPad, pCardY + botCardH * 0.09, {
          size: Math.max(10.5, 12.5 * u), font: "din", weight: "bold", color: "rgba(255,255,255,0.58)"
        });
        const lean = d.drive && d.drive.leanDeg != null ? `${Math.abs(Math.round(d.drive.leanDeg))}°` : "--°";
        const ctrlT = d.drive && d.drive.controllerTempC != null ? `${Math.round(d.drive.controllerTempC)}°C` : "--°C";
        const subSize = Math.round(Math.min(36 * sy, 38 * rScale));
        ctx.drawText("倾角", rightX + rPad, pCardY + botCardH * 0.30, { size: Math.max(10, 12 * u), font: "din", color: "rgba(255,255,255,0.52)" });
        ctx.drawText(lean, rightX + rPad, pCardY + botCardH * 0.44, { size: subSize, font: "din", weight: "heavy", color: "#FFFFFF", monoDigits: true });
        ctx.drawText("电控温度", rightX + rightW * 0.5 + 10 * rScale, pCardY + botCardH * 0.30, { size: Math.max(10, 12 * u), font: "din", color: "rgba(255,255,255,0.52)" });
        ctx.drawText(ctrlT, rightX + rightW * 0.5 + 10 * rScale, pCardY + botCardH * 0.44, { size: subSize, font: "din", weight: "heavy", color: "#FFFFFF", monoDigits: true });
      }
      ctx.restore();
    }

    // 5.3 导航态：右侧展开原生高德地图视口
    if (navActive && navMix > 0.05) {
      ctx.save();
      ctx.setAlpha(navMix);
      ctx.fillRect(navMapX - 2, bodyTop - 2, navMapW + 4, bodyH + 4, "#0E131D", 14 * u);
      ctx.strokeRect(navMapX - 2, bodyTop - 2, navMapW + 4, bodyH + 4, "rgba(255,208,0,0.42)", 1.5 * u, 14 * u);
      ctx.restore();

      ctx.drawNavViewport(navMapX, bodyTop, navMapW, bodyH, {
        style: "seamless",
        accentColor: heroRed,
        bgColor: "#0B1018",
        radius: 12 * u,
        alpha: navMix
      });
    }

    // 6. T3 底栏车况通栏
    const footMidY = z.botBar.y + z.botBar.h * 0.5;
    const odoStr = d.trip && d.trip.odometerKm != null ? `总里程 ${Math.round(d.trip.odometerKm)} km` : "总里程 --";
    ctx.drawText(odoStr, edgeL, footMidY, {
      size: 13.5 * u, font: "din", weight: "bold", baseline: "middle", color: "rgba(255,255,255,0.75)", monoDigits: true
    });

    const motorT = d.drive && d.drive.motorTempC != null ? `电机 ${Math.round(d.drive.motorTempC)}°C` : "电机 --";
    const battT = d.battery && d.battery.tempC != null ? `电池 ${Math.round(d.battery.tempC)}°C` : "电池 --";
    const vdiff = d.battery && d.battery.vdiffV != null ? `压差 ${Math.round(d.battery.vdiffV * 1000)} mV` : "压差 --";

    let centerHealth = `${motorT}     ${battT}     ${vdiff}`;
    if (navMix > 0.5 && showTire) {
      const fB = d.tire && d.tire.frontBar != null ? d.tire.frontBar.toFixed(1) : "--";
      const rB = d.tire && d.tire.rearBar != null ? d.tire.rearBar.toFixed(1) : "--";
      centerHealth = `胎压 ${fB}/${rB} bar     ${motorT}     ${battT}`;
    }
    ctx.drawText(centerHealth, midX, footMidY, {
      size: 13.5 * u, font: "din", weight: "semibold", align: "center", baseline: "middle", color: "rgba(255,255,255,0.62)", monoDigits: true
    });

    if (!m.showScreenInfo) {
      const hdgDeg = d.gps && d.gps.headingDeg != null ? Math.round(d.gps.headingDeg) : null;
      const hdgText = hdgDeg != null ? `航向 ${compassDir(hdgDeg)} ${hdgDeg}°` : "航向 --";
      ctx.drawText(hdgText, edgeR, footMidY, {
        size: 13.5 * u, font: "din", weight: "bold", align: "right", baseline: "middle", color: "rgba(255,255,255,0.75)", monoDigits: true
      });
    }

    // 7. 可选屏幕分辨率与比例信息浮层（由 ZeewhoLayout 统一绘制）
    if (typeof ZeewhoLayout !== "undefined") {
      ZeewhoLayout.drawScreenInfo(ctx, m);
    }
  }
});

function resolveMetrics(d, state) {
  if (typeof ZeewhoLayout !== "undefined") {
    return ZeewhoLayout.metrics(d, state, { refW: 1024, refH: 480 });
  }
  const s = (d && d.screen) || (state && state.env) || {};
  const w = Math.max(160, Number(s.width) || 1024);
  const h = Math.max(120, Number(s.height) || 480);
  const pw = Math.max(1, Math.round(Number(s.pixelWidth) || w));
  const ph = Math.max(1, Math.round(Number(s.pixelHeight) || h));
  const sx = w / 1024, sy = h / 480, u = Math.min(sx, sy);
  return {
    w, h, pw, ph, sx, sy, u, aspect: pw / ph, logicalAspect: w / h,
    aspectText: s.aspectText || (typeof ZeewhoUtils.formatAspectRatio === "function"
      ? ZeewhoUtils.formatAspectRatio(pw, ph) : `${(pw / ph).toFixed(2)}:1`),
    insets: { top: 0, right: 0, bottom: 0, left: 0 },
    safe: { x: 0, y: 0, w, h, right: w, bottom: h },
    isNarrow: w / h < 1.85, isUltraWide: w / h >= 2.3,
    showScreenInfo: Boolean((d && d.settings && d.settings.showScreenInfo) || (s && s.showInfo)),
    hostHandled: Boolean(s && s.overlayHandledByHost),
    px(v) { return v * sx; }, py(v) { return v * sy; }, sp(v) { return v * u; }
  };
}

function resolveThreeZone(m, opts) {
  if (typeof ZeewhoLayout !== "undefined") {
    return ZeewhoLayout.threeZone(m, opts);
  }
  const o = opts || {};
  const navMix = ZeewhoUtils.clamp(o.navMix || 0, 0, 1);
  const u = m.u, sf = m.safe;
  const topH = o.topH != null ? o.topH : Math.round(ZeewhoUtils.clamp(sf.h * 0.108, 36 * u, 64 * u));
  const botH = o.botH != null ? o.botH : Math.round(ZeewhoUtils.clamp(sf.h * 0.088, 30 * u, 52 * u));
  const padX = o.padX != null ? o.padX : Math.round(ZeewhoUtils.clamp(sf.w * 0.025, 16 * u, 36 * u));
  const gap = o.gap != null ? o.gap : Math.round(ZeewhoUtils.clamp(sf.w * 0.018, 12 * u, 26 * u));
  const bx = sf.x + padX, by = sf.y + topH, bw = Math.max(1, sf.w - padX * 2), bh = Math.max(120, sf.h - topH - botH);
  const lr = o.leftRatio != null ? o.leftRatio : 0.255;
  const rr = o.rightRatio != null ? o.rightRatio : 0.255;
  const nr = o.navRatio != null ? o.navRatio : 0.42;
  const lw = Math.round(ZeewhoUtils.clamp(bw * ZeewhoUtils.lerp(lr, lr * 0.86, navMix), 150 * u, 340 * u));
  const rw = Math.round(ZeewhoUtils.clamp(bw * rr, 150 * u, 340 * u));
  const nw = Math.round(ZeewhoUtils.clamp(bw * nr, 240 * u, bw * 0.48));
  const rx = bx + bw - rw, nx = bx + bw - nw;
  const cx1 = bx + lw + gap, cx2 = ZeewhoUtils.lerp(rx - gap, nx - gap, navMix);
  const cw = Math.max(80, cx2 - cx1);
  const mk = (x, y, ww, hh) => ({ x, y, w: ww, h: hh, right: x + ww, bottom: y + hh });
  return {
    topBar: mk(bx, sf.y, bw, topH),
    botBar: mk(bx, sf.bottom - botH, bw, botH),
    body: mk(bx, by, bw, bh),
    left: mk(bx, by, lw, bh),
    center: mk(cx1, by, cw, bh),
    right: mk(rx, by, rw, bh),
    nav: mk(nx, by, nw, bh),
    dial: { cx: cx1 + cw * 0.5, cy: by + bh * 0.5, r: Math.max(40, Math.min(cw * 0.47, bh * 0.47)) },
    wingAlpha: ZeewhoUtils.clamp(1 - navMix * 2.2, 0, 1)
  };
}

function drawMechaModule(ctx, x, y, w, h, bg, border, accent, side, u) {
  const c = Math.max(7, 11 * u);
  const s = Math.max(3, 4 * u);
  ctx.beginPath();
  if (side === "left") {
    ctx.moveTo(x + c, y);
    ctx.lineTo(x + w - s, y);
    ctx.lineTo(x + w, y + s);
    ctx.lineTo(x + w, y + h - c);
    ctx.lineTo(x + w - c, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x, y + c);
  } else {
    ctx.moveTo(x + s, y);
    ctx.lineTo(x + w - c, y);
    ctx.lineTo(x + w, y + c);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + c, y + h);
    ctx.lineTo(x, y + h - c);
    ctx.lineTo(x, y + s);
  }
  ctx.closePath();
  ctx.fillPath(bg);
  ctx.strokePath(border, 1, "butt", "miter");

  const topLeg = Math.min(h * 0.3, 44 * u);
  const botLeg = Math.min(h * 0.2, 28 * u);
  if (side === "left") {
    ctx.beginPath();
    ctx.moveTo(x + c, y);
    ctx.lineTo(x, y + c);
    ctx.lineTo(x, y + topLeg);
    ctx.strokePath(accent, 2.5 * u, "round", "round");
    ctx.fillRect(x, y + h - botLeg - 12 * u, 3 * u, botLeg, accent, 1);
  } else {
    ctx.beginPath();
    ctx.moveTo(x + w - c, y);
    ctx.lineTo(x + w, y + c);
    ctx.lineTo(x + w, y + topLeg);
    ctx.strokePath(accent, 2.5 * u, "round", "round");
    ctx.fillRect(x + w - 3 * u, y + h - botLeg - 12 * u, 3 * u, botLeg, accent, 1);
  }
}

function drawGGBondCrown(ctx, cx, cy, sc, redCol, goldCol) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.beginPath();
  ctx.moveTo(-22, 5);
  ctx.lineTo(-30, -6);
  ctx.lineTo(-15, -5);
  ctx.quadTo(0, -11, 15, -5);
  ctx.lineTo(30, -6);
  ctx.lineTo(22, 5);
  ctx.closePath();
  ctx.fillPath(redCol);
  ctx.strokePath("#090C13", 1.5, "round", "round");
  ctx.fillRect(-15, -4, 13, 7, "#1E293B", 3.5);
  ctx.strokeRect(-15, -4, 13, 7, "#E2E8F0", 1.3, 3.5);
  ctx.fillRect(2, -4, 13, 7, "#1E293B", 3.5);
  ctx.strokeRect(2, -4, 13, 7, "#E2E8F0", 1.3, 3.5);
  ctx.fillCircle(0, -0.5, 2.2, goldCol);
  ctx.restore();
}

function drawSolidStar(ctx, cx, cy, outerR, innerR, fill, stroke, lw) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const rad = ((-90 + i * 36) * Math.PI) / 180;
    const px = cx + Math.cos(rad) * r;
    const py = cy + Math.sin(rad) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillPath(fill);
  if (stroke && lw > 0) ctx.strokePath(stroke, lw, "round", "round");
}

function drawMiniLollipop(ctx, cx, cy, r, deg, swirlCol, goldCol) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.save();
  ctx.rotate(135);
  ctx.fillRect(-r * 0.14, r - 1, r * 0.28, r * 0.65, "#CBD5E1", 1);
  ctx.restore();
  ctx.fillCircle(0, 0, r, "#F8FAFC");
  ctx.save();
  ctx.beginPath();
  ctx.pathArc(0, 0, r - 0.5, 0, 360, false);
  ctx.clipPath();
  ctx.rotate(deg);
  for (let i = 0; i < 6; i += 2) {
    const a0 = ((i * 60) * Math.PI) / 180;
    const a1 = (((i + 1) * 60) * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a0) * (r + 1), Math.sin(a0) * (r + 1));
    ctx.lineTo(Math.cos(a1) * (r + 1), Math.sin(a1) * (r + 1));
    ctx.closePath();
    ctx.fillPath(swirlCol);
  }
  ctx.fillCircle(0, 0, r * 0.23, goldCol);
  ctx.restore();
  ctx.strokeCircle(0, 0, r, "rgba(255,255,255,0.35)", 1);
  ctx.restore();
}

function compassDir(deg) {
  const dirs = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}
