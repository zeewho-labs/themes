/// <reference path="../../devkit/types/zeewho-theme.d.ts" />
// @include shared/layout-fallback.js
// @include shared/telemetry.js
// @include shared/color.js
// @include shared/speed-battery-fill.js

// EVA-01 · 初号机座舱 (com.zeewho.style.eva-01) — Round 6 VisionOS Frosted Glass × 4-Layer Cinema DoF
// Spatial skeleton: Monumental Cross-Screen Hero Behind × Real-Time Optical Frosted Glass & Frameless 3D Speed In Front:
//   Z0 (0.22x): Diagonal Hangar Volumetric God-Rays + 10 Aperture Bokeh Discs + Stencil + A.T. Field Ring
//   Z1 (0.65x): Monumental Cross-Screen Hero (62%–78% W) + Live2D Breathing/Blink/Plasma Arcs + Peripheral Shallow DoF
//   Z2 (1.28x): Frameless 3D Floating Giant Speed + V-Ladder + SYNC + VisionOS Real-Time Frosted-Glass Refraction Tiles
//               (clipPath + synced *_dof.png 1.018x lens refraction + sapphire frost + Fresnel sheen + cast shadows)
//   Z3 (1.75x): Ultra-Near Foreground Cinema Bokeh Motes + Subtle Top Anamorphic Lens Wisps

const EVA_STAGE_ASSETS = {
  hero: {
    key: "hero",
    path: "assets/eva01_hero.png",
    dofPath: "assets/eva01_hero_dof.png",
    blinkPath: null,
    blinkRect: null,
    isPilot: false,
    aspect: 680 / 860,
    anchorX: 0.493,
    anchorY: 0.940,
    headTopFrac: 0.042,
    depthScale: 1.54,
    centerBiasX: 0.498,
    navAnchorX: 0.465,
    navAnchorY: 0.350,
    navZoom: 1.48,
    unitCode: "UNIT-01",
    bgNum: "01",
    kanji: ["初", "号", "機"],
    callsign: "初号觉醒 // EVA-01",
    pedestalTag: "EVANGELION // TEST TYPE-01",
    eyes: [[0.401, 0.244], [0.464, 0.228]],
    mouthGlow: null,
    chestCore: [0.450, 0.527],
    chestCoreRgb: [171, 255, 54],
    pylonTips: [[0.245, 0.175], [0.745, 0.115]],
    hairClips: null,
    collarNodes: null,
    pupilHighlights: null,
    eyeGlow: true
  },
  berserk: {
    key: "berserk",
    path: "assets/eva01_berserk.png",
    dofPath: "assets/eva01_berserk_dof.png",
    blinkPath: null,
    blinkRect: null,
    isPilot: false,
    aspect: 680 / 860,
    anchorX: 0.496,
    anchorY: 0.920,
    headTopFrac: 0.032,
    depthScale: 1.54,
    centerBiasX: 0.500,
    navAnchorX: 0.465,
    navAnchorY: 0.355,
    navZoom: 1.48,
    unitCode: "UNIT-01",
    bgNum: "01",
    kanji: ["初", "号", "機"],
    callsign: "暴走觉醒 // BERSERK",
    pedestalTag: "EVA-01 // AWAKENED BERSERK",
    eyes: [[0.442, 0.251]],
    mouthGlow: [0.437, 0.285],
    chestCore: [0.398, 0.537],
    chestCoreRgb: [255, 118, 36],
    pylonTips: [[0.195, 0.175], [0.715, 0.125]],
    hairClips: null,
    collarNodes: null,
    pupilHighlights: null,
    eyeGlow: true
  },
  shinji: {
    key: "shinji",
    path: "assets/pilot_shinji.png",
    dofPath: "assets/pilot_shinji_dof.png",
    blinkPath: "assets/blink_shinji.png",
    blinkRect: [0.36176, 0.35000, 0.26912, 0.05000],
    isPilot: true,
    aspect: 680 / 860,
    anchorX: 0.502,
    anchorY: 0.940,
    headTopFrac: 0.105,
    depthScale: 1.50,
    centerBiasX: 0.508,
    navAnchorX: 0.500,
    navAnchorY: 0.390,
    navZoom: 1.44,
    unitCode: "UNIT-01",
    bgNum: "01",
    kanji: ["第", "3", "適", "格", "者"],
    callsign: "LCL 巡航 // PILOT-01",
    pedestalTag: "THIRD CHILD // ENTRY PLUG-01",
    eyes: null,
    mouthGlow: null,
    chestCore: [0.5031, 0.7394],
    chestCoreRgb: [46, 230, 184],
    pylonTips: null,
    hairClips: [[0.3458, 0.2456], [0.6397, 0.2452]],
    hairClipRgb: [171, 255, 54],
    collarNodes: [[0.4364, 0.5866], [0.5693, 0.5868], [0.5077, 0.8343]],
    collarRgb: [171, 255, 54],
    pupilHighlights: [[0.4309, 0.3674], [0.5765, 0.3663]],
    eyeGlow: false
  },
  asuka: {
    key: "asuka",
    path: "assets/pilot_asuka.png",
    dofPath: "assets/pilot_asuka_dof.png",
    blinkPath: "assets/blink_asuka.png",
    blinkRect: [0.36765, 0.42791, 0.28235, 0.05349],
    isPilot: true,
    aspect: 680 / 860,
    anchorX: 0.500,
    anchorY: 0.920,
    headTopFrac: 0.244,
    depthScale: 1.62,
    centerBiasX: 0.514,
    navAnchorX: 0.502,
    navAnchorY: 0.505,
    navZoom: 1.54,
    unitCode: "UNIT-02",
    bgNum: "02",
    kanji: ["第", "2", "適", "格", "者"],
    callsign: "赤红冲击 // PILOT-02",
    pedestalTag: "SECOND CHILD // ENTRY PLUG-02",
    eyes: null,
    mouthGlow: null,
    chestCore: [0.5674, 0.7969],
    chestCoreRgb: [255, 168, 36],
    pylonTips: null,
    hairClips: [[0.3300, 0.3102], [0.6854, 0.3048]],
    hairClipRgb: [255, 92, 54],
    collarNodes: [[0.4699, 0.6400], [0.5615, 0.6603], [0.4520, 0.7129], [0.6097, 0.7283]],
    collarRgb: [255, 174, 42],
    pupilHighlights: [[0.4471, 0.4488], [0.5897, 0.4488]],
    eyeGlow: false
  },
  rei: {
    key: "rei",
    path: "assets/pilot_rei.png",
    dofPath: "assets/pilot_rei_dof.png",
    blinkPath: "assets/blink_rei.png",
    blinkRect: [0.34118, 0.34302, 0.32059, 0.07326],
    isPilot: true,
    aspect: 680 / 860,
    anchorX: 0.500,
    anchorY: 0.935,
    headTopFrac: 0.135,
    depthScale: 1.53,
    centerBiasX: 0.508,
    navAnchorX: 0.500,
    navAnchorY: 0.420,
    navZoom: 1.46,
    unitCode: "UNIT-00",
    bgNum: "00",
    kanji: ["第", "1", "適", "格", "者"],
    callsign: "零号静谧 // PILOT-00",
    pedestalTag: "FIRST CHILD // ENTRY PLUG-00",
    eyes: null,
    mouthGlow: null,
    chestCore: [0.5741, 0.7571],
    chestCoreRgb: [69, 217, 255],
    pylonTips: null,
    hairClips: [[0.3189, 0.2621], [0.6422, 0.2421]],
    hairClipRgb: [168, 238, 255],
    collarNodes: [[0.4504, 0.6108], [0.5994, 0.6256], [0.5959, 0.8690]],
    collarRgb: [69, 217, 255],
    pupilHighlights: [[0.4147, 0.3814], [0.6015, 0.3628]],
    eyeGlow: false
  }
};

const EVA_SUBJECT_ORDER = ["hero", "berserk", "shinji", "asuka", "rei"];

const EVA_PALETTES = {
  street: {
    key: "street",
    zh: "街道",
    en: "STREET",
    code: "EVA-01",
    purple: "#8C58FF",
    purpleRgb: [140, 88, 255],
    brightPurple: "#C6A4FF",
    brightPurpleRgb: [198, 164, 255],
    neon: "#ABFF36",
    neonRgb: [171, 255, 54],
    neonHot: "#EEFFD6",
    eyeRgb: [255, 178, 46],
    redline: "#FF6A1A",
    redlineRgb: [255, 106, 26],
    bgTopRgb: [12, 7, 27],
    lipStops: ["#120826", "#3D1D78", "#7440C8", "#A472FA", "#180C30"]
  },
  sport: {
    key: "sport",
    zh: "运动",
    en: "SPORT",
    code: "BERSERK",
    purple: "#A34BFF",
    purpleRgb: [163, 75, 255],
    brightPurple: "#D9ACFF",
    brightPurpleRgb: [217, 172, 255],
    neon: "#BAFF1A",
    neonRgb: [186, 255, 26],
    neonHot: "#F6FFCC",
    eyeRgb: [255, 198, 46],
    redline: "#FF441F",
    redlineRgb: [255, 68, 31],
    bgTopRgb: [18, 6, 30],
    lipStops: ["#18082E", "#521E99", "#9142EB", "#C27CFF", "#1E0A38"]
  },
  eco: {
    key: "eco",
    zh: "经济",
    en: "ECO",
    code: "PILOT-01",
    purple: "#6456B0",
    purpleRgb: [100, 86, 176],
    brightPurple: "#A398E6",
    brightPurpleRgb: [163, 152, 230],
    neon: "#2EE6B8",
    neonRgb: [46, 230, 184],
    neonHot: "#DCFFF5",
    eyeRgb: [72, 240, 200],
    redline: "#F0A43A",
    redlineRgb: [240, 164, 58],
    bgTopRgb: [8, 11, 25],
    lipStops: ["#0C0B1F", "#282558", "#4D4592", "#7C74C4", "#121028"]
  },
  asuka: {
    key: "asuka",
    zh: "二号机",
    en: "UNIT-02",
    code: "PILOT-02",
    purple: "#E83834",
    purpleRgb: [232, 56, 52],
    brightPurple: "#FF8A7A",
    brightPurpleRgb: [255, 138, 122],
    neon: "#FFAA24",
    neonRgb: [255, 170, 36],
    neonHot: "#FFF2CC",
    eyeRgb: [255, 212, 68],
    redline: "#FF2A2A",
    redlineRgb: [255, 42, 42],
    bgTopRgb: [24, 6, 11],
    lipStops: ["#1E060A", "#68141A", "#B8282A", "#F25838", "#24080C"]
  },
  rei: {
    key: "rei",
    zh: "零号机",
    en: "UNIT-00",
    code: "PILOT-00",
    purple: "#32A8E8",
    purpleRgb: [50, 168, 232],
    brightPurple: "#A8EEFF",
    brightPurpleRgb: [168, 238, 255],
    neon: "#45D9FF",
    neonRgb: [69, 217, 255],
    neonHot: "#E4FAFF",
    eyeRgb: [255, 112, 136],
    redline: "#FF7048",
    redlineRgb: [255, 112, 72],
    bgTopRgb: [6, 14, 28],
    lipStops: ["#071022", "#173C68", "#2E78B8", "#6AC8F8", "#0A162C"]
  },
  amberOverride: {
    key: "sport",
    zh: "运动",
    en: "SPORT",
    code: "A.T.MAX",
    purple: "#9646F0",
    purpleRgb: [150, 70, 240],
    brightPurple: "#D29EFF",
    brightPurpleRgb: [210, 158, 255],
    neon: "#FFA424",
    neonRgb: [255, 164, 36],
    neonHot: "#FFF0CE",
    eyeRgb: [255, 212, 72],
    redline: "#FF3824",
    redlineRgb: [255, 56, 36],
    bgTopRgb: [22, 9, 28],
    lipStops: ["#1E0A28", "#5E1F82", "#A345C8", "#FF9E27", "#200C2E"]
  },
  berserkAwaken: {
    key: "sport",
    zh: "运动",
    en: "SPORT",
    code: "BERSERK",
    purple: "#AC42FF",
    purpleRgb: [172, 66, 255],
    brightPurple: "#E0ACFF",
    brightPurpleRgb: [224, 172, 255],
    neon: "#FFA824",
    neonRgb: [255, 168, 36],
    neonHot: "#FFF2CE",
    eyeRgb: [255, 212, 68],
    redline: "#FF3420",
    redlineRgb: [255, 52, 32],
    bgTopRgb: [24, 8, 30],
    lipStops: ["#1E0A28", "#5E1F88", "#A844DC", "#FFA228", "#220B32"]
  }
};

const EVA_REGEN_RGB = [28, 224, 160];
const EVA_REGEN_HEX = "#1CE0A0";
const EVA_ALERT_RGB = [255, 44, 58];
const EVA_ALERT_HEX = "#FF2C3A";
const EVA_AMBER_RGB = [255, 158, 39];
const EVA_AMBER_HEX = "#FF9E27";
const EVA_CRUISE_HEX = "#40C8FF";

ZeewhoTheme.register({
  onInit(env, state) {
    state.env = env || { width: 1024, height: 600, pixelWidth: 1024, pixelHeight: 600 };
    if (!state.inited) {
      state.smoothSpeed = 0;
      state.smoothSpeedVel = 0;
      state.smoothPower = 0;
      state.smoothPowerVel = 0;
      state.smoothSoc = 0;
      state.smoothSync = 76.0;
      state.smoothLean = 0;
      state.smoothG = 0;
      state.navMix = 0;
      state.berserkMix = 0;
      state.autoBerserkMix = 0;
      state.autoBerserkLabelOn = false;
      state.mixHero = 1;
      state.mixBerserk = 0;
      state.mixShinji = 0;
      state.mixAsuka = 0;
      state.mixRei = 0;
      state.breathPhase = 0;
      state.switchScan = 0;
      state.lastSubjectKey = "hero";
      state.purR = 140;
      state.purG = 88;
      state.purB = 255;
      state.neoR = 171;
      state.neoG = 255;
      state.neoB = 54;
      state.eyeR = 255;
      state.eyeG = 178;
      state.eyeB = 46;
      state.bgTopR = 12;
      state.bgTopG = 7;
      state.bgTopB = 27;
      state.speedDisplayInt = 0;
      state.powerUseKw = false;
      state.powerHistory = [];
      state.histTimer = 0;
      state.peakHoldW = 0;
      state.warmedAssets = false;
    }
  },

  onRender(ctx, d, state) {
    const hw = resolveHardwareTelemetry(d);
    d = enrichTelemetryFrame(d, hw);

    const L = resolveLayoutAPI();
    const m = L.metrics(d, state, { refW: 1024, refH: 600 });
    const safe = m.safe;
    const W = safe.w;
    const H = safe.h;
    const u = m.u;
    const aspect = W / Math.max(1, H);
    const isUltraWide = aspect >= 2.28;
    const isWide = aspect >= 1.95 && aspect < 2.28;
    const isCompact = aspect < 1.70;

    // Frame-0 silent preload of all 5 hero PNGs + 5 premultiplied optical DoF PNGs + 3 pilot blink PNGs
    if (!state.warmedAssets) {
      for (let i = 0; i < EVA_SUBJECT_ORDER.length; i++) {
        const asset = EVA_STAGE_ASSETS[EVA_SUBJECT_ORDER[i]];
        if (asset && asset.path) ctx.drawImage(asset.path, -2, -2, 1, 1, { alpha: 0 });
        if (asset && asset.dofPath) ctx.drawImage(asset.dofPath, -2, -2, 1, 1, { alpha: 0 });
        if (asset && asset.blinkPath) ctx.drawImage(asset.blinkPath, -2, -2, 1, 1, { alpha: 0 });
      }
      state.warmedAssets = true;
    }

    const settings = (d && d.settings) || {};
    const rideModeSet = String(settings.rideMode || "车辆同步");
    const stageSubjectSet = String(settings.stageSubject || "模式联动");
    const accentSchemeSet = String(settings.accentScheme || "模式联动");
    const powerUnitSet = String(settings.powerUnit || "自适应");
    const redlinePct = ZeewhoUtils.clamp(
      settings.redlinePct != null && isFinite(Number(settings.redlinePct)) ? Number(settings.redlinePct) : 85,
      65,
      95
    );
    const showLeadingZeros = settings.showLeadingZeros !== false;
    const showSyncScope = settings.showSyncScope !== false;
    const showTirePressure = settings.showTirePressure !== false;
    const showStatusBars = settings.showStatusBars !== false;
    const speedFontScale = resolveScalePercent(settings.speedFontScale, 0.75, 1.35);
    const barFontScale = resolveScalePercent(settings.barFontScale, 0.80, 1.30);

    const dt = ZeewhoUtils.clamp((d.time && d.time.dt) || 0.016, 0.001, 0.25);
    const now = (d.time && d.time.nowSec) || 0;

    // Strict null-safe telemetry extraction
    const dev = d.device || {};
    const bleOn = Boolean(dev.bleConnected);
    const navActive = Boolean(d.nav && d.nav.active);

    const spd = d.speed || {};
    const hasSpeed = spd.kmh != null && isFinite(Number(spd.kmh)) && spd.source !== "none";
    const rawSpeed = hasSpeed ? Math.max(0, Number(spd.kmh)) : 0;
    const scaleMax = Math.max(40, Number(spd.maxScaleKmh) || 100);

    const bat = d.battery || {};
    const hasSoc = bat.soc != null && isFinite(Number(bat.soc));
    const rawSoc = hasSoc ? ZeewhoUtils.clamp(Number(bat.soc), 0, 100) : 0;
    const hasPower = bat.powerW != null && isFinite(Number(bat.powerW));
    const rawPower = hasPower ? Number(bat.powerW) : 0;
    const hasVolt = bat.voltage != null && isFinite(Number(bat.voltage));
    const isCharging = Boolean(bat.isCharging);

    const drv = d.drive || {};
    const rawGear = drv.gear != null ? String(drv.gear).trim().toUpperCase() : null;
    const validGear = (rawGear === "P" || rawGear === "D" || rawGear === "R") ? rawGear : null;
    const isPark = Boolean(bleOn && validGear === "P" && rawSpeed < 0.5);
    const isParkHold = Boolean(isPark || validGear === "P");
    const isCruise = Boolean(drv.isCruise);
    const isFault = Boolean(drv.isFault);
    const rawLean = drv.leanDeg != null && isFinite(Number(drv.leanDeg)) ? Number(drv.leanDeg) : 0;
    const rawG = drv.longitudinalG != null && isFinite(Number(drv.longitudinalG)) ? Number(drv.longitudinalG) : 0;

    // Pre-step smoothSpeed & smoothPower so speed-driven berserk awakening responds smoothly in lockstep
    if (!state.inited) {
      state.smoothSpeed = rawSpeed;
      state.smoothSpeedVel = 0;
      state.smoothPower = rawPower;
      state.smoothPowerVel = 0;
    } else {
      const spStep = stepEvaSpring(state.smoothSpeed, state.smoothSpeedVel || 0, rawSpeed, 15.0, dt);
      state.smoothSpeed = Math.max(0, spStep[0]);
      state.smoothSpeedVel = spStep[1];

      const pwStep = stepEvaSpring(state.smoothPower, state.smoothPowerVel || 0, rawPower, 13.0, dt);
      state.smoothPower = pwStep[0];
      state.smoothPowerVel = pwStep[1];
    }

    const modeKey = resolveEvaModeKey(rideModeSet, drv.mode, bleOn);
    const modeSpec = EVA_PALETTES[modeKey] || EVA_PALETTES.street;
    const baseSubjectKey = resolveEvaSubjectKey(stageSubjectSet, modeKey);
    const canSpeedAwaken = baseSubjectKey === "hero";

    // Continuous speed-driven Berserk awakening curve when Unit-01 ("hero") is active (default: 60..82 km/h)
    const awakenStart = scaleMax * ZeewhoUtils.clamp(redlinePct / 100 - 0.25, 0.40, 0.72);
    const awakenFull = Math.max(
      awakenStart + scaleMax * 0.12,
      scaleMax * ZeewhoUtils.clamp(redlinePct / 100 - 0.03, 0.58, 0.92)
    );
    const speedForAwaken = state.inited ? state.smoothSpeed : rawSpeed;
    const awakenNorm = ZeewhoUtils.clamp(
      (speedForAwaken - awakenStart) / Math.max(1, awakenFull - awakenStart),
      0,
      1
    );
    const speedAwakenCurve = 0.35 * awakenNorm + 0.65 * ZeewhoUtils.smoothstep(awakenNorm);
    const speedAwakenTarget = (canSpeedAwaken && hasSpeed && !isParkHold && !isFault)
      ? speedAwakenCurve
      : 0;
    const autoBerserk = !state.inited
      ? speedAwakenTarget
      : ZeewhoUtils.clamp(ZeewhoUtils.damp(state.autoBerserkMix || 0, speedAwakenTarget, 6.5, dt), 0, 1);
    state.autoBerserkMix = autoBerserk;

    // Schmitt-trigger hysteresis (> 0.56 awaken callsign, < 0.44 normal callsign) preventing threshold flicker
    if (!canSpeedAwaken) {
      state.autoBerserkLabelOn = false;
    } else if (!state.inited) {
      state.autoBerserkLabelOn = autoBerserk > 0.56;
    } else if (autoBerserk > 0.56) {
      state.autoBerserkLabelOn = true;
    } else if (autoBerserk < 0.44) {
      state.autoBerserkLabelOn = false;
    }

    const subjectKey = (canSpeedAwaken && state.autoBerserkLabelOn) ? "berserk" : baseSubjectKey;
    const activeAsset = EVA_STAGE_ASSETS[subjectKey] || EVA_STAGE_ASSETS.hero;
    const baseVisualPal = resolveEvaVisualPalette(accentSchemeSet, modeSpec, baseSubjectKey);
    const visualPal = (accentSchemeSet === "模式联动" && canSpeedAwaken && autoBerserk > 0.001)
      ? blendEvaPalettes(EVA_PALETTES.street, EVA_PALETTES.berserkAwaken, autoBerserk)
      : baseVisualPal;

    const isLowSoc = hasSoc && rawSoc <= 20;
    const isRegen = hasPower && rawPower < -15;
    const isSportOrBerserk = modeKey === "sport" || baseSubjectKey === "berserk" || accentSchemeSet === "暴走琥珀";
    const berserkBase = baseSubjectKey === "berserk" ? 0.38 : 0;
    const berserkDyn = (!isRegen && !isParkHold && !isFault && isSportOrBerserk)
      ? ZeewhoUtils.clamp(Math.max((rawSpeed - 62) / 24, hasPower ? (rawPower - 3200) / 1800 : 0), 0, 1)
      : 0;
    const autoBerserkAtmosphere = (canSpeedAwaken && !isParkHold && !isFault && autoBerserk > 0.001)
      ? ZeewhoUtils.clamp(autoBerserk * (isRegen ? 0.68 : 1.04) + (isRegen ? 0 : 0.04 * ZeewhoUtils.smoothstep(awakenNorm)), 0, 1)
      : 0;
    const manualBerserkTarget = (!isRegen && !isParkHold && !isFault) ? Math.max(berserkBase, berserkDyn) : 0;
    const berserkTarget = Math.max(manualBerserkTarget, autoBerserkAtmosphere);

    const syncTarget = (!bleOn || isParkHold)
      ? (isParkHold ? 41.2 : 0)
      : ZeewhoUtils.clamp(
          64.8 + ZeewhoUtils.clamp(rawSpeed / scaleMax, 0, 1) * 24.4 +
          (hasPower ? ZeewhoUtils.clamp(Math.abs(rawPower) / 5600, 0, 1) * 10.6 : 0),
          40.0,
          99.9
        );

    const rawPeakPos = resolveClampedPeakPower(bat, bleOn, hasPower, rawPower, false);
    const targetPeakHold = rawPeakPos != null && rawPeakPos > 0 ? rawPeakPos : Math.max(0, rawPower);

    const tgtHero = canSpeedAwaken ? (1 - autoBerserk) : (baseSubjectKey === "hero" ? 1 : 0);
    const tgtBerserk = canSpeedAwaken ? autoBerserk : (baseSubjectKey === "berserk" ? 1 : 0);
    const tgtShinji = baseSubjectKey === "shinji" ? 1 : 0;
    const tgtAsuka = baseSubjectKey === "asuka" ? 1 : 0;
    const tgtRei = baseSubjectKey === "rei" ? 1 : 0;
    const bgTopTarget = visualPal.bgTopRgb || [12, 7, 27];

    // First-frame instant settle vs smooth critically-damped runtime tracking
    if (!state.inited) {
      state.smoothSoc = rawSoc;
      state.smoothSync = syncTarget;
      state.smoothLean = rawLean;
      state.smoothG = rawG;
      state.navMix = navActive ? 1 : 0;
      state.berserkMix = berserkTarget;
      state.mixHero = tgtHero;
      state.mixBerserk = tgtBerserk;
      state.mixShinji = tgtShinji;
      state.mixAsuka = tgtAsuka;
      state.mixRei = tgtRei;
      state.breathPhase = now * 1.95;
      state.switchScan = 0;
      state.lastSubjectKey = baseSubjectKey;
      state.purR = visualPal.purpleRgb[0];
      state.purG = visualPal.purpleRgb[1];
      state.purB = visualPal.purpleRgb[2];
      state.neoR = visualPal.neonRgb[0];
      state.neoG = visualPal.neonRgb[1];
      state.neoB = visualPal.neonRgb[2];
      state.eyeR = visualPal.eyeRgb[0];
      state.eyeG = visualPal.eyeRgb[1];
      state.eyeB = visualPal.eyeRgb[2];
      state.bgTopR = bgTopTarget[0];
      state.bgTopG = bgTopTarget[1];
      state.bgTopB = bgTopTarget[2];
      state.speedDisplayInt = Math.round(rawSpeed);
      state.powerUseKw = resolvePowerUseKw(rawPower, powerUnitSet, false, { thresholdW: 1000, hysteresisW: 900 });
      state.powerHistory = buildEvaInitialHistory(hasPower ? rawPower : 0);
      state.histTimer = 0;
      state.peakHoldW = targetPeakHold;
      state.inited = true;
    } else {
      state.smoothSoc = ZeewhoUtils.damp(state.smoothSoc, rawSoc, 8.5, dt);
      state.smoothSync = ZeewhoUtils.damp(state.smoothSync, syncTarget, 5.5, dt);
      state.smoothLean = ZeewhoUtils.damp(state.smoothLean, rawLean, 10, dt);
      state.smoothG = ZeewhoUtils.damp(state.smoothG, rawG, 10, dt);
      state.navMix = ZeewhoUtils.damp(state.navMix, navActive ? 1 : 0, 10, dt);
      state.berserkMix = ZeewhoUtils.damp(state.berserkMix, berserkTarget, 6.5, dt);

      state.mixHero = ZeewhoUtils.damp(state.mixHero || 0, tgtHero, 9.5, dt);
      state.mixBerserk = ZeewhoUtils.damp(state.mixBerserk || 0, tgtBerserk, 9.5, dt);
      state.mixShinji = ZeewhoUtils.damp(state.mixShinji || 0, tgtShinji, 7.5, dt);
      state.mixAsuka = ZeewhoUtils.damp(state.mixAsuka || 0, tgtAsuka, 7.5, dt);
      state.mixRei = ZeewhoUtils.damp(state.mixRei || 0, tgtRei, 7.5, dt);

      // Character switch holographic NERV scan curtain trigger (only on explicit character change, never on speed-awaken)
      if (state.lastSubjectKey && state.lastSubjectKey !== baseSubjectKey) {
        state.switchScan = 0.001;
        state.lastSubjectKey = baseSubjectKey;
      } else if (state.switchScan > 0 && state.switchScan < 1) {
        state.switchScan = Math.min(1, state.switchScan + dt * 1.95);
        if (state.switchScan >= 1) state.switchScan = 0;
      }

      // Organic monotonic breathing phase accelerated smoothly with speed/power heartbeat
      const spdExcite = hasSpeed ? ZeewhoUtils.clamp(state.smoothSpeed / scaleMax, 0, 1) : 0;
      const pwrExcite = hasPower && !isPark ? ZeewhoUtils.clamp(Math.abs(state.smoothPower) / 5600, 0, 1) : 0;
      const excite = isPark ? 0 : Math.max(spdExcite * 0.72, pwrExcite, state.berserkMix * 0.85);
      state.breathPhase = (state.breathPhase || 0) + dt * (1.75 + 1.55 * excite);

      state.purR = ZeewhoUtils.damp(state.purR, visualPal.purpleRgb[0], 8, dt);
      state.purG = ZeewhoUtils.damp(state.purG, visualPal.purpleRgb[1], 8, dt);
      state.purB = ZeewhoUtils.damp(state.purB, visualPal.purpleRgb[2], 8, dt);
      state.neoR = ZeewhoUtils.damp(state.neoR, visualPal.neonRgb[0], 8, dt);
      state.neoG = ZeewhoUtils.damp(state.neoG, visualPal.neonRgb[1], 8, dt);
      state.neoB = ZeewhoUtils.damp(state.neoB, visualPal.neonRgb[2], 8, dt);
      state.eyeR = ZeewhoUtils.damp(state.eyeR, visualPal.eyeRgb[0], 8, dt);
      state.eyeG = ZeewhoUtils.damp(state.eyeG, visualPal.eyeRgb[1], 8, dt);
      state.eyeB = ZeewhoUtils.damp(state.eyeB, visualPal.eyeRgb[2], 8, dt);
      state.bgTopR = ZeewhoUtils.damp(state.bgTopR != null ? state.bgTopR : bgTopTarget[0], bgTopTarget[0], 6.5, dt);
      state.bgTopG = ZeewhoUtils.damp(state.bgTopG != null ? state.bgTopG : bgTopTarget[1], bgTopTarget[1], 6.5, dt);
      state.bgTopB = ZeewhoUtils.damp(state.bgTopB != null ? state.bgTopB : bgTopTarget[2], bgTopTarget[2], 6.5, dt);

      state.peakHoldW = ZeewhoUtils.damp(state.peakHoldW || 0, targetPeakHold, 4.5, dt);

      state.speedDisplayInt = applyEvaSpeedHysteresis(state.speedDisplayInt, state.smoothSpeed, rawSpeed);
      state.powerUseKw = resolvePowerUseKw(state.smoothPower, powerUnitSet, Boolean(state.powerUseKw), {
        thresholdW: 1000,
        hysteresisW: 900
      });
    }

    // 64-point real-time power ring buffer
    state.histTimer = (state.histTimer || 0) + dt;
    if (state.histTimer >= 0.085) {
      state.histTimer = 0;
      if (!Array.isArray(state.powerHistory)) state.powerHistory = buildEvaInitialHistory(0);
      state.powerHistory.push(hasPower ? state.smoothPower : 0);
      if (state.powerHistory.length > 64) state.powerHistory.shift();
    }

    const purpleRgb = [Math.round(state.purR), Math.round(state.purG), Math.round(state.purB)];
    const neonRgb = [Math.round(state.neoR), Math.round(state.neoG), Math.round(state.neoB)];
    const eyeRgb = [Math.round(state.eyeR), Math.round(state.eyeG), Math.round(state.eyeB)];
    const bgTopRgb = [
      Math.round(state.bgTopR != null ? state.bgTopR : 12),
      Math.round(state.bgTopG != null ? state.bgTopG : 7),
      Math.round(state.bgTopB != null ? state.bgTopB : 27)
    ];
    const smoothRegen = hasPower && state.smoothPower < -15;
    const alertPulse = 0.80 + 0.20 * (0.5 + 0.5 * Math.sin(now * 7.6));
    const lowPulse = isLowSoc ? alertPulse : 1.0;
    const faultPulse = isFault ? alertPulse : 1.0;

    // =========================================================================
    // LAYOUT METRICS: NERV Hazard Micro-Rails + CNC Shoulder Restraint Lips + Bars
    // =========================================================================
    const railH = Math.max(2.5, Math.round(3.2 * u));
    const lipW = Math.round(ZeewhoUtils.clamp(W * (isCompact ? 0.011 : 0.013), 7 * u, 14 * u));
    const lipPad = Math.round(ZeewhoUtils.clamp(W * 0.0115, 7 * u, 16 * u));
    const sideGutter = lipW + lipPad;
    const innerX = safe.x + sideGutter;
    const innerW = Math.max(240, W - sideGutter * 2);

    const topBarH = showStatusBars
      ? Math.round(ZeewhoUtils.clamp(H * (aspect > 2.0 ? 0.082 : 0.078), 32 * u, 46 * u))
      : 0;
    const botBarH = showStatusBars
      ? Math.round(ZeewhoUtils.clamp(H * (aspect > 2.0 ? 0.072 : 0.068), 28 * u, 41 * u))
      : 0;
    const topBarY = safe.y + railH + Math.round(2 * u);
    const botBarY = safe.bottom - railH - botBarH - Math.round(2 * u);

    const bodyTop = showStatusBars
      ? (topBarY + topBarH + Math.round(5 * u))
      : (safe.y + railH + Math.round(31 * u));
    const bodyBottom = showStatusBars
      ? (botBarY - Math.round(5 * u))
      : (safe.bottom - railH - Math.round(7 * u));
    const bodyRect = makeRect(innerX, bodyTop, innerW, Math.max(150, bodyBottom - bodyTop));

    const vc = {
      u: u,
      w: W,
      aspect: aspect,
      isCompact: isCompact,
      isWide: isWide,
      isUltraWide: isUltraWide,
      now: now,
      bleOn: bleOn,
      navActive: navActive,
      hasSpeed: hasSpeed,
      speedKmh: state.smoothSpeed,
      speedInt: state.speedDisplayInt,
      scaleMax: scaleMax,
      hasSoc: hasSoc,
      soc: state.smoothSoc,
      syncPct: state.smoothSync,
      hasPower: hasPower,
      powerW: state.smoothPower,
      peakHoldW: state.peakHoldW || 0,
      powerUseKw: Boolean(state.powerUseKw),
      hasVolt: hasVolt,
      voltage: hasVolt ? Number(bat.voltage) : null,
      isCharging: isCharging,
      isPark: isPark,
      isLowSoc: isLowSoc,
      isRegen: smoothRegen,
      isCruise: isCruise,
      isFault: isFault,
      hw: hw,
      lowPulse: lowPulse,
      faultPulse: faultPulse,
      alertPulse: alertPulse,
      berserkMix: state.berserkMix,
      subjectKey: subjectKey,
      activeAsset: activeAsset,
      mixHero: state.mixHero || 0,
      mixBerserk: state.mixBerserk || 0,
      mixShinji: state.mixShinji || 0,
      mixAsuka: state.mixAsuka || 0,
      mixRei: state.mixRei || 0,
      breathPhase: state.breathPhase || 0,
      switchScan: state.switchScan || 0,
      blinkAlpha: computePilotBlinkAlpha(now),
      gear: validGear,
      leanDeg: state.smoothLean,
      longG: state.smoothG,
      modeSpec: modeSpec,
      pal: visualPal,
      purpleRgb: purpleRgb,
      neonRgb: neonRgb,
      eyeRgb: eyeRgb,
      bgTopRgb: bgTopRgb,
      redlinePct: redlinePct,
      powerUnitSet: powerUnitSet,
      showLeadingZeros: showLeadingZeros,
      showSyncScope: showSyncScope,
      showTirePressure: showTirePressure,
      showStatusBars: showStatusBars,
      speedFontScale: speedFontScale,
      barFontScale: barFontScale,
      powerHistory: state.powerHistory || [],
      speedBatteryFill: resolveSpeedBatteryFill(d, rgbStr(neonRgb))
    };

    // =========================================================================
    // LAYER 1: Deep Obsidian-Amethyst Hangar Backdrop + Batched MAGI Honeycomb
    // =========================================================================
    drawEvaCockpitBackdrop(ctx, m, safe, bodyRect, vc, state.navMix);

    // =========================================================================
    // LAYER 2: Top/Bottom NERV Hazard Micro-Rails & CNC Shoulder Restraint Lips
    // =========================================================================
    drawNervHazardRails(ctx, safe, railH, vc);
    drawShoulderRestraintLips(ctx, safe, bodyRect, lipW, vc);

    if (state.navMix < 0.92) {
      drawMagiCornerMarks(ctx, bodyRect, u, purpleRgb, neonRgb, 1 - state.navMix);
    }

    // =========================================================================
    // LAYER 3: True NinebotDash C-Stage Main View <-> Zero-Loss AMap Split-Screen
    // =========================================================================
    const nonNavAlpha = ZeewhoUtils.clamp(1 - state.navMix * 1.85, 0, 1);
    if (nonNavAlpha > 0.01) {
      ctx.save();
      ctx.setAlpha(nonNavAlpha);
      drawEvaCenterStageMain(ctx, bodyRect, d, vc);
      ctx.restore();
    }

    if (state.navMix > 0.02) {
      drawEvaNavSplitStage(ctx, bodyRect, d, state.navMix, vc);
    }

    // =========================================================================
    // LAYER 4: T2 Top MAGI Status Eyebrow & T3 Bottom NERV Telemetry Bus
    // =========================================================================
    const showInfoBadge = Boolean(m.showScreenInfo && !m.hostHandled);
    if (showStatusBars) {
      drawTopMagiEyebrow(ctx, makeRect(innerX, topBarY, innerW, topBarH), d, vc, showInfoBadge);

      let badgeReserveW = 0;
      if (showInfoBadge) {
        const infoFs = Math.max(10, Math.min(15, 12 * Math.max(0.8, u)));
        const infoLabel = m.pw + "×" + m.ph + " · " + m.aspectText;
        const tw = ctx.measureText(infoLabel, { size: infoFs, font: "din", weight: "bold", monoDigits: true }).width;
        badgeReserveW = Math.min(innerW * 0.34, tw + Math.max(22, 26 * u));
      }

      drawBottomNervBus(ctx, makeRect(innerX, botBarY, innerW, botBarH), d, vc, badgeReserveW);
    } else {
      drawNoBarsEvaFallback(ctx, makeRect(innerX, safe.y + railH + Math.round(3 * u), innerW, Math.round(21 * u)), d, vc);
    }

    // =========================================================================
    // LAYER 5: Standard ZEEWHO Screen Resolution Pill (Zero Overlap)
    // =========================================================================
    const innerMetrics = copyMetricsWithSafe(m, L.inset(safe, railH, sideGutter, railH, sideGutter));
    L.drawScreenInfo(ctx, innerMetrics, {
      bg: "rgba(10, 8, 20, 0.92)",
      border: rgba(purpleRgb, 0.62),
      color: "#EFE9FF",
      margin: Math.round(6 * u),
      align: "bottom-right"
    });
  }
});

