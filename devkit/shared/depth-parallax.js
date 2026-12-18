// 公共模块：2.5D 六轴陀螺仪视差、Typography Interweaving 文字穿插与全工况状态音效调度
// 供具备「人物 × 数据 × 景深」架构的主题通过 `// @include shared/depth-parallax.js` 复用。
// 注意：依赖 `shared/telemetry.js`（isFiniteNumber）、`shared/color.js`（rgba）与
// `shared/speed-battery-fill.js`（resolveSpeedBatteryFill / drawSpeedBatteryText）。

function stepParallaxSpring(pos, vel, target, stiffness, damping, dt) {
  const safeDt = ZeewhoUtils.clamp(Number(dt) || 0.016, 0.001, 0.04);
  const p = Number(pos) || 0;
  const v = Number(vel) || 0;
  const t = Number(target) || 0;
  const force = (t - p) * stiffness - v * damping;
  const nextVel = v + force * safeDt;
  const nextPos = p + nextVel * safeDt;
  return [nextPos, nextVel];
}

function updateGyroParallax(state, data, longG, dt, opts) {
  const o = opts || {};
  const d = data || {};
  const imu = d.imu && d.imu.active ? d.imu : null;

  const leanDeg = isFiniteNumber(d.drive && d.drive.leanDeg)
    ? Number(d.drive.leanDeg)
    : (imu && isFiniteNumber(imu.leanDeg) ? Number(imu.leanDeg) : 0);
  const rawRollDeg = imu && isFiniteNumber(imu.rollDeg)
    ? Number(imu.rollDeg)
    : (isFiniteNumber(d.telemetry && d.telemetry["imu.rollDeg"]) ? Number(d.telemetry["imu.rollDeg"]) : null);
  const speedKmh = isFiniteNumber(d.speed && d.speed.kmh) ? Math.max(0, Number(d.speed.kmh)) : 0;
  // 静止/低速歪手机优先保持重力横滚角 rollDeg，骑行起来（>= 10 km/h）平滑融合到压弯倾角 leanDeg！
  const speedBlend = ZeewhoUtils.clamp((speedKmh - 6) / 8, 0, 1);
  const effectiveRollDeg = rawRollDeg != null
    ? (Math.abs(leanDeg) >= 0.5 ? ZeewhoUtils.lerp(rawRollDeg, leanDeg, speedBlend) : rawRollDeg)
    : leanDeg;

  const pitchDeg = imu && isFiniteNumber(imu.pitchDeg)
    ? Number(imu.pitchDeg)
    : (isFiniteNumber(d.telemetry && d.telemetry["imu.pitchDeg"]) ? Number(d.telemetry["imu.pitchDeg"]) : 0);
  const gyroX = imu && isFiniteNumber(imu.gyroX) ? Number(imu.gyroX) : 0;
  const gyroY = imu && isFiniteNumber(imu.gyroY) ? Number(imu.gyroY) : 0;
  const gyroZ = imu && isFiniteNumber(imu.gyroZ) ? Number(imu.gyroZ) : 0;
  const accelX = imu && isFiniteNumber(imu.accelX) ? Number(imu.accelX) : 0;
  const gLong = isFiniteNumber(longG) ? Number(longG) : 0;

  const maxX = o.maxX != null ? Number(o.maxX) : 1.15;
  const maxY = o.maxY != null ? Number(o.maxY) : 1.10;
  const targetX = ZeewhoUtils.clamp(
    (effectiveRollDeg / (o.leanDiv || 26)) + (gyroY / 110) + (gyroZ / 150) + (accelX / 10.0),
    -maxX,
    maxX
  );
  const targetY = ZeewhoUtils.clamp(
    (pitchDeg / (o.pitchDiv || 22)) + (gyroX / 110) + (gLong * (o.longGWeight != null ? o.longGWeight : 0.68)),
    -maxY,
    maxY
  );

  const sx = stepParallaxSpring(state._dpParaX || 0, state._dpParaVx || 0, targetX, o.stiffnessX || 82, o.dampingX || 11.0, dt);
  const sy = stepParallaxSpring(state._dpParaY || 0, state._dpParaVy || 0, targetY, o.stiffnessY || 76, o.dampingY || 11.0, dt);
  state._dpParaX = sx[0];
  state._dpParaVx = sx[1];
  state._dpParaY = sy[0];
  state._dpParaVy = sy[1];

  const paraX = sx[0];
  const paraY = sy[0];

  return {
    paraX: paraX,
    paraY: paraY,
    leanDeg: effectiveRollDeg,
    rollDeg: rawRollDeg != null ? rawRollDeg : leanDeg,
    pitchDeg: pitchDeg,
    // zDepth < 0 为背景平面（反向滑移），zDepth > 0 为前景平面（正向滑移）
    offset: function (zDepth, u, depthScale) {
      const ds = (depthScale != null ? Number(depthScale) : 1) * (u != null ? Number(u) : 1);
      return {
        x: paraX * 22 * zDepth * ds,
        y: paraY * 13 * zDepth * ds
      };
    },
    // 返回 2.5D 透视微缩因子与横滚角度
    subjectTransform: function (depthScale) {
      const ds = depthScale != null ? Number(depthScale) : 1;
      return {
        rotationDeg: paraX * 5.8 * ds,
        scaleX: 1 - Math.abs(paraX) * 0.032 * ds,
        scaleY: 1 - Math.abs(paraY) * 0.024 * ds
      };
    }
  };
}

