/// <reference path="../../devkit/types/easyconn-theme.d.ts" />

EasyConnTheme.register({
  onInit(env, state) {
    state.smoothSpeed = 0;
    state.smoothPower = 0;
    state.navMix = 0;
  },

  onRender(ctx, d, state) {
    const W = 1024;
    const H = 480;
    const accent = String(d.settings.accentColor || "#34C759");
    const showTire = d.settings.showTire !== false;
    const signature = String(d.settings.signature || "ZEEHO PULSE");

    state.smoothSpeed = EasyConnUtils.damp(state.smoothSpeed, d.speed.kmh, 12, d.time.dt);
    const rawPower = d.battery.powerW != null ? d.battery.powerW : 0;
    state.smoothPower = EasyConnUtils.damp(state.smoothPower, rawPower, 10, d.time.dt);

    const navActive = Boolean(d.nav && d.nav.active);
    state.navMix = EasyConnUtils.damp(state.navMix, navActive ? 1 : 0, 10, d.time.dt);

    // 1. 深空背底 + 动态环境光晕
    ctx.fillLinearGradient(0, 0, W, H, 0, 0, W, H, ["#070A0F", "#0D131D", "#070A0F"]);
    const cx = EasyConnUtils.lerp(512, 340, state.navMix);
    const cy = 248;
    ctx.drawRadialGlow(cx, cy, 240, "rgba(52,199,89,0.16)", "rgba(0,0,0,0)");

    // 2. 顶部信息栏
    ctx.drawText(signature, 36, 24, { size: 15, weight: "semibold", color: "rgba(255,255,255,0.58)", kern: 1.5 });
    ctx.drawText(d.time.hhmm, W / 2, 22, { size: 22, font: "din", align: "center", color: "#F2F5F9" });

    const phoneText = d.device.phoneBatteryPct != null
      ? `手机 ${d.device.phoneBatteryPct}%${d.device.phoneCharging ? "+" : ""}`
      : "手机 --";
    ctx.drawText(phoneText, W - 36, 25, { size: 15, font: "din", align: "right", color: "rgba(255,255,255,0.68)" });

    // 3. 中央速度弧表
    const scaleMax = Math.max(40, d.speed.maxScaleKmh || 80);
    const ratio = EasyConnUtils.clamp(state.smoothSpeed / scaleMax, 0, 1);
    const radius = 152;
    const startDeg = 135;
    const sweepDeg = 270;

    ctx.drawArc(cx, cy, radius, startDeg, startDeg + sweepDeg, "rgba(255,255,255,0.11)", 16, "round");
    if (ratio > 0.004) {
      ctx.setShadow(14, accent, 0, 0);
      ctx.drawArc(cx, cy, radius, startDeg, startDeg + sweepDeg * ratio, accent, 16, "round");
      ctx.clearShadow();
    }

    // 刻度细线
    for (let i = 0; i <= 8; i++) {
      const a = (startDeg + (sweepDeg * i) / 8) * Math.PI / 180;
      const r1 = radius - 26;
      const r2 = radius - 16;
      ctx.drawLine(
        cx + Math.cos(a) * r1,
        cy + Math.sin(a) * r1,
        cx + Math.cos(a) * r2,
        cy + Math.sin(a) * r2,
        i / 8 <= ratio ? accent : "rgba(255,255,255,0.22)",
        2,
        "round"
      );
    }

    // 中央速度大字与档位
    ctx.drawText(String(Math.round(state.smoothSpeed)), cx, cy - 8, {
      size: 110,
      font: "din",
      weight: "heavy",
      align: "center",
      baseline: "middle",
      color: "#FFFFFF"
    });
    ctx.drawText("KM/H", cx, cy + 56, {
      size: 16,
      weight: "semibold",
      align: "center",
      color: "rgba(255,255,255,0.58)",
      kern: 2
    });
    if (d.drive.gear) {
      const modeText = d.drive.mode ? `${d.drive.gear} · ${d.drive.mode}` : d.drive.gear;
      ctx.fillRect(cx - 56, cy + 84, 112, 28, "rgba(255,255,255,0.08)", 14);
      ctx.drawText(modeText, cx, cy + 98, {
        size: 14,
        weight: "semibold",
        align: "center",
        baseline: "middle",
        color: accent
      });
    }

    // 4. 左侧电池与功率卡片（非导航态或导航态均保持清晰）
    const leftX = 36;
    ctx.fillRect(leftX, 92, 136, 132, "rgba(255,255,255,0.05)", 16);
    ctx.strokeRect(leftX, 92, 136, 132, "rgba(255,255,255,0.10)", 1, 16);
    ctx.drawText("剩余电量", leftX + 16, 108, { size: 13, color: "rgba(255,255,255,0.55)" });
    const socStr = d.battery.soc != null ? `${d.battery.soc}%` : "--%";
    const socColor = d.battery.soc != null && d.battery.soc <= 18 ? "#FF453A" : accent;
    ctx.drawText(socStr, leftX + 16, 132, { size: 34, font: "din", color: socColor });
    const voltStr = d.battery.voltage != null ? `${d.battery.voltage.toFixed(1)} V` : "-- V";
    ctx.drawText(voltStr, leftX + 16, 184, { size: 15, font: "din", color: "rgba(255,255,255,0.72)" });

    ctx.fillRect(leftX, 240, 136, 132, "rgba(255,255,255,0.05)", 16);
    ctx.strokeRect(leftX, 240, 136, 132, "rgba(255,255,255,0.10)", 1, 16);
    const isRegen = d.battery.powerW != null && d.battery.powerW < -10;
    ctx.drawText(isRegen ? "能量回充" : "实时功率", leftX + 16, 256, { size: 13, color: "rgba(255,255,255,0.55)" });
    ctx.drawText(EasyConnUtils.formatPower(d.battery.powerW), leftX + 16, 282, {
      size: 28,
      font: "din",
      color: isRegen ? "#38BDF8" : "#F2F5F9"
    });
    const rangeStr = d.trip.rangeKm != null ? `续航 ${Math.round(d.trip.rangeKm)} km` : "续航 --";
    ctx.drawText(rangeStr, leftX + 16, 334, { size: 14, font: "din", color: "rgba(255,255,255,0.72)" });

    // 5. 右侧区：导航中显示原生高德小地图，非导航时显示本次行程与胎压
    if (navActive && state.navMix > 0.1) {
      ctx.drawNavViewport(646, 74, 342, 344, {
        style: "seamless",
        accentColor: accent,
        bgColor: "#0B1018",
        radius: 18,
        alpha: state.navMix
      });
    } else {
      const rightX = W - 196;
      ctx.fillRect(rightX, 92, 160, 132, "rgba(255,255,255,0.05)", 16);
      ctx.strokeRect(rightX, 92, 160, 132, "rgba(255,255,255,0.10)", 1, 16);
      ctx.drawText("本次骑行", rightX + 16, 108, { size: 13, color: "rgba(255,255,255,0.55)" });
      ctx.drawText(`${d.trip.distanceKm.toFixed(1)} km`, rightX + 16, 136, { size: 28, font: "din", color: "#FFFFFF" });
      ctx.drawText(`极速 ${Math.round(d.speed.maxKmh)} km/h`, rightX + 16, 184, { size: 14, font: "din", color: "rgba(255,255,255,0.72)" });

      if (showTire) {
        ctx.fillRect(rightX, 240, 160, 132, "rgba(255,255,255,0.05)", 16);
        ctx.strokeRect(rightX, 240, 160, 132, "rgba(255,255,255,0.10)", 1, 16);
        ctx.drawText("胎压监测", rightX + 16, 256, { size: 13, color: "rgba(255,255,255,0.55)" });
        const fStr = d.tire.frontBar != null ? `前 ${d.tire.frontBar.toFixed(1)} bar` : "前 -- bar";
        const rStr = d.tire.rearBar != null ? `后 ${d.tire.rearBar.toFixed(1)} bar` : "后 -- bar";
        ctx.drawText(fStr, rightX + 16, 290, { size: 20, font: "din", color: "#F2F5F9" });
        ctx.drawText(rStr, rightX + 16, 326, { size: 20, font: "din", color: "#F2F5F9" });
      }
    }

    // 6. 底栏精简遥测条
    const footY = H - 36;
    const motorT = d.drive.motorTempC != null ? `电机 ${Math.round(d.drive.motorTempC)}°C` : "电机 --";
    const battT = d.battery.tempC != null ? `电池 ${Math.round(d.battery.tempC)}°C` : "电池 --";
    const vdiff = d.battery.vdiffV != null ? `压差 ${Math.round(d.battery.vdiffV * 1000)}mV` : "压差 --";
    ctx.drawText(`${motorT}   ·   ${battT}   ·   ${vdiff}`, W / 2, footY, {
      size: 14,
      font: "din",
      align: "center",
      color: "rgba(255,255,255,0.52)"
    });
  }
});