// ============================================================================
// 1. Hangar Backdrop, Batched MAGI Honeycomb, NERV Caution Micro-Rails & Lips
// ============================================================================

function drawEvaCockpitBackdrop(ctx, m, safe, body, vc, navMix) {
  ctx.clear("#04040A");
  const topHex = rgbStr(vc.bgTopRgb || [12, 7, 27]);
  ctx.fillLinearGradient(
    0, 0, m.w, m.h,
    0, 0, 0, m.h,
    [topHex, "#05040B", "#030307"],
    [0, 0.50, 1],
    0
  );

  // Subtle top metallic sheen wash linked to character/mode palette
  ctx.fillLinearGradient(
    safe.x, safe.y, safe.w, safe.h * 0.34,
    safe.x, safe.y, safe.right, safe.y + safe.h * 0.34,
    [rgba(vc.purpleRgb, 0.036), rgba(vc.purpleRgb, 0.014), rgba(vc.neonRgb, 0.024)],
    [0, 0.50, 1],
    0
  );

  // Center-stage ambient hangar spotlight wash (follows all 5 characters / berserk / fault)
  const centerWashX = safe.x + safe.w * (navMix > 0.5 ? 0.32 : 0.50);
  const centerWashY = safe.y + safe.h * 0.50;
  const washRgb = vc.isFault
    ? EVA_ALERT_RGB
    : (vc.activeAsset && vc.activeAsset.isPilot ? mixRgb(vc.purpleRgb, vc.neonRgb, 0.42) : vc.purpleRgb);
  const washA = vc.isFault ? (0.16 * vc.faultPulse) : (0.14 + 0.08 * vc.berserkMix);
  ctx.save();
  ctx.translate(centerWashX, centerWashY);
  ctx.scale(1.18, 0.92);
  ctx.drawRadialGlow(0, 0, Math.max(safe.w, safe.h) * 0.46, rgba(washRgb, washA), "rgba(0, 0, 0, 0)");
  ctx.restore();

  if (vc.berserkMix > 0.12 && !vc.isFault && navMix < 0.6) {
    ctx.save();
    ctx.translate(safe.x + safe.w * 0.50, safe.y + safe.h * 0.48);
    ctx.scale(1.10, 0.72);
    ctx.drawRadialGlow(0, 0, safe.h * 0.52, rgba(EVA_AMBER_RGB, 0.12 * vc.berserkMix * (1 - navMix)), "rgba(0, 0, 0, 0)");
    ctx.restore();
  }

  // Batched 3-pass MAGI Hexagonal Honeycomb Mesh (concentrated behind center hangar & edges -> >14:1 wing text contrast!)
  drawMagiHoneycombMesh(ctx, safe, body, vc);
}

function drawMagiHoneycombMesh(ctx, safe, body, vc) {
  const u = vc.u;
  const hexR = Math.max(16, Math.round(24 * u));
  const dx = hexR * 1.732;
  const dy = hexR * 1.5;
  const cols = Math.ceil(safe.w / dx) + 2;
  const rows = Math.ceil(safe.h / dy) + 2;
  const cx = safe.x + safe.w * 0.50;
  const cy = safe.y + safe.h * 0.50;
  const maxD = Math.sqrt(safe.w * safe.w * 0.25 + safe.h * safe.h * 0.25);

  const baseCol = vc.isFault
    ? EVA_ALERT_RGB
    : (vc.berserkMix > 0.45 ? mixRgb(vc.purpleRgb, EVA_AMBER_RGB, vc.berserkMix * 0.50) : vc.purpleRgb);
  const lw = Math.max(0.7, 0.85 * u);

  const ux = [];
  const uy = [];
  for (let i = 0; i < 6; i++) {
    const rad = ((30 + i * 60) * Math.PI) / 180;
    ux.push(Math.cos(rad));
    uy.push(Math.sin(rad));
  }
  const appendHex = (px, py, rad) => {
    ctx.moveTo(px + ux[0] * rad, py + uy[0] * rad);
    for (let i = 1; i < 6; i++) ctx.lineTo(px + ux[i] * rad, py + uy[i] * rad);
    ctx.closePath();
  };

  const centerCells = [];
  const edgeCells = [];
  const accentCells = [];

  for (let r = 0; r < rows; r++) {
    const py = safe.y + r * dy;
    if (py + hexR < body.y - 6 || py - hexR > body.bottom + 6) continue;
    const xOff = (r % 2 === 1) ? dx * 0.5 : 0;
    for (let c = 0; c < cols; c++) {
      const px = safe.x + c * dx + xOff;
      const distNorm = Math.sqrt((px - cx) * (px - cx) + (py - cy) * (py - cy)) / Math.max(1, maxD);
      const horizCenter = Math.abs(px - cx) / Math.max(1, safe.w * 0.5);
      // Showcase honeycomb crisply behind center hero stage and along far edges; keep left/right data zones ultra-quiet
      if (horizCenter < 0.42) {
        centerCells.push(px, py);
        if (((r * 31 + c * 17) % 17) === 0 && distNorm > 0.16 && distNorm < 0.56) {
          accentCells.push(px, py);
        }
      } else if (distNorm > 0.62) {
        edgeCells.push(px, py);
      }
    }
  }

  ctx.save();
  ctx.clipRect(safe.x, body.y - Math.round(4 * u), safe.w, body.h + Math.round(8 * u), 0);

  if (accentCells.length > 0) {
    ctx.beginPath();
    const aR = hexR * 0.94;
    for (let i = 0; i < accentCells.length; i += 2) appendHex(accentCells[i], accentCells[i + 1], aR);
    ctx.fillPath(rgba(vc.berserkMix > 0.45 ? EVA_AMBER_RGB : vc.neonRgb, 0.032 + 0.024 * vc.berserkMix), false);
  }
  if (centerCells.length > 0) {
    ctx.beginPath();
    for (let i = 0; i < centerCells.length; i += 2) appendHex(centerCells[i], centerCells[i + 1], hexR);
    ctx.strokePath(rgba(baseCol, 0.058), lw, "butt", "miter");
  }
  if (edgeCells.length > 0) {
    ctx.beginPath();
    for (let i = 0; i < edgeCells.length; i += 2) appendHex(edgeCells[i], edgeCells[i + 1], hexR);
    ctx.strokePath(rgba(baseCol, 0.036), lw, "butt", "miter");
  }
  ctx.restore();
}

function drawNervHazardRails(ctx, safe, railH, vc) {
  const u = vc.u;
  const isEmerg = vc.isFault || vc.isLowSoc;
  const stripeW = Math.max(8, Math.round(11 * u));
  const gapW = Math.max(8, Math.round(11 * u));
  const pitch = stripeW + gapW;
  const scrollPx = isEmerg ? ((vc.now * 38 * u) % pitch) : 0;

  const drawSingleRail = (ry, dirSign) => {
    ctx.save();
    ctx.clipRect(safe.x, ry, safe.w, railH, 0);
    ctx.fillRect(safe.x, ry, safe.w, railH, isEmerg ? "rgba(28, 6, 10, 0.95)" : "rgba(14, 10, 26, 0.92)", 0);

    const sCol = isEmerg
      ? (vc.isFault ? rgba(EVA_ALERT_RGB, 0.65 + 0.35 * vc.faultPulse) : rgba(EVA_AMBER_RGB, 0.60 + 0.35 * vc.lowPulse))
      : rgba(vc.purpleRgb, 0.44);
    const startX = safe.x - pitch * 2 + (dirSign > 0 ? scrollPx : -scrollPx);
    const skew = railH * 1.45;
    ctx.beginPath();
    for (let sx = startX; sx < safe.right + pitch; sx += pitch) {
      ctx.moveTo(sx, ry + railH);
      ctx.lineTo(sx + skew, ry);
      ctx.lineTo(sx + skew + stripeW, ry);
      ctx.lineTo(sx + stripeW, ry + railH);
      ctx.closePath();
    }
    ctx.fillPath(sCol, false);

    const capW = Math.round(ZeewhoUtils.clamp(safe.w * 0.055, 34 * u, 72 * u));
    const capCol = isEmerg ? EVA_AMBER_HEX : rgbStr(vc.neonRgb);
    ctx.fillRect(safe.x, ry, capW, railH, capCol, 0);
    ctx.fillRect(safe.right - capW, ry, capW, railH, capCol, 0);
    ctx.restore();
  };

  drawSingleRail(safe.y, 1);
  drawSingleRail(safe.bottom - railH, -1);
}

function drawShoulderRestraintLips(ctx, safe, bodyRect, lipW, vc) {
  const u = vc.u;
  const topY = bodyRect.y + Math.round(bodyRect.h * 0.03);
  const h = Math.max(80, Math.round(bodyRect.h * 0.94));
  const chamY = Math.round(ZeewhoUtils.clamp(lipW * 2.1, 14 * u, 28 * u));
  const satAlpha = vc.isFault
    ? (0.76 + 0.24 * vc.faultPulse)
    : (vc.modeSpec.key === "eco" ? 0.72 : (vc.modeSpec.key === "street" ? 0.88 : 0.98));

  const powerFrac = vc.hasPower && !vc.isPark ? ZeewhoUtils.clamp(Math.abs(vc.powerW) / 5600, 0, 1) : 0;
  const slitRgb = vc.isFault
    ? EVA_ALERT_RGB
    : (vc.isRegen ? EVA_REGEN_RGB : (vc.berserkMix > 0.45 ? mixRgb(vc.neonRgb, EVA_AMBER_RGB, vc.berserkMix * 0.65) : vc.neonRgb));
  const slitAlpha = vc.isFault
    ? (0.65 + 0.35 * vc.faultPulse)
    : (0.48 + 0.46 * Math.max(powerFrac, vc.berserkMix));

  const drawLip = (isRight) => {
    const x0 = isRight ? (safe.right - lipW) : safe.x;
    const x1 = isRight ? safe.right : (safe.x + lipW);
    const innerX = isRight ? x0 : x1;
    const outerX = isRight ? x1 : x0;
    const bevelX = isRight ? (x0 + lipW * 0.34) : (x1 - lipW * 0.34);

    ctx.save();
    ctx.setAlpha(satAlpha);
    ctx.beginPath();
    ctx.moveTo(outerX, topY);
    ctx.lineTo(innerX, topY + chamY);
    ctx.lineTo(innerX, topY + h - chamY);
    ctx.lineTo(outerX, topY + h);
    ctx.closePath();
    ctx.clipPath(false);

    ctx.fillLinearGradient(
      x0, topY, lipW, h,
      outerX, topY, innerX, topY,
      vc.pal.lipStops,
      [0, 0.30, 0.62, 0.84, 1],
      0
    );
    ctx.fillLinearGradient(
      x0, topY, lipW, h,
      x0, topY, x0, topY + h,
      ["rgba(235, 224, 255, 0.24)", "rgba(164, 118, 255, 0.05)", "rgba(0, 0, 0, 0.42)"],
      [0, 0.42, 1],
      0
    );
    ctx.drawLine(
      bevelX, topY + chamY * 0.58,
      bevelX, topY + h - chamY * 0.58,
      "rgba(232, 226, 255, 0.52)", Math.max(1, 1.1 * u), "butt"
    );

    const slitH = Math.round(h * 0.44);
    const slitTop = topY + Math.round((h - slitH) * 0.5);
    const slitW = Math.max(2.0, lipW * 0.22);
    const slitX = isRight ? (innerX + lipW * 0.14) : (innerX - lipW * 0.14 - slitW);
    ctx.fillRect(slitX, slitTop, slitW, slitH, "rgba(4, 6, 10, 0.90)", 1);
    ctx.fillRect(slitX + 0.4, slitTop + 1.5, Math.max(1.2, slitW - 0.8), slitH - 3, rgba(slitRgb, slitAlpha), 0.8);
    ctx.restore();

    const spillStrength = Math.max(0.18, 0.24 * powerFrac + 0.34 * vc.berserkMix);
    const washW = Math.round(lipW * 2.8);
    const wx = isRight ? (innerX - washW) : innerX;
    ctx.fillLinearGradient(
      wx, topY + chamY * 0.5, washW, h - chamY,
      innerX, topY, isRight ? wx : (wx + washW), topY,
      [rgba(vc.purpleRgb, 0.13 + 0.14 * spillStrength), rgba(slitRgb, 0.07 * spillStrength), "rgba(0, 0, 0, 0)"],
      [0, 0.36, 1],
      0
    );

    if (lipW >= 8) {
      const sx = x0 + lipW * 0.50;
      const sr = Math.max(1.6, lipW * 0.19);
      const boltYs = [topY + chamY + 11 * u, topY + h - chamY - 11 * u];
      for (let i = 0; i < boltYs.length; i++) {
        const syPos = boltYs[i];
        ctx.fillCircle(sx, syPos, sr + 0.9, "rgba(5, 4, 12, 0.88)");
        ctx.strokeCircle(sx, syPos, sr, "rgba(218, 212, 245, 0.48)", 0.8);
        ctx.fillCircle(sx, syPos, sr * 0.42, "rgba(18, 14, 30, 0.95)");
      }
    }
  };

  drawLip(false);
  drawLip(true);
}

function drawMagiCornerMarks(ctx, rect, u, purpleRgb, neonRgb, alpha) {
  const a = ZeewhoUtils.clamp(alpha != null ? alpha : 1, 0, 1);
  if (a <= 0.02) return;
  const arm = Math.round(9 * u);
  const col = rgba(purpleRgb, 0.34 * a);
  const accent = rgba(neonRgb, 0.44 * a);
  const lw = Math.max(1, 1.05 * u);

  ctx.drawLine(rect.x, rect.y, rect.x + arm, rect.y, accent, lw, "square");
  ctx.drawLine(rect.x, rect.y, rect.x, rect.y + arm, accent, lw, "square");
  ctx.drawLine(rect.right - arm, rect.y, rect.right, rect.y, col, lw, "square");
  ctx.drawLine(rect.right, rect.y, rect.right, rect.y + arm, col, lw, "square");
  ctx.drawLine(rect.x, rect.bottom, rect.x + arm, rect.bottom, col, lw, "square");
  ctx.drawLine(rect.x, rect.bottom - arm, rect.x, rect.bottom, col, lw, "square");
  ctx.drawLine(rect.right - arm, rect.bottom, rect.right, rect.bottom, accent, lw, "square");
  ctx.drawLine(rect.right, rect.bottom - arm, rect.right, rect.bottom, accent, lw, "square");
}

// ============================================================================
// 2. Round 6 VisionOS Real-Time Frosted Glass × Frameless 3D Speed × 4-Layer Cinema DoF:
//    Z0 Far God-Rays & Aperture Bokeh (0.22x) -> Z1 Monumental Cross-Screen Hero + Peripheral DoF (0.65x)
//    -> Z2 Sharp Focus Plane: Frameless 3D Giant Speed + VisionOS Frosted-Glass Refraction Tiles (1.28x)
//    -> Z3 Ultra-Near Cinema Foreground Bokeh Motes & Anamorphic Lens Wisps (1.75x)
// ============================================================================

function computeDepthParallax(vc, u, motion) {
  // Rich breathing 3D gimbal drift + cornering lean + accel surge producing vivid 4-layer depth!
  const breathCamX = Math.sin(vc.now * 0.62) * 4.8 * u;
  const breathCamY = Math.cos(vc.now * 0.48) * 2.1 * u;
  const camX = (motion.leanNorm || 0) * 14.5 * u + breathCamX;
  const camY = Math.max(0, motion.accelDrive || 0) * 5.2 * u + breathCamY;

  // Monotonic 4-layer Z-axis parallax: Z0 (0.22x) / Z1 (0.65x) / Z2 (1.28x) / Z3 (1.75x)
  return {
    z0X: camX * 0.82,
    z0Y: camY * 0.78,
    z1X: camX * 0.35,
    z1Y: camY * 0.32,
    z2X: ZeewhoUtils.clamp(-camX * 0.28, -4.5 * u, 4.5 * u),
    z2Y: ZeewhoUtils.clamp(-camY * 0.22, -2.8 * u, 2.8 * u),
    z3X: -camX * 0.75,
    z3Y: -camY * 0.55
  };
}

function drawEvaCenterStageMain(ctx, body, d, vc) {
  const u = vc.u;
  const motion = computeCharacterMotion(vc, u);
  const depth = computeDepthParallax(vc, u, motion);

  const colGap = Math.round(ZeewhoUtils.clamp(body.w * 0.012, 8 * u, 16 * u));
  const availW = Math.max(240, body.w - colGap * 2);

  // Slim floating wings open a commanding 41%–48% central golden face window while the monumental
  // cross-screen hero spans 62%–78% width behind both frameless speed AND frosted-glass panels!
  let leftFrac;
  let rightFrac;
  if (vc.isUltraWide) {
    leftFrac = 0.252;
    rightFrac = 0.258;
  } else if (vc.isWide) {
    leftFrac = 0.280;
    rightFrac = 0.272;
  } else if (vc.isCompact) {
    leftFrac = 0.308;
    rightFrac = 0.288;
  } else {
    // 1024x600 hero: Left Floating Deck 29.8% | Open Face Window 42.6% | Right Frosted Glass 27.6%
    leftFrac = 0.298;
    rightFrac = 0.276;
  }

  const leftW = Math.round(availW * leftFrac);
  const rightW = Math.round(availW * rightFrac);
  const centerW = Math.max(140, availW - leftW - rightW);

  // Subtle Z2 foreground focus-plane parallax safely clamped within gutters
  const leftX = ZeewhoUtils.clamp(body.x + depth.z2X, body.x - 3 * u, body.x + 5 * u);
  const rightX = ZeewhoUtils.clamp(body.right - rightW + depth.z2X, body.right - rightW - 5 * u, body.right - rightW + 3 * u);
  const hudY = body.y + depth.z2Y * 0.45;
  const hudH = body.h;

  const leftRect = makeRect(leftX, hudY, leftW, hudH);
  const openRect = makeRect(body.x + leftW + colGap, body.y, centerW, body.h);
  const rightRect = makeRect(rightX, hudY, rightW, hudH);

  // Pre-compute unified Live2D Hero transforms ONCE so Z1 sharp hero & Z2 VisionOS Frosted Glass refract in 1:1 lockstep!
  vc.heroRenderList = buildMainHeroRenderList(body, openRect, vc, motion, depth);

  // === Z0 (Far God-Rays & Aperture Bokeh) + Z1 (Monumental Cross-Screen Hero + Peripheral DoF) + Mid-Air Particles ===
  drawDepthHeroBackdropStage(ctx, body, openRect, leftRect, rightRect, d, vc, motion, depth);

  // === Z2 SHARP FOREGROUND FOCUS PLANE (Frameless 3D Speed + VisionOS Real-Time Frosted-Glass Panels!) ===
  drawLeftCombatSpeedDeck(ctx, leftRect, d, vc);
  drawRightMagiTacticalColumn(ctx, rightRect, d, vc);
  drawDepthForegroundPedestalLip(ctx, body, openRect, vc, depth);

  // === Z3 ULTRA-NEAR FOREGROUND CAMERA BOKEH MOTES & SUBTLE ANAMORPHIC LENS WISPS (1.75x Parallax) ===
  drawUltraNearForegroundBokeh(ctx, body, vc, depth);
}

function buildMainHeroRenderList(body, openRect, vc, motion, depth) {
  const purRgb = vc.isFault ? EVA_ALERT_RGB : vc.purpleRgb;
  const subjectMixes = {
    hero: vc.mixHero,
    berserk: vc.mixBerserk,
    shinji: vc.mixShinji,
    asuka: vc.mixAsuka,
    rei: vc.mixRei
  };
  const maxAllowedW = body.w * (vc.isCompact ? 0.74 : (vc.isUltraWide ? 0.56 : 0.78));
  const headClearY = Math.round(body.h * 0.036);
  const list = [];

  for (let i = 0; i < EVA_SUBJECT_ORDER.length; i++) {
    const k = EVA_SUBJECT_ORDER[i];
    const asset = EVA_STAGE_ASSETS[k];
    const alphaW = subjectMixes[k] || 0;
    if (!asset || alphaW <= 0.01) continue;

    let fh = body.h * (asset.depthScale || 1.46);
    let fw = fh * asset.aspect;
    if (fw > maxAllowedW) {
      fw = maxAllowedW;
      fh = fw / asset.aspect;
    }

    const headTopFrac = asset.headTopFrac != null ? asset.headTopFrac : 0.08;
    const baseImgTop = body.y + headClearY - fh * headTopFrac;
    const biasCx = body.x + body.w * (asset.centerBiasX || 0.512);
    const pivotX = biasCx + depth.z1X;
    const pivotY = baseImgTop + fh * asset.anchorY + motion.heroShiftY + depth.z1Y;
    const auraRgb = asset.key === "berserk"
      ? EVA_AMBER_RGB
      : (asset.key === "asuka"
        ? [255, 72, 48]
        : (asset.key === "rei"
          ? [69, 217, 255]
          : (asset.key === "shinji" ? [46, 230, 184] : purRgb)));

    list.push({
      asset: asset,
      alphaW: alphaW,
      pivotX: pivotX,
      pivotY: pivotY,
      fw: fw,
      fh: fh,
      tiltDeg: motion.totalTiltDeg,
      sx: motion.totalScaleX,
      sy: motion.totalScaleY,
      auraRgb: auraRgb
    });
  }
  return applyHeroBerserkAlignmentToList(list);
}

// 3-Zone Anatomical Rig & Energy-Conserving Blending for Unit-01 (hero <-> berserk)
const EVA01_MORPH_RIG = {
  heroBodyU: 326.0 / 680,
  heroBodyV: 120.0 / 860,
  bersBodyU: 296.0 / 680,
  bersBodyV: 124.0 / 860,
  heroEyeU: 312.9 / 680,
  heroEyeV: 195.5 / 860,
  bersEyeU: 313.4 / 680,
  bersEyeV: 201.1 / 860,
  heroSockU: 277.0 / 680,
  heroSockV: 174.5 / 860,
  bersSockU: 292.5 / 680,
  bersSockV: 180.0 / 860,
  bodyWidthRatio: 1.045,
  hornRotDeg: 13.58,
  hornLenRatio: 0.825,
  heroHornPoly: [
    [175 / 680, -0.04],
    [420 / 680, -0.04],
    [350 / 680, 145.7 / 860],
    [289 / 680, 168.8 / 860],
    [265 / 680, 181.8 / 860],
    [208 / 680, 130.7 / 860]
  ],
  heroHeadPoly: [
    [208 / 680, 130 / 860],
    [265 / 680, 181 / 860],
    [289 / 680, 168 / 860],
    [350 / 680, 145 / 860],
    [428 / 680, 175 / 860],
    [432 / 680, 265.8 / 860],
    [345 / 680, 322.8 / 860],
    [262 / 680, 315.8 / 860],
    [218 / 680, 230.6 / 860]
  ],
  heroUnionHole: [
    [175 / 680, -0.04],
    [420 / 680, -0.04],
    [350 / 680, 145 / 860],
    [428 / 680, 175 / 860],
    [432 / 680, 265 / 860],
    [345 / 680, 322 / 860],
    [262 / 680, 315 / 860],
    [218 / 680, 230 / 860],
    [208 / 680, 130 / 860]
  ],
  bersHornPoly: [
    [175 / 680, -0.04],
    [420 / 680, -0.04],
    [355 / 680, 150.7 / 860],
    [305 / 680, 176.8 / 860],
    [280 / 680, 184.8 / 860],
    [200 / 680, 125.7 / 860]
  ],
  bersHeadPoly: [
    [200 / 680, 125 / 860],
    [280 / 680, 184 / 860],
    [305 / 680, 176 / 860],
    [355 / 680, 150 / 860],
    [428 / 680, 185 / 860],
    [432 / 680, 275.8 / 860],
    [345 / 680, 332.8 / 860],
    [252 / 680, 322.8 / 860],
    [208 / 680, 235.6 / 860]
  ],
  bersUnionHole: [
    [175 / 680, -0.04],
    [420 / 680, -0.04],
    [355 / 680, 150 / 860],
    [428 / 680, 185 / 860],
    [432 / 680, 275 / 860],
    [345 / 680, 332 / 860],
    [252 / 680, 322 / 860],
    [208 / 680, 235 / 860],
    [200 / 680, 125 / 860]
  ]
};

function applyHeroBerserkAlignmentToList(list) {
  let heroEntry = null;
  let bersEntry = null;
  for (let i = 0; i < list.length; i++) {
    if (list[i].asset.key === "hero") heroEntry = list[i];
    else if (list[i].asset.key === "berserk") bersEntry = list[i];
  }
  if (!heroEntry || !bersEntry || heroEntry.alphaW <= 0.01 || bersEntry.alphaW <= 0.01) {
    return list;
  }

  const rig = EVA01_MORPH_RIG;
  const pairSum = ZeewhoUtils.clamp(heroEntry.alphaW + bersEntry.alphaW, 0.001, 1);
  const t = ZeewhoUtils.clamp(bersEntry.alphaW / pairSum, 0, 1);

  // Energy-conserving opacity: keeps overlapping head/torso/shoulders >=95% solid opaque (zero wash-out!)
  const aHero = pairSum * (1.0 - Math.pow(Math.max(0, (t - 0.30) / 0.70), 1.65));
  const aBers = pairSum * Math.min(1.0, Math.pow(t / 0.88, 0.92));

  const hRawPivX = heroEntry.pivotX;
  const hRawPivY = heroEntry.pivotY;
  const hRawFw = heroEntry.fw;
  const hRawFh = heroEntry.fh;
  const bRawPivX = bersEntry.pivotX;
  const bRawPivY = bersEntry.pivotY;
  const bRawFw = bersEntry.fw;
  const bRawFh = bersEntry.fh;

  const hAsset = heroEntry.asset;
  const bAsset = bersEntry.asset;
  const baseMotionSx = heroEntry.sx || 1;
  const baseMotionSy = heroEntry.sy || 1;

  const sharedFw = ZeewhoUtils.lerp(hRawFw, bRawFw, t);
  const sharedFh = ZeewhoUtils.lerp(hRawFh, bRawFh, t);

  const hBodyX = hRawPivX + hRawFw * (rig.heroBodyU - hAsset.anchorX);
  const hBodyY = hRawPivY + hRawFh * (rig.heroBodyV - hAsset.anchorY);
  const bBodyX = bRawPivX + bRawFw * (rig.bersBodyU - bAsset.anchorX);
  const bBodyY = bRawPivY + bRawFh * (rig.bersBodyV - bAsset.anchorY);

  const hEyeX = hRawPivX + hRawFw * (rig.heroEyeU - hAsset.anchorX);
  const hEyeY = hRawPivY + hRawFh * (rig.heroEyeV - hAsset.anchorY);
  const bEyeX = bRawPivX + bRawFw * (rig.bersEyeU - bAsset.anchorX);
  const bEyeY = bRawPivY + bRawFh * (rig.bersEyeV - bAsset.anchorY);

  const dstBodyX = ZeewhoUtils.lerp(hBodyX, bBodyX, t);
  const dstBodyY = ZeewhoUtils.lerp(hBodyY, bBodyY, t);
  const dstEyeX = ZeewhoUtils.lerp(hEyeX, bEyeX, t);
  const dstEyeY = ZeewhoUtils.lerp(hEyeY, bEyeY, t);
  const dstHornX = dstEyeX + sharedFw * ZeewhoUtils.lerp(rig.heroSockU - rig.heroEyeU, rig.bersSockU - rig.bersEyeU, t);
  const dstHornY = dstEyeY + sharedFh * ZeewhoUtils.lerp(rig.heroSockV - rig.heroEyeV, rig.bersSockV - rig.bersEyeV, t);

  const bodySxH = ZeewhoUtils.lerp(1.0, rig.bodyWidthRatio, t);
  const bodySxB = ZeewhoUtils.lerp(1.0 / rig.bodyWidthRatio, 1.0, t);

  // Align list pivots & energy-conserving alphas so all VisionOS Frosted-Glass *_dof.png refractions lock 1:1!
  heroEntry.alphaW = aHero;
  heroEntry.fw = sharedFw;
  heroEntry.fh = sharedFh;
  heroEntry.sx = baseMotionSx * bodySxH;
  heroEntry.pivotX = dstBodyX + sharedFw * bodySxH * (hAsset.anchorX - rig.heroBodyU);
  heroEntry.pivotY = dstBodyY + sharedFh * (hAsset.anchorY - rig.heroBodyV);

  bersEntry.alphaW = aBers;
  bersEntry.fw = sharedFw;
  bersEntry.fh = sharedFh;
  bersEntry.sx = baseMotionSx * bodySxB;
  bersEntry.pivotX = dstBodyX + sharedFw * bodySxB * (bAsset.anchorX - rig.bersBodyU);
  bersEntry.pivotY = dstBodyY + sharedFh * (bAsset.anchorY - rig.bersBodyV);

  heroEntry.morphRig = {
    t: t,
    pairSum: pairSum,
    aHero: aHero,
    aBers: aBers,
    sharedFw: sharedFw,
    sharedFh: sharedFh,
    midPivotX: ZeewhoUtils.lerp(hRawPivX, bRawPivX, t),
    midPivotY: ZeewhoUtils.lerp(hRawPivY, bRawPivY, t),
    motionSx: baseMotionSx,
    motionSy: baseMotionSy,
    tiltDeg: heroEntry.tiltDeg || 0,
    dstBodyX: dstBodyX,
    dstBodyY: dstBodyY,
    dstEyeX: dstEyeX,
    dstEyeY: dstEyeY,
    dstHornX: dstHornX,
    dstHornY: dstHornY,
    bodySxH: bodySxH,
    bodySxB: bodySxB,
    heroAsset: hAsset,
    bersAsset: bAsset,
    bersAuraRgb: bersEntry.auraRgb
  };
  bersEntry.skipSharpPass = true;
  return list;
}

