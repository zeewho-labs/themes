/// <reference path="../../devkit/types/easyconn-theme.d.ts" />

EasyConnTheme.register({
  onInit(env, state) {
    state.smoothSpeed = 0;
    state.smoothPower = 0;
    state.smoothSoc = 0;
    state.navMix = 0;
    state.inited = false;
  },

  onRender(ctx, d, state) {
    const W = 1024;
    const H = 480;
    const beam = String(d.settings.beamColor || "#29B6F6");
    const red = String(d.settings.vermilionColor || "#D62828");
    const callsign = String(d.settings.callsign || "SSSP // M78-01").toUpperCase();
    const showTire = d.settings.showTire !== false;

    const rawSpeed = d.speed && d.speed.kmh != null ? d.speed.kmh : 0;
    const rawPower = d.battery && d.battery.powerW != null ? d.battery.powerW : 0;
    const rawSoc = d.battery && d.battery.soc != null ? d.battery.soc : 0;
    const navActive = Boolean(d.nav && d.nav.active);

    if (!state.inited) {
      state.smoothSpeed = rawSpeed;
      state.smoothPower = rawPower;
      state.smoothSoc = rawSoc;
      state.navMix = navActive ? 1 : 0;
      state.inited = true;
    } else {
      state.smoothSpeed = EasyConnUtils.damp(state.smoothSpeed, rawSpeed, 12, d.time.dt);
      state.smoothPower = EasyConnUtils.damp(state.smoothPower, rawPower, 10, d.time.dt);
      state.smoothSoc = EasyConnUtils.damp(state.smoothSoc, rawSoc, 8, d.time.dt);
      state.navMix = EasyConnUtils.damp(state.navMix, navActive ? 1 : 0, 10, d.time.dt);
    }

    const navy = "#151F33";
    const navyDeep = "#0D1524";
    const paper = "#EFECE6";
    const scaleMax = Math.max(40, (d.speed && d.speed.maxScaleKmh) || 100);
    const speedRatio = EasyConnUtils.clamp(state.smoothSpeed / scaleMax, 0, 1);
    const now = (d.time && d.time.nowSec) || 0;

    // 彩色计时器状态：电量 <= 20% 触发高频红灯闪烁警报
    const isLowSoc = d.battery && d.battery.soc != null && d.battery.soc <= 20;
    const alarmFlash = isLowSoc ? (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now * 9.0))) : 1.0;
    const timerColor = isLowSoc ? "#FF2A3C" : beam;

    // 1. 昭和丝网印刷底图
    ctx.clear(paper);
    ctx.drawMedia("assets/bg.jpg", 0, 0, W, H, { scaleMode: "fill" });

    // =========================================================================
    // 2. 顶部特摄科学特搜队顶栏（深海军蓝高对比压条，清晰耐看）
    // =========================================================================
    ctx.fillRect(24, 20, 594, 34, navy, 3);
    ctx.fillRect(24, 20, 8, 34, red, 0);
    ctx.drawText(callsign, 42, 37, {
      size: 13,
      font: "din",
      weight: "heavy",
      baseline: "middle",
      color: "#FFFFFF",
      kern: 1.4
    });

    // 中央时间
    ctx.drawText(d.time.hhmm || "--:--", 324, 37, {
      size: 20,
      font: "din",
      weight: "heavy",
      align: "center",
      baseline: "middle",
      color: "#FFFFFF"
    });

    // 右侧时间/蓝牙/电量状态
    const phoneStr = d.device && d.device.phoneBatteryPct != null
      ? `PHN ${d.device.phoneBatteryPct}%${d.device.phoneCharging ? "+" : ""}`
      : "PHN --";
    const linkStr = d.device && d.device.bleConnected ? "BLE ON" : "GPS";
    ctx.drawText(`${linkStr} · ${phoneStr}`, 606, 37, {
      size: 12,
      font: "din",
      weight: "bold",
      align: "right",
      baseline: "middle",
      color: beam
    });

    // =========================================================================
    // 3. 核心左区：深海军蓝高对比「彩色计时器」圆形速度仪表盘
    //    在白纸海报中嵌出一块极高对比度的深蓝战机座舱圆盘，白天黑夜一眼扫清！
    // =========================================================================
    const cx = 186;
    const cy = 224;
    const outerR = 144;

    // 金属银外环 + 深海军蓝表盘底 + 细朱红内圈
    ctx.fillCircle(cx, cy, outerR + 6, "#2A3548");
    ctx.strokeCircle(cx, cy, outerR + 6, red, 2.5);
    ctx.fillCircle(cx, cy, outerR, navyDeep);
    ctx.strokeCircle(cx, cy, outerR - 8, "rgba(255,255,255,0.12)", 1);

    // 彩色计时器能量光晕（低电闪烁红光）
    ctx.save();
    ctx.setAlpha(alarmFlash);
    ctx.drawRadialGlow(
      cx,
      cy,
      outerR - 14,
      isLowSoc ? "rgba(255,42,60,0.28)" : "rgba(41,182,246,0.22)",
      "rgba(0,0,0,0)"
    );
    ctx.restore();

    // 速度弧表（135° → 405°）
    const startDeg = 135;
    const sweepDeg = 270;
    const arcR = 118;
    ctx.drawArc(cx, cy, arcR, startDeg, startDeg + sweepDeg, "rgba(255,255,255,0.14)", 14, "butt");
    if (speedRatio > 0.004) {
      ctx.setShadow(12, timerColor, 0, 0);
      ctx.drawArc(cx, cy, arcR, startDeg, startDeg + sweepDeg * speedRatio, timerColor, 14, "butt");
      ctx.clearShadow();
    }

    // 刻度线与数值标注
    for (let i = 0; i <= 10; i++) {
      const deg = startDeg + (sweepDeg * i) / 10;
      const rad = (deg * Math.PI) / 180;
      const major = i % 2 === 0;
      const r1 = arcR - (major ? 22 : 16);
      const r2 = arcR - 10;
      const lit = i / 10 <= speedRatio;
      ctx.drawLine(
        cx + Math.cos(rad) * r1,
        cy + Math.sin(rad) * r1,
        cx + Math.cos(rad) * r2,
        cy + Math.sin(rad) * r2,
        lit ? (i >= 8 ? red : timerColor) : "rgba(255,255,255,0.32)",
        major ? 2.5 : 1.5,
        "butt"
      );
    }

    // 彩色计时器顶部小宝石指示灯
    ctx.save();
    ctx.setAlpha(alarmFlash);
    ctx.fillCircle(cx, cy - 76, 8, timerColor);
    ctx.strokeCircle(cx, cy - 76, 11, "#FFFFFF", 1.5);
    ctx.restore();

    // 巨幅高对比纯白速度数字
    ctx.drawText(String(Math.round(state.smoothSpeed)), cx, cy - 4, {
      size: 98,
      font: "din",
      weight: "heavy",
      align: "center",
      baseline: "middle",
      color: "#FFFFFF"
    });
    ctx.drawText("KM/H", cx, cy + 52, {
      size: 13,
      font: "din",
      weight: "bold",
      align: "center",
      color: "rgba(255,255,255,0.68)",
      kern: 2.2
    });

    // 档位与模式朱红徽章
    const gearText = d.drive && d.drive.gear
      ? (d.drive.mode ? `${d.drive.gear} · ${d.drive.mode}` : d.drive.gear)
      : "STANDBY";
    const badgeColor = d.drive && d.drive.isFault ? "#FF2A3C" : red;
    ctx.fillRect(cx - 56, cy + 78, 112, 26, badgeColor, 13);
    ctx.drawText(d.drive && d.drive.isCruise ? `CRUISE · ${gearText}` : gearText, cx, cy + 91, {
      size: 12.5,
      font: "din",
      weight: "heavy",
      align: "center",
      baseline: "middle",
      color: "#FFFFFF",
      maxWidth: 102
    });

    // =========================================================================
    // 4. 中区：贴合斜切分界线的三组深海军蓝高对比阶梯遥测卡
    //    （上宽下收，顺着画面深蓝宇宙斜线自然排布！）
    // =========================================================================
    // 卡片 1：COLOR TIMER 能量（SOC + 电压 + 续航）
    drawUltraCard(ctx, 354, 72, 232, 92, navy, isLowSoc ? "#FF2A3C" : timerColor);
    ctx.drawText(isLowSoc ? "COLOR TIMER // LOW" : "COLOR TIMER // SOC", 368, 82, {
      size: 10.5,
      font: "din",
      weight: "heavy",
      color: isLowSoc ? "#FF5263" : beam,
      kern: 1
    });
    const socStr = d.battery && d.battery.soc != null ? `${Math.round(d.battery.soc)}%` : "--%";
    ctx.drawText(socStr, 368, 102, {
      size: 36,
      font: "din",
      weight: "heavy",
      color: isLowSoc ? "#FF5263" : "#FFFFFF"
    });
    const voltStr = d.battery && d.battery.voltage != null ? `${d.battery.voltage.toFixed(1)} V` : "-- V";
    const rangeStr = d.trip && d.trip.rangeKm != null ? `续航 ${Math.round(d.trip.rangeKm)} km` : "续航 --";
    ctx.drawText(voltStr, 574, 106, {
      size: 15,
      font: "din",
      weight: "bold",
      align: "right",
      color: "#E2E8F0"
    });
    ctx.drawText(rangeStr, 574, 126, {
      size: 12,
      font: "din",
      weight: "semibold",
      align: "right",
      color: "rgba(255,255,255,0.68)"
    });
    // 能量格条
    const socRatio = EasyConnUtils.clamp(state.smoothSoc / 100, 0, 1);
    for (let i = 0; i < 12; i++) {
      const lit = d.battery && d.battery.soc != null && (i + 0.5) / 12 <= socRatio;
      ctx.fillRect(368 + i * 17, 148, 13, 7, lit ? timerColor : "rgba(255,255,255,0.14)", 1);
    }

    // 卡片 2：SPECIUM OUTPUT（实时功率 + 峰值）
    const isRegen = d.battery && d.battery.powerW != null && d.battery.powerW < -10;
    drawUltraCard(ctx, 354, 178, 200, 90, navy, isRegen ? beam : red);
    ctx.drawText(isRegen ? "ENERGY REGEN" : "SPECIUM OUTPUT", 368, 188, {
      size: 10.5,
      font: "din",
      weight: "heavy",
      color: isRegen ? beam : "#FF7070",
      kern: 1
    });
    ctx.drawText(EasyConnUtils.formatPower(d.battery && d.battery.powerW), 368, 208, {
      size: 32,
      font: "din",
      weight: "heavy",
      color: isRegen ? beam : "#FFFFFF"
    });
    const peakStr = d.battery && d.battery.peakPowerW != null
      ? `峰值 ${(d.battery.peakPowerW / 1000).toFixed(1)} kW`
      : "峰值 --";
    ctx.drawText(peakStr, 368, 246, {
      size: 12,
      font: "din",
      weight: "semibold",
      color: "rgba(255,255,255,0.68)"
    });
    const pRatio = EasyConnUtils.clamp(Math.abs(state.smoothPower) / 4000, 0, 1);
    ctx.fillRect(466, 250, 76, 7, "rgba(255,255,255,0.16)", 1);
    if (pRatio > 0.01) {
      ctx.fillRect(466, 250, 76 * pRatio, 7, isRegen ? beam : red, 1);
    }

    // 卡片 3：MISSION LOG（行程 + 胎压）
    drawUltraCard(ctx, 354, 282, 168, 90, navy, "#94A3B8");
    ctx.drawText("MISSION // TRIP", 368, 292, {
      size: 10.5,
      font: "din",
      weight: "heavy",
      color: "#CBD5E1",
      kern: 1
    });
    const distStr = d.trip && d.trip.distanceKm != null ? `${d.trip.distanceKm.toFixed(1)} km` : "-- km";
    ctx.drawText(distStr, 368, 310, {
      size: 26,
      font: "din",
      weight: "heavy",
      color: "#FFFFFF"
    });
    if (showTire) {
      const fBar = d.tire && d.tire.frontBar != null ? d.tire.frontBar.toFixed(1) : "--";
      const rBar = d.tire && d.tire.rearBar != null ? d.tire.rearBar.toFixed(1) : "--";
      ctx.drawText(`前 ${fBar} / 后 ${rBar} bar`, 368, 346, {
        size: 12.5,
        font: "din",
        weight: "bold",
        color: beam
      });
    }

    // =========================================================================
    // 5. 底部深海军蓝遥测横条（电控温度 + 总里程 + 极速，完全在左侧白纸内）
    // =========================================================================
    ctx.fillRect(24, 392, 466, 62, navy, 3);
    ctx.fillRect(24, 392, 466, 3, red, 0);

    const maxKmh = d.speed && d.speed.maxKmh != null ? `${Math.round(d.speed.maxKmh)} km/h` : "--";
    const motorT = d.drive && d.drive.motorTempC != null ? `${Math.round(d.drive.motorTempC)}°C` : "--";
    const battT = d.battery && d.battery.tempC != null ? `${Math.round(d.battery.tempC)}°C` : "--";
    const odoStr = d.trip && d.trip.odometerKm != null ? `${Math.round(d.trip.odometerKm)} km` : "--";

    const footItems = [
      ["极速 MAX", maxKmh],
      ["电机 MOTOR", motorT],
      ["电池 CELL", battT],
      ["总里程 ODO", odoStr]
    ];
    for (let i = 0; i < footItems.length; i++) {
      const fx = 38 + i * 114;
      if (i > 0) ctx.drawLine(fx - 10, 405, fx - 10, 444, "rgba(255,255,255,0.14)", 1);
      ctx.drawText(footItems[i][0], fx, 404, {
        size: 10,
        font: "din",
        weight: "bold",
        color: "rgba(255,255,255,0.58)",
        kern: 0.6
      });
      ctx.drawText(footItems[i][1], fx, 421, {
        size: 17,
        font: "din",
        weight: "heavy",
        color: "#FFFFFF"
      });
    }

    // =========================================================================
    // 6. 导航态：右侧展开科学特搜队高德导航雷达视口
    // =========================================================================
    if (navActive && state.navMix > 0.05) {
      const navX = 610;
      const navY = 58;
      const navW = 388;
      const navH = 396;
      ctx.save();
      ctx.setAlpha(state.navMix);
      ctx.fillRect(navX - 3, navY - 3, navW + 6, navH + 6, navyDeep, 5);
      ctx.strokeRect(navX - 3, navY - 3, navW + 6, navH + 6, red, 2.5, 5);
      ctx.fillRect(navX + 12, navY - 12, 134, 20, red, 2);
      ctx.drawText("SSSP // RADAR NAV", navX + 20, navY - 2, {
        size: 10.5,
        font: "din",
        weight: "heavy",
        baseline: "middle",
        color: "#FFFFFF",
        kern: 0.8
      });
      ctx.restore();

      ctx.drawNavViewport(navX, navY, navW, navH, {
        style: "seamless",
        accentColor: beam,
        bgColor: navyDeep,
        radius: 4,
        alpha: state.navMix
      });
    }
  }
});

function drawUltraCard(ctx, x, y, w, h, bg, accent) {
  ctx.fillRect(x, y, w, h, bg, 3);
  ctx.fillRect(x, y, 5, h, accent, 0);
  ctx.strokeRect(x, y, w, h, "rgba(255,255,255,0.12)", 1, 3);
}
