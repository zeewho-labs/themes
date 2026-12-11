/// <reference path="../../types/zeewho-theme.d.ts" />

ZeewhoTheme.register({
  onInit(env, state) {
    state.env = env || { width: 1024, height: 600, pixelWidth: 1024, pixelHeight: 600 };
    if (!state.inited) {
      state.smoothSpeed = 0;
      state.smoothPower = 0;
      state.navMix = 0;
    }
  },

  onRender(ctx, d, state) {
    const L = resolveLayoutAPI();
    const m = L.metrics(d, state);
    const W = m.w;
    const H = m.h;
    const u = m.u;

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
      state.smoothSpeed = ZeewhoUtils.damp(state.smoothSpeed, rawSpeed, 12, dt);
      state.smoothPower = ZeewhoUtils.damp(state.smoothPower, rawPower, 10, dt);
      state.navMix = ZeewhoUtils.damp(state.navMix, navActive ? 1 : 0, 10, dt);
    }

    const navMix = state.navMix;
    const z = L.threeZone(m, { navMix });
    const cx = z.dial.cx;
    const cy = z.dial.cy;
    const radius = Math.max(44, z.dial.r * 0.90);
    const dScale = radius / 152;

    // 1. 全画幅深空背底 + 动态环境光晕
    ctx.fillLinearGradient(0, 0, W, H, 0, 0, W, H, ["#070A0F", "#0D131D", "#070A0F"]);
    ctx.drawRadialGlow(cx, cy, radius * 1.58, "rgba(52,199,89,0.16)", "rgba(0,0,0,0)");

    // 2. 顶部信息栏
    const topMidY = z.topBar.y + z.topBar.h * 0.5;
    ctx.drawText(signature, z.topBar.x, topMidY, {
      size: Math.max(12, 15 * u),
      weight: "semibold",
      baseline: "middle",
      color: "rgba(255,255,255,0.58)",
      kern: 1.5 * u,
      maxWidth: z.topBar.w * 0.34
    });
    ctx.drawText((d.time && d.time.hhmm) || "--:--", z.topBar.x + z.topBar.w * 0.5, topMidY, {
      size: Math.max(16, 22 * u),
      font: "din",
      align: "center",
      baseline: "middle",
      color: "#F2F5F9",
      monoDigits: true
    });

    const phoneText = d.device && d.device.phoneBatteryPct != null
      ? `手机 ${d.device.phoneBatteryPct}%${d.device.phoneCharging ? "+" : ""}`
      : "手机 --";
    ctx.drawText(phoneText, z.topBar.right, topMidY, {
      size: Math.max(12, 15 * u),
      font: "din",
      align: "right",
      baseline: "middle",
      color: "rgba(255,255,255,0.68)",
      monoDigits: true
    });

    // 3. 中央速度弧表
    const scaleMax = Math.max(40, (d.speed && d.speed.maxScaleKmh) || 80);
    const ratio = ZeewhoUtils.clamp(state.smoothSpeed / scaleMax, 0, 1);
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
      const modeLabels = { eco: "经济", street: "街道", sport: "运动" };
      const modeKey = d.drive.mode ? String(d.drive.mode).toLowerCase() : "";
      const modeName = modeLabels[modeKey] || (d.drive.modeLabel === "经济" || d.drive.modeLabel === "街道" || d.drive.modeLabel === "运动" ? d.drive.modeLabel : null);
      const modeText = modeName ? `${d.drive.gear} · ${modeName}` : d.drive.gear;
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
    const vPad = Math.round(m.sp(8));
    const cardGap = Math.round(m.sp(14));
    const cardH = Math.max(68, Math.floor((z.left.h - vPad * 2 - cardGap) * 0.5));
    const c1Y = z.left.y + vPad;
    const c2Y = c1Y + cardH + cardGap;
    const cardR = Math.max(10, 16 * u);
    const lScale = Math.min(u, z.left.w / 185, cardH / 160);
    const lPad = Math.max(10, 16 * lScale);

    ctx.fillRect(z.left.x, c1Y, z.left.w, cardH, "rgba(255,255,255,0.05)", cardR);
    ctx.strokeRect(z.left.x, c1Y, z.left.w, cardH, "rgba(255,255,255,0.10)", 1, cardR);
    ctx.drawText("剩余电量", z.left.x + lPad, c1Y + cardH * 0.13, { size: 13 * lScale, color: "rgba(255,255,255,0.55)" });
    const socStr = d.battery && d.battery.soc != null ? `${Math.round(d.battery.soc)}%` : "--%";
    const socColor = d.battery && d.battery.soc != null && d.battery.soc <= 18 ? "#FF453A" : accent;
    ctx.drawText(socStr, z.left.x + lPad, c1Y + cardH * 0.32, {
      size: Math.round(34 * lScale),
      font: "din",
      color: socColor,
      monoDigits: true,
      maxWidth: z.left.w - lPad * 2
    });
    const voltStr = d.battery && d.battery.voltage != null ? `${d.battery.voltage.toFixed(1)} V` : "-- V";
    ctx.drawText(voltStr, z.left.x + lPad, c1Y + cardH * 0.72, {
      size: 15 * lScale,
      font: "din",
      color: "rgba(255,255,255,0.72)",
      monoDigits: true,
      maxWidth: z.left.w - lPad * 2
    });

    ctx.fillRect(z.left.x, c2Y, z.left.w, cardH, "rgba(255,255,255,0.05)", cardR);
    ctx.strokeRect(z.left.x, c2Y, z.left.w, cardH, "rgba(255,255,255,0.10)", 1, cardR);
    const isRegen = d.battery && d.battery.powerW != null && d.battery.powerW < -10;
    ctx.drawText(isRegen ? "能量回充" : "实时功率", z.left.x + lPad, c2Y + cardH * 0.13, { size: 13 * lScale, color: "rgba(255,255,255,0.55)" });
    ctx.drawText(ZeewhoUtils.formatPower(d.battery && d.battery.powerW), z.left.x + lPad, c2Y + cardH * 0.34, {
      size: Math.round(28 * lScale),
      font: "din",
      color: isRegen ? "#38BDF8" : "#F2F5F9",
      monoDigits: true,
      maxWidth: z.left.w - lPad * 2
    });
    const rangeStr = d.trip && d.trip.rangeKm != null ? `续航 ${Math.round(d.trip.rangeKm)} km` : "续航 --";
    ctx.drawText(rangeStr, z.left.x + lPad, c2Y + cardH * 0.72, {
      size: 14 * lScale,
      font: "din",
      color: "rgba(255,255,255,0.72)",
      monoDigits: true,
      maxWidth: z.left.w - lPad * 2
    });

    // 5. 右侧区：导航中显示原生高德小地图，非导航时显示本次行程与胎压
    if (navActive && navMix > 0.08) {
      ctx.drawNavViewport(z.nav.x, z.nav.y + vPad, z.nav.w, Math.max(80, z.nav.h - vPad * 2), {
        style: "seamless",
        accentColor: accent,
        bgColor: "#0B1018",
        radius: 18 * u,
        alpha: navMix
      });
    }
    if (z.wingAlpha > 0.01) {
      const rScale = Math.min(u, z.right.w / 185, cardH / 160);
      const rPad = Math.max(10, 16 * rScale);
      ctx.save();
      ctx.setAlpha(z.wingAlpha);
      ctx.fillRect(z.right.x, c1Y, z.right.w, cardH, "rgba(255,255,255,0.05)", cardR);
      ctx.strokeRect(z.right.x, c1Y, z.right.w, cardH, "rgba(255,255,255,0.10)", 1, cardR);
      ctx.drawText("本次骑行", z.right.x + rPad, c1Y + cardH * 0.13, { size: 13 * rScale, color: "rgba(255,255,255,0.55)" });
      const distVal = d.trip && d.trip.distanceKm != null ? `${d.trip.distanceKm.toFixed(1)} km` : "-- km";
      ctx.drawText(distVal, z.right.x + rPad, c1Y + cardH * 0.34, {
        size: Math.round(28 * rScale),
        font: "din",
        color: "#FFFFFF",
        monoDigits: true,
        maxWidth: z.right.w - rPad * 2
      });
      const maxVal = d.speed && d.speed.maxKmh != null ? `极速 ${Math.round(d.speed.maxKmh)} km/h` : "极速 --";
      ctx.drawText(maxVal, z.right.x + rPad, c1Y + cardH * 0.72, {
        size: 14 * rScale,
        font: "din",
        color: "rgba(255,255,255,0.72)",
        monoDigits: true,
        maxWidth: z.right.w - rPad * 2
      });

      if (showTire) {
        ctx.fillRect(z.right.x, c2Y, z.right.w, cardH, "rgba(255,255,255,0.05)", cardR);
        ctx.strokeRect(z.right.x, c2Y, z.right.w, cardH, "rgba(255,255,255,0.10)", 1, cardR);
        ctx.drawText("胎压监测", z.right.x + rPad, c2Y + cardH * 0.13, { size: 13 * rScale, color: "rgba(255,255,255,0.55)" });
        const fStr = d.tire && d.tire.frontBar != null ? `前 ${d.tire.frontBar.toFixed(1)} bar` : "前 -- bar";
        const rStr = d.tire && d.tire.rearBar != null ? `后 ${d.tire.rearBar.toFixed(1)} bar` : "后 -- bar";
        ctx.drawText(fStr, z.right.x + rPad, c2Y + cardH * 0.40, {
          size: Math.round(20 * rScale),
          font: "din",
          color: "#F2F5F9",
          monoDigits: true,
          maxWidth: z.right.w - rPad * 2
        });
        ctx.drawText(rStr, z.right.x + rPad, c2Y + cardH * 0.68, {
          size: Math.round(20 * rScale),
          font: "din",
          color: "#F2F5F9",
          monoDigits: true,
          maxWidth: z.right.w - rPad * 2
        });
      }
      ctx.restore();
    }

    // 6. 底栏精简遥测条（导航态自动兜底胎压与里程）
    const footY = z.botBar.y + z.botBar.h * 0.5;
    const motorT = d.drive && d.drive.motorTempC != null ? `电机 ${Math.round(d.drive.motorTempC)}°C` : "电机 --";
    const battT = d.battery && d.battery.tempC != null ? `电池 ${Math.round(d.battery.tempC)}°C` : "电池 --";
    const vdiff = d.battery && d.battery.vdiffV != null ? `压差 ${Math.round(d.battery.vdiffV * 1000)}mV` : "压差 --";
    let footLine = `${motorT}   ·   ${battT}   ·   ${vdiff}`;
    if (navActive && navMix > 0.35 && showTire && d.tire && d.tire.frontBar != null && d.tire.rearBar != null) {
      footLine += `   ·   胎压 ${d.tire.frontBar.toFixed(1)}/${d.tire.rearBar.toFixed(1)} bar`;
    }
    const reserveRight = m.showScreenInfo && !m.hostHandled;
    ctx.drawText(footLine, reserveRight ? z.botBar.x : (z.botBar.x + z.botBar.w * 0.5), footY, {
      size: Math.max(11, 14 * u),
      font: "din",
      align: reserveRight ? "left" : "center",
      baseline: "middle",
      color: "rgba(255,255,255,0.52)",
      monoDigits: true,
      maxWidth: reserveRight ? z.botBar.w * 0.66 : z.botBar.w
    });

    L.drawScreenInfo(ctx, m);
  }
});