function drawAlignedHeroBerserkPair(ctx, heroEntry, vc, motion, isNavStage) {
  const mr = heroEntry.morphRig;
  if (!mr || mr.pairSum <= 0.01) return;
  const rig = EVA01_MORPH_RIG;
  const u = vc.u;
  const t = mr.t;
  const fw = mr.sharedFw;
  const fh = mr.sharedFh;

  if (!isNavStage && mr.pairSum > 0.20) {
    const rimBoost = Math.max(0, (motion && motion.accelDrive) || 0) * 0.15;
    const auraCol = mixRgb(heroEntry.auraRgb, mr.bersAuraRgb || EVA_AMBER_RGB, t);
    ctx.save();
    ctx.translate(mr.midPivotX, mr.midPivotY - fh * 0.52);
    ctx.scale(1.05, 1.05);
    ctx.drawRadialGlow(0, 0, fh * 0.44, rgba(auraCol, (0.26 + 0.16 * vc.berserkMix + rimBoost) * mr.pairSum), "rgba(0, 0, 0, 0)");
    ctx.restore();
  }

  const drawClippedSpriteZone = (imgPath, zoneAlpha, srcU, srcV, dstX, dstY, rotDeg, zSx, zSy, poly, isComplementHole) => {
    const a = ZeewhoUtils.clamp(zoneAlpha, 0, 1);
    if (a <= 0.006) return;
    ctx.save();
    ctx.translate(dstX, dstY);
    if (rotDeg) ctx.rotate(rotDeg);
    if (zSx !== 1 || zSy !== 1) ctx.scale(zSx, zSy);
    const imgLeft = -fw * srcU;
    const imgTop = -fh * srcV;
    ctx.beginPath();
    if (isComplementHole) {
      ctx.moveTo(imgLeft - fw * 0.12, imgTop - fh * 0.10);
      ctx.lineTo(imgLeft + fw * 1.12, imgTop - fh * 0.10);
      ctx.lineTo(imgLeft + fw * 1.12, imgTop + fh * 1.08);
      ctx.lineTo(imgLeft - fw * 0.12, imgTop + fh * 1.08);
      ctx.closePath();
    }
    for (let i = 0; i < poly.length; i++) {
      const px = imgLeft + poly[i][0] * fw;
      const py = imgTop + poly[i][1] * fh;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.clipPath(Boolean(isComplementHole));
    ctx.drawImage(imgPath, imgLeft, imgTop, fw, fh, {
      anchorX: 0,
      anchorY: 0,
      alpha: a
    });
    ctx.restore();
  };

  ctx.save();
  ctx.translate(mr.midPivotX, mr.midPivotY);
  ctx.rotate(mr.tiltDeg);
  ctx.scale(mr.motionSx, mr.motionSy);
  ctx.translate(-mr.midPivotX, -mr.midPivotY);

  const hornScH = ZeewhoUtils.lerp(1.0, rig.hornLenRatio, t);
  const hornScB = ZeewhoUtils.lerp(1.0 / rig.hornLenRatio, 1.0, t);

  // Pass 1: Energy-conserving aligned Unit-01 (Body -> Head -> Horn)
  drawClippedSpriteZone(mr.heroAsset.path, mr.aHero, rig.heroBodyU, rig.heroBodyV, mr.dstBodyX, mr.dstBodyY, 0, mr.bodySxH, 1.0, rig.heroUnionHole, true);
  drawClippedSpriteZone(mr.heroAsset.path, mr.aHero, rig.heroEyeU, rig.heroEyeV, mr.dstEyeX, mr.dstEyeY, 0, 1.0, 1.0, rig.heroHeadPoly, false);
  drawClippedSpriteZone(mr.heroAsset.path, mr.aHero, rig.heroSockU, rig.heroSockV, mr.dstHornX, mr.dstHornY, t * rig.hornRotDeg, hornScH, hornScH, rig.heroHornPoly, false);

  // Pass 2: Energy-conserving aligned Berserk Unit-01 (Body -> Head -> Horn)
  drawClippedSpriteZone(mr.bersAsset.path, mr.aBers, rig.bersBodyU, rig.bersBodyV, mr.dstBodyX, mr.dstBodyY, 0, mr.bodySxB, 1.0, rig.bersUnionHole, true);
  drawClippedSpriteZone(mr.bersAsset.path, mr.aBers, rig.bersEyeU, rig.bersEyeV, mr.dstEyeX, mr.dstEyeY, 0, 1.0, 1.0, rig.bersHeadPoly, false);
  drawClippedSpriteZone(mr.bersAsset.path, mr.aBers, rig.bersSockU, rig.bersSockV, mr.dstHornX, mr.dstHornY, -(1.0 - t) * rig.hornRotDeg, hornScB, hornScB, rig.bersHornPoly, false);

  // Pass 3: Continuous Awakening Eye Flare, Molten Jaw Maw, Chest Core, Armor Sheen & Plasma Arcs!
  if (!vc.isPark) {
    const pwrRatio = vc.hasPower ? ZeewhoUtils.clamp(Math.abs(vc.powerW) / 5600, 0, 1) : 0;
    const breathPulse = 0.72 + 0.28 * Math.sin(vc.now * 3.4);

    // Aligned main eye glow + horizontal anamorphic eye flare
    const eyeCol = vc.isFault ? EVA_ALERT_RGB : mixRgb(vc.eyeRgb, EVA_AMBER_RGB, t);
    const eyeInt = ZeewhoUtils.clamp(ZeewhoUtils.lerp(0.26, 0.44, t) * breathPulse + 0.38 * vc.berserkMix + (vc.isFault ? 0.28 * vc.faultPulse : 0), 0, 0.80) * mr.pairSum;
    const flareW = fw * ZeewhoUtils.lerp(0.052, 0.088, t);
    ctx.drawRadialGlow(mr.dstEyeX, mr.dstEyeY, Math.max(3.5, fw * ZeewhoUtils.lerp(0.026, 0.040, t)), rgba(eyeCol, eyeInt * 0.65), "rgba(0, 0, 0, 0)");
    if (t > 0.15 || vc.berserkMix > 0.20 || vc.isFault || Math.sin(vc.now * 1.9) > 0.55) {
      ctx.fillLinearGradient(
        mr.dstEyeX - flareW, mr.dstEyeY - 0.75 * u, flareW * 2, 1.5 * u,
        mr.dstEyeX - flareW, mr.dstEyeY, mr.dstEyeX + flareW, mr.dstEyeY,
        ["rgba(255,255,255,0)", rgba(eyeCol, eyeInt * 0.74), `rgba(255,255,245,${(eyeInt * 0.82).toFixed(3)})`, rgba(eyeCol, eyeInt * 0.74), "rgba(255,255,255,0)"],
        [0, 0.30, 0.50, 0.70, 1],
        0
      );
    }

    // Roaring Berserk mouth plasma core smoothly igniting as jaw parts open
    const mouthMix = ZeewhoUtils.smoothstep(ZeewhoUtils.clamp((t - 0.06) / 0.82, 0, 1)) * mr.pairSum;
    if (mouthMix > 0.02 && mr.bersAsset.mouthGlow) {
      const mx = mr.dstEyeX + fw * (mr.bersAsset.mouthGlow[0] - rig.bersEyeU);
      const my = mr.dstEyeY + fh * (mr.bersAsset.mouthGlow[1] - rig.bersEyeV);
      const mInt = ZeewhoUtils.clamp((0.36 + 0.44 * Math.max(pwrRatio, vc.berserkMix)) * breathPulse, 0, 0.85) * mouthMix;
      ctx.drawRadialGlow(mx, my, Math.max(6, fw * 0.068), rgba(EVA_AMBER_RGB, mInt * 0.46), "rgba(0, 0, 0, 0)");
      ctx.drawRadialGlow(mx, my, Math.max(4, fw * 0.042), rgba([186, 255, 26], mInt * 0.70), "rgba(0, 0, 0, 0)");
    }

    // Chest V-core glow interpolating color & position
    const ccx = mr.dstBodyX + fw * ZeewhoUtils.lerp((0.450 - rig.heroBodyU) * mr.bodySxH, (0.398 - rig.bersBodyU) * mr.bodySxB, t);
    const ccy = mr.dstBodyY + fh * ZeewhoUtils.lerp(0.527 - rig.heroBodyV, 0.537 - rig.bersBodyV, t);
    const ccRgb = mixRgb(mr.heroAsset.chestCoreRgb || [171, 255, 54], mr.bersAsset.chestCoreRgb || [255, 118, 36], t);
    const cInt = (0.15 + 0.28 * Math.max(pwrRatio, vc.berserkMix * 0.8)) * breathPulse * mr.pairSum;
    ctx.drawRadialGlow(ccx, ccy, Math.max(6, fw * 0.088), rgba(ccRgb, cInt), "rgba(0, 0, 0, 0)");

    const alignedLeft = mr.dstBodyX - fw * mr.bodySxB * rig.bersBodyU;
    const alignedTop = mr.dstBodyY - fh * rig.bersBodyV;
    drawArmorMetallicSheen(ctx, alignedLeft, alignedTop, fw * mr.bodySxB, fh, vc, mr.pairSum);

    // High-frequency Berserk shoulder-jaw-chest plasma arcs smoothly ramping up with awakening!
    const arcMix = ZeewhoUtils.smoothstep(ZeewhoUtils.clamp((t - 0.14) / 0.72, 0, 1)) * mr.pairSum;
    if (arcMix > 0.04 && !vc.isFault) {
      drawBerserkPlasmaArcs(ctx, alignedLeft, alignedTop, fw * mr.bodySxB, fh, mr.bersAsset, vc, arcMix);
    }
  }

  ctx.restore();
}

// ============================================================================
// 3. Cinema-Lens 4-Layer Depth Hero Stage (Z0 God-Rays/Bokeh -> Z1 Cross-Screen Hero -> Peripheral DoF -> Z3 Bokeh)
// ============================================================================

function computePilotBlinkAlpha(now) {
  // Deterministic organic blink cycle (~4.15s rhythm with occasional double-blink on cycle 3)
  // Stays 100% open during nowSec in [0, 3.39] (standard 30/45/60-frame stills) and peaks at 3.47s (frames=105)
  const cyc = ((now % 13.2) + 13.2) % 13.2;
  const evalBlink = (t0, dur) => {
    if (cyc < t0 || cyc > t0 + dur) return 0;
    const f = (cyc - t0) / dur;
    if (f < 0.30) return ZeewhoUtils.smoothstep(f / 0.30);
    if (f < 0.58) return 1.0;
    return 1.0 - ZeewhoUtils.smoothstep((f - 0.58) / 0.42);
  };
  return Math.max(
    evalBlink(3.40, 0.155),
    evalBlink(7.65, 0.155),
    evalBlink(11.75, 0.145),
    evalBlink(12.04, 0.145)
  );
}

function computeCharacterMotion(vc, u) {
  const spdNorm = vc.hasSpeed ? ZeewhoUtils.clamp(vc.speedKmh / vc.scaleMax, 0, 1) : 0;
  const pwrNorm = vc.hasPower && !vc.isPark ? ZeewhoUtils.clamp(Math.abs(vc.powerW) / 5600, 0, 1) : 0;
  const excite = vc.isPark ? 0 : Math.max(spdNorm * 0.72, pwrNorm, vc.berserkMix * 0.85);
  const breath = Math.sin(vc.breathPhase || 0);
  const breathAmp = vc.isPark ? 0.55 : (0.85 + 0.50 * excite);

  const breathSx = 1 + breath * 0.0085 * breathAmp;
  const breathSy = 1 - breath * 0.0055 * breathAmp;
  const breathDy = -breath * 2.2 * u * breathAmp;
  const breathTiltDeg = Math.sin((vc.breathPhase || 0) * 0.5 + 0.6) * 0.42 * breathAmp;

  const posPwr = vc.hasPower && vc.powerW > 0 ? ZeewhoUtils.clamp(vc.powerW / 6000, 0, 1) : 0;
  const accelDrive = vc.isPark ? 0 : ZeewhoUtils.clamp((vc.longG || 0) * 1.35 + posPwr * 0.72, -0.35, 1.0);
  const accelZoom = 1 + Math.max(0, accelDrive) * 0.028;
  const accelLiftY = -Math.max(0, accelDrive) * 3.0 * u;

  const leanNorm = ZeewhoUtils.clamp((vc.leanDeg || 0) / 28, -1, 1);
  const leanTiltDeg = leanNorm * 1.9;

  return {
    excite: excite,
    breath: breath,
    accelDrive: accelDrive,
    leanNorm: leanNorm,
    totalScaleX: breathSx * accelZoom,
    totalScaleY: breathSy * accelZoom,
    totalTiltDeg: breathTiltDeg + leanTiltDeg,
    heroShiftY: breathDy + accelLiftY
  };
}

function drawHangarGodRaysBack(ctx, body, purRgb, neoRgb, vc, z0X) {
  // Z0 Diagonal Volumetric Hangar God-Rays cutting dramatically down from upper hangar skylight
  const rayRgbA = vc.isFault
    ? EVA_ALERT_RGB
    : (vc.subjectKey === "asuka" ? [255, 138, 46] : (vc.subjectKey === "rei" ? [112, 228, 255] : purRgb));
  const rayRgbB = vc.isFault
    ? EVA_AMBER_RGB
    : (vc.subjectKey === "asuka" ? [255, 68, 48] : (vc.subjectKey === "rei" ? [196, 244, 255] : neoRgb));

  const beams = [
    [0.18, 0.24, 0.14, 0.055, rayRgbA],
    [0.44, 0.30, 0.19, 0.068, rayRgbB],
    [0.72, 0.22, 0.15, 0.050, rayRgbA]
  ];
  for (let i = 0; i < beams.length; i++) {
    const b = beams[i];
    const sway = Math.sin(vc.now * (0.28 + i * 0.09) + i * 1.6) * body.w * 0.025;
    const topX = body.x + body.w * b[0] + z0X * 0.8 + sway;
    const bw = body.w * b[1];
    const skew = body.w * b[2];
    const col = b[4];
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(topX, body.y);
    ctx.lineTo(topX + bw, body.y);
    ctx.lineTo(topX + bw + skew, body.bottom);
    ctx.lineTo(topX + skew * 0.72, body.bottom);
    ctx.closePath();
    ctx.clipPath(false);
    ctx.fillLinearGradient(
      topX, body.y, bw + skew, body.h,
      topX, body.y, topX + skew * 0.5, body.bottom,
      [rgba(col, b[3]), rgba(col, b[3] * 0.35), "rgba(0, 0, 0, 0)"],
      [0, 0.52, 1],
      0
    );
    ctx.restore();
  }
}

function drawDepthBokehOrbsBack(ctx, body, purRgb, neoRgb, vc, z0X, z0Y) {
  // Z0 10 Cinema Prime-Lens f/1.2 Aperture Bokeh Discs (soft glowing disc + delicate outer bright bokeh ring!)
  const u = vc.u;
  const orbRgbA = vc.isFault
    ? EVA_ALERT_RGB
    : (vc.subjectKey === "asuka"
      ? [255, 78, 48]
      : (vc.subjectKey === "rei" ? [69, 217, 255] : purRgb));
  const orbRgbB = vc.isFault
    ? EVA_AMBER_RGB
    : (vc.subjectKey === "asuka"
      ? [255, 186, 54]
      : (vc.subjectKey === "rei" ? [178, 240, 255] : (vc.berserkMix > 0.35 ? EVA_AMBER_RGB : neoRgb)));

  const specs = [
    [0.16, 0.22, 54, 0, 0.115],
    [0.84, 0.20, 50, 1, 0.110],
    [0.28, 0.72, 66, 1, 0.095],
    [0.74, 0.74, 62, 0, 0.105],
    [0.09, 0.50, 42, 1, 0.088],
    [0.91, 0.48, 46, 0, 0.090],
    [0.38, 0.16, 36, 1, 0.098],
    [0.64, 0.18, 40, 0, 0.092],
    [0.42, 0.86, 48, 0, 0.085],
    [0.60, 0.84, 44, 1, 0.088]
  ];

  for (let i = 0; i < specs.length; i++) {
    const sp = specs[i];
    const driftX = Math.sin(vc.now * (0.28 + (i % 3) * 0.08) + i * 1.7) * 16 * u;
    const driftY = Math.cos(vc.now * (0.22 + (i % 4) * 0.06) + i * 2.1) * 12 * u;
    const ox = body.x + body.w * sp[0] + z0X + driftX;
    const oy = body.y + body.h * sp[1] + z0Y + driftY;
    const r = sp[2] * u;
    const col = sp[3] === 0 ? orbRgbA : orbRgbB;
    ctx.drawRadialGlow(ox, oy, r * 1.35, rgba(col, sp[4]), "rgba(0, 0, 0, 0)");
    // Characteristic f/1.2 optical prime-lens bright aperture bokeh ring
    ctx.fillCircle(ox, oy, r * 0.52, rgba(col, sp[4] * 0.45));
    ctx.strokeCircle(ox, oy, r * 0.52, rgba(mixRgb(col, [255, 255, 255], 0.35), sp[4] * 0.82), Math.max(1.0, 1.35 * u));
  }
}

function drawUltraNearForegroundBokeh(ctx, body, vc, depth) {
  // Z3 Ultra-Near Camera Foreground Out-of-Focus Bokeh Motes + Subtle Top Anamorphic Lens Wisps (1.75x parallax!)
  if (vc.isFault) return;
  const u = vc.u;
  const colA = vc.subjectKey === "asuka" ? [255, 166, 54] : (vc.subjectKey === "rei" ? [152, 236, 255] : vc.neonRgb);
  const colB = vc.subjectKey === "asuka" ? [255, 68, 48] : (vc.subjectKey === "rei" ? [69, 217, 255] : vc.purpleRgb);

  // 4 ultra-near corner/edge out-of-focus bokeh blobs (strictly low alpha, zero interference on digits)
  const nearOrbs = [
    [0.33, 0.94, 34, colA, 0.085],
    [0.67, 0.92, 38, colB, 0.090],
    [0.35, 0.05, 28, colB, 0.075],
    [0.65, 0.06, 30, colA, 0.078]
  ];
  ctx.save();
  ctx.clipRect(body.x, body.y, body.w, body.h, 0);
  for (let i = 0; i < nearOrbs.length; i++) {
    const o = nearOrbs[i];
    const dx = Math.sin(vc.now * (0.45 + i * 0.12) + i * 2.3) * 14 * u;
    const dy = Math.cos(vc.now * (0.36 + i * 0.10) + i * 1.9) * 8 * u;
    const ox = body.x + body.w * o[0] + depth.z3X + dx;
    const oy = body.y + body.h * o[1] + depth.z3Y + dy;
    ctx.drawRadialGlow(ox, oy, o[2] * u, rgba(o[3], o[4]), "rgba(0, 0, 0, 0)");
  }

  // 2 razor-thin cinematic anamorphic horizontal lens flare wisps near upper optical crest
  const wispY = body.y + Math.round(body.h * 0.035);
  const wispW = Math.round(body.w * 0.36);
  const wispX = body.x + body.w * 0.50 - wispW * 0.5 + depth.z3X * 0.6;
  ctx.fillLinearGradient(
    wispX, wispY - 1 * u, wispW, 2 * u,
    wispX, wispY, wispX + wispW, wispY,
    ["rgba(255,255,255,0)", rgba(colA, 0.18), "rgba(255,255,255,0.28)", rgba(colA, 0.18), "rgba(255,255,255,0)"],
    [0, 0.30, 0.50, 0.70, 1],
    0
  );
  ctx.restore();
}

function drawDepthHeroBackdropStage(ctx, body, openRect, leftRect, rightRect, d, vc, motion, depth) {
  const u = vc.u;
  const activeAsset = vc.activeAsset || EVA_STAGE_ASSETS.hero;
  const cx = body.x + body.w * (activeAsset.centerBiasX || 0.512);
  const purRgb = vc.isFault ? EVA_ALERT_RGB : vc.purpleRgb;
  const neoRgb = vc.isFault ? EVA_ALERT_RGB : vc.neonRgb;
  const isBerserk = vc.berserkMix > 0.15 && !vc.isFault;

  ctx.save();
  ctx.clipRect(body.x - Math.round(6 * u), body.y - Math.round(2 * u), body.w + Math.round(12 * u), body.h + Math.round(4 * u), 0);

  // =========================================================================
  // Z0 FAR BACKGROUND LAYER (0.22x Parallax): God-Rays + Aperture Bokeh + Stencil + Gantry + A.T. Field
  // =========================================================================
  drawHangarGodRaysBack(ctx, body, purRgb, neoRgb, vc, depth.z0X);
  drawDepthBokehOrbsBack(ctx, body, purRgb, neoRgb, vc, depth.z0X, depth.z0Y);

  const z0Cx = cx + depth.z0X;
  const reticleCy = body.y + body.h * 0.44 + depth.z0Y;
  const retR = Math.round(Math.min(body.w * 0.33, body.h * 0.50));

  const wmSize = Math.round(Math.min(openRect.w * 0.54, body.h * 0.42));
  ctx.save();
  ctx.setAlpha(0.075);
  ctx.drawText(activeAsset.bgNum || "01", z0Cx, body.y + body.h * 0.02 + depth.z0Y * 0.6, {
    size: wmSize,
    font: "din",
    weight: "heavy",
    align: "center",
    baseline: "top",
    color: rgbStr(purRgb),
    monoDigits: true
  });
  ctx.restore();

  const kanjiX = openRect.right - Math.round(12 * u) + depth.z0X * 0.55;
  const kanjiY = body.y + Math.round(body.h * 0.06);
  const kanjiFs = Math.max(12, Math.round(Math.min(body.h * 0.048, 22 * u)));
  const kanjiChars = activeAsset.kanji || ["初", "号", "機"];
  ctx.save();
  ctx.setAlpha(0.105);
  for (let i = 0; i < kanjiChars.length; i++) {
    ctx.drawText(kanjiChars[i], kanjiX, kanjiY + i * (kanjiFs * 1.18), {
      size: kanjiFs,
      weight: "heavy",
      align: "center",
      baseline: "top",
      color: rgbStr(neoRgb)
    });
  }
  ctx.restore();

  const wideStage = makeRect(cx - Math.min(body.w * 0.38, body.h * 0.72), body.y, Math.min(body.w * 0.76, body.h * 1.44), body.h);
  drawHangarGantryTrusses(ctx, wideStage, purRgb, neoRgb, vc, depth.z0X * 0.75);
  drawCenterAtFieldReticle(ctx, z0Cx, reticleCy, retR, purRgb, neoRgb, vc);
  drawCenterStageAuraBack(ctx, wideStage, z0Cx, reticleCy, retR, purRgb, neoRgb, vc);

  const pedY = body.bottom - Math.round(body.h * 0.125);
  const pedRx = Math.round(Math.min(openRect.w * 0.60, body.h * 0.52));
  const pedRy = Math.round(pedRx * 0.18);
  drawOctagonalLaunchPedestal(ctx, cx + depth.z1X * 0.5, pedY, pedRx, pedRy, purRgb, neoRgb, vc);

  // =========================================================================
  // Z1 MONUMENTAL CROSS-SCREEN HERO LAYER (0.65x Parallax): 62%–78% Width Behind HUDs!
  // =========================================================================
  const heroList = vc.heroRenderList || [];
  const renderEntry = (entry, isAdditivePass, alphaMul) => {
    const asset = entry.asset;
    const alphaWeight = entry.alphaW * (alphaMul != null ? alphaMul : 1);
    if (alphaWeight <= 0.01) return;

    if (!isAdditivePass && alphaWeight > 0.25) {
      const rimBoost = Math.max(0, motion.accelDrive) * 0.15;
      ctx.save();
      ctx.translate(entry.pivotX, entry.pivotY - entry.fh * 0.52);
      ctx.scale(1.05, 1.05);
      ctx.drawRadialGlow(0, 0, entry.fh * 0.44, rgba(entry.auraRgb, (asset.isPilot ? 0.28 + rimBoost : 0.26 + 0.15 * vc.berserkMix + rimBoost) * alphaWeight), "rgba(0, 0, 0, 0)");
      ctx.restore();
    }

    ctx.save();
    ctx.translate(entry.pivotX, entry.pivotY);
    ctx.rotate(entry.tiltDeg);
    ctx.scale(entry.sx, entry.sy);

    ctx.drawImage(asset.path, 0, 0, entry.fw, entry.fh, {
      anchorX: asset.anchorX,
      anchorY: asset.anchorY,
      alpha: ZeewhoUtils.clamp(alphaWeight, 0, 1),
      additive: Boolean(isAdditivePass)
    });

    const imgLeft = -entry.fw * asset.anchorX;
    const imgTop = -entry.fh * asset.anchorY;
    const pwrRatio = vc.hasPower ? ZeewhoUtils.clamp(Math.abs(vc.powerW) / 5600, 0, 1) : 0;
    const breathPulse = 0.72 + 0.28 * Math.sin(vc.now * 3.4);

    if (!isAdditivePass && asset.isPilot && alphaWeight > 0.30) {
      const blinkA = vc.blinkAlpha || 0;
      if (asset.blinkPath && asset.blinkRect && blinkA > 0.02) {
        const br = asset.blinkRect;
        ctx.drawImage(asset.blinkPath, imgLeft + entry.fw * br[0], imgTop + entry.fh * br[1], entry.fw * br[2], entry.fh * br[3], {
          anchorX: 0,
          anchorY: 0,
          alpha: ZeewhoUtils.clamp(blinkA * alphaWeight, 0, 1)
        });
      } else if (asset.pupilHighlights && blinkA < 0.20) {
        const glintA = (0.14 + 0.14 * (0.5 + 0.5 * Math.sin(vc.now * 2.8))) * alphaWeight * (1 - blinkA * 4);
        const glintR = Math.max(1.8, entry.fw * 0.0085);
        for (let i = 0; i < asset.pupilHighlights.length; i++) {
          const px = imgLeft + entry.fw * asset.pupilHighlights[i][0];
          const py = imgTop + entry.fh * asset.pupilHighlights[i][1];
          ctx.drawRadialGlow(px, py, glintR * 2.2, `rgba(255, 255, 255, ${(glintA * 0.75).toFixed(3)})`, "rgba(255, 255, 255, 0)");
        }
      }

      if (asset.hairClips && asset.hairClips.length > 0 && !vc.isPark) {
        const hcRgb = vc.isFault ? EVA_ALERT_RGB : (asset.hairClipRgb || neoRgb);
        const hcInt = (0.28 + 0.34 * pwrRatio) * breathPulse * alphaWeight;
        for (let i = 0; i < asset.hairClips.length; i++) {
          const hx = imgLeft + entry.fw * asset.hairClips[i][0];
          const hy = imgTop + entry.fh * asset.hairClips[i][1];
          ctx.drawRadialGlow(hx, hy, Math.max(3.5, entry.fw * 0.024), rgba(hcRgb, hcInt * 0.75), "rgba(0, 0, 0, 0)");
          ctx.fillCircle(hx, hy, Math.max(1.2, 1.5 * u), `rgba(255, 255, 255, ${(hcInt * 0.85).toFixed(3)})`);
        }
      }

      if (asset.collarNodes && asset.collarNodes.length > 0 && !vc.isPark) {
        const cnRgb = vc.isFault ? EVA_ALERT_RGB : (asset.collarRgb || neoRgb);
        const cnInt = (0.22 + 0.30 * pwrRatio) * breathPulse * alphaWeight;
        for (let i = 0; i < asset.collarNodes.length; i++) {
          const nx = imgLeft + entry.fw * asset.collarNodes[i][0];
          const ny = imgTop + entry.fh * asset.collarNodes[i][1];
          ctx.drawRadialGlow(nx, ny, Math.max(3.2, entry.fw * 0.022), rgba(cnRgb, cnInt * 0.65), "rgba(0, 0, 0, 0)");
        }
      }
    }

    if (!isAdditivePass && !asset.isPilot && alphaWeight > 0.40 && !vc.isPark) {
      if (asset.eyeGlow && asset.eyes && asset.eyes.length > 0) {
        const isBsk = asset.key === "berserk";
        const eyeIntensity = ZeewhoUtils.clamp((isBsk ? 0.42 : 0.24) * breathPulse + 0.38 * vc.berserkMix + (vc.isFault ? 0.28 * vc.faultPulse : 0), 0, 0.78) * alphaWeight;
        const eCol = vc.isFault ? EVA_ALERT_RGB : (isBsk ? EVA_AMBER_RGB : vc.eyeRgb);
        const flareW = entry.fw * (isBsk ? 0.088 : 0.052);
        for (let i = 0; i < asset.eyes.length; i++) {
          const ex = imgLeft + entry.fw * asset.eyes[i][0];
          const ey = imgTop + entry.fh * asset.eyes[i][1];
          ctx.drawRadialGlow(ex, ey, Math.max(3.5, entry.fw * (isBsk ? 0.040 : 0.026)), rgba(eCol, eyeIntensity * 0.62), "rgba(0, 0, 0, 0)");
          if (isBsk || vc.berserkMix > 0.25 || vc.isFault || Math.sin(vc.now * 1.9) > 0.55) {
            ctx.fillLinearGradient(
              ex - flareW, ey - 0.75 * u, flareW * 2, 1.5 * u,
              ex - flareW, ey, ex + flareW, ey,
              ["rgba(255,255,255,0)", rgba(eCol, eyeIntensity * 0.72), `rgba(255,255,245,${(eyeIntensity * 0.80).toFixed(3)})`, rgba(eCol, eyeIntensity * 0.72), "rgba(255,255,255,0)"],
              [0, 0.30, 0.50, 0.70, 1],
              0
            );
          }
        }
      }

      if (asset.mouthGlow) {
        const mx = imgLeft + entry.fw * asset.mouthGlow[0];
        const my = imgTop + entry.fh * asset.mouthGlow[1];
        const mInt = ZeewhoUtils.clamp((0.36 + 0.44 * Math.max(pwrRatio, vc.berserkMix)) * breathPulse, 0, 0.85) * alphaWeight;
        ctx.drawRadialGlow(mx, my, Math.max(6, entry.fw * 0.068), rgba(EVA_AMBER_RGB, mInt * 0.45), "rgba(0, 0, 0, 0)");
        ctx.drawRadialGlow(mx, my, Math.max(4, entry.fw * 0.042), rgba([186, 255, 26], mInt * 0.68), "rgba(0, 0, 0, 0)");
      }

      if (asset.chestCore && asset.chestCoreRgb) {
        const ccx = imgLeft + entry.fw * asset.chestCore[0];
        const ccy = imgTop + entry.fh * asset.chestCore[1];
        const cInt = (0.14 + 0.26 * pwrRatio) * breathPulse * alphaWeight;
        ctx.drawRadialGlow(ccx, ccy, Math.max(6, entry.fw * 0.085), rgba(asset.chestCoreRgb, cInt), "rgba(0, 0, 0, 0)");
      }

      drawArmorMetallicSheen(ctx, imgLeft, imgTop, entry.fw, entry.fh, vc, alphaWeight);

      if (asset.key === "berserk" && !vc.isFault) {
        drawBerserkPlasmaArcs(ctx, imgLeft, imgTop, entry.fw, entry.fh, asset, vc, alphaWeight);
      }
    }

    ctx.restore();
  };

  for (let i = 0; i < heroList.length; i++) {
    if (heroList[i].skipSharpPass) continue;
    if (heroList[i].morphRig) {
      drawAlignedHeroBerserkPair(ctx, heroList[i], vc, motion, false);
    } else {
      renderEntry(heroList[i], false, 1);
    }
  }

  if (isBerserk && vc.mixBerserk > 0.72 && vc.berserkMix > 0.48) {
    for (let i = 0; i < heroList.length; i++) {
      if (heroList[i].asset.key === "berserk" && !heroList[i].skipSharpPass) {
        renderEntry(heroList[i], true, (vc.berserkMix - 0.48) * 0.26);
      }
    }
  }

  // =========================================================================
  // SHALLOW DEPTH-OF-FIELD PERIPHERAL OPTICAL BLUR + ATMOSPHERIC FLOOR MIST
  // Softly defocuses lower abdomen & far outer flanks with *_dof.png while keeping face/eyes 100% RAZOR SHARP!
  // =========================================================================
  drawPeripheralShallowDofPass(ctx, body, leftRect, rightRect, heroList, vc);
  drawDepthOfFieldVeil(ctx, body, leftRect, rightRect, purRgb, vc);

  // Mid-Air Volumetric Character Particles drifting BETWEEN Z1 Hero and Z2 Floating HUD!
  drawCenterStageParticlesFront(ctx, openRect, purRgb, neoRgb, vc);

  if (vc.switchScan > 0 && vc.switchScan < 1) {
    drawHolographicSwitchCurtain(ctx, openRect, purRgb, neoRgb, vc);
  }

  ctx.restore();
}

function drawPeripheralShallowDofPass(ctx, body, leftRect, rightRect, heroList, vc) {
  if (!heroList || heroList.length === 0) return;
  const spdNorm = vc.hasSpeed && !vc.isPark ? ZeewhoUtils.clamp(vc.speedKmh / vc.scaleMax, 0, 1) : 0;
  const blurStrength = 0.24 + 0.18 * spdNorm;
  const u = vc.u;

  const drawClippedDof = (rx, ry, rw, rh, alphaMul) => {
    if (rw <= 4 || rh <= 4) return;
    ctx.save();
    ctx.clipRect(rx, ry, rw, rh, 0);
    for (let i = 0; i < heroList.length; i++) {
      const e = heroList[i];
      if (!e.asset.dofPath || e.alphaW <= 0.02) continue;
      ctx.save();
      ctx.translate(e.pivotX, e.pivotY);
      ctx.rotate(e.tiltDeg);
      ctx.scale(e.sx, e.sy);
      ctx.drawImage(e.asset.dofPath, 0, 0, e.fw, e.fh, {
        anchorX: e.asset.anchorX,
        anchorY: e.asset.anchorY,
        alpha: ZeewhoUtils.clamp(e.alphaW * blurStrength * alphaMul, 0, 0.55)
      });
      ctx.restore();
    }
    ctx.restore();
  };

  // Left outer flank behind frameless speed digits & right outer flank behind glass (face/eyes untouched!)
  drawClippedDof(body.x, body.y, Math.max(0, leftRect.right - body.x + Math.round(14 * u)), body.h, 1.0);
  drawClippedDof(rightRect.x - Math.round(14 * u), body.y, Math.max(0, body.right - (rightRect.x - Math.round(14 * u))), body.h, 1.0);
  // Subtle lower abdomen atmospheric defocus along bottom 20%
  drawClippedDof(body.x, body.bottom - Math.round(body.h * 0.22), body.w, Math.round(body.h * 0.22), 0.72);
}

function drawDepthOfFieldVeil(ctx, body, leftRect, rightRect, purRgb, vc) {
  const u = vc.u;
  // Subtle left air-cushion darkening strictly behind frameless speed zone (keeps open center 0% veiled!)
  const leftVeilW = Math.max(60, (leftRect.right - body.x) + Math.round(28 * u));
  ctx.fillLinearGradient(
    body.x, body.y, leftVeilW, body.h,
    body.x, body.y, body.x + leftVeilW, body.y,
    ["rgba(4, 3, 10, 0.36)", "rgba(4, 3, 10, 0.24)", "rgba(4, 3, 10, 0.08)", "rgba(4, 3, 10, 0)"],
    [0, 0.72, 0.90, 1],
    0
  );

  // Subtle volumetric hangar mist pushing hero lower silhouette gently back into hangar depth
  const footScrimH = Math.round(body.h * 0.22);
  ctx.fillLinearGradient(
    body.x, body.bottom - footScrimH, body.w, footScrimH,
    body.x, body.bottom - footScrimH, body.x, body.bottom,
    ["rgba(4, 3, 10, 0)", rgba(mixRgb([4, 3, 10], purRgb, 0.14), 0.44), "rgba(4, 3, 10, 0.92)"],
    [0, 0.50, 1],
    0
  );
}

function drawDepthForegroundPedestalLip(ctx, body, openRect, vc, depth) {
  const u = vc.u;
  const activeAsset = vc.activeAsset || EVA_STAGE_ASSETS.hero;
  const cx = openRect.x + openRect.w * 0.50 + depth.z2X * 0.45;
  const purRgb = vc.isFault ? EVA_ALERT_RGB : vc.purpleRgb;
  const neoRgb = vc.isFault ? EVA_ALERT_RGB : vc.neonRgb;
  const pedY = body.bottom - Math.round(body.h * 0.125);
  const pedRx = Math.round(Math.min(openRect.w * 0.54, body.h * 0.47));
  const pedRy = Math.round(pedRx * 0.18);

  drawPedestalFrontArcHighlight(ctx, cx, pedY, pedRx, pedRy, purRgb, neoRgb, vc);

  const evaAlertTxt = formatHardwareAlertText(vc.hw, "EMERGENCY // SYSTEM FAULT", 22);
  const desigText = evaAlertTxt ? ("EMERGENCY // " + evaAlertTxt) : (activeAsset.pedestalTag || "EVANGELION // TEST TYPE-01");
  const desigCol = evaAlertTxt
    ? rgba(EVA_ALERT_RGB, vc.faultPulse)
    : (vc.subjectKey === "berserk" || vc.subjectKey === "asuka"
      ? "rgba(255, 212, 130, 0.94)"
      : (vc.subjectKey === "rei" ? "rgba(190, 242, 255, 0.92)" : "rgba(218, 210, 252, 0.90)"));
  const desigY = body.bottom - Math.round(6.5 * u);
  const desigFs = Math.max(8.2, Math.round(9.5 * u));
  const desigW = Math.min(openRect.w * 0.94, ctx.measureText(desigText, { size: desigFs, font: "din", weight: "bold", kern: 1.5 }).width + 18 * u);
  ctx.fillLinearGradient(
    cx - desigW * 0.6, desigY - 7 * u, desigW * 1.2, 14 * u,
    cx - desigW * 0.6, desigY, cx + desigW * 0.6, desigY,
    ["rgba(4, 3, 10, 0)", "rgba(4, 3, 10, 0.84)", "rgba(4, 3, 10, 0.84)", "rgba(4, 3, 10, 0)"],
    [0, 0.22, 0.78, 1],
    0
  );
  ctx.drawText(desigText, cx, desigY, {
    size: desigFs,
    font: "din",
    weight: "bold",
    align: "center",
    baseline: "middle",
    color: desigCol,
    kern: 1.5,
    maxWidth: openRect.w * 0.96
  });
}

function drawCenterStageAuraBack(ctx, stage, cx, cy, r, purRgb, neoRgb, vc) {
  const u = vc.u;
  if (vc.isFault) return;

  // REGEN inward-converging jade energy rings (universal regenerative feedback!)
  if (vc.isRegen) {
    for (let k = 0; k < 2; k++) {
      const p = ((vc.now * 0.65) + k * 0.5) % 1;
      const rr = r * (0.96 - 0.62 * p);
      ctx.strokeCircle(cx, cy, rr, rgba(EVA_REGEN_RGB, Math.sin(p * Math.PI) * 0.34), Math.max(1.1, 1.4 * u));
    }
  }

  // ASUKA: Dual counter-rotating Unit-02 crimson/gold hexagonal tactical reticles + angled high-speed light streaks
  if (vc.mixAsuka > 0.12) {
    const aW = vc.mixAsuka;
    const rot1 = (vc.now * 14) % 360;
    const rot2 = (-vc.now * 9.5) % 360;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot1);
    traceHexPath(ctx, 0, 0, r * 0.78);
    ctx.strokePath(rgba([255, 68, 52], 0.32 * aW), Math.max(1.1, 1.4 * u), "butt", "miter");
    ctx.restore();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot2);
    traceHexPath(ctx, 0, 0, r * 0.62);
    ctx.strokePath(rgba([255, 174, 42], 0.30 * aW), Math.max(1.0, 1.2 * u), "butt", "miter");
    for (let k = 0; k < 6; k++) {
      const rad = ((30 + k * 60) * Math.PI) / 180;
      ctx.drawLine(Math.cos(rad) * r * 0.56, Math.sin(rad) * r * 0.56, Math.cos(rad) * r * 0.68, Math.sin(rad) * r * 0.68, rgba([255, 200, 74], 0.48 * aW), Math.max(1.1, 1.4 * u), "butt");
    }
    ctx.restore();

    // 3 sleek diagonal speed-light streaks gliding dynamically behind Asuka
    const spdFactor = vc.hasSpeed ? ZeewhoUtils.clamp(vc.speedKmh / vc.scaleMax, 0.25, 1) : 0.35;
    for (let s = 0; s < 3; s++) {
      const phase = ((vc.now * (0.42 + 0.45 * spdFactor)) + s * 0.333) % 1;
      const sy = stage.y + stage.h * (0.14 + s * 0.22);
      const sx = stage.x - stage.w * 0.2 + phase * stage.w * 1.4;
      const len = stage.w * (0.28 + 0.14 * spdFactor);
      const fade = Math.sin(phase * Math.PI) * 0.26 * aW;
      ctx.drawLine(sx, sy + len * 0.24, sx + len, sy - len * 0.24, rgba(s % 2 === 0 ? [255, 178, 46] : [255, 68, 52], fade), Math.max(1.0, 1.4 * u), "round");
    }
  }

  // REI: Moon-white 6-point crystal geometric halo + gentle serene horizontal holographic scanline
  if (vc.mixRei > 0.12) {
    const rW = vc.mixRei;
    const rot = (vc.now * 5.2) % 360;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    for (let t = 0; t < 2; t++) {
      ctx.beginPath();
      for (let v = 0; v < 3; v++) {
        const rad = ((t * 60 + v * 120 - 90) * Math.PI) / 180;
        const px = Math.cos(rad) * r * 0.74;
        const py = Math.sin(rad) * r * 0.74;
        if (v === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokePath(rgba([178, 240, 255], (t === 0 ? 0.24 : 0.18) * rW), Math.max(0.9, 1.15 * u), "butt", "miter");
    }
    ctx.restore();

    // Gentle serene horizontal holographic light scan gliding downward across Unit-00 stage
    const scanP = (vc.now * 0.24) % 1;
    const scanY = stage.y + stage.h * (0.06 + 0.80 * scanP);
    const scanFade = Math.sin(scanP * Math.PI) * 0.26 * rW;
    ctx.fillLinearGradient(
      stage.x + stage.w * 0.08, scanY - 8 * u, stage.w * 0.84, 16 * u,
      stage.x, scanY - 8 * u, stage.x, scanY + 8 * u,
      ["rgba(69, 217, 255, 0)", rgba([168, 238, 255], scanFade), "rgba(69, 217, 255, 0)"],
      [0, 0.5, 1],
      0
    );
  }

  // SHINJI: Expanding concentric LCL bio-emerald synchronization rings
  if (vc.mixShinji > 0.12) {
    const sW = vc.mixShinji;
    for (let k = 0; k < 2; k++) {
      const pulse = ((vc.now * 0.48) + k * 0.5) % 1;
      const lclR = r * (0.40 + 0.46 * pulse);
      ctx.strokeCircle(cx, cy, lclR, rgba([46, 230, 184], (1 - pulse) * 0.28 * sW), Math.max(1.0, 1.3 * u));
    }
  }
}

function drawArmorMetallicSheen(ctx, imgLeft, imgTop, fw, fh, vc, alphaW) {
  // Subtle cool-silver diagonal specular reflection gliding gracefully across EVA-01 armor
  const sweep = (vc.now * 0.22) % 1;
  if (sweep > 0.45) return;
  const f = sweep / 0.45;
  const bandX = imgLeft + fw * (-0.15 + 1.30 * f);
  const bandW = fw * 0.14;
  const fade = Math.sin(f * Math.PI) * 0.13 * alphaW;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(imgLeft + fw * 0.22, imgTop + fh * 0.14);
  ctx.lineTo(imgLeft + fw * 0.78, imgTop + fh * 0.14);
  ctx.lineTo(imgLeft + fw * 0.82, imgTop + fh * 0.84);
  ctx.lineTo(imgLeft + fw * 0.18, imgTop + fh * 0.84);
  ctx.closePath();
  ctx.clipPath(false);
  ctx.fillLinearGradient(
    bandX - bandW, imgTop + fh * 0.16, bandW * 2, fh * 0.66,
    bandX - bandW, imgTop + fh * 0.24, bandX + bandW, imgTop + fh * 0.42,
    ["rgba(255,255,255,0)", `rgba(225,240,255,${fade.toFixed(3)})`, "rgba(255,255,255,0)"],
    [0, 0.5, 1],
    0
  );
  ctx.restore();
}

function drawBerserkPlasmaArcs(ctx, imgLeft, imgTop, fw, fh, asset, vc, alphaW) {
  const u = vc.u;
  const pwrRatio = vc.hasPower ? ZeewhoUtils.clamp(Math.abs(vc.powerW) / 5600, 0.35, 1) : 0.45;
  const arcIntensity = ZeewhoUtils.clamp((0.42 + 0.58 * Math.max(pwrRatio, vc.berserkMix)) * alphaW, 0, 1);
  if (arcIntensity <= 0.08) return;

  const tick = Math.floor(vc.now * 14);
  const hash = (n) => {
    const s = Math.sin(n * 127.1 + tick * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  const pL = asset.pylonTips ? asset.pylonTips[0] : [0.20, 0.18];
  const pR = asset.pylonTips ? asset.pylonTips[1] : [0.72, 0.13];
  const jaw = asset.mouthGlow || [0.44, 0.29];
  const core = asset.chestCore || [0.40, 0.54];

  const bolts = [
    [pL[0], pL[1], jaw[0], jaw[1], 11],
    [pR[0], pR[1], core[0], core[1], 29],
    [core[0], core[1], jaw[0], jaw[1], 47]
  ];

  for (let b = 0; b < bolts.length; b++) {
    const seg = bolts[b];
    const x0 = imgLeft + fw * seg[0];
    const y0 = imgTop + fh * seg[1];
    const x1 = imgLeft + fw * seg[2];
    const y1 = imgTop + fh * seg[3];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    const nx = -dy / len;
    const ny = dx / len;
    const steps = 6;
    const pts = [[x0, y0]];
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const jitter = (hash(seg[4] + i * 7) - 0.5) * fw * 0.072 * Math.sin(t * Math.PI);
      pts.push([x0 + dx * t + nx * jitter, y0 + dy * t + ny * jitter]);
    }
    pts.push([x1, y1]);

    // Outer molten amber-lime glow pass
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokePath(rgba(b === 1 ? EVA_AMBER_RGB : [186, 255, 26], 0.44 * arcIntensity), Math.max(2.2, 3.0 * u), "round", "miter");

    // Crisp hot-white core filament
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokePath(`rgba(255, 255, 240, ${(0.88 * arcIntensity).toFixed(3)})`, Math.max(0.95, 1.25 * u), "round", "miter");
  }
}

function drawCenterStageParticlesFront(ctx, stage, purRgb, neoRgb, vc) {
  const u = vc.u;
  const spdBoost = vc.hasSpeed && !vc.isPark ? ZeewhoUtils.clamp(vc.speedKmh / vc.scaleMax, 0, 1) : 0;

  // 1) ASUKA: 14 rising crimson & molten-gold ember sparks curling dynamically upward
  if (vc.mixAsuka > 0.12 && !vc.isFault) {
    const aW = vc.mixAsuka;
    const count = 14;
    for (let i = 0; i < count; i++) {
      const seed = i * 1.6180339;
      const life = ((vc.now * (0.28 + (i % 4) * 0.06 + 0.16 * spdBoost)) + seed) % 1;
      const edgeSide = (i % 2 === 0) ? (0.08 + ((i * 7) % 10) * 0.022) : (0.72 + ((i * 5) % 10) * 0.022);
      const sway = Math.sin(vc.now * 2.6 + seed * 4.0) * 10 * u;
      const px = stage.x + stage.w * edgeSide + sway;
      const py = stage.bottom - stage.h * (0.10 + life * 0.80);
      const fade = Math.sin(life * Math.PI) * aW;
      const r = Math.max(1.3, (1.4 + (i % 3) * 0.65) * u);
      const eCol = i % 3 === 0 ? [255, 214, 92] : (i % 2 === 0 ? [255, 152, 36] : [255, 62, 50]);
      ctx.drawRadialGlow(px, py, r * 3.4, rgba(eCol, 0.45 * fade), "rgba(0, 0, 0, 0)");
      ctx.fillCircle(px, py, r, `rgba(255, 246, 224, ${(0.88 * fade).toFixed(3)})`);
    }
  }

  // 2) REI: 14 slowly rising translucent LCL ice-cyan micro-bubbles with white specular highlight
  if (vc.mixRei > 0.12 && !vc.isFault) {
    const rW = vc.mixRei;
    const count = 14;
    for (let i = 0; i < count; i++) {
      const seed = i * 2.137;
      const life = ((vc.now * (0.13 + (i % 4) * 0.028)) + seed) % 1;
      const xFrac = (i % 2 === 0) ? (0.07 + ((i * 3) % 9) * 0.025) : (0.73 + ((i * 7) % 9) * 0.024);
      const drift = Math.sin(vc.now * 1.45 + seed * 3.2) * 7.5 * u;
      const px = stage.x + stage.w * xFrac + drift;
      const py = stage.bottom - stage.h * (0.10 + life * 0.82);
      const fade = Math.sin(life * Math.PI) * rW;
      const br = Math.max(2.0, (2.2 + (i % 4) * 1.15) * u);
      ctx.fillCircle(px, py, br, rgba([69, 217, 255], 0.10 * fade));
      ctx.strokeCircle(px, py, br, rgba([168, 238, 255], 0.48 * fade), Math.max(0.75, 0.9 * u));
      ctx.fillCircle(px - br * 0.34, py - br * 0.34, Math.max(0.8, br * 0.24), `rgba(240, 252, 255, ${(0.78 * fade).toFixed(3)})`);
    }
  }

  // 3) SHINJI: 12 rising violet-emerald neural sync dust motes
  if (vc.mixShinji > 0.12 && !vc.isFault) {
    const sW = vc.mixShinji;
    const count = 12;
    for (let i = 0; i < count; i++) {
      const seed = i * 1.917;
      const life = ((vc.now * (0.18 + (i % 3) * 0.045)) + seed) % 1;
      const xFrac = (i % 2 === 0) ? (0.08 + ((i * 5) % 8) * 0.024) : (0.74 + ((i * 3) % 8) * 0.024);
      const drift = Math.sin(vc.now * 1.8 + seed * 3.5) * 6.5 * u;
      const px = stage.x + stage.w * xFrac + drift;
      const py = stage.bottom - stage.h * (0.11 + life * 0.78);
      const fade = Math.sin(life * Math.PI) * sW;
      const r = Math.max(1.2, (1.3 + (i % 3) * 0.5) * u);
      const mCol = i % 2 === 0 ? [46, 230, 184] : [164, 140, 255];
      ctx.drawRadialGlow(px, py, r * 3.0, rgba(mCol, 0.38 * fade), "rgba(0, 0, 0, 0)");
      ctx.fillCircle(px, py, r, rgba(mCol, 0.82 * fade));
    }
  }

  // 4) EVA-01 / BERSERK: 10 subtle ionized hangar energy sparks along outer silhouette flanks
  const mechW = Math.max(vc.mixHero || 0, vc.mixBerserk || 0);
  if (mechW > 0.15 && !vc.isFault && !vc.isPark) {
    const isBsk = (vc.mixBerserk || 0) > 0.45;
    const count = isBsk ? 12 : 8;
    for (let i = 0; i < count; i++) {
      const seed = i * 1.732;
      const life = ((vc.now * ((isBsk ? 0.34 : 0.19) + (i % 3) * 0.05 + 0.14 * spdBoost)) + seed) % 1;
      const xFrac = (i % 2 === 0) ? (0.07 + ((i * 5) % 8) * 0.020) : (0.78 + ((i * 3) % 8) * 0.020);
      const px = stage.x + stage.w * xFrac + Math.sin(vc.now * 2.4 + seed * 4) * 5 * u;
      const py = stage.bottom - stage.h * (0.11 + life * 0.76);
      const fade = Math.sin(life * Math.PI) * mechW * (isBsk ? 0.92 : 0.62);
      const r = Math.max(1.1, (1.2 + (i % 2) * 0.6) * u);
      const sCol = isBsk ? (i % 2 === 0 ? EVA_AMBER_RGB : [186, 255, 26]) : (i % 2 === 0 ? neoRgb : purRgb);
      ctx.drawRadialGlow(px, py, r * 2.8, rgba(sCol, 0.36 * fade), "rgba(0, 0, 0, 0)");
      ctx.fillCircle(px, py, r, `rgba(248, 255, 232, ${(0.80 * fade).toFixed(3)})`);
    }
  }
}

function drawHolographicSwitchCurtain(ctx, stage, purRgb, neoRgb, vc) {
  const u = vc.u;
  const p = ZeewhoUtils.clamp(vc.switchScan, 0, 1);
  const fade = Math.sin(p * Math.PI);
  const scanY = stage.y + stage.h * p;
  const trailH = Math.round(stage.h * 0.16);
  ctx.fillLinearGradient(
    stage.x, scanY - trailH, stage.w, trailH,
    stage.x, scanY - trailH, stage.x, scanY,
    ["rgba(0, 0, 0, 0)", rgba(purRgb, 0.14 * fade), rgba(neoRgb, 0.34 * fade)],
    [0, 0.60, 1],
    0
  );
  ctx.fillLinearGradient(
    stage.x + stage.w * 0.04, scanY - 1.2 * u, stage.w * 0.92, 2.4 * u,
    stage.x + stage.w * 0.04, scanY, stage.x + stage.w * 0.96, scanY,
    ["rgba(255,255,255,0)", rgba(neoRgb, 0.85 * fade), `rgba(255,255,255,${(0.95 * fade).toFixed(3)})`, rgba(neoRgb, 0.85 * fade), "rgba(255,255,255,0)"],
    [0, 0.25, 0.5, 0.75, 1],
    0
  );
}

function drawHangarGantryTrusses(ctx, stage, purRgb, neoRgb, vc, parallaxX) {
  const u = vc.u;
  const pOff = parallaxX || 0;
  const topY = stage.y + Math.round(stage.h * 0.05);
  const botY = stage.bottom - Math.round(stage.h * 0.14);
  const trussH = Math.max(80, botY - topY);
  const trussW = Math.round(ZeewhoUtils.clamp(stage.w * (vc.isUltraWide ? 0.068 : 0.048), 12 * u, 36 * u));
  const insetX = Math.round(ZeewhoUtils.clamp(stage.w * (vc.isUltraWide ? 0.06 : 0.025), 6 * u, 42 * u));
  const trussCol = rgba(purRgb, vc.isUltraWide ? 0.24 : 0.16);
  const strutCol = rgba(purRgb, vc.isUltraWide ? 0.14 : 0.10);

  const drawColumn = (x0, isRight) => {
    const x1 = x0 + trussW;
    ctx.drawLine(x0, topY, x0, botY, trussCol, 1.0, "butt");
    ctx.drawLine(x1, topY, x1, botY, trussCol, 1.0, "butt");
    // Batched diagonal cross-truss bracing (single path!)
    const segs = 7;
    const stepY = trussH / segs;
    ctx.beginPath();
    for (let i = 0; i < segs; i++) {
      const yA = topY + i * stepY;
      const yB = yA + stepY;
      ctx.moveTo(x0, yA);
      ctx.lineTo(x1, yA);
      if (i % 2 === 0) {
        ctx.moveTo(x0, yA);
        ctx.lineTo(x1, yB);
      } else {
        ctx.moveTo(x1, yA);
        ctx.lineTo(x0, yB);
      }
    }
    ctx.moveTo(x0, botY);
    ctx.lineTo(x1, botY);
    ctx.strokePath(strutCol, 0.85, "butt", "miter");

    // Micro optical lock pips along inner rail of hangar cage
    const pipX = isRight ? x0 : x1;
    const pipCol = vc.isFault ? rgba(EVA_ALERT_RGB, vc.faultPulse) : rgba(neoRgb, 0.65);
    for (let p = 1; p <= 3; p++) {
      const py = topY + trussH * (p * 0.25);
      ctx.fillRect(pipX - 1.5 * u, py - 3.5 * u, 3.0 * u, 7.0 * u, pipCol, 1);
    }

    // Ultra-wide extended diagonal stabilizer arms bridging gantry toward A.T. Field ring
    if (vc.isUltraWide) {
      const armInX = isRight ? (x0 - 38 * u) : (x1 + 38 * u);
      ctx.drawLine(pipX, topY + trussH * 0.22, armInX, topY + trussH * 0.30, rgba(purRgb, 0.22), 1.0, "butt");
      ctx.drawLine(pipX, topY + trussH * 0.74, armInX, topY + trussH * 0.68, rgba(purRgb, 0.22), 1.0, "butt");
    }
  };

  drawColumn(stage.x + insetX + pOff, false);
  drawColumn(stage.right - insetX - trussW + pOff, true);
}

function drawCenterAtFieldReticle(ctx, cx, cy, r, purRgb, neoRgb, vc) {
  const u = vc.u;

  // 1) Berserk Golden-Amber 4-Layer Expanding Octagonal A.T. Field Interference Waves
  if (vc.berserkMix > 0.08 && !vc.isFault) {
    const rotBase = (vc.now * 16) % 45;
    for (let k = 0; k < 4; k++) {
      const expand = 0.94 + k * 0.075 + 0.018 * Math.sin(vc.now * 5.6 - k * 1.1);
      const ringA = vc.berserkMix * (0.44 - k * 0.088);
      const colRgb = k === 0 ? [255, 214, 96] : EVA_AMBER_RGB;
      traceOctagonPath(ctx, cx, cy, r * expand, 22.5 + (k % 2 === 0 ? rotBase * 0.28 : -rotBase * 0.24));
      ctx.strokePath(rgba(colRgb, ringA), Math.max(1.0, (2.2 - k * 0.35) * u), "butt", "miter");
    }
  }

  // 2) Sculptural 135°-Lit Dual-Layer Octagonal A.T. Field Optical Frame
  const outerOctR = r * 1.00;
  const innerOctR = r * 0.935;
  traceOctagonPath(ctx, cx, cy, outerOctR, 22.5);
  ctx.strokePath(rgba(purRgb, 0.42), Math.max(1.3, 1.7 * u), "butt", "miter");
  traceOctagonPath(ctx, cx, cy, innerOctR, 22.5);
  ctx.strokePath("rgba(222, 214, 252, 0.22)", Math.max(0.85, 1.0 * u), "butt", "miter");

  // 8 precision optical vertex lock nodes on the octagonal frame
  for (let k = 0; k < 8; k++) {
    const rad = ((22.5 + k * 45) * Math.PI) / 180;
    const vx = cx + Math.cos(rad) * ((outerOctR + innerOctR) * 0.5);
    const vy = cy + Math.sin(rad) * ((outerOctR + innerOctR) * 0.5);
    ctx.fillCircle(vx, vy, Math.max(1.6, 2.0 * u), k % 2 === 0 ? rgba(neoRgb, 0.78) : rgba(purRgb, 0.65));
  }

  // 3) Batched 72-Tick Rotating Optical Vernier Ring (2 crisp paths!)
  const speedBoost = vc.hasSpeed ? ZeewhoUtils.clamp(vc.speedKmh / vc.scaleMax, 0, 1) : 0;
  const retRot = (vc.now * (4.0 + 10.0 * speedBoost + 8.0 * vc.berserkMix)) % 360;
  const tickR = r * 0.875;
  const minorCol = rgba(vc.berserkMix > 0.45 ? EVA_AMBER_RGB : purRgb, 0.28);
  const majorCol = rgba(vc.berserkMix > 0.45 ? EVA_AMBER_RGB : neoRgb, 0.44);

  ctx.beginPath();
  for (let i = 0; i < 72; i++) {
    if (i % 6 === 0) continue;
    const rad = ((retRot + i * 5) * Math.PI) / 180;
    const cA = Math.cos(rad);
    const sA = Math.sin(rad);
    ctx.moveTo(cx + cA * (tickR - r * 0.022), cy + sA * (tickR - r * 0.022));
    ctx.lineTo(cx + cA * tickR, cy + sA * tickR);
  }
  ctx.strokePath(minorCol, 0.85, "butt", "miter");

  ctx.beginPath();
  for (let i = 0; i < 72; i += 6) {
    const rad = ((retRot + i * 5) * Math.PI) / 180;
    const cA = Math.cos(rad);
    const sA = Math.sin(rad);
    ctx.moveTo(cx + cA * (tickR - r * 0.044), cy + sA * (tickR - r * 0.044));
    ctx.lineTo(cx + cA * tickR, cy + sA * tickR);
  }
  ctx.strokePath(majorCol, 1.15, "butt", "miter");

  // 4) 4 Counter-Rotating Luminous Neon-Green Arc Brackets + Inner Glass Octagon
  const bRot = (-vc.now * (3.0 + 7.0 * vc.berserkMix)) % 360;
  for (let q = 0; q < 4; q++) {
    const a0 = bRot + q * 90 + 16;
    ctx.drawArc(cx, cy, r * 0.805, a0, a0 + 24, rgba(neoRgb, 0.36 + 0.18 * vc.berserkMix), Math.max(1.3, 1.7 * u), "butt");
  }
  traceOctagonPath(ctx, cx, cy, r * 0.72, 22.5 - bRot * 0.22);
  ctx.strokePath(rgba(purRgb, 0.16), 0.9, "butt", "miter");
}

function drawOctagonalLaunchPedestal(ctx, cx, cy, rx, ry, purRgb, neoRgb, vc) {
  const u = vc.u;
  const pwrRatio = vc.hasPower && !vc.isPark ? ZeewhoUtils.clamp(Math.abs(vc.powerW) / 5600, 0, 1) : 0;
  const deckRgb = vc.isFault ? EVA_ALERT_RGB : (vc.isRegen ? EVA_REGEN_RGB : (vc.berserkMix > 0.40 ? EVA_AMBER_RGB : neoRgb));

  // Perspective elliptical core glow beneath pedestal
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / Math.max(1, rx));
  ctx.drawRadialGlow(0, 0, rx * 1.18, rgba(purRgb, 0.34 + 0.18 * pwrRatio), "rgba(0, 0, 0, 0)");
  ctx.drawRadialGlow(0, 0, rx * 0.68, rgba(deckRgb, 0.24 + 0.26 * Math.max(pwrRatio, vc.berserkMix)), "rgba(0, 0, 0, 0)");

  // Berserk expanding golden-amber energy shockwave ripples radiating across the launch pad!
  if (vc.berserkMix > 0.25 && !vc.isFault) {
    for (let k = 0; k < 2; k++) {
      const sp = ((vc.now * 0.75) + k * 0.5) % 1;
      traceOctagonPath(ctx, 0, 0, rx * (0.48 + 0.68 * sp), 22.5);
      ctx.strokePath(rgba(EVA_AMBER_RGB, (1 - sp) * 0.55 * vc.berserkMix), Math.max(1.5, 2.2 * u), "butt", "miter");
    }
  }

  // REGEN inward-converging emerald energy wave contracting onto launch deck
  if (vc.isRegen && !vc.isFault) {
    const rp = (vc.now * 0.85) % 1;
    traceOctagonPath(ctx, 0, 0, rx * (1.12 - 0.64 * rp), 22.5);
    ctx.strokePath(rgba(EVA_REGEN_RGB, Math.sin(rp * Math.PI) * 0.62), Math.max(1.6, 2.2 * u), "butt", "miter");
  }

  // Outer & inner foreshortened machined octagonal launch pad rings
  traceOctagonPath(ctx, 0, 0, rx, 22.5);
  ctx.fillPath("rgba(10, 7, 22, 0.78)", false);
  ctx.strokePath(rgba(purRgb, 0.62), Math.max(1.8, 2.4 * u), "butt", "miter");

  traceOctagonPath(ctx, 0, 0, rx * 0.78, 22.5);
  ctx.strokePath(rgba(deckRgb, 0.48 + 0.32 * pwrRatio), Math.max(1.4, 1.8 * u), "butt", "miter");

  // Dynamic glowing launch-deck energy fissures radiating across pedestal under drive/berserk!
  const fisAlpha = 0.24 + 0.64 * Math.max(pwrRatio, vc.berserkMix);
  const fissureAngles = [20, 68, 118, 162, 206, 294, 338];
  ctx.beginPath();
  for (let i = 0; i < fissureAngles.length; i++) {
    const a = (fissureAngles[i] * Math.PI) / 180;
    const r0 = rx * 0.26;
    const r1 = rx * (0.58 + 0.34 * ((i % 3) * 0.33 + 0.34) * (0.5 + 0.5 * Math.max(pwrRatio, vc.berserkMix)));
    const aMid = a + (i % 2 === 0 ? 0.11 : -0.11);
    const rMid = (r0 + r1) * 0.54;
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(aMid) * rMid, Math.sin(aMid) * rMid);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
  }
  ctx.strokePath(rgba(deckRgb, fisAlpha), Math.max(1.5, 2.2 * u), "round", "miter");
  ctx.restore();
}

