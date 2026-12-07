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

    const pink = String(d.settings.accentColor || "#FF1898");
    const cyan = String(d.settings.secondaryColor || "#00D4FF");
    const signature = String(d.settings.signature || "ZEEHO // HYPER");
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

    const scaleMax = Math.max(40, (d.speed && d.speed.maxScaleKmh) || 100);
    const speedRatio = EasyConnUtils.clamp(state.smoothSpeed / scaleMax, 0, 1);
    const now = (d.time && d.time.nowSec) || 0;

    // 1. 全画幅底图与阅读保护渐变
    ctx.clear("#0C0C12");
    ctx.drawMedia("assets/bg.jpg", 0, 0, W, H, { scaleMode: "fill", scrimOpacity: 0.04 });

    ctx.fillLinearGradient(0, 0, 440 * u, 290 * sy, 0, 0, 440 * u, 0, [
      "rgba(20, 8, 38, 0.24)",
      "rgba(20, 8, 38, 0.08)",
      "rgba(20, 8, 38, 0.0)"
    ]);

    // 2. 顶部杂志刊头
    const padX = 28 * u;
    drawBarcode(ctx, padX, 16 * sy, 68 * u, 18 * sy, "#FAF7F2");
    ctx.drawText("03-26 / PERCEPTION", 106 * u, 15 * sy, {
      size: 11 * u, font: "din", weight: "bold", color: "rgba(255,255,255,0.92)", kern: 1.2 * u
    });
    ctx.drawText(signature.toUpperCase(), 106 * u, 28 * sy, {
      size: 13 * u, font: "din", weight: "heavy", color: "#FFFFFF", kern: 1.4 * u
    });

    const chevronCount = 5;
    const throttleRatio = d.drive && d.drive.throttlePct != null
      ? EasyConnUtils.clamp(d.drive.throttlePct / 100, 0, 1)
      : speedRatio;
    for (let i = 0; i < chevronCount; i++) {
      const bx = (266 + i * 16) * u;
      const by = 21 * sy;
      const active = (i + 0.5) / chevronCount <= throttleRatio;
      ctx.beginPath();
      ctx.moveTo(bx + 5 * u, by);
      ctx.lineTo(bx + 15 * u, by);
      ctx.lineTo(bx + 10 * u, by + 13 * sy);
      ctx.lineTo(bx, by + 13 * sy);
      ctx.closePath();
      ctx.fillPath(active ? "#120B1E" : "rgba(255,255,255,0.45)");
    }

    const timeStr = d.time.hhmm || "--:--";
    const timeStyle = {
      size: 26 * u, font: "din", weight: "heavy", color: "#FFFFFF",
      strokeColor: "rgba(18,10,32,0.35)", strokeWidth: 2 * u, monoDigits: true
    };
    const timeX = 374 * u;
    ctx.drawText(timeStr, timeX, 13 * sy, timeStyle);
    const timeW = ctx.measureText(timeStr, timeStyle).width;
    const metaX = timeX + timeW + 12 * u;
    const dateWeekday = [d.time.dateText, d.time.weekday].filter(Boolean).join(" ");
    ctx.drawText(dateWeekday || "--/--", metaX, 17 * sy, {
      size: 12 * u, font: "din", weight: "bold", color: "rgba(255,255,255,0.92)"
    });
    const phoneStr = d.device && d.device.phoneBatteryPct != null
      ? `PHN ${d.device.phoneBatteryPct}%${d.device.phoneCharging ? "+" : ""}`
      : "PHN --";
    const bleStr = d.device && d.device.bleConnected ? "BLE" : "GPS";
    ctx.drawText(`${bleStr} · ${phoneStr}`, metaX, 31 * sy, {
      size: 11 * u, font: "din", weight: "semibold", color: "rgba(255,255,255,0.84)"
    });

    ctx.drawLine(padX, 46 * sy, Math.min(626 * u, W * 0.62), 46 * sy, "rgba(255,255,255,0.55)", 1);
    ctx.drawLine(padX, 46 * sy, 98 * u, 46 * sy, pink, 2.5 * u);

    const codeX = Math.max(metaX + 102 * u, Math.min(588 * u, W * 0.58));
    if (codeX + 64 * u < W - 46 * u) {
      ctx.drawText("735 — 152", codeX, 17 * sy, {
        size: 11 * u, font: "din", weight: "bold", color: "rgba(255,255,255,0.82)", kern: 1 * u
      });
    }
    ctx.drawText("-475", W - 22 * u, 16 * sy, {
      size: 11 * u, font: "din", weight: "bold", align: "right", color: "rgba(255,255,255,0.88)"
    });

    // 3. 左上核心巨幅杂志时速区
    const speedInt = Math.round(state.smoothSpeed);
    const speedStr = String(speedInt);
    const speedX = 26 * u;
    const speedY = 50 * sy;
    const speedStyle = {
      size: Math.round(164 * u), font: "din", weight: "heavy", align: "left", baseline: "top", monoDigits: true
    };

    ctx.drawText(speedStr, speedX + 6 * u, speedY + 6 * u, Object.assign({}, speedStyle, { color: "rgba(14, 10, 26, 0.34)" }));
    ctx.drawText(speedStr, speedX - 4 * u, speedY - 1 * u, Object.assign({}, speedStyle, { color: cyan }));
    ctx.drawText(speedStr, speedX + 2 * u, speedY + 1 * u, Object.assign({}, speedStyle, { color: pink }));
    ctx.drawGradientText(speedStr, speedX, speedY, ["#FFFFFF", "#FFF8FC", "#EAE4F6"], speedStyle);

    const speedMetrics = ctx.measureText(speedStr, speedStyle);
    const tagX = Math.max(206 * u, Math.min(286 * u, speedX + speedMetrics.width + 18 * u));

    const gearText = d.drive && d.drive.gear
      ? (d.drive.mode ? `${d.drive.gear} · ${d.drive.mode}` : d.drive.gear)
      : (d.drive && d.drive.runState ? d.drive.runState : "STANDBY");
    const primaryTagText = d.drive && d.drive.isFault
      ? "FAULT // 检查车辆"
      : (d.drive && d.drive.isCruise ? `CRUISE // ${gearText}` : `KM/H // ${gearText}`);
    const tagBg1 = d.drive && d.drive.isFault ? "#E63946" : pink;
    ctx.fillRect(tagX, 74 * sy, 152 * u, 26 * sy, tagBg1, 2 * u);
    ctx.drawText(primaryTagText, tagX + 8 * u, 87 * sy, {
      size: 13 * u, font: "din", weight: "heavy", baseline: "middle", color: "#FFFFFF", maxWidth: 138 * u
    });

    const maxKmhStr = d.speed && d.speed.maxKmh != null ? Math.round(d.speed.maxKmh) : "--";
    const avgKmhStr = d.speed && d.speed.avgKmh != null ? Math.round(d.speed.avgKmh) : "--";
    ctx.fillRect(tagX, 106 * sy, 152 * u, 22 * sy, "#120E1D", 2 * u);
    ctx.fillRect(tagX, 106 * sy, 4 * u, 22 * sy, cyan, 0);
    ctx.drawText(`MAX ${maxKmhStr}   AVG ${avgKmhStr}`, tagX + 11 * u, 117 * sy, {
      size: 12 * u, font: "din", weight: "bold", baseline: "middle", color: "#FAF7F2", maxWidth: 136 * u, monoDigits: true
    });

    const motorT = d.drive && d.drive.motorTempC != null ? `${Math.round(d.drive.motorTempC)}°C` : "--";
    const battT = d.battery && d.battery.tempC != null ? `${Math.round(d.battery.tempC)}°C` : "--";
    const vdiff = d.battery && d.battery.vdiffV != null ? `${Math.round(d.battery.vdiffV * 1000)}mV` : "--";
    const leanStr = d.drive && d.drive.leanDeg != null ? `${Math.abs(Math.round(d.drive.leanDeg))}°` : "--";
    const specLines = [
      `MOTOR TEMP   ${motorT}`,
      `CELL TEMP    ${battT}`,
      `CELL VDIFF   ${vdiff}`,
      `LEAN ANGLE   ${leanStr}`
    ];
    for (let i = 0; i < specLines.length; i++) {
      ctx.drawText(specLines[i], tagX + 2 * u, (138 + i * 16) * sy, {
        size: 11 * u, font: "din", weight: "bold", color: "rgba(255,255,255,0.92)",
        strokeColor: "rgba(18,8,34,0.32)", strokeWidth: 1.5 * u, monoDigits: true
      });
    }

    const barX = padX;
    const barY = 216 * sy;
    const barW = 336 * u;
    const segs = 24;
    const segGap = 4 * u;
    const segW = (barW - segGap * (segs - 1)) / segs;
    const activeSegs = Math.round(speedRatio * segs);
    for (let i = 0; i < segs; i++) {
      const sx = barX + i * (segW + segGap);
      const t = i / (segs - 1);
      const isLit = i < activeSegs;
      let fill = "rgba(255,255,255,0.28)";
      if (isLit) fill = t > 0.78 ? pink : (t > 0.45 ? "#FFFFFF" : cyan);
      ctx.fillRect(sx, barY, segW, (isLit ? 12 : 8) * sy, fill, 1);
      if (isLit) ctx.fillRect(sx, barY + 12 * sy, segW, 2 * sy, "rgba(12,10,20,0.32)", 0);
    }
    for (let k = 0; k <= 4; k++) {
      const tickVal = Math.round((scaleMax * k) / 4);
      const tx = barX + (barW * k) / 4;
      ctx.drawText(String(tickVal).padStart(2, "0"), tx, barY + 17 * sy, {
        size: 10 * u, font: "din", weight: "bold",
        align: k === 0 ? "left" : (k === 4 ? "right" : "center"), color: "rgba(255,255,255,0.90)", monoDigits: true
      });
    }

    const starPulse = 0.65 + 0.35 * Math.sin(now * 2.6);
    drawOutlineStar(ctx, 466 * u, 266 * sy, 15 * u, 6.5 * u, `rgba(255,255,255,${(0.78 * starPulse).toFixed(2)})`, 1.4 * u);
    drawOutlineStar(ctx, 488 * u, 292 * sy, 11 * u, 4.8 * u, cyan, 1.3 * u);
    drawOutlineStar(ctx, 464 * u, 314 * sy, 9 * u, 4.0 * u, pink, 1.3 * u);

    // 4. 左下深黑撕纸区：三栏杂志遥测规格区
    const panelTop = 342 * sy;
    ctx.fillLinearGradient(0, 332 * sy, 488 * u, 148 * sy, 0, 332 * sy, 0, H, [
      "rgba(12,12,18,0.0)",
      "rgba(12,12,18,0.58)",
      "rgba(12,12,18,0.85)"
    ]);

    ctx.drawLine(184 * u, panelTop + 2 * sy, 184 * u, 434 * sy, "rgba(255,255,255,0.16)", 1);
    ctx.drawLine(334 * u, panelTop + 2 * sy, 334 * u, 434 * sy, "rgba(255,255,255,0.16)", 1);

    // 栏 1：SOC
    const c1 = padX;
    const isLowSoc = d.battery && d.battery.soc != null && d.battery.soc <= 18;
    ctx.fillRect(c1, panelTop, 56 * u, 16 * sy, isLowSoc ? "#E63946" : pink, 1);
    ctx.drawText("BATTERY", c1 + 5 * u, panelTop + 8 * sy, {
      size: 10 * u, font: "din", weight: "heavy", baseline: "middle", color: "#FFFFFF"
    });
    const socStr = d.battery && d.battery.soc != null ? `${Math.round(d.battery.soc)}%` : "--%";
    ctx.drawText(socStr, c1, panelTop + 20 * sy, {
      size: 38 * u, font: "din", weight: "heavy", color: isLowSoc ? "#FF455E" : "#FAF7F2", monoDigits: true
    });
    const socRatio = EasyConnUtils.clamp(state.smoothSoc / 100, 0, 1);
    for (let i = 0; i < 10; i++) {
      const lit = d.battery && d.battery.soc != null && (i + 0.5) / 10 <= socRatio;
      const col = !lit ? "rgba(255,255,255,0.14)" : (isLowSoc ? "#FF455E" : (i < 5 ? cyan : pink));
      ctx.fillRect(c1 + i * 14 * u, panelTop + 65 * sy, 11 * u, 7 * sy, col, 1);
    }
    const voltStr = d.battery && d.battery.voltage != null ? `${d.battery.voltage.toFixed(1)}V` : "--V";
    const rangeStr = d.trip && d.trip.rangeKm != null ? `续航 ${Math.round(d.trip.rangeKm)}km` : "续航 --";
    ctx.drawText(`${voltStr}  ·  ${rangeStr}`, c1, panelTop + 78 * sy, {
      size: 12 * u, font: "din", weight: "semibold", color: "rgba(250,247,242,0.74)", monoDigits: true
    });

    // 栏 2：POWER
    const c2 = 198 * u;
    const isRegen = d.battery && d.battery.powerW != null && d.battery.powerW < -10;
    ctx.fillRect(c2, panelTop, 56 * u, 16 * sy, isRegen ? cyan : "#FAF7F2", 1);
    ctx.drawText(isRegen ? "REGEN" : "POWER", c2 + 6 * u, panelTop + 8 * sy, {
      size: 10 * u, font: "din", weight: "heavy", baseline: "middle", color: "#0C0C12"
    });
    ctx.drawText(EasyConnUtils.formatPower(d.battery && d.battery.powerW), c2, panelTop + 22 * sy, {
      size: 33 * u, font: "din", weight: "heavy", color: isRegen ? cyan : "#FAF7F2", monoDigits: true
    });
    const pRatio = EasyConnUtils.clamp(Math.abs(state.smoothPower) / 4000, 0, 1);
    ctx.fillRect(c2, panelTop + 65 * sy, 122 * u, 7 * sy, "rgba(255,255,255,0.14)", 1);
    if (pRatio > 0.01) ctx.fillRect(c2, panelTop + 65 * sy, 122 * u * pRatio, 7 * sy, isRegen ? cyan : pink, 1);
    const peakStr = d.battery && d.battery.peakPowerW != null
      ? `峰值 ${(d.battery.peakPowerW / 1000).toFixed(1)} kW`
      : "峰值 --";
    ctx.drawText(peakStr, c2, panelTop + 78 * sy, {
      size: 12 * u, font: "din", weight: "semibold", color: "rgba(250,247,242,0.74)", monoDigits: true
    });

    // 栏 3：TRIP / TIRE
    const c3 = 348 * u;
    ctx.strokeRect(c3, panelTop, 64 * u, 16 * sy, cyan, 1.2 * u, 1);
    ctx.drawText("TRIP / TIRE", c3 + 5 * u, panelTop + 8 * sy, {
      size: 9.5 * u, font: "din", weight: "bold", baseline: "middle", color: cyan
    });
    const distStr = d.trip && d.trip.distanceKm != null ? `${d.trip.distanceKm.toFixed(1)} km` : "-- km";
    ctx.drawText(distStr, c3, panelTop + 24 * sy, {
      size: 27 * u, font: "din", weight: "heavy", color: "#FAF7F2", monoDigits: true
    });
    if (showTire) {
      const fBar = d.tire && d.tire.frontBar != null ? d.tire.frontBar.toFixed(1) : "--";
      const rBar = d.tire && d.tire.rearBar != null ? d.tire.rearBar.toFixed(1) : "--";
      ctx.drawText(`前 ${fBar} / 后 ${rBar} bar`, c3, panelTop + 57 * sy, {
        size: 13 * u, font: "din", weight: "bold", color: "#FAF7F2", monoDigits: true
      });
    }
    const odoStr = d.trip && d.trip.odometerKm != null ? `ODO ${Math.round(d.trip.odometerKm)} km` : "ODO --";
    ctx.drawText(odoStr, c3, panelTop + 78 * sy, {
      size: 12 * u, font: "din", weight: "semibold", color: "rgba(250,247,242,0.72)", monoDigits: true
    });

    // 5. 左下杂志印刷校准色条 & 刊尾
    const footY = 450 * sy;
    const swatches = [pink, "#FF6B9D", "#C66AFF", cyan, "#00E5A0", "#FFE600", "#FAF7F2", "#585B70"];
    for (let i = 0; i < swatches.length; i++) {
      ctx.fillRect(padX + i * 16 * u, footY + 3 * sy, 13 * u, 8 * sy, swatches[i], 0);
    }
    const hdgStr = d.gps && d.gps.headingDeg != null ? `HDG ${Math.round(d.gps.headingDeg)}°` : "HDG --";
    const vehName = (d.device && d.device.vehicleName) ? d.device.vehicleName.toUpperCase() : "ZEEWHO";
    ctx.drawText(`${vehName}  //  ${hdgStr}  //  NO.01`, 166 * u, footY + 1 * sy, {
      size: 11 * u, font: "din", weight: "bold", color: "rgba(250,247,242,0.62)", kern: 1 * u
    });

    // 6. 右侧导航态展开高德小地图
    if (navActive && state.navMix > 0.05) {
      const navW = Math.min(410 * sy, W * 0.40);
      const navX = W - 26 * u - navW;
      const navY = 58 * sy;
      const navH = H - 82 * sy;

      ctx.save();
      ctx.setAlpha(state.navMix);
      ctx.fillRect(navX + 6 * u, navY + 6 * sy, navW, navH, "rgba(0,0,0,0.65)", 6 * u);
      ctx.fillRect(navX - 2, navY - 2, navW + 4, navH + 4, "#0C0C12", 8 * u);
      ctx.strokeRect(navX - 2, navY - 2, navW + 4, navH + 4, pink, 2 * u, 8 * u);
      ctx.fillRect(navX + 14 * u, navY - 12 * sy, 118 * u, 20 * sy, pink, 2 * u);
      ctx.drawText("NAV // ROUTE", navX + 24 * u, navY - 2 * sy, {
        size: 11 * u, font: "din", weight: "heavy", baseline: "middle", color: "#FFFFFF", kern: 1 * u
      });
      ctx.restore();

      ctx.drawNavViewport(navX, navY, navW, navH, {
        style: "seamless", accentColor: pink, bgColor: "#0D0C14", radius: 6 * u, alpha: state.navMix
      });
    } else if (!scr.showInfo) {
      ctx.drawText("— 258", W - 22 * u, H - 24 * sy, {
        size: 11 * u, font: "din", weight: "bold", align: "right", color: "rgba(255,255,255,0.75)", kern: 1 * u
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
  ctx.fillRect(px, py, pillW, pillH, "rgba(12, 12, 18, 0.86)", pillH / 2);
  ctx.strokeRect(px, py, pillW, pillH, "rgba(255, 24, 152, 0.55)", 1, pillH / 2);
  ctx.drawText(label, px + pillW / 2, py + pillH / 2, style);
}

function drawBarcode(ctx, x, y, w, h, color) {
  const pattern = [2, 1, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 1, 2, 2, 1, 3, 1, 2];
  let total = 0;
  for (let i = 0; i < pattern.length; i++) total += pattern[i];
  const unit = w / total;
  let cx = x;
  for (let i = 0; i < pattern.length; i++) {
    const bw = pattern[i] * unit;
    if (i % 2 === 0) ctx.fillRect(cx, y, Math.max(1, bw), h, color, 0);
    cx += bw;
  }
}

function drawOutlineStar(ctx, cx, cy, outerR, innerR, color, lw) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const deg = -90 + i * 36;
    const rad = (deg * Math.PI) / 180;
    const px = cx + Math.cos(rad) * r;
    const py = cy + Math.sin(rad) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.strokePath(color, lw, "miter", "miter");
}
