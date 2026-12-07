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

    const blue = String(d.settings.accentColor || "#0B4FE0");
    const yellow = String(d.settings.highlightColor || "#F4E832");
    const masthead = String(d.settings.masthead || "VOGUE").toUpperCase();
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

    const ink = "#111216";
    const muted = "#5A5D66";
    const rule = "rgba(17,18,22,0.22)";
    const scaleMax = Math.max(40, (d.speed && d.speed.maxScaleKmh) || 100);
    const speedRatio = EasyConnUtils.clamp(state.smoothSpeed / scaleMax, 0, 1);

    // 1. 全画幅居中人物大片纯白纸底
    ctx.clear("#F6F4EF");
    ctx.drawMedia("assets/bg.jpg", 0, 0, W, H, { scaleMode: "fill" });

    // 自适应对称双翼坐标
    const aspect = W / Math.max(1, H);
    const leftX = Math.max(18 * u, W * 0.026);
    const colW = Math.min(244 * sy, W * (aspect < 2.0 ? 0.238 : 0.25));
    const cScale = Math.min(colW / 244, sy);
    const rightEdge = W - leftX;
    const rightColX = rightEdge - colW;

    // 较窄屏幕（如 16:9 / 5:3）在左右文字翼加柔和纸面遮罩与杂志色边，保证人物完整且读数零遮挡
    if (aspect < 2.02) {
      const feather = Math.max(18, 28 * cScale);
      const lSolid = leftX + colW + 4 * cScale;
      ctx.fillRect(0, 0, lSolid, H, "#F6F4EF", 0);
      ctx.fillLinearGradient(lSolid, 0, feather, H, lSolid, 0, lSolid + feather, 0, [
        "rgba(246,244,239,1)",
        "rgba(246,244,239,0)"
      ]);
      const rSolidX = rightColX - 4 * cScale;
      ctx.fillLinearGradient(rSolidX - feather, 0, feather, H, rSolidX - feather, 0, rSolidX, 0, [
        "rgba(246,244,239,0)",
        "rgba(246,244,239,1)"
      ]);
      ctx.fillRect(rSolidX, 0, W - rSolidX, H, "#F6F4EF", 0);
      const edgeW = Math.max(5, 7 * cScale);
      ctx.fillRect(0, 0, edgeW, H, blue, 0);
      ctx.fillRect(W - edgeW, 0, edgeW, H, yellow, 0);
    }

    // 2. 顶部对称杂志刊头
    drawEditorialBarcode(ctx, leftX, 16 * sy, 62 * cScale, 18 * sy, ink);
    ctx.drawText("03-26 / PERCEPTION", leftX + 70 * cScale, 15 * sy, {
      size: 10 * cScale, font: "din", weight: "bold", color: ink, kern: 0.8 * cScale
    });
    const throttleRatio = d.drive && d.drive.throttlePct != null
      ? EasyConnUtils.clamp(d.drive.throttlePct / 100, 0, 1)
      : speedRatio;
    for (let i = 0; i < 5; i++) {
      const bx = leftX + 70 * cScale + i * 14 * cScale;
      const by = 27 * sy;
      const lit = (i + 0.5) / 5 <= throttleRatio;
      ctx.beginPath();
      ctx.moveTo(bx + 4 * cScale, by);
      ctx.lineTo(bx + 12 * cScale, by);
      ctx.lineTo(bx + 8 * cScale, by + 8 * sy);
      ctx.lineTo(bx, by + 8 * sy);
      ctx.closePath();
      ctx.fillPath(lit ? ink : "rgba(17,18,22,0.20)");
    }
    ctx.drawLine(leftX, 44 * sy, leftX + colW, 44 * sy, ink, 1.2 * cScale);

    // 右刊头
    ctx.drawText(d.time.hhmm || "--:--", rightColX, 12 * sy, {
      size: 26 * cScale, font: "Didot", weight: "bold", color: ink, monoDigits: true
    });
    const dateWeekday = [d.time.dateText, d.time.weekday].filter(Boolean).join(" ");
    const phoneStr = d.device && d.device.phoneBatteryPct != null
      ? `${d.device.phoneBatteryPct}%${d.device.phoneCharging ? "+" : ""}`
      : "--";
    const bleStr = d.device && d.device.bleConnected ? "BLE" : "GPS";
    ctx.drawText(dateWeekday || "--/--", rightEdge, 15 * sy, {
      size: 11 * cScale, font: "din", weight: "bold", align: "right", color: ink
    });
    ctx.drawText(`${bleStr} · PHN ${phoneStr}`, rightEdge, 29 * sy, {
      size: 10.5 * cScale, font: "din", weight: "semibold", align: "right", color: muted
    });
    ctx.drawLine(rightColX, 44 * sy, rightEdge, 44 * sy, ink, 1.2 * cScale);

    // 3. 左翼：克莱因蓝/墨黑交替巨幅时速 + 明黄档位条 + 纵向细节表
    ctx.drawText("ISSUE NO.01 // SPEED", leftX, 54 * sy, {
      size: 10.5 * cScale, font: "din", weight: "bold", color: blue, kern: 1.4 * cScale
    });

    const speedStr = String(Math.round(state.smoothSpeed));
    const speedStyle = {
      size: Math.round(136 * cScale), font: "Didot", weight: "bold", align: "left", baseline: "top", monoDigits: true
    };
    let dx = leftX - 4 * cScale;
    for (let i = 0; i < speedStr.length; i++) {
      const ch = speedStr[i];
      const col = i % 2 === 0 ? ink : blue;
      ctx.drawText(ch, dx, 62 * sy, Object.assign({}, speedStyle, { color: col }));
      dx += ctx.measureText(ch, speedStyle).width + 2 * cScale;
    }

    const gearText = d.drive && d.drive.gear
      ? (d.drive.mode ? `${d.drive.gear} · ${d.drive.mode}` : d.drive.gear)
      : "STANDBY";
    const modeLabel = d.drive && d.drive.isFault
      ? "FAULT // 检查"
      : (d.drive && d.drive.isCruise ? `CRUISE · ${gearText}` : gearText);
    const unitW = 62 * cScale;
    const tagH = 24 * sy;
    const tagY = 206 * sy;
    ctx.fillRect(leftX, tagY, unitW, tagH, ink, 0);
    ctx.drawText("KM/H", leftX + unitW / 2, tagY + tagH / 2, {
      size: 12 * cScale, font: "din", weight: "heavy", align: "center", baseline: "middle", color: "#FFFFFF", kern: 1 * cScale
    });
    const modeX = leftX + unitW + 6 * cScale;
    const modeW = Math.max(60, colW - unitW - 6 * cScale);
    ctx.fillRect(modeX, tagY, modeW, tagH, d.drive && d.drive.isFault ? "#D92626" : yellow, 0);
    ctx.drawText(modeLabel, modeX + 10 * cScale, tagY + tagH / 2, {
      size: 12.5 * cScale, font: "din", weight: "heavy", baseline: "middle",
      color: d.drive && d.drive.isFault ? "#FFFFFF" : ink, maxWidth: modeW - 16 * cScale
    });

    const barY = 242 * sy;
    const barH = 12 * sy;
    ctx.fillRect(leftX, barY, colW, barH, "#1A1C22", 1);
    if (speedRatio > 0.005) {
      ctx.fillRect(leftX + 2 * cScale, barY + 2 * sy, (colW - 4 * cScale) * speedRatio, barH - 4 * sy, blue, 0);
    }
    for (let k = 0; k <= 4; k++) {
      const tx = leftX + (colW * k) / 4;
      ctx.drawText(String(Math.round((scaleMax * k) / 4)).padStart(2, "0"), tx, barY + 16 * sy, {
        size: 10 * cScale, font: "din", weight: "bold",
        align: k === 0 ? "left" : (k === 4 ? "right" : "center"), color: muted, monoDigits: true
      });
    }

    ctx.drawLine(leftX, 282 * sy, leftX + colW, 282 * sy, rule, 1);
    const maxKmh = d.speed && d.speed.maxKmh != null ? `${Math.round(d.speed.maxKmh)} km/h` : "--";
    const avgKmh = d.speed && d.speed.avgKmh != null ? `${Math.round(d.speed.avgKmh)} km/h` : "--";
    const motorT = d.drive && d.drive.motorTempC != null ? `${Math.round(d.drive.motorTempC)}°C` : "--";
    const battT = d.battery && d.battery.tempC != null ? `${Math.round(d.battery.tempC)}°C` : "--";
    const vdiff = d.battery && d.battery.vdiffV != null ? `${Math.round(d.battery.vdiffV * 1000)} mV` : "--";

    const leftSpecs = [
      ["MAX / AVG", `${maxKmh} · ${avgKmh}`],
      ["MOTOR / CELL", `${motorT} · ${battT}`],
      ["CELL VDIFF", vdiff]
    ];
    for (let i = 0; i < leftSpecs.length; i++) {
      const ry = (294 + i * 42) * sy;
      ctx.drawText(leftSpecs[i][0], leftX, ry, {
        size: 10 * cScale, font: "din", weight: "bold", color: muted, kern: 1 * cScale
      });
      ctx.drawText(leftSpecs[i][1], leftX, ry + 14 * sy, {
        size: 16 * cScale, font: "din", weight: "heavy", color: ink, monoDigits: true
      });
      if (i < leftSpecs.length - 1) {
        ctx.drawLine(leftX, ry + 36 * sy, leftX + colW, ry + 36 * sy, rule, 1);
      }
    }

    // 4. 右翼：导航态展开高德视口，非导航态为 01/02/03 时尚索引目录
    if (navActive && state.navMix > 0.05) {
      const navW = Math.max(colW + 24 * cScale, W * 0.29);
      const navX = rightEdge - navW;
      const navY = 58 * sy;
      const navH = 364 * sy;
      ctx.save();
      ctx.setAlpha(state.navMix);
      ctx.fillRect(navX + 5 * cScale, navY + 5 * sy, navW, navH, "rgba(17,18,22,0.18)", 2);
      ctx.fillRect(navX - 2, navY - 2, navW + 4, navH + 4, ink, 2);
      ctx.fillRect(navX + 10 * cScale, navY - 12 * sy, 114 * cScale, 18 * sy, blue, 0);
      ctx.drawText("NAV // ROUTE", navX + 18 * cScale, navY - 3 * sy, {
        size: 10.5 * cScale, font: "din", weight: "heavy", baseline: "middle", color: "#FFFFFF", kern: 1 * cScale
      });
      ctx.restore();

      ctx.drawNavViewport(navX, navY, navW, navH, {
        style: "seamless", accentColor: blue, bgColor: "#111622", radius: 2, alpha: state.navMix
      });
    } else {
      const rw = colW;
      const isLowSoc = d.battery && d.battery.soc != null && d.battery.soc <= 18;
      const socStr = d.battery && d.battery.soc != null ? `${Math.round(d.battery.soc)}%` : "--%";
      const voltStr = d.battery && d.battery.voltage != null ? `${d.battery.voltage.toFixed(1)} V` : "-- V";
      const rangeStr = d.trip && d.trip.rangeKm != null ? `续航 ${Math.round(d.trip.rangeKm)} km` : "续航 --";

      ctx.fillRect(rightColX, 58 * sy, 92 * cScale, 18 * sy, isLowSoc ? "#D92626" : ink, 0);
      ctx.drawText("01 / BATTERY", rightColX + 6 * cScale, 67 * sy, {
        size: 10 * cScale, font: "din", weight: "heavy", baseline: "middle", color: "#FFFFFF", kern: 0.8 * cScale
      });
      ctx.drawText(socStr, rightColX, 82 * sy, {
        size: 46 * cScale, font: "din", weight: "heavy", color: isLowSoc ? "#D92626" : ink, monoDigits: true
      });
      ctx.drawText(voltStr, rightEdge, 96 * sy, {
        size: 16 * cScale, font: "din", weight: "bold", align: "right", color: blue, monoDigits: true
      });
      ctx.drawText(rangeStr, rightEdge, 116 * sy, {
        size: 12 * cScale, font: "din", weight: "semibold", align: "right", color: muted
      });
      const socRatio = EasyConnUtils.clamp(state.smoothSoc / 100, 0, 1);
      ctx.fillRect(rightColX, 138 * sy, rw, 8 * sy, "rgba(17,18,22,0.14)", 0);
      if (d.battery && d.battery.soc != null && socRatio > 0.01) {
        ctx.fillRect(rightColX, 138 * sy, rw * socRatio, 8 * sy, isLowSoc ? "#D92626" : blue, 0);
      }
      ctx.drawLine(rightColX, 162 * sy, rightEdge, 162 * sy, ink, 1);

      const isRegen = d.battery && d.battery.powerW != null && d.battery.powerW < -10;
      ctx.fillRect(rightColX, 176 * sy, 92 * cScale, 18 * sy, isRegen ? blue : ink, 0);
      ctx.drawText(isRegen ? "02 / REGEN" : "02 / POWER", rightColX + 6 * cScale, 185 * sy, {
        size: 10 * cScale, font: "din", weight: "heavy", baseline: "middle", color: "#FFFFFF", kern: 0.8 * cScale
      });
      ctx.drawText(EasyConnUtils.formatPower(d.battery && d.battery.powerW), rightColX, 200 * sy, {
        size: 40 * cScale, font: "din", weight: "heavy", color: isRegen ? blue : ink, monoDigits: true
      });
      const peakStr = d.battery && d.battery.peakPowerW != null
        ? `峰值 ${(d.battery.peakPowerW / 1000).toFixed(1)} kW`
        : "峰值 --";
      ctx.drawText(peakStr, rightColX, 248 * sy, {
        size: 12.5 * cScale, font: "din", weight: "semibold", color: muted
      });
      const pRatio = EasyConnUtils.clamp(Math.abs(state.smoothPower) / 4000, 0, 1);
      ctx.fillRect(rightColX, 268 * sy, rw, 6 * sy, "rgba(17,18,22,0.14)", 0);
      if (pRatio > 0.01) {
        ctx.fillRect(rightColX, 268 * sy, rw * pRatio, 6 * sy, isRegen ? blue : ink, 0);
      }
      ctx.drawLine(rightColX, 288 * sy, rightEdge, 288 * sy, ink, 1);

      ctx.fillRect(rightColX, 302 * sy, 108 * cScale, 18 * sy, yellow, 0);
      ctx.drawText("03 / TRIP & TIRE", rightColX + 6 * cScale, 311 * sy, {
        size: 10 * cScale, font: "din", weight: "heavy", baseline: "middle", color: ink, kern: 0.6 * cScale
      });
      const distStr = d.trip && d.trip.distanceKm != null ? `${d.trip.distanceKm.toFixed(1)} km` : "-- km";
      ctx.drawText(distStr, rightColX, 326 * sy, {
        size: 32 * cScale, font: "din", weight: "heavy", color: ink, monoDigits: true
      });
      if (showTire) {
        const fBar = d.tire && d.tire.frontBar != null ? d.tire.frontBar.toFixed(1) : "--";
        const rBar = d.tire && d.tire.rearBar != null ? d.tire.rearBar.toFixed(1) : "--";
        ctx.drawText(`胎压 前 ${fBar} / 后 ${rBar} bar`, rightColX, 368 * sy, {
          size: 13 * cScale, font: "din", weight: "bold", color: ink, monoDigits: true
        });
      }
      const odoStr = d.trip && d.trip.odometerKm != null ? `ODO ${Math.round(d.trip.odometerKm)} km` : "ODO --";
      ctx.drawText(odoStr, rightColX, 390 * sy, {
        size: 12 * cScale, font: "din", weight: "semibold", color: muted
      });
    }

    // 5. 底部杂志经典页脚
    ctx.drawLine(leftX, 434 * sy, leftX + colW, 434 * sy, ink, 1.5 * cScale);
    ctx.drawText(masthead, leftX, 440 * sy, {
      size: 24 * cScale, font: "Georgia", weight: "bold", color: ink, kern: 2 * cScale
    });
    const mW = ctx.measureText(masthead, { size: 24 * cScale, font: "Georgia", weight: "bold" }).width;
    ctx.drawText("Hold Your Vision", leftX + mW + 12 * cScale, 447 * sy, {
      size: 13.5 * cScale, font: "Georgia", weight: "medium", color: blue, maxWidth: Math.max(40, colW - mW - 12 * cScale)
    });

    ctx.drawLine(rightColX, 434 * sy, rightEdge, 434 * sy, ink, 1.5 * cScale);
    const veh = (d.device && d.device.vehicleName) ? d.device.vehicleName.toUpperCase() : "ZEEWHO";
    if (!scr.showInfo) {
      ctx.drawText(`665 · ${veh}`, rightColX, 443 * sy, {
        size: 11 * cScale, font: "din", weight: "bold", color: ink, kern: 0.8 * cScale
      });
      drawEditorialBarcode(ctx, rightEdge - 72 * cScale, 441 * sy, 72 * cScale, 20 * sy, ink);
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
  ctx.fillRect(px, py, pillW, pillH, "rgba(17, 18, 22, 0.86)", pillH / 2);
  ctx.strokeRect(px, py, pillW, pillH, "rgba(255, 255, 255, 0.24)", 1, pillH / 2);
  ctx.drawText(label, px + pillW / 2, py + pillH / 2, style);
}

function drawEditorialBarcode(ctx, x, y, w, h, color) {
  const pat = [2, 1, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 1, 2, 2, 1, 3, 1, 2];
  let sum = 0;
  for (let i = 0; i < pat.length; i++) sum += pat[i];
  const u = w / sum;
  let cx = x;
  for (let i = 0; i < pat.length; i++) {
    const bw = pat[i] * u;
    if (i % 2 === 0) ctx.fillRect(cx, y, Math.max(1, bw), h, color, 0);
    cx += bw;
  }
}