function drawPedestalFrontArcHighlight(ctx, cx, cy, rx, ry, purRgb, neoRgb, vc) {
  const u = vc.u;
  const frontRgb = vc.isFault ? EVA_ALERT_RGB : (vc.berserkMix > 0.45 ? EVA_AMBER_RGB : neoRgb);
  // Crisp luminous foreground rim along bottom edge of octagonal pedestal (overlapping foot scrim for 3D depth)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / Math.max(1, rx));
  ctx.drawArc(0, 0, rx * 0.96, 22, 158, rgba(frontRgb, 0.58 + 0.28 * vc.berserkMix), Math.max(2.0, 2.8 * u), "round");
  ctx.restore();
}

// ============================================================================
// 4. Left Wing — T0 Frameless 3D Combat Speed + VisionOS Frosted-Glass Power & A10 Tiles
// ============================================================================

function drawCrispText(ctx, text, x, y, style, u) {
  const s = u || 1;
  ctx.drawText(text, x, y + Math.max(0.8, 1.0 * s), Object.assign({}, style, { color: "rgba(2, 1, 8, 0.72)" }));
  ctx.drawText(text, x + Math.max(0.9, 1.2 * s), y + Math.max(1.2, 1.8 * s), Object.assign({}, style, { color: "rgba(2, 1, 8, 0.90)" }));
  ctx.drawText(text, x, y, style);
}

function drawLeftCombatSpeedDeck(ctx, rect, d, vc) {
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;

  // Vertical architecture with real OPEN-AIR BREATHING GAPS so the monumental hero peeks between floating tiers:
  //   Tier 1 (Top ~52%): 100% FRAMELESS 3D Giant Speed + 18-Step SYNC + 17-Cell V-Ladder hovering in air!
  //   [Open Air Gap]
  //   Tier 2 (Mid-Lower ~20.5%): Compact Floating VisionOS Frosted-Glass Power Tile
  //   [Open Air Gap]
  //   Tier 3 (Bottom ~24.0%): Floating VisionOS Frosted-Glass A10 Sync Oscilloscope Tile
  const airGap = Math.round(ZeewhoUtils.clamp(h * 0.022, 7 * u, 13 * u));
  const scopeH = Math.round(ZeewhoUtils.clamp(h * 0.240, 82 * u, 146 * u));
  const powerTileH = Math.round(ZeewhoUtils.clamp(h * 0.205, 72 * u, 120 * u));
  const scopeY = rect.bottom - scopeH;
  const powerY = scopeY - airGap - powerTileH;
  const framelessH = Math.max(145, powerY - airGap - y);

  // --- TIER 1 (FRAMELESS — NO ENCLOSING BLACK BOX!): 18-Step SYNC + 17-Cell V-Ladder + 3D Giant Speed + Gear ---
  const inX = x + Math.round(2 * u);
  const inW = Math.max(152, w - Math.round(4 * u));

  // 1A) Floating 18-Step Rising SYNC Header
  const hdrH = Math.round(ZeewhoUtils.clamp(framelessH * 0.215, 40 * u, 60 * u));
  drawLeftSteppedSyncHeader(ctx, makeRect(inX, y, inW, hdrH), vc);

  const midTop = y + hdrH + Math.round(4 * u);
  const midBot = y + framelessH;
  const midH = Math.max(100, midBot - midTop);

  // 1B) Far-left 17-Cell V-Wing Slanted Armor Power Ladder floating cleanly in air
  const ladderW = Math.round(ZeewhoUtils.clamp(inW * 0.122, 24 * u, 40 * u));
  const ladderGap = Math.round(ZeewhoUtils.clamp(inW * 0.026, 6 * u, 11 * u));
  drawVerticalVWingPowerLadder(ctx, makeRect(inX, midTop + Math.round(2 * u), ladderW, midH - Math.round(4 * u)), vc, 17);

  // Main T0 Frameless Speed + Velocity Rail + Gear/Mode Cluster
  const coreX = inX + ladderW + ladderGap;
  const coreW = Math.max(128, inW - ladderW - ladderGap);

  // 1C) Sleek Linear Velocity Redline Bar floating above giant 3D speed digits
  const velBarH = Math.max(5.0, Math.round(6.4 * u));
  const velBarY = midTop + Math.round(2 * u);
  drawLeftVelocityMicroRail(ctx, coreX, velBarY, coreW, velBarH, vc);
  const velBot = velBarY + velBarH + Math.round(5.5 * u);

  // 1D) Machined Chamfered Gear Window [P/D/R/G/!] + Mode Row anchored cleanly at bottom of frameless tier
  const gearH = Math.round(ZeewhoUtils.clamp(midH * 0.165, 22 * u, 34 * u));
  const gearW = Math.round(gearH * 1.08);
  const gearRowY = midBot - Math.round(gearH * 0.54);
  const gearTop = gearRowY - gearH * 0.5 - Math.round(4 * u);

  // 1E) GIANT +15% BIGGER FRAMELESS 3D FLOATING SPEED DIGITS (geometrically centered -> zero clash at any scale!)
  const digitBandH = Math.max(52, gearTop - velBot);
  const maxDigHByW = Math.floor((coreW * 0.95) / 1.98);
  const rawDigH = midH * 0.585 * vc.speedFontScale;
  const digH = Math.round(ZeewhoUtils.clamp(Math.min(rawDigH, maxDigHByW, digitBandH * 0.88), 44 * u, 146 * u));
  const spdCy = Math.round((velBot + gearTop) * 0.50);
  const spdVal = vc.hasSpeed ? Math.min(999, Math.max(0, vc.speedInt)) : null;

  drawEvaSpeed3(ctx, coreX + coreW * 0.49, spdCy, digH, spdVal, vc, u, true);

  // Gear Window with physical cast drop shadow onto hero behind
  const gearText = vc.isFault ? "!" : (vc.gear || (vc.bleOn ? "D" : "G"));
  const gearCol = vc.isFault
    ? EVA_ALERT_HEX
    : (gearText === "P" ? "#B4AECB" : (gearText === "R" ? EVA_AMBER_HEX : (gearText === "G" ? "#5CB8FF" : "#FAF8FF")));
  const purRgb = vc.isFault ? EVA_ALERT_RGB : vc.purpleRgb;
  const neoRgb = vc.isFault ? EVA_ALERT_RGB : vc.neonRgb;

  const gearCham = Math.max(3, Math.round(gearH * 0.18));
  const gearY = gearRowY - gearH * 0.5;
  traceChamferRectPath(ctx, coreX + 2.5 * u, gearY + 4.0 * u, gearW, gearH, gearCham);
  ctx.fillPath("rgba(0, 0, 0, 0.55)", false);
  ctx.save();
  traceChamferRectPath(ctx, coreX, gearY, gearW, gearH, gearCham);
  ctx.clipPath(false);
  ctx.fillLinearGradient(coreX, gearY, gearW, gearH, coreX, gearY, coreX, gearY + gearH, ["#0E0A1E", "#221844", "#0D0A1A"], [0, 0.5, 1], 0);
  ctx.restore();
  traceChamferRectPath(ctx, coreX, gearY, gearW, gearH, gearCham);
  const gearBorder = vc.isFault
    ? rgba(EVA_ALERT_RGB, vc.faultPulse)
    : (gearText === "R" ? rgba(EVA_AMBER_RGB, 0.88) : rgba(purRgb, 0.88));
  ctx.strokePath(gearBorder, Math.max(1.2, 1.45 * u), "butt", "miter");
  ctx.drawLine(coreX + gearCham, gearY + 1, coreX + gearW - gearCham, gearY + 1, "rgba(255, 255, 255, 0.48)", 1.0, "butt");
  drawEvaGlyph(ctx, gearText, coreX + gearW * 0.5, gearRowY, gearW * 0.50, gearH * 0.60, gearCol);

  const infoX = coreX + gearW + Math.round(9 * u);
  const modeTxt = vc.bleOn ? (vc.modeSpec.en + " · " + vc.modeSpec.zh) : "GPS · 独立测速";
  const modeFs = Math.max(10.5, Math.round(ZeewhoUtils.clamp(midH * 0.082, 11 * u, 19 * u)));
  drawCrispText(ctx, modeTxt, infoX, gearRowY - Math.round(gearH * 0.17), {
    size: modeFs,
    font: "din",
    weight: "heavy",
    align: "left",
    baseline: "middle",
    color: vc.isFault ? EVA_ALERT_HEX : (vc.bleOn ? rgbStr(neoRgb) : "#5CB8FF"),
    maxWidth: coreW - gearW - Math.round(14 * u)
  }, u);

  const subStatusTxt = vc.isFault
    ? "EMERGENCY"
    : (vc.isCruise ? "CRUISE" : (vc.isPark ? "STANDBY · 驻车" : "KM/H"));
  const subStatusCol = vc.isFault
    ? rgba(EVA_ALERT_RGB, vc.faultPulse)
    : (vc.isCruise ? EVA_CRUISE_HEX : (vc.isPark ? EVA_AMBER_HEX : "rgba(222, 214, 248, 0.90)"));
  drawCrispText(ctx, subStatusTxt, infoX, gearRowY + Math.round(gearH * 0.32), {
    size: Math.max(8.5, Math.round(modeFs * 0.72)),
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: subStatusCol,
    kern: 1.4,
    maxWidth: coreW - gearW - Math.round(14 * u)
  }, u);

  // --- TIER 2 (Compact Floating VisionOS Frosted-Glass Power Tile with real air gaps above & below!) ---
  const powerPan = makeRect(x, powerY, w, powerTileH);
  drawNervTacticalPanel(ctx, powerPan, null, vc.isRegen ? EVA_REGEN_RGB : vc.purpleRgb, vc, false);

  const pPadX = Math.round(ZeewhoUtils.clamp(w * 0.040, 8 * u, 13 * u));
  const pPadY = Math.round(ZeewhoUtils.clamp(powerTileH * 0.09, 6 * u, 10 * u));
  const pX = powerPan.x + pPadX;
  const pY = powerPan.y + pPadY;
  const pW = Math.max(120, powerPan.w - pPadX * 2);
  const pH = Math.max(54, powerPan.h - pPadY * 2);

  const bat = d.battery || {};
  const pwrFmt = formatEvaPower(vc.hasPower ? vc.powerW : null, vc.powerUnitSet, vc.powerUseKw);
  const displayPeakW = resolveClampedPeakPower(bat, vc.bleOn, vc.hasPower, vc.powerW, vc.isRegen);
  const peakFmt = formatEvaPower(displayPeakW, vc.powerUnitSet, false);
  const isHighOut = vc.hasPower && vc.powerW >= 3800;

  const pwrLblFs = Math.max(8.8, Math.round(ZeewhoUtils.clamp(pH * 0.135, 8.8 * u, 11.5 * u)));
  const pwrValFs = Math.round(ZeewhoUtils.clamp(pH * 0.31, 17 * u, 28 * u));
  const pLblY = pY + Math.round(pwrLblFs * 0.55);
  const pValY = pY + Math.round(pH * 0.41);
  const horizonY = pY + Math.round(pH * 0.735);

  drawCrispText(ctx, vc.isRegen ? "实时功率 · REGEN" : "实时功率", pX, pLblY, {
    size: pwrLblFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: vc.isRegen ? EVA_REGEN_HEX : "#B8B0DA",
    maxWidth: pW * 0.56
  }, u);
  drawCrispText(ctx, "峰值 " + peakFmt.full, pX + pW, pLblY, {
    size: pwrLblFs,
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: !vc.hasPower ? "#8A84A8" : (vc.isRegen ? "rgba(42, 238, 176, 0.94)" : "#DDD7F6"),
    monoDigits: true,
    maxWidth: pW * 0.44
  }, u);

  const pwrNumCol = !vc.hasPower ? "#7C7698" : (vc.isRegen ? EVA_REGEN_HEX : (isHighOut ? "#FFF4DC" : "#FFFFFF"));
  const pwrUnitCol = !vc.hasPower ? "#7C7698" : (vc.isRegen ? "rgba(42, 238, 176, 0.92)" : (isHighOut ? EVA_AMBER_HEX : rgba(vc.neonRgb, 0.95)));
  const pNumStyle = { size: pwrValFs, font: "din", weight: "heavy", align: "left", baseline: "middle", color: pwrNumCol, monoDigits: true };
  const pNumW = Math.min(pW * 0.64, ctx.measureText(pwrFmt.num, pNumStyle).width);
  drawCrispText(ctx, pwrFmt.num, pX, pValY, Object.assign({ maxWidth: pW * 0.64 }, pNumStyle), u);
  drawCrispText(ctx, pwrFmt.unit, pX + pNumW + Math.round(5 * u), pValY + Math.round(pwrValFs * 0.12), {
    size: Math.max(10, Math.round(pwrValFs * 0.48)),
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: pwrUnitCol
  }, u);

  // Bidirectional Zero-Point Power Horizon inside compact Power Tile
  drawEvaPowerHorizon(ctx, makeRect(pX, horizonY - Math.round(6 * u), pW, Math.round(12 * u)), horizonY, pX, vc, false, true);

  // --- TIER 3 (Bottom): VisionOS Frosted-Glass Dual-Channel A10 Sync Oscilloscope ---
  const scopePanel = makeRect(x, scopeY, w, scopeH);
  drawNervTacticalPanel(ctx, scopePanel, null, vc.isRegen ? EVA_REGEN_RGB : vc.neonRgb, vc, vc.isFault);
  const sPadX = Math.round(8 * u);
  const sPadY = Math.round(8 * u);
  const scopeInner = makeRect(scopePanel.x + sPadX, scopePanel.y + sPadY, Math.max(80, scopePanel.w - sPadX * 2), Math.max(48, scopePanel.h - sPadY * 2));

  if (vc.showSyncScope) {
    drawDualChannelA10Scope(ctx, scopeInner, vc, true);
  } else {
    drawCompactEnergySummary(ctx, scopeInner, d, vc);
  }
}

