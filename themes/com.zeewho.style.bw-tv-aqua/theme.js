/// <reference path="../../devkit/types/zeewho-theme.d.ts" />
// @include shared/layout-fallback.js
// @include shared/telemetry.js
// @include shared/color.js
// @include shared/speed-battery-fill.js
// @include shared/depth-parallax.js
// @include shared/weather.js

// ============================================================================
// 黑白电视 · 灯鱼频道 (Retro B&W CRT TV · Neon Tetra Aquarium HUD)
//
// 渲染管线与视觉架构：
//   1. Figure-Ground 图底关系：低反射深夜木桌 + 暖胡桃木胶木电视 + 单色银盐水景底
//      衬托高对比荧光灯鱼与机械换台车速表盘，0.2 秒余光直读车速与电量。
//   2. Stacking Context & Depth Buffer (Z-Buffering)：每帧将背景岩景、沉木、水草、
//      巨幅水位车速大字、18 条独立鱼实例、气泡、玻璃折射、木框与破框层按实时 z 值排序。
//   3. LDI 分层深度图像防露馅：所有远中景图层预留 Overscan 边界，配合六轴陀螺仪 2.5D
//      双轴视差（updateGyroParallax），倾角摆动时被遮挡处自然露出，无黑边穿帮。
//   4. Semantic / Instance Segmentation & Foreground Instance Mask：每个实例携带
//      语义标签与实例 ID；破框鱼采用双遍互补遮罩（CRT 内腔 + evenOdd 框外区），
//      框内带扫描线与磷光玻璃折射，框外无扫描线全彩高饱和并投射接触软阴影与 Light-Wrap。
//   5. Typography Interweaving：远景鱼游于巨幅水位填充车速之后，前景鱼遮挡数字笔画，
//      前景镂空轮廓线再叠于鱼体交叠带之上形成立体夹心穿插。
// ============================================================================

const TV_DEG = Math.PI / 180;
const TV_RAD = 180 / Math.PI;
const ASSET_WALNUT = "assets/walnut-cabinet.png";
const ASSET_CRT_PHOSPHOR = "assets/crt-phosphor.png";
const ASSET_DESK = "assets/desk-walnut.png";
const ASSET_WALL = "assets/wall-plaster.webp";
const ASSET_TV_SHELL = "assets/tv-shell-cn.webp";
const ASSET_THERMOS = "assets/prop-thermos-cn.webp";
const ASSET_BOOKS = "assets/prop-old-books.webp";
const TV_SHELL_ASPECT = 1024 / 716;
const THERMOS_ASPECT = 198 / 440;
const BOOKS_ASPECT = 320 / 153;

// ---------- 确定性伪随机（首帧可复现，无运行时抖动） ----------
function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---------- 显像管影调配色表 ----------
function buildTvPalette(toneSetting, modeKey, accentHex, isLowSoc, isRegen, isFault) {
  const userAccentHex = sanitizeHexColor(accentHex, "#2CE8FF");
  const userAccentRgb = hexToRgb(userAccentHex, "#2CE8FF");
  const lemonHex = "#FFE047";
  const lemonRgb = [255, 224, 71];
  const coralHex = "#FF3D5E";
  const coralRgb = [255, 61, 94];
  const regenHex = "#2EE6A6";
  const regenRgb = [46, 230, 166];
  const warnHex = "#FFB020";
  const dangerHex = "#FF3B30";

  const tone = String(toneSetting || "黑白彩鱼");
  const isMonoFish = tone === "纯黑白";
  const isSepia = tone === "暖棕彩鱼";
  const isNeonTank = tone === "霓虹彩屏";

  let modeTint = userAccentRgb;
  if (modeKey === "eco") modeTint = mixRgb(userAccentRgb, [118, 240, 200], 0.55);
  else if (modeKey === "sport") modeTint = mixRgb(userAccentRgb, [255, 92, 122], 0.42);

  if (isRegen) modeTint = regenRgb;
  if (isFault) modeTint = [255, 72, 64];
  else if (isLowSoc) modeTint = [255, 138, 0];

  const primaryHex = isMonoFish
    ? (isFault ? dangerHex : (isLowSoc ? "#FF9F1C" : (isRegen ? "#B8FFE4" : "#E8EEF2")))
    : rgbStr(modeTint);

  if (isSepia) {
    return {
      tone: "sepia",
      isMonoFish: false,
      roomTop: "#090806",
      roomBot: "#120D08",
      deskTop: "#1A120C",
      deskBot: "#0C0805",
      woodTop: "#5C3D24",
      woodMid: "#3E2817",
      woodBot: "#24160C",
      woodGrain: "rgba(18, 10, 4, 0.38)",
      woodEdge: "rgba(235, 198, 150, 0.30)",
      chromeLight: "#E6DAC8",
      chromeMid: "#9E9180",
      chromeDark: "#4B4237",
      bezelOuter: "#1B1612",
      bezelInner: "#0E0B09",
      panelBgTop: "#241F1B",
      panelBgBot: "#15120F",
      panelLine: "rgba(232, 212, 180, 0.16)",
      crtTop: "#1E1913",
      crtMid: "#130F0B",
      crtBot: "#090705",
      caustic: "rgba(244, 218, 178, 0.085)",
      rockFar: "#2A221A",
      rockNear: "#1A1510",
      woodSub: "#2E2218",
      woodSubHi: "#5A4430",
      floraFar: "#382E22",
      floraMid: "#4C3E2D",
      floraNear: "#261E15",
      sandTop: "#3B3023",
      sandBot: "#1C1610",
      scanline: "rgba(0, 0, 0, 0.24)",
      phosphorTint: "rgba(242, 216, 176, 0.06)",
      osdText: "#F7EAD2",
      osdMuted: "#B8A58A",
      speedBase: "#F7EBD5",
      speedFill: isFault ? dangerHex : (isLowSoc ? "#FF9F1C" : (isRegen ? regenHex : userAccentHex)),
      speedStroke: "rgba(245, 224, 186, 0.44)",
      accent: userAccentHex,
      accentRgb: userAccentRgb,
      modeRgb: modeTint,
      primary: primaryHex,
      lemon: lemonHex,
      lemonRgb: lemonRgb,
      coral: coralHex,
      coralRgb: coralRgb,
      regen: regenHex,
      regenRgb: regenRgb,
      warn: warnHex,
      danger: dangerHex,
      textPrimary: "#F5EEE3",
      textSecondary: "#CFC2B0",
      textMuted: "#8F8270",
      divider: "rgba(232, 214, 186, 0.18)"
    };
  }

  if (isNeonTank) {
    return {
      tone: "neon",
      isMonoFish: false,
      roomTop: "#05070A",
      roomBot: "#090C11",
      deskTop: "#121316",
      deskBot: "#07080A",
      woodTop: "#4E3726",
      woodMid: "#342419",
      woodBot: "#1D140E",
      woodGrain: "rgba(12, 8, 5, 0.42)",
      woodEdge: "rgba(218, 198, 172, 0.26)",
      chromeLight: "#DCE4EA",
      chromeMid: "#8D98A2",
      chromeDark: "#3B434B",
      bezelOuter: "#15181C",
      bezelInner: "#0A0C0F",
      panelBgTop: "#1E2227",
      panelBgBot: "#111418",
      panelLine: "rgba(214, 232, 244, 0.16)",
      crtTop: "#0B1E24",
      crtMid: "#08141A",
      crtBot: "#040A0E",
      caustic: "rgba(150, 242, 236, 0.085)",
      rockFar: "#14262C",
      rockNear: "#0C181C",
      woodSub: "#201D1A",
      woodSubHi: "#3E3830",
      floraFar: "#16382E",
      floraMid: "#1E5240",
      floraNear: "#0F2B23",
      sandTop: "#202D2C",
      sandBot: "#0E1617",
      scanline: "rgba(0, 0, 0, 0.22)",
      phosphorTint: "rgba(110, 232, 255, 0.055)",
      osdText: "#EAF9FF",
      osdMuted: "#9AB6C4",
      speedBase: "#F1FAFF",
      speedFill: isFault ? dangerHex : (isLowSoc ? "#FF9F1C" : (isRegen ? regenHex : userAccentHex)),
      speedStroke: "rgba(182, 238, 255, 0.42)",
      accent: userAccentHex,
      accentRgb: userAccentRgb,
      modeRgb: modeTint,
      primary: primaryHex,
      lemon: lemonHex,
      lemonRgb: lemonRgb,
      coral: coralHex,
      coralRgb: coralRgb,
      regen: regenHex,
      regenRgb: regenRgb,
      warn: warnHex,
      danger: dangerHex,
      textPrimary: "#EEF4F8",
      textSecondary: "#C2CFD8",
      textMuted: "#7E909C",
      divider: "rgba(202, 224, 236, 0.16)"
    };
  }

  // 默认：黑白彩鱼 / 纯黑白（最具戏剧张力的银盐 CRT 黑白显像管！）
  return {
    tone: isMonoFish ? "mono" : "bw_color",
    isMonoFish: isMonoFish,
    roomTop: "#090706",
    roomBot: "#120D0A",
    deskTop: "#1B0F0B",
    deskBot: "#0A0605",
    woodTop: "#5E251B",
    woodMid: "#3B1710",
    woodBot: "#200C08",
    woodGrain: "rgba(12, 4, 2, 0.45)",
    woodEdge: "rgba(232, 204, 156, 0.34)",
    chromeLight: "#F0DFC0",
    chromeMid: "#B89D72",
    chromeDark: "#53442E",
    bezelOuter: "#1D1916",
    bezelInner: "#0C0A09",
    panelBgTop: "#2B2520",
    panelBgBot: "#161310",
    panelLine: "rgba(232, 208, 166, 0.20)",
    crtTop: "#1D2024",
    crtMid: "#121417",
    crtBot: "#08090B",
    caustic: "rgba(232, 240, 246, 0.088)",
    rockFar: "#272A2F",
    rockNear: "#181A1E",
    woodSub: "#252629",
    woodSubHi: "#484B52",
    floraFar: "#30343A",
    floraMid: "#434850",
    floraNear: "#1E2125",
    sandTop: "#33373D",
    sandBot: "#181A1E",
    scanline: "rgba(0, 0, 0, 0.25)",
    phosphorTint: "rgba(224, 236, 246, 0.055)",
    osdText: "#F2F6FA",
    osdMuted: "#A6B0BA",
    speedBase: "#F4F7FA",
    speedFill: isFault ? dangerHex : (isLowSoc ? "#FF9F1C" : (isRegen ? regenHex : (isMonoFish ? "#E8EEF2" : userAccentHex))),
    speedStroke: "rgba(232, 240, 248, 0.44)",
    accent: isMonoFish ? "#E8EEF2" : userAccentHex,
    accentRgb: isMonoFish ? [232, 238, 242] : userAccentRgb,
    modeRgb: modeTint,
    primary: primaryHex,
    lemon: isMonoFish ? "#F2F5F8" : lemonHex,
    lemonRgb: isMonoFish ? [242, 245, 248] : lemonRgb,
    coral: isMonoFish ? "#D8DEE4" : coralHex,
    coralRgb: isMonoFish ? [216, 222, 228] : coralRgb,
    regen: isMonoFish ? "#D4F5EA" : regenHex,
    regenRgb: isMonoFish ? [212, 245, 234] : regenRgb,
    warn: warnHex,
    danger: dangerHex,
    textPrimary: "#F0F3F6",
    textSecondary: "#C2CAD2",
    textMuted: "#848E98",
    divider: "rgba(220, 228, 236, 0.16)"
  };
}

// ---------- 初始化鱼群（全部屏内 Boids 生态）、水草、气泡与木纹参数 ----------
function createSceneState() {
  const rng = makeRng(19680921);

  const specs = [
    // 王牌神仙鱼 × 1（优雅独自巡游中右偏上水域，偶尔带队）
    { id: "ace-0", species: "ace", size: 1.38, u: 0.72, v: 0.34, z: 0.36, prefU: 0.68, prefV: 0.34, maxSpd: 0.135, schoolId: 0 },
    // 红绿灯鱼群 A（中左灵动小队）
    { id: "neon-0", species: "neon", size: 0.96, u: 0.24, v: 0.38, z: 0.24, prefU: 0.30, prefV: 0.40, maxSpd: 0.21, schoolId: 1 },
    { id: "neon-1", species: "neon", size: 1.00, u: 0.31, v: 0.43, z: 0.42, prefU: 0.30, prefV: 0.42, maxSpd: 0.22, schoolId: 1 },
    { id: "neon-2", species: "neon", size: 0.92, u: 0.37, v: 0.36, z: -0.18, prefU: 0.30, prefV: 0.38, maxSpd: 0.21, schoolId: 1 },
    { id: "neon-3", species: "neon", size: 0.95, u: 0.20, v: 0.48, z: 0.12, prefU: 0.30, prefV: 0.44, maxSpd: 0.20, schoolId: 1 },
    // 红绿灯鱼群 B + 宝莲灯（中右开阔带）
    { id: "neon-4", species: "neon", size: 0.90, u: 0.68, v: 0.54, z: -0.26, prefU: 0.70, prefV: 0.54, maxSpd: 0.21, schoolId: 2 },
    { id: "neon-5", species: "neon", size: 0.92, u: 0.76, v: 0.58, z: 0.20, prefU: 0.70, prefV: 0.56, maxSpd: 0.20, schoolId: 2 },
    { id: "neon-6", species: "neon", size: 0.88, u: 0.62, v: 0.62, z: 0.32, prefU: 0.70, prefV: 0.58, maxSpd: 0.22, schoolId: 2 },
    { id: "cardinal-0", species: "cardinal", size: 1.12, u: 0.52, v: 0.52, z: 0.48, prefU: 0.58, prefV: 0.52, maxSpd: 0.20, schoolId: 2 },
    { id: "cardinal-1", species: "cardinal", size: 1.05, u: 0.60, v: 0.38, z: -0.20, prefU: 0.66, prefV: 0.40, maxSpd: 0.19, schoolId: 2 },
    // 柠檬灯（分散于左中右，最爱贴壁试探！）
    { id: "lemon-0", species: "lemon", size: 1.08, u: 0.12, v: 0.44, z: 0.38, prefU: 0.18, prefV: 0.42, maxSpd: 0.18, schoolId: 3 },
    { id: "lemon-1", species: "lemon", size: 1.00, u: 0.36, v: 0.27, z: 0.26, prefU: 0.42, prefV: 0.29, maxSpd: 0.18, schoolId: 3 },
    { id: "lemon-2", species: "lemon", size: 0.96, u: 0.58, v: 0.70, z: 0.40, prefU: 0.56, prefV: 0.66, maxSpd: 0.17, schoolId: 4 },
    { id: "lemon-3", species: "lemon", size: 0.92, u: 0.85, v: 0.46, z: -0.24, prefU: 0.82, prefV: 0.46, maxSpd: 0.18, schoolId: 4 },
    // 红鼻剪刀（中下层快速游动双侠）
    { id: "rummy-0", species: "rummynose", size: 1.08, u: 0.34, v: 0.72, z: 0.28, prefU: 0.44, prefV: 0.72, maxSpd: 0.23, schoolId: 5 },
    { id: "rummy-1", species: "rummynose", size: 0.98, u: 0.45, v: 0.70, z: -0.28, prefU: 0.48, prefV: 0.70, maxSpd: 0.22, schoolId: 5 },
    // 三角灯（右上角柔和双伴）
    { id: "rasbora-0", species: "rasbora", size: 1.02, u: 0.76, v: 0.28, z: 0.14, prefU: 0.78, prefV: 0.30, maxSpd: 0.19, schoolId: 6 },
    { id: "rasbora-1", species: "rasbora", size: 0.94, u: 0.85, v: 0.34, z: -0.30, prefU: 0.80, prefV: 0.32, maxSpd: 0.19, schoolId: 6 },
    // 鹤顶红金鱼 × 2（经典国鱼，圆润珠白配朱红肉瘤与飘逸纱尾，中上层悠游）
    { id: "redcap-0", species: "redcap", size: 1.24, u: 0.22, v: 0.26, z: 0.44, prefU: 0.26, prefV: 0.28, maxSpd: 0.125, schoolId: 7 },
    { id: "redcap-1", species: "redcap", size: 1.10, u: 0.84, v: 0.68, z: -0.16, prefU: 0.78, prefV: 0.66, maxSpd: 0.120, schoolId: 7 },
    // 中国斗鱼 × 2（叉尾彩条，靛蓝朱红虎斑配长丝带鳍）
    { id: "paradise-0", species: "paradise", size: 1.18, u: 0.18, v: 0.66, z: 0.34, prefU: 0.24, prefV: 0.64, maxSpd: 0.165, schoolId: 8 },
    { id: "paradise-1", species: "paradise", size: 1.08, u: 0.62, v: 0.25, z: 0.20, prefU: 0.56, prefV: 0.28, maxSpd: 0.160, schoolId: 8 },
    // 三色锦鲤 × 1（中下层沉稳巡游，雪白底朱红墨黑三色斑配小胡须）
    { id: "koi-0", species: "koi", size: 1.46, u: 0.48, v: 0.78, z: 0.46, prefU: 0.52, prefV: 0.74, maxSpd: 0.140, schoolId: 9 }
  ];

  const fish = [];
  for (let i = 0; i < specs.length; i++) {
    const s = specs[i];
    const ang = rng() * Math.PI * 2;
    const baseSpd = 0.06 + rng() * 0.04;
    const initDir = Math.cos(ang) >= 0 ? 1 : -1;
    fish.push({
      id: s.id,
      species: s.species,
      schoolId: s.schoolId,
      size: s.size,
      u: s.u,
      v: s.v,
      z: s.z,
      vu: Math.cos(ang) * baseSpd,
      vv: Math.sin(ang) * baseSpd * 0.42,
      vz: (rng() - 0.5) * 0.08,
      heading: Math.atan2(Math.sin(ang) * 0.42, Math.cos(ang)),
      facing: initDir,       // 平滑 3D 转身朝向 (-1 左 .. +1 右)
      pitchDeg: 0,           // 鱼体抬头/低头角度（度！）
      cruiseDir: initDir,    // 主动巡航左右偏好（定期自主换向！）
      dirFlipTimer: 3.0 + rng() * 6.0,
      tailPhase: rng() * Math.PI * 2,
      prefU: s.prefU,
      prefV: s.prefV,
      maxSpd: s.maxSpd,
      // 玻璃壁试探与折返状态机
      wallState: "cruise", // "cruise" | "probe" | "turn"
      probeTimer: 0,
      probeWall: null,     // "left" | "right" | "top" | "bottom"
      probeCooldown: 1.5 + rng() * 4.5,
      probePeckIdx: 0,
      turnTimer: 0,
      wanderAng: ang,
      seekBoost: 0,
      happyTimer: 0
    });
  }
  // 让左侧 lemon-0 一开场就朝左游并带好奇倾向，快速演示碰壁试探与转身折返
  fish[10].probeCooldown = 0.6;
  fish[10].vu = -0.11;
  fish[10].facing = -1;
  fish[10].cruiseDir = -1;

  // 水草（分远/中/近景三层，预留 LDI 视差空间）
  const plants = [
    { u: 0.06, h: 0.56, blades: 5, z: -0.72, phase: 0.3, w: 0.022, layer: "far" },
    { u: 0.16, h: 0.44, blades: 4, z: -0.68, phase: 1.4, w: 0.018, layer: "far" },
    { u: 0.30, h: 0.32, blades: 4, z: -0.66, phase: 2.2, w: 0.016, layer: "far" },
    { u: 0.69, h: 0.38, blades: 4, z: -0.70, phase: 0.9, w: 0.018, layer: "far" },
    { u: 0.84, h: 0.54, blades: 5, z: -0.66, phase: 2.8, w: 0.022, layer: "far" },
    { u: 0.94, h: 0.62, blades: 5, z: -0.62, phase: 3.9, w: 0.024, layer: "far" },
    { u: 0.12, h: 0.38, blades: 4, z: -0.22, phase: 1.9, w: 0.020, layer: "mid" },
    { u: 0.88, h: 0.42, blades: 4, z: -0.18, phase: 4.2, w: 0.020, layer: "mid" },
    { u: 0.03, h: 0.32, blades: 3, z: 0.52, phase: 0.6, w: 0.022, layer: "near" },
    { u: 0.97, h: 0.34, blades: 3, z: 0.56, phase: 3.1, w: 0.022, layer: "near" }
  ];

  // 气泡（含部分从破框区飘出电视边框外的立体气泡！）
  const bubbles = [];
  for (let i = 0; i < 26; i++) {
    bubbles.push({
      u: 0.04 + rng() * 0.92,
      v: rng(),
      r: 1.6 + rng() * 3.8,
      speed: 0.055 + rng() * 0.095,
      wobbleAmp: 0.008 + rng() * 0.016,
      wobbleFreq: 1.8 + rng() * 2.2,
      phase: rng() * Math.PI * 2,
      z: -0.5 + rng() * 1.15,
      outside: i >= 21
    });
  }

  // 胡桃木纹理横线种子
  const grains = [];
  for (let i = 0; i < 26; i++) {
    grains.push({
      t: rng(),
      amp: 0.006 + rng() * 0.014,
      w: 0.8 + rng() * 2.2,
      a: 0.18 + rng() * 0.36
    });
  }

  // 鹅卵石种子
  const pebbles = [];
  for (let i = 0; i < 16; i++) {
    pebbles.push({
      u: 0.05 + rng() * 0.90,
      rx: 0.014 + rng() * 0.024,
      ry: 0.008 + rng() * 0.014,
      shade: 0.65 + rng() * 0.65
    });
  }

  return {
    fish: fish,
    plants: plants,
    bubbles: bubbles,
    grains: grains,
    pebbles: pebbles
  };
}

// ---------- 1980 年代客厅陈设：红釉暖水瓶 + 线装旧书堆（压暗防眩光，导航分屏自动淡出） ----------
function drawLivingRoomProps(ctx, m, layout, pal, para, navMix, moodColorRgb, u) {
  const propAlpha = 1 - ZeewhoUtils.smoothstep(ZeewhoUtils.clamp(((navMix || 0) - 0.02) / 0.42, 0, 1));
  if (propAlpha < 0.02) return;

  const tv = layout.propAnchorTv || layout.tvRect;
  const deskY = tv.bottom - tv.h * 0.025;

  ctx.save();
  ctx.setAlpha(propAlpha);

  // 左侧：1984 线装旧书与旧刊堆（稳固落座桌面，不随陀螺仪漂移，导航分屏时原地平滑淡出）
  const leftRoom = Math.max(0, tv.x - m.safe.x);
  if (leftRoom > 28 * u) {
    const booksH = Math.round(tv.h * 0.255);
    const booksW = Math.round(booksH * BOOKS_ASPECT);
    const booksX = Math.round(tv.x - booksW * 0.74);
    const booksBottom = Math.round(deskY + tv.h * 0.022);
    const booksY = booksBottom - booksH;

    // 墙面柔和靠影
    ctx.save();
    ctx.translate(booksX + booksW * 0.56, booksY + booksH * 0.58);
    ctx.scale(1.12, 0.85);
    ctx.drawRadialGlow(0, 0, booksW * 0.58, "rgba(0,0,0,0.44)", "rgba(0,0,0,0)");
    ctx.restore();

    // 桌面接触软影
    ctx.save();
    ctx.translate(booksX + booksW * 0.52, booksBottom - 2 * u);
    ctx.scale(1.06, 0.16);
    ctx.drawRadialGlow(0, 0, booksW * 0.58, "rgba(0,0,0,0.72)", "rgba(0,0,0,0)");
    ctx.restore();

    ctx.drawMedia(ASSET_BOOKS, booksX, booksY, booksW, booksH, {
      scaleMode: "fit",
      alpha: 0.94 * propAlpha
    });

    // 电视机身左侧压向旧书堆的柔和椭圆环境暗影（无矩形硬边）
    ctx.save();
    ctx.translate(tv.x + 2 * u, booksY + booksH * 0.62);
    ctx.scale(0.55, 1.0);
    ctx.drawRadialGlow(0, 0, booksH * 0.65, "rgba(0,0,0,0.42)", "rgba(0,0,0,0)");
    ctx.restore();
  }

  // 右侧：经典红釉「囍」字铁皮暖水瓶（稳固落座桌面，不随陀螺仪滑移，导航分屏时原地平滑淡出）
  const rightRoom = Math.max(0, m.safe.right - tv.right);
  if (rightRoom > 30 * u) {
    const thH = Math.round(tv.h * 0.70);
    const thW = Math.round(thH * THERMOS_ASPECT);
    const thX = Math.round(tv.right - thW * 0.16);
    const thBottom = Math.round(deskY + tv.h * 0.020);
    const thY = thBottom - thH;

    // 电视微光在暖水瓶后方墙面的极轻漫射
    ctx.save();
    ctx.translate(thX + thW * 0.36, thY + thH * 0.36);
    ctx.scale(0.85, 1.25);
    ctx.drawRadialGlow(0, 0, thW * 0.95, rgba(moodColorRgb, 0.06), "rgba(0,0,0,0)");
    ctx.restore();

    // 桌面接触软影
    ctx.save();
    ctx.translate(thX + thW * 0.47, thBottom - 1 * u);
    ctx.scale(1.16, 0.18);
    ctx.drawRadialGlow(0, 0, thW * 0.62, "rgba(0,0,0,0.74)", "rgba(0,0,0,0)");
    ctx.restore();

    // 暖水瓶主体
    ctx.drawMedia(ASSET_THERMOS, thX, thY, thW, thH, {
      scaleMode: "fit",
      alpha: 0.94 * propAlpha
    });

    // 电视机身右侧压在暖水瓶左肩的柔和椭圆遮挡阴影（无矩形硬边）
    ctx.save();
    ctx.translate(tv.right - 2 * u, thY + thH * 0.56);
    ctx.scale(0.36, 1.0);
    ctx.drawRadialGlow(0, 0, thH * 0.46, "rgba(0,0,0,0.44)", "rgba(0,0,0,0)");
    ctx.restore();

    // 不锈钢瓶盖左缘极微弱的荧光环境反光（贴合电视屏光色）
    ctx.save();
    ctx.translate(thX + thW * 0.24, thY + thH * 0.13);
    ctx.scale(0.55, 1.15);
    ctx.drawRadialGlow(0, 0, thW * 0.28, rgba(moodColorRgb, 0.10), "rgba(0,0,0,0)");
    ctx.restore();
  }

  ctx.restore();
}

