// ZEEWHO Shared Telemetry Helpers (build-time inlined via `// @include shared/telemetry.js`)

const RIDE_MODE_LABELS = { eco: "经济", street: "街道", sport: "运动" };

function normalizeRideMode(raw) {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).trim();
  if (!s) return null;
  const l = s.toLowerCase();
  if (l === "eco" || s.indexOf("经济") >= 0) return "eco";
  if (l === "street" || s.indexOf("街道") >= 0) return "street";
  if (l === "sport" || s.indexOf("运动") >= 0) return "sport";
  return null;
}

function formatRideModeLabel(mode, modeLabel) {
  const key = normalizeRideMode(mode);
  if (key) return RIDE_MODE_LABELS[key];
  const fallback = normalizeRideMode(modeLabel);
  return fallback ? RIDE_MODE_LABELS[fallback] : null;
}

function parsePowerUnitMode(unitSetting) {
  const s = String(unitSetting || "");
  if (s === "kW" || s.indexOf("千瓦") >= 0) return "kw";
  if (s === "W" || s.indexOf("瓦特") >= 0) return "w";
  return "auto";
}

function resolvePowerUseKw(powerW, unitSetting, prevUseKw, opts) {
  const mode = parsePowerUnitMode(unitSetting);
  if (mode === "kw") return true;
  if (mode === "w") return false;
  const thresholdW = (opts && opts.thresholdW != null) ? opts.thresholdW : 10000;
  const hysteresisW = (opts && opts.hysteresisW != null) ? opts.hysteresisW : Math.max(0, thresholdW - 200);
  const absP = Math.abs(powerW || 0);
  return prevUseKw ? absP >= hysteresisW : absP >= thresholdW;
}

function formatPowerParts(powerW, unitSetting, opts) {
  const mode = parsePowerUnitMode(unitSetting);
  if (powerW === null || powerW === undefined || !isFinite(powerW)) {
    const unit = mode === "kw" ? "kW" : "W";
    return { num: "--", unit: unit, full: "-- " + unit };
  }
  const o = opts || {};
  const autoKwThresholdW = o.autoKwThresholdW != null ? o.autoKwThresholdW : 10000;
  const useKw = mode === "kw" || (mode === "auto" && Math.abs(powerW) >= autoKwThresholdW);
  if (useKw) {
    const highKwThresholdW = o.highKwThresholdW != null ? o.highKwThresholdW : 10000;
    const kwDecimals = o.kwDecimals != null ? o.kwDecimals : 1;
    const highKwDecimals = o.highKwDecimals != null ? o.highKwDecimals : kwDecimals;
    const decimals = Math.abs(powerW) >= highKwThresholdW ? highKwDecimals : kwDecimals;
    const num = (powerW / 1000).toFixed(decimals);
    return { num: num, unit: "kW", full: num + " kW" };
  }
  const numW = String(Math.round(powerW));
  return { num: numW, unit: "W", full: numW + " W" };
}

function resolveVdiffStatus(vdiffV, opts) {
  if (vdiffV === null || vdiffV === undefined || !isFinite(Number(vdiffV))) return null;
  const raw = Number(vdiffV);
  const mv = Math.max(0, Math.round(raw > 5 ? raw : raw * 1000));
  const text = "Δ" + mv + "mV";
  const o = opts || {};
  const t = o.thresholds || [20, 40, 70];
  const c = o.colors || ["#34EE8E", "#5CC8FF", "#FFC43D", "#FF453A"];
  if (mv <= t[0]) return { mv: mv, text: text, color: c[0], warn: false };
  if (mv <= t[1]) return { mv: mv, text: text, color: c[1], warn: false };
  if (mv <= t[2]) return { mv: mv, text: text, color: c[2], warn: false };
  return { mv: mv, text: text, color: c[3], warn: true };
}