function drawLeftSteppedSyncHeader(ctx, rect, vc) {
  // Authentic NinebotDash Upper-Left 18-Step Rising Sync Header + Tactical Caution Cap + Designation
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;
  const isEmerg = vc.isFault || vc.isLowSoc;

  // Top micro-row: Diagonal caution emblem + Subject/Mode Callsign + SYNC xx.x%
  const capW = Math.round(24 * u);
  const capH = Math.max(7, Math.round(9 * u));
  const rowCy = y + Math.round(capH * 0.72);
  ctx.save();
  ctx.clipRect(x, rowCy - capH * 0.5, capW, capH, 1.5);
  ctx.fillRect(x, rowCy - capH * 0.5, capW, capH, "rgba(18, 12, 34, 0.95)", 0);
  ctx.beginPath();
  for (let sx = x - 8; sx < x + capW + 8; sx += 7 * u) {
    ctx.moveTo(sx, rowCy + capH * 0.5);
    ctx.lineTo(sx + 5 * u, rowCy - capH * 0.5);
    ctx.lineTo(sx + 8.5 * u, rowCy - capH * 0.5);
    ctx.lineTo(sx + 3.5 * u, rowCy + capH * 0.5);
    ctx.closePath();
  }
  ctx.fillPath(isEmerg ? EVA_ALERT_HEX : rgbStr(vc.neonRgb), false);
  ctx.restore();

  const callsign = vc.isFault
    ? "故障告警 // FAULT"
    : ((vc.activeAsset && vc.activeAsset.callsign) || "初号觉醒 // EVA-01");
  const hdrFs = Math.max(9.2, Math.round(ZeewhoUtils.clamp(h * 0.20, 9.5 * u, 13 * u)));
  drawCrispText(ctx, callsign, x + capW + Math.round(7 * u), rowCy, {
    size: hdrFs,
    font: "din",
    weight: "heavy",
    align: "left",
    baseline: "middle",
    color: vc.isFault ? EVA_ALERT_HEX : "#F0ECFF",
    kern: 0.7,
    maxWidth: w - capW - Math.round(78 * u)
  }, u);

  const syncTxt = vc.bleOn ? ("SYNC " + vc.syncPct.toFixed(1) + "%") : "SYNC --%";
  drawCrispText(ctx, syncTxt, x + w, rowCy, {
    size: hdrFs,
    font: "din",
    weight: "heavy",
    align: "right",
    baseline: "middle",
    color: vc.isFault ? EVA_ALERT_HEX : (vc.bleOn ? rgbStr(vc.neonRgb) : "#787294"),
    monoDigits: true,
    maxWidth: Math.round(74 * u)
  }, u);

  // Bold 18-Segment Stepped Rising Track (bars 0..13 sleek terrace, bars 14..17 dramatic ascending stairs!)
  const bars = 18;
  const gap = Math.max(1.8, Math.round(2.4 * u));
  const barW = (w - gap * (bars - 1)) / bars;
  const baseLineY = y + h - Math.round(3 * u);
  const maxBarH = Math.max(14, baseLineY - (rowCy + capH * 0.5 + Math.round(5 * u)));

  const syncFrac = vc.bleOn ? ZeewhoUtils.clamp(vc.syncPct / 100, 0, 1) : 0;
  const litBars = Math.round(syncFrac * bars);

  ctx.fillRect(x, baseLineY + 1, w, 1, rgba(vc.purpleRgb, 0.36), 0);

  for (let i = 0; i < bars; i++) {
    const stepBoost = i >= 14 ? ((i - 13) / 4) : 0;
    const bh = Math.max(5.5, maxBarH * (0.42 + 0.58 * stepBoost));
    const bx = x + i * (barW + gap);
    const by = baseLineY - bh;
    const isLit = vc.bleOn && i < litBars;

    let col;
    let capCol = "rgba(255, 255, 255, 0.52)";
    if (!isLit) {
      col = "rgba(28, 22, 48, 0.78)";
      capCol = "rgba(164, 148, 218, 0.16)";
    } else if (vc.isFault) {
      col = rgba(EVA_ALERT_RGB, vc.faultPulse);
      capCol = "rgba(255, 220, 224, 0.78)";
    } else if (i >= 14) {
      col = rgbStr(vc.neonRgb);
      capCol = vc.pal.neonHot;
    } else if (i >= 10) {
      col = EVA_AMBER_HEX;
      capCol = "#FFF0C8";
    } else {
      col = rgbStr(vc.purpleRgb);
      capCol = "#E6D6FF";
    }
    ctx.fillRect(bx, by, barW, bh, col, 0.8);
    ctx.fillRect(bx, by, barW, Math.max(1.4, Math.min(2.6 * u, bh * 0.22)), capCol, 0.5);
  }
}

function drawVerticalVWingPowerLadder(ctx, rect, vc, cellCount) {
  // Authentic NinebotDash 17-Cell V-Wing Slanted Armor Power Ladder + Outer Neon-Green V-Spine Rib!
  const u = vc.u;
  const cells = cellCount || 17;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;

  const purRgb = vc.isFault ? EVA_ALERT_RGB : vc.purpleRgb;
  const neoRgb = vc.isFault ? EVA_ALERT_RGB : vc.neonRgb;
  const hasPwr = vc.hasPower && !vc.isPark;
  const isReg = hasPwr && vc.isRegen;
  const ratio = !hasPwr
    ? 0
    : (isReg
      ? ZeewhoUtils.clamp(Math.abs(vc.powerW) / 2000, 0.08, 1)
      : ZeewhoUtils.clamp(Math.max(0, vc.powerW) / 5600, 0, 1));
  const litCount = Math.ceil(ratio * cells);

  const midY = y + h * 0.50;
  const apexBulge = Math.min(w * 0.34, 11 * u); // Outward-left V-wing chevron peak at middle!
  const cellThick = Math.max(9, w - apexBulge - 4 * u);
  const stepH = h / cells;
  const gapY = Math.max(1.6, stepH * 0.20);
  const slantY = Math.min(stepH * 0.36, 4.5 * u);

  // Outer continuous neon-green V-wing structural spine rib hugging left profile
  const spineTopX = x + apexBulge;
  const spineMidX = x;
  const spineBotX = x + apexBulge;
  ctx.beginPath();
  ctx.moveTo(spineTopX, y + 2);
  ctx.lineTo(spineMidX, midY);
  ctx.lineTo(spineBotX, y + h - 2);
  ctx.strokePath(
    isReg ? rgba(EVA_REGEN_RGB, 0.88) : rgba(neoRgb, 0.56 + 0.40 * ratio),
    Math.max(1.5, 2.0 * u),
    "round",
    "miter"
  );

  // 17 individual beveled slanted parallelogram cells along the V-chevron
  for (let i = 0; i < cells; i++) {
    // i = 0 is bottom cell, i = cells - 1 is top cell
    const cyNorm = 1 - (i + 0.5) / cells; // 1 at bottom, 0 at top
    const cellTopY = y + h - (i + 1) * stepH + gapY * 0.5;
    const cellBotY = y + h - i * stepH - gapY * 0.5;
    const vDist = Math.abs(cyNorm - 0.5) * 2; // 0 at middle apex, 1 at top/bottom ends
    const xLeft = x + 3.5 * u + apexBulge * vDist;
    const xRight = xLeft + cellThick;
    const sDir = cyNorm < 0.5 ? slantY : -slantY;

    const idxFromOrigin = isReg ? (cells - 1 - i) : i;
    const isLit = hasPwr && ratio > 0.01 && idxFromOrigin < litCount;

    let fillCol = "rgba(26, 20, 46, 0.68)";
    let strokeCol = "rgba(156, 134, 218, 0.22)";
    if (isLit) {
      const f = idxFromOrigin / Math.max(1, cells - 1);
      if (isReg) {
        fillCol = f > 0.65 ? "#78FFD4" : EVA_REGEN_HEX;
        strokeCol = "rgba(200, 255, 238, 0.55)";
      } else if (vc.isFault) {
        fillCol = rgba(EVA_ALERT_RGB, vc.faultPulse);
        strokeCol = "rgba(255, 190, 195, 0.65)";
      } else if (f >= 0.78) {
        fillCol = f >= 0.90 ? EVA_ALERT_HEX : EVA_AMBER_HEX;
        strokeCol = "rgba(255, 235, 200, 0.65)";
      } else if (f >= 0.44) {
        fillCol = rgbStr(neoRgb);
        strokeCol = "rgba(235, 255, 210, 0.55)";
      } else {
        fillCol = rgbStr(purRgb);
        strokeCol = "rgba(220, 198, 255, 0.48)";
      }
    }

    ctx.beginPath();
    ctx.moveTo(xLeft, cellTopY + sDir);
    ctx.lineTo(xRight, cellTopY);
    ctx.lineTo(xRight, cellBotY);
    ctx.lineTo(xLeft, cellBotY + sDir);
    ctx.closePath();
    ctx.fillPath(fillCol, false);
    ctx.strokePath(strokeCol, 0.75, "butt", "miter");
  }
}

function drawLeftVelocityMicroRail(ctx, x, y, w, h, vc) {
  // Sleek linear velocity progress bar with ceramic redline glaze & razor cursor above giant speed digits
  const u = vc.u;
  const speedFrac = vc.hasSpeed ? ZeewhoUtils.clamp(vc.speedKmh / vc.scaleMax, 0, 1) : 0;
  const redFrac = ZeewhoUtils.clamp(vc.redlinePct / 100, 0.65, 0.95);
  const redX = x + w * redFrac;
  const purRgb = vc.isFault ? EVA_ALERT_RGB : vc.purpleRgb;
  const neoRgb = vc.isFault ? EVA_ALERT_RGB : vc.neonRgb;
  const redRgb = vc.pal.redlineRgb;

  // Recessed track
  ctx.fillRect(x, y, w, h, "rgba(18, 14, 34, 0.92)", 2);
  ctx.fillRect(redX, y, Math.max(2, x + w - redX), h, rgba(redRgb, 0.28), 1);
  ctx.fillRect(redX, y, Math.max(2, x + w - redX), 1.5, rgba(redRgb, 0.88), 0);

  if (speedFrac > 0.008 && !vc.isPark) {
    const activeW = Math.max(4, w * speedFrac);
    const inRed = speedFrac >= redFrac;
    ctx.fillLinearGradient(
      x, y, activeW, h,
      x, y, x + activeW, y,
      inRed ? [rgbStr(purRgb), rgbStr(neoRgb), rgbStr(redRgb)] : [rgbStr(purRgb), rgbStr(neoRgb), vc.pal.neonHot],
      [0, 0.62, 1],
      2
    );
    // Razor white velocity blade cursor (Controlled setShadow #1)
    const tipX = x + activeW;
    ctx.save();
    ctx.setShadow(7 * u, inRed ? vc.pal.redline : rgbStr(neoRgb), 0, 0);
    ctx.fillRect(tipX - 1.5 * u, y - 2 * u, Math.max(2.4, 3.0 * u), h + 4 * u, "#FFFFFF", 1);
    ctx.clearShadow();
    ctx.restore();
  }

  // Subtle 5-step major scale ticks along bottom edge of velocity rail (0, 20, 40, 60, 80, 100%)
  ctx.beginPath();
  for (let i = 0; i <= 10; i++) {
    const tx = x + (w * i) / 10;
    const th = (i % 2 === 0) ? 3.5 * u : 2.0 * u;
    ctx.moveTo(tx, y + h);
    ctx.lineTo(tx, y + h + th);
  }
  ctx.strokePath("rgba(196, 188, 232, 0.34)", 0.9, "butt", "miter");
}

function drawCompactEnergySummary(ctx, rect, d, vc) {
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;
  const bat = d.battery || {};

  const loadPct = vc.hasPower && !vc.isPark
    ? Math.round(ZeewhoUtils.clamp(Math.abs(vc.powerW) / (vc.isRegen ? 2000 : 6000), 0, 1) * 100)
    : null;
  const lblFs = Math.max(9.2, Math.round(11 * u));
  ctx.drawText("出力负荷  LOAD", x, y, {
    size: lblFs, font: "din", weight: "bold", align: "left", baseline: "top", color: "#9E96BE"
  });
  ctx.drawText(loadPct != null ? (loadPct + "%") : "--%", x + w, y, {
    size: lblFs, font: "din", weight: "heavy", align: "right", baseline: "top",
    color: loadPct == null ? "#68647E" : (vc.isRegen ? EVA_REGEN_HEX : rgbStr(vc.neonRgb)), monoDigits: true
  });

  // 16-cell slanted load lattice
  const latY = y + Math.round(h * 0.28);
  const latH = Math.max(9, Math.round(h * 0.16));
  const cells = 16;
  const cGap = Math.max(1.8, 2.2 * u);
  const slant = Math.min(latH * 0.35, 3.6 * u);
  const cW = (Math.max(40, w - slant) - cGap * (cells - 1)) / cells;
  const litCells = loadPct != null ? Math.round((loadPct / 100) * cells) : 0;
  for (let i = 0; i < cells; i++) {
    const cx0 = x + i * (cW + cGap);
    ctx.beginPath();
    ctx.moveTo(cx0 + slant, latY);
    ctx.lineTo(cx0 + cW + slant, latY);
    ctx.lineTo(cx0 + cW, latY + latH);
    ctx.lineTo(cx0, latY + latH);
    ctx.closePath();
    if (i < litCells) {
      const cCol = vc.isRegen ? EVA_REGEN_HEX : (i >= 12 ? EVA_AMBER_HEX : (i >= 7 ? rgbStr(vc.neonRgb) : rgbStr(vc.purpleRgb)));
      ctx.fillPath(cCol, false);
    } else {
      ctx.fillPath("rgba(24, 20, 42, 0.85)", false);
      ctx.strokePath("rgba(156, 142, 208, 0.18)", 0.7, "butt", "miter");
    }
  }

  const subFs = Math.max(10.0, Math.round(12.2 * u));
  const r1Y = y + Math.round(h * 0.64);
  const r2Y = y + Math.round(h * 0.88);
  const pkPosW = resolveClampedPeakPower(bat, vc.bleOn, vc.hasPower, vc.powerW, false);
  const pkRegW = resolveClampedPeakPower(bat, vc.bleOn, vc.hasPower, vc.powerW, true);
  ctx.drawText("峰值出力 " + formatEvaPower(pkPosW, vc.powerUnitSet, false).full, x, r1Y, {
    size: subFs, font: "din", weight: "bold", align: "left", baseline: "middle", color: pkPosW != null ? "#D8D2EC" : "#68647E", monoDigits: true, maxWidth: w * 0.56
  });
  ctx.drawText("回充 " + formatEvaPower(pkRegW, vc.powerUnitSet, false).full, x + w, r1Y, {
    size: subFs, font: "din", weight: "bold", align: "right", baseline: "middle", color: pkRegW != null ? "rgba(28, 224, 160, 0.86)" : "#68647E", monoDigits: true, maxWidth: w * 0.42
  });

  const wh = bat.energyWh != null && isFinite(Number(bat.energyWh)) ? Math.round(Number(bat.energyWh)) + " Wh" : "-- Wh";
  const eff = (bat.energyWh != null && d.trip && d.trip.distanceKm > 0.2)
    ? Math.round(Number(bat.energyWh) / Number(d.trip.distanceKm)) + " Wh/km"
    : "-- Wh/km";
  ctx.drawText("能耗 " + eff, x, r2Y, {
    size: subFs, font: "din", weight: "bold", align: "left", baseline: "middle", color: "#9A93B8", monoDigits: true, maxWidth: w * 0.56
  });
  ctx.drawText(wh, x + w, r2Y, {
    size: subFs, font: "din", weight: "bold", align: "right", baseline: "middle", color: "#CBC4E4", monoDigits: true, maxWidth: w * 0.42
  });
}

// ============================================================================
// 5. Bidirectional Zero-Point Vector Power Horizon (Drive Right / REGEN Left)
// ============================================================================

function drawEvaPowerHorizon(ctx, rect, midY, labelStartX, vc, isCompactNav, isInlineDeck) {
  const u = vc.u;
  const x = rect.x;
  const w = rect.w;
  const barH = Math.max(6, Math.round((isCompactNav ? 8.5 : (isInlineDeck ? 10.0 : 11.5)) * u));
  const halfH = barH * 0.5;

  const zeroFrac = 0.25;
  const zeroX = Math.round(x + w * zeroFrac);

  // Architectural hairline horizon rule
  ctx.fillLinearGradient(
    x, midY - 0.6, w, 1.2,
    x, midY, x + w, midY,
    ["rgba(196, 184, 242, 0.10)", "rgba(196, 184, 242, 0.34)", "rgba(171, 255, 54, 0.18)"],
    [0, 0.35, 1],
    0
  );

  // Dark anodized recessed VFD slot track
  const trackR = Math.round(barH * 0.35);
  ctx.fillRect(x, midY - halfH, w, barH, "rgba(14, 12, 26, 0.92)", trackR);
  ctx.strokeRect(x, midY - halfH, w, barH, "rgba(196, 184, 242, 0.20)", 1, trackR);

  // Batched 12° slanted tactical VFD micro-dividers inside slot
  const cellStep = Math.max(7, Math.round((isCompactNav ? 9 : 10.5) * u));
  const slant = barH * 0.38;
  ctx.save();
  ctx.clipRect(x + 1, midY - halfH + 1, Math.max(2, w - 2), Math.max(2, barH - 2), trackR);
  ctx.beginPath();
  for (let gx = x + cellStep; gx < x + w; gx += cellStep) {
    ctx.moveTo(gx, midY + halfH);
    ctx.lineTo(gx + slant, midY - halfH);
  }
  ctx.strokePath("rgba(4, 3, 10, 0.58)", 1.05, "butt", "miter");
  ctx.restore();

  const hasPower = vc.hasPower && !vc.isPark;
  const curP = hasPower ? vc.powerW : 0;
  const maxPosW = 6000;
  const maxRegW = 2000;
  const dotR = Math.max(3.4, (isCompactNav ? 4.0 : 4.6) * u);
  const gapZero = dotR + 2.5 * u;
  const posStartX = zeroX + gapZero;
  const posMaxSpan = Math.max(12, x + w - posStartX);

  if (hasPower && curP > 15) {
    const ratio = ZeewhoUtils.clamp(Math.pow(curP / maxPosW, 0.85), 0.04, 1);
    const beamW = Math.max(barH * 1.1, posMaxSpan * ratio);
    const tipX = posStartX + beamW;
    const isHighOut = curP >= 3800;

    const purRgb = vc.isFault ? EVA_ALERT_RGB : vc.purpleRgb;
    const neoRgb = vc.isFault ? EVA_ALERT_RGB : vc.neonRgb;
    const tipRgb = isHighOut ? EVA_AMBER_RGB : neoRgb;

    // Horizontally focused plasma bloom (zero bleed into labels!)
    const bloomH = barH * 2.15;
    ctx.fillLinearGradient(
      posStartX - 4 * u, midY - bloomH * 0.5, beamW + 18 * u, bloomH,
      posStartX - 4 * u, midY, tipX + 14 * u, midY,
      [rgba(purRgb, 0.05), rgba(neoRgb, 0.18), rgba(tipRgb, 0.25), "rgba(0, 0, 0, 0)"],
      [0, 0.48, 0.86, 1],
      0
    );

    ctx.save();
    ctx.clipRect(posStartX, midY - halfH, beamW, barH, trackR);
    ctx.fillLinearGradient(
      posStartX, midY - halfH, beamW, barH,
      posStartX, midY, tipX, midY,
      [rgba(purRgb, 0.94), rgbStr(neoRgb), rgbStr(tipRgb)],
      [0, 0.56, 1],
      0
    );
    ctx.beginPath();
    for (let gx = posStartX + cellStep; gx < tipX - 4 * u; gx += cellStep) {
      ctx.moveTo(gx, midY + halfH);
      ctx.lineTo(gx + slant, midY - halfH);
    }
    ctx.strokePath("rgba(6, 5, 14, 0.44)", 1.0, "butt", "miter");
    ctx.restore();

    // Incandescent core filament + tight tip blade (Controlled setShadow #3)
    const coreH = Math.max(1.8, barH * 0.26);
    ctx.save();
    ctx.setShadow(6 * u, rgbStr(tipRgb), 0, 0);
    ctx.fillLinearGradient(
      posStartX, midY - coreH * 0.5, beamW, coreH,
      posStartX, midY, tipX, midY,
      ["rgba(230, 220, 255, 0.30)", vc.pal.neonHot, "#FFFFFF"],
      [0, 0.62, 1],
      coreH * 0.5
    );
    const bladeW = Math.max(2.0, 2.8 * u);
    ctx.fillRect(tipX - bladeW * 0.5, midY - halfH - 1.0 * u, bladeW, barH + 2.0 * u, "#FFFFFF", 1);
    ctx.clearShadow();
    ctx.restore();
  } else if (hasPower && curP < -15) {
    const maxSpan = Math.max(10, (zeroX - gapZero) - x);
    const ratio = ZeewhoUtils.clamp(Math.pow(Math.abs(curP) / maxRegW, 0.80), 0.12, 1);
    const beamW = Math.max(barH * 1.1, maxSpan * ratio);
    const endX = zeroX - gapZero;
    const tipX = endX - beamW;

    ctx.save();
    ctx.setShadow(7 * u, "rgba(28, 224, 160, 0.84)", 0, 0);
    ctx.fillLinearGradient(
      tipX, midY - halfH, beamW, barH,
      endX, midY, tipX, midY,
      ["rgba(14, 118, 86, 0.90)", EVA_REGEN_HEX, "#B8FFE8"],
      [0, 0.58, 1],
      trackR
    );
    const coreH = Math.max(1.8, barH * 0.26);
    ctx.fillRect(tipX + 2, midY - coreH * 0.5, Math.max(2, beamW - 4), coreH, "#E8FFF7", coreH * 0.5);
    ctx.clearShadow();
    ctx.restore();
  }

  // Peak-Hold Diamond Marker along LOWER rail edge (hidden during REGEN, zero clash with labels!)
  if (hasPower && !vc.isRegen && vc.peakHoldW > 400 && !isCompactNav) {
    const pkRatio = ZeewhoUtils.clamp(Math.pow(vc.peakHoldW / maxPosW, 0.85), 0.06, 0.99);
    const pkX = posStartX + posMaxSpan * pkRatio;
    const pkY = midY + halfH + Math.round(3.6 * u);
    const dm = Math.max(2.3, 2.9 * u);
    ctx.beginPath();
    ctx.moveTo(pkX, pkY - dm);
    ctx.lineTo(pkX + dm, pkY);
    ctx.lineTo(pkX, pkY + dm);
    ctx.lineTo(pkX - dm, pkY);
    ctx.closePath();
    ctx.fillPath(EVA_AMBER_HEX, false);
  }

  // Zero-Point Precision Diamond Jewel Node
  const jd = dotR * 1.25;
  ctx.beginPath();
  ctx.moveTo(zeroX, midY - jd);
  ctx.lineTo(zeroX + jd, midY);
  ctx.lineTo(zeroX, midY + jd);
  ctx.lineTo(zeroX - jd, midY);
  ctx.closePath();
  ctx.fillPath("#06050D", false);
  ctx.strokePath(rgba(vc.isRegen ? EVA_REGEN_RGB : vc.neonRgb, 0.88), Math.max(1.0, 1.25 * u), "butt", "miter");

  const jdIn = dotR * 0.56;
  ctx.beginPath();
  ctx.moveTo(zeroX, midY - jdIn);
  ctx.lineTo(zeroX + jdIn, midY);
  ctx.lineTo(zeroX, midY + jdIn);
  ctx.lineTo(zeroX - jdIn, midY);
  ctx.closePath();
  ctx.fillPath(vc.isRegen ? EVA_REGEN_HEX : (hasPower ? "#FFFFFF" : "#6D6886"), false);

  // Crisp micro-scale ticks / captions
  if (!isCompactNav && labelStartX != null) {
    const capY = midY + halfH + Math.round(5.0 * u);
    const capFs = Math.max(7.6, Math.round(8.6 * u));
    const capStyle = { size: capFs, font: "din", weight: "bold", baseline: "top", monoDigits: true };
    ctx.drawText("-2k", labelStartX, capY, Object.assign({ align: "left", color: "rgba(28, 224, 160, 0.78)" }, capStyle));
    ctx.drawText("0", zeroX, capY, Object.assign({ align: "center", color: "rgba(210, 202, 244, 0.78)" }, capStyle));
    ctx.drawText("+6k", x + w, capY, Object.assign({ align: "right", color: "rgba(186, 178, 224, 0.78)" }, capStyle));
  } else if (isCompactNav) {
    const tickY0 = midY - halfH - 2.5 * u;
    const tickY1 = midY - halfH;
    ctx.drawLine(x + 2, tickY0, x + 2, tickY1, "rgba(28, 224, 160, 0.52)", 1, "butt");
    ctx.drawLine(zeroX, tickY0, zeroX, tickY1, "rgba(216, 208, 246, 0.55)", 1, "butt");
    ctx.drawLine(x + w - 2, tickY0, x + w - 2, tickY1, rgba(vc.purpleRgb, 0.55), 1, "butt");
  }
}

// ============================================================================
// 6. Right MAGI 45°-Chamfered Tactical Column (01 Energy / 02 Trip / 03 TPMS)
// ============================================================================

function drawNervTacticalPanel(ctx, rect, codeTag, accentRgb, vc, isWarn) {
  // Z2 VisionOS Real-Time Optical Frosted Glass Panel (backdrop-filter: blur simulation via live *_dof.png!)
  const u = vc.u;
  const cham = Math.max(5, Math.round(8.0 * u));
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;
  const railRgb = isWarn ? EVA_ALERT_RGB : (accentRgb || vc.purpleRgb);
  const tintRgb = vc.bgTopRgb || [12, 7, 27];
  const heroList = vc.heroRenderList || [];

  // 1) 4-Layer Wide Soft Cast Elevation Drop Shadow onto sharp Z1 Hero behind (pure vector paths -> zero shadowBlur!)
  traceChamferRectPath(ctx, x + 1.5 * u, y + 5.0 * u, w + 8.5 * u, h + 8.5 * u, cham + 3.5 * u);
  ctx.fillPath("rgba(0, 0, 0, 0.11)", false);
  traceChamferRectPath(ctx, x + 2.5 * u, y + 5.2 * u, w + 4.5 * u, h + 5.5 * u, cham + 2.0 * u);
  ctx.fillPath("rgba(0, 0, 0, 0.20)", false);
  traceChamferRectPath(ctx, x + 3.2 * u, y + 5.5 * u, w + 1.0 * u, h + 2.0 * u, cham + 0.5 * u);
  ctx.fillPath("rgba(0, 0, 0, 0.30)", false);
  traceChamferRectPath(ctx, x + 1.8 * u, y + 3.2 * u, w, h, cham);
  ctx.fillPath("rgba(0, 0, 0, 0.44)", false);

  // 2) Optical Frosted Glass Interior clipped strictly to 45°-chamfered crystal aperture
  ctx.save();
  traceChamferRectPath(ctx, x, y, w, h, cham);
  ctx.clipPath(false);

  // 2a) Deep optical obsidian backing base (masks sharp Z1 edge behind glass so ONLY blurred *_dof.png refracts!)
  ctx.fillLinearGradient(
    x, y, w, h,
    x, y, x, y + h,
    [rgba(mixRgb([8, 6, 18], tintRgb, 0.40), 0.90), rgba([6, 5, 14], 0.88), rgba(mixRgb([7, 6, 16], tintRgb, 0.30), 0.92)],
    [0, 0.50, 1],
    0
  );

  // 2b) Subtle ambient hangar bokeh wash inside glass near the hero-facing side so corners never feel dead black
  const screenMidX = (vc.w || 1024) * 0.50;
  const heroFacingX = (x + w * 0.5 < screenMidX) ? (x + w * 0.92) : (x + w * 0.08);
  const ambientGlowR = Math.max(w, h) * 0.92;
  ctx.drawRadialGlow(heroFacingX, y + h * 0.45, ambientGlowR, rgba(vc.purpleRgb, 0.22), "rgba(0, 0, 0, 0)");
  ctx.drawRadialGlow(heroFacingX, y + h * 0.32, ambientGlowR * 0.58, rgba(railRgb, 0.12), "rgba(0, 0, 0, 0)");

  // 2c) LIVE REAL-TIME OPTICAL REFRACTION PASS: 1:1 synchronized *_dof.png with 1.022x curved glass lens magnification!
  for (let i = 0; i < heroList.length; i++) {
    const e = heroList[i];
    if (!e || !e.asset || !e.asset.dofPath || e.alphaW <= 0.01) continue;
    ctx.save();
    ctx.translate(e.pivotX, e.pivotY);
    ctx.rotate(e.tiltDeg);
    ctx.scale(e.sx * 1.022, e.sy * 1.022);
    ctx.drawImage(e.asset.dofPath, 0, 0, e.fw, e.fh, {
      anchorX: e.asset.anchorX,
      anchorY: e.asset.anchorY,
      alpha: ZeewhoUtils.clamp(e.alphaW * 0.95, 0, 0.98)
    });
    ctx.restore();
  }

  // 2d) Translucent VisionOS Smoked-Sapphire Frost Glaze (alpha 0.36..0.44 — luminous & translucent, NEVER dead black!)
  const frostTop = rgba(mixRgb(tintRgb, vc.purpleRgb, 0.22), 0.43);
  const frostMid = rgba(mixRgb([8, 7, 18], tintRgb, 0.36), 0.36);
  const frostBot = rgba(mixRgb([6, 5, 14], tintRgb, 0.28), 0.44);
  ctx.fillLinearGradient(x, y, w, h, x, y, x, y + h, [frostTop, frostMid, frostBot], [0, 0.48, 1], 0);

  // 2e) Diagonal VisionOS Fresnel Optical Glass Specular Sheen (top-left -> bottom-right)
  ctx.fillLinearGradient(
    x, y, w, h * 0.68,
    x, y, x + w * 0.66, y + h * 0.68,
    ["rgba(255, 255, 255, 0.135)", "rgba(226, 224, 255, 0.042)", "rgba(255, 255, 255, 0)"],
    [0, 0.38, 1],
    0
  );
  // Subtle top satin caustic reflection & bottom internal prism color piping
  ctx.fillLinearGradient(
    x, y, w, Math.max(8, h * 0.11),
    x, y, x, y + Math.max(8, h * 0.11),
    ["rgba(246, 244, 255, 0.085)", "rgba(255, 255, 255, 0)"],
    [0, 1],
    0
  );
  ctx.fillLinearGradient(
    x, y + h * 0.86, w, h * 0.14,
    x, y + h * 0.86, x, y + h,
    ["rgba(0, 0, 0, 0)", rgba(railRgb, 0.095)],
    [0, 1],
    0
  );
  ctx.restore();

  // 3) Diamond-Cut Sapphire Crystal Rim & Optical Refraction Bevel
  traceChamferRectPath(ctx, x, y, w, h, cham);
  ctx.strokePath(isWarn ? rgba(EVA_ALERT_RGB, 0.78 * vc.alertPulse) : rgba(vc.purpleRgb, 0.48), Math.max(1.0, 1.15 * u), "butt", "miter");

  // 1.2px Pure Diamond-Cut Cold-Silver Top & Left Edge Catchlights
  ctx.drawLine(x + cham + 1, y + 1.1, x + w - cham - 1, y + 1.1, "rgba(246, 244, 255, 0.46)", Math.max(1.0, 1.15 * u), "butt");
  ctx.drawLine(x + 1.1, y + cham + 1, x + 1.1, y + h - cham - 1, "rgba(232, 234, 255, 0.30)", Math.max(0.95, 1.05 * u), "butt");
  // Subtle internal refraction bounce + dark bottom-right crystal bevel
  ctx.drawLine(x + cham + 1, y + h - 2.0, x + w - cham - 1, y + h - 2.0, "rgba(220, 214, 255, 0.14)", 0.8, "butt");
  ctx.drawLine(x + cham + 1, y + h - 0.8, x + w - cham - 1, y + h - 0.8, "rgba(0, 0, 0, 0.62)", 1.05, "butt");
  ctx.drawLine(x + w - 0.9, y + cham + 1, x + w - 0.9, y + h - cham - 1, "rgba(0, 0, 0, 0.44)", 0.95, "butt");

  // Glowing top laser accent bar
  const railW = Math.max(12, w - cham * 2);
  ctx.fillLinearGradient(
    x + cham, y, railW, Math.max(1.6, 2.0 * u),
    x + cham, y, x + cham + railW, y,
    [rgba(railRgb, 0.96), rgba(vc.purpleRgb, 0.48), rgba(vc.purpleRgb, 0.12)],
    [0, 0.45, 1],
    0
  );

  // Micro luminous diamond-cut chamfer corner targeting pips
  const pipCol = isWarn ? rgba(EVA_ALERT_RGB, vc.alertPulse) : "rgba(255, 255, 255, 0.72)";
  ctx.drawLine(x + 0.5, y + cham + 0.3, x + cham + 0.3, y + 0.5, pipCol, Math.max(1.25, 1.5 * u), "butt");
  ctx.drawLine(x + w - cham, y + h, x + w, y + h - cham, rgba(railRgb, 0.68), Math.max(1.05, 1.25 * u), "butt");

  if (codeTag) {
    const tagFs = Math.max(7.2, Math.round(8.0 * u));
    ctx.drawText(codeTag, x + w - cham - Math.round(2 * u), y + Math.round(4 * u), {
      size: tagFs,
      font: "din",
      weight: "bold",
      align: "right",
      baseline: "top",
      color: isWarn ? rgba(EVA_ALERT_RGB, 0.84) : "rgba(210, 200, 248, 0.52)",
      monoDigits: true
    });
  }
}

function drawRightMagiTacticalColumn(ctx, rect, d, vc) {
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;

  const panelGap = Math.round(ZeewhoUtils.clamp(h * 0.022, 8 * u, 13 * u));
  const padX = Math.round(ZeewhoUtils.clamp(w * 0.042, 9 * u, 15 * u));
  const padY = Math.round(ZeewhoUtils.clamp(h * 0.018, 7 * u, 11 * u));

  if (vc.showTirePressure) {
    const availH = Math.max(150, h - panelGap * 2);
    const h1 = Math.round(availH * 0.405);
    const h2 = Math.round(availH * 0.255);
    const h3 = Math.max(82, availH - h1 - h2);

    const p1 = makeRect(x, y, w, h1);
    const p2 = makeRect(x, p1.bottom + panelGap, w, h2);
    const p3 = makeRect(x, p2.bottom + panelGap, w, h3);

    const tire = d.tire || {};
    const fBar = tire.frontBar != null && isFinite(Number(tire.frontBar)) ? Number(tire.frontBar) : null;
    const rBar = tire.rearBar != null && isFinite(Number(tire.rearBar)) ? Number(tire.rearBar) : null;
    const fTmpNum = tire.frontTempC != null && isFinite(Number(tire.frontTempC)) ? Number(tire.frontTempC) : null;
    const rTmpNum = tire.rearTempC != null && isFinite(Number(tire.rearTempC)) ? Number(tire.rearTempC) : null;
    const anyTpmsWarn = (fBar != null && (fBar < 1.9 || fBar > 2.9)) ||
      (rBar != null && (rBar < 1.9 || rBar > 2.9)) ||
      (fTmpNum != null && fTmpNum >= 55) || (rTmpNum != null && rTmpNum >= 55);

    drawNervTacticalPanel(ctx, p1, "01", vc.isLowSoc ? EVA_ALERT_RGB : vc.neonRgb, vc, vc.isLowSoc);
    drawNervTacticalPanel(ctx, p2, "02", vc.purpleRgb, vc, false);
    drawNervTacticalPanel(ctx, p3, "03", anyTpmsWarn ? EVA_ALERT_RGB : vc.neonRgb, vc, anyTpmsWarn);

    drawRightEnergyBay(ctx, makeRect(p1.x + padX, p1.y + padY, Math.max(80, p1.w - padX * 2), Math.max(58, p1.h - padY * 2)), d, vc);
    drawRightTripBay(ctx, makeRect(p2.x + padX, p2.y + padY, Math.max(80, p2.w - padX * 2), Math.max(48, p2.h - padY * 2)), d, vc, false);
    drawEvaTpmsBay(ctx, makeRect(p3.x + padX, p3.y + padY, Math.max(80, p3.w - padX * 2), Math.max(58, p3.h - padY * 2)), d, vc);
  } else {
    const availH = Math.max(150, h - panelGap);
    const h1 = Math.round(availH * 0.52);
    const h2 = Math.max(96, availH - h1);
    const p1 = makeRect(x, y, w, h1);
    const p2 = makeRect(x, p1.bottom + panelGap, w, h2);

    drawNervTacticalPanel(ctx, p1, "01", vc.isLowSoc ? EVA_ALERT_RGB : vc.neonRgb, vc, vc.isLowSoc);
    drawNervTacticalPanel(ctx, p2, "02", vc.purpleRgb, vc, false);

    drawRightEnergyBay(ctx, makeRect(p1.x + padX, p1.y + padY, Math.max(80, p1.w - padX * 2), Math.max(66, p1.h - padY * 2)), d, vc);
    drawRightTripBay(ctx, makeRect(p2.x + padX, p2.y + padY, Math.max(80, p2.w - padX * 2), Math.max(66, p2.h - padY * 2)), d, vc, true);
  }
}

