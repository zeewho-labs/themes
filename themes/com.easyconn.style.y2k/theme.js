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
    const pink = String(d.settings.accentColor || "#FF1898");
    const cyan = String(d.settings.secondaryColor || "#00D4FF");
    const signature = String(d.settings.signature || "ZEEHO // HYPER");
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

    const scaleMax = Math.max(40, (d.speed && d.speed.maxScaleKmh) || 100);
    const speedRatio = EasyConnUtils.clamp(state.smoothSpeed / scaleMax, 0, 1);
    const now = (d.time && d.time.nowSec) || 0;

    // 1. 底图与轻度色调兜底
    ctx.clear("#0C0C12");
    ctx.drawMedia("assets/bg.jpg", 0, 0, W, H, { scaleMode: "fill", scrimOpacity: 0.04 });

    // 左侧轻柔阅读保护渐变，保证浅色渐变区大字与顶部刊头始终高对比、且不遮挡人物与眼部特写
    ctx.fillLinearGradient(0, 0, 440, 290, 0, 0, 440, 0, [
      "rgba(20, 8, 38, 0.24)",
      "rgba(20, 8, 38, 0.08)",
      "rgba(20, 8, 38, 0.0)"
    ]);

    // =========================================================================
    // 2. 顶部杂志刊头（条形码 + 刊号 + 动态斜杠能量条 + 时钟 + 坐标记号）
    // =========================================================================
    drawBarcode(ctx, 28, 16, 68, 18, "#FAF7F2");
    ctx.drawText("03-26 / PERCEPTION", 106, 15, {
      size: 11,
      font: "din",
      weight: "bold",
      color: "rgba(255,255,255,0.92)",
      kern: 1.2
    });
    ctx.drawText(signature.toUpperCase(), 106, 28, {
      size: 13,
      font: "din",
      weight: "heavy",
      color: "#FFFFFF",
      kern: 1.4
    });

    // 杂志风 5 格倾斜平行四边形动态能量条（参考图 2 顶部视觉符号）
    const chevronCount = 5;
    const throttleRatio = d.drive && d.drive.throttlePct != null
      ? EasyConnUtils.clamp(d.drive.throttlePct / 100, 0, 1)
      : speedRatio;
    for (let i = 0; i < chevronCount; i++) {
      const bx = 266 + i * 16;
      const by = 21;
      const active = (i + 0.5) / chevronCount <= throttleRatio;
      ctx.beginPath();
      ctx.moveTo(bx + 5, by);
      ctx.lineTo(bx + 15, by);
      ctx.lineTo(bx + 10, by + 13);
      ctx.lineTo(bx, by + 13);
      ctx.closePath();
      ctx.fillPath(active ? "#120B1E" : "rgba(255,255,255,0.45)");
    }

    // 顶部中区时钟与设备状态（位于眼部特写上方干净渐变区）
    ctx.drawText(d.time.hhmm || "--:--", 392, 13, {
      size: 26,
      font: "din",
      weight: "heavy",
      color: "#FFFFFF",
      strokeColor: "rgba(18,10,32,0.35)",
      strokeWidth: 2
    });
    const dateWeekday = [d.time.dateText, d.time.weekday].filter(Boolean).join(" ");
    ctx.drawText(dateWeekday || "--/--", 464, 17, {
      size: 12,
      font: "din",
      weight: "bold",
      color: "rgba(255,255,255,0.92)"
    });
    const phoneStr = d.device && d.device.phoneBatteryPct != null
      ? `PHN ${d.device.phoneBatteryPct}%${d.device.phoneCharging ? "+" : ""}`
      : "PHN --";
    const bleStr = d.device && d.device.bleConnected ? "BLE" : "GPS";
    ctx.drawText(`${bleStr} · ${phoneStr}`, 464, 31, {
      size: 11,
      font: "din",
      weight: "semibold",
      color: "rgba(255,255,255,0.84)"
    });

    // 刊头细线分隔（只延伸到人物头像左侧，绝不穿过脸部与眼镜）
    ctx.drawLine(28, 46, 626, 46, "rgba(255,255,255,0.55)", 1);
    ctx.drawLine(28, 46, 98, 46, pink, 2.5);

    // 杂志边角坐标注记（参考图 3 边角数字美学）
    ctx.drawText("735 — 152", 588, 17, {
      size: 11,
      font: "din",
      weight: "bold",
      color: "rgba(255,255,255,0.82)",
      kern: 1
    });
    ctx.drawText("-475", 1002, 16, {
      size: 11,
      font: "din",
      weight: "bold",
      align: "right",
      color: "rgba(255,255,255,0.88)"
    });

    // =========================================================================
    // 3. 左上核心巨幅杂志时速区（色差叠层大字 + 热粉标签条 + 动态速度进度条）
    // =========================================================================
    const speedInt = Math.round(state.smoothSpeed);
    const speedStr = String(speedInt);
    const speedX = 26;
    const speedY = 50;
    const speedStyle = {
      size: 164,
      font: "din",
      weight: "heavy",
      align: "left",
      baseline: "top"
    };

    // 杂志海报风双层叠印：深墨硬投影 + 青色色差偏移 + 暖白主体
    ctx.drawText(speedStr, speedX + 6, speedY + 6, Object.assign({}, speedStyle, {
      color: "rgba(14, 10, 26, 0.34)"
    }));
    ctx.drawText(speedStr, speedX - 4, speedY - 1, Object.assign({}, speedStyle, {
      color: cyan
    }));
    ctx.drawText(speedStr, speedX + 2, speedY + 1, Object.assign({}, speedStyle, {
      color: pink
    }));
    ctx.drawGradientText(speedStr, speedX, speedY, ["#FFFFFF", "#FFF8FC", "#EAE4F6"], speedStyle);

    // 动态测量大字宽度，让右侧热粉标签组永远紧贴且不重叠
    const speedMetrics = ctx.measureText(speedStr, speedStyle);
    const tagX = Math.max(206, Math.min(286, speedX + speedMetrics.width + 18));

    // 热粉杂志贴纸条 1：单位与档位模式（参考图 3 左中 SHARP ALLURING GAZE 标签）
    const gearText = d.drive && d.drive.gear
      ? (d.drive.mode ? `${d.drive.gear} · ${d.drive.mode}` : d.drive.gear)
      : (d.drive && d.drive.runState ? d.drive.runState : "STANDBY");
    const primaryTagText = d.drive && d.drive.isFault
      ? "FAULT // 检查车辆"
      : (d.drive && d.drive.isCruise ? `CRUISE // ${gearText}` : `KM/H // ${gearText}`);
    const tagBg1 = d.drive && d.drive.isFault ? "#E63946" : pink;
    ctx.fillRect(tagX, 74, 152, 26, tagBg1, 2);
    ctx.drawText(primaryTagText, tagX + 8, 87, {
      size: 13,
      font: "din",
      weight: "heavy",
      baseline: "middle",
      color: "#FFFFFF",
      maxWidth: 138
    });

    // 标签条 2：极速与均速（黑底白字硬边对比）
    const maxKmhStr = d.speed && d.speed.maxKmh != null ? Math.round(d.speed.maxKmh) : "--";
    const avgKmhStr = d.speed && d.speed.avgKmh != null ? Math.round(d.speed.avgKmh) : "--";
    ctx.fillRect(tagX, 106, 152, 22, "#120E1D", 2);
    ctx.fillRect(tagX, 106, 4, 22, cyan, 0);
    ctx.drawText(`MAX ${maxKmhStr}   AVG ${avgKmhStr}`, tagX + 11, 117, {
      size: 12,
      font: "din",
      weight: "bold",
      baseline: "middle",
      color: "#FAF7F2",
      maxWidth: 136
    });

    // 标签下方杂志微缩规格清单（参考图 3 左中紧密排版参数表）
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
      ctx.drawText(specLines[i], tagX + 2, 138 + i * 16, {
        size: 11,
        font: "din",
        weight: "bold",
        color: "rgba(255,255,255,0.92)",
        strokeColor: "rgba(18,8,34,0.32)",
        strokeWidth: 1.5
      });
    }

    // 速度横向分段标尺条（紧贴撕纸斜边上方，右侧留白不触碰撕纸锯齿）
    const barX = 28;
    const barY = 216;
    const barW = 336;
    const segs = 24;
    const segGap = 4;
    const segW = (barW - segGap * (segs - 1)) / segs;
    const activeSegs = Math.round(speedRatio * segs);
    for (let i = 0; i < segs; i++) {
      const sx = barX + i * (segW + segGap);
      const t = i / (segs - 1);
      const isLit = i < activeSegs;
      let fill = "rgba(255,255,255,0.28)";
      if (isLit) {
        fill = t > 0.78 ? pink : (t > 0.45 ? "#FFFFFF" : cyan);
      }
      ctx.fillRect(sx, barY, segW, isLit ? 12 : 8, fill, 1);
      if (isLit) {
        ctx.fillRect(sx, barY + 12, segW, 2, "rgba(12,10,20,0.32)", 0);
      }
    }
    // 刻度数字
    for (let k = 0; k <= 4; k++) {
      const tickVal = Math.round((scaleMax * k) / 4);
      const tx = barX + (barW * k) / 4;
      ctx.drawText(String(tickVal).padStart(2, "0"), tx, barY + 17, {
        size: 10,
        font: "din",
        weight: "bold",
        align: k === 0 ? "left" : (k === 4 ? "right" : "center"),
        color: "rgba(255,255,255,0.90)"
      });
    }

    // 参考图 3 同款竖排镂空五角星装饰（放在中景撕纸黑区边缘，绝不遮脸与眼）
    const starPulse = 0.65 + 0.35 * Math.sin(now * 2.6);
    drawOutlineStar(ctx, 466, 266, 15, 6.5, `rgba(255,255,255,${(0.78 * starPulse).toFixed(2)})`, 1.4);
    drawOutlineStar(ctx, 488, 292, 11, 4.8, cyan, 1.3);
    drawOutlineStar(ctx, 464, 314, 9, 4.0, pink, 1.3);

    // =========================================================================
    // 4. 左下深黑撕纸区：三栏高对比杂志遥测规格区（电量 / 功率 / 行程与胎压）
    // =========================================================================
    const panelTop = 342;

    // 柔和顶部暗角确保撕纸边缘下文字永远锐利
    ctx.fillLinearGradient(0, 332, 488, 148, 0, 332, 0, 480, [
      "rgba(12,12,18,0.0)",
      "rgba(12,12,18,0.58)",
      "rgba(12,12,18,0.85)"
    ]);

    // 栏间竖向细网格线
    ctx.drawLine(184, panelTop + 2, 184, 434, "rgba(255,255,255,0.16)", 1);
    ctx.drawLine(334, panelTop + 2, 334, 434, "rgba(255,255,255,0.16)", 1);

    // --- 栏 1：剩余电量 SOC & 电压 & 续航 ---
    const c1 = 28;
    const isLowSoc = d.battery && d.battery.soc != null && d.battery.soc <= 18;
    ctx.fillRect(c1, panelTop, 56, 16, isLowSoc ? "#E63946" : pink, 1);
    ctx.drawText("BATTERY", c1 + 5, panelTop + 8, {
      size: 10,
      font: "din",
      weight: "heavy",
      baseline: "middle",
      color: "#FFFFFF"
    });
    const socStr = d.battery && d.battery.soc != null ? `${Math.round(d.battery.soc)}%` : "--%";
    ctx.drawText(socStr, c1, panelTop + 20, {
      size: 38,
      font: "din",
      weight: "heavy",
      color: isLowSoc ? "#FF455E" : "#FAF7F2"
    });

    // 10 格像素杂志电量条
    const socRatio = EasyConnUtils.clamp(state.smoothSoc / 100, 0, 1);
    for (let i = 0; i < 10; i++) {
      const lit = d.battery && d.battery.soc != null && (i + 0.5) / 10 <= socRatio;
      const col = !lit ? "rgba(255,255,255,0.14)" : (isLowSoc ? "#FF455E" : (i < 5 ? cyan : pink));
      ctx.fillRect(c1 + i * 14, panelTop + 65, 11, 7, col, 1);
    }
    const voltStr = d.battery && d.battery.voltage != null ? `${d.battery.voltage.toFixed(1)}V` : "--V";
    const rangeStr = d.trip && d.trip.rangeKm != null ? `续航 ${Math.round(d.trip.rangeKm)}km` : "续航 --";
    ctx.drawText(`${voltStr}  ·  ${rangeStr}`, c1, panelTop + 78, {
      size: 12,
      font: "din",
      weight: "semibold",
      color: "rgba(250,247,242,0.74)"
    });

    // --- 栏 2：实时功率 / 能量回充 ---
    const c2 = 198;
    const isRegen = d.battery && d.battery.powerW != null && d.battery.powerW < -10;
    ctx.fillRect(c2, panelTop, 56, 16, isRegen ? cyan : "#FAF7F2", 1);
    ctx.drawText(isRegen ? "REGEN" : "POWER", c2 + 6, panelTop + 8, {
      size: 10,
      font: "din",
      weight: "heavy",
      baseline: "middle",
      color: "#0C0C12"
    });
    ctx.drawText(EasyConnUtils.formatPower(d.battery && d.battery.powerW), c2, panelTop + 22, {
      size: 33,
      font: "din",
      weight: "heavy",
      color: isRegen ? cyan : "#FAF7F2"
    });

    // 功率双向进度细条
    const pRatio = EasyConnUtils.clamp(Math.abs(state.smoothPower) / 4000, 0, 1);
    ctx.fillRect(c2, panelTop + 65, 122, 7, "rgba(255,255,255,0.14)", 1);
    if (pRatio > 0.01) {
      ctx.fillRect(c2, panelTop + 65, 122 * pRatio, 7, isRegen ? cyan : pink, 1);
    }
    const peakStr = d.battery && d.battery.peakPowerW != null
      ? `峰值 ${(d.battery.peakPowerW / 1000).toFixed(1)} kW`
      : "峰值 --";
    ctx.drawText(peakStr, c2, panelTop + 78, {
      size: 12,
      font: "din",
      weight: "semibold",
      color: "rgba(250,247,242,0.74)"
    });

    // --- 栏 3：本次行程 & 胎压监测 ---
    const c3 = 348;
    ctx.strokeRect(c3, panelTop, 64, 16, cyan, 1.2, 1);
    ctx.drawText("TRIP / TIRE", c3 + 5, panelTop + 8, {
      size: 9.5,
      font: "din",
      weight: "bold",
      baseline: "middle",
      color: cyan
    });
    const distStr = d.trip && d.trip.distanceKm != null ? `${d.trip.distanceKm.toFixed(1)} km` : "-- km";
    ctx.drawText(distStr, c3, panelTop + 24, {
      size: 27,
      font: "din",
      weight: "heavy",
      color: "#FAF7F2"
    });
    if (showTire) {
      const fBar = d.tire && d.tire.frontBar != null ? d.tire.frontBar.toFixed(1) : "--";
      const rBar = d.tire && d.tire.rearBar != null ? d.tire.rearBar.toFixed(1) : "--";
      ctx.drawText(`前 ${fBar} / 后 ${rBar} bar`, c3, panelTop + 57, {
        size: 13,
        font: "din",
        weight: "bold",
        color: "#FAF7F2"
      });
    }
    const odoStr = d.trip && d.trip.odometerKm != null ? `ODO ${Math.round(d.trip.odometerKm)} km` : "ODO --";
    ctx.drawText(odoStr, c3, panelTop + 78, {
      size: 12,
      font: "din",
      weight: "semibold",
      color: "rgba(250,247,242,0.72)"
    });

    // =========================================================================
    // 5. 左下杂志印刷校准色条 & 刊尾信息（参考图 3 底部彩色校准块）
    // =========================================================================
    const footY = 450;
    const swatches = [pink, "#FF6B9D", "#C66AFF", cyan, "#00E5A0", "#FFE600", "#FAF7F2", "#585B70"];
    for (let i = 0; i < swatches.length; i++) {
      ctx.fillRect(28 + i * 16, footY + 3, 13, 8, swatches[i], 0);
    }
    const hdgStr = d.gps && d.gps.headingDeg != null ? `HDG ${Math.round(d.gps.headingDeg)}°` : "HDG --";
    const vehName = (d.device && d.device.vehicleName) ? d.device.vehicleName.toUpperCase() : "EASYCONN";
    ctx.drawText(`${vehName}  //  ${hdgStr}  //  NO.01`, 166, footY + 1, {
      size: 11,
      font: "din",
      weight: "bold",
      color: "rgba(250,247,242,0.62)",
      kern: 1
    });

    // =========================================================================
    // 6. 右侧区域：导航态展开杂志风高德小地图，非导航态完整保留右侧视觉大片
    // =========================================================================
    if (navActive && state.navMix > 0.05) {
      const navX = 610;
      const navY = 58;
      const navW = 388;
      const navH = 398;

      ctx.save();
      ctx.setAlpha(state.navMix);
      // 杂志硬朗双色边框 + 顶部热粉贴纸标签
      ctx.fillRect(navX + 6, navY + 6, navW, navH, "rgba(0,0,0,0.65)", 6);
      ctx.fillRect(navX - 2, navY - 2, navW + 4, navH + 4, "#0C0C12", 8);
      ctx.strokeRect(navX - 2, navY - 2, navW + 4, navH + 4, pink, 2, 8);
      ctx.fillRect(navX + 14, navY - 12, 118, 20, pink, 2);
      ctx.drawText("NAV // ROUTE", navX + 24, navY - 2, {
        size: 11,
        font: "din",
        weight: "heavy",
        baseline: "middle",
        color: "#FFFFFF",
        kern: 1
      });
      ctx.restore();

      ctx.drawNavViewport(navX, navY, navW, navH, {
        style: "seamless",
        accentColor: pink,
        bgColor: "#0D0C14",
        radius: 6,
        alpha: state.navMix
      });
    } else {
      // 非导航态仅在右下极角落点缀极细杂志坐标，绝不干扰人物与画面
      ctx.drawText("— 258", W - 22, H - 24, {
        size: 11,
        font: "din",
        weight: "bold",
        align: "right",
        color: "rgba(255,255,255,0.75)",
        kern: 1
      });
    }
  }
});

function drawBarcode(ctx, x, y, w, h, color) {
  const pattern = [2, 1, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 1, 2, 2, 1, 3, 1, 2];
  let total = 0;
  for (let i = 0; i < pattern.length; i++) total += pattern[i];
  const unit = w / total;
  let cx = x;
  for (let i = 0; i < pattern.length; i++) {
    const bw = pattern[i] * unit;
    if (i % 2 === 0) {
      ctx.fillRect(cx, y, Math.max(1, bw), h, color, 0);
    }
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