// ---------- 电视机与双监视器布局计算 ----------
function computeTvLayout(m, navMix, showStatusBars) {
  const U = ZeewhoUtils;
  const sf = m.safe;
  const u = m.u;

  const topH = showStatusBars ? Math.round(U.clamp(sf.h * 0.064, 26 * u, 38 * u)) : Math.round(8 * u);
  const botH = showStatusBars ? Math.round(U.clamp(sf.h * 0.062, 26 * u, 38 * u)) : Math.round(8 * u);
  const padX = Math.round(U.clamp(sf.w * 0.022, 12 * u, 34 * u));

  const topBar = makeRect(sf.x + padX, sf.y, sf.w - padX * 2, topH);
  const botBar = makeRect(sf.x + padX, sf.bottom - botH, sf.w - padX * 2, botH);
  const stage = makeRect(sf.x + padX, sf.y + topH, sf.w - padX * 2, Math.max(120, sf.h - topH - botH));

  // 严格按实拍电视机外壳比例 (1024/716 = 1.430) 计算主电视尺寸，零拉伸变形！
  const antH = Math.round(U.clamp(stage.h * 0.088, 24 * u, 48 * u));
  const footH = Math.round(U.clamp(stage.h * 0.024, 8 * u, 14 * u));
  const maxMainH = Math.max(180, stage.h - antH - footH);
  const gap = Math.round(U.clamp(stage.w * 0.022, 12 * u, 24 * u));
  const navTvWFull = Math.round(U.clamp(stage.w * 0.36, 220 * u, Math.min(410 * u, stage.w * 0.42)));
  const navTvW = Math.round(U.lerp(0, navTvWFull, navMix));
  const activeGap = navMix > 0.01 ? gap * navMix : 0;

  const fullTvH = Math.min(maxMainH, stage.w * 0.94 / TV_SHELL_ASPECT);
  const fullTvW = fullTvH * TV_SHELL_ASPECT;
  const navMainMaxW = Math.max(240, stage.w - navTvWFull - gap);
  const navTvH = Math.min(maxMainH, navMainMaxW / TV_SHELL_ASPECT);
  const navMainW = navTvH * TV_SHELL_ASPECT;

  const tvW = Math.round(U.lerp(fullTvW, navMainW, navMix));
  const tvH = Math.round(U.lerp(fullTvH, navTvH, navMix));
  const tvY = Math.round(stage.y + antH + (maxMainH - tvH) * 0.65);

  const totalPairW = tvW + activeGap + navTvW;
  const tvX = Math.round(U.lerp(stage.x + (stage.w - fullTvW) * 0.5, stage.x + (stage.w - totalPairW) * 0.5, navMix));
  const tvRect = makeRect(tvX, tvY, tvW, tvH);

  const navTvRect = makeRect(tvRect.right + activeGap, tvY, Math.max(0, navTvW), tvH);

  // 基于实拍 tv-shell-cn.png 精确量取的归一化 CRT 窗口坐标（外扩少许藏入真黑胶木框之下！）
  const crtRect = makeRect(
    tvX + tvW * 0.068,
    tvY + tvH * 0.125,
    tvW * 0.620,
    tvH * 0.692
  );
  const crtRadius = Math.round(U.clamp(Math.min(crtRect.w, crtRect.h) * 0.085, 14 * u, 36 * u));

  // 右侧精确锚点区域（对应照片上的圆座、黑槽、凹面与圆孔喇叭网）
  const ctrlRect = makeRect(tvX + tvW * 0.700, tvY + tvH * 0.075, tvW * 0.275, tvH * 0.840);
  const crtBay = makeRect(tvX + tvW * 0.042, tvY + tvH * 0.090, tvW * 0.660, tvH * 0.760);

  // 副电视内部（导航视口）
  const navFrameT = Math.round(U.clamp(Math.min(navTvRect.w || 200, tvH) * 0.036, 8 * u, 15 * u));
  const navHeaderH = Math.round(U.clamp(tvH * 0.090, 26 * u, 38 * u));
  const navFooterH = Math.round(U.clamp(tvH * 0.110, 32 * u, 46 * u));
  const navInner = makeRect(
    navTvRect.x + navFrameT,
    navTvRect.y + navFrameT,
    Math.max(0, navTvRect.w - navFrameT * 2),
    Math.max(0, navTvRect.h - navFrameT * 2)
  );
  const navView = makeRect(
    navInner.x + 6 * u,
    navInner.y + navHeaderH,
    Math.max(0, navInner.w - 12 * u),
    Math.max(0, navInner.h - navHeaderH - navFooterH)
  );

  return {
    topBar: topBar,
    botBar: botBar,
    stage: stage,
    tvRect: tvRect,
    propAnchorTv: makeRect(
      Math.round(stage.x + (stage.w - fullTvW) * 0.5),
      Math.round(stage.y + antH + (maxMainH - fullTvH) * 0.65),
      Math.round(fullTvW),
      Math.round(fullTvH)
    ),
    inner: tvRect,
    crtBay: crtBay,
    crtRect: crtRect,
    crtRadius: crtRadius,
    pillarRect: makeRect(tvX + tvW * 0.695, tvY + tvH * 0.075, 4, tvH * 0.840),
    ctrlRect: ctrlRect,
    frameT: Math.round(tvW * 0.03),
    antH: antH,
    footH: footH,
    navTvRect: navTvRect,
    navInner: navInner,
    navHeaderH: navHeaderH,
    navFooterH: navFooterH,
    navView: navView,
    navMix: navMix,
    popoutMaxX: crtRect.right
  };
}

// ---------- 绘制背景暗房、真实胡桃木桌面与电视真实倒影 ----------
function drawRoomAndDesk(ctx, m, layout, pal, para, moodColorRgb, speedRatio) {
  const w = m.w, h = m.h, u = m.u;
  const tv = layout.tvRect;
  const deskY = tv.bottom - tv.h * 0.025;

  // 深夜暗房墙面 + 1984 斑驳老石灰白墙纹理（压暗防眩光，保留细裂纹与剥落层次）
  ctx.fillLinearGradient(0, 0, w, deskY + 2 * u, 0, 0, w * 0.72, deskY, [pal.roomTop, "#111418", pal.roomBot], [0, 0.48, 1], 0);
  ctx.drawMedia(ASSET_WALL, 0, 0, w, deskY + 2 * u, { scaleMode: "fill", alpha: 0.86 });
  ctx.fillLinearGradient(0, 0, w, deskY + 2 * u, 0, 0, 0, deskY, ["rgba(8,10,13,0.34)", "rgba(10,12,16,0.06)", "rgba(8,10,13,0.38)"], [0, 0.44, 1], 0);
  // 墙面隐约横向暗影护墙板线，增加空间进深
  ctx.drawLine(0, deskY - 22 * u, w, deskY - 22 * u, "rgba(0,0,0,0.34)", 1);
  ctx.drawLine(0, deskY - 21 * u, w, deskY - 21 * u, "rgba(255,244,226,0.03)", 1);

  // 墙面极克制的显像管微光漫射（随视差与车速呼吸）
  const glowX = layout.crtRect.x + layout.crtRect.w * 0.5 - para.paraX * 28 * u;
  const glowY = layout.crtRect.y + layout.crtRect.h * 0.45 - para.paraY * 18 * u;
  const glowR = Math.max(layout.tvRect.w, layout.tvRect.h) * 0.80;
  ctx.drawRadialGlow(glowX, glowY, glowR, rgba(moodColorRgb, 0.11 + speedRatio * 0.055), "rgba(0,0,0,0)");

  // 真实深夜胡桃木桌面纹理
  ctx.fillLinearGradient(0, deskY, w, h - deskY, 0, deskY, 0, h, [pal.deskTop, pal.deskBot], null, 0);
  ctx.drawMedia(ASSET_DESK, 0, deskY, w, Math.max(20, h - deskY), { scaleMode: "fill", alpha: 0.78 });
  ctx.fillLinearGradient(0, deskY, w, h - deskY, 0, deskY, 0, h, ["rgba(0,0,0,0.05)", "rgba(0,0,0,0.58)"], null, 0);

  // 桌面后缘反光倒角线（暖香槟古铜反光）
  ctx.drawLine(0, deskY, w, deskY, "rgba(244, 214, 168, 0.16)", Math.max(1, 1.5 * u));
  ctx.drawLine(0, deskY + 1.5 * u, w, deskY + 1.5 * u, "rgba(0, 0, 0, 0.56)", 1);

  // 1984 老式客厅五斗柜彩蛋：两侧极其克制的暗灰钩花棉布台布边角（低对比防眩光！）
  const clothW = Math.min(130 * u, w * 0.14);
  const clothH = Math.max(10 * u, h - deskY);
  const clothA = 0.085;
  for (let side = 0; side < 2; side++) {
    const cx0 = side === 0 ? 18 * u : (w - clothW - 18 * u);
    const scallops = 7;
    const sw = clothW / scallops;
    ctx.beginPath();
    ctx.moveTo(cx0, deskY + 1 * u);
    ctx.lineTo(cx0 + clothW, deskY + 1 * u);
    for (let i = scallops; i >= 1; i--) {
      const px = cx0 + (i - 0.5) * sw;
      const py = deskY + Math.min(clothH * 0.62, 18 * u);
      ctx.quadTo(px, py + 7 * u, cx0 + (i - 1) * sw, deskY + 10 * u);
    }
    ctx.closePath();
    ctx.fillPath("rgba(232, 218, 198, " + clothA + ")");
    ctx.strokePath("rgba(244, 232, 212, " + (clothA * 1.45).toFixed(3) + ")", 0.8, "round", "round", null);
  }

  // 电视机底边在桌面上的真实微倒影（木壳倒影 + 显像管实时彩光倒影！）
  drawDeskReflection(ctx, tv, deskY, h, layout.crtRect, layout.footH, pal, moodColorRgb, speedRatio, u);
  if (layout.navMix > 0.05 && layout.navTvRect.w > 40) {
    drawDeskReflection(ctx, layout.navTvRect, deskY, h, layout.navView, layout.footH, pal, pal.accentRgb, 0.25, u);
  }

  // 双层接触阴影：大面积柔和环境影 + 紧贴支脚的锐利接触影
  drawTvDropShadow(ctx, tv, layout.footH, u);
  if (layout.navMix > 0.05 && layout.navTvRect.w > 40) {
    drawTvDropShadow(ctx, layout.navTvRect, layout.footH, u);
  }
}

function drawDeskReflection(ctx, tv, deskY, screenH, screenRect, footH, pal, glowRgb, speedRatio, u) {
  const refH = Math.min(screenH - deskY, footH * 2.8 + 18 * u);
  if (refH <= 4) return;
  // 胡桃木底沿暗暖倒影
  ctx.fillLinearGradient(
    tv.x + 12 * u, deskY + 2 * u, tv.w - 24 * u, refH,
    0, deskY + 2 * u, 0, deskY + refH,
    ["rgba(64, 42, 26, 0.24)", "rgba(0, 0, 0, 0)"],
    null,
    8 * u
  );
  // 显像管荧光在光滑黑漆木桌上的柔和椭圆漫反射
  const refX = screenRect.x + screenRect.w * 0.5;
  ctx.save();
  ctx.translate(refX, deskY + footH * 0.9 + 8 * u);
  ctx.scale(1.18, 0.24);
  ctx.drawRadialGlow(0, 0, Math.max(40, screenRect.w * 0.54), rgba(glowRgb, 0.22 + speedRatio * 0.08), "rgba(0,0,0,0)");
  ctx.restore();
  // 左右两只镀铬支脚的微倒影
  const footOffsets = [0.12, 0.88];
  for (let i = 0; i < footOffsets.length; i++) {
    const fx = tv.x + tv.w * footOffsets[i];
    ctx.fillLinearGradient(fx - 7 * u, deskY + footH * 0.35, 14 * u, refH * 0.55, 0, deskY + footH * 0.35, 0, deskY + refH * 0.9, ["rgba(210, 218, 226, 0.22)", "rgba(210,218,226,0)"], null, 2 * u);
  }
}

function drawTvDropShadow(ctx, rect, footH, u) {
  const cx = rect.x + rect.w * 0.5;
  const sy = rect.bottom + footH * 0.42;
  // 宽幅柔和环境阴影
  ctx.save();
  ctx.translate(cx, sy + 2 * u);
  ctx.scale(1.04, 0.17);
  ctx.drawRadialGlow(0, 0, rect.w * 0.57, "rgba(0, 0, 0, 0.72)", "rgba(0, 0, 0, 0)");
  ctx.restore();
  // 机身底部下压暗影（AO）
  ctx.fillLinearGradient(rect.x + 8 * u, rect.bottom - 2 * u, rect.w - 16 * u, footH * 0.58, 0, rect.bottom - 2 * u, 0, rect.bottom + footH * 0.52, ["rgba(0,0,0,0.68)", "rgba(0,0,0,0)"], null, 4 * u);
}

// ---------- 三节镀铬兔耳伸缩天线 + 万向球铰链胶木底座 ----------
function drawRabbitEarsAntenna(ctx, tv, antH, pal, para, signalActive, nowSec, u) {
  const baseX = tv.x + tv.w * 0.36;
  const baseY = tv.y + 1 * u;
  const sway = para.paraX * 9.0 + Math.sin(nowSec * 1.9) * 0.45;
  const reach = antH * 0.98;

  const drawTelescopicRod = function (x1, y1, x2, y2) {
    // 3 节由粗到细镀铬套管
    const stops = [[0, 0.36, 4.8], [0.35, 0.70, 3.6], [0.69, 1.0, 2.5]];
    for (let s = 0; s < stops.length; s++) {
      const t0 = stops[s][0], t1 = stops[s][1], wPx = stops[s][2] * u;
      const sx = ZeewhoUtils.lerp(x1, x2, t0), sy = ZeewhoUtils.lerp(y1, y2, t0);
      const ex = ZeewhoUtils.lerp(x1, x2, t1), ey = ZeewhoUtils.lerp(y1, y2, t1);
      ctx.drawLine(sx, sy, ex, ey, "#2B3036", Math.max(2.0, wPx), "round");
      ctx.drawLine(sx, sy, ex, ey, pal.chromeMid, Math.max(1.4, wPx * 0.68), "round");
      ctx.drawLine(sx - 0.6 * u, sy - 0.6 * u, ex - 0.6 * u, ey - 0.6 * u, "#F6F9FC", Math.max(0.8, wPx * 0.28), "round");
      // 金属收口卡圈
      if (s > 0) {
        ctx.fillCircle(sx, sy, Math.max(1.8, wPx * 0.62), pal.chromeDark);
        ctx.fillCircle(sx - 0.5 * u, sy - 0.5 * u, Math.max(1.0, wPx * 0.35), pal.chromeLight);
      }
    }
    // 镀铬顶球帽
    const capR = Math.max(3.6, 5.0 * u);
    ctx.fillCircle(x2 + 0.6 * u, y2 + 0.8 * u, capR, "rgba(0,0,0,0.45)");
    ctx.fillCircle(x2, y2, capR, pal.chromeMid);
    ctx.fillCircle(x2 - capR * 0.26, y2 - capR * 0.26, capR * 0.48, "#FFFFFF");
  };

  const lx1 = baseX - 11 * u, ly1 = baseY - 4 * u;
  const lx2 = baseX - reach * 1.18 + sway * 1.2 * u, ly2 = baseY - reach;
  const rx1 = baseX + 11 * u, ry1 = baseY - 4 * u;
  const rx2 = baseX + reach * 1.28 + sway * 1.5 * u, ry2 = baseY - reach * 0.94;

  // 左/右万向球形金属铰链
  ctx.fillCircle(lx1, ly1, Math.max(3.6, 4.8 * u), pal.chromeDark);
  ctx.fillCircle(lx1 - 1 * u, ly1 - 1 * u, Math.max(1.8, 2.5 * u), pal.chromeLight);
  ctx.fillCircle(rx1, ry1, Math.max(3.6, 4.8 * u), pal.chromeDark);
  ctx.fillCircle(rx1 - 1 * u, ry1 - 1 * u, Math.max(1.8, 2.5 * u), pal.chromeLight);

  drawTelescopicRod(lx1, ly1, lx2, ly2);
  drawTelescopicRod(rx1, ry1, rx2, ry2);

  // 在线微弱同心电波弧（左尖端）
  if (signalActive) {
    const pulse = (nowSec * 0.75) % 1;
    for (let i = 0; i < 2; i++) {
      const p = (pulse + i * 0.5) % 1;
      const ar = (7 + p * 18) * u;
      const aa = (1 - p) * 0.44;
      ctx.drawArc(lx2, ly2, ar, 195, 255, rgba(pal.accentRgb, aa), Math.max(1.0, 1.5 * u), "round");
    }
  }

  // Occlusion 遮挡线索：模压胶木底座 + 金属压环盖住天线根部与顶盖接缝
  const capW = 46 * u, capH = 13 * u;
  ctx.fillRect(baseX - capW * 0.5 - 2 * u, baseY - 2 * u, capW + 4 * u, 5 * u, "rgba(0,0,0,0.48)", 3 * u);
  ctx.fillLinearGradient(baseX - capW * 0.5, baseY - capH * 0.72, capW, capH, 0, baseY - capH * 0.72, 0, baseY + capH * 0.28, ["#34383E", "#191B1F", "#0D0E10"], [0, 0.42, 1], 5 * u);
  ctx.strokeRect(baseX - capW * 0.5, baseY - capH * 0.72, capW, capH, pal.chromeMid, 1.1, 5 * u);
  // 顶边微光
  ctx.drawLine(baseX - capW * 0.40, baseY - capH * 0.64, baseX + capW * 0.40, baseY - capH * 0.64, "rgba(255,255,255,0.28)", 1);
  // 底座中心固定螺丝
  ctx.fillCircle(baseX, baseY - capH * 0.22, Math.max(1.6, 2.2 * u), pal.chromeMid);
  ctx.drawLine(baseX - 1.5 * u, baseY - capH * 0.22 - 1 * u, baseX + 1.5 * u, baseY - capH * 0.22 + 1 * u, "#111316", 1);
}

