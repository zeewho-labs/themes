/// <reference path="../../devkit/types/easyconn-theme.d.ts" />

EasyConnTheme.register({
  onInit(env, state) {
    state.env = env || { width: 1024, height: 480, pixelWidth: 1024, pixelHeight: 480 };
    if (!state.inited) {
      state.smoothSpeed = 0;
      state.smoothPower = 0;
      state.smoothSoc = 0;
      state.navMix = 0;
    }
  },

  onRender(ctx, d, state) {
    const scr = resolveScreen(d, state);
    const W = scr.w;
    const H = scr.h;
    const sy = H / 480;
    const u = Math.min(W / 1024, H / 480);

    const beam = String(d.settings.beamColor || "#29B6F6");
    const red = String(d.settings.vermilionColor || "#D62828");
    const callsign = String(d.settings.callsign || "SSSP // M78-01").toUpperCase();
    const showTire = d.settings.showTire !== false;

    const rawSpeed = d.speed && d.speed.kmh != null ? d.speed.kmh : 0;
    const rawPower = d.battery && d.battery.powerW != null ? d.battery.powerW : 0;
    const rawSoc = d.battery && d.battery.soc != null ? d.battery.soc : 0;
    const navActive = Boolean(d.nav && d.nav.active);
    const dt = (d.time && d.time.dt) || 0.016;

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

    const navy = "#151F33";
    const navyDeep = "#0D1524";
    const paper = "#EFECE6";
    const scaleMax = Math.max(40, (d.speed && d.speed.maxScaleKmh) || 100);
    const speedRatio = EasyConnUtils.clamp(state.smoothSpeed / scaleMax, 0, 1);
    const now = (d.time && d.time.nowSec) || 0;

    const isLowSoc = d.battery && d.battery.soc != null && d.battery.soc <= 20;
    const alarmFlash = isLowSoc ? (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now * 9.0))) : 1.0;
    const timerColor = isLowSoc ? "#FF2A3C" : beam;

    // 1. 全画幅昭和丝网印刷底图
    ctx.clear(paper);
    ctx.drawMedia("assets/bg.jpg", 0, 0, W, H, { scaleMode: "fill" });

    // 2. 顶部特摄科学特搜队顶栏
    const leftPad = 24 * u;
    const topY = 18 * sy;
    const topH = 34 * sy;
    const topW = Math.min(594 * sy, W * 0.585);
    ctx.fillRect(leftPad, topY, topW, topH, navy, 3 * u);
    ctx.fillRect(leftPad, topY, 8 * u, topH, red, 0);
    ctx.drawText(callsign, leftPad + 18 * u, topY + topH / 2, {
      size: 13 * u, font: "din", weight: "heavy", baseline: "middle", color: "#FFFFFF", kern: 1.4 * u, maxWidth: topW * 0.36
    });
    ctx.drawText(d.time.hhmm || "--:--", leftPad + topW * 0.5, topY + topH / 2, {
      size: 20 * u, font: "din", weight: "heavy", align: "center", baseline: "middle", color: "#FFFFFF", monoDigits: true
    });

    const phoneStr = d.device && d.device.phoneBatteryPct != null
      ? `PHN ${d.device.phoneBatteryPct}%${d.device.phoneCharging ? "+" : ""}`
      : "PHN --";
    const linkStr = d.device && d.device.bleConnected ? "BLE ON" : "GPS";
    ctx.drawText(`${linkStr} · ${phoneStr}`, leftPad + topW - 12 * u, topY + topH / 2, {
      size: 12 * u, font: "din", weight: "bold", align: "right", baseline: "middle", color: beam
    });

    // 3. 左区：彩色计时器圆形速度仪表盘
    const outerR = Math.min(144 * u, H * 0.295);
    const ds = outerR / 144;
    const cx = leftPad + outerR + 18 * ds;
    const cy = 224 * sy;

    ctx.fillCircle(cx, cy, outerR + 6 * ds, "#2A3548");
    ctx.strokeCircle(cx, cy, outerR + 6 * ds, red, 2.5 * ds);
    ctx.fillCircle(cx, cy, outerR, navyDeep);
    ctx.strokeCircle(cx, cy, outerR - 8 * ds, "rgba(255,255,255,0.12)", 1);

    ctx.save();
    ctx.setAlpha(alarmFlash);
    ctx.drawRadialGlow(cx, cy, outerR - 14 * ds, isLowSoc ? "rgba(255,42,60,0.28)" : "rgba(41,182,246,0.22)", "rgba(0,0,0,0)");
    ctx.restore();

    const startDeg = 135;
    const sweepDeg = 270;
    const arcR = 118 * ds;
    ctx.drawArc(cx, cy, arcR, startDeg, startDeg + sweepDeg, "rgba(255,255,255,0.14)", 14 * ds, "butt");
    if (speedRatio > 0.004) {
      ctx.setShadow(12 * ds, timerColor, 0, 0);
      ctx.drawArc(cx, cy, arcR, startDeg, startDeg + sweepDeg * speedRatio, timerColor, 14 * ds, "butt");
      ctx.clearShadow();
    }

    for (let i = 0; i <= 10; i++) {
      const deg = startDeg + (sweepDeg * i) / 10;
      const rad = (deg * Math.PI) / 180;
      const major = i % 2 === 0;
      const r1 = arcR - (major ? 22 : 16) * ds;
      const r2 = arcR - 10 * ds;
      const lit = i / 10 <= speedRatio;
      ctx.drawLine(
        cx + Math.cos(rad) * r1,
        cy + Math.sin(rad) * r1,
        cx + Math.cos(rad) * r2,
        cy + Math.sin(rad) * r2,
        lit ? (i >= 8 ? red : timerColor) : "rgba(255,255,255,0.32)",
        (major ? 2.5 : 1.5) * ds,
        "butt"
      );
    }

    ctx.save();
    ctx.setAlpha(alarmFlash);
    ctx.fillCircle(cx, cy - 76 * ds, 8 * ds, timerColor);
    ctx.strokeCircle(cx, cy - 76 * ds, 11 * ds, "#FFFFFF", 1.5 * ds);
    ctx.restore();

    ctx.drawText(String(Math.round(state.smoothSpeed)), cx, cy - 4 * ds, {
      size: Math.round(98 * ds), font: "din", weight: "heavy", align: "center", baseline: "middle", color: "#FFFFFF", monoDigits: true
    });
    ctx.drawText("KM/H", cx, cy + 52 * ds, {
      size: 13 * ds, font: "din", weight: "bold", align: "center", color: "rgba(255,255,255,0.68)", kern: 2.2 * ds
    });

    const gearText = d.drive && d.drive.gear
      ? (d.drive.mode ? `${d.drive.gear} · ${d.drive.mode}` : d.drive.gear)
      : "STANDBY";
    const badgeColor = d.drive && d.drive.isFault ? "#FF2A3C" : red;
    const badgeW = 112 * ds;
    const badgeH = 26 * ds;
    ctx.fillRect(cx - badgeW / 2, cy + 78 * ds, badgeW, badgeH, badgeColor, badgeH / 2);
    ctx.drawText(d.drive && d.drive.isCruise ? `CRUISE · ${gearText}` : gearText, cx, cy + 78 * ds + badgeH / 2, {
      size: 12.5 * ds, font: "din", weight: "heavy", align: "center", baseline: "middle", color: "#FFFFFF", maxWidth: badgeW - 10 * ds
    });

    // 4. 中区：贴合斜切分界线的三组阶梯遥测卡
    const cardX = cx + outerR + 24 * ds;
    const c1W = Math.min(232 * u, W * 0.58 - cardX);
    const c2W = Math.max(120 * u, c1W * 0.86);
    const c3W = Math.max(110 * u, c1W * 0.72);
    const cs = Math.min(c1W / 232, sy);

    // 卡片 1：SOC
    const c1Y = 72 * sy;
    const c1H = 92 * sy;
    drawUltraCard(ctx, cardX, c1Y, c1W, c1H, navy, isLowSoc ? "#FF2A3C" : timerColor, cs);
    ctx.drawText(isLowSoc ? "COLOR TIMER // LOW" : "COLOR TIMER // SOC", cardX + 14 * cs, c1Y + 10 * sy, {
      size: 10.5 * cs, font: "din", weight: "heavy", color: isLowSoc ? "#FF5263" : beam, kern: 1 * cs
    });
    const socStr = d.battery && d.battery.soc != null ? `${Math.round(d.battery.soc)}%` : "--%";
    ctx.drawText(socStr, cardX + 14 * cs, c1Y + 30 * sy, {
      size: 36 * cs, font: "din", weight: "heavy", color: isLowSoc ? "#FF5263" : "#FFFFFF", monoDigits: true
    });
    const voltStr = d.battery && d.battery.voltage != null ? `${d.battery.voltage.toFixed(1)} V` : "-- V";
    const rangeStr = d.trip && d.trip.rangeKm != null ? `续航 ${Math.round(d.trip.rangeKm)} km` : "续航 --";
    ctx.drawText(voltStr, cardX + c1W - 12 * cs, c1Y + 34 * sy, {
      size: 15 * cs, font: "din", weight: "bold", align: "right", color: "#E2E8F0", monoDigits: true
    });
    ctx.drawText(rangeStr, cardX + c1W - 12 * cs, c1Y + 54 * sy, {
      size: 12 * cs, font: "din", weight: "semibold", align: "right", color: "rgba(255,255,255,0.68)", monoDigits: true
    });
    const socRatio = EasyConnUtils.clamp(state.smoothSoc / 100, 0, 1);
    const cellTotalW = c1W - 26 * cs;
    const cellGap = 3.5 * cs;
    const cellW = (cellTotalW - cellGap * 11) / 12;
    for (let i = 0; i < 12; i++) {
      const lit = d.battery && d.battery.soc != null && (i + 0.5) / 12 <= socRatio;
      ctx.fillRect(cardX + 14 * cs + i * (cellW + cellGap), c1Y + 76 * sy, cellW, 7 * sy, lit ? timerColor : "rgba(255,255,255,0.14)", 1);
    }

    // 卡片 2：POWER
    const c2Y = 178 * sy;
    const c2H = 90 * sy;
    const isRegen = d.battery && d.battery.powerW != null && d.battery.powerW < -10;
    drawUltraCard(ctx, cardX, c2Y, c2W, c2H, navy, isRegen ? beam : red, cs);
    ctx.drawText(isRegen ? "ENERGY REGEN" : "SPECIUM OUTPUT", cardX + 14 * cs, c2Y + 10 * sy, {
      size: 10.5 * cs, font: "din", weight: "heavy", color: isRegen ? beam : "#FF7070", kern: 1 * cs
    });
    ctx.drawText(EasyConnUtils.formatPower(d.battery && d.battery.powerW), cardX + 14 * cs, c2Y + 30 * sy, {
      size: 32 * cs, font: "din", weight: "heavy", color: isRegen ? beam : "#FFFFFF", monoDigits: true
    });
    const peakStr = d.battery && d.battery.peakPowerW != null
      ? `峰值 ${(d.battery.peakPowerW / 1000).toFixed(1)} kW`
      : "峰值 --";
    ctx.drawText(peakStr, cardX + 14 * cs, c2Y + 68 * sy, {
      size: 12 * cs, font: "din", weight: "semibold", color: "rgba(255,255,255,0.68)", monoDigits: true
    });
    const pRatio = EasyConnUtils.clamp(Math.abs(state.smoothPower) / 4000, 0, 1);
    const pBarW = Math.max(40 * cs, c2W - 124 * cs);
    const pBarX = cardX + c2W - 12 * cs - pBarW;
    ctx.fillRect(pBarX, c2Y + 72 * sy, pBarW, 7 * sy, "rgba(255,255,255,0.16)", 1);
    if (pRatio > 0.01) {
      ctx.fillRect(pBarX, c2Y + 72 * sy, pBarW * pRatio, 7 * sy, isRegen ? beam : red, 1);
    }

    // 卡片 3：TRIP / TIRE
    const c3Y = 282 * sy;
    const c3H = 90 * sy;
    drawUltraCard(ctx, cardX, c3Y, c3W, c3H, navy, "#94A3B8", cs);
    ctx.drawText("MISSION // TRIP", cardX + 14 * cs, c3Y + 10 * sy, {
      size: 10.5 * cs, font: "din", weight: "heavy", color: "#CBD5E1", kern: 1 * cs
    });
    const distStr = d.trip && d.trip.distanceKm != null ? `${d.trip.distanceKm.toFixed(1)} km` : "-- km";
    ctx.drawText(distStr, cardX + 14 * cs, c3Y + 28 * sy, {
      size: 26 * cs, font: "din", weight: "heavy", color: "#FFFFFF", monoDigits: true
    });
    if (showTire) {
      const fBar = d.tire && d.tire.frontBar != null ? d.tire.frontBar.toFixed(1) : "--";
      const rBar = d.tire && d.tire.rearBar != null ? d.tire.rearBar.toFixed(1) : "--";
      ctx.drawText(`前 ${fBar} / 后 ${rBar} bar`, cardX + 14 * cs, c3Y + 64 * sy, {
        size: 12.5 * cs, font: "din", weight: "bold", color: beam, monoDigits: true, maxWidth: c3W - 22 * cs
      });
    }

    // 5. 底部深海军蓝遥测横条
    const footY = 392 * sy;
    const footH = 62 * sy;
    const footW = Math.min(466 * sy, W * 0.48);
    ctx.fillRect(leftPad, footY, footW, footH, navy, 3 * u);
    ctx.fillRect(leftPad, footY, footW, 3 * sy, red, 0);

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
    const colStep = footW / 4;
    const fs = Math.min(footW / 466, sy);
    for (let i = 0; i < footItems.length; i++) {
      const fx = leftPad + 14 * fs + i * colStep;
      if (i > 0) ctx.drawLine(fx - 10 * fs, footY + 13 * sy, fx - 10 * fs, footY + 52 * sy, "rgba(255,255,255,0.14)", 1);
      ctx.drawText(footItems[i][0], fx, footY + 12 * sy, {
        size: 10 * fs, font: "din", weight: "bold", color: "rgba(255,255,255,0.58)", kern: 0.6 * fs
      });
      ctx.drawText(footItems[i][1], fx, footY + 29 * sy, {
        size: 17 * fs, font: "din", weight: "heavy", color: "#FFFFFF", monoDigits: true
      });
    }

    // 6. 导航态：右侧展开高德雷达视口
    if (navActive && state.navMix > 0.05) {
      const navW = Math.min(410 * sy, W * 0.39);
      const navX = W - 24 * u - navW;
      const navY = 58 * sy;
      const navH = H - 84 * sy;
      ctx.save();
      ctx.setAlpha(state.navMix);
      ctx.fillRect(navX - 3, navY - 3, navW + 6, navH + 6, navyDeep, 5 * u);
      ctx.strokeRect(navX - 3, navY - 3, navW + 6, navH + 6, red, 2.5 * u, 5 * u);
      ctx.fillRect(navX + 12 * u, navY - 12 * sy, 134 * u, 20 * sy, red, 2 * u);
      ctx.drawText("SSSP // RADAR NAV", navX + 20 * u, navY - 2 * sy, {
        size: 10.5 * u, font: "din", weight: "heavy", baseline: "middle", color: "#FFFFFF", kern: 0.8 * u
      });
      ctx.restore();

      ctx.drawNavViewport(navX, navY, navW, navH, {
        style: "seamless", accentColor: beam, bgColor: navyDeep, radius: 4 * u, alpha: state.navMix
      });
    }

    drawScreenInfoBadge(ctx, scr, u);
  }
});