function drawInterwovenEditorialWord(ctx, opts) {
  const o = opts || {};
  const text = String(o.text || "");
  if (!text) return;
  const u = o.u || 1;
  const depthScale = o.depthScale != null ? o.depthScale : 1;
  const paraX = o.paraX || 0;
  const paraY = o.paraY || 0;
  const tx = (o.cx || 0) - paraX * 26 * u * depthScale;
  const ty = (o.cy || 0) - paraY * 16 * u * depthScale;
  const size = o.size || 72 * u;
  const skew = ZeewhoUtils.clamp(-paraX * 0.06, -0.09, 0.09);

  ctx.drawText(text, tx, ty, {
    size: size,
    font: o.font || "din",
    weight: "heavy",
    align: "center",
    baseline: "middle",
    skew: skew,
    color: o.fillColor || "rgba(255, 255, 255, 0.04)",
    strokeColor: o.strokeColor || "rgba(255, 255, 255, 0.18)",
    strokeWidth: Math.max(1.0, (o.strokeWidth || 1.4) * u),
    maxWidth: o.maxWidth,
    skipBatteryFill: true
  });

  if (o.subText) {
    ctx.drawText(String(o.subText), tx - paraX * 6 * u * depthScale, ty + size * 0.56, {
      size: Math.max(9.5, 11 * u),
      font: o.font || "din",
      weight: "bold",
      align: "center",
      baseline: "middle",
      color: o.subColor || "rgba(255, 255, 255, 0.34)",
      skipBatteryFill: true
    });
  }
}

function drawInterwovenSpeedBack(ctx, opts) {
  const o = opts || {};
  const u = o.u || 1;
  const depthScale = o.depthScale != null ? o.depthScale : 1;
  const paraX = o.paraX || 0;
  const paraY = o.paraY || 0;
  const sx = (o.cx || 0) - paraX * 22 * u * depthScale;
  const sy = (o.y || 0) - paraY * 14 * u * depthScale;
  const size = o.size || 180 * u;
  const skew = ZeewhoUtils.clamp(-paraX * 0.055, -0.08, 0.08);
  const speedStr = String(o.speedStr || "--");

  if (o.glowRgb) {
    ctx.drawRadialGlow(sx, sy, size * 0.96, rgba(o.glowRgb, o.glowAlpha != null ? o.glowAlpha : 0.16), "rgba(0,0,0,0)");
  }
  if (o.shadowColor) {
    ctx.drawText(speedStr, sx - paraX * 3.5 * u, sy + 5 * u - paraY * 2.5 * u, {
      size: size,
      font: "din",
      weight: "heavy",
      align: "center",
      baseline: "middle",
      monoDigits: true,
      skew: skew,
      color: o.shadowColor,
      skipBatteryFill: true
    });
  }

  const batFillSpec = resolveSpeedBatteryFill(o.rawData, o.fillColor || "#FF72B6", { soc: o.soc });
  drawSpeedBatteryText(ctx, speedStr, sx, sy, {
    size: size,
    font: "din",
    weight: "heavy",
    align: "center",
    baseline: "middle",
    monoDigits: true,
    skew: skew,
    color: o.baseColor || "#FFFDF9",
    strokeColor: o.strokeColor || "rgba(255, 255, 255, 0.45)",
    strokeWidth: Math.max(1.5, 2.2 * u)
  }, batFillSpec, {
    glyphHeightRatio: o.glyphHeightRatio != null ? o.glyphHeightRatio : 0.74
  });

  return { x: sx, y: sy, skew: skew };
}

function drawInterwovenSpeedFrontContour(ctx, opts) {
  const o = opts || {};
  const u = o.u || 1;
  const depthScale = o.depthScale != null ? o.depthScale : 1;
  const paraX = o.paraX || 0;
  const paraY = o.paraY || 0;
  const size = o.size || 180 * u;
  const sx = (o.cx || 0) - paraX * 19 * u * depthScale;
  const sy = (o.y || 0) - paraY * 12 * u * depthScale;
  const skew = ZeewhoUtils.clamp(-paraX * 0.055, -0.08, 0.08);
  const clipTop = o.clipTop != null ? o.clipTop : (sy - size * 0.1);
  const clipBot = o.clipBot != null ? o.clipBot : (sy + size * 0.55);
  const clipH = Math.max(12 * u, clipBot - clipTop);

  ctx.save();
  ctx.clipRect((o.cx || 0) - size * 1.4, clipTop, size * 2.8, clipH, 0);
  ctx.drawText(String(o.speedStr || "--"), sx, sy, {
    size: size,
    font: "din",
    weight: "heavy",
    align: "center",
    baseline: "middle",
    monoDigits: true,
    skew: skew,
    color: "rgba(255, 255, 255, 0)",
    strokeColor: o.strokeColor || "rgba(255, 248, 232, 0.36)",
    strokeWidth: Math.max(1.1, (o.strokeWidth || 1.4) * u),
    skipBatteryFill: true
  });
  ctx.restore();
}