// ---------- 3D 立体美国黑胡桃木机箱（真实木纹贴图 + 3D 顶沿进深 + 45° 拼角 + 橡胶镀铬锥脚） ----------
function drawWalnutCabinet(ctx, tv, footH, pal, grains, u) {
  const rad = Math.round(U_CLAMP(Math.min(tv.w, tv.h) * 0.044, 12 * u, 22 * u));
  const topDepth = Math.round(U_CLAMP(tv.h * 0.018, 4 * u, 8 * u));

  // 1) 后退 3D 顶面厚度坡边（模拟真实实体机箱纵深！）
  ctx.beginPath();
  ctx.moveTo(tv.x + rad * 0.7, tv.y + 2 * u);
  ctx.lineTo(tv.x + rad * 1.4, tv.y - topDepth);
  ctx.lineTo(tv.right - rad * 1.4, tv.y - topDepth);
  ctx.lineTo(tv.right - rad * 0.7, tv.y + 2 * u);
  ctx.closePath();
  ctx.fillPath("#2A1D13");
  ctx.drawLine(tv.x + rad * 1.4, tv.y - topDepth + 0.5, tv.right - rad * 1.4, tv.y - topDepth + 0.5, "rgba(235, 206, 174, 0.22)", 1);

  // 2) 底部两只真实梯形镀铬支脚 + 黑色橡胶防滑脚垫 + 锐利接触影
  const footOffsets = [0.12, 0.88];
  for (let i = 0; i < footOffsets.length; i++) {
    const fx = tv.x + tv.w * footOffsets[i];
    const fwTop = 22 * u, fwBot = 13 * u;
    const fyBot = tv.bottom + footH * 0.62;
    // 锐利桌面接触影
    ctx.save();
    ctx.translate(fx, fyBot + 1 * u);
    ctx.scale(1, 0.28);
    ctx.drawRadialGlow(0, 0, fwBot * 1.45, "rgba(0,0,0,0.82)", "rgba(0,0,0,0)");
    ctx.restore();
    // 顶部金属连接法兰
    ctx.fillRect(fx - fwTop * 0.62, tv.bottom - 3 * u, fwTop * 1.24, 5 * u, "#2B2F35", 2 * u);
    // 拉丝镀铬锥形脚体
    ctx.beginPath();
    ctx.moveTo(fx - fwTop * 0.5, tv.bottom);
    ctx.lineTo(fx + fwTop * 0.5, tv.bottom);
    ctx.lineTo(fx + fwBot * 0.5, fyBot - 3.5 * u);
    ctx.lineTo(fx - fwBot * 0.5, fyBot - 3.5 * u);
    ctx.closePath();
    ctx.fillPath("#6A727B");
    ctx.beginPath();
    ctx.moveTo(fx - fwTop * 0.42, tv.bottom);
    ctx.lineTo(fx - fwTop * 0.08, tv.bottom);
    ctx.lineTo(fx - fwBot * 0.08, fyBot - 3.5 * u);
    ctx.lineTo(fx - fwBot * 0.42, fyBot - 3.5 * u);
    ctx.closePath();
    ctx.fillPath("#E6ECF2");
    ctx.beginPath();
    ctx.moveTo(fx + fwTop * 0.14, tv.bottom);
    ctx.lineTo(fx + fwTop * 0.5, tv.bottom);
    ctx.lineTo(fx + fwBot * 0.5, fyBot - 3.5 * u);
    ctx.lineTo(fx + fwBot * 0.14, fyBot - 3.5 * u);
    ctx.closePath();
    ctx.fillPath("#2A2F35");
    // 底部厚黑橡胶垫
    ctx.fillRect(fx - fwBot * 0.54, fyBot - 3.8 * u, fwBot * 1.08, 4.2 * u, "#111214", 1.5 * u);
  }

  // 3) 主胡桃木箱体：真实美国黑胡桃木纹贴图！
  ctx.save();
  ctx.clipRect(tv.x, tv.y, tv.w, tv.h, rad);
  ctx.fillLinearGradient(tv.x, tv.y, tv.w, tv.h, tv.x, tv.y, tv.x, tv.bottom, [pal.woodTop, pal.woodMid, pal.woodBot], [0, 0.45, 1], 0);
  ctx.drawMedia(ASSET_WALNUT, tv.x, tv.y, tv.w, tv.h, { scaleMode: "fill", alpha: pal.tone === "sepia" ? 0.92 : 0.84 });
  // 真实清漆微弱斜向环境反光 + 左右侧立体明暗
  ctx.fillLinearGradient(tv.x, tv.y, tv.w, tv.h, tv.x, tv.y, tv.right, tv.bottom, ["rgba(255, 232, 198, 0.11)", "rgba(0,0,0,0)", "rgba(0,0,0,0.34)"], [0, 0.35, 1], 0);
  ctx.fillLinearGradient(tv.x, tv.y, tv.w, tv.h, 0, tv.y, 0, tv.bottom, ["rgba(255, 236, 206, 0.08)", "rgba(0,0,0,0)", "rgba(0,0,0,0.38)"], [0, 0.18, 1], 0);
  // 顶沿倒角暖白受光高光条
  ctx.drawLine(tv.x + rad * 0.7, tv.y + 1.5 * u, tv.right - rad * 0.7, tv.y + 1.5 * u, "rgba(255, 234, 202, 0.36)", Math.max(1.4, 2.5 * u));
  // 底沿背光压暗边
  ctx.drawLine(tv.x + rad * 0.7, tv.bottom - 1.5 * u, tv.right - rad * 0.7, tv.bottom - 1.5 * u, "rgba(0, 0, 0, 0.65)", Math.max(1.6, 2.6 * u));
  ctx.restore();

  // 4) 四角 45° 斜切木框拼角接缝（Miter Joints —— 一秒看出木工实物感！）
  const ft = Math.round(U_CLAMP(Math.min(tv.w, tv.h) * 0.036, 9 * u, 18 * u));
  const corners = [
    [tv.x + 2 * u, tv.y + 2 * u, tv.x + ft, tv.y + ft],
    [tv.right - 2 * u, tv.y + 2 * u, tv.right - ft, tv.y + ft],
    [tv.x + 2 * u, tv.bottom - 2 * u, tv.x + ft, tv.bottom - ft],
    [tv.right - 2 * u, tv.bottom - 2 * u, tv.right - ft, tv.bottom - ft]
  ];
  for (let i = 0; i < corners.length; i++) {
    const c = corners[i];
    ctx.drawLine(c[0], c[1], c[2], c[3], "rgba(10, 6, 3, 0.55)", 1.2);
    ctx.drawLine(c[0] + 0.8, c[1], c[2] + 0.8, c[3], "rgba(255, 224, 182, 0.14)", 0.8);
  }

  // 5) 国产 80 年代标志性“香槟古铜金双层压条” + 阶梯式内嵌凹槽 AO 阴影
  ctx.strokeRect(tv.x, tv.y, tv.w, tv.h, pal.chromeDark, Math.max(1.8, 2.6 * u), rad);
  ctx.strokeRect(tv.x + 1.3 * u, tv.y + 1.3 * u, tv.w - 2.6 * u, tv.h - 2.6 * u, pal.chromeLight, Math.max(0.9, 1.2 * u), Math.max(6, rad - 1.3 * u));
  ctx.strokeRect(tv.x + 3.4 * u, tv.y + 3.4 * u, tv.w - 6.8 * u, tv.h - 6.8 * u, "rgba(0, 0, 0, 0.45)", 1.0, Math.max(6, rad - 3.0 * u));

  // 顶盖右侧经典国产便携黑白电视“黑色软胶包金属折叠提手”两端卡座（避开左侧兔耳天线！）
  if (tv.w > 460 * u) {
    const hx1 = tv.x + tv.w * 0.68;
    const hx2 = tv.x + tv.w * 0.86;
    const hy = tv.y - 4 * u;
    ctx.fillRect(hx1 - 5 * u, tv.y - 6 * u, 10 * u, 7 * u, pal.chromeMid, 2 * u);
    ctx.fillRect(hx2 - 5 * u, tv.y - 6 * u, 10 * u, 7 * u, pal.chromeMid, 2 * u);
    ctx.drawLine(hx1, hy - 3 * u, hx2, hy - 3 * u, "#181412", Math.max(4.0, 5.8 * u), "round");
    ctx.drawLine(hx1 + 4 * u, hy - 4.2 * u, hx2 - 4 * u, hy - 4.2 * u, "rgba(255,232,196,0.22)", 1.2, "round");
  }
  // 顶盖散热长槽暗影
  const ventStart = tv.x + tv.w * 0.49;
  for (let i = 0; i < 6; i++) {
    ctx.drawLine(ventStart + i * 9 * u, tv.y - 3.2 * u, ventStart + i * 9 * u + 5 * u, tv.y - 3.2 * u, "rgba(0,0,0,0.68)", 1.6, "round");
  }

  // 木框内缘深阴影阶梯
  const innerRad = Math.max(6, rad - ft * 0.55);
  for (let step = 0; step < 3; step++) {
    const pad = ft - step * 1.6 * u;
    ctx.strokeRect(tv.x + pad, tv.y + pad, tv.w - pad * 2, tv.h - pad * 2, "rgba(0, 0, 0, " + (0.50 - step * 0.14).toFixed(2) + ")", 2.2 * u, innerRad);
  }

  // 四角精致沉头古铜金饰钉
  const rivetInset = Math.max(6, rad * 0.42);
  const rivetR = Math.max(1.6, 2.4 * u);
  const rivets = [
    [tv.x + rivetInset, tv.y + rivetInset],
    [tv.right - rivetInset, tv.y + rivetInset],
    [tv.x + rivetInset, tv.bottom - rivetInset],
    [tv.right - rivetInset, tv.bottom - rivetInset]
  ];
  for (let i = 0; i < rivets.length; i++) {
    ctx.fillCircle(rivets[i][0] + 0.5, rivets[i][1] + 0.6, rivetR + 0.6, "rgba(0,0,0,0.62)");
    ctx.fillCircle(rivets[i][0], rivets[i][1], rivetR, pal.chromeDark);
    ctx.fillCircle(rivets[i][0] - rivetR * 0.24, rivets[i][1] - rivetR * 0.24, rivetR * 0.48, pal.chromeLight);
  }
}

function U_CLAMP(v, lo, hi) {
  return ZeewhoUtils.clamp(v, lo, hi);
}

// ---------- 圆角桶形 CRT 显像管玻璃面罩路径 ----------
function traceCrtMaskPath(ctx, r, radius) {
  const bx = Math.min(r.w * 0.015, 7);
  const by = Math.min(r.h * 0.019, 7);
  const rr = Math.min(radius, r.w * 0.25, r.h * 0.25);
  ctx.beginPath();
  ctx.moveTo(r.x + rr, r.y);
  ctx.quadTo(r.x + r.w * 0.5, r.y - by, r.right - rr, r.y);
  ctx.quadTo(r.right + bx * 0.35, r.y, r.right, r.y + rr);
  ctx.quadTo(r.right + bx, r.y + r.h * 0.5, r.right, r.bottom - rr);
  ctx.quadTo(r.right + bx * 0.35, r.bottom, r.right - rr, r.bottom);
  ctx.quadTo(r.x + r.w * 0.5, r.bottom + by, r.x + rr, r.bottom);
  ctx.quadTo(r.x - bx * 0.35, r.bottom, r.x, r.bottom - rr);
  ctx.quadTo(r.x - bx, r.y + r.h * 0.5, r.x, r.y + rr);
  ctx.quadTo(r.x - bx * 0.35, r.y, r.x + rr, r.y);
  ctx.closePath();
}

// ---------- 屏内远景岩石、沉木、水草与沙床（带 LDI Overscan 延展） ----------
function drawTankBackground(ctx, crt, pal, para, ds, nowSec, u) {
  const ox = -para.paraX * 16 * u * ds;
  const oy = -para.paraY * 10 * u * ds;
  const overX = 52 * u;
  const overY = 38 * u;

  // 远景银盐水底渐变
  ctx.fillLinearGradient(
    crt.x - overX, crt.y - overY, crt.w + overX * 2, crt.h + overY * 2,
    crt.x, crt.y, crt.x, crt.bottom,
    [pal.crtTop, pal.crtMid, pal.crtBot],
    [0, 0.56, 1],
    0
  );

  // 顶部柔和银白水波光晕
  ctx.drawRadialGlow(
    crt.x + crt.w * 0.44 + ox * 0.5,
    crt.y + crt.h * 0.04 + oy * 0.4,
    crt.w * 0.58,
    pal.caustic,
    "rgba(0,0,0,0)"
  );

  // 4 道缓慢晃动的丁达尔焦散光柱
  for (let i = 0; i < 4; i++) {
    const baseU = 0.16 + i * 0.22;
    const sway = Math.sin(nowSec * (0.42 + i * 0.09) + i * 1.6) * 0.032;
    const topX = crt.x + crt.w * (baseU + sway) + ox * 0.45;
    const spread = crt.w * (0.048 + (i % 2) * 0.018);
    const botShift = crt.w * (0.055 + i * 0.012);
    ctx.beginPath();
    ctx.moveTo(topX - spread * 0.55, crt.y - 12 * u);
    ctx.lineTo(topX + spread * 0.55, crt.y - 12 * u);
    ctx.lineTo(topX + botShift + spread * 1.45, crt.bottom * 0.92);
    ctx.lineTo(topX + botShift - spread * 0.85, crt.bottom * 0.92);
    ctx.closePath();
    ctx.fillPath(i % 2 === 0 ? pal.caustic : "rgba(255,255,255,0.035)");
  }

  // 远景火山岩群（LDI Overscan 完整延伸到屏幕边界之外，倾斜视差不露馅！）
  const bx = crt.x + ox * 0.85;
  const by = crt.y + oy * 0.65;
  ctx.beginPath();
  ctx.moveTo(crt.x - overX, crt.bottom + overY);
  ctx.lineTo(crt.x - overX, by + crt.h * 0.72);
  ctx.quadTo(bx + crt.w * 0.12, by + crt.h * 0.50, bx + crt.w * 0.26, by + crt.h * 0.68);
  ctx.quadTo(bx + crt.w * 0.44, by + crt.h * 0.61, bx + crt.w * 0.58, by + crt.h * 0.75);
  ctx.quadTo(bx + crt.w * 0.77, by + crt.h * 0.54, bx + crt.w * 0.92, by + crt.h * 0.64);
  ctx.lineTo(crt.right + overX, by + crt.h * 0.58);
  ctx.lineTo(crt.right + overX, crt.bottom + overY);
  ctx.closePath();
  ctx.fillPath(pal.rockFar);
}

function drawDriftwood(ctx, crt, pal, para, ds, u) {
  const ox = -para.paraX * 9 * u * ds;
  const oy = -para.paraY * 6 * u * ds;
  const x0 = crt.x + crt.w * 0.14 + ox;
  const y0 = crt.bottom - crt.h * 0.02 + oy;

  // 主干沉木
  ctx.beginPath();
  ctx.moveTo(x0 - 24 * u, y0 + 18 * u);
  ctx.quadTo(x0 + crt.w * 0.12, y0 - crt.h * 0.28, x0 + crt.w * 0.30, y0 - crt.h * 0.36);
  ctx.quadTo(x0 + crt.w * 0.36, y0 - crt.h * 0.38, x0 + crt.w * 0.33, y0 - crt.h * 0.30);
  ctx.quadTo(x0 + crt.w * 0.18, y0 - crt.h * 0.16, x0 + crt.w * 0.16, y0 + 18 * u);
  ctx.closePath();
  ctx.fillPath(pal.woodSub);

  // 分枝 1
  ctx.beginPath();
  ctx.moveTo(x0 + crt.w * 0.09, y0 - crt.h * 0.19);
  ctx.quadTo(x0 + crt.w * 0.04, y0 - crt.h * 0.39, x0 + crt.w * 0.01, y0 - crt.h * 0.45);
  ctx.lineTo(x0 + crt.w * 0.04, y0 - crt.h * 0.44);
  ctx.quadTo(x0 + crt.w * 0.08, y0 - crt.h * 0.34, x0 + crt.w * 0.14, y0 - crt.h * 0.22);
  ctx.closePath();
  ctx.fillPath(pal.woodSub);

  // 顶部受光边缘高光
  ctx.beginPath();
  ctx.moveTo(x0 - 6 * u, y0 - crt.h * 0.06);
  ctx.quadTo(x0 + crt.w * 0.12, y0 - crt.h * 0.27, x0 + crt.w * 0.30, y0 - crt.h * 0.355);
  ctx.strokePath(pal.woodSubHi, Math.max(1.2, 2.2 * u), "round", "round", null);

  // 右侧岩石小峰
  const rx = crt.x + crt.w * 0.78 + ox * 0.85;
  const ry = crt.bottom + oy * 0.5;
  ctx.beginPath();
  ctx.moveTo(rx - crt.w * 0.14, ry + 14 * u);
  ctx.quadTo(rx - crt.w * 0.06, ry - crt.h * 0.22, rx + crt.w * 0.07, ry - crt.h * 0.18);
  ctx.quadTo(rx + crt.w * 0.17, ry - crt.h * 0.14, rx + crt.w * 0.24, ry + 14 * u);
  ctx.closePath();
  ctx.fillPath(pal.rockNear);
}

function drawSandSubstrate(ctx, crt, pal, pebbles, para, ds, u) {
  const ox = -para.paraX * 6 * u * ds;
  const over = 46 * u;
  const sandY = crt.bottom - crt.h * 0.115;

  ctx.beginPath();
  ctx.moveTo(crt.x - over, crt.bottom + over);
  ctx.lineTo(crt.x - over, sandY + 6 * u);
  ctx.quadTo(crt.x + crt.w * 0.28 + ox, sandY - 9 * u, crt.x + crt.w * 0.58 + ox, sandY + 4 * u);
  ctx.quadTo(crt.x + crt.w * 0.84 + ox, sandY - 7 * u, crt.right + over, sandY + 3 * u);
  ctx.lineTo(crt.right + over, crt.bottom + over);
  ctx.closePath();
  ctx.fillPath(pal.sandTop);

  // 沙床前缘微暗带
  ctx.fillLinearGradient(crt.x - over, sandY + 8 * u, crt.w + over * 2, crt.bottom - sandY + over, 0, sandY, 0, crt.bottom, ["rgba(0,0,0,0)", pal.sandBot], null, 0);

  // 细小河卵石
  for (let i = 0; i < pebbles.length; i++) {
    const p = pebbles[i];
    const px = crt.x + crt.w * p.u + ox * 0.9;
    const py = crt.bottom - crt.h * (0.045 + (i % 3) * 0.022);
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(1, p.ry / Math.max(0.001, p.rx));
    ctx.fillCircle(0, 0, crt.w * p.rx, i % 2 === 0 ? pal.rockNear : pal.floraFar);
    ctx.restore();
  }
}

function drawPlantCluster(ctx, plant, crt, pal, para, ds, nowSec, flowMult, u) {
  const ox = para.paraX * 14 * plant.z * u * ds;
  const oy = para.paraY * 7 * plant.z * u * ds;
  const baseX = crt.x + crt.w * plant.u + ox;
  const baseY = crt.bottom - crt.h * 0.02 + oy;
  const col = plant.layer === "far" ? pal.floraFar : (plant.layer === "mid" ? pal.floraMid : pal.floraNear);

  for (let b = 0; b < plant.blades; b++) {
    const spread = (b - (plant.blades - 1) * 0.5) * crt.w * plant.w * 0.68;
    const bh = crt.h * plant.h * (0.72 + ((b * 37) % 10) * 0.032);
    const sway = Math.sin(nowSec * (1.2 + flowMult * 0.9) + plant.phase + b * 0.85) * (9 + flowMult * 10) * u;
    const tipX = baseX + spread * 1.45 + sway;
    const tipY = baseY - bh;
    const midX = baseX + spread * 0.72 + sway * 0.42;
    const midY = baseY - bh * 0.54;
    const bw = Math.max(2.6, crt.w * plant.w * 0.34);

    ctx.beginPath();
    ctx.moveTo(baseX + spread - bw * 0.5, baseY + 6 * u);
    ctx.quadTo(midX - bw * 0.85, midY, tipX, tipY);
    ctx.quadTo(midX + bw * 0.85, midY, baseX + spread + bw * 0.5, baseY + 6 * u);
    ctx.closePath();
    ctx.fillPath(col);
  }
}