function resolveScalePercent(rawVal, minRatio, maxRatio) {
  const n = Number(rawVal);
  if (!isFinite(n) || n <= 0) return 1.0;
  const ratio = n > 5 ? (n / 100) : n;
  return ZeewhoUtils.clamp(ratio, minRatio, maxRatio);
}

function formatCompassDirection(deg, lang) {
  const dirs = lang === "zh"
    ? ["北", "东北", "东", "东南", "南", "西南", "西", "西北"]
    : ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

function isFiniteNumber(v) {
  return v !== null && v !== undefined && v !== "" && typeof v !== "boolean" && isFinite(Number(v));
}

function firstFiniteNumber() {
  for (let i = 0; i < arguments.length; i++) {
    const v = arguments[i];
    if (isFiniteNumber(v)) return Number(v);
  }
  return null;
}

function telemetryNumber(data, key) {
  const map = data && data.telemetry;
  if (!map || typeof map !== "object") return null;
  const v = map[key];
  return isFiniteNumber(v) ? Number(v) : null;
}

function normalizeGearCode(raw) {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).trim().toUpperCase();
  return (s === "P" || s === "D" || s === "R") ? s : null;
}

function formatBrandShortTag(brandId) {
  if (!brandId) return null;
  const s = String(brandId).trim().toLowerCase();
  if (!s) return null;
  const map = {
    fardriver: "FAR",
    vesc: "VESC",
    ant: "ANT",
    jikong: "JK",
    yanyang: "YY",
    jbd: "JBD",
    xiaoha: "XH",
    lanbao: "LB",
    luxing: "LX",
    dl: "DL"
  };
  return map[s] || s.slice(0, 4).toUpperCase();
}

