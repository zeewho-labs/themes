/// <reference path="../../devkit/types/easyconn-theme.d.ts" />

EasyConnTheme.register({
  onInit(env, state) {
    state.env = env || { width: 1024, height: 480, pixelWidth: 1024, pixelHeight: 480 };
    if (!state.inited) {
      state.smoothSpeed = 0;
      state.smoothPower = 0;
      state.smoothSoc = 0;
      state.smoothHeading = 0;
      state.navMix = 0;
    }
  },

  onRender(ctx, d, state) {
    const scr = resolveScreen(d, state);
    const W = scr.w;
    const H = scr.h;
    const sy = H / 480;
    const u = Math.min(W / 1024, H / 480);

    const crimson = String(d.settings.crimsonColor || "#C83228");
    const gold = String(d.settings.goldColor || "#D98A1C");
    const motto = String(d.settings.motto || "DEAD OR ALIVE · GRAND LINE").toUpperCase();
    const showTire = d.settings.showTire !== false;

    const rawSpeed = d.speed && d.speed.kmh != null ? d.speed.kmh : 0;
    const rawPower = d.battery && d.battery.powerW != null ? d.battery.powerW : 0;
    const rawSoc = d.battery && d.battery.soc != null ? d.battery.soc : 0;
    const rawHdg = d.gps && d.gps.headingDeg != null ? d.gps.headingDeg : 0;
    const navActive = Boolean(d.nav && d.nav.active);
    const dt = (d.time && d.time.dt) || 0.016;

    if (!state.inited) {
      state.smoothSpeed = rawSpeed;
      state.smoothPower = rawPower;
      state.smoothSoc = rawSoc;
      state.smoothHeading = rawHdg;
      state.navMix = navActive ? 1 : 0;
      state.inited = true;
    } else {
      state.smoothSpeed = EasyConnUtils.damp(state.smoothSpeed, rawSpeed, 12, dt);
      state.smoothPower = EasyConnUtils.damp(state.smoothPower, rawPower, 10, dt);
      state.smoothSoc = EasyConnUtils.damp(state.smoothSoc, rawSoc, 8, dt);
      state.smoothHeading = EasyConnUtils.damp(state.smoothHeading, rawHdg, 7, dt);
      state.navMix = EasyConnUtils.damp(state.navMix, navActive ? 1 : 0, 10, dt);
    }

    const ink = "#22160E";
    const sepia = "#5E4532";
    const darkPanel = "#1C140E";
    const cream = "#FAF3E3";
    const scaleMax = Math.max(40, (d.speed && d.speed.maxScaleKmh) || 100);
    const speedRatio = EasyConnUtils.clamp(state.smoothSpeed / scaleMax, 0, 1);

    // 1. 全画幅手绘 G 笔墨线与透明水彩底图
    ctx.clear("#FBF6EA");
    ctx.drawMedia("assets/bg.jpg", 0, 0, W, H, { scaleMode: "fill" });

    // 2. 左侧悬赏令（WANTED）自适应主海报框架
    const px = Math.round(18 * u);
    const py = Math.round(16 * sy);
    const ph = H - py * 2;
    const pw = Math.round(Math.min(344 * sy, W * 0.36));
    const ps = Math.min(pw / 344, ph / 444);

    ctx.fillRect(px, py, pw, ph, "rgba(251, 245, 232, 0.80)", 4 * ps);
    ctx.strokeRect(px, py, pw, ph, ink, 2.5 * ps, 4 * ps);
    ctx.strokeRect(px + 6 * ps, py + 6 * ps, pw - 12 * ps, ph - 12 * ps, "rgba(34,22,14,0.45)", 1, 2 * ps);

    ctx.drawText("WANTED", px + pw / 2, py + 12 * sy, {
      size: 36 * ps, font: "Georgia", weight: "bold", align: "center", color: ink, kern: 4 * ps
    });
    ctx.drawLine(px + 20 * ps, py + 54 * sy, px + pw - 20 * ps, py + 54 * sy, ink, 1.4 * ps);
    ctx.drawText(motto, px + pw / 2, py + 60 * sy, {
      size: 10.5 * ps, font: "Georgia", weight: "bold", align: "center", color: sepia, kern: 1.4 * ps, maxWidth: pw - 36 * ps
    });

    // 中央深墨高对比画框
    const bx = px + 18 * ps;
    const by = py + 78 * sy;
    const bw = pw - 36 * ps;
    const bh = 152 * sy;
    ctx.fillRect(bx, by, bw, bh, darkPanel, 4 * ps);
    ctx.strokeRect(bx, by, bw, bh, gold, 1.8 * ps, 4 * ps);

    const speedInt = Math.round(state.smoothSpeed);
    ctx.drawText(String(speedInt), bx + 16 * ps, by + 10 * sy, {
      size: Math.round(104 * ps), font: "din", weight: "heavy", color: cream, monoDigits: true
    });

    const gearLabel = d.drive && d.drive.gear
      ? (d.drive.mode ? `${d.drive.gear} · ${d.drive.mode}` : d.drive.gear)
      : "待机";
    const gearStage = speedInt >= 70 ? "GEAR 5" : (speedInt >= 45 ? "GEAR 2" : "SAIL");
    const stampW = 100 * ps;
    const stampH = 24 * sy;
    ctx.fillRect(bx + bw - stampW - 14 * ps, by + 16 * sy, stampW, stampH, d.drive && d.drive.isFault ? "#E63946" : crimson, 3 * ps);
    ctx.drawText(d.drive && d.drive.isCruise ? "CRUISE" : gearStage, bx + bw - stampW / 2 - 14 * ps, by + 16 * sy + stampH / 2, {
      size: 12 * ps, font: "Georgia", weight: "bold", align: "center", baseline: "middle", color: cream, kern: 1 * ps
    });

    ctx.drawText("KM/H", bx + bw - 14 * ps, by + 50 * sy, {
      size: 15 * ps, font: "din", weight: "heavy", align: "right", color: gold, kern: 1.5 * ps
    });
    ctx.drawText(gearLabel, bx + bw - 14 * ps, by + 72 * sy, {
      size: 13 * ps, font: "din", weight: "bold", align: "right", color: "rgba(250,243,227,0.85)"
    });
    const maxKmh = d.speed && d.speed.maxKmh != null ? `极速 ${Math.round(d.speed.maxKmh)}` : "极速 --";
    ctx.drawText(maxKmh, bx + bw - 14 * ps, by + 94 * sy, {
      size: 12 * ps, font: "din", weight: "semibold", align: "right", color: "rgba(250,243,227,0.62)", monoDigits: true
    });

    const sbX = bx + 16 * ps;
    const sbY = by + bh - 22 * sy;
    const sbW = bw - 32 * ps;
    const sbH = 9 * sy;
    ctx.fillRect(sbX, sbY, sbW, sbH, "rgba(250,243,227,0.14)", 2 * ps);
    if (speedRatio > 0.005) {
      ctx.fillLinearGradient(sbX, sbY, sbW * speedRatio, sbH, sbX, sbY, sbX + sbW, sbY, [gold, crimson], null, 2 * ps);
    }

    // 3. 通缉令中下区：左记录指针罗盘 + 右航海参数
    const midY = by + bh + 14 * sy;
    const ccx = px + 76 * ps;
    const ccy = midY + 62 * sy;
    const cr = 48 * ps;
    ctx.fillCircle(ccx, ccy, cr + 3 * ps, gold);
    ctx.fillCircle(ccx, ccy, cr, darkPanel);
    ctx.strokeCircle(ccx, ccy, cr - 6 * ps, "rgba(217,138,28,0.45)", 1);

    for (let i = 0; i < 12; i++) {
      const a = (i * 30 * Math.PI) / 180;
      const r1 = i % 3 === 0 ? cr - 12 * ps : cr - 9 * ps;
      ctx.drawLine(
        ccx + Math.cos(a) * r1,
        ccy + Math.sin(a) * r1,
        ccx + Math.cos(a) * (cr - 4 * ps),
        ccy + Math.sin(a) * (cr - 4 * ps),
        i === 9 ? crimson : "rgba(250,243,227,0.55)",
        (i % 3 === 0 ? 2 : 1) * ps
      );
    }
    const dirR = 32 * ps;
    ctx.drawText("N", ccx, ccy - dirR, { size: 10 * ps, font: "Georgia", weight: "bold", align: "center", baseline: "middle", color: crimson });
    ctx.drawText("S", ccx, ccy + dirR, { size: 9 * ps, font: "Georgia", weight: "bold", align: "center", baseline: "middle", color: "rgba(250,243,227,0.65)" });
    ctx.drawText("E", ccx + dirR, ccy, { size: 9 * ps, font: "Georgia", weight: "bold", align: "center", baseline: "middle", color: "rgba(250,243,227,0.65)" });
    ctx.drawText("W", ccx - dirR, ccy, { size: 9 * ps, font: "Georgia", weight: "bold", align: "center", baseline: "middle", color: "rgba(250,243,227,0.65)" });

    ctx.save();
    ctx.translate(ccx, ccy);
    ctx.rotate(state.smoothHeading);
    ctx.beginPath();
    ctx.moveTo(0, -25 * ps);
    ctx.lineTo(5.2 * ps, 0);
    ctx.lineTo(-5.2 * ps, 0);
    ctx.closePath();
    ctx.fillPath(crimson);
    ctx.beginPath();
    ctx.moveTo(0, 23 * ps);
    ctx.lineTo(5.2 * ps, 0);
    ctx.lineTo(-5.2 * ps, 0);
    ctx.closePath();
    ctx.fillPath(cream);
    ctx.fillCircle(0, 0, 4.2 * ps, gold);
    ctx.restore();

    const hdgStr = d.gps && d.gps.headingDeg != null ? `航向 ${Math.round(d.gps.headingDeg)}°` : "航向 --";
    ctx.drawText(hdgStr, ccx, ccy + cr + 10 * sy, {
      size: 11 * ps, font: "din", weight: "bold", align: "center", color: ink, monoDigits: true
    });

    const rx = px + 140 * ps;
    const rw = px + pw - 18 * ps - rx;
    const miniH = 56 * sy;

    const isLowSoc = d.battery && d.battery.soc != null && d.battery.soc <= 18;
    const socStr = d.battery && d.battery.soc != null ? `${Math.round(d.battery.soc)}%` : "--%";
    const voltStr = d.battery && d.battery.voltage != null ? `${d.battery.voltage.toFixed(1)}V` : "--V";
    const rangeStr = d.trip && d.trip.rangeKm != null ? `${Math.round(d.trip.rangeKm)}km` : "--";
    drawBountyMiniCard(ctx, rx, midY + 4 * sy, rw, miniH, darkPanel, isLowSoc ? "#E63946" : gold, ps);
    ctx.drawText("能量 SOC", rx + 10 * ps, midY + 11 * sy, { size: 10 * ps, font: "din", weight: "bold", color: gold });
    ctx.drawText(socStr, rx + 10 * ps, midY + 25 * sy, {
      size: 24 * ps, font: "din", weight: "heavy", color: isLowSoc ? "#FF5252" : cream, monoDigits: true
    });
    ctx.drawText(voltStr, rx + rw - 10 * ps, midY + 14 * sy, { size: 12 * ps, font: "din", weight: "bold", align: "right", color: cream, monoDigits: true });
    ctx.drawText(`续航 ${rangeStr}`, rx + rw - 10 * ps, midY + 32 * sy, { size: 11 * ps, font: "din", weight: "semibold", align: "right", color: "rgba(250,243,227,0.72)", monoDigits: true });

    const isRegen = d.battery && d.battery.powerW != null && d.battery.powerW < -10;
    const distStr = d.trip && d.trip.distanceKm != null ? `${d.trip.distanceKm.toFixed(1)}km` : "--";
    drawBountyMiniCard(ctx, rx, midY + 68 * sy, rw, miniH, darkPanel, isRegen ? "#38BDF8" : crimson, ps);
    ctx.drawText(isRegen ? "回充 REGEN" : "动力 POWER", rx + 10 * ps, midY + 75 * sy, {
      size: 10 * ps, font: "din", weight: "bold", color: isRegen ? "#38BDF8" : "#FF8A7A"
    });
    ctx.drawText(EasyConnUtils.formatPower(d.battery && d.battery.powerW), rx + 10 * ps, midY + 89 * sy, {
      size: 22 * ps, font: "din", weight: "heavy", color: isRegen ? "#38BDF8" : cream, monoDigits: true
    });
    ctx.drawText(`本次 ${distStr}`, rx + rw - 10 * ps, midY + 95 * sy, {
      size: 11.5 * ps, font: "din", weight: "semibold", align: "right", color: "rgba(250,243,227,0.78)", monoDigits: true
    });

    // 4. 通缉令底栏
    const botY = py + ph - 58 * sy;
    ctx.drawLine(px + 18 * ps, botY, px + pw - 18 * ps, botY, ink, 1.2 * ps);
    const fBar = d.tire && d.tire.frontBar != null ? d.tire.frontBar.toFixed(1) : "--";
    const rBar = d.tire && d.tire.rearBar != null ? d.tire.rearBar.toFixed(1) : "--";
    const motorT = d.drive && d.drive.motorTempC != null ? `${Math.round(d.drive.motorTempC)}°C` : "--";
    const battT = d.battery && d.battery.tempC != null ? `${Math.round(d.battery.tempC)}°C` : "--";
    const odoStr = d.trip && d.trip.odometerKm != null ? `${Math.round(d.trip.odometerKm)} km` : "--";

    ctx.drawText(showTire ? `胎压 前 ${fBar} / 后 ${rBar} bar   ·   总航程 ${odoStr}` : `总航程 ${odoStr}`, px + 18 * ps, botY + 8 * sy, {
      size: 12 * ps, font: "din", weight: "bold", color: ink, maxWidth: pw - 36 * ps, monoDigits: true
    });
    ctx.drawText(`电机 ${motorT}  ·  电池 ${battT}  ·  MARINE`, px + 18 * ps, botY + 28 * sy, {
      size: 11 * ps, font: "din", weight: "semibold", color: sepia, maxWidth: pw - 36 * ps, monoDigits: true
    });

    // 5. 右上深墨木牌时间条
    const pillW = 190 * u;
    const pillH = 30 * sy;
    const pillX = W - pillW - 14 * u;
    const pillY = 14 * sy;
    ctx.fillRect(pillX, pillY, pillW, pillH, "rgba(28, 20, 14, 0.84)", pillH / 2);
    ctx.strokeRect(pillX, pillY, pillW, pillH, gold, 1.2 * u, pillH / 2);
    ctx.drawText(d.time.hhmm || "--:--", pillX + 14 * u, pillY + pillH / 2, {
      size: 16 * u, font: "din", weight: "heavy", baseline: "middle", color: cream, monoDigits: true
    });
    const bleTag = d.device && d.device.bleConnected ? "BLE" : "GPS";
    const phnTag = d.device && d.device.phoneBatteryPct != null ? `${d.device.phoneBatteryPct}%` : "--";
    ctx.drawText(`${d.time.dateText || "--"} · ${bleTag} ${phnTag}`, pillX + pillW - 12 * u, pillY + pillH / 2, {
      size: 10.5 * u, font: "din", weight: "bold", align: "right", baseline: "middle", color: gold
    });

    // 6. 导航态：右侧展开深墨黄铜海图高德视口
    if (navActive && state.navMix > 0.05) {
      const navW = Math.min(420 * sy, W - (px + pw) - 42 * u);
      const navX = W - 20 * u - navW;
      const navY = 62 * sy;
      const navH = H - 82 * sy;
      ctx.save();
      ctx.setAlpha(state.navMix);
      ctx.fillRect(navX + 5 * u, navY + 5 * sy, navW, navH, "rgba(28,20,14,0.45)", 6 * u);
      ctx.fillRect(navX - 3, navY - 3, navW + 6, navH + 6, darkPanel, 6 * u);
      ctx.strokeRect(navX - 3, navY - 3, navW + 6, navH + 6, gold, 2 * u, 6 * u);
      ctx.fillRect(navX + 14 * u, navY - 12 * sy, 132 * u, 20 * sy, crimson, 3 * u);
      ctx.drawText("LOG POSE // 航线", navX + 22 * u, navY - 2 * sy, {
        size: 11 * u, font: "din", weight: "heavy", baseline: "middle", color: cream, kern: 0.8 * u
      });
      ctx.restore();

      ctx.drawNavViewport(navX, navY, navW, navH, {
        style: "seamless", accentColor: gold, bgColor: "#141820", radius: 5 * u, alpha: state.navMix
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
  ctx.fillRect(px, py, pillW, pillH, "rgba(28, 20, 14, 0.86)", pillH / 2);
  ctx.strokeRect(px, py, pillW, pillH, "rgba(217, 138, 28, 0.55)", 1, pillH / 2);
  ctx.drawText(label, px + pillW / 2, py + pillH / 2, style);
}

function drawBountyMiniCard(ctx, x, y, w, h, bg, accent, ps) {
  ctx.fillRect(x, y, w, h, bg, 4 * ps);
  ctx.fillRect(x, y, 4 * ps, h, accent, 0);
}