// ---------- 6 大经典观赏鱼程序化脊椎行波渲染引擎 ----------
function drawFishInstance(ctx, fish, cx, cy, scale, headingRad, tailPhase, pal, isOutsidePass, isAlertPulse, modeKey, u, facingVal, pitchDegVal) {
  const len = Math.max(18, 42 * u * fish.size * scale);
  const bodyH = (
    fish.species === "ace" ? 0.38 :
    fish.species === "redcap" ? 0.34 :
    fish.species === "lemon" ? 0.30 :
    fish.species === "rasbora" ? 0.27 :
    fish.species === "koi" ? 0.25 :
    fish.species === "paradise" ? 0.24 : 0.20
  ) * len;
  const amp = (fish.species === "ace" ? 0.08 : (fish.species === "redcap" ? 0.072 : (fish.species === "koi" ? 0.095 : 0.105))) * len;

  const sp = fish.species;
  const mono = pal.isMonoFish;

  const satBoost = isOutsidePass ? 1.0 : 0.90;
  const alphaMain = isOutsidePass ? 0.99 : ZeewhoUtils.clamp(0.76 + scale * 0.22, 0.70, 0.96);

  // 严格修正：ctx.rotate() 接收的是角度（degree），不是弧度！
  // 先按平滑 3D 转身 facingVal 水平镜像 + 透视压扁，再按 pitchDeg 抬头/低头，永不倒退平移或仰泳！
  const rawFacing = isFiniteNumber(facingVal) ? Number(facingVal) : (Math.cos(headingRad) >= 0 ? 1 : -1);
  const dirSign = rawFacing >= 0 ? 1 : -1;
  const turnSquash = Math.max(0.26, Math.abs(rawFacing));
  const pitchDeg = isFiniteNumber(pitchDegVal)
    ? ZeewhoUtils.clamp(Number(pitchDegVal), -62, 62)
    : ZeewhoUtils.clamp(Math.atan2(Math.sin(headingRad), Math.max(0.08, Math.abs(Math.cos(headingRad)))) * TV_RAD, -52, 52);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(dirSign * turnSquash, 1);
  ctx.rotate(pitchDeg);

  // 破框层叠加柔和接触偏移阴影（无昂贵 shadowBlur，锐利顺滑！）
  if (isOutsidePass) {
    ctx.save();
    ctx.translate(4.5 * u, 6.5 * u);
    drawSimpleFishSilhouette(ctx, len, bodyH, amp, tailPhase, sp, "rgba(0, 0, 0, 0.42)");
    ctx.restore();
  }

  ctx.setAlpha(alphaMain);

  // 9 段高密度脊柱行波采样 + quadTo 平滑二次贝塞尔曲线（告别折纸多边形，丝滑生物游姿！）
  const N = 9;
  const spineX = new Array(N + 1);
  const spineY = new Array(N + 1);
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    spineX[i] = len * (0.50 - s * 0.92);
    spineY[i] = Math.sin(tailPhase - s * 4.1) * amp * Math.pow(s, 1.48);
  }

  // 鱼体半厚曲线（经典优雅梭形 / 菱形轮廓）
  const topX = new Array(N + 1);
  const topY = new Array(N + 1);
  const botX = new Array(N + 1);
  const botY = new Array(N + 1);
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    let profile = Math.sin(Math.pow(s, 0.72) * Math.PI);
    if (sp === "ace") {
      // 神仙鱼：高耸前额 + 修长收细的尾柄
      profile = Math.pow(Math.sin(Math.pow(s, 0.62) * Math.PI), 0.92) * (1 - 0.18 * Math.pow(s, 2.2));
    } else if (sp === "lemon") {
      profile = Math.pow(Math.sin(Math.pow(s, 0.74) * Math.PI), 0.88);
    } else if (sp === "redcap") {
      // 鹤顶红金鱼：饱满圆滚的前腹与短促灵巧尾柄
      profile = Math.pow(Math.sin(Math.pow(s, 0.66) * Math.PI), 0.76) * (1 - 0.12 * Math.pow(s, 2.0));
    } else if (sp === "koi") {
      // 三色锦鲤：修长匀称流线型鱼身
      profile = Math.pow(Math.sin(Math.pow(s, 0.68) * Math.PI), 0.90) * (1 - 0.10 * s);
    } else if (sp === "paradise") {
      // 中国斗鱼：略扁侧长流线型
      profile = Math.pow(Math.sin(Math.pow(s, 0.70) * Math.PI), 0.86);
    }
    const hw = bodyH * Math.max(0.08, profile);
    topX[i] = spineX[i];
    topY[i] = spineY[i] - hw * 0.88;
    botX[i] = spineX[i];
    botY[i] = spineY[i] + hw * 0.98;
  }

  const tailTipY = spineY[N] + Math.sin(tailPhase - 4.7) * amp * 0.92;
  const tailLen = (sp === "ace" ? 0.44 : (sp === "redcap" ? 0.56 : (sp === "paradise" ? 0.58 : (sp === "koi" ? 0.38 : 0.34)))) * len;
  const tailSpread = (sp === "ace" ? 0.96 : (sp === "redcap" ? 1.18 : (sp === "paradise" ? 1.05 : (sp === "koi" ? 0.82 : 0.72)))) * bodyH;

  // --- 1. 尾鳍（随行波摇曳，丝滑弧形边缘） ---
  if (sp === "rummynose") {
    // 红鼻剪刀经典黑白斑马剪刀尾！
    ctx.beginPath();
    ctx.moveTo(spineX[N], spineY[N]);
    ctx.quadTo(spineX[N] - tailLen * 0.55, tailTipY - tailSpread * 0.62, spineX[N] - tailLen, tailTipY - tailSpread);
    ctx.quadTo(spineX[N] - tailLen * 0.62, tailTipY - tailSpread * 0.25, spineX[N] - tailLen * 0.42, tailTipY);
    ctx.quadTo(spineX[N] - tailLen * 0.62, tailTipY + tailSpread * 0.25, spineX[N] - tailLen, tailTipY + tailSpread);
    ctx.quadTo(spineX[N] - tailLen * 0.55, tailTipY + tailSpread * 0.62, spineX[N], spineY[N]);
    ctx.closePath();
    ctx.fillPath("rgba(235, 240, 245, 0.66)");
    ctx.drawLine(spineX[N] - tailLen * 0.22, spineY[N], spineX[N] - tailLen * 0.94, tailTipY - tailSpread * 0.82, "rgba(16, 18, 22, 0.92)", Math.max(1.4, 2.2 * u), "round");
    ctx.drawLine(spineX[N] - tailLen * 0.14, spineY[N], spineX[N] - tailLen * 0.58, tailTipY, "rgba(16, 18, 22, 0.92)", Math.max(1.4, 2.0 * u), "round");
    ctx.drawLine(spineX[N] - tailLen * 0.22, spineY[N], spineX[N] - tailLen * 0.94, tailTipY + tailSpread * 0.82, "rgba(16, 18, 22, 0.92)", Math.max(1.4, 2.2 * u), "round");
  } else if (sp === "ace") {
    // 王牌领航神仙鱼飘逸纱质长燕尾
    const tailCol = mono
      ? "rgba(220, 226, 232, 0.54)"
      : (modeKey === "sport" ? "rgba(255, 62, 102, 0.58)" : (modeKey === "eco" ? "rgba(116, 242, 214, 0.56)" : "rgba(245, 206, 118, 0.56)"));
    ctx.beginPath();
    ctx.moveTo(spineX[N], spineY[N]);
    ctx.quadTo(spineX[N] - tailLen * 0.55, tailTipY - tailSpread * 1.05, spineX[N] - tailLen * 1.32, tailTipY - tailSpread * 1.28);
    ctx.quadTo(spineX[N] - tailLen * 0.44, tailTipY, spineX[N] - tailLen * 1.32, tailTipY + tailSpread * 1.28);
    ctx.quadTo(spineX[N] - tailLen * 0.55, tailTipY + tailSpread * 1.05, spineX[N], spineY[N]);
    ctx.closePath();
    ctx.fillPath(tailCol);
    ctx.strokePath(mono ? "rgba(255,255,255,0.34)" : rgba(pal.accentRgb, 0.42), 1, "round", "round", null);
  } else if (sp === "lemon") {
    ctx.beginPath();
    ctx.moveTo(spineX[N], spineY[N]);
    ctx.quadTo(spineX[N] - tailLen * 0.52, tailTipY - tailSpread * 0.65, spineX[N] - tailLen, tailTipY - tailSpread * 0.94);
    ctx.quadTo(spineX[N] - tailLen * 0.46, tailTipY, spineX[N] - tailLen, tailTipY + tailSpread * 0.94);
    ctx.quadTo(spineX[N] - tailLen * 0.52, tailTipY + tailSpread * 0.65, spineX[N], spineY[N]);
    ctx.closePath();
    ctx.fillPath(mono ? "rgba(235, 240, 244, 0.45)" : "rgba(255, 226, 68, 0.58)");
  } else if (sp === "redcap") {
    // 鹤顶红金鱼：多层半透明飘逸双层纱尾裙！
    const flutter = Math.sin(tailPhase - 5.1) * bodyH * 0.24;
    ctx.beginPath();
    ctx.moveTo(spineX[N], spineY[N]);
    ctx.quadTo(spineX[N] - tailLen * 0.45, tailTipY - tailSpread * 0.95 + flutter, spineX[N] - tailLen * 1.16, tailTipY - tailSpread * 1.06 + flutter);
    ctx.quadTo(spineX[N] - tailLen * 0.62, tailTipY - tailSpread * 0.12, spineX[N] - tailLen * 0.86, tailTipY + flutter * 0.4);
    ctx.quadTo(spineX[N] - tailLen * 0.62, tailTipY + tailSpread * 0.22, spineX[N] - tailLen * 1.18, tailTipY + tailSpread * 1.04 + flutter * 0.8);
    ctx.quadTo(spineX[N] - tailLen * 0.45, tailTipY + tailSpread * 0.92, spineX[N], spineY[N]);
    ctx.closePath();
    ctx.fillPath(mono ? "rgba(232, 236, 240, 0.56)" : "rgba(246, 236, 228, 0.66)");
    ctx.strokePath(mono ? "rgba(255,255,255,0.28)" : "rgba(255, 224, 214, 0.42)", 0.9, "round", "round", null);
    // 细腻纱尾骨纹
    ctx.drawLine(spineX[N], spineY[N], spineX[N] - tailLen * 0.92, tailTipY - tailSpread * 0.72 + flutter * 0.7, "rgba(255,255,255,0.28)", 0.8, "round");
    ctx.drawLine(spineX[N], spineY[N], spineX[N] - tailLen * 0.88, tailTipY + tailSpread * 0.70 + flutter * 0.6, "rgba(255,255,255,0.24)", 0.8, "round");
  } else if (sp === "paradise") {
    // 中国斗鱼：经典靛蓝朱红分叉长飘带燕尾！
    const sw = Math.sin(tailPhase - 5.2) * bodyH * 0.20;
    ctx.beginPath();
    ctx.moveTo(spineX[N], spineY[N]);
    ctx.quadTo(spineX[N] - tailLen * 0.42, tailTipY - tailSpread * 0.85, spineX[N] - tailLen * 1.24, tailTipY - tailSpread * 1.02 + sw);
    ctx.quadTo(spineX[N] - tailLen * 0.46, tailTipY, spineX[N] - tailLen * 1.22, tailTipY + tailSpread * 1.00 + sw);
    ctx.quadTo(spineX[N] - tailLen * 0.42, tailTipY + tailSpread * 0.85, spineX[N], spineY[N]);
    ctx.closePath();
    ctx.fillPath(mono ? "rgba(196, 206, 214, 0.62)" : "rgba(218, 66, 52, 0.72)");
    ctx.strokePath(mono ? "rgba(244,248,252,0.45)" : "rgba(56, 186, 232, 0.82)", Math.max(1.0, 1.35 * u), "round", "round", null);
  } else if (sp === "koi") {
    // 三色锦鲤：宽大圆润半透明扇尾带微红晕边
    ctx.beginPath();
    ctx.moveTo(spineX[N], spineY[N]);
    ctx.quadTo(spineX[N] - tailLen * 0.56, tailTipY - tailSpread * 0.78, spineX[N] - tailLen * 1.04, tailTipY - tailSpread * 0.90);
    ctx.quadTo(spineX[N] - tailLen * 0.64, tailTipY, spineX[N] - tailLen * 1.04, tailTipY + tailSpread * 0.90);
    ctx.quadTo(spineX[N] - tailLen * 0.56, tailTipY + tailSpread * 0.78, spineX[N], spineY[N]);
    ctx.closePath();
    ctx.fillPath(mono ? "rgba(232, 236, 240, 0.60)" : "rgba(246, 232, 224, 0.72)");
    ctx.strokePath(mono ? "rgba(255,255,255,0.28)" : "rgba(230, 82, 54, 0.36)", 0.9, "round", "round", null);
  } else if (sp === "rasbora") {
    ctx.beginPath();
    ctx.moveTo(spineX[N], spineY[N]);
    ctx.quadTo(spineX[N] - tailLen * 0.52, tailTipY - tailSpread * 0.65, spineX[N] - tailLen, tailTipY - tailSpread * 0.94);
    ctx.quadTo(spineX[N] - tailLen * 0.46, tailTipY, spineX[N] - tailLen, tailTipY + tailSpread * 0.94);
    ctx.quadTo(spineX[N] - tailLen * 0.52, tailTipY + tailSpread * 0.65, spineX[N], spineY[N]);
    ctx.closePath();
    ctx.fillPath(mono ? "rgba(218, 224, 230, 0.46)" : "rgba(255, 138, 92, 0.56)");
  } else {
    ctx.beginPath();
    ctx.moveTo(spineX[N], spineY[N]);
    ctx.quadTo(spineX[N] - tailLen * 0.52, tailTipY - tailSpread * 0.65, spineX[N] - tailLen, tailTipY - tailSpread * 0.96);
    ctx.quadTo(spineX[N] - tailLen * 0.44, tailTipY, spineX[N] - tailLen, tailTipY + tailSpread * 0.96);
    ctx.quadTo(spineX[N] - tailLen * 0.52, tailTipY + tailSpread * 0.65, spineX[N], spineY[N]);
    ctx.closePath();
    ctx.fillPath(mono ? "rgba(220, 228, 236, 0.44)" : "rgba(182, 232, 255, 0.44)");
  }

  // --- 2. 背鳍与腹鳍 / 臀鳍 ---
  if (sp === "ace") {
    const finA = mono
      ? "rgba(234, 238, 244, 0.52)"
      : (modeKey === "sport" ? "rgba(44, 232, 255, 0.58)" : (modeKey === "eco" ? "rgba(128, 248, 224, 0.54)" : "rgba(248, 212, 128, 0.56)"));
    ctx.beginPath();
    ctx.moveTo(topX[3], topY[3]);
    ctx.quadTo(topX[5] - len * 0.14, topY[3] - bodyH * 1.48, spineX[N] - len * 0.30, topY[3] - bodyH * 1.66);
    ctx.quadTo(topX[6], topY[6] - bodyH * 0.44, topX[8], topY[8]);
    ctx.closePath();
    ctx.fillPath(finA);

    ctx.beginPath();
    ctx.moveTo(botX[3], botY[3]);
    ctx.quadTo(botX[5] - len * 0.16, botY[3] + bodyH * 1.42, spineX[N] - len * 0.28, botY[3] + bodyH * 1.60);
    ctx.quadTo(botX[6], botY[6] + bodyH * 0.42, botX[8], botY[8]);
    ctx.closePath();
    ctx.fillPath(mono ? "rgba(196, 204, 214, 0.44)" : (modeKey === "sport" ? "rgba(255, 62, 102, 0.56)" : "rgba(44, 232, 255, 0.48)"));
  } else if (sp === "lemon") {
    ctx.beginPath();
    ctx.moveTo(topX[3], topY[3]);
    ctx.quadTo(topX[4] - len * 0.04, topY[3] - bodyH * 0.90, topX[5] - len * 0.08, topY[3] - bodyH * 0.88);
    ctx.quadTo(topX[6], topY[6] - bodyH * 0.24, topX[7], topY[7]);
    ctx.closePath();
    ctx.fillPath(mono ? "rgba(232, 238, 242, 0.55)" : "rgba(255, 230, 72, 0.72)");
    ctx.beginPath();
    ctx.moveTo(topX[3], topY[3]);
    ctx.quadTo(topX[4] - len * 0.04, topY[3] - bodyH * 0.90, topX[5] - len * 0.08, topY[3] - bodyH * 0.88);
    ctx.strokePath("#141518", Math.max(1.2, 1.8 * u), "round", "round", null);

    ctx.beginPath();
    ctx.moveTo(botX[3], botY[3]);
    ctx.quadTo(botX[4], botY[3] + bodyH * 0.78, botX[5] - len * 0.04, botY[3] + bodyH * 0.78);
    ctx.quadTo(botX[7], botY[7] + bodyH * 0.20, botX[8], botY[8]);
    ctx.closePath();
    ctx.fillPath(mono ? "rgba(218, 224, 230, 0.46)" : "rgba(255, 224, 62, 0.65)");
    ctx.beginPath();
    ctx.moveTo(botX[3], botY[3]);
    ctx.quadTo(botX[4], botY[3] + bodyH * 0.78, botX[5] - len * 0.04, botY[3] + bodyH * 0.78);
    ctx.strokePath("#141518", Math.max(1.2, 1.7 * u), "round", "round", null);
  } else if (sp === "redcap") {
    // 鹤顶红飘逸高背纱鳍与透明圆润臀鳍
    ctx.beginPath();
    ctx.moveTo(topX[3], topY[3]);
    ctx.quadTo(topX[4] - len * 0.06, topY[3] - bodyH * 0.98, topX[6] - len * 0.14, topY[3] - bodyH * 0.92);
    ctx.quadTo(topX[7], topY[7] - bodyH * 0.30, topX[8], topY[8]);
    ctx.closePath();
    ctx.fillPath(mono ? "rgba(236, 240, 244, 0.54)" : "rgba(248, 240, 236, 0.60)");
    ctx.beginPath();
    ctx.moveTo(botX[4], botY[4]);
    ctx.quadTo(botX[6], botY[5] + bodyH * 0.72, botX[7] - len * 0.12, botY[6] + bodyH * 0.68);
    ctx.quadTo(botX[8], botY[8] + bodyH * 0.18, botX[8], botY[8]);
    ctx.closePath();
    ctx.fillPath("rgba(246, 240, 236, 0.50)");
  } else if (sp === "paradise") {
    // 中国斗鱼标志性尖长蓝边背鳍与长臀鳍
    ctx.beginPath();
    ctx.moveTo(topX[3], topY[3]);
    ctx.quadTo(topX[5] - len * 0.08, topY[3] - bodyH * 0.98, spineX[N] - len * 0.18, topY[3] - bodyH * 1.12);
    ctx.quadTo(topX[7], topY[7] - bodyH * 0.25, topX[8], topY[8]);
    ctx.closePath();
    ctx.fillPath(mono ? "rgba(196, 206, 214, 0.58)" : "rgba(218, 68, 52, 0.66)");
    ctx.strokePath(mono ? "rgba(244,248,252,0.40)" : "rgba(56, 198, 238, 0.85)", 1.0, "round", "round", null);

    ctx.beginPath();
    ctx.moveTo(botX[3], botY[3]);
    ctx.quadTo(botX[5] - len * 0.10, botY[3] + bodyH * 0.92, spineX[N] - len * 0.16, botY[3] + bodyH * 1.08);
    ctx.quadTo(botX[7], botY[7] + bodyH * 0.22, botX[8], botY[8]);
    ctx.closePath();
    ctx.fillPath(mono ? "rgba(186, 196, 204, 0.54)" : "rgba(44, 146, 192, 0.68)");
    ctx.strokePath(mono ? "rgba(244,248,252,0.36)" : "rgba(244, 96, 68, 0.72)", 0.9, "round", "round", null);
  } else if (sp === "koi") {
    ctx.beginPath();
    ctx.moveTo(topX[3], topY[3]);
    ctx.quadTo(topX[5], topY[4] - bodyH * 0.66, topX[7], topY[7]);
    ctx.closePath();
    ctx.fillPath(mono ? "rgba(232, 236, 240, 0.52)" : "rgba(250, 242, 238, 0.62)");
  } else {
    ctx.beginPath();
    ctx.moveTo(topX[3], topY[3]);
    ctx.quadTo(topX[4] - len * 0.04, topY[3] - bodyH * 0.78, topX[6], topY[6]);
    ctx.closePath();
    ctx.fillPath("rgba(220, 234, 242, 0.36)");
  }

  // --- 3. 丝滑主鱼体贝塞尔闭合轮廓 ---
  ctx.beginPath();
  ctx.moveTo(spineX[0], spineY[0]);
  for (let i = 1; i < N; i++) {
    const mx = (topX[i] + topX[i + 1]) * 0.5;
    const my = (topY[i] + topY[i + 1]) * 0.5;
    ctx.quadTo(topX[i], topY[i], mx, my);
  }
  ctx.lineTo(topX[N], topY[N]);
  ctx.lineTo(botX[N], botY[N]);
  for (let i = N - 1; i >= 1; i--) {
    const mx = (botX[i] + botX[i - 1]) * 0.5;
    const my = (botY[i] + botY[i - 1]) * 0.5;
    ctx.quadTo(botX[i], botY[i], mx, my);
  }
  ctx.quadTo(botX[1], botY[1], spineX[0], spineY[0]);
  ctx.closePath();

  let bodyBase = "#CBD5DF";
  if (sp === "neon" || sp === "cardinal") bodyBase = mono ? "#454D56" : "#223446";
  else if (sp === "lemon") bodyBase = mono ? "#DCE2E6" : (isOutsidePass ? "#FFE45C" : "#F0CF42");
  else if (sp === "rummynose") bodyBase = mono ? "#D4DCE2" : "#DCE6EE";
  else if (sp === "rasbora") bodyBase = mono ? "#C8CFD6" : (isOutsidePass ? "#F7A27E" : "#DF8F70");
  else if (sp === "ace") bodyBase = mono ? "#E0E6EC" : "#E8EEF2";
  else if (sp === "redcap") bodyBase = mono ? "#EAEEF2" : "#F4ECE6";
  else if (sp === "paradise") bodyBase = mono ? "#BAC4CC" : "#2F7E9C";
  else if (sp === "koi") bodyBase = mono ? "#ECEFF2" : "#F4F0EA";
  ctx.fillPath(bodyBase);

  // --- 4. 物种核心霓虹发光花纹（划破黑白显像管的灵魂！） ---
  if (sp === "neon" || sp === "cardinal") {
    const cyanCol = mono ? "#F4F8FC" : (isOutsidePass ? "#32F0FF" : "#1CE0FF");
    const redCol = mono ? "#C4CCD4" : (isOutsidePass ? "#FF2F55" : "#F02B50");
    const glowCol = mono ? "rgba(255,255,255,0.22)" : rgba([44, 232, 255], isOutsidePass ? 0.48 : 0.28);

    if (satBoost > 0) {
      ctx.drawRadialGlow(len * 0.04, spineY[3], bodyH * (isOutsidePass ? 2.8 : 2.0), glowCol, "rgba(0,0,0,0)");
    }

    // 标志性电光青蓝霓虹侧线（平滑贯穿鼻眼到尾柄！）
    ctx.beginPath();
    ctx.moveTo(spineX[0] + 0.5 * u, spineY[0] - bodyH * 0.14);
    ctx.quadTo(spineX[3], spineY[3] - bodyH * 0.30, spineX[N], spineY[N] - bodyH * 0.10);
    ctx.lineTo(spineX[N], spineY[N] + bodyH * 0.14);
    ctx.quadTo(spineX[3], spineY[3] + bodyH * 0.08, spineX[1], spineY[1] + bodyH * 0.08);
    ctx.closePath();
    ctx.fillPath(cyanCol);

    // 标志性绯红腹带（宝莲灯贯穿全身，红绿灯后半截！）
    const redStartIdx = sp === "cardinal" ? 2 : 5;
    if (!mono) {
      ctx.drawRadialGlow(spineX[6], spineY[6] + bodyH * 0.24, bodyH * (isOutsidePass ? 1.95 : 1.45), rgba([255, 47, 85], isOutsidePass ? 0.38 : 0.22), "rgba(0,0,0,0)");
    }
    ctx.beginPath();
    ctx.moveTo(spineX[redStartIdx], spineY[redStartIdx] + bodyH * 0.12);
    for (let i = redStartIdx + 1; i <= N; i++) {
      ctx.lineTo(spineX[i], spineY[i] + bodyH * 0.08);
    }
    for (let i = N; i >= redStartIdx; i--) {
      ctx.lineTo(botX[i], botY[i] - bodyH * 0.05);
    }
    ctx.closePath();
    ctx.fillPath(redCol);

    if (sp === "neon") {
      ctx.beginPath();
      ctx.moveTo(spineX[1], spineY[1] + bodyH * 0.08);
      ctx.lineTo(spineX[5], spineY[5] + bodyH * 0.12);
      ctx.lineTo(botX[5], botY[5] - bodyH * 0.05);
      ctx.quadTo(botX[3], botY[3] - bodyH * 0.04, botX[1], botY[1] - bodyH * 0.06);
      ctx.closePath();
      ctx.fillPath("rgba(232, 240, 246, 0.88)");
    }
  } else if (sp === "lemon") {
    if (!mono) {
      ctx.drawRadialGlow(len * 0.04, spineY[3], bodyH * (isOutsidePass ? 2.6 : 1.9), rgba([255, 228, 72], isOutsidePass ? 0.44 : 0.26), "rgba(0,0,0,0)");
    }
    ctx.beginPath();
    ctx.moveTo(spineX[1], spineY[1]);
    ctx.quadTo(topX[4], topY[4] + bodyH * 0.30, spineX[8], spineY[8]);
    ctx.quadTo(botX[4], botY[4] - bodyH * 0.28, spineX[1], spineY[1]);
    ctx.closePath();
    ctx.fillPath("rgba(255, 252, 214, 0.50)");
  } else if (sp === "rummynose") {
    const noseGlowA = isAlertPulse ? 0.58 : (isOutsidePass ? 0.38 : 0.24);
    if (!mono) {
      ctx.drawRadialGlow(spineX[0] - len * 0.06, spineY[0], bodyH * 1.9, rgba([255, 48, 68], noseGlowA), "rgba(0,0,0,0)");
    }
    ctx.beginPath();
    ctx.moveTo(spineX[0], spineY[0]);
    ctx.quadTo(topX[1], topY[1], spineX[3], spineY[3] - bodyH * 0.14);
    ctx.lineTo(spineX[3] - len * 0.04, spineY[3] + bodyH * 0.14);
    ctx.quadTo(botX[1], botY[1], spineX[0], spineY[0]);
    ctx.closePath();
    ctx.fillPath(mono ? "#9EA6AE" : "#FF2A42");
  } else if (sp === "rasbora") {
    ctx.beginPath();
    ctx.moveTo(spineX[4] + len * 0.04, topY[4] + bodyH * 0.24);
    ctx.lineTo(spineX[N], spineY[N]);
    ctx.lineTo(spineX[4] + len * 0.04, botY[4] - bodyH * 0.32);
    ctx.closePath();
    ctx.fillPath(mono ? "#1E2228" : "#182438");
  } else if (sp === "redcap") {
    // 鹤顶红灵魂特征：头顶一团鲜亮饱满的朱红肉瘤 + 腹部珠光柔晕！
    ctx.beginPath();
    ctx.moveTo(spineX[0] + len * 0.01, spineY[0] - bodyH * 0.04);
    ctx.quadTo(spineX[1] + len * 0.03, topY[1] - bodyH * 0.42, topX[2] - len * 0.01, topY[2] + bodyH * 0.02);
    ctx.quadTo(spineX[1], spineY[1] - bodyH * 0.08, spineX[0] + len * 0.01, spineY[0] - bodyH * 0.04);
    ctx.closePath();
    ctx.fillPath(mono ? "#90969C" : "#E82D24");
    if (!mono) {
      ctx.drawRadialGlow(spineX[1], topY[1], bodyH * 1.15, rgba([240, 56, 42], 0.34), "rgba(0,0,0,0)");
    }
    ctx.fillCircle(spineX[1] - len * 0.01, topY[1] - bodyH * 0.02, Math.max(1.2, bodyH * 0.14), mono ? "rgba(255,255,255,0.28)" : "rgba(255, 168, 148, 0.48)");
    // 尾部淡淡金珠鳞反光
    ctx.beginPath();
    ctx.moveTo(spineX[3], botY[3] - bodyH * 0.10);
    ctx.quadTo(spineX[5], botY[5] - bodyH * 0.24, spineX[7], botY[7] - bodyH * 0.06);
    ctx.strokePath("rgba(255, 255, 255, 0.45)", Math.max(1.0, 1.8 * u), "round", "round", null);
  } else if (sp === "paradise") {
    // 中国斗鱼标志性靛蓝/朱红竖条虎纹 + 鳃盖翠蓝眼斑
    for (let k = 2; k <= 7; k++) {
      const barCol = mono
        ? (k % 2 === 0 ? "rgba(24,28,34,0.68)" : "rgba(220,226,232,0.45)")
        : (k % 2 === 0 ? "rgba(228, 64, 48, 0.86)" : "rgba(42, 198, 232, 0.62)");
      ctx.drawLine(topX[k], topY[k] + bodyH * 0.14, botX[k] - len * 0.02, botY[k] - bodyH * 0.14, barCol, Math.max(1.8, len * 0.056), "round");
    }
    // 鳃盖宝石眼斑
    ctx.fillCircle(spineX[2] + len * 0.02, spineY[2] + bodyH * 0.02, Math.max(2.0, bodyH * 0.24), mono ? "#1E2228" : "#183C5C");
    ctx.strokeCircle(spineX[2] + len * 0.02, spineY[2] + bodyH * 0.02, Math.max(2.2, bodyH * 0.28), mono ? "#D8DFE6" : "#42D8F2", Math.max(0.8, 1.1 * u));
  } else if (sp === "koi") {
    // 三色锦鲤：朱红（绯）+ 墨黑（墨）鞍斑 + 两根俏皮小鱼须！
    const hiCol = mono ? "#767D84" : "#E63E26";
    const sumiCol = mono ? "#1E2226" : "#1A1C20";
    // 额头绯红斑
    ctx.fillCircle(spineX[1] - len * 0.01, spineY[1] - bodyH * 0.16, bodyH * 0.44, hiCol);
    // 中背大朱红斑
    ctx.beginPath();
    ctx.moveTo(topX[3], topY[3] + bodyH * 0.04);
    ctx.quadTo(topX[5], topY[5] - bodyH * 0.02, topX[6], spineY[6] + bodyH * 0.22);
    ctx.quadTo(spineX[4], spineY[4] + bodyH * 0.42, topX[3], topY[3] + bodyH * 0.04);
    ctx.closePath();
    ctx.fillPath(hiCol);
    // 尾柄红斑
    ctx.fillCircle(spineX[7], spineY[7] - bodyH * 0.08, bodyH * 0.34, hiCol);
    // 墨黑三色点缀斑
    ctx.fillCircle(spineX[2] - len * 0.03, spineY[2] + bodyH * 0.18, bodyH * 0.30, sumiCol);
    ctx.fillCircle(spineX[5] - len * 0.02, spineY[5] - bodyH * 0.12, bodyH * 0.32, sumiCol);
    ctx.fillCircle(spineX[8] - len * 0.01, spineY[8] + bodyH * 0.10, bodyH * 0.20, sumiCol);
    // 俏皮小锦鲤胡须
    ctx.drawLine(spineX[0], spineY[0] + bodyH * 0.14, spineX[0] + len * 0.10, spineY[0] + bodyH * 0.36, mono ? "#C8D0D6" : "#E8C8A4", Math.max(0.9, 1.3 * u), "round");
    ctx.drawLine(spineX[0], spineY[0] + bodyH * 0.06, spineX[0] + len * 0.11, spineY[0] + bodyH * 0.16, mono ? "#C8D0D6" : "#E8C8A4", Math.max(0.8, 1.1 * u), "round");
  } else if (sp === "ace") {
    const stripeCol = mono ? "rgba(24, 28, 34, 0.80)" : (modeKey === "sport" ? "rgba(20, 14, 34, 0.78)" : "rgba(22, 26, 32, 0.78)");
    const sIdxList = [2, 4, 6];
    for (let k = 0; k < sIdxList.length; k++) {
      const idx = sIdxList[k];
      ctx.drawLine(topX[idx], topY[idx] + bodyH * 0.12, botX[idx] - len * 0.04, botY[idx] - bodyH * 0.12, stripeCol, Math.max(2.0, len * (k === 1 ? 0.068 : 0.048)), "round");
    }
    if (!mono) {
      const auraCol = modeKey === "sport" ? [44, 232, 255] : (modeKey === "eco" ? [116, 242, 214] : [255, 218, 112]);
      ctx.drawRadialGlow(len * 0.04, spineY[3], bodyH * (isOutsidePass ? 2.2 : 1.5), rgba(auraCol, isOutsidePass ? 0.36 : 0.18), "rgba(0,0,0,0)");
      ctx.beginPath();
      ctx.moveTo(topX[1], topY[1] + 1.2 * u);
      ctx.quadTo(topX[4], topY[4] + 1.0 * u, topX[7], topY[7] + 1.2 * u);
      ctx.strokePath(modeKey === "sport" ? "#2CE8FF" : "#FFE047", Math.max(1.5, 2.4 * u), "round", "round", null);
    }
  }

  // --- 5. 半透明摆动胸鳍 + 柔和鳃盖弧线 ---
  const finFlutter = Math.sin(tailPhase * 1.4 + 0.8) * 0.28;
  ctx.beginPath();
  ctx.moveTo(spineX[2], spineY[2] + bodyH * 0.14);
  ctx.quadTo(spineX[3] - len * 0.04, spineY[2] + bodyH * (0.64 + finFlutter), spineX[4], spineY[2] + bodyH * 0.42);
  ctx.closePath();
  ctx.fillPath("rgba(255, 255, 255, 0.34)");
  ctx.drawArc(spineX[2] + len * 0.02, spineY[2], bodyH * 0.36, 128, 232, "rgba(0,0,0,0.22)", 1, "round");

  // --- 6. 眼睛（柠檬灯标志性红眼环！） ---
  const eyeX = spineX[0] - len * 0.115;
  const eyeY = spineY[0] - bodyH * 0.11;
  const eyeR = Math.max(1.9, len * (sp === "ace" ? 0.056 : 0.064));
  ctx.fillCircle(eyeX, eyeY, eyeR, "#F4F7FA");
  if (sp === "lemon" && !mono) {
    ctx.drawArc(eyeX, eyeY, eyeR * 0.92, 185, 355, "#FF2D48", Math.max(1.2, 1.8 * u), "round");
  } else if ((sp === "neon" || sp === "cardinal") && !mono) {
    ctx.drawArc(eyeX, eyeY, eyeR * 0.88, 175, 350, "#2CE8FF", Math.max(1.0, 1.5 * u), "round");
  }
  ctx.fillCircle(eyeX + eyeR * 0.14, eyeY, eyeR * 0.56, "#0B0D10");
  ctx.fillCircle(eyeX - eyeR * 0.18, eyeY - eyeR * 0.22, eyeR * 0.22, "#FFFFFF");

  // 破框层光学 Light-Wrap 轮廓溢光（融合电视外光场，杜绝贴纸感）
  if (isOutsidePass && !mono) {
    ctx.beginPath();
    ctx.moveTo(spineX[0], spineY[0]);
    for (let i = 1; i < N; i++) {
      ctx.quadTo(topX[i], topY[i], (topX[i] + topX[i + 1]) * 0.5, (topY[i] + topY[i + 1]) * 0.5);
    }
    ctx.strokePath(rgba([230, 248, 255], 0.58), Math.max(1.1, 1.7 * u), "round", "round", null);
  }

  ctx.restore();
}