function drawRightEnergyBay(ctx, rect, d, vc) {
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;

  const trip = d.trip || {};
  const hasRange = trip.rangeKm != null && isFinite(Number(trip.rangeKm));
  const rangeNum = hasRange ? String(Math.round(Number(trip.rangeKm))) : "--";
  const socNum = vc.hasSoc ? String(Math.round(vc.soc)) + "%" : "--%";
  const voltStr = vc.hasVolt ? vc.voltage.toFixed(1) + " V" : "-- V";

  const lblFs = Math.max(9.2, Math.round(ZeewhoUtils.clamp(h * 0.088, 9.2 * u, 12.5 * u)));
  const rangeFs = Math.round(ZeewhoUtils.clamp(h * 0.34, 24 * u, 50 * u));
  const unitFs = Math.max(11, Math.round(rangeFs * 0.42));

  drawCrispText(ctx, "内部电源  ENERGY", x, y, {
    size: lblFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "top",
    color: vc.isLowSoc ? rgba(EVA_ALERT_RGB, vc.lowPulse) : "#B8B0DA",
    kern: 0.9,
    maxWidth: w * 0.68
  }, u);
  if (vc.isLowSoc || vc.isCharging) {
    const tag = vc.isLowSoc ? "低电告警" : "外部供电";
    drawCrispText(ctx, tag, x + w - Math.round(22 * u), y, {
      size: lblFs,
      font: "din",
      weight: "heavy",
      align: "right",
      baseline: "top",
      color: vc.isLowSoc ? rgba(EVA_ALERT_RGB, vc.lowPulse) : EVA_REGEN_HEX
    }, u);
  }

  // Hero Range + Bold SOC%
  const rangeY = y + Math.round(h * 0.36);
  const rangeStyle = {
    size: rangeFs,
    font: "din",
    weight: "heavy",
    align: "left",
    baseline: "middle",
    color: vc.isLowSoc ? EVA_ALERT_HEX : (hasRange ? "#FFFFFF" : "#7C7698"),
    monoDigits: true
  };
  const rNumW = Math.min(w * 0.50, ctx.measureText(rangeNum, rangeStyle).width);
  drawCrispText(ctx, rangeNum, x, rangeY, Object.assign({ maxWidth: w * 0.50 }, rangeStyle), u);
  drawCrispText(ctx, "km", x + rNumW + Math.round(4 * u), rangeY + Math.round(rangeFs * 0.14), {
    size: unitFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: "rgba(218, 210, 246, 0.90)"
  }, u);

  const socFs = Math.round(ZeewhoUtils.clamp(h * 0.24, 18 * u, 34 * u));
  const socCol = vc.isLowSoc
    ? rgba(EVA_ALERT_RGB, vc.lowPulse)
    : (vc.isCharging ? EVA_REGEN_HEX : (vc.hasSoc ? rgbStr(vc.neonRgb) : "#7C7698"));
  drawCrispText(ctx, socNum, x + w, rangeY + Math.round(rangeFs * 0.04), {
    size: socFs,
    font: "din",
    weight: "heavy",
    align: "right",
    baseline: "middle",
    color: socCol,
    monoDigits: true,
    maxWidth: w * 0.42
  }, u);

  // 14 Precision 3D Gem-Cut Diamond-Lattice Battery Array
  const barY = y + Math.round(h * 0.625);
  const barH = Math.max(10, Math.round(ZeewhoUtils.clamp(h * 0.138, 10 * u, 16 * u)));
  drawDiamondSocTrack(ctx, x, barY, w, barH, vc);

  // Voltage & Current micro-row
  const subY = barY + barH + Math.round(Math.max(8, h * 0.135));
  const subFs = Math.max(10.2, Math.round(ZeewhoUtils.clamp(h * 0.115, 10.5 * u, 16 * u)));
  drawCrispText(ctx, voltStr, x, subY, {
    size: subFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: vc.hasVolt ? "#EAE4FF" : "#7C7698",
    monoDigits: true,
    maxWidth: w * 0.50
  }, u);
  const curAmp = d.battery && d.battery.current != null && isFinite(Number(d.battery.current))
    ? (Number(d.battery.current) >= 0 ? "+" : "") + Number(d.battery.current).toFixed(1) + " A"
    : "-- A";
  drawCrispText(ctx, curAmp, x + w, subY, {
    size: Math.round(subFs * 0.94),
    font: "din",
    weight: "bold",
    align: "right",
    baseline: "middle",
    color: vc.isRegen ? EVA_REGEN_HEX : "#B8B0DA",
    monoDigits: true,
    maxWidth: w * 0.48
  }, u);
}

function drawRightTripBay(ctx, rect, d, vc, expandedNoTire) {
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;

  const trip = d.trip || {};
  const hasDist = trip.distanceKm != null && isFinite(Number(trip.distanceKm));
  const distStr = hasDist ? Number(trip.distanceKm).toFixed(1) : "--";
  const avgSpdStr = d.speed && d.speed.avgKmh != null && isFinite(Number(d.speed.avgKmh))
    ? Math.round(Number(d.speed.avgKmh)) + " km/h"
    : "--";
  const rawMaxSpd = d.speed && d.speed.maxKmh != null && isFinite(Number(d.speed.maxKmh))
    ? Math.max(Number(d.speed.maxKmh), vc.hasSpeed ? vc.speedKmh : 0)
    : null;
  const maxSpdStr = rawMaxSpd != null ? Math.round(rawMaxSpd) + " km/h" : "--";

  const lblFs = Math.max(9.2, Math.round(ZeewhoUtils.clamp(h * (expandedNoTire ? 0.068 : 0.125), 9.2 * u, 12.5 * u)));
  drawCrispText(ctx, "本次里程  TRIP", x, y, {
    size: lblFs,
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "top",
    color: "#B8B0DA",
    kern: 0.9,
    maxWidth: w - Math.round(18 * u)
  }, u);

  // Left half: Large Trip Distance | Right half: Avg & Max Speed
  const mainY = y + Math.round(h * (expandedNoTire ? 0.30 : 0.56));
  const tripFs = Math.round(ZeewhoUtils.clamp(h * (expandedNoTire ? 0.22 : 0.35), 22 * u, 40 * u));
  const tripStyle = {
    size: tripFs,
    font: "din",
    weight: "heavy",
    align: "left",
    baseline: "middle",
    color: hasDist ? "#FFFFFF" : "#7C7698",
    monoDigits: true
  };
  const tNumW = Math.min(w * 0.44, ctx.measureText(distStr, tripStyle).width);
  drawCrispText(ctx, distStr, x, mainY, Object.assign({ maxWidth: w * 0.44 }, tripStyle), u);
  drawCrispText(ctx, "km", x + tNumW + Math.round(4 * u), mainY + Math.round(tripFs * 0.14), {
    size: Math.max(10.5, Math.round(tripFs * 0.42)),
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    color: "rgba(216, 208, 244, 0.88)"
  }, u);

  const statX = x + Math.round(w * 0.55);
  const statW = Math.max(60, x + w - statX);
  const subFs = Math.max(10.0, Math.round(ZeewhoUtils.clamp(h * (expandedNoTire ? 0.088 : 0.14), 10.5 * u, 15.5 * u)));
  const r1Y = mainY - Math.round(subFs * 0.72);
  const r2Y = mainY + Math.round(subFs * 0.76);

  drawCrispText(ctx, "均速", statX, r1Y, { size: Math.round(subFs * 0.84), weight: "semibold", align: "left", baseline: "middle", color: "#A49CC4" }, u);
  drawCrispText(ctx, avgSpdStr, x + w, r1Y, {
    size: subFs, font: "din", weight: "bold", align: "right", baseline: "middle", color: "#F2EEFF", monoDigits: true, maxWidth: statW * 0.72
  }, u);
  drawCrispText(ctx, "极速", statX, r2Y, { size: Math.round(subFs * 0.84), weight: "semibold", align: "left", baseline: "middle", color: "#A49CC4" }, u);
  drawCrispText(ctx, maxSpdStr, x + w, r2Y, {
    size: subFs, font: "din", weight: "bold", align: "right", baseline: "middle", color: "#E2DCF8", monoDigits: true, maxWidth: statW * 0.72
  }, u);

  // When TPMS is hidden, fill lower half of Bay 02 with Attitude (Lean / G) + Efficiency so zero empty void!
  if (expandedNoTire) {
    const divY = y + Math.round(h * 0.52);
    ctx.fillRect(x, divY, w, 1, rgba(vc.purpleRgb, 0.22), 0);

    const dynY = divY + Math.round(h * 0.24);
    const drv = d.drive || {};
    const leanTxt = drv.leanDeg != null && isFinite(Number(drv.leanDeg)) ? Math.abs(Math.round(Number(drv.leanDeg))) + "°" : "--°";
    const gTxt = drv.longitudinalG != null && isFinite(Number(drv.longitudinalG))
      ? ((Number(drv.longitudinalG) >= 0 ? "+" : "") + Number(drv.longitudinalG).toFixed(2) + "G")
      : "--G";
    ctx.drawText("倾角 " + leanTxt, x, dynY, {
      size: Math.round(subFs * 1.12), font: "din", weight: "heavy", align: "left", baseline: "middle", color: "#FAF8FF", monoDigits: true, maxWidth: w * 0.48
    });
    ctx.drawText("纵G " + gTxt, x + w, dynY, {
      size: Math.round(subFs * 1.12), font: "din", weight: "heavy", align: "right", baseline: "middle",
      color: vc.longG < -0.05 ? EVA_REGEN_HEX : rgbStr(vc.neonRgb), monoDigits: true, maxWidth: w * 0.50
    });

    const bat = d.battery || {};
    const effY = y + Math.round(h * 0.90);
    const wh = bat.energyWh != null && isFinite(Number(bat.energyWh)) ? Math.round(Number(bat.energyWh)) + " Wh" : "-- Wh";
    const eff = (bat.energyWh != null && d.trip && d.trip.distanceKm > 0.2)
      ? Math.round(Number(bat.energyWh) / Number(d.trip.distanceKm)) + " Wh/km"
      : "-- Wh/km";
    ctx.drawText("能耗 " + eff, x, effY, { size: subFs, font: "din", weight: "bold", align: "left", baseline: "middle", color: "#9A93B8", monoDigits: true, maxWidth: w * 0.56 });
    ctx.drawText(wh, x + w, effY, { size: subFs, font: "din", weight: "bold", align: "right", baseline: "middle", color: "#CBC4E4", monoDigits: true, maxWidth: w * 0.42 });
  }
}

function drawDiamondSocTrack(ctx, x, y, w, h, vc) {
  // 14 Precision 3D Gem-Cut Diamond-Lattice Crystal Cells (upgraded NinebotDash evaBatteryTrack!)
  const u = vc.u;
  const cells = 14;
  const gap = Math.max(1.8, Math.round(2.3 * u));
  const slant = Math.min(h * 0.36, 4.5 * u);
  const availW = Math.max(40, w - slant);
  const cellW = (availW - gap * (cells - 1)) / cells;
  const litExact = vc.hasSoc ? ZeewhoUtils.clamp(vc.soc / 100, 0, 1) * cells : 0;
  const midY = y + h * 0.50;

  for (let i = 0; i < cells; i++) {
    const cx0 = x + i * (cellW + gap);
    const fillFrac = ZeewhoUtils.clamp(litExact - i, 0, 1);

    const traceCell = (dx0, dw) => {
      ctx.beginPath();
      ctx.moveTo(dx0 + slant, y);
      ctx.lineTo(dx0 + dw + slant, y);
      ctx.lineTo(dx0 + dw + slant * 0.5, midY);
      ctx.lineTo(dx0 + dw, y + h);
      ctx.lineTo(dx0, y + h);
      ctx.lineTo(dx0 + slant * 0.5, midY);
      ctx.closePath();
    };

    traceCell(cx0, cellW);
    ctx.fillPath("rgba(22, 18, 40, 0.88)", false);
    ctx.strokePath("rgba(164, 148, 218, 0.24)", 0.8, "butt", "miter");

    if (fillFrac > 0.05) {
      let baseRgb;
      let alpha = 1.0;
      if (vc.isLowSoc) {
        baseRgb = EVA_ALERT_RGB;
        alpha = vc.lowPulse;
      } else if (vc.isCharging) {
        baseRgb = EVA_REGEN_RGB;
      } else if (i < 3) {
        baseRgb = EVA_AMBER_RGB;
      } else if (i < 9) {
        baseRgb = vc.purpleRgb;
      } else {
        baseRgb = vc.neonRgb;
      }
      const litW = Math.max(2.0, cellW * fillFrac);
      const topFacetRgb = mixRgb(baseRgb, [255, 255, 255], 0.30);
      const botFacetRgb = mixRgb(baseRgb, [14, 10, 26], 0.32);

      ctx.beginPath();
      ctx.moveTo(cx0 + slant, y);
      ctx.lineTo(cx0 + litW + slant, y);
      ctx.lineTo(cx0 + litW + slant * 0.5, midY);
      ctx.lineTo(cx0 + slant * 0.5, midY);
      ctx.closePath();
      ctx.fillPath(rgba(topFacetRgb, alpha), false);

      ctx.beginPath();
      ctx.moveTo(cx0 + slant * 0.5, midY);
      ctx.lineTo(cx0 + litW + slant * 0.5, midY);
      ctx.lineTo(cx0 + litW, y + h);
      ctx.lineTo(cx0, y + h);
      ctx.closePath();
      ctx.fillPath(rgba(botFacetRgb, alpha), false);

      traceCell(cx0, litW);
      ctx.strokePath(rgba(mixRgb(baseRgb, [255, 255, 255], 0.45), 0.55 * alpha), 0.75, "butt", "miter");
      ctx.drawLine(cx0 + slant + 0.6, y + 1.0, cx0 + slant + litW - 0.6, y + 1.0, `rgba(255, 255, 255, ${(0.64 * alpha).toFixed(3)})`, 0.95, "butt");

      if (i === Math.floor(litExact) && fillFrac > 0.25 && !vc.isLowSoc) {
        ctx.drawLine(cx0 + slant * 0.5 + 1, midY, cx0 + litW + slant * 0.5 - 1, midY, "rgba(255, 255, 255, 0.55)", 0.9, "butt");
      }
    }
  }

  const resX = x + 3 * (cellW + gap) - gap * 0.5 + slant * 0.5;
  ctx.drawLine(resX, y - 2.5, resX, y + h + 2.5, vc.isLowSoc ? EVA_ALERT_HEX : "rgba(255, 158, 39, 0.84)", Math.max(1, 1.15 * u), "butt");
  const midX = x + 7 * (cellW + gap) - gap * 0.5 + slant * 0.5;
  ctx.drawLine(midX, y - 2, midX, y + h + 2, rgba(vc.purpleRgb, 0.54), 1, "butt");
}

function drawDualChannelA10Scope(ctx, rect, vc, showAxisLabels) {
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;
  const cham = Math.max(3, Math.round(4.5 * u));

  ctx.save();
  traceChamferRectPath(ctx, x, y, w, h, cham);
  ctx.clipPath(false);
  // Light sapphire recess tint so parent VisionOS frosted-glass *_dof.png refraction glows through behind phosphor traces!
  ctx.fillRect(x, y, w, h, "rgba(5, 4, 12, 0.24)", 0);
  ctx.fillLinearGradient(x, y, w, Math.round(h * 0.22), x, y, x, y + Math.round(h * 0.22), ["rgba(0, 0, 0, 0.26)", "rgba(0, 0, 0, 0)"], [0, 1], 0);
  ctx.restore();

  traceChamferRectPath(ctx, x, y, w, h, cham);
  ctx.strokePath(rgba(vc.purpleRgb, 0.28), 1, "butt", "miter");

  const padX = Math.round(6 * u);
  const padY = Math.round(6 * u);
  const rightMargin = showAxisLabels ? Math.round(28 * u) : padX;
  const px0 = x + padX;
  const pw = Math.max(30, w - padX - rightMargin);
  const py0 = y + padY;
  const ph = Math.max(22, h - padY * 2);
  const zeroY = py0 + ph * 0.64;

  const gridCol = "rgba(174, 152, 232, 0.10)";
  ctx.drawLine(px0, py0, px0 + pw, py0, gridCol, 0.8, "butt");
  ctx.drawLine(px0, (py0 + zeroY) * 0.5, px0 + pw, (py0 + zeroY) * 0.5, gridCol, 0.8, "butt");
  for (let c = 1; c < 4; c++) {
    const vx = px0 + (pw * c) / 4;
    ctx.drawLine(vx, py0, vx, py0 + ph, gridCol, 0.8, "butt");
  }
  ctx.beginPath();
  ctx.moveTo(px0, zeroY);
  ctx.lineTo(px0 + pw, zeroY);
  ctx.strokePath("rgba(210, 200, 245, 0.32)", 0.95, "butt", "miter", [4 * u, 3 * u]);

  if (showAxisLabels) {
    const axFs = Math.max(7.4, Math.round(8.6 * u));
    const axStyle = { size: axFs, font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true };
    ctx.drawText("+6k", x + w - 4 * u, py0 + 3, Object.assign({ color: "#9089AE" }, axStyle));
    ctx.drawText("0", x + w - 4 * u, zeroY, Object.assign({ color: "#CFC8E6" }, axStyle));
    ctx.drawText("-2k", x + w - 4 * u, py0 + ph - 3, Object.assign({ color: EVA_REGEN_HEX }, axStyle));
  }

  const hist = vc.powerHistory;
  const mapY = (val) => val >= 0
    ? (zeroY - ZeewhoUtils.clamp(val / 5800, 0, 1) * (zeroY - py0))
    : (zeroY + ZeewhoUtils.clamp(Math.abs(val) / 1800, 0, 1) * (py0 + ph - zeroY));

  const envRgb = vc.isRegen ? EVA_REGEN_RGB : vc.purpleRgb;
  if (vc.bleOn && hist && hist.length >= 2) {
    const n = hist.length;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(px0, zeroY);
    for (let i = 0; i < n; i++) ctx.lineTo(px0 + (pw * i) / (n - 1), mapY(hist[i]));
    ctx.lineTo(px0 + pw, zeroY);
    ctx.closePath();
    ctx.clipPath(false);
    if (vc.isRegen) {
      ctx.fillLinearGradient(px0, zeroY, pw, py0 + ph - zeroY, px0, zeroY, px0, py0 + ph, [rgba(envRgb, 0.05), rgba(envRgb, 0.28)], [0, 1], 0);
    } else {
      ctx.fillLinearGradient(px0, py0, pw, zeroY - py0, px0, py0, px0, zeroY, [rgba(envRgb, 0.24), rgba(envRgb, 0.08), rgba(envRgb, 0.02)], [0, 0.55, 1], 0);
    }
    ctx.restore();
  }

  const isStandbyGps = !vc.bleOn;
  const spdNorm = vc.hasSpeed ? ZeewhoUtils.clamp(vc.speedKmh / vc.scaleMax, 0, 1) : 0;
  const pwrNorm = vc.hasPower ? ZeewhoUtils.clamp(Math.abs(vc.powerW) / 5600, 0, 1) : 0;
  const amp = isStandbyGps
    ? ph * 0.042
    : (vc.isPark ? ph * 0.065 : ph * (0.10 + 0.16 * Math.max(spdNorm, pwrNorm)));
  const freqA = isStandbyGps ? 1.8 : (2.6 + 2.2 * spdNorm + 1.0 * pwrNorm);
  const freqB = freqA * 1.18;
  const phaseSpeed = isStandbyGps ? 1.4 : (2.4 + 4.8 * spdNorm);

  const sampleBaselineY = (t) => {
    if (isStandbyGps || !hist || hist.length < 2) return zeroY;
    const fIdx = t * (hist.length - 1);
    const i0 = Math.floor(fIdx);
    const i1 = Math.min(hist.length - 1, i0 + 1);
    const val = ZeewhoUtils.lerp(hist[i0], hist[i1], fIdx - i0);
    return ZeewhoUtils.clamp(mapY(val), py0 + ph * 0.22, py0 + ph * 0.84);
  };

  // isRegen ALWAYS preserves electric jade polarity on Channel B even during isFault!
  const chARgb = isStandbyGps ? [122, 148, 198] : (vc.isFault ? EVA_ALERT_RGB : vc.neonRgb);
  const chBRgb = isStandbyGps
    ? [116, 102, 162]
    : (vc.isRegen ? EVA_REGEN_RGB : (vc.isFault ? EVA_AMBER_RGB : (vc.berserkMix > 0.35 ? EVA_AMBER_RGB : vc.purpleRgb)));

  const samples = 52;
  const ptsA = [];
  const ptsB = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const base = sampleBaselineY(t);
    const env = 0.48 + 0.52 * Math.sin(t * Math.PI);
    const wA = Math.sin(t * Math.PI * 2 * freqA - vc.now * phaseSpeed) * 0.72 +
      Math.sin(t * Math.PI * 2 * (freqA * 2.05) - vc.now * phaseSpeed * 1.35) * 0.28;
    const wB = Math.sin(t * Math.PI * 2 * freqB - vc.now * phaseSpeed * 0.92 + 1.25) * 0.76 +
      Math.cos(t * Math.PI * 2 * (freqB * 1.7) - vc.now * phaseSpeed * 1.15) * 0.24;
    const gx = px0 + pw * t;
    ptsA.push([gx, ZeewhoUtils.clamp(base - wA * amp * env, py0 + 3, py0 + ph - 3)]);
    ptsB.push([gx, ZeewhoUtils.clamp(base - wB * amp * 0.86 * env, py0 + 3, py0 + ph - 3)]);
  }

  if (!isStandbyGps) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ptsA[0][0], py0 + ph);
    for (let i = 0; i <= samples; i++) ctx.lineTo(ptsA[i][0], ptsA[i][1]);
    ctx.lineTo(ptsA[samples][0], py0 + ph);
    ctx.closePath();
    ctx.clipPath(false);
    ctx.fillLinearGradient(px0, py0, pw, ph, px0, py0, px0, py0 + ph, [rgba(chARgb, 0.20), rgba(chARgb, 0.05), rgba(chARgb, 0)], [0, 0.55, 1], 0);
    ctx.restore();
  }

  const traceAlpha = isStandbyGps ? 0.52 : 0.94;
  ctx.beginPath();
  for (let i = 0; i <= samples; i++) {
    if (i === 0) ctx.moveTo(ptsB[i][0], ptsB[i][1]);
    else ctx.lineTo(ptsB[i][0], ptsB[i][1]);
  }
  ctx.strokePath(rgba(chBRgb, isStandbyGps ? 0.14 : 0.30), Math.max(2.4, 3.0 * u), "round", "round");

  ctx.beginPath();
  for (let i = 0; i <= samples; i++) {
    if (i === 0) ctx.moveTo(ptsB[i][0], ptsB[i][1]);
    else ctx.lineTo(ptsB[i][0], ptsB[i][1]);
  }
  ctx.strokePath(rgba(chBRgb, traceAlpha), Math.max(1.15, 1.45 * u), "round", "round");

  ctx.beginPath();
  for (let i = 0; i <= samples; i++) {
    if (i === 0) ctx.moveTo(ptsA[i][0], ptsA[i][1]);
    else ctx.lineTo(ptsA[i][0], ptsA[i][1]);
  }
  ctx.strokePath(rgba(chARgb, isStandbyGps ? 0.16 : 0.32), Math.max(2.6, 3.4 * u), "round", "round");

  ctx.beginPath();
  for (let i = 0; i <= samples; i++) {
    if (i === 0) ctx.moveTo(ptsA[i][0], ptsA[i][1]);
    else ctx.lineTo(ptsA[i][0], ptsA[i][1]);
  }
  ctx.strokePath(rgba(chARgb, traceAlpha), Math.max(1.35, 1.7 * u), "round", "round");

  if (!isStandbyGps) {
    const scanT = (vc.now * 0.24) % 1;
    const scanIdx = Math.min(samples, Math.max(0, Math.round(scanT * samples)));
    const sx = ptsA[scanIdx][0];
    const sy = ptsA[scanIdx][1];
    ctx.fillLinearGradient(sx - 0.6, py0, 1.2, ph, sx, py0, sx, py0 + ph, ["rgba(171, 255, 54, 0)", rgba(chARgb, 0.44), "rgba(171, 255, 54, 0)"], [0, 0.5, 1], 0);
    const dr = Math.max(2.2, 2.8 * u);
    ctx.beginPath();
    ctx.moveTo(sx, sy - dr);
    ctx.lineTo(sx + dr, sy);
    ctx.lineTo(sx, sy + dr);
    ctx.lineTo(sx - dr, sy);
    ctx.closePath();
    ctx.fillPath("#FFFFFF", false);
  }

  const endAY = ptsA[samples][1];
  const endBY = ptsB[samples][1];
  ctx.fillCircle(px0 + pw, endBY, Math.max(2.2, 2.8 * u), rgba(chBRgb, isStandbyGps ? 0.24 : 0.45));
  ctx.fillCircle(px0 + pw, endBY, Math.max(1.3, 1.7 * u), isStandbyGps ? "#B4B0CC" : "#F4ECFF");
  ctx.fillCircle(px0 + pw, endAY, Math.max(2.8, 3.5 * u), rgba(chARgb, isStandbyGps ? 0.24 : 0.42));
  ctx.fillCircle(px0 + pw, endAY, Math.max(1.6, 2.2 * u), isStandbyGps ? "#D0DCF0" : "#FFFFFF");

  const tagFs = Math.max(7.2, Math.round(8.2 * u));
  const tagTxt = isStandbyGps ? "A10 · GPS" : "A10 · SYNC";
  const tagW = Math.round(ctx.measureText(tagTxt, { size: tagFs, font: "din", weight: "bold" }).width + 9 * u);
  const tagH = Math.round(tagFs + 4 * u);
  ctx.fillRect(px0, py0, tagW, tagH, "rgba(6, 5, 14, 0.86)", 2 * u);
  ctx.strokeRect(px0, py0, tagW, tagH, rgba(isStandbyGps ? [110, 138, 188] : vc.purpleRgb, 0.34), 0.7, 2 * u);
  ctx.drawText(tagTxt, px0 + 4.5 * u, py0 + tagH * 0.5, {
    size: tagFs, font: "din", weight: "bold", align: "left", baseline: "middle",
    color: isStandbyGps ? "#7A98C8" : "rgba(214, 200, 255, 0.84)", kern: 0.7
  });
}

function drawEvaTpmsBay(ctx, rect, d, vc) {
  const u = vc.u;
  const x = rect.x;
  const y = rect.y;
  const w = rect.w;
  const h = rect.h;

  const tire = d.tire || {};
  const fBar = tire.frontBar != null && isFinite(Number(tire.frontBar)) ? Number(tire.frontBar) : null;
  const rBar = tire.rearBar != null && isFinite(Number(tire.rearBar)) ? Number(tire.rearBar) : null;
  const fTmpNum = tire.frontTempC != null && isFinite(Number(tire.frontTempC)) ? Number(tire.frontTempC) : null;
  const rTmpNum = tire.rearTempC != null && isFinite(Number(tire.rearTempC)) ? Number(tire.rearTempC) : null;
  const fTmp = fTmpNum != null ? Math.round(fTmpNum) + "°" : "--";
  const rTmp = rTmpNum != null ? Math.round(rTmpNum) + "°" : "--";

  const fWarn = (fBar != null && (fBar < 1.9 || fBar > 2.9)) || (fTmpNum != null && fTmpNum >= 55);
  const rWarn = (rBar != null && (rBar < 1.9 || rBar > 2.9)) || (rTmpNum != null && rTmpNum >= 55);
  const anyWarn = fWarn || rWarn;

  const lblFs = Math.max(9.2, Math.round(ZeewhoUtils.clamp(h * 0.095, 9.2 * u, 12.5 * u)));
  drawCrispText(ctx, "双轮胎压  TPMS", x, y, {
    size: lblFs, font: "din", weight: "bold", align: "left", baseline: "top",
    color: anyWarn ? rgba(EVA_ALERT_RGB, vc.alertPulse) : "#B8B0DA", kern: 0.9, maxWidth: w - Math.round(16 * u)
  }, u);

  // Cohesive capped content width keeps temperature tightly anchored to bar on all resolutions!
  const contentW = Math.min(w, Math.round(238 * u));
  const bx = x + Math.round((w - contentW) * 0.5);

  const diagTop = y + Math.round(h * 0.20);
  const diagH = Math.max(54, rect.bottom - diagTop - Math.round(2 * u));
  const diagW = Math.round(ZeewhoUtils.clamp(contentW * 0.30, 38 * u, 68 * u));
  const diagCx = bx + diagW * 0.47;
  const wheelH = Math.round(diagH * 0.31);
  const wheelW = Math.max(12.5, Math.round(diagW * 0.36));
  const fCy = diagTop + wheelH * 0.56;
  const rCy = diagTop + diagH - wheelH * 0.56;

  drawEvaChassisBlueprint(ctx, diagCx, fCy, rCy, wheelW, wheelH, diagW, fWarn, rWarn, fBar != null, rBar != null, vc);

  const textX = bx + diagW + Math.round(8 * u);
  const textW = Math.max(66, bx + contentW - textX);
  const valFs = Math.round(ZeewhoUtils.clamp(h * 0.21, 15.0 * u, 27 * u));
  const metaFs = Math.max(9.2, Math.round(valFs * 0.55));

  const drawWheelRow = (wy, tag, barVal, tmpStr, isWarn) => {
    const lineCol = isWarn ? rgba(EVA_ALERT_RGB, vc.alertPulse) : rgba(vc.purpleRgb, 0.44);
    ctx.drawLine(diagCx + wheelW * 0.62, wy, textX - 4 * u, wy, lineCol, 1, "butt");
    ctx.fillCircle(textX - 4 * u, wy, Math.max(1.5, 1.8 * u), isWarn ? EVA_ALERT_HEX : rgbStr(vc.neonRgb));

    if (isWarn) {
      const boxH = Math.round(valFs * 1.48);
      ctx.fillRect(textX - 4 * u, wy - boxH * 0.5, textW + 4 * u, boxH, rgba(EVA_ALERT_RGB, 0.20 * vc.alertPulse), 4 * u);
      ctx.strokeRect(textX - 4 * u, wy - boxH * 0.5, textW + 4 * u, boxH, rgba(EVA_ALERT_RGB, 0.78), 1, 4 * u);
    }

    const tagS = Math.max(14, Math.round(valFs * 0.76));
    ctx.fillRect(textX, wy - tagS * 0.5, tagS, tagS, isWarn ? EVA_ALERT_HEX : "rgba(140, 88, 255, 0.22)", 3 * u);
    ctx.strokeRect(textX, wy - tagS * 0.5, tagS, tagS, isWarn ? EVA_ALERT_HEX : rgba(vc.purpleRgb, 0.48), 0.8, 3 * u);
    ctx.drawText(tag, textX + tagS * 0.5, wy + 0.5, {
      size: Math.max(9, Math.round(tagS * 0.60)), weight: "bold", align: "center", baseline: "middle", color: isWarn ? "#FFFFFF" : "#E8E2FF"
    });

    const barStr = barVal != null ? barVal.toFixed(1) : "--";
    const numX = textX + tagS + Math.round(6 * u);
    const numStyle = {
      size: valFs, font: "din", weight: "heavy", align: "left", baseline: "middle",
      color: isWarn ? EVA_ALERT_HEX : (barVal != null ? "#FFFFFF" : "#7C7698"), monoDigits: true
    };
    const numW = Math.min(textW * 0.40, ctx.measureText(barStr, numStyle).width);
    drawCrispText(ctx, barStr, numX, wy, Object.assign({ maxWidth: textW * 0.40 }, numStyle), u);
    drawCrispText(ctx, "bar", numX + numW + Math.round(3 * u), wy + Math.round(valFs * 0.12), {
      size: metaFs, font: "din", weight: "bold", align: "left", baseline: "middle", color: isWarn ? "#FF848C" : "#B8B0DA"
    }, u);
    drawCrispText(ctx, tmpStr, textX + textW, wy, {
      size: metaFs, font: "din", weight: "bold", align: "right", baseline: "middle",
      color: isWarn ? "#FF848C" : "#D6CFF0", monoDigits: true, maxWidth: textW * 0.28
    }, u);
  };

  drawWheelRow(fCy, "前", fBar, fTmp, fWarn);
  drawWheelRow(rCy, "后", rBar, rTmp, rWarn);
}

function drawEvaChassisBlueprint(ctx, cx, fCy, rCy, wheelW, wheelH, diagW, fWarn, rWarn, hasF, hasR, vc) {
  const u = vc.u;
  const span = rCy - fCy;
  const midY = (fCy + rCy) * 0.5;
  const cowlHalfW = Math.min(diagW * 0.42, wheelW * 1.36);

  const strutCol = "rgba(182, 172, 224, 0.48)";
  const forkX = wheelW * 0.58;
  ctx.drawLine(cx - forkX, fCy, cx - cowlHalfW * 0.64, midY - span * 0.18, strutCol, Math.max(1.1, 1.3 * u), "round");
  ctx.drawLine(cx + forkX, fCy, cx + cowlHalfW * 0.64, midY - span * 0.18, strutCol, Math.max(1.1, 1.3 * u), "round");
  ctx.drawLine(cx - forkX * 1.04, rCy, cx - cowlHalfW * 0.66, midY + span * 0.22, strutCol, Math.max(1.2, 1.4 * u), "round");
  ctx.drawLine(cx + forkX * 1.04, rCy, cx + cowlHalfW * 0.66, midY + span * 0.22, strutCol, Math.max(1.2, 1.4 * u), "round");

  const noseY = fCy + wheelH * 0.16;
  const tailY = rCy - wheelH * 0.14;
  ctx.beginPath();
  ctx.moveTo(cx, noseY);
  ctx.lineTo(cx + cowlHalfW * 0.72, noseY + span * 0.14);
  ctx.lineTo(cx + cowlHalfW, midY - span * 0.04);
  ctx.lineTo(cx + cowlHalfW * 0.84, midY + span * 0.22);
  ctx.lineTo(cx + cowlHalfW * 0.40, tailY);
  ctx.lineTo(cx - cowlHalfW * 0.40, tailY);
  ctx.lineTo(cx - cowlHalfW * 0.84, midY + span * 0.22);
  ctx.lineTo(cx - cowlHalfW, midY - span * 0.04);
  ctx.lineTo(cx - cowlHalfW * 0.72, noseY + span * 0.14);
  ctx.closePath();
  ctx.fillPath(rgba(vc.purpleRgb, 0.18), false);
  ctx.strokePath(rgba(vc.purpleRgb, 0.76), Math.max(1.0, 1.2 * u), "butt", "miter");

  ctx.beginPath();
  ctx.moveTo(cx, noseY + span * 0.12);
  ctx.lineTo(cx + cowlHalfW * 0.34, midY - span * 0.02);
  ctx.lineTo(cx + cowlHalfW * 0.22, midY + span * 0.24);
  ctx.lineTo(cx - cowlHalfW * 0.22, midY + span * 0.24);
  ctx.lineTo(cx - cowlHalfW * 0.34, midY - span * 0.02);
  ctx.closePath();
  ctx.fillPath("rgba(8, 7, 18, 0.90)", false);
  ctx.strokePath("rgba(210, 200, 245, 0.40)", 0.8, "butt", "miter");
  ctx.drawLine(cx, noseY + span * 0.05, cx, tailY - span * 0.07, rgba(vc.neonRgb, 0.78), Math.max(1.0, 1.2 * u), "round");

  drawEvaHexWheel(ctx, cx, fCy, wheelW, wheelH, fWarn, hasF, vc);
  drawEvaHexWheel(ctx, cx, rCy, wheelW, wheelH, rWarn, hasR, vc);
}

function drawEvaHexWheel(ctx, cx, cy, w, h, isWarn, hasVal, vc) {
  const u = vc.u;
  const rx = cx - w * 0.5;
  const ry = cy - h * 0.5;
  const rad = Math.min(w * 0.44, h * 0.30);

  const hexR = Math.max(w * 0.84, h * 0.60);
  traceHexPath(ctx, cx, cy, hexR);
  if (isWarn) {
    ctx.fillPath(rgba(EVA_ALERT_RGB, 0.18 * vc.alertPulse), false);
    ctx.strokePath(rgba(EVA_ALERT_RGB, 0.88 * vc.alertPulse), Math.max(1.2, 1.45 * u), "butt", "miter");
  } else if (hasVal) {
    ctx.strokePath(rgba(vc.neonRgb, 0.34), Math.max(0.9, 1.0 * u), "butt", "miter");
  } else {
    ctx.strokePath("rgba(130, 124, 158, 0.24)", 0.8, "butt", "miter");
  }

  const borderCol = isWarn
    ? rgba(EVA_ALERT_RGB, vc.alertPulse)
    : (hasVal ? "rgba(226, 220, 250, 0.86)" : "rgba(126, 120, 154, 0.42)");
  const fillCol = isWarn
    ? rgba(EVA_ALERT_RGB, 0.34 * vc.alertPulse)
    : "rgba(16, 14, 30, 0.94)";

  ctx.fillRect(rx, ry, w, h, fillCol, rad);
  ctx.strokeRect(rx, ry, w, h, borderCol, Math.max(1.2, 1.4 * u), rad);

  const rotorOffX = Math.max(1.6, w * 0.18);
  const rotorCol = isWarn ? EVA_ALERT_HEX : rgba(vc.neonRgb, 0.86);
  ctx.drawLine(cx - rotorOffX, ry + h * 0.24, cx - rotorOffX, ry + h * 0.76, rotorCol, Math.max(1.0, 1.2 * u), "round");
  ctx.drawLine(cx + rotorOffX, ry + h * 0.24, cx + rotorOffX, ry + h * 0.76, rotorCol, Math.max(1.0, 1.2 * u), "round");
  ctx.fillCircle(cx, cy, Math.max(1.4, 1.7 * u), isWarn ? "#FFFFFF" : "#EAE4FF");
}

