/// <reference path="../../devkit/types/easyconn-theme.d.ts" />

EasyConnTheme.register({
  onInit(env, state) {
    state.env = env || { width: 1024, height: 600, pixelWidth: 1024, pixelHeight: 600 };
    if (!state.inited) {
      state.smoothSpeed = 0;
      state.smoothPower = 0;
      state.navMix = 0;
    }
  },

  onRender(ctx, d, state) {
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
    const m = resolveMetrics(d, state);
    const W = m.w;
    const H = m.h;
    const sy = m.sy;
    const u = m.u;

    const z = resolveThreeZone(m, {
      navMix,
      topH: Math.round(58 * sy),
      botH: Math.round(52 * sy),
      padX: Math.max(20 * u, m.safe.w * 0.032),
      gap: Math.round(14 * u),
      leftRatio: 0.165,
      rightRatio: 0.175,
      navRatio: 0.38
    });

    const bodyTop = Math.max(z.body.y, z.topBar.bottom + Math.round(14 * sy));
    const bodyBot = Math.min(z.body.bottom, z.botBar.y - Math.round(6 * sy));
    const bodyH = Math.max(180, bodyBot - bodyTop);
    const cardGap = Math.round(16 * sy);
    const cardH = Math.round((bodyH - cardGap) * 0.5);

    const leftX = z.left.x;
    const leftW = z.left.w;
    const rightX = z.right.x;
    const rightW = z.right.w;
    const navX = z.nav.x;
    const navW = z.nav.w;
    const wingAlpha = z.wingAlpha;

    const radius = Math.min(z.dial.r, bodyH * 0.435, z.center.w * 0.415);
    const dScale = radius / 152;
    const cx = z.dial.cx;
    const cy = bodyTop + bodyH * 0.51;

    const edgeL = z.body.x;
    const edgeR = z.body.right;
    const midX = m.safe.x + m.safe.w * 0.5;

    // 1. 全画幅深空背底 + 动态环境光晕
    ctx.fillLinearGradient(0, 0, W, H, 0, 0, W, H, ["#070A0F", "#0D131D", "#070A0F"]);
    ctx.drawRadialGlow(cx, cy, radius * 1.58, "rgba(52,199,89,0.16)", "rgba(0,0,0,0)");

    // 2. 顶部信息栏
    const topMidY = z.topBar.y + z.topBar.h * 0.52;
    ctx.drawText(signature, edgeL, topMidY, {
      size: 15 * u, weight: "semibold", baseline: "middle", color: "rgba(255,255,255,0.58)", kern: 1.5 * u,
      maxWidth: Math.max(80, m.safe.w * 0.34)
    });
    ctx.drawText(d.time.hhmm || "--:--", midX, topMidY, {
      size: 22 * u, font: "din", align: "center", baseline: "middle", color: "#F2F5F9", monoDigits: true
    });

    const phoneText = d.device && d.device.phoneBatteryPct != null
      ? `手机 ${d.device.phoneBatteryPct}%${d.device.phoneCharging ? "+" : ""}`
      : "手机 --";
    ctx.drawText(phoneText, edgeR, topMidY, {
      size: 15 * u, font: "din", align: "right", baseline: "middle", color: "rgba(255,255,255,0.68)", monoDigits: true
    });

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
        color: accent,
        maxWidth: pillW - 12 * dScale
      });
    }

    // 4. 左侧电池与功率卡片
    const cardPad = Math.max(11 * u, 16 * u);
    const cardR = 16 * u;
    const c1Y = bodyTop;
    const c2Y = c1Y + cardH + cardGap;
    const leftTextW = Math.max(60, leftW - cardPad * 1.6);

    ctx.fillRect(leftX, c1Y, leftW, cardH, "rgba(255,255,255,0.05)", cardR);
    ctx.strokeRect(leftX, c1Y, leftW, cardH, "rgba(255,255,255,0.10)", 1, cardR);
    ctx.drawText("剩余电量", leftX + cardPad, c1Y + cardH * 0.12, { size: 13 * u, color: "rgba(255,255,255,0.55)" });
    const socStr = d.battery && d.battery.soc != null ? `${Math.round(d.battery.soc)}%` : "--%";
    const socColor = d.battery && d.battery.soc != null && d.battery.soc <= 18 ? "#FF453A" : accent;
    ctx.drawText(socStr, leftX + cardPad, c1Y + cardH * 0.30, {
      size: Math.round(34 * u), font: "din", color: socColor, monoDigits: true, maxWidth: leftTextW
    });
    const voltStr = d.battery && d.battery.voltage != null ? `${d.battery.voltage.toFixed(1)} V` : "-- V";
    ctx.drawText(voltStr, leftX + cardPad, c1Y + cardH * 0.70, {
      size: 15 * u, font: "din", color: "rgba(255,255,255,0.72)", monoDigits: true, maxWidth: leftTextW
    });

    ctx.fillRect(leftX, c2Y, leftW, cardH, "rgba(255,255,255,0.05)", cardR);
    ctx.strokeRect(leftX, c2Y, leftW, cardH, "rgba(255,255,255,0.10)", 1, cardR);
    const isRegen = d.battery && d.battery.powerW != null && d.battery.powerW < -10;
    ctx.drawText(isRegen ? "能量回充" : "实时功率", leftX + cardPad, c2Y + cardH * 0.12, { size: 13 * u, color: "rgba(255,255,255,0.55)" });
    ctx.drawText(EasyConnUtils.formatPower(d.battery && d.battery.powerW), leftX + cardPad, c2Y + cardH * 0.32, {
      size: Math.round(28 * u),
      font: "din",
      color: isRegen ? "#38BDF8" : "#F2F5F9",
      monoDigits: true,
      maxWidth: leftTextW
    });
    const rangeStr = d.trip && d.trip.rangeKm != null ? `续航 ${Math.round(d.trip.rangeKm)} km` : "续航 --";
    ctx.drawText(rangeStr, leftX + cardPad, c2Y + cardH * 0.71, {
      size: 14 * u, font: "din", color: "rgba(255,255,255,0.72)", monoDigits: true, maxWidth: leftTextW
    });

    // 5. 右侧区：导航中显示原生高德小地图，非导航时显示本次行程与胎压
    if (navActive && navMix > 0.08) {
      ctx.drawNavViewport(navX, bodyTop, navW, bodyH, {
        style: "seamless",
        accentColor: accent,
        bgColor: "#0B1018",
        radius: 18 * u,
        alpha: navMix
      });
    }
    if (wingAlpha > 0.01) {
      const rightTextW = Math.max(60, rightW - cardPad * 1.6);
      ctx.save();
      ctx.setAlpha(wingAlpha);
      ctx.fillRect(rightX, c1Y, rightW, cardH, "rgba(255,255,255,0.05)", cardR);
      ctx.strokeRect(rightX, c1Y, rightW, cardH, "rgba(255,255,255,0.10)", 1, cardR);
      ctx.drawText("本次骑行", rightX + cardPad, c1Y + cardH * 0.12, { size: 13 * u, color: "rgba(255,255,255,0.55)" });
      const distVal = d.trip && d.trip.distanceKm != null ? `${d.trip.distanceKm.toFixed(1)} km` : "-- km";
      ctx.drawText(distVal, rightX + cardPad, c1Y + cardH * 0.33, {
        size: Math.round(28 * u), font: "din", color: "#FFFFFF", monoDigits: true, maxWidth: rightTextW
      });
      const maxVal = d.speed && d.speed.maxKmh != null ? `极速 ${Math.round(d.speed.maxKmh)} km/h` : "极速 --";
      ctx.drawText(maxVal, rightX + cardPad, c1Y + cardH * 0.70, {
        size: 14 * u, font: "din", color: "rgba(255,255,255,0.72)", monoDigits: true, maxWidth: rightTextW
      });

      if (showTire) {
        ctx.fillRect(rightX, c2Y, rightW, cardH, "rgba(255,255,255,0.05)", cardR);
        ctx.strokeRect(rightX, c2Y, rightW, cardH, "rgba(255,255,255,0.10)", 1, cardR);
        ctx.drawText("胎压监测", rightX + cardPad, c2Y + cardH * 0.12, { size: 13 * u, color: "rgba(255,255,255,0.55)" });
        const fStr = d.tire && d.tire.frontBar != null ? `前 ${d.tire.frontBar.toFixed(1)} bar` : "前 -- bar";
        const rStr = d.tire && d.tire.rearBar != null ? `后 ${d.tire.rearBar.toFixed(1)} bar` : "后 -- bar";
        ctx.drawText(fStr, rightX + cardPad, c2Y + cardH * 0.38, {
          size: Math.round(20 * u), font: "din", color: "#F2F5F9", monoDigits: true, maxWidth: rightTextW
        });
        ctx.drawText(rStr, rightX + cardPad, c2Y + cardH * 0.65, {
          size: Math.round(20 * u), font: "din", color: "#F2F5F9", monoDigits: true, maxWidth: rightTextW
        });
      }
      ctx.restore();
    }

    // 6. 底栏精简遥测条
    const footY = z.botBar.y + z.botBar.h * 0.5;
    const motorT = d.drive && d.drive.motorTempC != null ? `电机 ${Math.round(d.drive.motorTempC)}°C` : "电机 --";
    const battT = d.battery && d.battery.tempC != null ? `电池 ${Math.round(d.battery.tempC)}°C` : "电池 --";
    const vdiff = d.battery && d.battery.vdiffV != null ? `压差 ${Math.round(d.battery.vdiffV * 1000)}mV` : "压差 --";
    ctx.drawText(`${motorT}   ·   ${battT}   ·   ${vdiff}`, midX, footY, {
      size: 14 * u,
      font: "din",
      align: "center",
      baseline: "middle",
      color: "rgba(255,255,255,0.52)",
      monoDigits: true
    });

    // 7. 可选屏幕分辨率与比例信息浮层（由 EasyConnLayout 统一绘制）
    if (typeof EasyConnLayout !== "undefined") {
      EasyConnLayout.drawScreenInfo(ctx, m);
    }
  }
});