function drawSimpleFishSilhouette(ctx, len, bodyH, amp, tailPhase, sp, color) {
  const N = 5;
  ctx.beginPath();
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const x = len * (0.50 - s * 0.92);
    const y = Math.sin(tailPhase - s * 4.3) * amp * Math.pow(s, 1.45);
    let profile = Math.sin(Math.pow(s, 0.72) * Math.PI);
    if (sp === "ace") profile = Math.pow(Math.sin(Math.pow(s, 0.65) * Math.PI), 0.78);
    const hw = bodyH * Math.max(0.08, profile);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y - hw * 0.85);
  }
  const tx = len * -0.42;
  const ty = Math.sin(tailPhase - 4.8) * amp * 1.3;
  ctx.lineTo(tx - len * 0.34, ty - bodyH * 0.72);
  ctx.lineTo(tx - len * 0.34, ty + bodyH * 0.72);
  for (let i = N; i >= 1; i--) {
    const s = i / N;
    const x = len * (0.50 - s * 0.92);
    const y = Math.sin(tailPhase - s * 4.3) * amp * Math.pow(s, 1.45);
    let profile = Math.sin(Math.pow(s, 0.72) * Math.PI);
    if (sp === "ace") profile = Math.pow(Math.sin(Math.pow(s, 0.65) * Math.PI), 0.78);
    ctx.lineTo(x, y + bodyH * Math.max(0.08, profile) * 0.92);
  }
  ctx.closePath();
  ctx.fillPath(color);
}

// ---------- 立体透明气泡 ----------
function drawBubble(ctx, x, y, r, pal, isOutside, u) {
  const rr = Math.max(1.5, r * u);
  ctx.fillCircle(x, y, rr, isOutside ? rgba(pal.accentRgb, 0.18) : "rgba(232, 244, 252, 0.12)");
  ctx.strokeCircle(x, y, rr, isOutside ? rgba(pal.accentRgb, 0.68) : "rgba(238, 246, 252, 0.48)", Math.max(0.8, 1.1 * u));
  ctx.fillCircle(x - rr * 0.32, y - rr * 0.32, Math.max(0.7, rr * 0.28), "rgba(255, 255, 255, 0.85)");
}

// ---------- CRT 玻璃球面光学、磷光颗粒、扫描线、窗格反光与厚玻璃内缘 ----------
function drawCrtGlassEffects(ctx, crt, crtRadius, pal, showScanlines, switchFlash, isFault, isRegen, nowSec, u, para) {
  const gx = para ? para.paraX : 0;
  const gy = para ? para.paraY : 0;
  // 微弱磷光泛白
  ctx.fillRect(crt.x, crt.y, crt.w, crt.h, pal.phosphorTint, 0);

  // 真实银盐显像管磷光微颗粒膜（瞬间消除电子矢量塑料感！）
  ctx.drawMedia(ASSET_CRT_PHOSPHOR, crt.x, crt.y, crt.w, crt.h, { scaleMode: "fill", alpha: 0.42 });

  // 水平扫描线（细腻克制，保留高清可读性）
  if (showScanlines) {
    const step = Math.max(3.6, 4.4 * u);
    for (let sy = crt.y; sy < crt.bottom; sy += step) {
      ctx.drawLine(crt.x, sy, crt.right, sy, pal.scanline, Math.max(1.0, 1.25 * u), "butt");
    }
  }

  // VHS 回充倒带跟踪扫描亮带
  if (isRegen) {
    const bandY = crt.y + ((1 - ((nowSec * 0.22) % 1)) * crt.h);
    ctx.fillLinearGradient(crt.x, bandY - 18 * u, crt.w, 36 * u, 0, bandY - 18 * u, 0, bandY + 18 * u, ["rgba(46,230,166,0)", "rgba(46,230,166,0.16)", "rgba(46,230,166,0)"], null, 0);
  }

  // 换台瞬间（跨 10 km/h 或切模式）极短促老电视雪花水平同步横纹！
  if (switchFlash > 0.02 || isFault) {
    const intensity = isFault ? Math.max(switchFlash, 0.34 + 0.16 * Math.sin(nowSec * 28)) : switchFlash;
    const bars = isFault ? 10 : 7;
    for (let i = 0; i < bars; i++) {
      const yy = crt.y + ((Math.sin(nowSec * 61.3 + i * 19.7) * 0.5 + 0.5) * crt.h);
      const hh = Math.max(1.5, (1.5 + (i % 3) * 1.8) * u);
      const xx = crt.x + ((Math.cos(nowSec * 43.1 + i * 11.3) * 0.5 + 0.5) * crt.w * 0.35);
      const ww = crt.w * (0.35 + (i % 4) * 0.16);
      const barCol = isFault ? rgba([255, 68, 60], intensity * 0.28) : rgba([240, 248, 255], intensity * 0.22);
      ctx.fillRect(xx, yy, ww, hh, barCol, 0);
    }
  }

  // 自然真实的 CRT 厚凸面球形玻璃微反光（去掉生硬斜条多边形，改用柔和羽化环境漫反光！）
  const specX = crt.x + crt.w * (0.22 + gx * 0.15);
  const specY = crt.y + crt.h * (0.14 + gy * 0.13);
  ctx.drawRadialGlow(
    specX,
    specY,
    Math.min(crt.w, crt.h) * 0.58,
    "rgba(226, 238, 248, 0.072)",
    "rgba(226, 238, 248, 0)"
  );
  // 贴合上边缘的极轻弧形玻璃弯月面微反光（不穿过中间车速数字！）
  const browShiftX = gx * crt.w * 0.08;
  const browShiftY = gy * crt.h * 0.03;
  ctx.beginPath();
  ctx.moveTo(crt.x + crt.w * 0.08 + browShiftX, crt.y + crt.h * 0.045 + browShiftY);
  ctx.quadTo(crt.x + crt.w * 0.32 + browShiftX, crt.y + crt.h * 0.012 + browShiftY, crt.x + crt.w * 0.62 + browShiftX, crt.y + crt.h * 0.028 + browShiftY);
  ctx.strokePath("rgba(236, 246, 255, 0.055)", Math.max(4, 11 * u), "round", "round", null);

  // 右下厚玻璃角极柔和的反向环境微晕
  ctx.drawRadialGlow(
    crt.right - crt.w * (0.12 + gx * 0.08),
    crt.bottom - crt.h * (0.10 + gy * 0.07),
    Math.min(crt.w, crt.h) * 0.34,
    "rgba(210, 228, 242, 0.040)",
    "rgba(210, 228, 242, 0)"
  );
  ctx.beginPath();
  ctx.moveTo(crt.right - crt.w * 0.28 - gx * crt.w * 0.05, crt.bottom - crt.h * 0.024 - gy * crt.h * 0.02);
  ctx.quadTo(crt.right - crt.w * 0.05 - gx * crt.w * 0.03, crt.bottom - crt.h * 0.05 - gy * crt.h * 0.03, crt.right - crt.w * 0.024 - gx * crt.w * 0.02, crt.bottom - crt.h * 0.24 - gy * crt.h * 0.04);
  ctx.strokePath("rgba(220, 236, 248, 0.055)", Math.max(2, 5.0 * u), "round", "round", null);

  // CRT 四周厚玻璃折射边壁 + 深邃球面暗角
  const vigW = crt.w * 0.17;
  ctx.fillLinearGradient(crt.x, crt.y, vigW, crt.h, crt.x, 0, crt.x + vigW, 0, ["rgba(0,0,0,0.52)", "rgba(0,0,0,0)"], null, 0);
  ctx.fillLinearGradient(crt.right - vigW, crt.y, vigW, crt.h, crt.right - vigW, 0, crt.right, 0, ["rgba(0,0,0,0)", "rgba(0,0,0,0.48)"], null, 0);
  const vigH = crt.h * 0.15;
  ctx.fillLinearGradient(crt.x, crt.y, crt.w, vigH, 0, crt.y, 0, crt.y + vigH, ["rgba(0,0,0,0.40)", "rgba(0,0,0,0)"], null, 0);
  ctx.fillLinearGradient(crt.x, crt.bottom - vigH, crt.w, vigH, 0, crt.bottom - vigH, 0, crt.bottom, ["rgba(0,0,0,0)", "rgba(0,0,0,0.58)"], null, 0);

  // 显像管厚玻璃壁青灰折射内圈 + 深暗接触线
  traceCrtMaskPath(ctx, crt, crtRadius);
  ctx.strokePath("rgba(180, 206, 218, 0.14)", Math.max(5.5, 9.0 * u), "round", "round", null);
  traceCrtMaskPath(ctx, crt, crtRadius);
  ctx.strokePath("rgba(0, 0, 0, 0.80)", Math.max(2.6, 4.6 * u), "round", "round", null);
}

// ---------- CRT OSD 字幕（左上频道标 + 底部简洁遥测字幕条） ----------
function drawCrtOsd(ctx, crt, snap, pal, channelNum, navMix, nowSec, u) {
  const padX = Math.max(12, crt.w * 0.036);
  const padY = Math.max(10, crt.h * 0.042);

  // 左上角老式电视台 OSD：CH 04 · 街道 + 指示点
  const chText = "CH " + (channelNum < 10 ? "0" + channelNum : String(channelNum));
  const modeTag = snap.modeLabel ? (" · " + snap.modeLabel) : "";
  const dotCol = snap.isFault
    ? pal.danger
    : (snap.isRegen ? pal.regen : (snap.isPark ? pal.warn : pal.primary));

  ctx.fillCircle(crt.x + padX + 4 * u, crt.y + padY + 6 * u, Math.max(3, 4.2 * u), dotCol);
  ctx.drawText(chText + modeTag, crt.x + padX + 14 * u, crt.y + padY + 6 * u, {
    size: Math.max(11, 14 * u),
    font: "din",
    weight: "bold",
    align: "left",
    baseline: "middle",
    monoDigits: true,
    color: pal.osdText,
    glowColor: rgba(pal.modeRgb, 0.35),
    skipBatteryFill: true
  });

  // 右上角工况状态徽章（定速 / 倒带回充 / 驻车 / 故障）
  let badge = null;
  let badgeCol = pal.osdText;
  if (snap.isFault) {
    badge = "NO SIGNAL · " + (snap.faultText || "故障告警");
    badgeCol = "#FF6E66";
  } else if (snap.isRegen) {
    badge = "REW · 动能回充";
    badgeCol = pal.regen;
  } else if (snap.isCruise) {
    badge = "HOLD · 定速巡航";
    badgeCol = pal.accent;
  } else if (snap.isPark) {
    badge = "STANDBY · 驻车";
    badgeCol = pal.warn;
  }
  if (badge) {
    const blink = (snap.isFault && Math.sin(nowSec * 9) < -0.25) ? 0.55 : 1.0;
    ctx.save();
    ctx.setAlpha(blink);
    const fs = Math.max(10, 12.2 * u);
    const tw = ctx.measureText(badge, { size: fs, font: "din", weight: "bold" }).width;
    const bx = crt.x + padX;
    const by = crt.y + padY + 24 * u;
    ctx.fillRect(bx, by, tw + 14 * u, 21 * u, "rgba(8, 10, 14, 0.80)", 4 * u);
    ctx.strokeRect(bx, by, tw + 14 * u, 21 * u, badgeCol, 1.1, 4 * u);
    ctx.drawText(badge, bx + (tw + 14 * u) * 0.5, by + 10.5 * u, {
      size: fs, font: "din", weight: "bold", align: "center", baseline: "middle", color: badgeCol, skipBatteryFill: true
    });
    ctx.restore();
  }

  // 底部克制电影字幕条：本次里程 + 极速/均速 + 航向（导航时依然零丢失！）
  const subY = crt.bottom - Math.max(18, crt.h * 0.068);
  const subH = Math.max(22, 26 * u);
  ctx.fillRect(crt.x + padX, subY - subH * 0.5, crt.w - padX * 2, subH, "rgba(6, 8, 11, 0.56)", 5 * u);

  const distStr = isFiniteNumber(snap.distanceKm) ? snap.distanceKm.toFixed(1) + " km" : "-- km";
  const maxStr = isFiniteNumber(snap.maxKmh) ? Math.round(snap.maxKmh) + " km/h" : "--";
  const dirStr = isFiniteNumber(snap.headingDeg) ? (formatCompassDirection(snap.headingDeg, "zh") + " " + Math.round(((snap.headingDeg % 360) + 360) % 360) + "°") : "--";

  const subFs = Math.max(10, Math.min(13, (navMix > 0.4 ? 10.5 : 12.2) * u));
  ctx.drawText("本次 " + distStr, crt.x + padX + 10 * u, subY, {
    size: subFs, font: "din", weight: "semibold", align: "left", baseline: "middle", monoDigits: true, color: pal.osdText, skipBatteryFill: true
  });
  if (navMix < 0.55) {
    ctx.drawText("极速 " + maxStr, crt.x + crt.w * 0.5, subY, {
      size: subFs, font: "din", weight: "semibold", align: "center", baseline: "middle", monoDigits: true, color: pal.osdMuted, skipBatteryFill: true
    });
  }
  ctx.drawText("航向 " + dirStr, crt.right - padX - 10 * u, subY, {
    size: subFs, font: "din", weight: "semibold", align: "right", baseline: "middle", monoDigits: true, color: pal.osdMuted, skipBatteryFill: true
  });
}

// ---------- 导航副监视器（双监视器演播室风格 CH-NAV！） ----------
function drawNavSubMonitor(ctx, layout, nav, pal, nowSec, u) {
  const tv = layout.navTvRect;
  if (layout.navMix < 0.04 || tv.w < 60) return;

  ctx.save();
  ctx.setAlpha(ZeewhoUtils.clamp((layout.navMix - 0.04) * 1.4, 0, 1));

  // 同款核桃木外壳 + 镀铬包边
  drawWalnutCabinet(ctx, tv, layout.footH, pal, [], u);

  const inner = layout.navInner;
  const rad = Math.round(U_CLAMP(Math.min(inner.w, inner.h) * 0.04, 8 * u, 16 * u));
  ctx.fillRect(inner.x, inner.y, inner.w, inner.h, pal.bezelOuter, rad);
  ctx.strokeRect(inner.x, inner.y, inner.w, inner.h, pal.chromeDark, 1, rad);

  // 顶部 ON AIR · CH-NAV 状态栏 + 红绿灯倒计时信号柱
  const headY = inner.y + layout.navHeaderH * 0.5;
  const blink = 0.55 + 0.45 * Math.sin(nowSec * 5.2);
  ctx.fillCircle(inner.x + 14 * u, headY, Math.max(3, 4.2 * u), rgba([255, 59, 48], blink));
  ctx.drawText("CH-NAV · 实况导航", inner.x + 25 * u, headY, {
    size: Math.max(10, 12.2 * u), font: "din", weight: "bold", align: "left", baseline: "middle", color: pal.textPrimary, skipBatteryFill: true
  });

  if (nav && isFiniteNumber(nav.redLightSec) && nav.redLightSec > 0) {
    const lc = nav.greenLight ? "#34EE8E" : "#FF453A";
    const lt = (nav.greenLight ? "绿灯 " : "红灯 ") + Math.round(nav.redLightSec) + "s";
    ctx.drawText(lt, inner.right - 12 * u, headY, {
      size: Math.max(10, 12 * u), font: "din", weight: "heavy", align: "right", baseline: "middle", monoDigits: true, color: lc, skipBatteryFill: true
    });
  } else {
    ctx.drawText("ON AIR", inner.right - 12 * u, headY, {
      size: Math.max(9.5, 11 * u), font: "din", weight: "bold", align: "right", baseline: "middle", color: pal.danger, skipBatteryFill: true
    });
  }

  // 嵌入官方高德导航视口
  const nv = layout.navView;
  if (nv.w > 20 && nv.h > 20) {
    ctx.drawNavViewport(nv.x, nv.y, nv.w, nv.h, {
      style: "bezel",
      accentColor: pal.accent,
      bgColor: "#0B0D10",
      radius: Math.max(6, 10 * u),
      alpha: 1
    });
  }

  // 底部老式滚字字幕条：道路名 / 转向提示（避免与视口内置剩余距离重复）
  const footY = inner.bottom - layout.navFooterH * 0.5;
  const road = (nav && (nav.nextRoadName || nav.roadName)) ? String(nav.nextRoadName || nav.roadName) : "导航已连接";
  const cueText = (nav && nav.instruction)
    ? String(nav.instruction)
    : ((nav && isFiniteNumber(nav.turnDistanceM) && nav.turnDistanceM > 0) ? ("前方 " + ZeewhoUtils.formatDistance(nav.turnDistanceM)) : "实时路况同步中");
  ctx.drawText(road, inner.x + 12 * u, footY - 6 * u, {
    size: Math.max(10, 12 * u), font: "din", weight: "bold", align: "left", baseline: "middle", color: pal.textPrimary, maxWidth: inner.w - 24 * u, skipBatteryFill: true
  });
  ctx.drawText(cueText, inner.x + 12 * u, footY + 9 * u, {
    size: Math.max(9.5, 11 * u), font: "din", weight: "semibold", align: "left", baseline: "middle", monoDigits: true, color: pal.textMuted, maxWidth: inner.w - 24 * u, skipBatteryFill: true
  });

  ctx.restore();
}

// ---------- 极简纯矢量天气微图标（严禁 emoji） ----------
function drawWeatherMiniIcon(ctx, cx, cy, r, wxKey, color) {
  const k = String(wxKey || "clear");
  if (k === "clear") {
    ctx.fillCircle(cx, cy, r * 0.48, color);
    for (let i = 0; i < 8; i++) {
      const a = (i * 45) * TV_DEG;
      ctx.drawLine(cx + Math.cos(a) * r * 0.68, cy + Math.sin(a) * r * 0.68, cx + Math.cos(a) * r * 0.96, cy + Math.sin(a) * r * 0.96, color, Math.max(1.0, r * 0.16), "round");
    }
    return;
  }
  // 云底（适用于多云/阴/雨/雪/雷/雾）
  if (k === "fog" || k === "mist" || k === "haze") {
    for (let i = -1; i <= 1; i++) {
      const ly = cy + i * r * 0.38;
      ctx.drawLine(cx - r * 0.78 + (i === 0 ? 1.5 : 0), ly, cx + r * 0.78 - (i === 1 ? 2 : 0), ly, color, Math.max(1.1, r * 0.18), "round");
    }
    return;
  }
  if (k === "partly_cloudy") {
    ctx.fillCircle(cx - r * 0.25, cy - r * 0.24, r * 0.34, "#FFD25A");
  }
  // 简化软云轮廓
  ctx.fillCircle(cx - r * 0.36, cy - r * 0.02, r * 0.32, color);
  ctx.fillCircle(cx + r * 0.02, cy - r * 0.22, r * 0.38, color);
  ctx.fillCircle(cx + r * 0.38, cy - r * 0.02, r * 0.28, color);
  ctx.fillRect(cx - r * 0.56, cy - r * 0.02, r * 1.12, r * 0.30, color, r * 0.15);
  if (k === "drizzle" || k === "rain" || k === "heavy_rain") {
    const cnt = k === "heavy_rain" ? 3 : 2;
    for (let i = 0; i < cnt; i++) {
      const dx = cx + (i - (cnt - 1) * 0.5) * r * 0.48;
      ctx.drawLine(dx, cy + r * 0.40, dx - r * 0.16, cy + r * 0.78, "#6AD4FF", Math.max(1.0, r * 0.16), "round");
    }
  } else if (k === "thunderstorm") {
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.08, cy + r * 0.18);
    ctx.lineTo(cx - r * 0.22, cy + r * 0.56);
    ctx.lineTo(cx + r * 0.04, cy + r * 0.56);
    ctx.lineTo(cx - r * 0.16, cy + r * 0.94);
    ctx.strokePath("#FFE066", Math.max(1.2, r * 0.22), "round", "round", null);
  } else if (k === "snow" || k === "sleet") {
    ctx.fillCircle(cx - r * 0.32, cy + r * 0.60, Math.max(1.0, r * 0.15), "#E8F4FF");
    ctx.fillCircle(cx + r * 0.28, cy + r * 0.58, Math.max(1.0, r * 0.15), k === "sleet" ? "#6AD4FF" : "#E8F4FF");
  }
}

// ---------- 电视机身与天气的物理微交互（积霜薄雪 / 雷暴闪光倒影） ----------
function drawCabinetWeatherOverlay(ctx, tv, wxSum, wxObj, pal, u) {
  if (!wxObj || !wxObj.inited) return;
  const rad = Math.round(U_CLAMP(Math.min(tv.w, tv.h) * 0.044, 12 * u, 22 * u));
  const cur = wxObj.current;
  // 降雪/雨夹雪：胡桃木顶沿两侧极淡霜雪积层
  if ((wxSum.key === "snow" || wxSum.key === "sleet") && cur.precipRate > 0.15) {
    const snowA = ZeewhoUtils.clamp(cur.precipRate * (wxSum.key === "snow" ? 0.52 : 0.26), 0, 0.48);
    ctx.fillLinearGradient(
      tv.x + rad, tv.y - 1 * u, tv.w - rad * 2, 7 * u,
      0, tv.y - 1 * u, 0, tv.y + 6 * u,
      ["rgba(232, 242, 255, " + snowA.toFixed(3) + ")", "rgba(232, 242, 255, 0)"],
      null,
      3 * u
    );
  }
  // 雷暴远闪瞬间柔和扫亮木框与镀铬边沿（受限亮防眩光上限约束）
  if (wxObj.lightningBackGlow > 0.03) {
    ctx.strokeRect(tv.x, tv.y, tv.w, tv.h, rgba([212, 232, 255], wxObj.lightningBackGlow * 0.42), Math.max(1.4, 2.2 * u), rad);
  }
}