// ============================================================================
// 7. Z-Depth Fused AMap Split-Screen (Hero Behind Depth Stage + Floating Smoked-Glass HUD)
// ============================================================================

function drawEvaNavSplitStage(ctx, body, d, navMix, vc) {
  const u = vc.u;
  const splitAlpha = ZeewhoUtils.clamp((navMix - 0.10) / 0.90, 0, 1);
  if (splitAlpha <= 0.01) return;

  const maxSplitW = vc.isUltraWide ? Math.min(body.w, Math.round(body.h * 2.35)) : body.w;
  const stageX = body.x + Math.round((body.w - maxSplitW) * 0.5);
  const stageW = maxSplitW;

  const splitGap = Math.round(ZeewhoUtils.clamp(stageW * 0.018, 12 * u, 22 * u));
  const leftRatio = vc.isCompact ? 0.505 : 0.495;
  const leftW = Math.round(ZeewhoUtils.clamp(stageW * leftRatio, 280 * u, 640 * u));
  const mapW = Math.max(180, stageW - leftW - splitGap);
  const mapX = stageX + leftW + splitGap;
  const slideOffset = Math.round((1 - ZeewhoUtils.smoothstep(navMix)) * 22 * u);

  ctx.save();
  ctx.setAlpha(splitAlpha);

  const bandGap = Math.round(Math.max(5, 7 * u));
  const topHeroH = Math.round(body.h * 0.515);
  const midPowerH = Math.round(body.h * 0.160);
  const dockTop = body.y + topHeroH + bandGap + midPowerH + bandGap;

  // === Z0 + Z1 DEPTH-FUSED LEFT STAGE BACKDROP (Monumental Live Hero Behind Floating Nav HUD!) ===
  const leftPane = makeRect(stageX, body.y, leftW, body.h);
  drawNavDepthHeroBackdrop(ctx, leftPane, topHeroH, vc);

  // === Z3 FLOATING FOREGROUND SPEED VISOR (Upper-Left Hovering In Front of Hero Shoulder!) ===
  const speedZoneW = Math.round(leftW * 0.545);
  const speedRect = makeRect(stageX, body.y, speedZoneW, topHeroH);
  drawNavCompactSpeedBlock(ctx, speedRect, vc);

  // Crisp SYNC % floating micro-pill tucked cleanly below character bust in upper-right open window
  const purRgb = vc.isFault ? EVA_ALERT_RGB : vc.purpleRgb;
  const neoRgb = vc.isFault ? EVA_ALERT_RGB : vc.neonRgb;
  const syncTxt = vc.bleOn ? ("SYNC " + vc.syncPct.toFixed(1) + "%") : "SYNC --%";
  const syncFs = Math.max(8.5, Math.round(9.8 * u));
  const syncW = Math.round(ctx.measureText(syncTxt, { size: syncFs, font: "din", weight: "bold", monoDigits: true }).width + 14 * u);
  const syncH = Math.round(syncFs + 7 * u);
  const syncX = stageX + leftW - syncW - Math.round(6 * u);
  const syncY = body.y + topHeroH - syncH - Math.round(4 * u);
  traceChamferRectPath(ctx, syncX, syncY, syncW, syncH, Math.round(3.5 * u));
  ctx.fillPath("rgba(6, 5, 14, 0.78)", false);
  ctx.strokePath(rgba(purRgb, 0.52), 0.95, "butt", "miter");
  ctx.drawText(syncTxt, syncX + syncW * 0.5, syncY + syncH * 0.5, {
    size: syncFs, font: "din", weight: "bold", align: "center", baseline: "middle",
    color: vc.isFault ? EVA_ALERT_HEX : (vc.bleOn ? rgba(neoRgb, 0.94) : "#68647E"), monoDigits: true
  });

  // --- BAND 2 (Middle Left): Floating Smoked-Glass Power Plate + Mini Horizon (casts shadow onto hero chest!) ---
  const midPan = makeRect(stageX, body.y + topHeroH + bandGap, leftW, midPowerH);
  drawNervTacticalPanel(ctx, midPan, null, vc.isRegen ? EVA_REGEN_RGB : vc.purpleRgb, vc, false);
  const navPadX = Math.round(Math.max(8, 10 * u));
  const pInX = midPan.x + navPadX;
  const pInW = Math.max(80, midPan.w - navPadX * 2);

  const pwrFmt = formatEvaPower(vc.hasPower ? vc.powerW : null, vc.powerUnitSet, vc.powerUseKw);
  const bat = d.battery || {};
  const displayPeakW = resolveClampedPeakPower(bat, vc.bleOn, vc.hasPower, vc.powerW, vc.isRegen);
  const peakFmt = formatEvaPower(displayPeakW, vc.powerUnitSet, false);

  const midLblFs = Math.max(9.2, Math.round(ZeewhoUtils.clamp(midPowerH * 0.22, 9.2 * u, 12.5 * u)));
  const midValFs = Math.max(13.5, Math.round(ZeewhoUtils.clamp(midPowerH * 0.34, 14 * u, 22 * u)));
  const pRowY = midPan.y + Math.round(midPowerH * 0.31);

  drawCrispText(ctx, vc.isRegen ? "实时功率 · REGEN" : "实时功率", pInX, pRowY, {
    size: midLblFs, weight: "bold", align: "left", baseline: "middle",
    color: vc.isRegen ? EVA_REGEN_HEX : "#B8B0DA", maxWidth: pInW * 0.36
  }, u);
  drawCrispText(ctx, pwrFmt.full, pInX + pInW * 0.55, pRowY, {
    size: midValFs, font: "din", weight: "heavy", align: "center", baseline: "middle",
    color: vc.hasPower ? (vc.isRegen ? EVA_REGEN_HEX : "#FFFFFF") : "#7C7698",
    monoDigits: true, maxWidth: pInW * 0.38
  }, u);
  drawCrispText(ctx, "峰 " + peakFmt.full, pInX + pInW, pRowY, {
    size: midLblFs, font: "din", weight: "bold", align: "right", baseline: "middle",
    color: !vc.hasPower ? "#8A84A8" : (vc.isRegen ? "rgba(42, 238, 176, 0.94)" : "#E2DCF8"),
    monoDigits: true, maxWidth: pInW * 0.30
  }, u);

  const miniHorizonY = midPan.y + Math.round(midPowerH * 0.74);
  drawEvaPowerHorizon(ctx, makeRect(pInX, miniHorizonY - Math.round(8 * u), pInW, Math.round(16 * u)), miniHorizonY, null, vc, true, false);

  // --- BAND 3 (Bottom Left): Floating Smoked-Glass Zero-Loss Safety Dock ---
  drawEvaNavSafetyDock(ctx, makeRect(stageX, dockTop, leftW, Math.max(72, body.bottom - dockTop - Math.round(2 * u))), d, vc);

  // --- RIGHT PANE: Seamless Framed NERV / MAGI AMap Viewport ---
  const navX = mapX + slideOffset;
  const navY = body.y + Math.round(2 * u);
  const navH = Math.max(120, body.h - Math.round(4 * u));
  const navR = Math.round(Math.max(8, 11 * u));

  // Cast depth shadow behind floating AMap viewport
  ctx.fillRect(navX + 4 * u, navY + 6 * u, mapW, navH, "rgba(0, 0, 0, 0.44)", navR);
  ctx.fillRect(navX, navY, mapW, navH, "#06050C", navR);
  if (d.nav && d.nav.active) {
    ctx.drawNavViewport(navX, navY, mapW, navH, {
      style: "seamless",
      accentColor: rgbStr(vc.neonRgb),
      bgColor: "#06050C",
      radius: navR,
      alpha: splitAlpha
    });
  }

  ctx.strokeRect(navX, navY, mapW, navH, rgba(vc.purpleRgb, 0.46), 1.2, navR);

  const railH = Math.max(2, Math.round(2.6 * u));
  ctx.fillLinearGradient(
    navX + navR, navY, Math.max(12, mapW - navR * 2), railH,
    navX + navR, navY, navX + mapW - navR, navY,
    [rgba(vc.purpleRgb, 0.08), rgbStr(vc.neonRgb), rgba(vc.purpleRgb, 0.08)],
    [0, 0.5, 1],
    1
  );

  // 4 CNC NERV optical corner targeting brackets
  const bLen = Math.round(14 * u);
  const bLw = Math.max(1.8, 2.2 * u);
  const bCol = rgbStr(vc.neonRgb);
  ctx.drawLine(navX - 1, navY + bLen, navX - 1, navY + 3, bCol, bLw, "square");
  ctx.drawLine(navX + 3, navY - 1, navX + bLen, navY - 1, bCol, bLw, "square");
  ctx.drawLine(navX + mapW + 1, navY + bLen, navX + mapW + 1, navY + 3, bCol, bLw, "square");
  ctx.drawLine(navX + mapW - bLen, navY - 1, navX + mapW - 3, navY - 1, bCol, bLw, "square");
  ctx.drawLine(navX - 1, navY + navH - bLen, navX - 1, navY + navH - 3, bCol, bLw, "square");
  ctx.drawLine(navX + 3, navY + navH + 1, navX + bLen, navY + navH + 1, bCol, bLw, "square");
  ctx.drawLine(navX + mapW + 1, navY + navH - bLen, navX + mapW + 1, navY + navH - 3, bCol, bLw, "square");
  ctx.drawLine(navX + mapW - bLen, navY + navH + 1, navX + mapW - 3, navY + navH + 1, bCol, bLw, "square");

  ctx.restore();
}

function drawNavDepthHeroBackdrop(ctx, leftPane, topHeroH, vc) {
  // Unified VisionOS Z-Depth Navigation Stage: Monumental Hero fills left pane behind Frameless 3D Speed & Frosted-Glass Docks!
  const u = vc.u;
  const motion = computeCharacterMotion(vc, u);
  const depth = computeDepthParallax(vc, u, motion);
  const purRgb = vc.isFault ? EVA_ALERT_RGB : vc.purpleRgb;
  const neoRgb = vc.isFault ? EVA_ALERT_RGB : vc.neonRgb;

  const heroCx = leftPane.x + leftPane.w * 0.725 + depth.z1X * 0.55;
  const heroCy = leftPane.y + topHeroH * 0.49 + depth.z1Y * 0.45;
  const octR = Math.round(Math.min(leftPane.w * 0.255, topHeroH * 0.46));

  // Pre-compute Nav heroRenderList ONCE so middle Power Tile & bottom Safety Dock refract live *_dof.png in 1:1 lockstep!
  const breath = Math.sin(vc.breathPhase || 0);
  const navScale = 1 + breath * 0.008;
  const navDy = -breath * 1.8 * u + depth.z1Y * 0.45;
  const navMixes = {
    hero: vc.mixHero,
    berserk: vc.mixBerserk,
    shinji: vc.mixShinji,
    asuka: vc.mixAsuka,
    rei: vc.mixRei
  };
  const navHeroList = [];
  for (let i = 0; i < EVA_SUBJECT_ORDER.length; i++) {
    const k = EVA_SUBJECT_ORDER[i];
    const asset = EVA_STAGE_ASSETS[k];
    const alphaW = navMixes[k] || 0;
    if (!asset || alphaW <= 0.01) continue;
    const scaleMul = asset.key === "asuka" ? 1.66 : (asset.key === "berserk" ? 1.50 : 1.48);
    const fh = topHeroH * scaleMul * navScale;
    const fw = fh * asset.aspect;
    const ax = asset.navAnchorX || asset.anchorX;
    const headTopFrac = asset.headTopFrac != null ? asset.headTopFrac : 0.08;
    const headPad = Math.round(topHeroH * 0.032);
    const drawTop = leftPane.y + headPad - fh * headTopFrac + navDy;
    // Express pivot using standard (asset.anchorX, asset.anchorY) so drawNervTacticalPanel refracts 1:1 with zero mismatch!
    const pivotX = heroCx + fw * (asset.anchorX - ax);
    const pivotY = drawTop + fh * asset.anchorY;
    navHeroList.push({
      asset: asset,
      alphaW: alphaW,
      pivotX: pivotX,
      pivotY: pivotY,
      fw: fw,
      fh: fh,
      tiltDeg: motion.totalTiltDeg * 0.45,
      sx: 1,
      sy: 1,
      auraRgb: asset.key === "berserk" ? EVA_AMBER_RGB : purRgb
    });
  }
  applyHeroBerserkAlignmentToList(navHeroList);
  vc.heroRenderList = navHeroList;

  ctx.save();
  ctx.clipRect(leftPane.x, leftPane.y, leftPane.w, leftPane.h, Math.round(8 * u));

  // Z0: Cinema aperture bokeh + rotating octagonal A.T. Field reticle (+ golden 4-layer Berserk waves!) behind bust
  const navOctCx = heroCx + depth.z0X * 0.4;
  const navOctCy = heroCy + depth.z0Y * 0.4;
  ctx.drawRadialGlow(heroCx, heroCy, octR * 1.75, rgba(vc.berserkMix > 0.35 && !vc.isFault ? mixRgb(purRgb, EVA_AMBER_RGB, vc.berserkMix * 0.55) : purRgb, 0.28 + 0.16 * vc.berserkMix), "rgba(0, 0, 0, 0)");
  ctx.drawRadialGlow(leftPane.x + leftPane.w * 0.26, leftPane.y + leftPane.h * 0.68, octR * 1.25, rgba(neoRgb, 0.14), "rgba(0, 0, 0, 0)");
  if (vc.berserkMix > 0.08 && !vc.isFault) {
    const rotBase = (vc.now * 16) % 45;
    for (let k = 0; k < 4; k++) {
      const expand = 1.00 + k * 0.085 + 0.018 * Math.sin(vc.now * 5.6 - k * 1.1);
      const ringA = vc.berserkMix * (0.42 - k * 0.082);
      const colRgb = k === 0 ? [255, 214, 96] : EVA_AMBER_RGB;
      traceOctagonPath(ctx, navOctCx, navOctCy, octR * expand, 22.5 + (k % 2 === 0 ? rotBase * 0.28 : -rotBase * 0.24));
      ctx.strokePath(rgba(colRgb, ringA), Math.max(1.0, (2.0 - k * 0.32) * u), "butt", "miter");
    }
  }
  traceOctagonPath(ctx, navOctCx, navOctCy, octR * 1.05, 22.5);
  ctx.strokePath(rgba(purRgb, 0.36), Math.max(1.1, 1.35 * u), "butt", "miter");
  traceOctagonPath(ctx, navOctCx, navOctCy, octR * 0.94, 22.5);
  ctx.strokePath("rgba(220, 212, 250, 0.16)", 0.85, "butt", "miter");
  const bRot = (vc.now * 10) % 360;
  for (let q = 0; q < 4; q++) {
    const a0 = bRot + q * 90 + 18;
    ctx.drawArc(navOctCx, navOctCy, octR * 0.84, a0, a0 + 24, rgba(neoRgb, 0.36 + 0.16 * vc.berserkMix), Math.max(1.1, 1.4 * u), "butt");
  }

  // Z1: Monumental Live 5-Character Hero emerging behind Frameless 3D Speed & lower VisionOS Frosted-Glass Docks!
  for (let i = 0; i < navHeroList.length; i++) {
    const e = navHeroList[i];
    if (e.skipSharpPass) continue;
    if (e.morphRig) {
      drawAlignedHeroBerserkPair(ctx, e, vc, motion, true);
      continue;
    }
    const asset = e.asset;
    ctx.save();
    ctx.translate(e.pivotX, e.pivotY);
    ctx.rotate(e.tiltDeg);
    ctx.scale(e.sx, e.sy);
    ctx.drawImage(asset.path, 0, 0, e.fw, e.fh, {
      anchorX: asset.anchorX,
      anchorY: asset.anchorY,
      alpha: ZeewhoUtils.clamp(e.alphaW, 0, 1)
    });
    const imgLeft = -e.fw * asset.anchorX;
    const imgTop = -e.fh * asset.anchorY;
    if (asset.isPilot && asset.blinkPath && asset.blinkRect && (vc.blinkAlpha || 0) > 0.02) {
      const br = asset.blinkRect;
      ctx.drawImage(asset.blinkPath, imgLeft + e.fw * br[0], imgTop + e.fh * br[1], e.fw * br[2], e.fh * br[3], {
        anchorX: 0,
        anchorY: 0,
        alpha: ZeewhoUtils.clamp(vc.blinkAlpha * e.alphaW, 0, 1)
      });
    } else if (asset.key === "berserk" && e.alphaW > 0.35 && !vc.isPark && !vc.isFault) {
      const pwrRatio = vc.hasPower ? ZeewhoUtils.clamp(Math.abs(vc.powerW) / 5600, 0, 1) : 0;
      const breathPulse = 0.72 + 0.28 * Math.sin(vc.now * 3.4);
      if (asset.mouthGlow) {
        const mx = imgLeft + e.fw * asset.mouthGlow[0];
        const my = imgTop + e.fh * asset.mouthGlow[1];
        const mInt = ZeewhoUtils.clamp((0.36 + 0.44 * Math.max(pwrRatio, vc.berserkMix)) * breathPulse, 0, 0.85) * e.alphaW;
        ctx.drawRadialGlow(mx, my, Math.max(5, e.fw * 0.065), rgba(EVA_AMBER_RGB, mInt * 0.45), "rgba(0, 0, 0, 0)");
        ctx.drawRadialGlow(mx, my, Math.max(3.5, e.fw * 0.040), rgba([186, 255, 26], mInt * 0.68), "rgba(0, 0, 0, 0)");
      }
      drawBerserkPlasmaArcs(ctx, imgLeft, imgTop, e.fw, e.fh, asset, vc, e.alphaW);
    }
    ctx.restore();
  }

  // Peripheral shallow DoF behind upper-left frameless speed (upper-right face/eyes stay 100% razor sharp!)
  const dofW = Math.round(leftPane.w * 0.54);
  ctx.save();
  ctx.clipRect(leftPane.x, leftPane.y, dofW, topHeroH, 0);
  for (let i = 0; i < navHeroList.length; i++) {
    const e = navHeroList[i];
    if (!e.asset.dofPath) continue;
    ctx.save();
    ctx.translate(e.pivotX, e.pivotY);
    ctx.rotate(e.tiltDeg);
    ctx.scale(e.sx, e.sy);
    ctx.drawImage(e.asset.dofPath, 0, 0, e.fw, e.fh, {
      anchorX: e.asset.anchorX,
      anchorY: e.asset.anchorY,
      alpha: ZeewhoUtils.clamp(e.alphaW * 0.34, 0, 0.42)
    });
    ctx.restore();
  }
  ctx.restore();

  // Gentle optical air-cushion veil behind upper-left frameless speed (keeps lower hero luminous for frosted-glass docks!)
  const leftVeilW = Math.round(leftPane.w * 0.58);
  ctx.fillLinearGradient(
    leftPane.x, leftPane.y, leftVeilW, topHeroH,
    leftPane.x, leftPane.y, leftPane.x + leftVeilW, leftPane.y,
    ["rgba(4, 3, 10, 0.44)", "rgba(4, 3, 10, 0.24)", "rgba(4, 3, 10, 0)"],
    [0, 0.68, 1],
    0
  );
  ctx.fillLinearGradient(
    leftPane.x, leftPane.y + topHeroH * 0.72, leftPane.w, leftPane.h - topHeroH * 0.72,
    leftPane.x, leftPane.y + topHeroH * 0.72, leftPane.x, leftPane.bottom,
    ["rgba(4, 3, 10, 0)", "rgba(4, 3, 10, 0.30)", "rgba(4, 3, 10, 0.62)"],
    [0, 0.42, 1],
    0
  );

  // Soft right-edge atmospheric vignette so flowing hair/shoulders melt seamlessly before the AMap divider
  const rightFadeW = Math.round(20 * u);
  ctx.fillLinearGradient(
    leftPane.right - rightFadeW, leftPane.y, rightFadeW, topHeroH + Math.round(20 * u),
    leftPane.right - rightFadeW, leftPane.y, leftPane.right, leftPane.y,
    ["rgba(4, 3, 10, 0)", "rgba(4, 3, 10, 0.84)"],
    [0, 1],
    0
  );

  // Mid-air depth particles inside open upper-right window
  const navWin = makeRect(leftPane.x + leftPane.w * 0.48, leftPane.y, leftPane.w * 0.52, topHeroH);
  drawCenterStageParticlesFront(ctx, navWin, purRgb, neoRgb, vc);

  ctx.restore();
}

function drawNavCompactSpeedBlock(ctx, rect, vc) {
  const u = vc.u;
  // 100% FRAMELESS 3D FLOATING SPEED in Navigation Split-Screen (NO enclosing black box!)
  const padX = Math.round(ZeewhoUtils.clamp(rect.w * 0.015, 2 * u, 5 * u));
  const padY = Math.round(ZeewhoUtils.clamp(rect.h * 0.025, 3 * u, 7 * u));
  const x = rect.x + padX;
  const y = rect.y + padY;
  const w = Math.max(120, rect.w - padX * 2);
  const h = Math.max(100, rect.h - padY * 2);

  // Compact 13-cell V-wing ladder hugging far left in open air
  const ladderW = Math.round(ZeewhoUtils.clamp(w * 0.140, 20 * u, 33 * u));
  const lGap = Math.round(6 * u);
  drawVerticalVWingPowerLadder(ctx, makeRect(x, y + Math.round(2 * u), ladderW, h - Math.round(4 * u)), vc, 13);

  const cx0 = x + ladderW + lGap;
  const cw = Math.max(96, w - ladderW - lGap);

  // Velocity micro-rail at top
  const velH = Math.max(5, Math.round(6 * u));
  drawLeftVelocityMicroRail(ctx, cx0, y + Math.round(3 * u), cw, velH, vc);
  const velBot = y + Math.round(3 * u) + velH + Math.round(5 * u);

  // Gear row anchored cleanly at bottom of upper-left frameless speed zone
  const gearH = Math.round(ZeewhoUtils.clamp(h * 0.145, 20 * u, 30 * u));
  const gearW = Math.round(gearH * 1.06);
  const rowY = y + h - Math.round(gearH * 0.54);
  const gearTop = rowY - gearH * 0.5 - Math.round(4 * u);

  // Giant Frameless 3D T0 Speed Digits hovering directly over hero shoulder/hair!
  const digBandH = Math.max(46, gearTop - velBot);
  const maxDigHByW = Math.floor((cw * 0.95) / 1.98);
  const rawDigH = h * 0.50 * vc.speedFontScale;
  const digH = Math.round(ZeewhoUtils.clamp(Math.min(rawDigH, maxDigHByW, digBandH * 0.88), 38 * u, 118 * u));
  const spdCy = Math.round((velBot + gearTop) * 0.50);
  const spdVal = vc.hasSpeed ? Math.min(999, Math.max(0, vc.speedInt)) : null;

  drawEvaSpeed3(ctx, cx0 + cw * 0.49, spdCy, digH, spdVal, vc, u, true);

  // Gear Window (with cast drop shadow) + Mode + Conditional EMERGENCY / CRUISE
  const gearText = vc.isFault ? "!" : (vc.gear || (vc.bleOn ? "D" : "G"));
  const gearCol = vc.isFault
    ? EVA_ALERT_HEX
    : (gearText === "P" ? "#B4AECB" : (gearText === "R" ? EVA_AMBER_HEX : (gearText === "G" ? "#5CB8FF" : "#FAF8FF")));
  const purRgb = vc.isFault ? EVA_ALERT_RGB : vc.purpleRgb;
  const neoRgb = vc.isFault ? EVA_ALERT_RGB : vc.neonRgb;

  const gearCham = Math.max(3, Math.round(gearH * 0.18));
  const gearY = rowY - gearH * 0.5;
  traceChamferRectPath(ctx, cx0 + 2.2 * u, gearY + 3.5 * u, gearW, gearH, gearCham);
  ctx.fillPath("rgba(0, 0, 0, 0.55)", false);
  ctx.save();
  traceChamferRectPath(ctx, cx0, gearY, gearW, gearH, gearCham);
  ctx.clipPath(false);
  ctx.fillLinearGradient(cx0, gearY, gearW, gearH, cx0, gearY, cx0, gearY + gearH, ["#0E0A1E", "#221844", "#0D0A1A"], [0, 0.5, 1], 0);
  ctx.restore();
  traceChamferRectPath(ctx, cx0, gearY, gearW, gearH, gearCham);
  ctx.strokePath(vc.isFault ? rgba(EVA_ALERT_RGB, vc.faultPulse) : rgba(purRgb, 0.88), 1.25, "butt", "miter");
  ctx.drawLine(cx0 + gearCham, gearY + 1, cx0 + gearW - gearCham, gearY + 1, "rgba(255, 255, 255, 0.45)", 0.9, "butt");
  drawEvaGlyph(ctx, gearText, cx0 + gearW * 0.5, rowY, gearW * 0.50, gearH * 0.60, gearCol);

  const infoX = cx0 + gearW + Math.round(7 * u);
  const modeTxt = vc.bleOn ? (vc.modeSpec.en + " · " + vc.modeSpec.zh) : "GPS · 独立";
  const modeFs = Math.max(9.6, Math.round(ZeewhoUtils.clamp(h * 0.072, 9.8 * u, 16.0 * u)));
  drawCrispText(ctx, modeTxt, infoX, rowY - Math.round(gearH * 0.17), {
    size: modeFs, font: "din", weight: "heavy", align: "left", baseline: "middle",
    color: vc.isFault ? EVA_ALERT_HEX : (vc.bleOn ? rgbStr(neoRgb) : "#5CB8FF"), maxWidth: cw - gearW - Math.round(10 * u)
  }, u);

  const subTxt = vc.isFault ? "EMERGENCY" : (vc.isCruise ? "CRUISE" : (vc.isPark ? "STANDBY" : "KM/H"));
  const subCol = vc.isFault ? rgba(EVA_ALERT_RGB, vc.faultPulse) : (vc.isCruise ? EVA_CRUISE_HEX : "rgba(222, 214, 248, 0.90)");
  drawCrispText(ctx, subTxt, infoX, rowY + Math.round(gearH * 0.32), {
    size: Math.max(8.0, Math.round(modeFs * 0.72)), font: "din", weight: "bold", align: "left", baseline: "middle",
    color: subCol, kern: 1.2, maxWidth: cw - gearW - Math.round(10 * u)
  }, u);
}

function drawEvaNavSafetyDock(ctx, rect, d, vc) {
  const u = vc.u;
  const trip = d.trip || {};
  const tire = d.tire || {};
  const hasRange = trip.rangeKm != null && isFinite(Number(trip.rangeKm));
  const rangeStr = hasRange ? Math.round(Number(trip.rangeKm)) + " km" : "-- km";
  const socStr = vc.hasSoc ? Math.round(vc.soc) + "%" : "--%";
  const voltStr = vc.hasVolt ? vc.voltage.toFixed(1) + "V" : "--V";
  const distStr = trip.distanceKm != null && isFinite(Number(trip.distanceKm))
    ? Number(trip.distanceKm).toFixed(1) + " km"
    : "-- km";

  const fBar = tire.frontBar != null && isFinite(Number(tire.frontBar)) ? Number(tire.frontBar) : null;
  const rBar = tire.rearBar != null && isFinite(Number(tire.rearBar)) ? Number(tire.rearBar) : null;
  const fTmpNum = tire.frontTempC != null && isFinite(Number(tire.frontTempC)) ? Number(tire.frontTempC) : null;
  const rTmpNum = tire.rearTempC != null && isFinite(Number(tire.rearTempC)) ? Number(tire.rearTempC) : null;
  const fWarn = (fBar != null && (fBar < 1.9 || fBar > 2.9)) || (fTmpNum != null && fTmpNum >= 55);
  const rWarn = (rBar != null && (rBar < 1.9 || rBar > 2.9)) || (rTmpNum != null && rTmpNum >= 55);
  const anyTireWarn = fWarn || rWarn;
  const anyWarn = vc.isLowSoc || anyTireWarn;

  drawNervTacticalPanel(ctx, rect, null, anyWarn ? EVA_ALERT_RGB : vc.neonRgb, vc, anyWarn);

  const padX = Math.round(Math.max(8, 10 * u));
  const padY = Math.round(Math.max(5, 7 * u));
  const x = rect.x + padX;
  const y = rect.y + padY;
  const w = Math.max(80, rect.w - padX * 2);
  const h = Math.max(56, rect.h - padY * 2);

  const row1Y = y + Math.round(h * 0.16);
  const fs1 = Math.max(11.5, Math.round(ZeewhoUtils.clamp(h * 0.205, 12.5 * u, 19.5 * u)));
  const fsSub = Math.max(10.2, Math.round(fs1 * 0.86));
  const socCol = vc.isLowSoc ? rgba(EVA_ALERT_RGB, vc.lowPulse) : (vc.isCharging ? EVA_REGEN_HEX : rgbStr(vc.neonRgb));

  drawCrispText(ctx, "续航 " + rangeStr, x, row1Y, {
    size: fs1, font: "din", weight: "heavy", align: "left", baseline: "middle",
    color: vc.isLowSoc ? EVA_ALERT_HEX : (hasRange ? "#FFFFFF" : "#7C7698"), monoDigits: true, maxWidth: w * 0.48
  }, u);
  drawCrispText(ctx, socStr + " · " + voltStr, x + w, row1Y, {
    size: fsSub, font: "din", weight: "bold", align: "right", baseline: "middle",
    color: socCol, monoDigits: true, maxWidth: w * 0.50
  }, u);

  const barY = y + Math.round(h * 0.38);
  const barH = Math.max(8, Math.round(ZeewhoUtils.clamp(h * 0.145, 8 * u, 12 * u)));
  drawDiamondSocTrack(ctx, x, barY, w, barH, vc);

  const row2Y = y + Math.round(h * 0.80);
  const fs2 = Math.max(10.5, Math.round(ZeewhoUtils.clamp(h * 0.18, 11 * u, 16.5 * u)));
  const fTxt = "前 " + (fBar != null ? fBar.toFixed(1) : "--");
  const rTxt = "后 " + (rBar != null ? rBar.toFixed(1) : "--");
  const tpFull = fTxt + " / " + rTxt + " bar";

  if (anyTireWarn) {
    const pH = Math.round(fs2 * 1.46);
    const tpMeasW = ctx.measureText(tpFull, { size: fs2, font: "din", weight: "bold", monoDigits: true }).width;
    const pW = Math.min(w * 0.59, Math.round(tpMeasW + 12 * u));
    traceChamferRectPath(ctx, x - 4 * u, row2Y - pH * 0.5, pW, pH, 3.5 * u);
    ctx.fillPath(rgba(EVA_ALERT_RGB, 0.24 * vc.alertPulse), false);
    ctx.strokePath(rgba(EVA_ALERT_RGB, 0.88), 1.0, "butt", "miter");
  }

  drawCrispText(ctx, tpFull, x, row2Y, {
    size: fs2, font: "din", weight: "bold", align: "left", baseline: "middle",
    color: anyTireWarn ? EVA_ALERT_HEX : ((fBar != null || rBar != null) ? "#F0ECFF" : "#7C7698"),
    monoDigits: true, maxWidth: w * 0.58
  }, u);
  drawCrispText(ctx, "本次 " + distStr, x + w, row2Y, {
    size: fs2, font: "din", weight: "bold", align: "right", baseline: "middle",
    color: "#D0C8E8", monoDigits: true, maxWidth: w * 0.40
  }, u);
}

// ============================================================================
// 8. T2 Top MAGI Status Eyebrow & T3 Bottom NERV Vehicle Health Telemetry Bus
// ============================================================================

function drawTopMagiEyebrow(ctx, bar, d, vc, showInfoBadge) {
  const u = vc.u;
  const cy = bar.y + bar.h * 0.50;
  const fs = Math.max(11, Math.round(ZeewhoUtils.clamp(bar.h * 0.37 * vc.barFontScale, 11 * u, 19 * u)));
  const smallFs = Math.max(9.5, Math.round(fs * 0.78));

  drawLaserDivider(ctx, bar.x, bar.bottom, bar.w, vc, 1);

  const hw = vc.hw;
  const srcRaw = d.speed && d.speed.source ? String(d.speed.source).toUpperCase() : "NONE";
  const srcTag = srcRaw === "VEHICLE" ? "VEH" : (srcRaw === "GPS" ? "GPS" : "OFF");
  const hwLink = formatHardwareSourceLabel(hw, 2);
  const pillTxt = vc.bleOn ? (hwLink + " · " + srcTag) : "GPS · 独立";
  const pillStyle = { size: smallFs, font: "din", weight: "bold", align: "center", baseline: "middle" };
  const pillW = Math.round(ctx.measureText(pillTxt, pillStyle).width + 22 * u);
  const pillH = Math.round(ZeewhoUtils.clamp(bar.h * 0.56, 20 * u, 28 * u));
  const pillCham = Math.max(3, Math.round(4 * u));
  const pillBorder = vc.bleOn ? rgba(vc.purpleRgb, 0.56) : "rgba(78, 168, 255, 0.62)";

  traceChamferRectPath(ctx, bar.x, cy - pillH * 0.5, pillW, pillH, pillCham);
  ctx.fillPath("rgba(15, 11, 30, 0.88)", false);
  ctx.strokePath(pillBorder, 1, "butt", "miter");
  ctx.fillCircle(bar.x + 8 * u, cy, Math.max(2.2, 2.6 * u), vc.bleOn ? rgbStr(vc.neonRgb) : "#4EA8FF");
  ctx.drawText(pillTxt, bar.x + pillW * 0.5 + 3 * u, cy, Object.assign({ color: vc.bleOn ? "#EAE4FF" : "#74C4FF" }, pillStyle));

  const dev = d.device || {};
  const vehName = dev.vehicleName ? String(dev.vehicleName) : "";
  if (vehName && bar.w > 640 * u) {
    ctx.drawText(vehName, bar.x + pillW + Math.round(12 * u), cy, {
      size: smallFs, font: "din", weight: "bold", align: "left", baseline: "middle",
      color: "#847DA2", maxWidth: bar.w * 0.18
    });
  }

  const hhmm = (d.time && d.time.hhmm) ? String(d.time.hhmm) : "--:--";
  const clkStyle = {
    size: Math.round(fs * 1.12), font: "din", weight: "heavy", align: "left", baseline: "middle",
    color: "#FAF8FF", monoDigits: true, kern: 1.0
  };
  const clkW = ctx.measureText(hhmm, clkStyle).width;
  const embW = Math.round(ZeewhoUtils.clamp(bar.h * 0.46, 17 * u, 25 * u));
  const embH = Math.round(embW * 0.68);
  const embGap = Math.round(9 * u);
  const centerGroupW = embW + embGap + clkW;
  const centerStartX = bar.x + (bar.w - centerGroupW) * 0.5;

  drawEvaMiniCrestEmblem(ctx, centerStartX + embW * 0.5, cy, embW, embH, vc);
  ctx.drawText(hhmm, centerStartX + embW + embGap, cy, clkStyle);

  const lamps = [];
  const topAlert = formatHardwareAlertText(hw, "FAULT", 8);
  if (topAlert) lamps.push({ text: topAlert, col: EVA_ALERT_HEX, pulse: vc.faultPulse });
  if (hw && hw.isBraking) lamps.push({ text: "BRAKE", col: EVA_AMBER_HEX, pulse: 1 });
  if (hw && hw.anyLock && vc.isPark) lamps.push({ text: hw.lockText, col: "#EAE4FF", pulse: 1 });
  if (vc.isCruise) lamps.push({ text: "CRUISE", col: EVA_CRUISE_HEX, pulse: 1 });
  if (vc.isRegen) lamps.push({ text: "REGEN", col: EVA_REGEN_HEX, pulse: 1 });
  if (vc.isCharging) lamps.push({ text: "CHG", col: EVA_REGEN_HEX, pulse: 1 });

  let lampX = centerStartX + centerGroupW + Math.round(14 * u);
  for (let i = 0; i < lamps.length; i++) {
    const lp = lamps[i];
    const lw = Math.round(ctx.measureText(lp.text, { size: smallFs * 0.92, font: "din", weight: "heavy" }).width + 14 * u);
    if (lampX + lw > bar.right - 140 * u) break;
    const lh = Math.round(pillH * 0.84);
    ctx.save();
    ctx.setAlpha(lp.pulse);
    traceChamferRectPath(ctx, lampX, cy - lh * 0.5, lw, lh, 3 * u);
    ctx.fillPath("rgba(10, 8, 20, 0.92)", false);
    ctx.strokePath(lp.col, 1.1, "butt", "miter");
    ctx.drawText(lp.text, lampX + lw * 0.5, cy, {
      size: smallFs * 0.92, font: "din", weight: "heavy", align: "center", baseline: "middle", color: lp.col
    });
    ctx.restore();
    lampX += lw + Math.round(7 * u);
  }

  let rightCur = bar.right;
  const hasPhone = dev.phoneBatteryPct != null && isFinite(Number(dev.phoneBatteryPct));
  const phonePct = hasPhone ? Math.round(ZeewhoUtils.clamp(Number(dev.phoneBatteryPct), 0, 100)) : null;
  const phoneStr = phonePct != null ? phonePct + "%" : "--%";
  const phoneCol = hasPhone && phonePct <= 20 ? EVA_ALERT_HEX : (dev.phoneCharging ? EVA_REGEN_HEX : "#DCD6F2");
  const phStyle = { size: fs, font: "din", weight: "bold", align: "right", baseline: "middle", color: phoneCol, monoDigits: true };
  ctx.drawText(phoneStr, rightCur, cy, phStyle);
  rightCur -= ctx.measureText(phoneStr, phStyle).width + Math.round(7 * u);

  drawEvaPhoneBatIcon(ctx, rightCur - Math.round(5 * u), cy, u * (0.85 + 0.15 * vc.barFontScale), phonePct != null ? phonePct / 100 : null, phoneCol);
  rightCur -= Math.round(20 * u);

  if (!showInfoBadge && rightCur - 72 * u > centerStartX + centerGroupW + 24 * u) {
    ctx.drawLine(rightCur, cy - pillH * 0.34, rightCur, cy + pillH * 0.34, rgba(vc.purpleRgb, 0.34), 1, "butt");
    ctx.drawText((vc.activeAsset && vc.activeAsset.unitCode) || "UNIT-01", rightCur - Math.round(10 * u), cy, {
      size: smallFs, font: "din", weight: "bold", align: "right", baseline: "middle",
      color: "rgba(176, 168, 214, 0.78)", kern: 1.5
    });
  }
}