function dispatchThemeStateSounds(ctx, state, snap, volume, keyMap) {
  if (!ctx || typeof ctx.playSound !== "function") return;
  const vol = ZeewhoUtils.clamp(Number(volume), 0, 1);
  const k = Object.assign({
    startup: "startup",
    fault: "fault_alert",
    lowBattery: "low_battery",
    boost: "boost_wings",
    regen: "regen",
    brake: "brake",
    park: "park",
    gearDrive: "gear_drive",
    modeShift: "mode_shift",
    navTurn: "nav_turn"
  }, keyMap || {});

  const s = snap || {};
  const surgeHot = Boolean(s.boostHot);

  if (!state._sfxBooted) {
    state._sfxBooted = true;
    state._sfxPrevGear = s.gear;
    state._sfxPrevMode = s.modeKey;
    state._sfxPrevPark = Boolean(s.isPark);
    state._sfxPrevBoost = surgeHot;
    state._sfxPrevRegen = Boolean(s.isRegen);
    state._sfxPrevBrake = Boolean(s.isBraking);
    state._sfxPrevLowSoc = Boolean(s.isLowSoc);
    state._sfxPrevFault = Boolean(s.isFault);
    state._sfxPrevNav = Boolean(s.navActive);
    state._sfxPrevGreen = Boolean(s.greenLight);
    state._sfxPrevNavCue = s.navCueKey || "";
    if (vol > 0.01 && k.startup) {
      ctx.playSound(k.startup, { volume: vol * 0.78, cooldownMs: 3000, interrupt: false });
    }
    return;
  }

  if (vol > 0.01) {
    if (s.isFault && !state._sfxPrevFault && k.fault) {
      ctx.playSound(k.fault, { volume: vol * 0.95, cooldownMs: 4200, interrupt: true });
    } else if (s.isLowSoc && !state._sfxPrevLowSoc && k.lowBattery) {
      ctx.playSound(k.lowBattery, { volume: vol * 0.85, cooldownMs: 8000, interrupt: false });
    } else if (surgeHot && !state._sfxPrevBoost && k.boost) {
      ctx.playSound(k.boost, { volume: vol * 1.0, cooldownMs: 2200, interrupt: true });
    } else if (s.isRegen && !state._sfxPrevRegen && k.regen) {
      ctx.playSound(k.regen, { volume: vol * 0.82, cooldownMs: 2200, interrupt: true });
    } else if (s.isBraking && !state._sfxPrevBrake && (Number(s.rawSpeed) || 0) > 8 && k.brake) {
      ctx.playSound(k.brake, { volume: vol * 0.78, cooldownMs: 1600, interrupt: false });
    } else if (((s.gear === "P" && state._sfxPrevGear !== "P") || (s.isPark && !state._sfxPrevPark)) && k.park) {
      ctx.playSound(k.park, { volume: vol * 0.76, cooldownMs: 1200, interrupt: false });
    } else if ((s.gear === "D" || s.gear === "R") && s.gear !== state._sfxPrevGear && k.gearDrive) {
      ctx.playSound(k.gearDrive, { volume: vol * 0.82, cooldownMs: 900, interrupt: false });
    } else if (s.modeKey && s.modeKey !== state._sfxPrevMode && k.modeShift) {
      ctx.playSound(k.modeShift, { volume: vol * 0.78, cooldownMs: 700, interrupt: false });
    } else if (
      k.navTurn && (
        (s.navActive && !state._sfxPrevNav) ||
        (s.navActive && s.greenLight && !state._sfxPrevGreen) ||
        (s.navActive && s.navCueKey && s.navCueKey !== state._sfxPrevNavCue)
      )
    ) {
      ctx.playSound(k.navTurn, { volume: vol * 0.80, cooldownMs: 1800, interrupt: false });
    }
  }

  state._sfxPrevGear = s.gear;
  state._sfxPrevMode = s.modeKey;
  state._sfxPrevPark = Boolean(s.isPark);
  state._sfxPrevBoost = surgeHot;
  state._sfxPrevRegen = Boolean(s.isRegen);
  state._sfxPrevBrake = Boolean(s.isBraking);
  state._sfxPrevLowSoc = Boolean(s.isLowSoc);
  state._sfxPrevFault = Boolean(s.isFault);
  state._sfxPrevNav = Boolean(s.navActive);
  state._sfxPrevGreen = Boolean(s.greenLight);
  state._sfxPrevNavCue = s.navCueKey || "";
}