// ---------- 顶底极简状态眉栏（T2 顶栏 + 天气微标 + T3 底栏） ----------
function drawTopStatusBar(ctx, bar, data, snap, pal, channelNum, wxSum, u) {
  const cy = bar.y + bar.h * 0.52;
  const fs = Math.max(10, 12.2 * u);

  // 左：测速源 + 蓝牙/GPS 连接点
  const srcText = data.speed && data.speed.source === "vehicle"
    ? "BLE 车机"
    : (data.speed && data.speed.source === "gps" ? "GPS 测速" : "信号待机");
  const bleOk = Boolean(data.device && data.device.bleConnected);
  ctx.fillCircle(bar.x + 4 * u, cy, Math.max(2.6, 3.4 * u), bleOk ? pal.primary : (data.speed && data.speed.source === "gps" ? pal.warn : pal.textMuted));
  ctx.drawText(srcText + " · VHF CH" + (channelNum < 10 ? "0" + channelNum : channelNum), bar.x + 14 * u, cy, {
    size: fs, font: "din", weight: "semibold", align: "left", baseline: "middle", color: pal.textSecondary, skipBatteryFill: true
  });

  // 右：复古气象微标 + 时间 + 手机电量（严格位于右侧，绝不遮挡顶部兔耳天线！）
  const hhmm = (data.time && data.time.hhmm) ? String(data.time.hhmm) : "--:--";
  const pb = (data.device && isFiniteNumber(data.device.phoneBatteryPct)) ? Math.round(Number(data.device.phoneBatteryPct)) + "%" : "--%";
  const rightText = hhmm + "   手机 " + pb;
  const rightW = ctx.measureText(rightText, { size: fs, font: "din", weight: "semibold", monoDigits: true }).width;
  ctx.drawText(rightText, bar.right, cy, {
    size: fs, font: "din", weight: "semibold", align: "right", baseline: "middle", monoDigits: true, color: pal.textPrimary, skipBatteryFill: true
  });

  if (wxSum) {
    const tempStr = isFiniteNumber(wxSum.tempC) ? (Math.round(wxSum.tempC) + "°C") : "--°C";
    const wxLabel = wxSum.label + " " + tempStr;
    const wxX = bar.right - rightW - 22 * u;
    const wxCol = wxSum.isStorm ? "#FFE066" : (wxSum.isWet ? "#7CD8FF" : (wxSum.key === "snow" ? "#EAF4FF" : pal.textSecondary));
    const wxW = ctx.measureText(wxLabel, { size: fs, font: "din", weight: "semibold", monoDigits: true }).width;
    ctx.drawText(wxLabel, wxX, cy, {
      size: fs, font: "din", weight: "semibold", align: "right", baseline: "middle", monoDigits: true, color: wxCol, skipBatteryFill: true
    });
    drawWeatherMiniIcon(ctx, wxX - wxW - 11 * u, cy, Math.max(5.5, 6.8 * u), wxSum.key, wxCol);
  }
}

function drawBottomStatusBar(ctx, bar, snap, pal, u) {
  const cy = bar.y + bar.h * 0.5;
  const fs = Math.max(9.5, 11.6 * u);

  const odoStr = isFiniteNumber(snap.odometerKm) ? Math.round(snap.odometerKm) + " km" : "-- km";
  const mTempStr = isFiniteNumber(snap.motorTempC) ? Math.round(snap.motorTempC) + "°C" : "--°C";
  const bTempStr = isFiniteNumber(snap.batteryTempC) ? Math.round(snap.batteryTempC) + "°C" : "--°C";
  const vdiff = resolveVdiffStatus(snap.vdiffV);
  const vdiffStr = vdiff ? vdiff.text : "--mV";
  const vdiffCol = vdiff ? vdiff.color : pal.textMuted;

  ctx.drawText("总里程 " + odoStr, bar.x, cy, {
    size: fs, font: "din", weight: "semibold", align: "left", baseline: "middle", monoDigits: true, color: pal.textSecondary, skipBatteryFill: true
  });
  ctx.drawText("电机 " + mTempStr + "   电池 " + bTempStr, bar.x + bar.w * 0.44, cy, {
    size: fs, font: "din", weight: "semibold", align: "center", baseline: "middle", monoDigits: true, color: pal.textMuted, skipBatteryFill: true
  });
  ctx.drawText("电芯压差 " + vdiffStr, bar.right, cy, {
    size: fs, font: "din", weight: "semibold", align: "right", baseline: "middle", monoDigits: true, color: vdiffCol, skipBatteryFill: true
  });
}

// ---------- 采集并归一化每帧遥测快照 ----------
function readTelemetrySnapshot(data, settings) {
  const hw = resolveHardwareTelemetry(data);
  const modeOverride = normalizeRideMode(settings.rideMode);
  const modeKey = modeOverride || hw.modeKey || "street";
  const modeLabel = RIDE_MODE_LABELS[modeKey] || "街道";

  const hasSpeedData = data && data.speed && data.speed.source !== "none" && isFiniteNumber(data.speed.kmh);
  const rawSpeed = hasSpeedData ? Math.max(0, Number(data.speed.kmh)) : (isFiniteNumber(hw.speedKmh) ? Math.max(0, Number(hw.speedKmh)) : 0);
  const maxScaleKmh = Math.max(60, Number(data && data.speed && data.speed.maxScaleKmh) || 120);

  const soc = isFiniteNumber(hw.soc) ? Number(hw.soc) : null;
  const voltage = isFiniteNumber(hw.voltage) ? Number(hw.voltage) : null;
  const powerW = isFiniteNumber(hw.powerW) ? Number(hw.powerW) : null;
  const isRegen = powerW != null && powerW < -40;
  const isLowSoc = soc != null && soc <= 20;
  const isFault = Boolean(hw.isFault || (data && data.drive && data.drive.isFault));
  const faultText = hw.faultText || (data && data.drive && data.drive.faultText) || null;
  const isPark = hw.gear === "P";
  const isBraking = Boolean(hw.isBraking || (data && data.drive && data.drive.longitudinalG < -0.22));
  const longG = isFiniteNumber(data && data.drive && data.drive.longitudinalG) ? Number(data.drive.longitudinalG) : 0;

  const nav = data && data.nav && data.nav.active ? data.nav : null;
  const navCueKey = nav ? (nav.maneuver + ":" + Math.round((nav.turnDistanceM || 0) / 25)) : "";

  return {
    hw: hw,
    hasSpeedData: Boolean(hasSpeedData || isFiniteNumber(hw.speedKmh)),
    rawSpeed: rawSpeed,
    maxScaleKmh: maxScaleKmh,
    maxKmh: isFiniteNumber(data && data.speed && data.speed.maxKmh) ? Number(data.speed.maxKmh) : null,
    gear: hw.gear,
    modeKey: modeKey,
    modeLabel: modeLabel,
    isPark: isPark,
    isCruise: Boolean(hw.isCruise),
    isRegen: isRegen,
    isBraking: isBraking,
    isLowSoc: isLowSoc,
    isFault: isFault,
    faultText: faultText,
    boostHot: longG > 0.28 || (powerW != null && powerW > 4200),
    longG: longG,
    soc: soc,
    voltage: voltage,
    powerW: powerW,
    rangeKm: isFiniteNumber(data && data.trip && data.trip.rangeKm) ? Number(data.trip.rangeKm) : hw.rangeKm,
    odometerKm: isFiniteNumber(data && data.trip && data.trip.odometerKm) ? Number(data.trip.odometerKm) : hw.odometerKm,
    distanceKm: isFiniteNumber(data && data.trip && data.trip.distanceKm) ? Number(data.trip.distanceKm) : null,
    frontBar: isFiniteNumber(data && data.tire && data.tire.frontBar) ? Number(data.tire.frontBar) : null,
    rearBar: isFiniteNumber(data && data.tire && data.tire.rearBar) ? Number(data.tire.rearBar) : null,
    motorTempC: hw.motorTempC,
    batteryTempC: hw.batteryTempC,
    vdiffV: hw.vdiffV,
    headingDeg: isFiniteNumber(data && data.gps && data.gps.headingDeg) ? Number(data.gps.headingDeg) : null,
    nav: nav,
    navActive: Boolean(nav),
    greenLight: Boolean(nav && nav.greenLight),
    navCueKey: navCueKey
  };
}

// ============================================================================
// 物理水体摇晃引擎 + 自动撒鱼食系统 + Reynolds Boids 鱼群 + 玻璃壁试探折返
// ============================================================================
function stepWaterSlosh(state, snap, leanDeg, dt, nowSec) {
  if (!state.slosh) {
    state.slosh = {
      angle: 0,
      angVel: 0,
      baseV: 0.095,
      energy: 0.08,
      surgeU: 0,
      wavePhase: 0,
      prevSpeed: state.smoothSpeed,
      effLongG: 0,
      jolt: 0
    };
  }
  const s = state.slosh;
  const speedRatio = ZeewhoUtils.clamp(state.smoothSpeed / Math.max(60, snap.maxScaleKmh), 0, 1.2);
  const safeDt = Math.max(0.008, Math.min(0.1, dt || 0.016));
  const rawPrev = s.prevSpeed != null ? s.prevSpeed : state.smoothSpeed;
  const accelKmhS = (state.smoothSpeed - rawPrev) / safeDt;
  s.prevSpeed = state.smoothSpeed;

  // 将真实车速变化率（加/减速导数）折算为等效纵向 G，保证无 IMU 时鱼群和水体也能真实受惯性冲击！
  const derivG = ZeewhoUtils.clamp(accelKmhS / 30.0, -0.90, 0.90);
  s.effLongG = ZeewhoUtils.damp(s.effLongG || 0, derivG, 5.2, safeDt);
  const longG = ZeewhoUtils.clamp((snap.longG || 0) + s.effLongG, -1.0, 1.0);

  // 急加速/急刹冲击脉冲（驱动鱼群受惊紧群、加速摆尾、中断啄壁）
  const joltTarget = ZeewhoUtils.clamp((Math.abs(accelKmhS) - 6.0) / 36.0, 0, 1.0);
  s.jolt = joltTarget > (s.jolt || 0)
    ? ZeewhoUtils.damp(s.jolt || 0, joltTarget, 12.0, safeDt)
    : ZeewhoUtils.damp(s.jolt || 0, joltTarget, 1.65, safeDt);

  const roadJitter = speedRatio > 0.02
    ? (Math.sin(nowSec * (3.2 + speedRatio * 5.8)) * 0.022 + Math.sin(nowSec * (7.1 + speedRatio * 9.0)) * 0.012) * (0.25 + speedRatio * 1.6)
    : 0;

  // 加减速 + 压弯倾角 + 路面震动 共同驱动水面目标倾角（阻尼弹簧谐振！）
  const targetAngle = ZeewhoUtils.clamp(
    (-leanDeg * 0.0086) + (-longG * 0.21) + roadJitter,
    -0.28,
    0.28
  );
  const springRes = stepParallaxSpring(s.angle, s.angVel, targetAngle, 24.0, 2.5, safeDt);
  s.angle = ZeewhoUtils.clamp(springRes[0], -0.30, 0.30);
  s.angVel = springRes[1];

  const targetEnergy = ZeewhoUtils.clamp(
    0.05 + speedRatio * 0.42 + Math.abs(longG) * 0.65 + Math.abs(s.angVel) * 0.72 + s.jolt * 0.35 + (snap.isPark ? -0.02 : 0),
    0.04,
    1.0
  );
  s.energy = ZeewhoUtils.damp(s.energy, targetEnergy, 4.0, safeDt);
  const targetSurge = ZeewhoUtils.clamp(-s.angVel * 0.11 - longG * 0.12, -0.18, 0.18);
  s.surgeU = ZeewhoUtils.damp(s.surgeU, targetSurge, 5.2, safeDt);
  s.wavePhase += safeDt * (1.8 + s.energy * 4.2);
  return s;
}

function getWaterSurfaceV(slosh, uPos, nowSec) {
  const amp1 = 0.004 + slosh.energy * 0.026;
  const amp2 = 0.002 + slosh.energy * 0.013;
  const tilt = (uPos - 0.5) * slosh.angle;
  const w1 = Math.sin(uPos * 9.4 + slosh.wavePhase) * amp1;
  const w2 = Math.sin(uPos * 16.5 - slosh.wavePhase * 1.45 + nowSec * 1.2) * amp2;
  return ZeewhoUtils.clamp(slosh.baseV + tilt + w1 + w2, 0.032, 0.22);
}

function spawnFoodBurst(state, count, nowSec) {
  const rng = state.ecoRng || makeRng(Math.floor(nowSec * 977) + 421);
  state.ecoRng = rng;
  // 宽幅撒两小撮，让左中右鱼群各自沸腾冲刺争抢，不挤成一个死疙瘩！
  const n = count || (10 + Math.floor(rng() * 4));
  const c1 = 0.22 + rng() * 0.24;
  const c2 = 0.58 + rng() * 0.24;
  for (let i = 0; i < n; i++) {
    const baseC = (i % 2 === 0) ? c1 : c2;
    const uPos = ZeewhoUtils.clamp(baseC + (rng() - 0.5) * 0.20, 0.10, 0.90);
    const surfV = getWaterSurfaceV(state.slosh, uPos, nowSec);
    state.pellets.push({
      u: uPos,
      v: surfV - 0.014 - rng() * 0.036,
      z: (rng() - 0.5) * 0.56,
      vu: (rng() - 0.5) * 0.024,
      vv: 0.052 + rng() * 0.024,
      r: 3.1 + rng() * 1.8,
      state: "falling",
      floatTimer: 2.2 + rng() * 1.8,
      settleTimer: 0,
      phase: rng() * Math.PI * 2,
      colorKind: i % 3
    });
  }
}

function pushRipple(state, uPos, vPos, maxR, isWall, tint) {
  if (state.ripples.length > 24) state.ripples.shift();
  state.ripples.push({
    u: uPos,
    v: vPos,
    r: 0.004,
    maxR: maxR || 0.045,
    alpha: isWall ? 0.72 : 0.65,
    isWall: Boolean(isWall),
    tint: tint || "rgba(232, 246, 255, 1)"
  });
}

function pushMiniBubble(state, uPos, vPos, z, r) {
  if (state.ecoBubbles.length > 22) state.ecoBubbles.shift();
  state.ecoBubbles.push({
    u: uPos,
    v: vPos,
    z: z,
    r: r || 2.1,
    vy: 0.085 + (r || 2) * 0.018,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.92
  });
}

function stepFeedingSystem(state, dt, nowSec, enabled, isPark) {
  if (!state.pellets) state.pellets = [];
  if (!state.ripples) state.ripples = [];
  if (!state.ecoBubbles) state.ecoBubbles = [];
  if (state.feedTimer == null) state.feedTimer = 0.85; // 约 0.85s 撒第一次鱼食（开屏不久就有鱼群争抢！）

  if (enabled) {
    state.feedTimer -= dt;
    if (state.feedTimer <= 0 && state.pellets.length < 4) {
      spawnFoodBurst(state, isPark ? 7 : 10, nowSec);
      const rng = state.ecoRng || makeRng(2026);
      state.ecoRng = rng;
      state.feedTimer = 11.5 + rng() * 7.0;
    }
  }

  const slosh = state.slosh;
  for (let i = state.pellets.length - 1; i >= 0; i--) {
    const p = state.pellets[i];
    const surfV = getWaterSurfaceV(slosh, p.u, nowSec);
    if (p.state === "falling") {
      p.v += p.vv * dt;
      p.u += p.vu * dt;
      if (p.v >= surfV) {
        p.v = surfV;
        p.state = "floating";
        pushRipple(state, p.u, surfV, 0.036, false, "rgba(255, 244, 214, 1)");
        pushMiniBubble(state, p.u, surfV + 0.008, p.z, 1.8);
      }
    } else if (p.state === "floating") {
      p.floatTimer -= dt;
      p.u = ZeewhoUtils.clamp(p.u + (slosh.surgeU * 0.45 + Math.sin(nowSec * 2.1 + p.phase) * 0.008) * dt, 0.07, 0.93);
      p.v = surfV + Math.sin(nowSec * 4.0 + p.phase) * 0.003;
      if (p.floatTimer <= 0) {
        p.state = "sinking";
        p.vv = 0.036 + (p.r * 0.005);
      }
    } else if (p.state === "sinking") {
      p.u = ZeewhoUtils.clamp(p.u + (slosh.surgeU * 0.30 + Math.sin(nowSec * 3.1 + p.phase) * 0.014) * dt, 0.07, 0.93);
      p.v += p.vv * dt;
      if (p.v >= 0.865) {
        p.v = 0.865;
        p.state = "settled";
        p.settleTimer = 4.2;
      }
    } else if (p.state === "settled") {
      p.settleTimer -= dt;
      if (p.settleTimer <= 0) {
        state.pellets.splice(i, 1);
      }
    }
  }

  for (let i = state.ripples.length - 1; i >= 0; i--) {
    const rp = state.ripples[i];
    rp.r += (rp.isWall ? 0.048 : 0.056) * dt;
    rp.alpha = Math.max(0, 1 - rp.r / rp.maxR) * (rp.isWall ? 0.72 : 0.60);
    if (rp.r >= rp.maxR) state.ripples.splice(i, 1);
  }

  for (let i = state.ecoBubbles.length - 1; i >= 0; i--) {
    const eb = state.ecoBubbles[i];
    const surfV = getWaterSurfaceV(slosh, eb.u, nowSec);
    eb.v -= eb.vy * dt;
    eb.u += (Math.sin(nowSec * 5.0 + eb.phase) * 0.014 + slosh.surgeU * 0.25) * dt;
    eb.alpha = Math.max(0, eb.alpha - dt * 0.24);
    if (eb.v <= surfV || eb.alpha <= 0.04) {
      state.ecoBubbles.splice(i, 1);
    }
  }
}

