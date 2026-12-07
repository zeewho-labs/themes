/// <reference path="../../devkit/types/easyconn-theme.d.ts" />

EasyConnTheme.register({
  onInit(env, state) {
    state.smoothSpeed = 0;
    state.smoothPower = 0;
    state.smoothSoc = 0;
    state.candyDeg = 0;
    state.navMix = 0;
    state.inited = false;
  },

  onRender(ctx, d, state) {
    const W = 1024;
    const H = 480;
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
      state.smoothSpeed = EasyConnUtils.damp(state.smoothSpeed, rawSpeed, 12, dt);
      state.smoothPower = EasyConnUtils.damp(state.smoothPower, rawPower, 10, dt);
      state.smoothSoc = EasyConnUtils.damp(state.smoothSoc, rawSoc, 8, dt);
      state.navMix = EasyConnUtils.damp(state.navMix, navActive ? 1 : 0, 10, dt);
    }

    const spinRate = 18 + Math.min(240, state.smoothSpeed * 2.2 + Math.abs(state.smoothPower) * 0.02);
    state.candyDeg = (state.candyDeg + spinRate * dt) % 360;

    const navMix = state.navMix;
    const scaleMax = Math.max(40, (d.speed && d.speed.maxScaleKmh) || 100);
    const speedRatio = EasyConnUtils.clamp(state.smoothSpeed / scaleMax, 0, 1);
    const socRatio = EasyConnUtils.clamp(state.smoothSoc / 100, 0, 1);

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

    // =========================================================================
    // 1. 防眩光暗色骑行座舱基底 + 状态感知环境光晕
    // =========================================================================
    ctx.fillLinearGradient(0, 0, W, H, 0, 0, 0, H, [bgTop, bgMid, bgBot]);

    const cx = EasyConnUtils.lerp(512, 376, navMix);
    const cy = 232;
    const dialR = EasyConnUtils.lerp(150, 134, navMix);

    const glowInner = isLowSoc
      ? "rgba(255, 59, 48, 0.22)"
      : (isRegen ? "rgba(41, 182, 246, 0.17)" : (isBoost ? "rgba(230, 30, 42, 0.22)" : "rgba(255, 208, 0, 0.12)"));
    ctx.drawRadialGlow(cx, cy, dialR + 98, glowInner, "rgba(0, 0, 0, 0)");

    // 顶栏与底栏座舱基准线
    ctx.drawLine(24, 46, W - 24, 46, "rgba(255,255,255,0.08)", 1);
    ctx.drawLine(24, 436, W - 24, 436, "rgba(255,255,255,0.08)", 1);
    ctx.drawLine(24, 46, 72, 46, heroRed, 2);
    ctx.drawLine(W - 72, 46, W - 24, 46, gold, 2);

    // =========================================================================
    // 2. T2 顶部状态眉栏（连接状态 + 联名铭牌 / 中央大时钟 / 日期与手机电量）
    // =========================================================================
    const bleOn = Boolean(d.device && d.device.bleConnected);
    ctx.fillCircle(34, 24, 4.5, bleOn ? okGreen : gold);
    const srcLabel = bleOn ? "BLE" : "GPS";
    ctx.drawText(srcLabel, 45, 24, {
      size: 13,
      font: "din",
      weight: "heavy",
      baseline: "middle",
      color: "#F1F5F9"
    });
    ctx.drawText(callsign, 82, 24, {
      size: 12.5,
      font: "din",
      weight: "bold",
      baseline: "middle",
      color: "rgba(255,208,0,0.82)",
      maxWidth: 280
    });

    // 居中通勤大时钟（骑行高频扫视点）
    ctx.drawText(d.time.hhmm || "--:--", 512, 24, {
      size: 26,
      font: "din",
      weight: "heavy",
      align: "center",
      baseline: "middle",
      color: "#FFFFFF",
      monoDigits: true
    });

    // 右上日期与手机电量
    const dateWeekday = [d.time.dateText, d.time.weekday].filter(Boolean).join(" ");
    const phnPct = d.device && d.device.phoneBatteryPct != null
      ? `手机 ${d.device.phoneBatteryPct}%${d.device.phoneCharging ? "+" : ""}`
      : "手机 --";
    ctx.drawText(phnPct, W - 28, 24, {
      size: 13.5,
      font: "din",
      weight: "bold",
      align: "right",
      baseline: "middle",
      color: "#F1F5F9"
    });
    const phnWidth = ctx.measureText(phnPct, { size: 13.5, font: "din", weight: "bold" }).width;
    ctx.drawText(dateWeekday || "--/--", W - 42 - phnWidth, 24, {
      size: 12.5,
      font: "din",
      weight: "semibold",
      align: "right",
      baseline: "middle",
      color: "rgba(255,255,255,0.52)"
    });

    // =========================================================================
    // 3. T0 中央核心主视区：「五灵锁」270° 主时速表盘 + 档位胶囊 + 猪猪侠徽章
    // =========================================================================
    const startDeg = 135;
    const sweepDeg = 270;
    const endDeg = startDeg + sweepDeg;

    // 内凹物理表盘底衬，强化中央数字对比层次
    ctx.fillCircle(cx, cy, dialR - 8, "rgba(9, 12, 19, 0.78)");
    ctx.strokeCircle(cx, cy, dialR - 50, "rgba(255, 255, 255, 0.05)", 1);

    // 3.1 非导航态双翼外护弧（左翼：SOC 电量弧；右翼：实时功率/回充弧）
    const wingAlpha = EasyConnUtils.clamp(1 - navMix * 2.2, 0, 1);
    if (wingAlpha > 0.01) {
      const outerArcR = dialR + 25;
      ctx.save();
      ctx.setAlpha(wingAlpha);

      ctx.drawArc(cx, cy, outerArcR, 148, 212, "rgba(255,255,255,0.08)", 5, "round");
      if (hasSoc && socRatio > 0.01) {
        const socCol = isLowSoc ? alertRed : (isWarnSoc ? "#FF9F0A" : gold);
        ctx.drawArc(cx, cy, outerArcR, 148, 148 + 64 * socRatio, socCol, 5, "round");
      }

      ctx.drawArc(cx, cy, outerArcR, 328, 392, "rgba(255,255,255,0.08)", 5, "round");
      const pWingRatio = EasyConnUtils.clamp(Math.abs(state.smoothPower) / 4500, 0, 1);
      if (pWingRatio > 0.01) {
        const pSpan = 64 * pWingRatio;
        ctx.drawArc(cx, cy, outerArcR, 392 - pSpan, 392, isRegen ? regenCyan : heroRed, 5, "round");
      }
      ctx.restore();
    }

    // 3.2 五灵锁装甲外圈与 12 点钟猪猪侠护目镜猪耳冠冕
    ctx.strokeCircle(cx, cy, dialR + 12, "rgba(255,255,255,0.08)", 1.5);
    for (let k = 0; k < 5; k++) {
      if (k === 2) continue; // 顶部留给猪耳护目镜冠冕，避免线条重叠
      const notchCenter = 162 + k * 54;
      ctx.drawArc(cx, cy, dialR + 12, notchCenter - 7, notchCenter + 7, "rgba(230,30,42,0.62)", 3, "round");
    }
    drawGGBondCrown(ctx, cx, cy - dialR - 14, heroRed, gold);

    // 3.3 主速度环底轨 + 高速红区预警带 + 动态高亮弧
    ctx.drawArc(cx, cy, dialR, startDeg, endDeg, "rgba(255,255,255,0.10)", 15, "round");
    ctx.drawArc(cx, cy, dialR, startDeg + sweepDeg * 0.78, endDeg, "rgba(230,30,42,0.24)", 15, "butt");

    const activeArcCol = isFault ? alertRed : (isBoost ? heroRed : gold);
    if (speedRatio > 0.005) {
      const curDeg = startDeg + sweepDeg * speedRatio;
      ctx.setShadow(12, activeArcCol, 0, 0);
      ctx.drawArc(cx, cy, dialR, startDeg, curDeg, activeArcCol, 15, "round");
      ctx.clearShadow();

      const tipRad = (curDeg * Math.PI) / 180;
      const tipX = cx + Math.cos(tipRad) * dialR;
      const tipY = cy + Math.sin(tipRad) * dialR;
      drawSolidStar(ctx, tipX, tipY, 8.5, 4.0, "#FFFFFF", "#10141F", 1.5);
    }

    // 3.4 内圈精细刻度与整十速度标尺数字
    const totalTicks = 25;
    for (let i = 0; i <= totalTicks; i++) {
      const t = i / totalTicks;
      const deg = startDeg + sweepDeg * t;
      const rad = (deg * Math.PI) / 180;
      const isMajor = i % 5 === 0;
      const rOuter = dialR - 12;
      const rInner = dialR - (isMajor ? 22 : 17);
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
        isMajor ? 2.4 : 1.2,
        "round"
      );

      if (isMajor) {
        const val = Math.round((scaleMax * i) / totalTicks);
        const numR = dialR - 36;
        ctx.drawText(String(val), cx + Math.cos(rad) * numR, cy + Math.sin(rad) * numR, {
          size: navMix > 0.5 ? 10.5 : 11.5,
          font: "din",
          weight: "bold",
          align: "center",
          baseline: "middle",
          color: lit ? "#F8FAFC" : "rgba(255,255,255,0.38)",
          monoDigits: true
        });
      }
    }

    // 3.5 中央巨幅纯白车速（骑行最高优先级 T0）
    const speedInt = Math.round(state.smoothSpeed);
    const speedFontSize = Math.round(EasyConnUtils.lerp(122, 104, navMix));
    if (isBoost) {
      ctx.drawText(String(speedInt), cx + 3, cy - 17, {
        size: speedFontSize,
        font: "din",
        weight: "heavy",
        align: "center",
        baseline: "middle",
        color: heroRed,
        monoDigits: true
      });
    }
    ctx.drawText(String(speedInt), cx, cy - 20, {
      size: speedFontSize,
      font: "din",
      weight: "heavy",
      align: "center",
      baseline: "middle",
      color: "#FFFFFF",
      monoDigits: true
    });

    ctx.drawText("km/h", cx, cy + 38, {
      size: 14,
      font: "din",
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: "rgba(255,255,255,0.52)",
      kern: 1.2
    });

    // 3.6 档位 / 模式 / 巡航 / 故障高对比胶囊
    const gearBase = d.drive && d.drive.gear
      ? (d.drive.mode ? `${d.drive.gear} · ${d.drive.mode}` : d.drive.gear)
      : (bleOn ? "P · 驻车" : "GPS 骑行");
    const pillText = isFault ? "车辆故障告警" : (isCruise ? `定速巡航 · ${gearBase}` : gearBase);
    const pillW = EasyConnUtils.lerp(128, 114, navMix);
    const pillH = 28;
    const pillY = cy + 55;

    if (isFault) {
      ctx.fillRect(cx - pillW / 2, pillY, pillW, pillH, alertRed, 14);
      ctx.drawText(pillText, cx, pillY + pillH / 2, {
        size: 13.5, font: "din", weight: "heavy", align: "center", baseline: "middle", color: "#FFFFFF", maxWidth: pillW - 16
      });
    } else if (isCruise) {
      ctx.fillRect(cx - pillW / 2, pillY, pillW, pillH, "rgba(41,182,246,0.22)", 14);
      ctx.strokeRect(cx - pillW / 2, pillY, pillW, pillH, regenCyan, 1.5, 14);
      ctx.drawText(pillText, cx, pillY + pillH / 2, {
        size: 13.5, font: "din", weight: "heavy", align: "center", baseline: "middle", color: regenCyan, maxWidth: pillW - 16
      });
    } else {
      ctx.fillRect(cx - pillW / 2, pillY, pillW, pillH, "rgba(230,30,42,0.18)", 14);
      ctx.strokeRect(cx - pillW / 2, pillY, pillW, pillH, gold, 1.4, 14);
      ctx.drawText(pillText, cx, pillY + pillH / 2, {
        size: 14, font: "din", weight: "heavy", align: "center", baseline: "middle", color: gold, maxWidth: pillW - 16
      });
    }

    // 3.7 表盘下方 90° 缺口「五灵锁胸章」托架（左右金属翼线收拢表环）
    const medalSize = EasyConnUtils.lerp(70, 60, navMix);
    const medalR = medalSize / 2;
    const medalY = cy + EasyConnUtils.lerp(132, 121, navMix);
    ctx.drawLine(cx - medalR - 26, medalY, cx - medalR - 8, medalY, "rgba(255,208,0,0.45)", 1.5, "round");
    ctx.drawLine(cx + medalR + 8, medalY, cx + medalR + 26, medalY, "rgba(255,208,0,0.45)", 1.5, "round");
    ctx.fillCircle(cx, medalY, medalR + 4, "#151924");
    ctx.strokeCircle(cx, medalY, medalR + 4, heroRed, 2.2);
    ctx.strokeCircle(cx, medalY, medalR + 1.5, gold, 1.4);
    ctx.drawImage("assets/hero.png", cx, medalY, medalSize, medalSize);

    // =========================================================================
    // 4. T1 左侧常驻生命线机甲翼舱（电量续航卡 + 双向功率卡）
    // =========================================================================
    const leftX = 24;
    const leftW = Math.round(EasyConnUtils.lerp(256, 178, navMix));

    // --- 4.1 左上：剩余电量 SOC & 预计续航 ---
    const bCardY = 64;
    const bCardH = 172;
    const socAccent = isLowSoc ? alertRed : (isWarnSoc ? "#FF9F0A" : gold);
    drawMechaModule(ctx, leftX, bCardY, leftW, bCardH, panelBg, panelBorder, socAccent, "left");

    ctx.drawText(isLowSoc ? "低电量告警" : "剩余电量", leftX + 16, bCardY + 15, {
      size: 12.5,
      font: "din",
      weight: "bold",
      color: isLowSoc ? alertRed : "rgba(255,255,255,0.58)"
    });
    const voltStr = d.battery && d.battery.voltage != null ? `${d.battery.voltage.toFixed(1)} V` : "-- V";
    ctx.drawText(voltStr, leftX + leftW - 14, bCardY + 15, {
      size: 13.5,
      font: "din",
      weight: "bold",
      align: "right",
      color: "rgba(255,255,255,0.78)",
      monoDigits: true
    });

    const socStr = hasSoc ? `${Math.round(d.battery.soc)}%` : "--%";
    ctx.save();
    ctx.setAlpha(lowPulse);
    ctx.drawText(socStr, leftX + 16, bCardY + 36, {
      size: Math.round(EasyConnUtils.lerp(50, 40, navMix)),
      font: "din",
      weight: "heavy",
      color: isLowSoc ? alertRed : "#FFFFFF",
      monoDigits: true
    });
    ctx.restore();

    const cells = 10;
    const barPadX = leftX + 16;
    const barTotalW = leftW - 30;
    const cellGap = 4;
    const cellW = (barTotalW - cellGap * (cells - 1)) / cells;
    const cellY = bCardY + 98;
    for (let i = 0; i < cells; i++) {
      const lit = hasSoc && (i + 0.4) / cells <= socRatio;
      const cCol = !lit
        ? "rgba(255,255,255,0.10)"
        : (isLowSoc ? alertRed : (i < 2 ? heroRed : gold));
      ctx.fillRect(barPadX + i * (cellW + cellGap), cellY, cellW, 9, cCol, 2);
    }

    ctx.drawLine(leftX + 16, bCardY + 120, leftX + leftW - 14, bCardY + 120, "rgba(255,255,255,0.07)", 1);
    ctx.drawText("预计续航", leftX + 16, bCardY + 144, {
      size: 12.5,
      font: "din",
      weight: "semibold",
      baseline: "middle",
      color: "rgba(255,255,255,0.55)"
    });
    const rangeVal = d.trip && d.trip.rangeKm != null ? `${Math.round(d.trip.rangeKm)} km` : "-- km";
    ctx.drawText(rangeVal, leftX + leftW - 14, bCardY + 144, {
      size: Math.round(EasyConnUtils.lerp(26, 21, navMix)),
      font: "din",
      weight: "heavy",
      align: "right",
      baseline: "middle",
      color: gold,
      monoDigits: true
    });

    // --- 4.2 左下：实时功率 & 双向输出/回充条 + 旋转超级棒棒糖 ---
    const pCardY = 250;
    const pCardH = 170;
    const pAccent = isRegen ? regenCyan : heroRed;
    drawMechaModule(ctx, leftX, pCardY, leftW, pCardH, panelBg, panelBorder, pAccent, "left");

    ctx.drawText(isRegen ? "能量回充" : "实时功率", leftX + 16, pCardY + 15, {
      size: 12.5,
      font: "din",
      weight: "bold",
      color: isRegen ? regenCyan : "rgba(255,255,255,0.58)"
    });

    drawMiniLollipop(ctx, leftX + leftW - 22, pCardY + 23, 10.5, state.candyDeg, isRegen ? regenCyan : heroRed, gold);

    ctx.drawText(EasyConnUtils.formatPower(d.battery && d.battery.powerW), leftX + 16, pCardY + 38, {
      size: Math.round(EasyConnUtils.lerp(44, 34, navMix)),
      font: "din",
      weight: "heavy",
      color: isRegen ? regenCyan : "#FFFFFF",
      monoDigits: true
    });

    const pBarX = leftX + 16;
    const pBarY = pCardY + 98;
    const pBarW = leftW - 30;
    const zeroX = pBarX + pBarW * 0.28;
    ctx.fillRect(pBarX, pBarY, pBarW, 9, "rgba(255,255,255,0.10)", 2);
    if (state.smoothPower < -10) {
      const rRatio = EasyConnUtils.clamp(Math.abs(state.smoothPower) / 1500, 0, 1);
      const rw = (zeroX - pBarX) * rRatio;
      ctx.fillRect(zeroX - rw, pBarY, rw, 9, regenCyan, 2);
    } else if (state.smoothPower > 10) {
      const oRatio = EasyConnUtils.clamp(state.smoothPower / 4500, 0, 1);
      const ow = (pBarX + pBarW - zeroX) * oRatio;
      ctx.fillLinearGradient(zeroX, pBarY, ow, 9, zeroX, pBarY, pBarX + pBarW, pBarY, [gold, heroRed], null, 2);
    }
    ctx.drawLine(zeroX, pBarY - 3, zeroX, pBarY + 12, "rgba(255,255,255,0.65)", 1.5);

    ctx.drawLine(leftX + 16, pCardY + 120, leftX + leftW - 14, pCardY + 120, "rgba(255,255,255,0.07)", 1);
    const peakStr = d.battery && d.battery.peakPowerW != null
      ? `峰值 ${(d.battery.peakPowerW / 1000).toFixed(1)} kW`
      : "峰值 --";
    if (navMix > 0.5) {
      const dKm = d.trip && d.trip.distanceKm != null ? `${d.trip.distanceKm.toFixed(1)} km` : "-- km";
      ctx.drawText("本次里程", leftX + 16, pCardY + 144, {
        size: 12, font: "din", weight: "semibold", baseline: "middle", color: "rgba(255,255,255,0.55)"
      });
      ctx.drawText(dKm, leftX + leftW - 14, pCardY + 144, {
        size: 18, font: "din", weight: "heavy", align: "right", baseline: "middle", color: "#F8FAFC", monoDigits: true
      });
    } else {
      ctx.drawText(peakStr, leftX + 16, pCardY + 144, {
        size: 13.5, font: "din", weight: "semibold", baseline: "middle", color: "rgba(255,255,255,0.68)", monoDigits: true
      });
      const curStr = d.battery && d.battery.current != null ? `${d.battery.current.toFixed(1)} A` : "-- A";
      ctx.drawText(curStr, leftX + leftW - 14, pCardY + 144, {
        size: 14, font: "din", weight: "bold", align: "right", baseline: "middle", color: "rgba(255,255,255,0.78)", monoDigits: true
      });
    }

    // =========================================================================
    // 5. T1 右侧翼舱：非导航态为「行程统计 + 独立双轮胎压」，导航态平滑展开高德地图
    // =========================================================================
    if (wingAlpha > 0.01) {
      const rightW = 256;
      const rightX = W - 24 - rightW;
      ctx.save();
      ctx.setAlpha(wingAlpha);

      // --- 5.1 右上：本次行程 + 骑行用时 + 极速/均速 ---
      const tCardY = 64;
      const tCardH = 172;
      drawMechaModule(ctx, rightX, tCardY, rightW, tCardH, panelBg, panelBorder, gold, "right");

      ctx.drawText("本次里程", rightX + 16, tCardY + 15, {
        size: 12.5,
        font: "din",
        weight: "bold",
        color: "rgba(255,255,255,0.58)"
      });
      const durStr = d.trip && d.trip.durationSec != null ? EasyConnUtils.formatDuration(d.trip.durationSec) : "--";
      ctx.drawText(`用时 ${durStr}`, rightX + rightW - 16, tCardY + 15, {
        size: 13,
        font: "din",
        weight: "bold",
        align: "right",
        color: "rgba(255,255,255,0.75)"
      });

      const tripStr = d.trip && d.trip.distanceKm != null ? `${d.trip.distanceKm.toFixed(1)}` : "--";
      ctx.drawText(tripStr, rightX + 16, tCardY + 38, {
        size: 48,
        font: "din",
        weight: "heavy",
        color: "#FFFFFF",
        monoDigits: true
      });
      const tripNumW = ctx.measureText(tripStr, { size: 48, font: "din", weight: "heavy" }).width;
      ctx.drawText("km", rightX + 22 + tripNumW, tCardY + 64, {
        size: 16,
        font: "din",
        weight: "bold",
        color: "rgba(255,255,255,0.58)"
      });

      ctx.drawLine(rightX + 16, tCardY + 106, rightX + rightW - 16, tCardY + 106, "rgba(255,255,255,0.08)", 1);
      ctx.drawLine(rightX + rightW / 2, tCardY + 114, rightX + rightW / 2, tCardY + 158, "rgba(255,255,255,0.08)", 1);

      const maxKmh = d.speed && d.speed.maxKmh != null ? `${Math.round(d.speed.maxKmh)} km/h` : "--";
      const avgKmh = d.speed && d.speed.avgKmh != null ? `${Math.round(d.speed.avgKmh)} km/h` : "--";
      ctx.drawText("极速", rightX + 16, tCardY + 116, { size: 11.5, font: "din", weight: "semibold", color: "rgba(255,255,255,0.50)" });
      ctx.drawText(maxKmh, rightX + 16, tCardY + 134, { size: 20, font: "din", weight: "heavy", color: "#F8FAFC", monoDigits: true });

      ctx.drawText("均速", rightX + rightW / 2 + 14, tCardY + 116, { size: 11.5, font: "din", weight: "semibold", color: "rgba(255,255,255,0.50)" });
      ctx.drawText(avgKmh, rightX + rightW / 2 + 14, tCardY + 134, { size: 20, font: "din", weight: "heavy", color: "#F8FAFC", monoDigits: true });

      // --- 5.2 右下：独立双轮胎压安全卡 ---
      const tireCardY = 250;
      const tireCardH = 170;
      drawMechaModule(ctx, rightX, tireCardY, rightW, tireCardH, panelBg, panelBorder, heroRed, "right");

      if (showTire) {
        const fVal = d.tire && d.tire.frontBar != null ? d.tire.frontBar : null;
        const rVal = d.tire && d.tire.rearBar != null ? d.tire.rearBar : null;
        const fWarn = fVal != null && (fVal < 1.8 || fVal > 3.2);
        const rWarn = rVal != null && (rVal < 1.8 || rVal > 3.2);

        ctx.drawText("双轮胎压监测", rightX + 16, tireCardY + 15, {
          size: 12.5,
          font: "din",
          weight: "bold",
          color: (fWarn || rWarn) ? alertRed : "rgba(255,255,255,0.58)"
        });
        ctx.drawText("BAR", rightX + rightW - 16, tireCardY + 15, {
          size: 12,
          font: "din",
          weight: "heavy",
          align: "right",
          color: gold
        });

        const midTireX = rightX + rightW / 2;
        ctx.fillRect(midTireX - 3, tireCardY + 50, 6, 22, fWarn ? alertRed : gold, 3);
        ctx.drawLine(midTireX, tireCardY + 76, midTireX, tireCardY + 114, "rgba(255,255,255,0.18)", 2);
        ctx.fillRect(midTireX - 3, tireCardY + 118, 6, 22, rWarn ? alertRed : gold, 3);

        ctx.drawText("前轮", rightX + 16, tireCardY + 48, { size: 12, font: "din", weight: "semibold", color: "rgba(255,255,255,0.52)" });
        ctx.drawText(fVal != null ? fVal.toFixed(1) : "--", rightX + 16, tireCardY + 68, {
          size: 38, font: "din", weight: "heavy", color: fWarn ? alertRed : "#FFFFFF", monoDigits: true
        });
        const fTemp = d.tire && d.tire.frontTempC != null ? `${Math.round(d.tire.frontTempC)}°C` : "--°C";
        ctx.drawText(fTemp, rightX + 16, tireCardY + 118, { size: 13.5, font: "din", weight: "bold", color: "rgba(255,255,255,0.62)", monoDigits: true });

        ctx.drawText("后轮", midTireX + 22, tireCardY + 48, { size: 12, font: "din", weight: "semibold", color: "rgba(255,255,255,0.52)" });
        ctx.drawText(rVal != null ? rVal.toFixed(1) : "--", midTireX + 22, tireCardY + 68, {
          size: 38, font: "din", weight: "heavy", color: rWarn ? alertRed : "#FFFFFF", monoDigits: true
        });
        const rTemp = d.tire && d.tire.rearTempC != null ? `${Math.round(d.tire.rearTempC)}°C` : "--°C";
        ctx.drawText(rTemp, midTireX + 22, tireCardY + 118, { size: 13.5, font: "din", weight: "bold", color: "rgba(255,255,255,0.62)", monoDigits: true });
      } else {
        ctx.drawText("骑行姿态与控制器", rightX + 16, tireCardY + 15, {
          size: 12.5, font: "din", weight: "bold", color: "rgba(255,255,255,0.58)"
        });
        const lean = d.drive && d.drive.leanDeg != null ? `${Math.abs(Math.round(d.drive.leanDeg))}°` : "--°";
        const ctrlT = d.drive && d.drive.controllerTempC != null ? `${Math.round(d.drive.controllerTempC)}°C` : "--°C";
        ctx.drawText("倾角", rightX + 16, tireCardY + 52, { size: 12, font: "din", color: "rgba(255,255,255,0.52)" });
        ctx.drawText(lean, rightX + 16, tireCardY + 74, { size: 36, font: "din", weight: "heavy", color: "#FFFFFF", monoDigits: true });
        ctx.drawText("电控温度", rightX + rightW / 2 + 14, tireCardY + 52, { size: 12, font: "din", color: "rgba(255,255,255,0.52)" });
        ctx.drawText(ctrlT, rightX + rightW / 2 + 14, tireCardY + 74, { size: 36, font: "din", weight: "heavy", color: "#FFFFFF", monoDigits: true });
      }

      ctx.restore();
    }

    // --- 5.3 导航态：右侧展开大尺寸原生高德导航地图视口 ---
    if (navActive && navMix > 0.05) {
      const navX = 552;
      const navY = 64;
      const navW = 448;
      const navH = 356;

      ctx.save();
      ctx.setAlpha(navMix);
      ctx.fillRect(navX - 2, navY - 2, navW + 4, navH + 4, "#0E131D", 14);
      ctx.strokeRect(navX - 2, navY - 2, navW + 4, navH + 4, "rgba(255,208,0,0.42)", 1.5, 14);
      ctx.restore();

      ctx.drawNavViewport(navX, navY, navW, navH, {
        style: "seamless",
        accentColor: heroRed,
        bgColor: "#0B1018",
        radius: 12,
        alpha: navMix
      });
    }

    // =========================================================================
    // 6. T3 底栏车况通栏（总里程 | 温度/压差/导航态胎压兜底 | 实时航向）
    // =========================================================================
    const footMidY = 458;
    const odoStr = d.trip && d.trip.odometerKm != null ? `总里程 ${Math.round(d.trip.odometerKm)} km` : "总里程 --";
    ctx.drawText(odoStr, 28, footMidY, {
      size: 13.5,
      font: "din",
      weight: "bold",
      baseline: "middle",
      color: "rgba(255,255,255,0.75)",
      monoDigits: true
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
    ctx.drawText(centerHealth, 512, footMidY, {
      size: 13.5,
      font: "din",
      weight: "semibold",
      align: "center",
      baseline: "middle",
      color: "rgba(255,255,255,0.62)",
      monoDigits: true
    });

    const hdgDeg = d.gps && d.gps.headingDeg != null ? Math.round(d.gps.headingDeg) : null;
    const hdgText = hdgDeg != null ? `航向 ${compassDir(hdgDeg)} ${hdgDeg}°` : "航向 --";
    ctx.drawText(hdgText, W - 28, footMidY, {
      size: 13.5,
      font: "din",
      weight: "bold",
      align: "right",
      baseline: "middle",
      color: "rgba(255,255,255,0.75)",
      monoDigits: true
    });
  }
});

