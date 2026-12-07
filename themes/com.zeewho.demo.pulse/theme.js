/// <reference path="../../devkit/types/easyconn-theme.d.ts" />

EasyConnTheme.register({
  onInit(env, state) {
    state.env = env || { width: 1024, height: 480, pixelWidth: 1024, pixelHeight: 480 };
    if (!state.inited) {
      state.smoothSpeed = 0;
      state.smoothPower = 0;
      state.navMix = 0;
    }
  },

  onRender(ctx, d, state) {
    const scr = resolveScreen(d, state);
    const W = scr.w;
    const H = scr.h;
    const sy = H / 480;
    const u = Math.min(W / 1024, H / 480);

    const accent = String(d.settings.accentColor || "#34C759");
    const showTire = d.settings.showTire !== false;
    const signature = String(d.settings.signature || "ZEEHO PULSE");

    const rawSpeed = d.speed && d.speed.kmh != null ? d.speed.kmh : 0;
    const rawPower = d.battery && d.battery.powerW != null ? d.battery.powerW : 0;
    const navActive = Boolean(d.nav && d.nav.active);
    const dt = (d.time && d.time.dt) || 0.016;

    if (!state.inited) {
      state.smoothSpeed = rawSpeed;
      state.smoothPower = rawPower;
      state.navMix = navActive ? 1 : 0;
      state.inited = true;
    } else {
      state.smoothSpeed = EasyConnUtils.damp(state.smoothSpeed, rawSpeed, 12, dt);
      state.smoothPower = EasyConnUtils.damp(state.smoothPower, rawPower, 10, dt);
      state.navMix = EasyConnUtils.damp(state.navMix, navActive ? 1 : 0, 10, dt);
    }

    const navMix = state.navMix;
    const padX = Math.max(20 * u, W * 0.032);
    const topY = Math.round(22 * sy);
    const bodyTop = Math.round(74 * sy);
    const bodyBot = Math.round(H - 58 * sy);
    const bodyH = Math.max(180, bodyBot - bodyTop);
    const cardGap = Math.round(16 * sy);
    const cardH = Math.round((bodyH - cardGap) * 0.5);

    const leftW = Math.round(EasyConnUtils.clamp(W * 0.145, 126 * u, 210 * sy));
    const rightW = Math.round(EasyConnUtils.clamp(W * 0.165, 140 * u, 230 * sy));
    const navW = Math.round(EasyConnUtils.clamp(W * 0.36, 260 * u, 600 * sy));
    const navX = W - padX - navW;

    const normalAvail = Math.max(120, W - 2 * padX - leftW - rightW);
    const navAvail = Math.max(120, navX - (padX + leftW));
    const normalR = Math.min(bodyH * 0.435, normalAvail * 0.36);
    const navR = Math.min(bodyH * 0.38, navAvail * 0.38);
    const radius = EasyConnUtils.lerp(normalR, navR, navMix);
    const dScale = radius / 152;

    const normalCx = padX + leftW + normalAvail * 0.5;
    const navCx = padX + leftW + navAvail * 0.5;
    const cx = EasyConnUtils.lerp(normalCx, navCx, navMix);
    const cy = bodyTop + bodyH * 0.51;

    // 1. 全画幅深空背底 + 动态环境光晕
    ctx.fillLinearGradient(0, 0, W, H, 0, 0, W, H, ["#070A0F", "#0D131D", "#070A0F"]);
    ctx.drawRadialGlow(cx, cy, radius * 1.58, "rgba(52,199,89,0.16)", "rgba(0,0,0,0)");

    // 2. 顶部信息栏
    ctx.drawText(signature, padX, topY, { size: 15 * u, weight: "semibold", color: "rgba(255,255,255,0.58)", kern: 1.5 * u });
    ctx.drawText(d.time.hhmm || "--:--", W * 0.5, topY - 2 * sy, { size: 22 * u, font: "din", align: "center", color: "#F2F5F9", monoDigits: true });

    const phoneText = d.device && d.device.phoneBatteryPct != null
      ? `手机 ${d.device.phoneBatteryPct}%${d.device.phoneCharging ? "+" : ""}`
      : "手机 --";
    ctx.drawText(phoneText, W - padX, topY + 1 * sy, { size: 15 * u, font: "din", align: "right", color: "rgba(255,255,255,0.68)", monoDigits: true });

    // 3. 中央速度弧表
    const scaleMax = Math.max(40, (d.speed && d.speed.maxScaleKmh) || 80);
    const ratio = EasyConnUtils.clamp(state.smoothSpeed / scaleMax, 0, 1);
    const startDeg = 135;
    const sweepDeg = 270;

    ctx.drawArc(cx, cy, radius, startDeg, startDeg + sweepDeg, "rgba(255,255,255,0.11)", 16 * dScale, "round");
    if (ratio > 0.004) {
      ctx.setShadow(14 * dScale, accent, 0, 0);
      ctx.drawArc(cx, cy, radius, startDeg, startDeg + sweepDeg * ratio, accent, 16 * dScale, "round");
      ctx.clearShadow();
    }

    for (let i = 0; i <= 8; i++) {
      const a = ((startDeg + (sweepDeg * i) / 8) * Math.PI) / 180;
      const r1 = radius - 26 * dScale;
      const r2 = radius - 16 * dScale;
      ctx.drawLine(
        cx + Math.cos(a) * r1,
        cy + Math.sin(a) * r1,
        cx + Math.cos(a) * r2,
        cy + Math.sin(a) * r2,
        i / 8 <= ratio ? accent : "rgba(255,255,255,0.22)",
        2 * dScale,
        "round"
      );
    }

    ctx.drawText(String(Math.round(state.smoothSpeed)), cx, cy - 8 * dScale, {
      size: Math.round(110 * dScale),
      font: "din",
      weight: "heavy",
      align: "center",
      baseline: "middle",
      color: "#FFFFFF",
      monoDigits: true
    });
    ctx.drawText("KM/H", cx, cy + 56 * dScale, {
      size: 16 * dScale,
      weight: "semibold",
      align: "center",
      color: "rgba(255,255,255,0.58)",
      kern: 2 * dScale
    });
    if (d.drive && d.drive.gear) {
      const modeText = d.drive.mode ? `${d.drive.gear} · ${d.drive.mode}` : d.drive.gear;
      const pillW = 112 * dScale;
      const pillH = 28 * dScale;
      ctx.fillRect(cx - pillW / 2, cy + 84 * dScale, pillW, pillH, "rgba(255,255,255,0.08)", pillH / 2);
      ctx.drawText(modeText, cx, cy + 84 * dScale + pillH / 2, {
        size: 14 * dScale,
        weight: "semibold",
        align: "center",
        baseline: "middle",
        color: accent
      });
    }

    // 4. 左侧电池与功率卡片
    const leftX = padX;
    const cardPad = Math.max(11 * u, 16 * u);
    const cardR = 16 * u;
    const c1Y = bodyTop + 12 * sy;
    const c2Y = c1Y + cardH + cardGap;

    ctx.fillRect(leftX, c1Y, leftW, cardH, "rgba(255,255,255,0.05)", cardR);
    ctx.strokeRect(leftX, c1Y, leftW, cardH, "rgba(255,255,255,0.10)", 1, cardR);
    ctx.drawText("剩余电量", leftX + cardPad, c1Y + cardH * 0.12, { size: 13 * u, color: "rgba(255,255,255,0.55)" });
    const socStr = d.battery && d.battery.soc != null ? `${Math.round(d.battery.soc)}%` : "--%";
    const socColor = d.battery && d.battery.soc != null && d.battery.soc <= 18 ? "#FF453A" : accent;
    ctx.drawText(socStr, leftX + cardPad, c1Y + cardH * 0.30, { size: Math.round(34 * u), font: "din", color: socColor, monoDigits: true });
    const voltStr = d.battery && d.battery.voltage != null ? `${d.battery.voltage.toFixed(1)} V` : "-- V";
    ctx.drawText(voltStr, leftX + cardPad, c1Y + cardH * 0.70, { size: 15 * u, font: "din", color: "rgba(255,255,255,0.72)", monoDigits: true });

    ctx.fillRect(leftX, c2Y, leftW, cardH, "rgba(255,255,255,0.05)", cardR);
    ctx.strokeRect(leftX, c2Y, leftW, cardH, "rgba(255,255,255,0.10)", 1, cardR);
    const isRegen = d.battery && d.battery.powerW != null && d.battery.powerW < -10;
    ctx.drawText(isRegen ? "能量回充" : "实时功率", leftX + cardPad, c2Y + cardH * 0.12, { size: 13 * u, color: "rgba(255,255,255,0.55)" });
    ctx.drawText(EasyConnUtils.formatPower(d.battery && d.battery.powerW), leftX + cardPad, c2Y + cardH * 0.32, {
      size: Math.round(28 * u),
      font: "din",
      color: isRegen ? "#38BDF8" : "#F2F5F9",
      monoDigits: true
    });
    const rangeStr = d.trip && d.trip.rangeKm != null ? `续航 ${Math.round(d.trip.rangeKm)} km` : "续航 --";
    ctx.drawText(rangeStr, leftX + cardPad, c2Y + cardH * 0.71, { size: 14 * u, font: "din", color: "rgba(255,255,255,0.72)", monoDigits: true });

    // 5. 右侧区：导航中显示原生高德小地图，非导航时显示本次行程与胎压
    const rightAlpha = EasyConnUtils.clamp(1 - navMix * 2.2, 0, 1);
    if (navActive && navMix > 0.08) {
      ctx.drawNavViewport(navX, bodyTop, navW, bodyH, {
        style: "seamless",
        accentColor: accent,
        bgColor: "#0B1018",
        radius: 18 * u,
        alpha: navMix
      });
    }
    if (rightAlpha > 0.01) {
      const rightX = W - padX - rightW;
      ctx.save();
      ctx.setAlpha(rightAlpha);
      ctx.fillRect(rightX, c1Y, rightW, cardH, "rgba(255,255,255,0.05)", cardR);
      ctx.strokeRect(rightX, c1Y, rightW, cardH, "rgba(255,255,255,0.10)", 1, cardR);
      ctx.drawText("本次骑行", rightX + cardPad, c1Y + cardH * 0.12, { size: 13 * u, color: "rgba(255,255,255,0.55)" });
      const distVal = d.trip && d.trip.distanceKm != null ? `${d.trip.distanceKm.toFixed(1)} km` : "-- km";
      ctx.drawText(distVal, rightX + cardPad, c1Y + cardH * 0.33, { size: Math.round(28 * u), font: "din", color: "#FFFFFF", monoDigits: true });
      const maxVal = d.speed && d.speed.maxKmh != null ? `极速 ${Math.round(d.speed.maxKmh)} km/h` : "极速 --";
      ctx.drawText(maxVal, rightX + cardPad, c1Y + cardH * 0.70, { size: 14 * u, font: "din", color: "rgba(255,255,255,0.72)", monoDigits: true });

      if (showTire) {
        ctx.fillRect(rightX, c2Y, rightW, cardH, "rgba(255,255,255,0.05)", cardR);
        ctx.strokeRect(rightX, c2Y, rightW, cardH, "rgba(255,255,255,0.10)", 1, cardR);
        ctx.drawText("胎压监测", rightX + cardPad, c2Y + cardH * 0.12, { size: 13 * u, color: "rgba(255,255,255,0.55)" });
        const fStr = d.tire && d.tire.frontBar != null ? `前 ${d.tire.frontBar.toFixed(1)} bar` : "前 -- bar";
        const rStr = d.tire && d.tire.rearBar != null ? `后 ${d.tire.rearBar.toFixed(1)} bar` : "后 -- bar";
        ctx.drawText(fStr, rightX + cardPad, c2Y + cardH * 0.38, { size: Math.round(20 * u), font: "din", color: "#F2F5F9", monoDigits: true });
        ctx.drawText(rStr, rightX + cardPad, c2Y + cardH * 0.65, { size: Math.round(20 * u), font: "din", color: "#F2F5F9", monoDigits: true });
      }
      ctx.restore();
    }

    // 6. 底栏精简遥测条
    const footY = H - 30 * sy;
    const motorT = d.drive && d.drive.motorTempC != null ? `电机 ${Math.round(d.drive.motorTempC)}°C` : "电机 --";
    const battT = d.battery && d.battery.tempC != null ? `电池 ${Math.round(d.battery.tempC)}°C` : "电池 --";
    const vdiff = d.battery && d.battery.vdiffV != null ? `压差 ${Math.round(d.battery.vdiffV * 1000)}mV` : "压差 --";
    ctx.drawText(`${motorT}   ·   ${battT}   ·   ${vdiff}`, W * 0.5, footY, {
      size: 14 * u,
      font: "din",
      align: "center",
      baseline: "middle",
      color: "rgba(255,255,255,0.52)",
      monoDigits: true
    });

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
  ctx.fillRect(px, py, pillW, pillH, "rgba(12, 16, 24, 0.86)", pillH / 2);
  ctx.strokeRect(px, py, pillW, pillH, "rgba(255, 255, 255, 0.24)", 1, pillH / 2);
  ctx.drawText(label, px + pillW / 2, py + pillH / 2, style);
}