// ---------- Reynolds Boids 鱼群 + 玻璃碰壁试探折返 + 抢食 AI（严格留在屏幕内！） ----------
function stepBoidsSchool(state, crt, snap, dt, nowSec, flowMult, para, ds) {
  const fishArr = state.fish;
  const pellets = state.pellets || [];
  const slosh = state.slosh;
  const list = [];
  const rng = state.ecoRng || makeRng(19680922);
  state.ecoRng = rng;

  // 每条鱼计算安全边距（保证鱼头 + 尾鳍 100% 不越出 CRT 玻璃内腔！）
  for (let i = 0; i < fishArr.length; i++) {
    const f = fishArr[i];
    const scaleEst = ZeewhoUtils.clamp(0.78 + (f.z + 0.5) * 0.30, 0.68, 1.15);
    const halfLenPx = 28 * (crt.w / 660) * f.size * scaleEst;
    const marginU = ZeewhoUtils.clamp(halfLenPx / Math.max(120, crt.w) + 0.018, 0.055, 0.145);
    const marginBotV = 0.855;

    f.probeCooldown = Math.max(0, f.probeCooldown - dt);
    f.happyTimer = Math.max(0, f.happyTimer - dt);

    // 1) 寻找视野内最近的活跃鱼食
    let targetFoodIdx = -1;
    let bestFoodDistSq = 99;
    for (let p = 0; p < pellets.length; p++) {
      const pel = pellets[p];
      if (pel.v < 0.04) continue;
      const du = pel.u - f.u;
      const dv = pel.v - f.v;
      const dSq = du * du + dv * dv * 1.4;
      if (dSq < bestFoodDistSq) {
        bestFoodDistSq = dSq;
        targetFoodIdx = p;
      }
    }

    const jolt = slosh.jolt || 0;
    let ax = 0;
    let ay = 0;
    let az = 0;
    let desiredMaxSpd = f.maxSpd * ZeewhoUtils.clamp(0.68 + flowMult * 0.32 + jolt * 0.85, 0.55, 2.05);

    // 2) Boids 核心三力：分离（全鱼防拥挤）+ 对齐/凝聚（严格按同小队生效，自然散成灵动多群！）
    let sepX = 0, sepY = 0, sepZ = 0, sepCnt = 0;
    let aliX = 0, aliY = 0, aliZ = 0, aliW = 0;
    let cohX = 0, cohY = 0, cohZ = 0, cohW = 0;

    for (let j = 0; j < fishArr.length; j++) {
      if (i === j) continue;
      const o = fishArr[j];
      const du = o.u - f.u;
      const dv = o.v - f.v;
      const dz = (o.z - f.z) * 0.22;
      const dSq = du * du + dv * dv * 1.50 + dz * dz;
      if (dSq > 0.075 || dSq < 0.00001) continue;
      const d = Math.sqrt(dSq);
      const sameSchool = o.schoolId === f.schoolId;

      if (d < 0.115) {
        const push = (0.115 - d) / 0.115;
        const sepMul = sameSchool ? 0.95 : 1.35; // 异群保持更大呼吸间距，拒绝全挤一团！
        sepX -= (du / d) * push * sepMul;
        sepY -= (dv / d) * push * sepMul;
        sepZ -= (dz / d) * push * 0.45;
        sepCnt++;
      }
      if (sameSchool && d < 0.26) {
        aliX += o.vu;
        aliY += o.vv;
        aliZ += o.vz;
        aliW += 1.0;
        cohX += o.u;
        cohY += o.v;
        cohZ += o.z;
        cohW += 1.0;
      }
    }

    if (sepCnt > 0) {
      ax += (sepX / sepCnt) * 0.82;
      ay += (sepY / sepCnt) * 0.56;
      az += (sepZ / sepCnt) * 0.36;
    }
    if (aliW > 0) {
      const panicAlign = 1 + jolt * 0.85;
      ax += (aliX / aliW - f.vu) * 1.05 * panicAlign;
      ay += (aliY / aliW - f.vv) * 0.90 * panicAlign;
      az += (aliZ / aliW - f.vz) * 0.50;
    }
    if (cohW > 0) {
      const panicCoh = 1 + jolt * 1.15;
      ax += (cohX / cohW - f.u) * 0.44 * panicCoh;
      ay += (cohY / cohW - f.v) * 0.32 * panicCoh;
      az += (cohZ / cohW - f.z) * 0.22;
    }

    // 3) 争抢鱼食优先级高于自由巡游！
    if (targetFoodIdx >= 0) {
      const pel = pellets[targetFoodIdx];
      // 鱼食出现立即结束碰壁停顿，兴冲冲扑向食物！
      if (f.wallState === "probe") f.wallState = "cruise";
      const du = pel.u - f.u;
      const dv = pel.v - f.v;
      const dz = pel.z - f.z;
      const dist = Math.sqrt(du * du + dv * dv * 1.2 + 0.0001);
      desiredMaxSpd = f.maxSpd * 1.85; // 抢食爆发冲刺！
      ax += (du / dist) * 0.92;
      ay += (dv / dist) * 0.78;
      az += dz * 0.55;
      f.seekBoost = ZeewhoUtils.damp(f.seekBoost, 1.0, 6.0, dt);

      // 嘴尖距离判定：吞食一口！
      const noseU = f.u + Math.cos(f.heading) * (marginU * 0.56);
      const noseV = f.v + Math.sin(f.heading) * (marginU * 0.62);
      const ndu = pel.u - noseU;
      const ndv = pel.v - noseV;
      if (ndu * ndu + ndv * ndv < 0.00145 || dist < 0.038) {
        pellets.splice(targetFoodIdx, 1);
        pushRipple(state, pel.u, pel.v, 0.032, false, "rgba(255, 240, 198, 1)");
        pushMiniBubble(state, noseU, noseV, f.z, 2.0);
        f.happyTimer = 0.55;
        // 吃到后轻轻得意甩尾微弹
        f.vu *= 0.68;
        f.vv -= 0.035;
      }
    } else {
      f.seekBoost = ZeewhoUtils.damp(f.seekBoost, 0.0, 4.0, dt);
      // 定期主动换向探索，避免整缸鱼一直往同一边傻游！
      f.dirFlipTimer = (f.dirFlipTimer != null ? f.dirFlipTimer : 4.0) - dt;
      if (f.dirFlipTimer <= 0) {
        f.cruiseDir = -f.cruiseDir;
        f.dirFlipTimer = 4.0 + rng() * 6.5;
        f.wanderAng = (f.cruiseDir > 0 ? 0 : Math.PI) + (rng() - 0.5) * 0.55;
      }
      // 物种生态水位/领地缓慢漂移偏好 + 自主方向探索
      f.wanderAng += (rng() - 0.5) * 1.9 * dt;
      const homeDriftU = ((f.prefU != null ? f.prefU : 0.5) + Math.sin(nowSec * 0.18 + f.schoolId * 1.9) * 0.24) - f.u;
      ax += f.cruiseDir * 0.065 + Math.cos(f.wanderAng) * 0.065 + homeDriftU * 0.22;
      ay += Math.sin(f.wanderAng) * 0.045 + (f.prefV - f.v) * 0.45;
      az += Math.sin(nowSec * 0.45 + i * 1.7) * 0.06 - f.z * 0.14;
    }

    // 4) 玻璃壁碰壁试探 & 折返状态机（王牌神仙高耸背鳍额外留出水面余量！）
    const surfV = getWaterSurfaceV(slosh, f.u, nowSec);
    const finExtraV = f.species === "ace" ? 0.055 : (f.species === "redcap" ? 0.032 : (f.species === "paradise" ? 0.024 : 0.0));
    const minTopV = surfV + 0.048 + finExtraV;
    const hitLeft = f.u <= marginU + 0.028;
    const hitRight = f.u >= 1.0 - marginU - 0.028;
    const hitTop = f.v <= minTopV + 0.026;
    const hitBot = f.v >= marginBotV - 0.028;

    if (f.wallState === "probe") {
      f.probeTimer -= dt;
      // 急加减速晃动较大时，鱼立刻中断啄壁、受惊游回水中央！
      if (jolt > 0.26) {
        f.wallState = "turn";
        f.turnTimer = 0.55;
        f.probeCooldown = 2.0 + rng() * 3.0;
        const kickDir = f.probeWall === "left" ? 1 : (f.probeWall === "right" ? -1 : (0.5 >= f.u ? 1 : -1));
        f.vu = kickDir * f.maxSpd * (1.05 + jolt * 0.55);
        f.cruiseDir = kickDir;
        f.vv = (0.48 - f.v) * 0.28;
      }
      // 停顿在玻璃内壁前轻轻悬停点啄，绝不穿出边框！
      f.vu *= Math.exp(-5.5 * dt);
      f.vv *= Math.exp(-5.5 * dt);
      const peckWave = Math.sin(f.probeTimer * 10.5);
      // 轻啄 1–2 次产生极精致玻璃涟漪和微泡
      const peckStep = Math.floor(f.probeTimer * 2.2);
      if (peckStep !== f.probePeckIdx) {
        f.probePeckIdx = peckStep;
        if (f.probeWall === "left") {
          pushRipple(state, marginU * 0.42, f.v, 0.036, true, "rgba(224, 244, 255, 1)");
          pushMiniBubble(state, marginU * 0.56, f.v - 0.01, f.z, 1.7);
        } else if (f.probeWall === "right") {
          pushRipple(state, 1.0 - marginU * 0.42, f.v, 0.036, true, "rgba(224, 244, 255, 1)");
          pushMiniBubble(state, 1.0 - marginU * 0.56, f.v - 0.01, f.z, 1.7);
        } else if (f.probeWall === "top") {
          pushRipple(state, f.u, surfV + 0.008, 0.034, true, "rgba(232, 248, 255, 1)");
          pushMiniBubble(state, f.u, surfV + 0.016, f.z, 1.8);
        }
      }
      // 身体微抬/微点模拟鱼在好奇嗅探玻璃（直接驱动平滑 facing 与真实角度 pitchDeg！）
      const nudge = Math.max(0, peckWave) * 0.004;
      if (f.probeWall === "left") {
        f.u = marginU + 0.004 - nudge * 0.4;
        f.facing = ZeewhoUtils.damp(f.facing, -1, 10.0, dt);
        f.pitchDeg = ZeewhoUtils.damp(f.pitchDeg, peckWave * 16, 10.0, dt);
        f.heading = Math.PI;
      } else if (f.probeWall === "right") {
        f.u = 1.0 - marginU - 0.004 + nudge * 0.4;
        f.facing = ZeewhoUtils.damp(f.facing, 1, 10.0, dt);
        f.pitchDeg = ZeewhoUtils.damp(f.pitchDeg, peckWave * 16, 10.0, dt);
        f.heading = 0;
      } else if (f.probeWall === "top") {
        f.v = minTopV + 0.004 - nudge * 0.4;
        f.pitchDeg = ZeewhoUtils.damp(f.pitchDeg, -38 + peckWave * 12, 10.0, dt);
      } else {
        f.v = marginBotV - 0.004;
        f.pitchDeg = ZeewhoUtils.damp(f.pitchDeg, 32 + peckWave * 12, 10.0, dt);
      }

      if (f.probeTimer <= 0) {
        // 试探结束：优雅甩尾折返回鱼缸中央！
        f.wallState = "turn";
        f.turnTimer = 0.72;
        f.probeCooldown = 4.2 + rng() * 6.0;
        const turnSpd = f.maxSpd * 0.92;
        if (f.probeWall === "left") {
          f.vu = turnSpd;
          f.cruiseDir = 1;
          f.vv = (0.45 - f.v) * 0.16 + (rng() - 0.5) * 0.05;
        } else if (f.probeWall === "right") {
          f.vu = -turnSpd;
          f.cruiseDir = -1;
          f.vv = (0.45 - f.v) * 0.16 + (rng() - 0.5) * 0.05;
        } else if (f.probeWall === "top") {
          f.vv = turnSpd * 0.62;
          f.cruiseDir = 0.5 - f.u >= 0 ? 1 : -1;
          f.vu = f.cruiseDir * turnSpd * 0.65;
        } else {
          f.vv = -turnSpd * 0.55;
          f.cruiseDir = 0.5 - f.u >= 0 ? 1 : -1;
          f.vu = f.cruiseDir * turnSpd * 0.62;
        }
        pushMiniBubble(state, f.u, f.v, f.z, 1.5);
      }
    } else {
      // 软避障边界力（让大部分鱼接近玻璃时自然拐弯）
      if (hitLeft) { ax += 0.62; f.cruiseDir = 1; }
      if (hitRight) { ax -= 0.62; f.cruiseDir = -1; }
      if (hitTop) ay += 0.68;
      if (hitBot) ay -= 0.62;

      // 叠加真实水流惯性推力与倾斜波浪涌动（加速向后涌、刹车向前冲，左右跟随水面升降！）
      const waveHeave = slosh.angVel * (f.u - 0.5) * 0.55 + Math.cos(f.u * 9.4 + slosh.wavePhase) * slosh.energy * 0.08;
      ax += slosh.surgeU * 2.05;
      ay += waveHeave;

      f.vu += ax * dt;
      f.vv += ay * dt;
      f.vz += az * dt;

      // 速度限幅
      const spd = Math.sqrt(f.vu * f.vu + f.vv * f.vv);
      const minSpd = 0.045;
      if (spd > desiredMaxSpd) {
        f.vu = (f.vu / spd) * desiredMaxSpd;
        f.vv = (f.vv / spd) * desiredMaxSpd;
      } else if (spd < minSpd && spd > 0.0001) {
        f.vu = (f.vu / spd) * minSpd;
        f.vv = (f.vv / spd) * minSpd;
      }
      f.vz = ZeewhoUtils.clamp(f.vz, -0.18, 0.18);

      // 叠加随整个水团同步产生的柔和惯性漂移（与气泡同频响应，鱼体仍朝前游不倒车！）
      f.u += (f.vu + slosh.surgeU * 0.42) * dt;
      f.v += (f.vv + slosh.angVel * (f.u - 0.5) * 0.24) * dt;
      f.z = ZeewhoUtils.clamp(f.z + f.vz * dt, -0.45, 0.62);

      if (f.turnTimer > 0) {
        f.turnTimer -= dt;
        if (f.turnTimer <= 0) f.wallState = "cruise";
      }

      // 真正碰到四壁边缘时：试探停顿 vs 柔和反弹！
      if (f.u <= marginU) {
        f.u = marginU;
        if (f.probeCooldown <= 0 && targetFoodIdx < 0 && f.wallState === "cruise") {
          f.wallState = "probe"; f.probeWall = "left"; f.probeTimer = 0.85 + rng() * 0.55; f.probePeckIdx = -1;
          pushRipple(state, marginU * 0.44, f.v, 0.036, true, "rgba(224, 244, 255, 1)");
        } else {
          f.vu = Math.abs(f.vu) * 0.72 + 0.04;
          f.cruiseDir = 1;
        }
      } else if (f.u >= 1.0 - marginU) {
        f.u = 1.0 - marginU;
        if (f.probeCooldown <= 0 && targetFoodIdx < 0 && f.wallState === "cruise") {
          f.wallState = "probe"; f.probeWall = "right"; f.probeTimer = 0.85 + rng() * 0.55; f.probePeckIdx = -1;
          pushRipple(state, 1.0 - marginU * 0.44, f.v, 0.036, true, "rgba(224, 244, 255, 1)");
        } else {
          f.vu = -Math.abs(f.vu) * 0.72 - 0.04;
          f.cruiseDir = -1;
        }
      }

      const localSurf = getWaterSurfaceV(slosh, f.u, nowSec);
      const localTop = localSurf + 0.048 + finExtraV;
      if (f.v <= localTop) {
        f.v = localTop;
        if (f.probeCooldown <= 0 && targetFoodIdx < 0 && f.wallState === "cruise") {
          f.wallState = "probe"; f.probeWall = "top"; f.probeTimer = 0.70 + rng() * 0.45; f.probePeckIdx = -1;
          pushRipple(state, f.u, localSurf + 0.006, 0.034, true, "rgba(232, 248, 255, 1)");
        } else {
          f.vv = Math.abs(f.vv) * 0.65 + 0.025;
        }
      } else if (f.v >= marginBotV) {
        f.v = marginBotV;
        f.vv = -Math.abs(f.vv) * 0.65 - 0.02;
      }

      // 真实平滑 3D 转身 facing + 抬头/俯冲角度 pitchDeg（彻底修复弧度/角度错位与平移后退！）
      const targetFacing = f.vu >= 0.008 ? 1 : (f.vu <= -0.008 ? -1 : (f.facing >= 0 ? 1 : -1));
      f.facing = ZeewhoUtils.damp(f.facing != null ? f.facing : targetFacing, targetFacing, 8.8, dt);
      const targetPitchDeg = ZeewhoUtils.clamp(Math.atan2(f.vv, Math.max(0.03, Math.abs(f.vu))) * TV_RAD + slosh.angle * 34 * (targetFacing), -46, 46);
      f.pitchDeg = ZeewhoUtils.damp(f.pitchDeg || 0, targetPitchDeg, 9.2, dt);
      f.heading = Math.atan2(f.vv, Math.abs(f.vu) < 0.002 ? (targetFacing * 0.002) : f.vu);
    }

    // 摆尾频率实时耦合鱼的瞬时速度、抢食亢奋度与急加减速受惊响应！
    const instSpd = Math.sqrt(f.vu * f.vu + f.vv * f.vv);
    const tailRate = (f.wallState === "probe" ? 3.2 : (3.0 + instSpd * 34.0)) + f.seekBoost * 5.2 + (f.happyTimer > 0 ? 4.5 : 0) + jolt * 7.2;
    f.tailPhase += dt * tailRate;

    const pScale = ZeewhoUtils.clamp(0.76 + (f.z + 0.5) * 0.32, 0.68, 1.18);
    // 严格约束视差偏移与水团惯性横移后的最终屏幕坐标也在 CRT 内！
    const waterShiftX = crt.w * slosh.surgeU * (0.20 + (f.z + 0.5) * 0.10);
    const waterShiftY = crt.h * (f.u - 0.5) * slosh.angle * 0.16;
    const rawPx = crt.x + crt.w * f.u + waterShiftX + para.paraX * 12 * f.z * ds * (crt.w / 620);
    const rawPy = crt.y + crt.h * f.v + waterShiftY + para.paraY * 7 * f.z * ds * (crt.h / 450);
    const px = ZeewhoUtils.clamp(rawPx, crt.x + halfLenPx * 0.85, crt.right - halfLenPx * 0.85);
    const py = ZeewhoUtils.clamp(rawPy, crt.y + crt.h * (surfV + 0.040 + finExtraV), crt.bottom - crt.h * 0.11);

    list.push({
      fish: f,
      instanceId: f.id,
      semanticClass: f.wallState === "probe" ? "probe_fish" : ("fish_" + f.species),
      x: px,
      y: py,
      z: f.z,
      scale: pScale,
      heading: f.heading,
      facing: f.facing,
      pitchDeg: f.pitchDeg,
      tailPhase: f.tailPhase,
      isPopActor: false
    });
  }
  return list;
}

// ---------- 绘制真实摇晃顶部水面 + 空气腔 + 浪花白光 + 折射弯月面 ----------
function drawWaterSurface(ctx, crt, slosh, pal, nowSec, u) {
  const segs = 18;
  const pts = [];
  for (let i = 0; i <= segs; i++) {
    const up = i / segs;
    const vp = getWaterSurfaceV(slosh, up, nowSec);
    pts.push([crt.x + crt.w * up, crt.y + crt.h * vp]);
  }

  // 顶部空气腔微暗阴影（让鱼缸真的有“上方留空气、下面晃清水”的物理体积！）
  ctx.beginPath();
  ctx.moveTo(crt.x - 10, crt.y - 10);
  ctx.lineTo(crt.right + 10, crt.y - 10);
  ctx.lineTo(pts[segs][0] + 10, pts[segs][1]);
  for (let i = segs - 1; i >= 0; i--) {
    const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
    const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
    ctx.quadTo(pts[i + 1][0], pts[i + 1][1], mx, my);
  }
  ctx.lineTo(pts[0][0] - 10, pts[0][1]);
  ctx.closePath();
  ctx.fillPath("rgba(4, 6, 9, 0.44)");

  // 水面下全反射弯月面柔光带（Meniscus Bright Band）
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < segs; i++) {
    ctx.quadTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) * 0.5, (pts[i][1] + pts[i + 1][1]) * 0.5);
  }
  ctx.lineTo(pts[segs][0], pts[segs][1]);
  ctx.lineTo(pts[segs][0], pts[segs][1] + 9 * u);
  for (let i = segs - 1; i >= 1; i--) {
    ctx.lineTo(pts[i][0], pts[i][1] + 9 * u);
  }
  ctx.lineTo(pts[0][0], pts[0][1] + 9 * u);
  ctx.closePath();
  ctx.fillPath(rgba(pal.accentRgb, pal.isMonoFish ? 0.14 : (0.12 + slosh.energy * 0.10)));

  // 波峰银白水光边缘线
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < segs; i++) {
    ctx.quadTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) * 0.5, (pts[i][1] + pts[i + 1][1]) * 0.5);
  }
  ctx.lineTo(pts[segs][0], pts[segs][1]);
  ctx.strokePath("rgba(236, 248, 255, " + (0.34 + slosh.energy * 0.28).toFixed(2) + ")", Math.max(1.4, 2.2 * u), "round", "round", null);

  // 高速剧烈晃动时水面泛起细碎白色浪沫点
  if (slosh.energy > 0.30) {
    const foamAlpha = ZeewhoUtils.clamp((slosh.energy - 0.30) * 0.85, 0, 0.58);
    for (let i = 1; i < segs; i += 2) {
      if (Math.sin(nowSec * 9.0 + i * 2.1) > 0.15) {
        ctx.fillCircle(pts[i][0], pts[i][1] - 1.5 * u, (1.1 + slosh.energy * 1.4) * u, "rgba(244, 250, 255, " + foamAlpha.toFixed(2) + ")");
      }
    }
  }
}

// ---------- 绘制鱼食颗粒、碰壁试探涟漪与进食微泡 ----------
function drawPelletsAndRipples(ctx, crt, state, pal, u) {
  const pellets = state.pellets || [];
  for (let i = 0; i < pellets.length; i++) {
    const p = pellets[i];
    const px = crt.x + crt.w * p.u;
    const py = crt.y + crt.h * p.v;
    const pr = Math.max(2.1, p.r * u * (0.85 + (p.z + 0.5) * 0.25));
    const col = pal.isMonoFish
      ? (p.colorKind === 0 ? "#E6EBF0" : "#B8C0C8")
      : (p.colorKind === 0 ? "#FF9E44" : (p.colorKind === 1 ? "#E86F3A" : "#FFD269"));
    ctx.fillCircle(px, py, pr + 2.2 * u, pal.isMonoFish ? "rgba(255,255,255,0.12)" : "rgba(255, 178, 72, 0.24)");
    ctx.fillCircle(px, py, pr, col);
    ctx.fillCircle(px - pr * 0.3, py - pr * 0.3, pr * 0.32, "rgba(255,255,255,0.85)");
  }

  const ripples = state.ripples || [];
  for (let i = 0; i < ripples.length; i++) {
    const rp = ripples[i];
    const rx = crt.x + crt.w * rp.u;
    const ry = crt.y + crt.h * rp.v;
    const rr = rp.r * Math.min(crt.w, crt.h);
    ctx.save();
    ctx.setAlpha(rp.alpha);
    ctx.translate(rx, ry);
    if (rp.isWall) ctx.scale(0.45, 1.0); // 碰壁玻璃波纹呈现贴壁椭圆感！
    else ctx.scale(1.25, 0.38);          // 水面落食波纹呈现水平椭圆透视！
    ctx.strokeCircle(0, 0, rr, rp.tint, Math.max(0.9, 1.3 * u));
    ctx.restore();
  }

  const ebList = state.ecoBubbles || [];
  for (let i = 0; i < ebList.length; i++) {
    const eb = ebList[i];
    ctx.save();
    ctx.setAlpha(eb.alpha);
    drawBubble(ctx, crt.x + crt.w * eb.u, crt.y + crt.h * eb.v, eb.r, pal, false, u);
    ctx.restore();
  }
}