function resolveMetrics(d, state) {
  if (typeof EasyConnLayout !== "undefined") {
    return EasyConnLayout.metrics(d, state, { refW: 1024, refH: 480 });
  }
  const s = (d && d.screen) || (state && state.env) || {};
  const w = Math.max(160, Number(s.width) || 1024);
  const h = Math.max(120, Number(s.height) || 480);
  const pw = Math.max(1, Math.round(Number(s.pixelWidth) || w));
  const ph = Math.max(1, Math.round(Number(s.pixelHeight) || h));
  const sx = w / 1024, sy = h / 480, u = Math.min(sx, sy);
  return {
    w, h, pw, ph, sx, sy, u, aspect: pw / ph, logicalAspect: w / h,
    aspectText: s.aspectText || (typeof EasyConnUtils.formatAspectRatio === "function"
      ? EasyConnUtils.formatAspectRatio(pw, ph) : `${(pw / ph).toFixed(2)}:1`),
    insets: { top: 0, right: 0, bottom: 0, left: 0 },
    safe: { x: 0, y: 0, w, h, right: w, bottom: h },
    isNarrow: w / h < 1.85, isUltraWide: w / h >= 2.3,
    showScreenInfo: Boolean((d && d.settings && d.settings.showScreenInfo) || (s && s.showInfo)),
    hostHandled: Boolean(s && s.overlayHandledByHost),
    px(v) { return v * sx; }, py(v) { return v * sy; }, sp(v) { return v * u; }
  };
}