function resolveHardwareTelemetry(data) {
  const d = data || {};
  const spd = d.speed || {};
  const drv = d.drive || {};
  const bat = d.battery || {};
  const trip = d.trip || {};
  const tire = d.tire || {};
  const dev = d.device || {};
  const obd = d.obd && typeof d.obd === "object" ? d.obd : null;
  const ctrl = d.controller && typeof d.controller === "object" ? d.controller : null;
  const bms = d.bms && typeof d.bms === "object" ? d.bms : null;
  const imu = d.imu && typeof d.imu === "object" ? d.imu : null;
  const tMap = d.telemetry && typeof d.telemetry === "object" ? d.telemetry : {};

  const tNum = function (k) {
    const v = tMap[k];
    return isFiniteNumber(v) ? Number(v) : null;
  };

  const obdOnline = Boolean(
    obd && (obd.online || obd.motorOnline || obd.batteryOnline || obd.dashOnline || obd.rangeOnline)
  );
  const ctrlOnline = Boolean(ctrl && ctrl.online);
  const bmsOnline = Boolean(bms && bms.online);
  const imuActive = Boolean(imu && imu.active && imu.hasReading);
  const bleConnected = Boolean(dev.bleConnected);
  const anyHardware = Boolean(bleConnected || obdOnline || ctrlOnline || bmsOnline);

  const sourceTags = [];
  if (obdOnline) sourceTags.push("OBD");
  if (ctrlOnline) sourceTags.push("CTRL");
  if (bmsOnline) sourceTags.push("BMS");
  if (imuActive) sourceTags.push("IMU");

  const speedKmh = firstFiniteNumber(
    spd.source !== "none" ? spd.kmh : null,
    ctrl && ctrl.speedKmh,
    obd && obd.speedKmh,
    obd && obd.dashSpeedKmh,
    tNum("speed"),
    tNum("ctrl.speed"),
    tNum("obd.speed"),
    spd.kmh
  );
  const rpm = firstFiniteNumber(drv.rpm, ctrl && ctrl.rpm, obd && obd.rpm, tNum("ctrl.rpm"), tNum("obd.rpm"));
  const erpm = firstFiniteNumber(ctrl && ctrl.erpm);
  const throttlePct = firstFiniteNumber(
    drv.throttlePct,
    ctrl && ctrl.throttle,
    obd && obd.throttle,
    tNum("ctrl.throttle"),
    tNum("obd.throttle")
  );
  const dutyCycle = firstFiniteNumber(ctrl && ctrl.dutyCycle, tNum("ctrl.duty"));
  const phaseCurrentA = firstFiniteNumber(ctrl && ctrl.phaseCurrentA, tNum("ctrl.phaseCurrent"));
  const motorTempC = firstFiniteNumber(
    drv.motorTempC,
    ctrl && ctrl.motorTempC,
    obd && obd.motorTempC,
    tNum("ctrl.motorTemp"),
    tNum("obd.motorTemp")
  );
  const controllerTempC = firstFiniteNumber(
    drv.controllerTempC,
    ctrl && ctrl.controllerTempC,
    obd && obd.subTempC,
    tNum("ctrl.temp"),
    tNum("obd.subTemp")
  );
  const isBraking = Boolean((ctrl && ctrl.isBraking) || (tNum("ctrl.braking") != null && tNum("ctrl.braking") > 0));
  const isCruise = Boolean(drv.isCruise || (ctrl && ctrl.isCruise) || (obd && obd.isCruise));
  const gear = normalizeGearCode(drv.gear)
    || normalizeGearCode(ctrl && ctrl.driveGear)
    || normalizeGearCode(obd && obd.driveGear);
  const modeKey = normalizeRideMode(drv.mode)
    || normalizeRideMode(ctrl && ctrl.modeKey)
    || normalizeRideMode(obd && obd.driveMode)
    || normalizeRideMode(drv.modeLabel)
    || normalizeRideMode(ctrl && ctrl.modeLabel);
  const modeLabel = modeKey ? RIDE_MODE_LABELS[modeKey] : null;
  const runState = drv.runState != null
    ? drv.runState
    : (ctrl && ctrl.runState != null ? ctrl.runState : (obd && obd.runState != null ? obd.runState : null));
  const assistGear = firstFiniteNumber(obd && obd.assistGear);

  const soc = firstFiniteNumber(
    bat.soc,
    bms && bms.soc,
    obd && obd.soc,
    obd && obd.availableSoc,
    ctrl && ctrl.soc,
    tNum("soc"),
    tNum("bms.soc"),
    tNum("obd.soc"),
    tNum("ctrl.soc")
  );
  const voltage = firstFiniteNumber(
    bat.voltage,
    bms && bms.voltageV,
    obd && obd.batteryVoltageV,
    obd && obd.busVoltageV,
    ctrl && ctrl.voltageV,
    tNum("voltage"),
    tNum("bms.voltage"),
    tNum("obd.voltage"),
    tNum("ctrl.voltage")
  );
  const current = firstFiniteNumber(
    bat.current,
    bms && bms.currentA,
    obd && obd.batteryCurrentA,
    obd && obd.busCurrentA,
    ctrl && ctrl.batteryCurrentA,
    tNum("current"),
    tNum("bms.current"),
    tNum("obd.current"),
    tNum("ctrl.current")
  );
  const powerW = firstFiniteNumber(
    bat.powerW,
    bms && bms.powerW,
    obd && obd.busPowerW,
    ctrl && ctrl.powerW,
    tNum("power"),
    tNum("bms.power"),
    tNum("obd.power"),
    tNum("ctrl.power")
  );
  const tempC = firstFiniteNumber(
    bat.tempC,
    bms && bms.tempC,
    obd && obd.batteryTempC,
    tNum("bms.temp"),
    tNum("obd.batteryTemp")
  );
  const minTempC = firstFiniteNumber(bms && bms.minTempC);
  const mosTempC = firstFiniteNumber(bat.mosTempC, bms && bms.mosTempC, tNum("bms.mosTemp"));
  const vdiffV = firstFiniteNumber(bat.vdiffV, bms && bms.vdiffV, tNum("bms.vdiff"));
  const cellMaxV = firstFiniteNumber(bat.cellMaxV, bms && bms.cellMaxV, tNum("bms.cellMax"));
  const cellMinV = firstFiniteNumber(bat.cellMinV, bms && bms.cellMinV, tNum("bms.cellMin"));
  const cellCount = firstFiniteNumber(bat.cellCount, bms && bms.cellCount);
  const cells = bms && Array.isArray(bms.cells) && bms.cells.length > 0 ? bms.cells : null;
  const soh = firstFiniteNumber(bat.soh, bms && bms.soh, tNum("bms.soh"));
  const remainingAh = firstFiniteNumber(bat.remainingAh, bms && bms.remainingAh);
  const capacityAh = firstFiniteNumber(bat.capacityAh, bms && bms.capacityAh);
  const cycleCount = firstFiniteNumber(bat.cycleCount, bms && bms.cycleCount);
  const soeWh = firstFiniteNumber(obd && obd.soeWh, bat.energyWh);
  const isCharging = Boolean(bat.isCharging || (obd && obd.isCharging) || (bms && bms.stateCode === 2));
  const bmsBrand = bat.brandId || (bms && bms.brandId) || null;
  const bmsStateLabel = bms && bms.stateLabel ? String(bms.stateLabel) : null;

  const rangeKm = firstFiniteNumber(
    trip.rangeKm,
    obd && obd.rangeKm,
    ctrl && ctrl.rangeKm,
    tNum("range"),
    tNum("obd.range")
  );
  const odometerKm = firstFiniteNumber(trip.odometerKm, obd && obd.totalDistanceKm, ctrl && ctrl.odometerKm);
  const distanceKm = firstFiniteNumber(trip.distanceKm, ctrl && ctrl.tripDistanceKm);

  const frontBar = firstFiniteNumber(tire.frontBar, tNum("obd.frontTireBar"));
  const rearBar = firstFiniteNumber(tire.rearBar, tNum("obd.rearTireBar"));
  const frontTempC = firstFiniteNumber(tire.frontTempC, tNum("obd.frontTireTemp"));
  const rearTempC = firstFiniteNumber(tire.rearTempC, tNum("obd.rearTireTemp"));

  const leanDeg = firstFiniteNumber(drv.leanDeg, imu && imu.leanDeg, tNum("imu.leanDeg"));
  const leanAbsDeg = firstFiniteNumber(
    imu && imu.leanAbsDeg,
    tNum("imu.leanAbsDeg"),
    leanDeg != null ? Math.abs(leanDeg) : null
  );
  const accelG = firstFiniteNumber(imu && imu.accelG, tNum("imu.accelG"));
  const accelPeakG = firstFiniteNumber(imu && imu.accelPeakG, tNum("imu.accelPeakG"));
  const gyroDps = firstFiniteNumber(imu && imu.gyroDps, tNum("imu.gyroDps"));
  const gyroPeakDps = firstFiniteNumber(imu && imu.gyroPeakDps, tNum("imu.gyroPeakDps"));
  const tiltDeltaDeg = firstFiniteNumber(imu && imu.tiltDeltaDeg, tNum("imu.tiltDeltaDeg"));
  const tiltPeakDeg = firstFiniteNumber(imu && imu.tiltPeakDeg, tNum("imu.tiltPeakDeg"));
  const tiltHoldSec = firstFiniteNumber(imu && imu.tiltHoldSec, tNum("imu.tiltHoldSec"));
  const rawLongG = firstFiniteNumber(drv.longitudinalG);
  const longitudinalG = rawLongG != null && Math.abs(rawLongG) > 0.001
    ? rawLongG
    : (imu && isFiniteNumber(imu.accelY) ? Number(imu.accelY) / 9.81 : (rawLongG != null ? rawLongG : 0));
  const tiltWarn = Boolean(
    imuActive && tiltDeltaDeg != null && (tiltDeltaDeg >= 42 || (tiltDeltaDeg >= 34 && tiltHoldSec != null && tiltHoldSec >= 1.5))
  );

  const rawDtc = obd && obd.dtcHex ? String(obd.dtcHex).trim().toUpperCase() : null;
  const dtcHex = rawDtc && !/^0+$/.test(rawDtc) ? rawDtc : null;
  const ctrlFaultCode = ctrl && ctrl.faultCode ? String(ctrl.faultCode).trim() : null;
  const rawFaultText = (drv.faultText && String(drv.faultText).trim())
    || (ctrl && ctrl.faultDescription && String(ctrl.faultDescription).trim())
    || null;
  const isFault = Boolean(
    drv.isFault
    || (ctrl && ctrl.hasFault)
    || (tNum("ctrl.hasFault") != null && tNum("ctrl.hasFault") > 0)
    || (obd && isFiniteNumber(obd.faultByte) && Number(obd.faultByte) > 0)
    || Boolean(dtcHex)
  );
  const bmsAlarm = Boolean(
    bat.hasAlarm
    || (bms && bms.hasAlarm)
    || (tNum("bms.hasAlarm") != null && tNum("bms.hasAlarm") > 0)
  );
  const hasAlert = Boolean(isFault || bmsAlarm);
  const faultText = rawFaultText || (ctrlFaultCode ? ("故障 " + ctrlFaultCode) : (dtcHex ? ("DTC " + dtcHex) : null));
  const alertText = faultText || (isFault ? "控制器故障" : (bmsAlarm ? "BMS 告警" : (tiltWarn ? "倾角预警" : null)));

  const steeringLock = Boolean(obd && obd.steeringLock);
  const vehicleLock = Boolean(obd && obd.vehicleLock);
  const seatLock = Boolean(obd && obd.seatLock);
  const anyLock = Boolean(steeringLock || vehicleLock || seatLock);
  const lockParts = [];
  if (steeringLock) lockParts.push("龙头锁");
  if (vehicleLock) lockParts.push("整车锁");
  if (seatLock) lockParts.push("座桶锁");
  const lockText = lockParts.length > 0 ? lockParts.join("·") : null;

  return {
    obdOnline: obdOnline,
    ctrlOnline: ctrlOnline,
    bmsOnline: bmsOnline,
    imuActive: imuActive,
    bleConnected: bleConnected,
    anyHardware: anyHardware,
    sourceTags: sourceTags,
    ctrlBrand: ctrl && ctrl.brandId ? String(ctrl.brandId) : null,
    bmsBrand: bmsBrand ? String(bmsBrand) : null,

    speedKmh: speedKmh,
    rpm: rpm,
    erpm: erpm,
    throttlePct: throttlePct,
    dutyCycle: dutyCycle,
    phaseCurrentA: phaseCurrentA,
    motorTempC: motorTempC,
    controllerTempC: controllerTempC,
    isBraking: isBraking,
    isCruise: isCruise,
    gear: gear,
    modeKey: modeKey,
    modeLabel: modeLabel,
    runState: runState,
    assistGear: assistGear,

    soc: soc,
    voltage: voltage,
    current: current,
    powerW: powerW,
    tempC: tempC,
    minTempC: minTempC,
    mosTempC: mosTempC,
    vdiffV: vdiffV,
    cellMaxV: cellMaxV,
    cellMinV: cellMinV,
    cellCount: cellCount,
    cells: cells,
    soh: soh,
    remainingAh: remainingAh,
    capacityAh: capacityAh,
    cycleCount: cycleCount,
    soeWh: soeWh,
    isCharging: isCharging,
    bmsStateLabel: bmsStateLabel,

    rangeKm: rangeKm,
    odometerKm: odometerKm,
    distanceKm: distanceKm,
    frontBar: frontBar,
    rearBar: rearBar,
    frontTempC: frontTempC,
    rearTempC: rearTempC,

    leanDeg: leanDeg,
    leanAbsDeg: leanAbsDeg,
    longitudinalG: longitudinalG,
    accelG: accelG,
    accelPeakG: accelPeakG,
    gyroDps: gyroDps,
    gyroPeakDps: gyroPeakDps,
    tiltDeltaDeg: tiltDeltaDeg,
    tiltPeakDeg: tiltPeakDeg,
    tiltHoldSec: tiltHoldSec,
    tiltWarn: tiltWarn,

    isFault: isFault,
    bmsAlarm: bmsAlarm,
    hasAlert: hasAlert,
    faultText: faultText,
    dtcHex: dtcHex,
    alertText: alertText,

    steeringLock: steeringLock,
    vehicleLock: vehicleLock,
    seatLock: seatLock,
    anyLock: anyLock,
    lockText: lockText
  };
}

