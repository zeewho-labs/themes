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
    const blue = String(d.settings.accentColor || "#0B4FE0");
    const yellow = String(d.settings.highlightColor || "#F4E832");
    const masthead = String(d.settings.masthead || "VOGUE").toUpperCase();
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

    const ink = "#111216";
    const muted = "#5A5D66";
    const rule = "rgba(17,18,22,0.22)";
    const scaleMax = Math.max(40, (d.speed && d.speed.maxScaleKmh) || 100);
    const speedRatio = EasyConnUtils.clamp(state.smoothSpeed / scaleMax, 0, 1);

    // 1. 居中人物大片纯白纸底
    ctx.clear("#F6F4EF");
    ctx.drawMedia("assets/bg.jpg", 0, 0, W, H, { scaleMode: "fill" });

    // =========================================================================
    // 2. 顶部对称杂志刊头（左：条形码 + 刊号 + 斜杠油门条；右：时刻 + 设备）
    // =========================================================================
    const leftX = 30;
    const rightColX = 750;
    const rightEdge = 992;

    // 左刊头
    drawEditorialBarcode(ctx, leftX, 16, 62, 18, ink);
    ctx.drawText("03-26 / PERCEPTION", leftX + 70, 15, {
      size: 10,
      font: "din",
      weight: "bold",
      color: ink,
      kern: 0.8
    });
    const throttleRatio = d.drive && d.drive.throttlePct != null
      ? EasyConnUtils.clamp(d.drive.throttlePct / 100, 0, 1)
      : speedRatio;
    for (let i = 0; i < 5; i++) {
      const bx = leftX + 70 + i * 14;
      const by = 27;
      const lit = (i + 0.5) / 5 <= throttleRatio;
      ctx.beginPath();
      ctx.moveTo(bx + 4, by);
      ctx.lineTo(bx + 12, by);
      ctx.lineTo(bx + 8, by + 8);
      ctx.lineTo(bx, by + 8);
      ctx.closePath();
      ctx.fillPath(lit ? ink : "rgba(17,18,22,0.20)");
    }
    ctx.drawLine(leftX, 44, 274, 44, ink, 1.2);

    // 右刊头
    ctx.drawText(d.time.hhmm || "--:--", rightColX, 12, {
      size: 26,
      font: "Didot",
      weight: "bold",
      color: ink
    });
    const dateWeekday = [d.time.dateText, d.time.weekday].filter(Boolean).join(" ");
    const phoneStr = d.device && d.device.phoneBatteryPct != null
      ? `${d.device.phoneBatteryPct}%${d.device.phoneCharging ? "+" : ""}`
      : "--";
    const bleStr = d.device && d.device.bleConnected ? "BLE" : "GPS";
    ctx.drawText(dateWeekday || "--/--", rightEdge, 15, {
      size: 11,
      font: "din",
      weight: "bold",
      align: "right",
      color: ink
    });
    ctx.drawText(`${bleStr} · PHN ${phoneStr}`, rightEdge, 29, {
      size: 10.5,
      font: "din",
      weight: "semibold",
      align: "right",
      color: muted
    });
    ctx.drawLine(rightColX, 44, rightEdge, 44, ink, 1.2);

    // =========================================================================
    // 3. 左翼：克莱因蓝/墨黑交替巨幅时速 + 明黄档位条 + 纵向细节表
    // =========================================================================
    ctx.drawText("ISSUE NO.01 // SPEED", leftX, 54, {
      size: 10.5,
      font: "din",
      weight: "bold",
      color: blue,
      kern: 1.4
    });

    // 逐字绘制交替墨黑 / 克莱因蓝时速大字（Didot 齐线衬线体，呼应参考图 2 的 SIREN 双色刊名）
    const speedStr = String(Math.round(state.smoothSpeed));
    const speedStyle = {
      size: 136,
      font: "Didot",
      weight: "bold",
      align: "left",
      baseline: "top"
    };
    let dx = leftX - 4;
    for (let i = 0; i < speedStr.length; i++) {
      const ch = speedStr[i];
      const col = i % 2 === 0 ? ink : blue;
      ctx.drawText(ch, dx, 62, Object.assign({}, speedStyle, { color: col }));
      dx += ctx.measureText(ch, speedStyle).width + 2;
    }

    // 明黄高亮档位标签 + 墨黑单位块
    const gearText = d.drive && d.drive.gear
      ? (d.drive.mode ? `${d.drive.gear} · ${d.drive.mode}` : d.drive.gear)
      : "STANDBY";
    const modeLabel = d.drive && d.drive.isFault
      ? "FAULT // 检查"
      : (d.drive && d.drive.isCruise ? `CRUISE · ${gearText}` : gearText);
    ctx.fillRect(leftX, 206, 62, 24, ink, 0);
    ctx.drawText("KM/H", leftX + 31, 218, {
      size: 12,
      font: "din",
      weight: "heavy",
      align: "center",
      baseline: "middle",
      color: "#FFFFFF",
      kern: 1
    });
    ctx.fillRect(leftX + 68, 206, 176, 24, d.drive && d.drive.isFault ? "#D92626" : yellow, 0);
    ctx.drawText(modeLabel, leftX + 78, 218, {
      size: 12.5,
      font: "din",
      weight: "heavy",
      baseline: "middle",
      color: d.drive && d.drive.isFault ? "#FFFFFF" : ink,
      maxWidth: 158
    });

    // 高对比度墨黑底线性速度标尺条（白底页面中提供极强视觉锚点）
    const barW = 244;
    ctx.fillRect(leftX, 242, barW, 12, "#1A1C22", 1);
    if (speedRatio > 0.005) {
      ctx.fillRect(leftX + 2, 244, (barW - 4) * speedRatio, 8, blue, 0);
    }
    for (let k = 0; k <= 4; k++) {
      const tx = leftX + (barW * k) / 4;
      ctx.drawText(String(Math.round((scaleMax * k) / 4)).padStart(2, "0"), tx, 258, {
        size: 10,
        font: "din",
        weight: "bold",
        align: k === 0 ? "left" : (k === 4 ? "right" : "center"),
        color: muted
      });
    }

    // 左下杂志技术参数清单（高对比清晰网格）
    ctx.drawLine(leftX, 282, leftX + barW, 282, rule, 1);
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
      const ry = 294 + i * 42;
      ctx.drawText(leftSpecs[i][0], leftX, ry, {
        size: 10,
        font: "din",
        weight: "bold",
        color: muted,
        kern: 1
      });
      ctx.drawText(leftSpecs[i][1], leftX, ry + 14, {
        size: 16,
        font: "din",
        weight: "heavy",
        color: ink
      });
      if (i < leftSpecs.length - 1) {
        ctx.drawLine(leftX, ry + 36, leftX + barW, ry + 36, rule, 1);
      }
    }

    // =========================================================================
    // 4. 右翼：非导航态为 01/02/03 时尚索引目录；导航态展开高德地图视口
    // =========================================================================
    if (navActive && state.navMix > 0.05) {
      const navX = 720;
      const navY = 58;
      const navW = 274;
      const navH = 364;
      ctx.save();
      ctx.setAlpha(state.navMix);
      ctx.fillRect(navX + 5, navY + 5, navW, navH, "rgba(17,18,22,0.18)", 2);
      ctx.fillRect(navX - 2, navY - 2, navW + 4, navH + 4, ink, 2);
      ctx.fillRect(navX + 10, navY - 12, 114, 18, blue, 0);
      ctx.drawText("NAV // ROUTE", navX + 18, navY - 3, {
        size: 10.5,
        font: "din",
        weight: "heavy",
        baseline: "middle",
        color: "#FFFFFF",
        kern: 1
      });
      ctx.restore();

      ctx.drawNavViewport(navX, navY, navW, navH, {
        style: "seamless",
        accentColor: blue,
        bgColor: "#111622",
        radius: 2,
        alpha: state.navMix
      });
    } else {
      const rw = rightEdge - rightColX;

      // 01 / BATTERY（高对比墨黑卡片头 + 巨幅数字）
      const isLowSoc = d.battery && d.battery.soc != null && d.battery.soc <= 18;
      const socStr = d.battery && d.battery.soc != null ? `${Math.round(d.battery.soc)}%` : "--%";
      const voltStr = d.battery && d.battery.voltage != null ? `${d.battery.voltage.toFixed(1)} V` : "-- V";
      const rangeStr = d.trip && d.trip.rangeKm != null ? `续航 ${Math.round(d.trip.rangeKm)} km` : "续航 --";

      ctx.fillRect(rightColX, 58, 92, 18, isLowSoc ? "#D92626" : ink, 0);
      ctx.drawText("01 / BATTERY", rightColX + 6, 67, {
        size: 10,
        font: "din",
        weight: "heavy",
        baseline: "middle",
        color: "#FFFFFF",
        kern: 0.8
      });
      ctx.drawText(socStr, rightColX, 82, {
        size: 46,
        font: "din",
        weight: "heavy",
        color: isLowSoc ? "#D92626" : ink
      });
      ctx.drawText(voltStr, rightEdge, 96, {
        size: 16,
        font: "din",
        weight: "bold",
        align: "right",
        color: blue
      });
      ctx.drawText(rangeStr, rightEdge, 116, {
        size: 12,
        font: "din",
        weight: "semibold",
        align: "right",
        color: muted
      });
      // 电量高对比进度条
      const socRatio = EasyConnUtils.clamp(state.smoothSoc / 100, 0, 1);
      ctx.fillRect(rightColX, 138, rw, 8, "rgba(17,18,22,0.14)", 0);
      if (d.battery && d.battery.soc != null && socRatio > 0.01) {
        ctx.fillRect(rightColX, 138, rw * socRatio, 8, isLowSoc ? "#D92626" : blue, 0);
      }
      ctx.drawLine(rightColX, 162, rightEdge, 162, ink, 1);

      // 02 / POWER
      const isRegen = d.battery && d.battery.powerW != null && d.battery.powerW < -10;
      ctx.fillRect(rightColX, 176, 92, 18, isRegen ? blue : ink, 0);
      ctx.drawText(isRegen ? "02 / REGEN" : "02 / POWER", rightColX + 6, 185, {
        size: 10,
        font: "din",
        weight: "heavy",
        baseline: "middle",
        color: "#FFFFFF",
        kern: 0.8
      });
      ctx.drawText(EasyConnUtils.formatPower(d.battery && d.battery.powerW), rightColX, 200, {
        size: 40,
        font: "din",
        weight: "heavy",
        color: isRegen ? blue : ink
      });
      const peakStr = d.battery && d.battery.peakPowerW != null
        ? `峰值 ${(d.battery.peakPowerW / 1000).toFixed(1)} kW`
        : "峰值 --";
      ctx.drawText(peakStr, rightColX, 248, {
        size: 12.5,
        font: "din",
        weight: "semibold",
        color: muted
      });
      const pRatio = EasyConnUtils.clamp(Math.abs(state.smoothPower) / 4000, 0, 1);
      ctx.fillRect(rightColX, 268, rw, 6, "rgba(17,18,22,0.14)", 0);
      if (pRatio > 0.01) {
        ctx.fillRect(rightColX, 268, rw * pRatio, 6, isRegen ? blue : ink, 0);
      }
      ctx.drawLine(rightColX, 288, rightEdge, 288, ink, 1);

      // 03 / TRIP & TIRE
      ctx.fillRect(rightColX, 302, 108, 18, yellow, 0);
      ctx.drawText("03 / TRIP & TIRE", rightColX + 6, 311, {
        size: 10,
        font: "din",
        weight: "heavy",
        baseline: "middle",
        color: ink,
        kern: 0.6
      });
      const distStr = d.trip && d.trip.distanceKm != null ? `${d.trip.distanceKm.toFixed(1)} km` : "-- km";
      ctx.drawText(distStr, rightColX, 326, {
        size: 32,
        font: "din",
        weight: "heavy",
        color: ink
      });
      if (showTire) {
        const fBar = d.tire && d.tire.frontBar != null ? d.tire.frontBar.toFixed(1) : "--";
        const rBar = d.tire && d.tire.rearBar != null ? d.tire.rearBar.toFixed(1) : "--";
        ctx.drawText(`胎压 前 ${fBar} / 后 ${rBar} bar`, rightColX, 368, {
          size: 13,
          font: "din",
          weight: "bold",
          color: ink
        });
      }
      const odoStr = d.trip && d.trip.odometerKm != null ? `ODO ${Math.round(d.trip.odometerKm)} km` : "ODO --";
      ctx.drawText(odoStr, rightColX, 390, {
        size: 12,
        font: "din",
        weight: "semibold",
        color: muted
      });
    }

    // =========================================================================
    // 5. 底部杂志经典页脚（VOGUE · Hold Your Vision · 665 03-26 · 条形码）
    // =========================================================================
    ctx.drawLine(leftX, 434, 274, 434, ink, 1.5);
    ctx.drawText(masthead, leftX, 440, {
      size: 24,
      font: "Georgia",
      weight: "bold",
      color: ink,
      kern: 2
    });
    const mW = ctx.measureText(masthead, { size: 24, font: "Georgia", weight: "bold" }).width;
    ctx.drawText("Hold Your Vision", leftX + mW + 14, 447, {
      size: 14,
      font: "Georgia",
      weight: "medium",
      color: blue
    });

    ctx.drawLine(rightColX, 434, rightEdge, 434, ink, 1.5);
    const veh = (d.device && d.device.vehicleName) ? d.device.vehicleName.toUpperCase() : "EASYCONN";
    ctx.drawText(`665 · ${veh}`, rightColX, 443, {
      size: 11,
      font: "din",
      weight: "bold",
      color: ink,
      kern: 0.8
    });
    drawEditorialBarcode(ctx, rightEdge - 72, 441, 72, 20, ink);
  }
});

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