function drawEvaMiniCrestEmblem(ctx, cx, cy, w, h, vc) {
  const hw = w * 0.5;
  const hh = h * 0.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy - hh * 1.15);
  ctx.lineTo(cx + hw * 0.38, cy - hh * 0.42);
  ctx.lineTo(cx + hw, cy - hh * 0.10);
  ctx.lineTo(cx + hw * 0.72, cy + hh * 0.82);
  ctx.lineTo(cx, cy + hh * 1.05);
  ctx.lineTo(cx - hw * 0.72, cy + hh * 0.82);
  ctx.lineTo(cx - hw, cy - hh * 0.10);
  ctx.lineTo(cx - hw * 0.38, cy - hh * 0.42);
  ctx.closePath();
  ctx.fillPath(rgbStr(mixRgb([12, 10, 20], vc.purpleRgb, 0.34)), false);
  ctx.strokePath(rgbStr(vc.purpleRgb), 1.0, "butt", "miter");
  ctx.drawLine(cx, cy - hh * 0.90, cx, cy + hh * 0.25, rgbStr(vc.neonRgb), 1.4, "round");
  ctx.drawLine(cx - hw * 0.56, cy + hh * 0.08, cx - hw * 0.18, cy + hh * 0.28, rgbStr(vc.eyeRgb), 1.4, "round");
  ctx.drawLine(cx + hw * 0.56, cy + hh * 0.08, cx + hw * 0.18, cy + hh * 0.28, rgbStr(vc.eyeRgb), 1.4, "round");
}

function drawEvaPhoneBatIcon(ctx, cx, cy, sc, ratio, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.fillRect(-1.8, -7.2, 3.6, 1.5, color, 0.5);
  ctx.strokeRect(-4.2, -5.6, 8.4, 11.4, color, 1.2, 1.5);
  if (ratio != null && ratio > 0.01) {
    const fh = Math.max(1.5, 8.2 * ZeewhoUtils.clamp(ratio, 0, 1));
    ctx.fillRect(-2.6, 4.2 - fh, 5.2, fh, color, 0.7);
  }
  ctx.restore();
}

function drawLaserDivider(ctx, x, y, w, vc, dirSign) {
  const u = vc.u;
  const pulseRgb = vc.isFault ? EVA_ALERT_RGB : vc.neonRgb;
  ctx.fillLinearGradient(
    x, y, w, 1, x, y, x + w, y,
    [rgba(vc.purpleRgb, 0.12), rgba(vc.purpleRgb, 0.36), rgba(vc.purpleRgb, 0.12)],
    [0, 0.5, 1],
    0
  );

  const cycle = ((vc.now * 0.28) + (dirSign < 0 ? 0.5 : 0)) % 1;
  const t = dirSign > 0 ? cycle : (1 - cycle);
  const pulseW = Math.round(ZeewhoUtils.clamp(w * 0.14, 70 * u, 160 * u));
  const px = x + t * (w - pulseW);
  const fade = Math.sin(t * Math.PI);
  if (fade > 0.04) {
    ctx.fillLinearGradient(
      px, y - 0.5, pulseW, 2.0, px, y, px + pulseW, y,
      ["rgba(0,0,0,0)", rgba(pulseRgb, 0.72 * fade), `rgba(255,255,255,${(0.88 * fade).toFixed(3)})`, rgba(pulseRgb, 0.72 * fade), "rgba(0,0,0,0)"],
      [0, 0.35, 0.5, 0.65, 1],
      0
    );
  }
}

function drawBottomNervBus(ctx, bar, d, vc, badgeReserveW) {
  const u = vc.u;
  const usableW = Math.max(200, bar.w - badgeReserveW);
  const cy = bar.y + bar.h * 0.54;

  drawLaserDivider(ctx, bar.x, bar.y, bar.w, vc, -1);

  const fs = Math.max(10, Math.round(ZeewhoUtils.clamp(bar.h * 0.36 * vc.barFontScale, 10 * u, 16 * u)));
  const lblFs = Math.max(8.5, Math.round(fs * 0.80));

  const trip = d.trip || {};
  const drv = d.drive || {};
  const bat = d.battery || {};
  const gps = d.gps || {};

  const odoStr = trip.odometerKm != null && isFinite(Number(trip.odometerKm))
    ? Math.round(Number(trip.odometerKm)) + " km"
    : "-- km";
  const hw = vc.hw;
  const motNum = drv.motorTempC != null && isFinite(Number(drv.motorTempC)) ? Number(drv.motorTempC) : null;
  const batNum = bat.tempC != null && isFinite(Number(bat.tempC)) ? Number(bat.tempC) : null;
  const mosNum = hw && hw.mosTempC != null ? hw.mosTempC : null;
  const motT = motNum != null ? Math.round(motNum) + "°" : "--";
  const batT = batNum != null ? Math.round(batNum) + "°" : "--";
  const tempVal = mosNum != null ? (motT + "/" + batT + "/" + Math.round(mosNum) + "°") : (motT + " / " + batT);
  const tempWarn = (motNum != null && motNum >= 85) || (batNum != null && batNum >= 50) || (mosNum != null && mosNum >= 65);

  const vdiff = resolveVdiffStatus(bat.vdiffV, {
    thresholds: [20, 45, 75],
    colors: ["#ABFF36", "#64C8FF", "#FF9E27", "#FF2C3A"]
  });
  const bmsAlarm = Boolean(hw && hw.bmsAlarm);
  const durStr = trip.durationSec != null && isFinite(Number(trip.durationSec))
    ? ZeewhoUtils.formatDuration(Number(trip.durationSec))
    : "--";
  const hasHdg = gps.headingDeg != null && isFinite(Number(gps.headingDeg));
  const hdgDeg = hasHdg ? (((Number(gps.headingDeg) % 360) + 360) % 360) : null;
  const hdgStr = hdgDeg != null
    ? Math.round(hdgDeg) + "° " + formatCompassDirection(hdgDeg, "zh")
    : "--";

  const items = [
    { lbl: "总里程", val: odoStr, col: "#E2DCF4" },
    { lbl: mosNum != null ? "电/池/MOS" : "电机/电池", val: tempVal, col: tempWarn ? EVA_AMBER_HEX : "#D4CEE8" },
    { lbl: "电芯压差", val: bmsAlarm ? "BMS 告警" : (vdiff ? vdiff.text : "--"), col: bmsAlarm ? EVA_ALERT_HEX : (vdiff ? vdiff.color : "#68647E") },
    { lbl: "时长", val: durStr, col: "#D4CEE8" },
    { lbl: "航向", val: hdgStr, col: "#E2DCF4", compassDeg: hdgDeg }
  ];

  const colW = usableW / items.length;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const cx0 = bar.x + colW * i;
    const isLastRight = (i === items.length - 1 && badgeReserveW === 0);

    if (isLastRight) {
      const valStyle = { size: fs, font: "din", weight: "bold", align: "right", baseline: "middle", color: it.col, monoDigits: true, maxWidth: colW * 0.70 };
      const valW = Math.min(colW * 0.70, ctx.measureText(it.val, valStyle).width);
      ctx.drawText(it.val, bar.x + usableW, cy, valStyle);
      const compX = bar.x + usableW - valW - Math.round(12 * u);
      if (it.compassDeg != null) {
        drawEvaCompassArrow(ctx, compX, cy, Math.max(4.5, 5.5 * u), it.compassDeg, rgbStr(vc.neonRgb));
        ctx.drawText(it.lbl, compX - Math.round(10 * u), cy, {
          size: lblFs, weight: "semibold", align: "right", baseline: "middle", color: "#80799E"
        });
      } else {
        ctx.drawText(it.lbl, bar.x + usableW - valW - Math.round(8 * u), cy, {
          size: lblFs, weight: "semibold", align: "right", baseline: "middle", color: "#80799E"
        });
      }
    } else {
      const lblStyle = { size: lblFs, weight: "semibold", align: "left", baseline: "middle", color: "#80799E" };
      ctx.drawText(it.lbl, cx0, cy, lblStyle);
      const lblW = ctx.measureText(it.lbl, lblStyle).width;
      let valX = cx0 + lblW + Math.round(6 * u);
      if (it.compassDeg != null) {
        drawEvaCompassArrow(ctx, valX + Math.round(4 * u), cy, Math.max(4.2, 5.0 * u), it.compassDeg, rgbStr(vc.neonRgb));
        valX += Math.round(13 * u);
      }
      ctx.drawText(it.val, valX, cy, {
        size: fs, font: "din", weight: "bold", align: "left", baseline: "middle",
        color: it.col, monoDigits: true, maxWidth: Math.max(36, colW - (valX - cx0) - Math.round(8 * u))
      });
    }
  }
}

function drawEvaCompassArrow(ctx, cx, cy, r, deg, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(deg);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.62, r * 0.78);
  ctx.lineTo(0, r * 0.34);
  ctx.lineTo(-r * 0.62, r * 0.78);
  ctx.closePath();
  ctx.fillPath(color, false);
  ctx.restore();
}

function drawNoBarsEvaFallback(ctx, rect, d, vc) {
  const u = vc.u;
  const cy = rect.y + rect.h * 0.5;
  const fs = Math.max(10.5, Math.round(12 * u * vc.barFontScale));
  const hhmm = (d.time && d.time.hhmm) ? String(d.time.hhmm) : "--:--";
  const src = vc.bleOn ? "BLE" : "GPS";
  const soc = vc.hasSoc ? Math.round(vc.soc) + "%" : "--%";
  const phone = d.device && d.device.phoneBatteryPct != null ? Math.round(Number(d.device.phoneBatteryPct)) + "%" : "--%";

  drawEvaMiniCrestEmblem(ctx, rect.x + 10 * u, cy, 16 * u, 11 * u, vc);
  ctx.drawText(`${hhmm}  ·  ${src}  ·  电量 ${soc}  ·  手机 ${phone}`, rect.x + 24 * u, cy, {
    size: fs, font: "din", weight: "bold", align: "left", baseline: "middle",
    color: "#A49DC0", monoDigits: true, maxWidth: rect.w * 0.62
  });

  const tire = d.tire || {};
  const fBar = tire.frontBar != null && isFinite(Number(tire.frontBar)) ? Number(tire.frontBar) : null;
  const rBar = tire.rearBar != null && isFinite(Number(tire.rearBar)) ? Number(tire.rearBar) : null;
  const fWarn = fBar != null && (fBar < 1.9 || fBar > 2.9);
  const rWarn = rBar != null && (rBar < 1.9 || rBar > 2.9);
  if (fWarn || rWarn) {
    const parts = [];
    if (fWarn) parts.push("前胎 " + fBar.toFixed(1));
    if (rWarn) parts.push("后胎 " + rBar.toFixed(1));
    ctx.drawText("胎压异常 " + parts.join(" / "), rect.right, cy, {
      size: fs, font: "din", weight: "heavy", align: "right", baseline: "middle",
      color: rgba(EVA_ALERT_RGB, vc.alertPulse), monoDigits: true, maxWidth: rect.w * 0.36
    });
  }
}

// ============================================================================
// 9. Custom EVA-01 / NERV Angular Chamfered Polygon Vector Digit Engine
//    (Zero cross-platform font drift, crisp slashed '0', shadow-free metallic face)
// ============================================================================

function drawEvaSpeed3(ctx, cx, cy, h, speedVal, vc, u, frameless3D) {
  const sc = u || 1;
  const charW = Math.round(h * 0.60);
  const gap = Math.round(h * 0.095);
  const totalW = charW * 3 + gap * 2;
  const startX = cx - totalW * 0.5 + charW * 0.5;

  let slots;
  if (speedVal === null) {
    slots = [
      { ch: "-", ghost: true },
      { ch: "-", ghost: false },
      { ch: "-", ghost: false }
    ];
  } else {
    const s = String(speedVal).padStart(3, "0");
    const leadZeros = speedVal < 10 ? 2 : (speedVal < 100 ? 1 : 0);
    slots = [
      { ch: s[0], ghost: leadZeros >= 1 },
      { ch: s[1], ghost: leadZeros >= 2 },
      { ch: s[2], ghost: false }
    ];
  }

  let visibleCount = 0;
  for (let i = 0; i < 3; i++) {
    if (!slots[i].ghost || vc.showLeadingZeros) visibleCount++;
  }
  const activeTotalW = visibleCount * charW + Math.max(0, visibleCount - 1) * gap;
  let drawCursor = vc.showLeadingZeros ? startX : (cx - activeTotalW * 0.5 + charW * 0.5);

  // Frameless 3D Air-Shadow Cushion (zero box borders! Soft invisible dark optical aura guaranteeing >18:1 contrast!)
  if (frameless3D) {
    ctx.save();
    ctx.translate(cx, cy + 2 * sc);
    ctx.scale(Math.max(1.1, (activeTotalW * 0.78) / Math.max(20, h * 0.76)), 0.86);
    ctx.drawRadialGlow(0, 0, h * 0.86, "rgba(3, 2, 10, 0.56)", "rgba(3, 2, 10, 0)");
    ctx.restore();
  }

  const ghostFill = frameless3D ? "rgba(8, 6, 20, 0.52)" : "rgba(22, 18, 38, 0.42)";
  const ghostStroke = frameless3D ? "rgba(206, 194, 255, 0.34)" : "rgba(174, 148, 240, 0.24)";
  const ghostLw = Math.max(0.9, 1.05 * sc);

  const doChroma = !vc.isFault && !vc.isPark && vc.berserkMix > 0.55;
  const chromaOff = doChroma ? Math.max(1.0, 1.35 * sc) : 0;

  for (let i = 0; i < 3; i++) {
    const item = slots[i];
    if (item.ghost && !vc.showLeadingZeros) continue;
    if (item.ghost) {
      drawEvaGlyph(ctx, item.ch, drawCursor, cy, charW, h, ghostFill, ghostStroke, ghostLw);
    } else {
      // 3-Layer Extruded 3D Cast Drop-Shadow Silhouette falling directly onto Z1 Hero behind! (pure vector, zero shadowBlur!)
      if (frameless3D) {
        drawEvaGlyph(ctx, item.ch, drawCursor + 5.2 * sc, cy + 8.8 * sc, charW, h, "rgba(0, 0, 0, 0.24)");
        drawEvaGlyph(ctx, item.ch, drawCursor + 3.0 * sc, cy + 5.2 * sc, charW, h, "rgba(0, 0, 0, 0.46)");
        drawEvaGlyph(ctx, item.ch, drawCursor + 1.3 * sc, cy + 2.5 * sc, charW, h, "rgba(4, 3, 12, 0.82)");
      }

      // Pass 1: Crisp ambient drop-shadow silhouette (Controlled setShadow #2; never combine clipPath + shadowBlur!)
      const batterySpec = vc.speedBatteryFill || null;
      const baseFaceHex = vc.isPark ? "#8A83A4" : "#F8F6FF";
      const unfilledFaceCol = batterySpec
        ? resolveSpeedUnfilledColor(baseFaceHex, batterySpec.fillColor)
        : baseFaceHex;
      const useGradientUnfilled = !batterySpec || unfilledFaceCol === baseFaceHex;

      ctx.save();
      ctx.setShadow((frameless3D ? 13 : 11) * sc, "rgba(0, 0, 0, 0.94)", frameless3D ? 1.5 * sc : 0, (frameless3D ? 4.0 : 3.0) * sc);
      drawEvaGlyph(
        ctx,
        item.ch,
        drawCursor,
        cy,
        charW,
        h,
        batterySpec ? "rgba(10, 8, 22, 0.92)" : (vc.isPark ? "#8A83A4" : "#F2EEFF")
      );
      ctx.clearShadow();
      ctx.restore();

      if (doChroma) {
        drawEvaGlyph(ctx, item.ch, drawCursor - chromaOff, cy, charW, h, rgba(vc.purpleRgb, 0.46));
        drawEvaGlyph(ctx, item.ch, drawCursor + chromaOff, cy, charW, h, rgba(vc.neonRgb, 0.40));
      }
      // Pass 2: Shadow-free vertical titanium enamel gradient face + battery fill split + sculpted rim edge
      const glyphBounds = {
        x: drawCursor - charW * 0.5,
        y: cy - h * 0.5,
        w: charW,
        h: h,
        padX: Math.max(8, charW * 0.16),
        padY: Math.max(4, h * 0.08)
      };
      paintSpeedBatterySplit(
        ctx,
        glyphBounds,
        batterySpec,
        function () {
          if (vc.isFault) {
            if (useGradientUnfilled) {
              drawEvaGlyphGradient(ctx, item.ch, drawCursor, cy, charW, h, ["#FFFFFF", "#FFF2F4", "#FFDCE0"]);
            } else {
              drawEvaGlyph(ctx, item.ch, drawCursor, cy, charW, h, unfilledFaceCol);
            }
          } else if (vc.isPark) {
            drawEvaGlyph(ctx, item.ch, drawCursor, cy, charW, h, unfilledFaceCol);
          } else if (useGradientUnfilled) {
            drawEvaGlyphGradient(ctx, item.ch, drawCursor, cy, charW, h, ["#FFFFFF", "#F8F6FF", "#DDD5F6"]);
          } else {
            drawEvaGlyph(ctx, item.ch, drawCursor, cy, charW, h, unfilledFaceCol);
          }
        },
        function (fillColor) {
          drawEvaGlyph(ctx, item.ch, drawCursor, cy, charW, h, fillColor);
        }
      );

      if (vc.isFault) {
        drawEvaGlyph(ctx, item.ch, drawCursor, cy, charW, h, "rgba(0,0,0,0)", rgba(EVA_ALERT_RGB, 0.78), Math.max(1.1, 1.4 * sc));
      } else if (!vc.isPark && frameless3D) {
        drawEvaGlyph(ctx, item.ch, drawCursor, cy, charW, h, "rgba(0,0,0,0)", "rgba(255, 255, 255, 0.52)", Math.max(0.95, 1.15 * sc));
      }
    }
    drawCursor += charW + gap;
  }
}

function drawEvaGlyphGradient(ctx, ch, cx, cy, w, h, stops) {
  const x0 = cx - w * 0.5;
  const y0 = cy - h * 0.5;
  const drawPass = (fn, evenOdd) => {
    ctx.save();
    ctx.beginPath();
    fn();
    ctx.clipPath(Boolean(evenOdd));
    ctx.fillLinearGradient(x0, y0, w, h, x0, y0, x0, y0 + h, stops, [0, 0.54, 1], 0);
    ctx.restore();
  };
  emitEvaGlyphGeometry(ctx, ch, x0, y0, w, h, drawPass);
}

function drawEvaGlyph(ctx, ch, cx, cy, w, h, fillColor, strokeColor, strokeLw) {
  const x0 = cx - w * 0.5;
  const y0 = cy - h * 0.5;
  const drawPass = (fn, evenOdd) => {
    ctx.beginPath();
    fn();
    ctx.fillPath(fillColor, Boolean(evenOdd));
    if (strokeColor) {
      ctx.beginPath();
      fn();
      ctx.strokePath(strokeColor, strokeLw || 1, "butt", "miter");
    }
  };
  emitEvaGlyphGeometry(ctx, ch, x0, y0, w, h, drawPass);
}

function emitEvaGlyphGeometry(ctx, ch, x0, y0, w, h, emitPass) {
  const px = t => x0 + t * w;
  const py = t => y0 + t * h;
  const poly = (pts) => {
    ctx.moveTo(px(pts[0][0]), py(pts[0][1]));
    for (let i = 1; i < pts.length; i++) ctx.lineTo(px(pts[i][0]), py(pts[i][1]));
    ctx.closePath();
  };

  if (ch === "0") {
    emitPass(() => {
      poly([[0.24, 0.00], [0.76, 0.00], [0.96, 0.15], [0.96, 0.85], [0.76, 1.00], [0.24, 1.00], [0.04, 0.85], [0.04, 0.15]]);
      poly([[0.28, 0.15], [0.72, 0.15], [0.76, 0.19], [0.76, 0.81], [0.72, 0.85], [0.28, 0.85], [0.24, 0.81], [0.24, 0.19]]);
    }, true);
    emitPass(() => {
      poly([[0.24, 0.70], [0.65, 0.15], [0.76, 0.15], [0.76, 0.29], [0.35, 0.85], [0.24, 0.85]]);
    }, false);
    return;
  }

  switch (ch) {
    case "1":
      emitPass(() => { poly([[0.44, 0.00], [0.65, 0.00], [0.65, 0.85], [0.87, 0.85], [0.87, 1.00], [0.16, 1.00], [0.16, 0.85], [0.43, 0.85], [0.43, 0.20], [0.23, 0.30], [0.14, 0.17]]); }, false);
      break;
    case "2":
      emitPass(() => { poly([[0.22, 0.00], [0.77, 0.00], [0.95, 0.14], [0.95, 0.40], [0.80, 0.52], [0.31, 0.85], [0.95, 0.85], [0.95, 1.00], [0.05, 1.00], [0.05, 0.78], [0.20, 0.66], [0.70, 0.36], [0.75, 0.31], [0.75, 0.19], [0.70, 0.15], [0.28, 0.15], [0.19, 0.27], [0.05, 0.18]]); }, false);
      break;
    case "3":
      emitPass(() => { poly([[0.21, 0.00], [0.78, 0.00], [0.95, 0.14], [0.95, 0.38], [0.82, 0.48], [0.95, 0.58], [0.95, 0.86], [0.78, 1.00], [0.21, 1.00], [0.05, 0.86], [0.18, 0.75], [0.27, 0.85], [0.70, 0.85], [0.75, 0.80], [0.75, 0.61], [0.69, 0.56], [0.35, 0.56], [0.35, 0.42], [0.69, 0.42], [0.75, 0.37], [0.75, 0.20], [0.70, 0.15], [0.27, 0.15], [0.18, 0.25], [0.05, 0.14]]); }, false);
      break;
    case "4":
      emitPass(() => {
        poly([[0.54, 0.00], [0.78, 0.00], [0.78, 0.63], [0.96, 0.63], [0.96, 0.78], [0.78, 0.78], [0.78, 1.00], [0.57, 1.00], [0.57, 0.78], [0.04, 0.78], [0.04, 0.63]]);
        poly([[0.57, 0.20], [0.26, 0.63], [0.57, 0.63]]);
      }, true);
      break;
    case "5":
      emitPass(() => { poly([[0.09, 0.00], [0.92, 0.00], [0.92, 0.15], [0.29, 0.15], [0.29, 0.39], [0.78, 0.39], [0.95, 0.52], [0.95, 0.86], [0.78, 1.00], [0.21, 1.00], [0.05, 0.86], [0.18, 0.75], [0.27, 0.85], [0.70, 0.85], [0.75, 0.80], [0.75, 0.58], [0.69, 0.53], [0.09, 0.53]]); }, false);
      break;
    case "6":
      emitPass(() => {
        poly([[0.24, 0.00], [0.79, 0.00], [0.93, 0.12], [0.80, 0.23], [0.72, 0.15], [0.30, 0.15], [0.24, 0.20], [0.24, 0.42], [0.78, 0.42], [0.95, 0.55], [0.95, 0.86], [0.78, 1.00], [0.22, 1.00], [0.05, 0.86], [0.05, 0.14]]);
        poly([[0.26, 0.57], [0.72, 0.57], [0.75, 0.60], [0.75, 0.82], [0.72, 0.85], [0.26, 0.85], [0.24, 0.82], [0.24, 0.60]]);
      }, true);
      break;
    case "7":
      emitPass(() => { poly([[0.07, 0.00], [0.94, 0.00], [0.94, 0.15], [0.50, 1.00], [0.27, 1.00], [0.70, 0.15], [0.07, 0.15]]); }, false);
      break;
    case "8":
      emitPass(() => {
        poly([[0.22, 0.00], [0.78, 0.00], [0.94, 0.13], [0.94, 0.39], [0.83, 0.48], [0.95, 0.58], [0.95, 0.86], [0.78, 1.00], [0.22, 1.00], [0.05, 0.86], [0.05, 0.58], [0.17, 0.48], [0.06, 0.39], [0.06, 0.13]]);
        poly([[0.27, 0.15], [0.73, 0.15], [0.75, 0.18], [0.75, 0.39], [0.73, 0.41], [0.27, 0.41], [0.25, 0.39], [0.25, 0.18]]);
        poly([[0.26, 0.56], [0.74, 0.56], [0.76, 0.59], [0.76, 0.82], [0.74, 0.85], [0.26, 0.85], [0.24, 0.82], [0.24, 0.59]]);
      }, true);
      break;
    case "9":
      emitPass(() => {
        poly([[0.22, 0.00], [0.78, 0.00], [0.95, 0.14], [0.95, 0.86], [0.75, 1.00], [0.20, 1.00], [0.07, 0.89], [0.20, 0.77], [0.28, 0.85], [0.70, 0.85], [0.76, 0.80], [0.76, 0.58], [0.22, 0.58], [0.05, 0.45], [0.05, 0.14]]);
        poly([[0.26, 0.15], [0.74, 0.15], [0.76, 0.18], [0.76, 0.40], [0.74, 0.43], [0.26, 0.43], [0.24, 0.40], [0.24, 0.18]]);
      }, true);
      break;
    case "D":
      emitPass(() => {
        poly([[0.08, 0.00], [0.71, 0.00], [0.94, 0.19], [0.94, 0.81], [0.71, 1.00], [0.08, 1.00]]);
        poly([[0.29, 0.17], [0.63, 0.17], [0.74, 0.25], [0.74, 0.75], [0.63, 0.83], [0.29, 0.83]]);
      }, true);
      break;
    case "P":
      emitPass(() => {
        poly([[0.10, 0.00], [0.77, 0.00], [0.94, 0.15], [0.94, 0.49], [0.77, 0.63], [0.31, 0.63], [0.31, 1.00], [0.10, 1.00]]);
        poly([[0.31, 0.17], [0.68, 0.17], [0.74, 0.21], [0.74, 0.41], [0.68, 0.45], [0.31, 0.45]]);
      }, true);
      break;
    case "R":
      emitPass(() => {
        poly([[0.08, 0.00], [0.75, 0.00], [0.92, 0.15], [0.92, 0.46], [0.75, 0.60], [0.94, 1.00], [0.71, 1.00], [0.55, 0.60], [0.29, 0.60], [0.29, 1.00], [0.08, 1.00]]);
        poly([[0.29, 0.17], [0.66, 0.17], [0.72, 0.21], [0.72, 0.39], [0.66, 0.43], [0.29, 0.43]]);
      }, true);
      break;
    case "G":
      emitPass(() => { poly([[0.22, 0.00], [0.79, 0.00], [0.93, 0.13], [0.80, 0.24], [0.71, 0.16], [0.30, 0.16], [0.25, 0.21], [0.25, 0.79], [0.30, 0.84], [0.70, 0.84], [0.75, 0.79], [0.75, 0.58], [0.50, 0.58], [0.50, 0.43], [0.94, 0.43], [0.94, 0.86], [0.78, 1.00], [0.22, 1.00], [0.05, 0.86], [0.05, 0.14]]); }, false);
      break;
    case "!":
      emitPass(() => {
        poly([[0.40, 0.00], [0.60, 0.00], [0.58, 0.68], [0.42, 0.68]]);
        poly([[0.40, 0.80], [0.60, 0.80], [0.60, 1.00], [0.40, 1.00]]);
      }, false);
      break;
    default:
      emitPass(() => { poly([[0.16, 0.43], [0.84, 0.43], [0.84, 0.57], [0.16, 0.57]]); }, false);
      break;
  }
}

// ============================================================================
// 10. Geometric Primitives, Physics Damping & Telemetry Formatting Helpers
// ============================================================================

function traceOctagonPath(ctx, cx, cy, r, startDeg) {
  const base = startDeg != null ? startDeg : 22.5;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = ((base + i * 45) * Math.PI) / 180;
    const vx = cx + Math.cos(rad) * r;
    const vy = cy + Math.sin(rad) * r;
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
}

function traceHexPath(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const rad = ((30 + i * 60) * Math.PI) / 180;
    const vx = cx + Math.cos(rad) * r;
    const vy = cy + Math.sin(rad) * r;
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
}

function traceChamferRectPath(ctx, x, y, w, h, c) {
  const ch = Math.min(c || 0, w * 0.45, h * 0.45);
  ctx.beginPath();
  ctx.moveTo(x + ch, y);
  ctx.lineTo(x + w - ch, y);
  ctx.lineTo(x + w, y + ch);
  ctx.lineTo(x + w, y + h - ch);
  ctx.lineTo(x + w - ch, y + h);
  ctx.lineTo(x + ch, y + h);
  ctx.lineTo(x, y + h - ch);
  ctx.lineTo(x, y + ch);
  ctx.closePath();
}

function stepEvaSpring(pos, vel, target, omega, dt) {
  const diff = pos - target;
  const e = Math.exp(-omega * dt);
  const b = vel + omega * diff;
  return [
    target + (diff + b * dt) * e,
    (vel - omega * b * dt) * e
  ];
}

function applyEvaSpeedHysteresis(currInt, smoothVal, rawVal) {
  if (rawVal < 0.35 && smoothVal < 0.45) return 0;
  const delta = Math.abs(rawVal - smoothVal);
  const fastRatio = ZeewhoUtils.clamp(delta / 0.75, 0, 1);
  const deadband = 0.22 * (1 - fastRatio);
  if (smoothVal > currInt + 0.5 + deadband || smoothVal < currInt - 0.5 - deadband) {
    return Math.max(0, Math.round(smoothVal));
  }
  return Math.max(0, currInt);
}

function resolveEvaModeKey(rideModeSet, vehicleMode, bleOn) {
  if (rideModeSet === "运动") return "sport";
  if (rideModeSet === "街道") return "street";
  if (rideModeSet === "经济") return "eco";
  const norm = normalizeRideMode(vehicleMode);
  if (norm) return norm;
  return bleOn ? "street" : "street";
}

function resolveEvaSubjectKey(stageSubjectSet, modeKey) {
  if (stageSubjectSet === "初号机") return "hero";
  if (stageSubjectSet === "暴走初号机") return "berserk";
  if (stageSubjectSet === "碇真嗣" || stageSubjectSet === "驾驶员") return "shinji";
  if (stageSubjectSet === "明日香") return "asuka";
  if (stageSubjectSet === "绫波丽") return "rei";
  if (modeKey === "sport") return "berserk";
  if (modeKey === "eco") return "rei";
  return "hero";
}

function blendEvaPalettes(palA, palB, rawMix) {
  const f = ZeewhoUtils.clamp(rawMix || 0, 0, 1);
  if (f <= 0.001) return palA;
  if (f >= 0.999) return palB;
  const pur = mixRgb(palA.purpleRgb, palB.purpleRgb, f);
  const bPur = mixRgb(palA.brightPurpleRgb, palB.brightPurpleRgb, f);
  const neo = mixRgb(palA.neonRgb, palB.neonRgb, f);
  const eye = mixRgb(palA.eyeRgb, palB.eyeRgb, f);
  const red = mixRgb(palA.redlineRgb, palB.redlineRgb, f);
  const bgTop = mixRgb(palA.bgTopRgb || [12, 7, 27], palB.bgTopRgb || [24, 8, 30], f);
  const hotA = hexToRgb(palA.neonHot || "#EEFFD6") || [238, 255, 214];
  const hotB = hexToRgb(palB.neonHot || "#FFF2CE") || [255, 242, 206];
  const lips = [];
  const stopsA = palA.lipStops || [];
  const stopsB = palB.lipStops || [];
  const stopLen = Math.min(stopsA.length, stopsB.length);
  for (let i = 0; i < stopLen; i++) {
    const cA = hexToRgb(stopsA[i]) || [18, 8, 38];
    const cB = hexToRgb(stopsB[i]) || [30, 10, 40];
    lips.push(rgbStr(mixRgb(cA, cB, f)));
  }
  return {
    key: f > 0.56 ? palB.key : palA.key,
    zh: palA.zh,
    en: palA.en,
    code: f > 0.56 ? palB.code : palA.code,
    purple: rgbStr(pur),
    purpleRgb: pur,
    brightPurple: rgbStr(bPur),
    brightPurpleRgb: bPur,
    neon: rgbStr(neo),
    neonRgb: neo,
    neonHot: rgbStr(mixRgb(hotA, hotB, f)),
    eyeRgb: eye,
    redline: rgbStr(red),
    redlineRgb: red,
    bgTopRgb: bgTop,
    lipStops: lips.length === 5 ? lips : palA.lipStops
  };
}

function resolveEvaVisualPalette(accentSchemeSet, modeSpec, subjectKey) {
  if (accentSchemeSet === "初号紫绿") return EVA_PALETTES.street;
  if (accentSchemeSet === "暴走琥珀") return EVA_PALETTES.amberOverride;
  if (accentSchemeSet === "LCL 翡翠") return EVA_PALETTES.eco;
  if (subjectKey === "asuka") return EVA_PALETTES.asuka;
  if (subjectKey === "rei") return EVA_PALETTES.rei;
  if (subjectKey === "shinji") return EVA_PALETTES.eco;
  if (subjectKey === "berserk") return EVA_PALETTES.sport;
  if (subjectKey === "hero") return EVA_PALETTES.street;
  return modeSpec || EVA_PALETTES.street;
}

function formatEvaPower(powerW, unitSetting, hysteresisUseKw) {
  const mode = parsePowerUnitMode(unitSetting);
  if (powerW === null || powerW === undefined || !isFinite(powerW)) {
    const unit = mode === "kw" ? "kW" : "W";
    return { num: "--", unit: unit, full: "-- " + unit };
  }
  if (mode === "auto") {
    const useKw = hysteresisUseKw ? Math.abs(powerW) >= 900 : Math.abs(powerW) >= 1000;
    if (useKw) {
      const dec = Math.abs(powerW) >= 10000 ? 1 : 2;
      const num = (powerW / 1000).toFixed(dec);
      return { num: num, unit: "kW", full: num + " kW" };
    }
    const numW = String(Math.round(powerW));
    return { num: numW, unit: "W", full: numW + " W" };
  }
  return formatPowerParts(powerW, unitSetting, {
    autoKwThresholdW: 1000,
    kwDecimals: 2,
    highKwDecimals: 1,
    highKwThresholdW: 10000
  });
}

function resolveClampedPeakPower(bat, bleOn, hasPower, smoothPowerW, isRegen) {
  if (!bleOn) return null;
  const rawLive = bat && bat.powerW != null && isFinite(Number(bat.powerW)) ? Number(bat.powerW) : null;
  if (isRegen) {
    const rawPeakReg = bat && bat.peakRegenW != null && isFinite(Number(bat.peakRegenW)) ? Number(bat.peakRegenW) : null;
    const liveMin = Math.min(0, hasPower ? smoothPowerW : 0, rawLive != null ? rawLive : 0);
    if (rawPeakReg == null && liveMin >= 0) return null;
    return Math.min(rawPeakReg != null ? rawPeakReg : 0, liveMin);
  }
  const rawPeakPos = bat && bat.peakPowerW != null && isFinite(Number(bat.peakPowerW)) ? Number(bat.peakPowerW) : null;
  const liveMax = Math.max(0, hasPower ? smoothPowerW : 0, rawLive != null ? rawLive : 0);
  if (rawPeakPos == null && liveMax <= 0) return null;
  return Math.max(rawPeakPos != null ? rawPeakPos : 0, liveMax);
}

function buildEvaInitialHistory(seedPower) {
  const arr = [];
  const base = isFinite(seedPower) ? seedPower : 0;
  for (let i = 0; i < 64; i++) {
    const t = i / 63;
    const wave = Math.sin(t * Math.PI * 3.4) * 0.14 + Math.cos(t * Math.PI * 1.6) * 0.08;
    const val = base === 0 ? 0 : base * (0.64 + 0.36 * t + wave * (1 - t * 0.62));
    arr.push(val);
  }
  return arr;
}