function enrichTelemetryFrame(data, precomputedHw) {
  const d = data || {};
  const hw = precomputedHw || resolveHardwareTelemetry(d);
  const spd = d.speed || {};
  const drv = d.drive || {};
  const bat = d.battery || {};
  const trip = d.trip || {};
  const tire = d.tire || {};
  const dev = d.device || {};

  const outSpeed = Object.assign({}, spd);
  if (hw.speedKmh != null && (outSpeed.kmh == null || outSpeed.source === "none")) {
    outSpeed.kmh = hw.speedKmh;
    if (outSpeed.source === "none" && hw.anyHardware) outSpeed.source = "vehicle";
  }

  const outDrive = Object.assign({}, drv, {
    gear: hw.gear,
    mode: hw.modeKey,
    modeLabel: hw.modeLabel,
    runState: hw.runState,
    isCruise: hw.isCruise,
    isFault: hw.isFault,
    faultText: hw.faultText,
    longitudinalG: hw.longitudinalG,
    leanDeg: hw.leanDeg,
    throttlePct: hw.throttlePct,
    rpm: hw.rpm,
    motorTempC: hw.motorTempC,
    controllerTempC: hw.controllerTempC
  });

  const outBattery = Object.assign({}, bat, {
    soc: hw.soc,
    voltage: hw.voltage,
    current: hw.current,
    powerW: hw.powerW,
    tempC: hw.tempC,
    mosTempC: hw.mosTempC,
    vdiffV: hw.vdiffV,
    cellMaxV: hw.cellMaxV,
    cellMinV: hw.cellMinV,
    cellCount: hw.cellCount,
    soh: hw.soh,
    remainingAh: hw.remainingAh,
    capacityAh: hw.capacityAh,
    cycleCount: hw.cycleCount,
    hasAlarm: hw.bmsAlarm,
    brandId: hw.bmsBrand,
    isCharging: hw.isCharging,
    energyWh: hw.soeWh != null ? hw.soeWh : bat.energyWh
  });

  const outTrip = Object.assign({}, trip, {
    rangeKm: hw.rangeKm,
    odometerKm: hw.odometerKm,
    distanceKm: hw.distanceKm != null ? hw.distanceKm : trip.distanceKm
  });

  const outTire = Object.assign({}, tire, {
    frontBar: hw.frontBar,
    rearBar: hw.rearBar,
    frontTempC: hw.frontTempC,
    rearTempC: hw.rearTempC
  });

  const outDev = Object.assign({}, dev, {
    bleConnected: hw.anyHardware
  });

  return Object.assign({}, d, {
    speed: outSpeed,
    drive: outDrive,
    battery: outBattery,
    trip: outTrip,
    tire: outTire,
    device: outDev,
    _hw: hw
  });
}