// ---------- 实拍照片级 1984 国产银灰电视外壳精确叠加机械表盘与活体数显 ----------
function drawPhotoTvControls(ctx, tv, snap, pal, state, opts, u) {
  const tw = tv.w, th = tv.h;
  const maxScale = Math.max(60, Number(snap.maxScaleKmh) || 120);
  const speed = Math.max(0, state.smoothSpeed || 0);
  const ratio = ZeewhoUtils.clamp(speed / maxScale, 0, 1);
  const detentJitter = (state.switchFlash || 0) * Math.sin((opts.nowSec || 0) * 65) * 2.2;
  const startDeg = 135;
  const sweepDeg = 270;
  const needleDeg = startDeg + sweepDeg * ratio + detentJitter;

  // 1) 右上角圆形凹槽：VHF 1–12 换台车速大旋钮（精确吻合照片凹座 cx=0.904, cy=0.166！）
  const kcx = tv.x + tw * 0.904;
  const kcy = tv.y + th * 0.166;
  const kr = Math.min(tw, th) * 0.082;

  // 外围半透明刻度环（保留照片原始银灰质感穿透！）
  ctx.fillCircle(kcx, kcy, kr * 1.18, "rgba(10, 10, 12, 0.42)");
  ctx.drawArc(kcx, kcy, kr * 1.06, startDeg, startDeg + sweepDeg, "rgba(255, 255, 255, 0.24)", Math.max(2.2, kr * 0.09), "round");
  ctx.drawArc(kcx, kcy, kr * 1.06, startDeg + sweepDeg * 0.76, startDeg + sweepDeg, "rgba(255, 61, 94, 0.85)", Math.max(2.4, kr * 0.095), "round");
  if (ratio > 0.01) {
    ctx.drawArc(kcx, kcy, kr * 1.06, startDeg, startDeg + sweepDeg * ratio, ratio > 0.76 ? pal.danger : pal.primary, Math.max(2.6, kr * 0.105), "round");
  }
  // 随车速旋转的实体深胶木一字指拨条 + 香槟金中心盖
  ctx.save();
  ctx.translate(kcx, kcy);
  ctx.rotate(needleDeg + 90);
  const bw = kr * 0.38;
  const bh = kr * 1.62;
  ctx.fillRect(-bw * 0.5 + 1.8 * u, -bh * 0.5 + 2.2 * u, bw, bh, "rgba(0,0,0,0.62)", bw * 0.4);
  ctx.fillLinearGradient(-bw * 0.5, -bh * 0.5, bw, bh, -bw * 0.5, 0, bw * 0.5, 0, ["#484B50", "#1E2024", "#0C0D0F"], [0, 0.46, 1], bw * 0.4);
  ctx.strokeRect(-bw * 0.5, -bh * 0.5, bw, bh, pal.chromeLight, 0.8, bw * 0.4);
  ctx.fillRect(-bw * 0.22, -bh * 0.46, bw * 0.44, bh * 0.26, ratio > 0.76 ? pal.danger : pal.primary, bw * 0.18);
  ctx.restore();
  ctx.fillCircle(kcx, kcy, kr * 0.28, pal.chromeMid);
  ctx.strokeCircle(kcx, kcy, kr * 0.28, pal.chromeLight, 0.8);
  ctx.fillCircle(kcx - kr * 0.06, kcy - kr * 0.06, kr * 0.11, "#FFF5DC");

  // 2) 大旋钮正下方照片黑色水平长槽：滚轮机械车速窗口（C04 | 46 | D）
  const sx = tv.x + tw * 0.844;
  const sy = tv.y + th * 0.252;
  const sw = tw * 0.116;
  const sh = th * 0.048;
  ctx.fillRect(sx, sy, sw, sh, "rgba(6, 7, 9, 0.90)", 2.5 * u);
  ctx.strokeRect(sx, sy, sw, sh, pal.chromeMid, 0.9, 2.5 * u);
  const intSpd = Math.floor(speed);
  const chStr = "C" + (opts.channelNum < 10 ? "0" + opts.channelNum : String(opts.channelNum));
  const rollFs = Math.max(10, Math.min(18, sh * 0.72));
  const sFs = Math.max(7.2, Math.min(10, sh * 0.40));
  ctx.drawText(chStr, sx + 4 * u, sy + sh * 0.53, { size: sFs, font: "din", weight: "bold", align: "left", baseline: "middle", monoDigits: true, color: pal.accent, skipBatteryFill: true });
  ctx.drawText(snap.hasSpeedData ? String(intSpd) : "--", sx + sw * 0.50, sy + sh * 0.53, { size: rollFs, font: "din", weight: "heavy", align: "center", baseline: "middle", monoDigits: true, color: pal.textPrimary, skipBatteryFill: true });
  const gearStr = snap.gear || "--";
  const gCol = gearStr === "P" ? pal.warn : (gearStr === "R" ? pal.danger : (gearStr === "D" ? pal.primary : pal.textMuted));
  ctx.drawText(gearStr, sx + sw - 5 * u, sy + sh * 0.53, { size: Math.max(8, sFs * 1.15), font: "din", weight: "heavy", align: "right", baseline: "middle", color: gCol, skipBatteryFill: true });

  // 3) 黑槽下方圆角银灰凹面：紧凑清晰实时功率（严丝合缝落在凹面内！）
  const bx = tv.x + tw * 0.844;
  const by = tv.y + th * 0.314;
  const bw2 = tw * 0.120;
  const bh2 = th * 0.106;
  ctx.fillRect(bx, by, bw2, bh2, "rgba(10, 11, 13, 0.74)", 5 * u);
  ctx.strokeRect(bx, by, bw2, bh2, "rgba(232, 214, 180, 0.30)", 0.9, 5 * u);
  const pParts = formatPowerParts(snap.powerW, opts.powerUnit, { autoKwThresholdW: 10000, kwDecimals: 1 });
  const isRegen = snap.isRegen;
  const pCol = isRegen ? pal.regen : ((snap.powerW || 0) > 4200 ? pal.danger : pal.textPrimary);
  ctx.drawText(isRegen ? "回充功率" : "实时功率", bx + bw2 * 0.5, by + bh2 * 0.25, { size: Math.max(7.2, Math.min(9.6, bh2 * 0.20)), font: "din", weight: "semibold", align: "center", baseline: "middle", color: isRegen ? pal.regen : pal.textMuted, skipBatteryFill: true });
  ctx.drawText(pParts.full, bx + bw2 * 0.5, by + bh2 * 0.55, { size: Math.max(9.5, Math.min(13.5, bw2 * 0.19)), font: "din", weight: "heavy", align: "center", baseline: "middle", monoDigits: true, color: pCol, skipBatteryFill: true });
  // 迷你双向滑条
  const barY = by + bh2 * 0.80;
  const barH = Math.max(4, 5.2 * u);
  const barX = bx + 5 * u;
  const barW = bw2 - 10 * u;
  const midX = barX + barW * 0.34;
  ctx.fillRect(barX, barY - barH * 0.5, barW, barH, "rgba(0,0,0,0.8)", barH * 0.5);
  const pw = Number(snap.powerW) || 0;
  if (pw < -20) {
    const fw = (midX - barX) * ZeewhoUtils.clamp(Math.abs(pw) / 2500, 0, 1);
    ctx.fillRect(midX - fw, barY - barH * 0.5, fw, barH, pal.regen, barH * 0.5);
  } else if (pw > 20) {
    const fw = (barX + barW - midX) * ZeewhoUtils.clamp(pw / 6000, 0, 1);
    ctx.fillRect(midX, barY - barH * 0.5, fw, barH, pw > 4200 ? pal.danger : pal.primary, barH * 0.5);
  }
  ctx.drawLine(midX, barY - barH * 0.75, midX, barY + barH * 0.75, pal.chromeLight, 1.0);

  // 4) 下方宽大圆孔矩阵喇叭网上：精致暗曜石电子数显副铭牌（避开左侧竖槽，完整贴在右侧喇叭网上！）
  const px = tv.x + tw * 0.831;
  const py = tv.y + th * 0.506;
  const pw2 = tw * 0.146;
  const ph2 = th * (opts.showTirePressure ? 0.344 : 0.220);
  ctx.fillRect(px, py, pw2, ph2, "rgba(10, 11, 13, 0.86)", 6 * u);
  ctx.strokeRect(px, py, pw2, ph2, pal.chromeMid, 1.0, 6 * u);

  const soc = isFiniteNumber(snap.soc) ? ZeewhoUtils.clamp(Number(snap.soc), 0, 100) : null;
  const socCol = soc == null ? pal.textMuted : (soc <= 15 ? pal.danger : (soc <= 30 ? pal.warn : (pal.isMonoFish ? "#E8EEF2" : "#34EE8E")));
  const rangeStr = isFiniteNumber(snap.rangeKm) ? Math.round(snap.rangeKm) + " km" : "-- km";
  const voltStr = isFiniteNumber(snap.voltage) ? snap.voltage.toFixed(1) + "V" : "--V";

  const pad = Math.max(6, pw2 * 0.08);
  ctx.drawText("续航", px + pad, py + ph2 * (opts.showTirePressure ? 0.13 : 0.20), { size: Math.max(7.2, pw2 * 0.092), font: "din", weight: "semibold", align: "left", baseline: "middle", color: pal.textMuted, skipBatteryFill: true });
  ctx.drawText(voltStr, px + pw2 - pad, py + ph2 * (opts.showTirePressure ? 0.13 : 0.20), { size: Math.max(7.5, pw2 * 0.096), font: "din", weight: "semibold", align: "right", baseline: "middle", monoDigits: true, color: pal.textSecondary, skipBatteryFill: true });
  ctx.drawText(rangeStr, px + pad, py + ph2 * (opts.showTirePressure ? 0.29 : 0.45), { size: Math.max(11, Math.min(16, pw2 * 0.165)), font: "din", weight: "heavy", align: "left", baseline: "middle", monoDigits: true, color: pal.textPrimary, skipBatteryFill: true });
  ctx.drawText(soc != null ? Math.round(soc) + "%" : "--%", px + pw2 - pad, py + ph2 * (opts.showTirePressure ? 0.29 : 0.45), { size: Math.max(10.5, Math.min(15, pw2 * 0.15)), font: "din", weight: "heavy", align: "right", baseline: "middle", monoDigits: true, color: socCol, skipBatteryFill: true });

  const tubeY = py + ph2 * (opts.showTirePressure ? 0.43 : 0.72);
  const tubeH = Math.max(6, 7.5 * u);
  ctx.fillRect(px + pad, tubeY - tubeH * 0.5, pw2 - pad * 2, tubeH, "#050607", tubeH * 0.5);
  if (soc != null) {
    ctx.fillRect(px + pad + 1, tubeY - tubeH * 0.5 + 1, Math.max(3, (pw2 - pad * 2 - 2) * (soc / 100)), tubeH - 2, socCol, (tubeH - 2) * 0.5);
  }

  if (opts.showTirePressure) {
    ctx.drawLine(px + pad, py + ph2 * 0.53, px + pw2 - pad, py + ph2 * 0.53, "rgba(255,255,255,0.12)", 1);
    const tires = [
      { label: "前胎", val: snap.frontBar, ry: py + ph2 * 0.68 },
      { label: "后胎", val: snap.rearBar, ry: py + ph2 * 0.85 }
    ];
    for (let i = 0; i < tires.length; i++) {
      const t = tires[i];
      const has = isFiniteNumber(t.val);
      const num = has ? Number(t.val) : null;
      const bad = num != null && (num < 1.9 || num > 3.1);
      ctx.drawText(t.label, px + pad, t.ry, { size: Math.max(7.6, pw2 * 0.10), font: "din", weight: "semibold", align: "left", baseline: "middle", color: bad ? pal.danger : pal.textMuted, skipBatteryFill: true });
      ctx.drawText(num != null ? num.toFixed(2) + " bar" : "--", px + pw2 - pad, t.ry, { size: Math.max(8.5, Math.min(12.2, pw2 * 0.118)), font: "din", weight: "bold", align: "right", baseline: "middle", monoDigits: true, color: bad ? pal.danger : (has ? pal.textPrimary : pal.textMuted), skipBatteryFill: true });
    }
  }

  // 5) 左侧 4 颗照片小旋钮竖条上的 TUNE / POWER 微型发光指示灯珠
  const ledX = tv.x + tw * 0.818;
  const tuneLit = (state.switchFlash || 0) > 0.08;
  const tuneY = tv.y + th * 0.116;
  ctx.fillCircle(ledX, tuneY, Math.max(2.6, 3.6 * u), tuneLit ? pal.accent : "rgba(255,255,255,0.16)");
  if (tuneLit) ctx.drawRadialGlow(ledX, tuneY, 10 * u, rgba(pal.accentRgb, 0.58), "rgba(0,0,0,0)");

  const pwrY = tv.y + th * 0.865;
  const pwrX = tv.x + tw * 0.774;
  const pwrLampCol = snap.isFault ? pal.danger : (snap.isPark ? pal.warn : (snap.isLowSoc ? "#FF9F1C" : (snap.isRegen ? pal.regen : pal.primary)));
  ctx.drawRadialGlow(pwrX, pwrY, 12 * u, rgba(pal.modeRgb, 0.48), "rgba(0,0,0,0)");
  ctx.fillCircle(pwrX, pwrY, Math.max(3.2, 4.4 * u), pwrLampCol);
  ctx.fillCircle(pwrX - 1.1 * u, pwrY - 1.1 * u, Math.max(1.0, 1.5 * u), "rgba(255,255,255,0.92)");

  // 6) 电视屏幕正下方银灰宽框中央：超精致烫金中文品牌微标 `灯鱼牌 · 84`
  const bW = Math.min(88 * u, tw * 0.15);
  const bH = Math.max(12 * u, th * 0.036);
  const bX = tv.x + tw * 0.375 - bW * 0.5;
  const bY = tv.y + th * 0.864 - bH * 0.5;
  ctx.fillRect(bX, bY, bW, bH, "rgba(24, 18, 16, 0.86)", 2.2 * u);
  ctx.strokeRect(bX, bY, bW, bH, pal.chromeMid, 0.85, 2.2 * u);
  const fx = bX + bH * 0.78, fy = bY + bH * 0.50, fr = bH * 0.25;
  for (let k = 0; k < 5; k++) {
    const a = (k * 72 - 90) * TV_DEG;
    ctx.fillCircle(fx + Math.cos(a) * fr * 0.65, fy + Math.sin(a) * fr * 0.65, fr * 0.46, "#C8342A");
  }
  ctx.fillCircle(fx, fy, fr * 0.34, "#F2D492");
  ctx.drawText("灯鱼牌 · 84", bX + bW * 0.58, bY + bH * 0.53, {
    size: Math.max(6.8, bH * 0.58), font: "din", weight: "heavy", align: "center", baseline: "middle", color: "#F3D89B", skipBatteryFill: true
  });
}

// ============================================================================
// 注册主题主入口
// ============================================================================
ZeewhoTheme.register({
  onInit(env, state) {
    state.env = env;
    state.scene = createSceneState();
    state.booted = false;
    state.smoothSpeed = 0;
    state.navMix = 0;
    state.prevChannel = -1;
    state.prevModeKey = null;
    state.switchFlash = 0;
    state.fishClock = 0;
    state.lastRawSpeed = 0;
    state.slosh = null;
    state.pellets = [];
    state.ripples = [];
    state.ecoBubbles = [];
    state.feedTimer = 0.85;
  },

  onRender(ctx, data, state) {
    const L = resolveLayoutAPI();
    const m = L.metrics(data, state, { refW: 1024, refH: 600 });
    const u = m.u;
    const settings = (data && data.settings) || {};
    const dt = ZeewhoUtils.clamp(Number(data && data.time && data.time.dt) || 0.016, 0.001, 0.05);
    const nowSec = Number(data && data.time && data.time.nowSec) || 0;

    if (!state.scene) state.scene = createSceneState();

    // 1) 采集遥测并平滑动画（首帧直接锚定车速，保证截图零滞后！）
    const snap = readTelemetrySnapshot(data, settings);
    if (!state.booted) {
      state.booted = true;
      state.smoothSpeed = snap.rawSpeed;
      state.navMix = snap.navActive ? 1 : 0;
      state.prevChannel = Math.min(12, Math.floor(snap.rawSpeed / 10));
      state.prevModeKey = snap.modeKey;
      state.lastRawSpeed = snap.rawSpeed;
    } else {
      state.smoothSpeed = ZeewhoUtils.damp(state.smoothSpeed, snap.rawSpeed, 9.0, dt);
      state.navMix = ZeewhoUtils.damp(state.navMix, snap.navActive ? 1 : 0, 7.5, dt);
    }

    // 频道号与换台机械咔哒触发
    const channelNum = Math.min(12, Math.floor(Math.max(0, state.smoothSpeed) / 10));
    if (channelNum !== state.prevChannel || (snap.modeKey && snap.modeKey !== state.prevModeKey)) {
      state.switchFlash = 0.78;
      state.prevChannel = channelNum;
      state.prevModeKey = snap.modeKey;
    }
    state.switchFlash = Math.max(0, state.switchFlash - dt * 2.8);

    // 鱼群游动水流速度倍率（回充放缓逆流、运动急加速疾驰、雨雪天气微调生机节奏！）
    const speedRatio = ZeewhoUtils.clamp(state.smoothSpeed / snap.maxScaleKmh, 0, 1);
    const wxObj = stepWeather(state, data, dt, {
      overrideMode: settings.weatherMode || "动态模拟",
      useHostWeather: true
    });
    const wxSum = getWeatherSummary(state);
    const wxStormFactor = wxSum.isStorm ? 0.25 : (wxSum.isWet ? 0.12 : 0);

    const flowMult = snap.isPark
      ? 0.48
      : (snap.isRegen ? 0.55 : (0.72 + speedRatio * 1.15 + (snap.modeKey === "sport" ? 0.25 : 0) + wxStormFactor));
    state.fishClock = (state.fishClock || 0) + dt * (snap.isRegen ? -0.45 : 1.0);

    // 读取用户设置
    const showStatusBars = settings.showStatusBars !== false;
    const showTirePressure = settings.showTirePressure !== false;
    const showScanlines = settings.showScanlines !== false;
    const showFeeding = settings.showFeeding !== false;
    const powerUnit = String(settings.powerUnit || "自适应");
    const depthScale = 1.65;
    const speedScale = resolveScalePercent(settings.speedFontScale, 0.75, 1.35);
    const soundVol = isFiniteNumber(settings.soundVolume) ? ZeewhoUtils.clamp(Number(settings.soundVolume) / 100, 0, 1) : 0.8;

    // 2) 调色板与 2.5D 六轴陀螺仪双轴视差（加大倾角/俯仰灵敏度与纵深，增强手机晃动立体感）
    const pal = buildTvPalette(settings.tvTone, snap.modeKey, settings.accentColor, snap.isLowSoc, snap.isRegen, snap.isFault);
    const para = updateGyroParallax(state, data, snap.longG, dt, { leanDiv: 14, pitchDiv: 12 });

    // 3) 全画幅响应式布局计算
    const layout = computeTvLayout(m, state.navMix, showStatusBars);
    const crt = layout.crtRect;
    const crtRad = layout.crtRadius;

    // 4) 全工况音效边沿触发（启动 / 换挡 / 切模式 / 加速 / 回充 / 低电 / 故障 / 导航转向）
    dispatchThemeStateSounds(ctx, state, snap, soundVol, {
      boost: "channel_rush"
    });

    // 5) 绘制暗房与木桌面背景 + 气象背景层（窗外云影/雨雪/微星/黄昏余晖/远闪电）+ 桌面漫反射
    drawRoomAndDesk(ctx, m, layout, pal, para, pal.modeRgb, speedRatio);
    const roomDeskY = layout.tvRect.bottom - layout.tvRect.h * 0.025;
    drawWeatherBack(ctx, m, state, {
      rect: makeRect(0, 0, m.w, roomDeskY),
      appearance: "dark",
      intensity: 1.0,
      tintAlpha: 1.05,
      enableStars: true,
      enableSunGlow: true
    });

    // 5.5) 1984 客厅陈设：左侧线装旧书堆 + 右侧红釉「囍」字暖水瓶（位于电视机后层）
    drawLivingRoomProps(ctx, m, layout, pal, para, state.navMix, pal.modeRgb, u);

    // 6) 绘制顶置镀铬兔耳天线（位于真实照片电视机壳背面，自然被顶盖遮挡根部！）
    drawRabbitEarsAntenna(ctx, makeRect(layout.tvRect.x, layout.tvRect.y + layout.tvRect.h * 0.04, layout.tvRect.w, layout.tvRect.h * 0.92), layout.antH, pal, para, Boolean((data.device && data.device.bleConnected) || (data.gps && data.gps.hasFix)), nowSec, u);

    // 7) 物理水面摇晃 + 自动撒鱼食 + Reynolds Boids 屏内鱼群与玻璃碰壁试探折返
    if (!state.fish) state.fish = state.scene.fish;
    const slosh = stepWaterSlosh(state, snap, para.leanDeg || 0, dt, nowSec);
    stepFeedingSystem(state, dt, nowSec, showFeeding, snap.isPark);
    const fishList = stepBoidsSchool(state, crt, snap, dt, nowSec, flowMult, para, depthScale);

    // ========================================================================
    // 夹心层 1：活体黑白显像管鱼缸（铺在照片电视机挖空屏背后！）
    // ========================================================================
    const speedDisplay = snap.hasSpeedData ? String(Math.round(state.smoothSpeed)) : "--";
    const bigSpeedSize = Math.round(U_CLAMP(crt.h * 0.44 * speedScale, 72 * u, 196 * u));
    const speedCx = crt.x + crt.w * 0.50;
    const speedCy = crt.y + crt.h * 0.52;

    ctx.save();
    traceCrtMaskPath(ctx, crt, crtRad);
    ctx.clipPath(false);

    // Z0: 远景银盐水底、丁达尔焦散光柱与火山岩（带 LDI Overscan 防露馅）
    drawTankBackground(ctx, crt, pal, para, depthScale, nowSec, u);

    // Z0.75: 构建深度排序渲染队列
    const queue = [];

    // 远景水草
    for (let i = 0; i < state.scene.plants.length; i++) {
      const pl = state.scene.plants[i];
      queue.push({
        z: pl.z,
        kind: "plant",
        obj: pl
      });
    }
    // 沉木
    queue.push({ z: -0.52, kind: "driftwood" });
    // 巨幅镂空台标（Z1.8）
    queue.push({ z: -0.06, kind: "editorial" });
    // 巨幅水位电量填充车速数字（Z2.0）
    queue.push({ z: 0.00, kind: "speed_back" });
    // 气泡（全部限制在水面下方！）
    for (let i = 0; i < state.scene.bubbles.length; i++) {
      const b = state.scene.bubbles[i];
      if (!b.outside) queue.push({ z: b.z, kind: "bubble", obj: b });
    }
    // 全部观赏鱼实例（按各自真实 z 穿插在沉木、大车速数字前后！）
    for (let i = 0; i < fishList.length; i++) {
      queue.push({ z: Math.min(0.64, fishList[i].z), kind: "fish", obj: fishList[i] });
    }

    // 深度缓冲排序（由远及近 Painter / Z-Buffer 序）
    queue.sort(function (a, b) { return a.z - b.z; });

    const isAlertFish = snap.isLowSoc || snap.isBraking || snap.isFault;
    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      if (item.kind === "plant") {
        drawPlantCluster(ctx, item.obj, crt, pal, para, depthScale, nowSec, flowMult + slosh.energy * 0.65, u);
      } else if (item.kind === "driftwood") {
        drawDriftwood(ctx, crt, pal, para, depthScale, u);
      } else if (item.kind === "editorial") {
        drawInterwovenEditorialWord(ctx, {
          text: snap.modeKey === "eco" ? "AQUA ECO" : (snap.modeKey === "sport" ? "NEON RUSH" : "TETRA TV"),
          cx: crt.x + crt.w * 0.50,
          cy: crt.y + crt.h * 0.25,
          size: Math.round(U_CLAMP(crt.h * 0.125, 24 * u, 58 * u)),
          paraX: para.paraX,
          paraY: para.paraY,
          u: u,
          depthScale: depthScale * 0.65,
          fillColor: "rgba(255,255,255,0.03)",
          strokeColor: rgba(pal.modeRgb, 0.22),
          strokeWidth: 1.15
        });
      } else if (item.kind === "speed_back") {
        drawInterwovenSpeedBack(ctx, {
          speedStr: speedDisplay,
          cx: speedCx,
          y: speedCy,
          size: bigSpeedSize,
          paraX: para.paraX,
          paraY: para.paraY,
          u: u,
          depthScale: depthScale * 0.45,
          glowRgb: pal.modeRgb,
          glowAlpha: 0.12 + speedRatio * 0.10,
          shadowColor: "rgba(0, 0, 0, 0.42)",
          rawData: data,
          soc: snap.soc,
          fillColor: pal.speedFill,
          baseColor: pal.speedBase,
          strokeColor: pal.speedStroke
        });
        ctx.drawText("km/h", speedCx - para.paraX * 15 * u, speedCy + bigSpeedSize * 0.42 - para.paraY * 7 * u, {
          size: Math.max(11, Math.min(16, crt.h * 0.038)),
          font: "din", weight: "bold", align: "center", baseline: "top",
          color: pal.osdMuted, skipBatteryFill: true
        });
      } else if (item.kind === "bubble") {
        const b = item.obj;
        const speedB = snap.isRegen ? -b.speed * 0.5 : b.speed * (0.8 + speedRatio * 0.7);
        const vProg = (((b.v - nowSec * speedB) % 1) + 1) % 1;
        const bu = ZeewhoUtils.clamp(b.u + Math.sin(nowSec * b.wobbleFreq + b.phase) * b.wobbleAmp + slosh.surgeU * 0.42, 0.03, 0.97);
        const topSurf = getWaterSurfaceV(slosh, bu, nowSec);
        const by = crt.y + crt.h * (topSurf + vProg * (0.94 - topSurf)) + para.paraY * 12 * b.z * u;
        const bx = crt.x + crt.w * bu + para.paraX * 22 * b.z * u;
        drawBubble(ctx, bx, by, b.r * (0.75 + (b.z + 0.5) * 0.25), pal, false, u);
      } else if (item.kind === "fish") {
        const fi = item.obj;
        drawFishInstance(ctx, fi.fish, fi.x, fi.y, fi.scale, fi.heading, fi.tailPhase, pal, false, isAlertFish, snap.modeKey, u, fi.facing, fi.pitchDeg);
      }
    }

    // 底部细腻沙床与河卵石
    drawSandSubstrate(ctx, crt, pal, state.scene.pebbles, para, depthScale, u);

    // 鱼食颗粒、玻璃碰壁试探涟漪与进食微泡
    drawPelletsAndRipples(ctx, crt, state, pal, u);

    // 顶部随车速/倾角/加减速物理摇晃的水面波浪与空气腔！
    drawWaterSurface(ctx, crt, slosh, pal, nowSec, u);

    // Z3.4 Typography Interweaving 前景镂空车速细线轮廓（轻穿插在前景鱼交叠区！）
    drawInterwovenSpeedFrontContour(ctx, {
      speedStr: speedDisplay,
      cx: speedCx,
      y: speedCy,
      size: bigSpeedSize,
      paraX: para.paraX,
      paraY: para.paraY,
      u: u,
      depthScale: depthScale * 0.42,
      clipTop: speedCy - bigSpeedSize * 0.06,
      clipBot: speedCy + bigSpeedSize * 0.46,
      strokeColor: rgba(pal.modeRgb, 0.26),
      strokeWidth: 1.15
    });

    // CRT 玻璃球面反光、扫描线、暗角、VHS 回充线、雷暴偶发轻微雪花抖动与切台横纹
    const stormJitter = (wxSum.isStorm && wxObj.lightningBackGlow > 0.14) ? Math.min(0.45, wxObj.lightningBackGlow * 0.65) : 0;
    drawCrtGlassEffects(ctx, crt, crtRad, pal, showScanlines, Math.max(state.switchFlash, stormJitter), snap.isFault, snap.isRegen, nowSec, u, para);

    // 屏内克制 OSD 字幕
    drawCrtOsd(ctx, crt, snap, pal, channelNum, state.navMix, nowSec, u);

    ctx.restore();

    // ========================================================================
    // 夹心层 2：覆盖 100% 照片级精抠 1984 国产银灰黑白电视机外壳！
    //   真实圆弧黑胶木内框精准切出活体鱼缸边缘 + 叠加旋转换台旋钮与数显副铭牌！
    // ========================================================================
    ctx.drawMedia(ASSET_TV_SHELL, layout.tvRect.x, layout.tvRect.y, layout.tvRect.w, layout.tvRect.h, {
      scaleMode: "fit",
      alpha: 1
    });
    drawCabinetWeatherOverlay(ctx, makeRect(layout.tvRect.x + layout.tvRect.w * 0.01, layout.tvRect.y + layout.tvRect.h * 0.035, layout.tvRect.w * 0.98, layout.tvRect.h * 0.90), wxSum, wxObj, pal, u);
    drawPhotoTvControls(ctx, layout.tvRect, snap, pal, state, {
      navMix: state.navMix,
      showTirePressure: showTirePressure,
      powerUnit: powerUnit,
      channelNum: channelNum,
      nowSec: nowSec
    }, u);

    // 11) 导航分屏模式：右侧 CH-NAV 副电视
    drawNavSubMonitor(ctx, layout, snap.nav, pal, nowSec, u);

    // 11.5) 前景气象层：避开导航视口与中心读数，渲染玻璃边缘滑落雨滴、少量近景雨雪与防眩光雷闪
    drawWeatherFront(ctx, m, state, {
      appearance: "dark",
      intensity: 0.92,
      protectCenter: true,
      enableDroplets: true,
      navRect: state.navMix > 0.08 ? layout.navTvRect : null
    });

    // 12) 顶底状态栏（可开关）
    if (showStatusBars) {
      drawTopStatusBar(ctx, layout.topBar, data, snap, pal, channelNum, wxSum, u);
      drawBottomStatusBar(ctx, layout.botBar, snap, pal, u);
    }

    // 13) 屏幕分辨率信息角标（按规范接入 ZeewhoLayout.drawScreenInfo）
    L.drawScreenInfo(ctx, m, {
      bg: "rgba(10, 12, 16, 0.88)",
      border: "rgba(255, 255, 255, 0.24)",
      color: pal.textPrimary,
      align: "bottom-right"
    });
  }
});