function resolveThreeZone(m, opts) {
  if (typeof EasyConnLayout !== "undefined") {
    return EasyConnLayout.threeZone(m, opts);
  }
  const o = opts || {};
  const navMix = EasyConnUtils.clamp(o.navMix || 0, 0, 1);
  const u = m.u, sf = m.safe;
  const topH = o.topH != null ? o.topH : Math.round(EasyConnUtils.clamp(sf.h * 0.108, 36 * u, 64 * u));
  const botH = o.botH != null ? o.botH : Math.round(EasyConnUtils.clamp(sf.h * 0.088, 30 * u, 52 * u));
  const padX = o.padX != null ? o.padX : Math.round(EasyConnUtils.clamp(sf.w * 0.025, 16 * u, 36 * u));
  const gap = o.gap != null ? o.gap : Math.round(EasyConnUtils.clamp(sf.w * 0.018, 12 * u, 26 * u));
  const bx = sf.x + padX, by = sf.y + topH, bw = Math.max(1, sf.w - padX * 2), bh = Math.max(120, sf.h - topH - botH);
  const lr = o.leftRatio != null ? o.leftRatio : 0.255;
  const rr = o.rightRatio != null ? o.rightRatio : 0.255;
  const nr = o.navRatio != null ? o.navRatio : 0.42;
  const lw = Math.round(EasyConnUtils.clamp(bw * EasyConnUtils.lerp(lr, lr * 0.86, navMix), 150 * u, 340 * u));
  const rw = Math.round(EasyConnUtils.clamp(bw * rr, 150 * u, 340 * u));
  const nw = Math.round(EasyConnUtils.clamp(bw * nr, 240 * u, bw * 0.48));
  const rx = bx + bw - rw, nx = bx + bw - nw;
  const cx1 = bx + lw + gap, cx2 = EasyConnUtils.lerp(rx - gap, nx - gap, navMix);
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
    wingAlpha: EasyConnUtils.clamp(1 - navMix * 2.2, 0, 1)
  };
}