function formatHardwareSourceLabel(hw, maxTags) {
  if (!hw) return "GPS";
  const limit = maxTags != null ? maxTags : 2;
  const links = [];
  if (hw.obdOnline) links.push("OBD");
  if (hw.ctrlOnline) links.push("CTRL");
  if (hw.bmsOnline) links.push("BMS");
  if (links.length === 0) {
    if (hw.bleConnected) return hw.imuActive ? "BLE·IMU" : "BLE";
    return hw.imuActive ? "GPS·IMU" : "GPS";
  }
  return links.slice(0, limit).join("·");
}

function formatHardwareAlertText(hw, fallbackText, maxLen) {
  if (!hw) return null;
  const raw = hw.faultText
    || (hw.isFault ? (fallbackText || "控制器故障") : null)
    || (hw.bmsAlarm ? "BMS 告警" : null)
    || (hw.tiltWarn ? "倾角预警" : null);
  if (!raw) return null;
  const cap = maxLen != null ? maxLen : 14;
  return raw.length > cap ? raw.slice(0, cap - 1) + "…" : raw;
}

function formatHardwareBmsSummary(hw) {
  if (!hw) return { mosText: null, sohText: null, cellText: null, ahText: null, brief: null };
  const mosText = hw.mosTempC != null ? ("MOS " + Math.round(hw.mosTempC) + "°") : null;
  const sohText = hw.soh != null ? ("SOH " + Math.round(hw.soh) + "%") : null;
  const cellText = (hw.cellMaxV != null && hw.cellMinV != null)
    ? (hw.cellMaxV.toFixed(2) + "/" + hw.cellMinV.toFixed(2) + "V")
    : null;
  const ahText = hw.remainingAh != null
    ? (hw.remainingAh.toFixed(1) + (hw.capacityAh != null ? "/" + Math.round(hw.capacityAh) : "") + "Ah")
    : null;
  const parts = [];
  if (mosText) parts.push(mosText);
  if (sohText) parts.push(sohText);
  else if (ahText) parts.push(ahText);
  else if (cellText) parts.push(cellText);
  return {
    mosText: mosText,
    sohText: sohText,
    cellText: cellText,
    ahText: ahText,
    brief: parts.length > 0 ? parts.join(" · ") : null
  };
}