function resolveScreen(d, state) {
  const s = (d && d.screen) || (state && state.env) || {};
  const w = Math.max(160, Number(s.width) || 1024);
  const h = Math.max(120, Number(s.height) || 480);
  const pw = Math.max(1, Math.round(Number(s.pixelWidth) || w));
  const ph = Math.max(1, Math.round(Number(s.pixelHeight) || h));
  let aspectText = s.aspectText;
  if (!aspectText) {
    if (typeof EasyConnUtils.formatAspectRatio === "function") {
      aspectText = EasyConnUtils.formatAspectRatio(pw, ph);
    } else {
      let a = pw, b = ph;
      while (b !== 0) { const t = a % b; a = b; b = t; }
      const rw = pw / Math.max(1, a), rh = ph / Math.max(1, a);
      const r = pw / ph, dec = r.toFixed(2) + ":1";
      aspectText = (rw <= 32 && rh <= 20) ? `${rw}:${rh} (${dec})` : `${dec} (${rw}:${rh})`;
    }
  }
  return {
    w, h, pw, ph, aspectText,
    showInfo: Boolean((d && d.settings && d.settings.showScreenInfo) || (s && s.showInfo)),
    hostHandled: Boolean(s && s.overlayHandledByHost)
  };
}

function drawScreenInfoBadge(ctx, scr, u) {
  if (!scr.showInfo || scr.hostHandled) return;
  const label = `${scr.pw}×${scr.ph} · ${scr.aspectText}`;
  const fs = Math.max(10, Math.min(15, 12 * Math.max(0.8, u)));
  const style = { size: fs, font: "din", weight: "bold", align: "center", baseline: "middle", color: "#F1F5F9", monoDigits: true };
  const tw = ctx.measureText(label, style).width;
  const padX = Math.max(8, 10 * u);
  const pillW = Math.min(scr.w - 20, tw + padX * 2);
  const pillH = Math.max(20, fs + 10 * Math.max(0.8, u));
  const margin = Math.max(8, 12 * u);
  const px = scr.w - margin - pillW;
  const py = scr.h - margin - pillH;
  ctx.fillRect(px, py, pillW, pillH, "rgba(13, 21, 36, 0.88)", pillH / 2);
  ctx.strokeRect(px, py, pillW, pillH, "rgba(41, 182, 246, 0.45)", 1, pillH / 2);
  ctx.drawText(label, px + pillW / 2, py + pillH / 2, style);
}

function drawUltraCard(ctx, x, y, w, h, bg, accent, cs) {
  ctx.fillRect(x, y, w, h, bg, 3 * cs);
  ctx.fillRect(x, y, 5 * cs, h, accent, 0);
  ctx.strokeRect(x, y, w, h, "rgba(255,255,255,0.12)", 1, 3 * cs);
}