// 切角机甲翼舱面板（摒弃千篇一律的圆角 SaaS 卡片，塑造五灵装甲仪表折角质感）
function drawMechaModule(ctx, x, y, w, h, bg, border, accent, side) {
  const c = 11;
  ctx.beginPath();
  if (side === "left") {
    ctx.moveTo(x + c, y);
    ctx.lineTo(x + w - 4, y);
    ctx.lineTo(x + w, y + 4);
    ctx.lineTo(x + w, y + h - c);
    ctx.lineTo(x + w - c, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x, y + c);
  } else {
    ctx.moveTo(x + 4, y);
    ctx.lineTo(x + w - c, y);
    ctx.lineTo(x + w, y + c);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + c, y + h);
    ctx.lineTo(x, y + h - c);
    ctx.lineTo(x, y + 4);
  }
  ctx.closePath();
  ctx.fillPath(bg);
  ctx.strokePath(border, 1, "butt", "miter");

  // 装甲能量侧翼导光条
  if (side === "left") {
    ctx.beginPath();
    ctx.moveTo(x + c, y);
    ctx.lineTo(x, y + c);
    ctx.lineTo(x, y + 44);
    ctx.strokePath(accent, 2.5, "round", "round");
    ctx.fillRect(x, y + h - 42, 3, 28, accent, 1);
  } else {
    ctx.beginPath();
    ctx.moveTo(x + w - c, y);
    ctx.lineTo(x + w, y + c);
    ctx.lineTo(x + w, y + 44);
    ctx.strokePath(accent, 2.5, "round", "round");
    ctx.fillRect(x + w - 3, y + h - 42, 3, 28, accent, 1);
  }
}

function drawGGBondCrown(ctx, cx, cy, redCol, goldCol) {
  ctx.save();
  ctx.translate(cx, cy);
  // 猪猪侠双猪耳红头罩轮廓 + 银边飞行护目镜冠冕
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
  if (stroke && lw > 0) {
    ctx.strokePath(stroke, lw, "round", "round");
  }
}

function drawMiniLollipop(ctx, cx, cy, r, deg, swirlCol, goldCol) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.save();
  ctx.rotate(135);
  ctx.fillRect(-1.5, r - 1, 3, 7, "#CBD5E1", 1);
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
  ctx.fillCircle(0, 0, 2.4, goldCol);
  ctx.restore();
  ctx.strokeCircle(0, 0, r, "rgba(255,255,255,0.35)", 1);
  ctx.restore();
}

function compassDir(deg) {
  const dirs = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}