function formatHardwareImuSummary(hw) {
  if (!hw) return { active: false, leanText: "--°", leanDirText: "--°", gText: "--G", peakGText: null, gyroText: null };
  const hasLean = hw.leanDeg != null;
  const roundedLean = hasLean ? Math.round(hw.leanDeg) : 0;
  const absLean = hasLean ? Math.abs(roundedLean) : 0;
  const leanDirText = !hasLean
    ? "--°"
    : (absLean < 1 ? "0°" : ((roundedLean > 0 ? "R" : "L") + absLean + "°"));
  const gVal = hw.accelG != null ? hw.accelG : Math.abs(hw.longitudinalG || 0);
  const gText = (hw.accelG != null || hw.imuActive) ? (gVal.toFixed(2) + "G") : "--G";
  const peakGText = hw.accelPeakG != null ? (hw.accelPeakG.toFixed(2) + "G") : null;
  const gyroText = hw.gyroDps != null ? (Math.round(hw.gyroDps) + "°/s") : null;
  return {
    active: Boolean(hw.imuActive || hasLean),
    leanText: hasLean ? (absLean + "°") : "--°",
    leanDirText: leanDirText,
    gText: gText,
    peakGText: peakGText,
    gyroText: gyroText
  };
}

function formatHardwareCtrlSummary(hw) {
  if (!hw) return { throttleText: null, phaseText: null, dutyText: null, rpmText: null, brief: null };
  const throttleText = hw.throttlePct != null ? ("THR " + Math.round(hw.throttlePct) + "%") : null;
  const phaseText = hw.phaseCurrentA != null ? ("相流 " + Math.round(hw.phaseCurrentA) + "A") : null;
  const dutyText = hw.dutyCycle != null ? ("PWM " + Math.round(hw.dutyCycle) + "%") : null;
  const rpmText = hw.rpm != null ? (Math.round(hw.rpm) + " RPM") : null;
  const parts = [];
  if (phaseText) parts.push(phaseText);
  else if (throttleText) parts.push(throttleText);
  if (dutyText) parts.push(dutyText);
  return {
    throttleText: throttleText,
    phaseText: phaseText,
    dutyText: dutyText,
    rpmText: rpmText,
    brief: parts.length > 0 ? parts.join(" · ") : null
  };
}