// 兼容尚未内置 ZeewhoLayout 的旧版 App 沙箱
function resolveLayoutAPI() {
  if (typeof ZeewhoLayout !== "undefined") return ZeewhoLayout;
  const U = ZeewhoUtils;
  const rect = (x, y, w, h) => ({ x, y, w: Math.max(0, w), h: Math.max(0, h), right: x + Math.max(0, w), bottom: y + Math.max(0, h) });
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
      return {
        w, h, pw, ph, sx, sy, u, aspect: pw / ph, logicalAspect: w / h, aspectText,
        insets: { top: 0, right: 0, bottom: 0, left: 0 }, safe: rect(0, 0, w, h),
        isNarrow: (w / h) < 1.85, isUltraWide: (w / h) >= 2.3,
        showScreenInfo: Boolean((d && d.settings && d.settings.showScreenInfo) || (s && s.showInfo)),
        hostHandled: Boolean(s && s.overlayHandledByHost),
        px: v => v * sx, py: v => v * sy, sp: v => v * u
      };
    },
    threeZone(m, opts) {
      const navMix = U.clamp((opts && opts.navMix) || 0, 0, 1);
      const safe = m.safe;
      const u = m.u;
      const topH = Math.round(U.clamp(safe.h * 0.108, 36 * u, 64 * u));
      const botH = Math.round(U.clamp(safe.h * 0.088, 30 * u, 52 * u));
      const padX = Math.round(U.clamp(safe.w * 0.025, 16 * u, 36 * u));
      const gap = Math.round(U.clamp(safe.w * 0.018, 12 * u, 26 * u));
      const topBar = rect(safe.x + padX, safe.y, safe.w - padX * 2, topH);
      const botBar = rect(safe.x + padX, safe.bottom - botH, safe.w - padX * 2, botH);
      const body = rect(safe.x + padX, topBar.bottom, safe.w - padX * 2, botBar.y - topBar.bottom);
      const leftW = Math.round(U.clamp(body.w * U.lerp(0.255, 0.255 * 0.86, navMix), 150 * u, 340 * u));
      const rightW = Math.round(U.clamp(body.w * 0.255, 150 * u, 340 * u));
      const navW = Math.round(U.clamp(body.w * 0.42, Math.min(240 * u, body.w * 0.48), body.w * 0.48));
      const left = rect(body.x, body.y, leftW, body.h);
      const right = rect(body.right - rightW, body.y, rightW, body.h);
      const nav = rect(body.right - navW, body.y, navW, body.h);
      const cx0 = left.right + gap;
      const cx1 = U.lerp(right.x - gap, nav.x - gap, navMix);
      const center = rect(cx0, body.y, cx1 - cx0, body.h);
      return {
        topBar, botBar, body, left, center, right, nav,
        dial: { cx: center.x + center.w * 0.5, cy: center.y + center.h * 0.5, r: Math.max(40, Math.min(center.w * 0.47, center.h * 0.47)) },
        wingAlpha: U.clamp(1 - navMix * 2.2, 0, 1)
      };
    },
    drawScreenInfo(ctx, m) {
      if (!m || !m.showScreenInfo || m.hostHandled) return;
      const label = `${m.pw}×${m.ph} · ${m.aspectText}`;
      const fs = Math.max(10, Math.min(15, 12 * Math.max(0.8, m.u)));
      const style = { size: fs, font: "din", weight: "bold", align: "center", baseline: "middle", color: "#F1F5F9", monoDigits: true };
      const tw = ctx.measureText(label, style).width;
      const padX = Math.max(8, 10 * m.u);
      const margin = Math.max(8, 12 * m.u);
      const pillW = Math.min(m.safe.w - margin * 2, tw + padX * 2);
      const pillH = Math.max(20, fs + 10 * Math.max(0.8, m.u));
      const px = m.safe.right - margin - pillW;
      const py = m.safe.bottom - margin - pillH;
      ctx.fillRect(px, py, pillW, pillH, "rgba(12, 16, 24, 0.86)", pillH / 2);
      ctx.strokeRect(px, py, pillW, pillH, "rgba(255, 255, 255, 0.24)", 1, pillH / 2);
      ctx.drawText(label, px + pillW / 2, py + pillH / 2, style);
    }
  };
}
