/// <reference path="../../devkit/types/easyconn-theme.d.ts" />

EasyConnTheme.register({
  onInit(env, state) {
    state.smoothSpeed = 0;
    state.smoothPower = 0;
    state.smoothSoc = 0;
    state.smoothHeading = 0;
    state.navMix = 0;
    state.inited = false;
  },

  onRender(ctx, d, state) {
    const W = 1024;
    const H = 480;
    const crimson = String(d.settings.crimsonColor || "#C83228");
    const gold = String(d.settings.goldColor || "#D98A1C");
    const motto = String(d.settings.motto || "DEAD OR ALIVE · GRAND LINE").toUpperCase();
    const showTire = d.settings.showTire !== false;

    const rawSpeed = d.speed && d.speed.kmh != null ? d.speed.kmh : 0;
    const rawPower = d.battery && d.battery.powerW != null ? d.battery.powerW : 0;
    const rawSoc = d.battery && d.battery.soc != null ? d.battery.soc : 0;
    const rawHdg = d.gps && d.gps.headingDeg != null ? d.gps.headingDeg : 0;
    const navActive = Boolean(d.nav && d.nav.active);

    if (!state.inited) {
      state.smoothSpeed = rawSpeed;
      state.smoothPower = rawPower;
      state.smoothSoc = rawSoc;
      state.smoothHeading = rawHdg;
      state.navMix = navActive ? 1 : 0;
      state.inited = true;
    } else {
      state.smoothSpeed = EasyConnUtils.damp(state.smoothSpeed, rawSpeed, 12, d.time.dt);
      state.smoothPower = EasyConnUtils.damp(state.smoothPower, rawPower, 10, d.time.dt);
      state.smoothSoc = EasyConnUtils.damp(state.smoothSoc, rawSoc, 8, d.time.dt);
      state.smoothHeading = EasyConnUtils.damp(state.smoothHeading, rawHdg, 7, d.time.dt);
      state.navMix = EasyConnUtils.damp(state.navMix, navActive ? 1 : 0, 10, d.time.dt);
    }

    const ink = "#22160E";
    const sepia = "#5E4532";
    const darkPanel = "#1C140E";
    const cream = "#FAF3E3";
    const scaleMax = Math.max(40, (d.speed && d.speed.maxScaleKmh) || 100);
    const speedRatio = EasyConnUtils.clamp(state.smoothSpeed / scaleMax, 0, 1);

    // 1. 手绘 G 笔墨线与透明水彩底图
    ctx.clear("#FBF6EA");
    ctx.drawMedia("assets/bg.jpg", 0, 0, W, H, { scaleMode: "fill" });

    // =========================================================================
    // 2. 左侧悬赏令（WANTED）主海报框架（高对比深墨画框 + 清晰手绘排版）
    // =========================================================================
    const px = 20;
    const py = 18;
    const pw = 344;
    const ph = 444;

    // 温和半透羊皮纸衬底 + 双层手绘风格墨线框
    ctx.fillRect(px, py, pw, ph, "rgba(251, 245, 232, 0.78)", 4);
    ctx.strokeRect(px, py, pw, ph, ink, 2.5, 4);
    ctx.strokeRect(px + 6, py + 6, pw - 12, ph - 12, "rgba(34,22,14,0.45)", 1, 2);

    // 顶部经典 WANTED 衬线标题 + 标语
    ctx.drawText("WANTED", px + pw / 2, py + 12, {
      size: 36,
      font: "Georgia",
      weight: "bold",
      align: "center",
      color: ink,
      kern: 4
    });
    ctx.drawLine(px + 20, py + 54, px + pw - 20, py + 54, ink, 1.4);
    ctx.drawText(motto, px + pw / 2, py + 60, {
      size: 10.5,
      font: "Georgia",
      weight: "bold",
      align: "center",
      color: sepia,
      kern: 1.4,
      maxWidth: pw - 36
    });

    // 中央深墨高对比画框（解决白底阅读焦虑：深烘咖啡墨底 + 奶油金巨幅时速）
    const bx = px + 18;
    const by = py + 78;
    const bw = pw - 36;
    const bh = 152;
    ctx.fillRect(bx, by, bw, bh, darkPanel, 4);
    ctx.strokeRect(bx, by, bw, bh, gold, 1.8, 4);

    // 巨幅奶油白时速数字
    const speedInt = Math.round(state.smoothSpeed);
    ctx.drawText(String(speedInt), bx + 18, by + 10, {
      size: 106,
      font: "din",
      weight: "heavy",
      color: cream
    });

    // 右侧档位朱红火漆印章 + 单位 + 极速
    const gearLabel = d.drive && d.drive.gear
      ? (d.drive.mode ? `${d.drive.gear} · ${d.drive.mode}` : d.drive.gear)
      : "待机";
    const gearStage = speedInt >= 70 ? "GEAR 5" : (speedInt >= 45 ? "GEAR 2" : "SAIL");
    ctx.fillRect(bx + bw - 116, by + 16, 102, 24, d.drive && d.drive.isFault ? "#E63946" : crimson, 3);
    ctx.drawText(d.drive && d.drive.isCruise ? "CRUISE" : gearStage, bx + bw - 65, by + 28, {
      size: 12,
      font: "Georgia",
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: cream,
      kern: 1
    });

    ctx.drawText("KM/H", bx + bw - 14, by + 50, {
      size: 15,
      font: "din",
      weight: "heavy",
      align: "right",
      color: gold,
      kern: 1.5
    });
    ctx.drawText(gearLabel, bx + bw - 14, by + 72, {
      size: 13,
      font: "din",
      weight: "bold",
      align: "right",
      color: "rgba(250,243,227,0.85)"
    });
    const maxKmh = d.speed && d.speed.maxKmh != null ? `极速 ${Math.round(d.speed.maxKmh)}` : "极速 --";
    ctx.drawText(maxKmh, bx + bw - 14, by + 94, {
      size: 12,
      font: "din",
      weight: "semibold",
      align: "right",
      color: "rgba(250,243,227,0.62)"
    });

    // 画框底部赏金风分段速度条
    const sbX = bx + 16;
    const sbY = by + bh - 24;
    const sbW = bw - 32;
    ctx.fillRect(sbX, sbY, sbW, 9, "rgba(250,243,227,0.14)", 2);
    if (speedRatio > 0.005) {
      ctx.fillLinearGradient(sbX, sbY, sbW * speedRatio, 9, sbX, sbY, sbX + sbW, sbY, [gold, crimson], null, 2);
    }

    // =========================================================================
    // 3. 通缉令中下区：左「实时转向记录指针罗盘 (Log Pose)」+ 右「高对比航海参数」
    // =========================================================================
    const midY = by + bh + 14;

    // 左：真实随 GPS 航向旋转的深墨黄铜记录指针罗盘
    const ccx = px + 78;
    const ccy = midY + 62;
    const cr = 50;
    ctx.fillCircle(ccx, ccy, cr + 3, gold);
    ctx.fillCircle(ccx, ccy, cr, darkPanel);
    ctx.strokeCircle(ccx, ccy, cr - 6, "rgba(217,138,28,0.45)", 1);

    // 刻度与方位字
    for (let i = 0; i < 12; i++) {
      const a = (i * 30 * Math.PI) / 180;
      const r1 = i % 3 === 0 ? cr - 12 : cr - 9;
      ctx.drawLine(
        ccx + Math.cos(a) * r1,
        ccy + Math.sin(a) * r1,
        ccx + Math.cos(a) * (cr - 4),
        ccy + Math.sin(a) * (cr - 4),
        i === 9 ? crimson : "rgba(250,243,227,0.55)",
        i % 3 === 0 ? 2 : 1
      );
    }
    ctx.drawText("N", ccx, ccy - 34, { size: 10, font: "Georgia", weight: "bold", align: "center", baseline: "middle", color: crimson });
    ctx.drawText("S", ccx, ccy + 34, { size: 9, font: "Georgia", weight: "bold", align: "center", baseline: "middle", color: "rgba(250,243,227,0.65)" });
    ctx.drawText("E", ccx + 34, ccy, { size: 9, font: "Georgia", weight: "bold", align: "center", baseline: "middle", color: "rgba(250,243,227,0.65)" });
    ctx.drawText("W", ccx - 34, ccy, { size: 9, font: "Georgia", weight: "bold", align: "center", baseline: "middle", color: "rgba(250,243,227,0.65)" });

    // 旋转罗盘双色磁针
    ctx.save();
    ctx.translate(ccx, ccy);
    ctx.rotate(state.smoothHeading);
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(5.5, 0);
    ctx.lineTo(-5.5, 0);
    ctx.closePath();
    ctx.fillPath(crimson);
    ctx.beginPath();
    ctx.moveTo(0, 24);
    ctx.lineTo(5.5, 0);
    ctx.lineTo(-5.5, 0);
    ctx.closePath();
    ctx.fillPath(cream);
    ctx.fillCircle(0, 0, 4.5, gold);
    ctx.restore();

    const hdgStr = d.gps && d.gps.headingDeg != null ? `航向 ${Math.round(d.gps.headingDeg)}°` : "航向 --";
    ctx.drawText(hdgStr, ccx, ccy + cr + 10, {
      size: 11,
      font: "din",
      weight: "bold",
      align: "center",
      color: ink
    });

    // 右：电量 / 功率 / 里程（深墨小卡 + 高对比奶油数字，阅读无压力）
    const rx = px + 144;
    const rw = pw - 162;

    const isLowSoc = d.battery && d.battery.soc != null && d.battery.soc <= 18;
    const socStr = d.battery && d.battery.soc != null ? `${Math.round(d.battery.soc)}%` : "--%";
    const voltStr = d.battery && d.battery.voltage != null ? `${d.battery.voltage.toFixed(1)}V` : "--V";
    const rangeStr = d.trip && d.trip.rangeKm != null ? `${Math.round(d.trip.rangeKm)}km` : "--";
    drawBountyMiniCard(ctx, rx, midY + 4, rw, 56, darkPanel, isLowSoc ? "#E63946" : gold);
    ctx.drawText("能量 SOC", rx + 10, midY + 11, { size: 10, font: "din", weight: "bold", color: gold });
    ctx.drawText(socStr, rx + 10, midY + 25, {
      size: 24,
      font: "din",
      weight: "heavy",
      color: isLowSoc ? "#FF5252" : cream
    });
    ctx.drawText(voltStr, rx + rw - 10, midY + 14, { size: 12, font: "din", weight: "bold", align: "right", color: cream });
    ctx.drawText(`续航 ${rangeStr}`, rx + rw - 10, midY + 32, { size: 11, font: "din", weight: "semibold", align: "right", color: "rgba(250,243,227,0.72)" });

    const isRegen = d.battery && d.battery.powerW != null && d.battery.powerW < -10;
    const distStr = d.trip && d.trip.distanceKm != null ? `${d.trip.distanceKm.toFixed(1)}km` : "--";
    drawBountyMiniCard(ctx, rx, midY + 68, rw, 56, darkPanel, isRegen ? "#38BDF8" : crimson);
    ctx.drawText(isRegen ? "回充 REGEN" : "动力 POWER", rx + 10, midY + 75, {
      size: 10,
      font: "din",
      weight: "bold",
      color: isRegen ? "#38BDF8" : "#FF8A7A"
    });
    ctx.drawText(EasyConnUtils.formatPower(d.battery && d.battery.powerW), rx + 10, midY + 89, {
      size: 22,
      font: "din",
      weight: "heavy",
      color: isRegen ? "#38BDF8" : cream
    });
    ctx.drawText(`本次 ${distStr}`, rx + rw - 10, midY + 95, {
      size: 11.5,
      font: "din",
      weight: "semibold",
      align: "right",
      color: "rgba(250,243,227,0.78)"
    });

    // =========================================================================
    // 4. 通缉令底栏：胎压 + 温度 + MARINE 签章
    // =========================================================================
    const botY = py + ph - 58;
    ctx.drawLine(px + 18, botY, px + pw - 18, botY, ink, 1.2);
    const fBar = d.tire && d.tire.frontBar != null ? d.tire.frontBar.toFixed(1) : "--";
    const rBar = d.tire && d.tire.rearBar != null ? d.tire.rearBar.toFixed(1) : "--";
    const motorT = d.drive && d.drive.motorTempC != null ? `${Math.round(d.drive.motorTempC)}°C` : "--";
    const battT = d.battery && d.battery.tempC != null ? `${Math.round(d.battery.tempC)}°C` : "--";
    const odoStr = d.trip && d.trip.odometerKm != null ? `${Math.round(d.trip.odometerKm)} km` : "--";

    if (showTire) {
      ctx.drawText(`胎压 前 ${fBar} / 后 ${rBar} bar   ·   总航程 ${odoStr}`, px + 18, botY + 8, {
        size: 12,
        font: "din",
        weight: "bold",
        color: ink
      });
    } else {
      ctx.drawText(`总航程 ${odoStr}`, px + 18, botY + 8, {
        size: 12,
        font: "din",
        weight: "bold",
        color: ink
      });
    }
    ctx.drawText(`电机 ${motorT}  ·  电池 ${battT}  ·  MARINE`, px + 18, botY + 28, {
      size: 11,
      font: "din",
      weight: "semibold",
      color: sepia
    });

    // =========================================================================
    // 5. 右上天空轻盈深墨木牌时间条（紧靠右上角，绝不遮挡主桅旗帜与海贼船）
    // =========================================================================
    const pillW = 190;
    const pillX = W - pillW - 14;
    ctx.fillRect(pillX, 14, pillW, 30, "rgba(28, 20, 14, 0.84)", 15);
    ctx.strokeRect(pillX, 14, pillW, 30, gold, 1.2, 15);
    ctx.drawText(d.time.hhmm || "--:--", pillX + 14, 29, {
      size: 16,
      font: "din",
      weight: "heavy",
      baseline: "middle",
      color: cream
    });
    const bleTag = d.device && d.device.bleConnected ? "BLE" : "GPS";
    const phnTag = d.device && d.device.phoneBatteryPct != null ? `${d.device.phoneBatteryPct}%` : "--";
    ctx.drawText(`${d.time.dateText || "--"} · ${bleTag} ${phnTag}`, pillX + pillW - 12, 29, {
      size: 10.5,
      font: "din",
      weight: "bold",
      align: "right",
      baseline: "middle",
      color: gold
    });

    // =========================================================================
    // 6. 导航态：右侧展开深墨黄铜海图高德视口
    // =========================================================================
    if (navActive && state.navMix > 0.05) {
      const navX = 606;
      const navY = 64;
      const navW = 396;
      const navH = 394;
      ctx.save();
      ctx.setAlpha(state.navMix);
      ctx.fillRect(navX + 5, navY + 5, navW, navH, "rgba(28,20,14,0.45)", 6);
      ctx.fillRect(navX - 3, navY - 3, navW + 6, navH + 6, darkPanel, 6);
      ctx.strokeRect(navX - 3, navY - 3, navW + 6, navH + 6, gold, 2, 6);
      ctx.fillRect(navX + 14, navY - 12, 132, 20, crimson, 3);
      ctx.drawText("LOG POSE // 航线", navX + 22, navY - 2, {
        size: 11,
        font: "din",
        weight: "heavy",
        baseline: "middle",
        color: cream,
        kern: 0.8
      });
      ctx.restore();

      ctx.drawNavViewport(navX, navY, navW, navH, {
        style: "seamless",
        accentColor: gold,
        bgColor: "#141820",
        radius: 5,
        alpha: state.navMix
      });
    }
  }
});

function drawBountyMiniCard(ctx, x, y, w, h, bg, accent) {
  ctx.fillRect(x, y, w, h, bg, 4);
  ctx.fillRect(x, y, 4, h, accent, 0);
}
