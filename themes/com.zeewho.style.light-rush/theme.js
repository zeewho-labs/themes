// @include shared/layout-fallback.js
// @include shared/telemetry.js
// @include shared/color.js
// @include shared/speed-battery-fill.js

const INK = '#F7FFE9';
const PURE = '#FFFFFF';
const MUTED = '#D0D6E4';
const ALERT = '#FF4A42';
const MINT = '#4BFFB8';
const BG = '#020308';

// 紫紫巡航 / 炽红超频 / 青绿回充三套光学调色板
const PAL_CRUISE = {
  deep: [118, 66, 255],
  mid: [176, 124, 255],
  bright: [232, 206, 255],
  core: [255, 248, 255],
  groove: [16, 8, 42]
};
const PAL_OVERDRIVE = {
  deep: [255, 22, 0],
  mid: [255, 72, 14],
  bright: [255, 174, 68],
  core: [255, 246, 218],
  groove: [32, 4, 2]
};
const PAL_REGEN = {
  deep: [0, 196, 132],
  mid: [42, 245, 176],
  bright: [172, 255, 226],
  core: [242, 255, 250],
  groove: [4, 26, 20]
};

function fixed(n, decimals) {
  return Number.isFinite(n) ? n.toFixed(decimals || 0) : '--';
}

function mixPalette(a, b, t) {
  return {
    deep: mixRgb(a.deep, b.deep, t),
    mid: mixRgb(a.mid, b.mid, t),
    bright: mixRgb(a.bright, b.bright, t),
    core: mixRgb(a.core, b.core, t),
    groove: mixRgb(a.groove, b.groove, t)
  };
}

function label(c, value, x, y, size, color, width, align, weight) {
  c.drawText(String(value), x, y, {
    size, color, maxWidth: width, align: align || 'left', baseline: 'middle',
    weight: weight || 'bold', font: 'system', monoDigits: true
  });
}

// 138 × 100 超宽竞速等宽字模（Eurostile Extended 比例）。
// 坐标对为直线，四元组为圆角控制点与终点，null 另起一笔。
const GLYPHS = {
  '0': [28,9, 110,9, [129,9,129,28], 129,72, [129,91,110,91], 28,91, [9,91,9,72], 9,28, [9,9,28,9], null, 18,83, 120,17],
  '1': [74,9, 96,9, [108,9,108,22], 108,100],
  '2': [6,9, 110,9, [129,9,129,27], 129,33, [129,51,110,51], 28,51, [9,51,9,69], 9,91, 134,91],
  '3': [6,9, 110,9, [129,9,129,26], 129,33, [129,50,110,50], 26,50, null, 110,50, [129,50,129,67], 129,74, [129,91,110,91], 6,91],
  '4': [11,0, 11,37, [11,55,29,55], 126,55, null, 126,0, 126,100],
  '5': [132,9, 11,9, 11,49, 110,49, [129,49,129,67], 129,74, [129,91,110,91], 6,91],
  '6': [130,9, 28,9, [9,9,9,27], 9,73, [9,91,28,91], 110,91, [129,91,129,73], 129,67, [129,49,110,49], 9,49],
  '7': [6,9, 116,9, [137,9,122,27], 44,98],
  '8': [28,50, [9,50,9,32], 9,27, [9,9,28,9], 110,9, [129,9,129,27], 129,32, [129,50,110,50], 28,50, [9,50,9,68], 9,73, [9,91,28,91], 110,91, [129,91,129,73], 129,68, [129,50,110,50]],
  '9': [12,91, 110,91, [129,91,129,73], 129,27, [129,9,110,9], 28,9, [9,9,9,27], 9,33, [9,51,28,51], 129,51],
  '-': [18,50, 120,50],
  '.': [6,90, 26,90],
  'K': [10,0, 10,100, null, 10,52, 52,52, 126,4, null, 52,52, 126,96],
  'M': [10,100, 10,8, 69,62, 128,8, 128,100],
  'H': [10,0, 10,100, null, 10,50, 128,50, null, 128,0, 128,100],
  'S': [132,9, 28,9, [9,9,9,25], 9,33, [9,49,28,49], 110,49, [129,49,129,65], 129,75, [129,91,110,91], 6,91],
  'O': [28,9, 110,9, [129,9,129,28], 129,72, [129,91,110,91], 28,91, [9,91,9,72], 9,28, [9,9,28,9]],
  'C': [132,9, 28,9, [9,9,9,28], 9,72, [9,91,28,91], 132,91],
  'P': [10,100, 10,9, 108,9, [129,9,129,27], 129,36, [129,54,108,54], 10,54],
  'o': [27,34, 111,34, [129,34,129,50], 129,76, [129,92,111,92], 27,92, [9,92,9,76], 9,50, [9,34,27,34]],
  'w': [10,30, 10,77, [10,92,26,92], 112,92, [128,92,128,77], 128,30, null, 69,30, 69,92],
  'e': [128,92, 27,92, [9,92,9,76], 9,50, [9,34,27,34], 111,34, [129,34,129,50], 129,63, 9,63],
  'r': [10,100, 10,52, [10,34,28,34], 96,34],
  'k': [10,0, 10,100, null, 10,62, 54,62, 114,28, null, 54,62, 118,96],
  'W': [10,4, 10,77, [10,92,26,92], 112,92, [128,92,128,77], 128,4, null, 69,16, 69,92]
};

function traceGlyphs(c, str) {
  c.beginPath();
  let offset = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    const path = GLYPHS[ch];
    if (!path) {
      offset += ch === ' ' ? 56 : 154;
      continue;
    }
    let start = true;
    for (let j = 0; j < path.length;) {
      const a = path[j++];
      if (a === null) start = true;
      else if (Array.isArray(a)) c.quadTo(offset + a[0], a[1], offset + a[2], a[3]);
      else if (start) { c.moveTo(offset + a, path[j++]); start = false; }
      else c.lineTo(offset + a, path[j++]);
    }
    offset += ch === '.' ? 42 : 154;
  }
}

function glyphAdvance(str) {
  let width = -16;
  for (let i = 0; i < str.length; i++) {
    width += str[i] === '.' ? 42 : str[i] === ' ' ? 56 : 154;
  }
  return Math.max(1, width);
}

function lettering(c, str, x, y, height, color, maxW, right, weight, coreColor) {
  const s = String(str);
  const width = glyphAdvance(s);
  const sy = height / 100;
  const sx = Math.min(sy, (maxW || 9999) / width);
  const strokeW = weight || 16.5;
  c.save();
  c.translate(right ? x - width * sx : x, y);
  c.scale(sx, sy);
  traceGlyphs(c, s);
  c.strokePath(color, strokeW, 'butt', 'round');
  if (coreColor) {
    c.clearShadow();
    traceGlyphs(c, s);
    c.strokePath(coreColor, strokeW * 0.62, 'butt', 'round');
  }
  c.restore();
  return width * sx;
}

function polygon(c, p, color) {
  c.beginPath();
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath();
  c.fillPath(color);
}

function flare(c, x, y, rx, ry, rgb, opacity) {
  if (rx <= 0 || ry <= 0 || opacity <= 0.002) return;
  c.save();
  c.translate(x, y);
  c.scale(1, ry / rx);
  c.drawRadialGlow(0, 0, rx, rgba(rgb, opacity), rgba(rgb, 0));
  c.restore();
}

// 绘制两端尖削的透视激光射线（外层柔光晕 + 白炽锐利针芯，彻底杜绝钝角三角截断感）。
function drawSpear(c, x1, y1, x2, y2, halfW, outerColor, coreColor) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len < 2) return;
  const nx = -dy / len, ny = dx / len;
  // 峰值落在靠近外端 72% 处，两端自然尖削收束如高速动态模糊光刺
  const px = x1 + dx * 0.72, py = y1 + dy * 0.72;
  if (outerColor) {
    const ow = halfW * 3.0;
    polygon(c, [
      x1, y1,
      px - nx * ow, py - ny * ow,
      x2, y2,
      px + nx * ow, py + ny * ow
    ], outerColor);
  }
  if (coreColor) {
    polygon(c, [
      x1, y1,
      px - nx * halfW, py - ny * halfW,
      x2, y2,
      px + nx * halfW, py + ny * halfW
    ], coreColor);
  }
}

// 3D 透视光轨公路 + 双侧全亮光幕 + 全向超光速射线
function highway(c, w, s) {
  const bankShift = ZeewhoUtils.clamp((s.lean || 0) / 35, -1, 1) * w * 0.042;
  const vx = w * 0.50 + bankShift;
  const vy = 342;
  const spanY = 600 - vy;
  const t = s.phase;

  // 按超频热度与回充状态实时混合光学调色板
  const hotPal = mixPalette(PAL_CRUISE, PAL_OVERDRIVE, s.heat);
  const pal = mixPalette(hotPal, PAL_REGEN, s.regen);

  // 超频能量脉冲：高速下周期性涌出炽白-熔橙冲击波
  const surgeWave = 0.5 + 0.5 * Math.sin(t * 2.15 + 0.6);
  const surge = s.heat * (0.30 + 0.70 * surgeWave) + s.shiftBurst * 0.85;
  const baseGlow = 0.88 + Math.min(1, s.motion) * 0.22 + surge * 0.28;

  // 1. 下半区高饱和霓虹大气辉光（上半区保持纯黑对比以衬托车速数字）
  flare(c, vx, vy + 22, w * 0.78, 178, pal.deep, Math.min(0.78, 0.50 * baseGlow));
  flare(c, vx, vy + 188, w * 0.50, 226, pal.mid, Math.min(0.70, 0.42 * baseGlow));
  flare(c, w * 0.13, 474, w * 0.38, 178, pal.deep, Math.min(0.76, 0.48 * baseGlow));
  flare(c, w * 0.87, 474, w * 0.38, 178, pal.deep, Math.min(0.76, 0.48 * baseGlow));
  if (surge > 0.12) {
    flare(c, vx, vy + 4, w * 0.60, 134, pal.bright, Math.min(0.58, 0.32 * surge));
  }

  // 2. 双侧高密度扇形光幕（还原紫/红高速下画面左右铺满的强光带）
  const curtainAngles = [
    [-0.03, 0.04, 0.28, 0],
    [0.03, 0.12, 0.40, 1],
    [0.10, 0.21, 0.35, 0],
    [0.19, 0.31, 0.48, 1],
    [0.29, 0.42, 0.38, 0],
    [0.40, 0.54, 0.54, 1],
    [0.52, 0.67, 0.42, 0],
    [0.65, 0.81, 0.52, 1],
    [0.79, 0.96, 0.36, 0]
  ];
  for (let side = -1; side <= 1; side += 2) {
    const edgeX = side < 0 ? -40 : w + 40;
    for (let i = 0; i < curtainAngles.length; i++) {
      const ca = curtainAngles[i];
      const shimmer = 0.72 + 0.28 * Math.sin(t * (2.6 + (i % 3) * 0.7) + i * 1.3 + side);
      const yA = vy + ca[0] * spanY * 1.42;
      const yB = vy + ca[1] * spanY * 1.42;
      const a = Math.min(0.84, ca[2] * baseGlow * shimmer);
      polygon(c, [vx, vy, edgeX, yA, edgeX, yB], rgba(ca[3] ? pal.mid : pal.deep, a));
      if (ca[3]) {
        const yMid = (yA + yB) * 0.5;
        const thick = 3.2 + i * 0.85;
        polygon(c, [vx, vy, edgeX, yMid - thick, edgeX, yMid + thick], rgba(pal.bright, Math.min(0.86, a * 1.10)));
        c.drawLine(vx, vy, edgeX, yMid, rgba(pal.core, Math.min(0.92, a * 1.20)), 1.4);
      }
    }
    for (let k = 0; k < 4; k++) {
      const b1 = [0.22, 0.34, 0.50, 0.72][k];
      const b2 = [0.27, 0.40, 0.57, 0.82][k];
      const pulse = 0.75 + 0.25 * Math.sin(t * 3.4 + k * 1.7 + side * 0.8);
      const xA = vx + side * w * b1;
      const xB = vx + side * w * b2;
      polygon(c, [vx, vy, xA, 608, xB, 608], rgba(k % 2 ? pal.mid : pal.deep, Math.min(0.64, 0.38 * baseGlow * pulse)));
      c.drawLine(vx, vy, (xA + xB) * 0.5, 608, rgba(pal.bright, Math.min(0.76, 0.46 * baseGlow * pulse)), 1.5);
    }
  }

  // 3. 中央 3D 光泽透视公路甲板（柔和纵深金属反光 + 柔化沟槽 + 高速掠过横纹）
  const roadOuter = w * 0.165;
  polygon(c, [vx, vy, vx - roadOuter * 1.14, 604, vx + roadOuter * 1.14, 604], rgba(pal.groove, 0.62));

  // 四条宽幅对称光泽车道（比细碎六条更接近实拍金属路面质感）
  c.save();
  c.beginPath();
  const planks = [
    [-0.144, -0.072], [-0.064, -0.006],
    [0.006, 0.064], [0.072, 0.144]
  ];
  for (let i = 0; i < planks.length; i++) {
    const pA = vx + w * planks[i][0];
    const pB = vx + w * planks[i][1];
    c.moveTo(vx, vy);
    c.lineTo(pA, 604);
    c.lineTo(pB, 604);
    c.closePath();
  }
  c.clipPath();
  c.fillLinearGradient(
    vx - roadOuter, vy, roadOuter * 2, spanY + 6,
    vx, vy, vx, 604,
    [
      rgba(pal.core, 0.94),
      rgba(pal.bright, 0.82),
      rgba(pal.mid, 0.80),
      rgba(pal.deep, 0.78),
      rgba(pal.mid, 0.92)
    ],
    [0, 0.18, 0.46, 0.78, 1],
    0
  );
  // 路面高速掠过的透视反光带（按 z^2.1 加速冲向镜头）
  for (let j = 0; j < 7; j++) {
    const raw = (j / 7 + t * 0.90) % 1;
    const z = raw < 0 ? raw + 1 : raw;
    const near = Math.pow(z, 2.1);
    const far = near * 0.74;
    const yNear = vy + spanY * 1.06 * near;
    const yFar = vy + spanY * 1.06 * far;
    const bandA = Math.sin(Math.PI * z) * (0.44 + s.heat * 0.24);
    c.fillRect(vx - roadOuter, yFar, roadOuter * 2, Math.max(2, yNear - yFar), rgba(pal.core, bandA), 0);
  }
  c.restore();

  // 柔和暗色车道分隔线（避免过黑割裂）
  for (const sp of [-0.068, 0, 0.068]) {
    c.drawLine(vx, vy, vx + w * sp, 604, rgba(pal.groove, 0.56), sp === 0 ? 2.4 : 1.7);
  }

  // 标志性双侧炽白透视护栏光轨（宽彩晕 + 亮过渡 + 刺眼白炽核心）
  for (let side = -1; side <= 1; side += 2) {
    const innerRail = vx + side * w * 0.106;
    const outerRail = vx + side * w * 0.156;
    polygon(c, [vx, vy, innerRail - side * 16, 604, innerRail + side * 20, 604], rgba(pal.deep, Math.min(0.80, 0.54 * baseGlow)));
    polygon(c, [vx, vy, innerRail - side * 5.5, 604, innerRail + side * 7.5, 604], rgba(pal.bright, 0.86));
    polygon(c, [vx, vy, innerRail - side * 1.8, 604, innerRail + side * 2.2, 604], rgba(pal.core, 0.98));

    polygon(c, [vx, vy, outerRail - side * 20, 604, outerRail + side * 28, 604], rgba(pal.deep, Math.min(0.76, 0.48 * baseGlow)));
    polygon(c, [vx, vy, outerRail - side * 6, 604, outerRail + side * 9, 604], rgba(pal.bright, 0.80));
    polygon(c, [vx, vy, outerRail - side * 2.0, 604, outerRail + side * 2.6, 604], rgba(pal.core, 0.95));
  }

  // 4. 全向 360° 超光速激光光刺（针尖双头收束，修长锐利划破纯黑上空）
  const speedGain = 0.60 + Math.min(1.2, s.motion) * 0.72;
  // 4A. 上半区高冲击斜向光刺（斜穿车速数字背后直抵顶边）
  const upperCount = 22;
  for (let i = 0; i < upperCount; i++) {
    const frac = (i + 0.5) / upperCount;
    const ang = (-174 + frac * 168 + Math.sin(i * 4.7) * 4.5) * Math.PI / 180;
    const speedMul = 0.62 + (i % 5) * 0.16;
    const raw = (i * 0.618034 + t * speedMul * 0.95) % 1;
    const z = raw < 0 ? raw + 1 : raw;
    const zNear = Math.pow(z, 1.85) * 1.85;
    const tailRatio = 0.16 + (i % 4) * 0.07;
    const zFar = Math.max(0.08, zNear * tailRatio);
    const radius = w * (0.64 + (i % 3) * 0.18);
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const x1 = vx + cosA * radius * zFar;
    const y1 = vy + sinA * radius * zFar * 0.92;
    const x2 = vx + cosA * radius * zNear;
    const y2 = vy + sinA * radius * zNear * 0.92;
    const fade = Math.min(1, z * 3.0, (1 - z) * 3.6);
    const alpha = Math.min(0.98, fade * (0.62 + s.heat * 0.34 + surge * 0.18) * speedGain);
    const isHero = (i % 3 === 0);
    const halfW = (isHero ? 2.4 : 1.15) * (0.45 + z * 0.95);
    drawSpear(
      c, x1, y1, x2, y2, halfW,
      rgba(isHero ? pal.mid : pal.deep, alpha * (isHero ? 0.58 : 0.38)),
      rgba(isHero ? pal.core : pal.bright, alpha)
    );
  }

  // 4B. 下半区与双侧高密度爆发射线（高速贴边飞掠的修长光刃）
  const sideCount = 46;
  for (let i = 0; i < sideCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const idx = Math.floor(i / 2);
    const speedMul = 0.78 + (idx % 6) * 0.15;
    const raw = (i * 0.381966 + t * speedMul * 1.12) % 1;
    const z = raw < 0 ? raw + 1 : raw;
    const zNear = Math.pow(z, 1.95) * 1.92;
    const zFar = Math.max(0.06, zNear * (0.20 + (idx % 5) * 0.06));
    const dx = side * w * (0.26 + ((idx * 0.317) % 1) * 0.58);
    const dy = -12 + ((idx * 0.431) % 1) * 320;
    const x1 = vx + dx * zFar, y1 = vy + dy * zFar;
    const x2 = vx + dx * zNear, y2 = vy + dy * zNear;
    const fade = Math.min(1, z * 3.4, (1 - z) * 3.8);
    const alpha = Math.min(1, fade * (0.74 + s.heat * 0.24 + surge * 0.15) * speedGain);
    const hero = idx % 4 === 0;
    const halfW = (hero ? 3.0 : 1.35) * (0.45 + z * 1.05);
    drawSpear(
      c, x1, y1, x2, y2, halfW,
      rgba(hero ? pal.mid : pal.deep, alpha * 0.50),
      rgba(idx % 3 === 0 ? pal.core : pal.bright, alpha)
    );
  }

  // 5. 路肩高速掠过的透视流光团 + 中心柔和地平线光雾（自然柔化收敛奇点）
  for (let side = -1; side <= 1; side += 2) {
    for (let n = 0; n < 4; n++) {
      const raw = (n * 0.25 + t * 0.92) % 1;
      const z = raw < 0 ? raw + 1 : raw;
      const a = 0.12 + 1.38 * z * z;
      const dx = side * w * [0.155, 0.38, 0.72, 1.25][n];
      const alpha = Math.sin(Math.PI * z) * (0.78 + surge * 0.28);
      c.save();
      c.translate(vx + dx * a, vy + spanY * a);
      c.rotate(Math.atan2(spanY, dx) * 180 / Math.PI);
      const len = Math.sqrt(dx * dx + spanY * spanY) * 0.44;
      flare(c, 0, 0, len, 38, pal.deep, 0.68 * alpha);
      flare(c, 0, 0, len, 13, pal.mid, 0.85 * alpha);
      flare(c, 0, 0, len, 3.2, pal.core, Math.min(1, alpha * 1.1));
      c.restore();
    }
  }

  // 地平线柔光雾与中心白炽奇点（柔和吞没公路远端线条，呈现深邃光隧道氛围）
  flare(c, vx, vy + 4, w * 0.36, 62, pal.deep, Math.min(0.75, 0.46 * baseGlow));
  flare(c, vx, vy + 2, w * 0.28, 30, pal.mid, Math.min(0.88, 0.56 * baseGlow));
  flare(c, vx, vy + 2, w * 0.16, 12, pal.core, Math.min(0.96, 0.72 + surge * 0.22));

  // 越过变色点瞬间的径向爆发光波
  if (s.shiftBurst > 0.02) {
    const r = (1 - s.shiftBurst) * w * 0.72 + w * 0.12;
    flare(c, vx, vy, r, r * 0.42, pal.bright, s.shiftBurst * 0.44);
  }

  // 仅顶部状态眉栏做轻量柔暗，保留全部上方射线与底部公路透光冲击力
  c.fillLinearGradient(0, 0, w, 58, 0, 0, 0, 58, ['#020308AA', '#02030800'], [0, 1], 0);
}

// 全画幅内屏暖琥珀炽橙边界光框
function frame(c, w, heat) {
  const edgeBoost = 0.84 + heat * 0.28;
  const amberOuter = [255, 84, 16];
  const amberCore = [255, 198, 96];

  const hRim = ['#FF481400', '#FF7E26B8', '#FFE8A6', '#FF7E26B8', '#FF481400'];
  const vRim = ['#FF481400', '#FF7C22AA', '#FFE49E', '#FF8E2EC8', '#FF481400'];

  // 顶边与底边光框
  flare(c, w * 0.5, 1, w * 0.48, 12, amberOuter, 0.44 * edgeBoost);
  c.fillLinearGradient(0, 0, w, 2.4, 0, 0, w, 0, hRim, [0, 0.22, 0.5, 0.78, 1], 0);
  flare(c, w * 0.5, 599, w * 0.48, 12, amberOuter, 0.48 * edgeBoost);
  c.fillLinearGradient(0, 597.6, w, 2.4, 0, 598, w, 598, hRim, [0, 0.22, 0.5, 0.78, 1], 0);

  // 左右两侧垂直暖金光晕与发光边线
  for (let side = 0; side < 2; side++) {
    const x = side === 0 ? 0 : w - 2.4;
    const gx = side === 0 ? 1 : w - 1;
    flare(c, gx, 340, 26, 275, amberOuter, 0.56 * edgeBoost);
    flare(c, gx, 345, 9, 210, amberCore, 0.50 * edgeBoost);
    c.fillLinearGradient(x, 0, 2.4, 600, x, 0, x, 600, vRim, [0, 0.20, 0.55, 0.82, 1], 0);
  }
}

function header(c, w, data, hw) {
  const time = data.time || {}, drive = data.drive || {}, battery = data.battery || {};
  const gps = data.gps || {}, dev = data.device || {};
  const src = (data.speed || {}).source;
  const gear = ['P', 'D', 'R'].indexOf(drive.gear) >= 0 ? drive.gear : '--';
  const alertTxt = formatHardwareAlertText(hw, '故障', 10);
  const status = alertTxt || (hw && hw.isBraking ? '制动' : drive.isCruise ? '定速巡航' : battery.isCharging ? '充电中' :
    (hw && hw.anyLock && (data.speed || {}).kmh < 0.5 ? hw.lockText :
      gear === 'D' ? 'READY' : gear === 'P' ? '驻车' : gear === 'R' ? '倒车' : src === 'gps' ? 'GPS' : '--'));
  const hasAlert = Boolean(alertTxt);
  const color = hasAlert ? ALERT : (hw && hw.isBraking) ? '#FF9F43' : gear === 'R' ? '#FFD079' : gear === '--' ? MUTED : '#3CFF78';

  // 左侧：时间 + 硬件透传链路源 + 手机电量 + 实时航向
  label(c, time.hhmm || '--', 28, 27, 25, PURE, 92);
  const srcLabel = formatHardwareSourceLabel(hw, 2);
  label(c, srcLabel, 108, 28, 13.5, (hw && hw.anyHardware) ? '#E6EEFF' : MUTED, 62);

  // 手机电量微标
  const phColor = MUTED;
  c.strokeRect(174, 20, 9.5, 15, phColor, 1.4, 2);
  c.drawLine(177.5, 32.5, 180, 32.5, phColor, 1.3);
  label(c, fixed(dev.phoneBatteryPct) + '%', 189, 28, 14.5, phColor, 48);

  // 航向微标
  const heading = gps.headingDeg;
  c.save();
  c.translate(248, 27);
  c.rotate(Number.isFinite(heading) ? heading : 0);
  polygon(c, [0, -7.5, 5.5, 6, 0, 3, -5.5, 6], gps.hasFix ? '#E6EEFF' : '#6E768A');
  c.restore();
  label(c, Number.isFinite(heading) ? formatCompassDirection(heading, 'zh') : '--', 261, 28, 14.5, gps.hasFix ? '#E6EEFF' : MUTED, 46);

  // 中央档位与就绪/故障状态
  c.setShadow(12, color + '77', 0, 0);
  const centerText = hasAlert ? status : (gear === 'D' && status === 'READY' ? 'D  READY' : gear + '  ' + status);
  label(c, centerText, w * 0.5, 27, hasAlert ? 22 : 26, color, 260, 'center', 'heavy');
  c.clearShadow();

  // 右侧：电芯压差 / BMS 状态 + 发光霓虹绿电池胶囊 + 宽体百分比
  const diff = resolveVdiffStatus(battery.vdiffV);
  const diffColor = (hw && hw.bmsAlarm) || (diff && diff.warn) ? ALERT : MUTED;
  const diffText = (hw && hw.bmsAlarm) ? 'BMS告警' : (diff ? diff.text : '--');
  label(c, diffText, w - 172, 28, 14.5, diffColor, 86, 'right');

  const soc = battery.soc;
  const low = soc != null && soc <= 15;
  const batColor = soc == null ? MUTED : low ? ALERT : '#45FF6A';
  const bx = w - 150, by = 18, bw = 38, bh = 18;
  c.strokeRect(bx, by, bw, bh, '#E8F0FFCC', 2, 4.5);
  c.fillRect(bx + bw + 1.5, by + 5, 3, 8, '#E8F0FFCC', 1);
  if (soc > 0) {
    const fillW = Math.max(4, (bw - 4) * ZeewhoUtils.clamp(soc / 100, 0, 1));
    c.setShadow(8, batColor + '99', 0, 0);
    c.fillRect(bx + 2, by + 2, fillW, bh - 4, batColor, 2.5);
    c.clearShadow();
  }
  lettering(c, fixed(soc), w - 46, 17, 20, low ? ALERT : PURE, 56, true, 16);
  label(c, '%', w - 43, 30, 15, low ? ALERT : PURE, 20);
}

// 右上角切角运动模式徽标（还原暗铜玻璃底 + 炽橙发光轮廓 + 宽厚斜切 S）
function modeBadge(c, right, width, drive, heat) {
  const mode = normalizeRideMode(drive.mode) || normalizeRideMode(drive.modeLabel);
  const code = { eco: 'E', street: 'ST', sport: 'S' }[mode] || '--';
  const name = formatRideModeLabel(mode) || '--';
  const compact = width < 168;

  const rimColor = mode === 'eco' ? '#48FFB8CC' : mode === 'street' ? '#8C7BFFCC' : (heat > 0.4 ? '#FF4D24F0' : '#FF723CD8');
  const glowColor = mode === 'eco' ? '#2AFFB044' : mode === 'street' ? '#7A66FF44' : '#FF5A2455';

  c.save();
  c.translate(right, 74);
  const scX = width / 212;
  const scY = Math.max(0.80, scX);
  c.scale(scX, scY);

  // 暗琥珀玻璃底与暖橙局部光晕
  flare(c, -44, 42, 68, 44, mode === 'eco' ? [38, 220, 155] : mode === 'street' ? [125, 102, 255] : [255, 92, 34], 0.22 + heat * 0.14);
  c.fillLinearGradient(-212, 0, 212, 76, -212, 0, 0, 0, ['#2A1D1600', '#3C261B8A', '#21130DCE'], [0, 0.5, 1], 3);
  c.fillRect(-88, 74, 88, 12, '#21130DCE', 0);

  // 发光切角轮廓
  c.setShadow(8, glowColor, 0, 0);
  c.beginPath();
  c.moveTo(-206, 0); c.lineTo(0, 0); c.lineTo(0, 86);
  c.lineTo(-82, 86); c.lineTo(-92, 75); c.lineTo(-206, 75);
  c.strokePath(rimColor, 2.2, 'butt', 'round');
  c.clearShadow();

  c.drawLine(-86, 12, -86, 64, '#F5DEC899', 1.8);
  label(c, compact || !mode ? name : name + '模式', -148, 38, compact ? 33 : 23, PURE, 112, 'center');

  c.setShadow(14, '#FFE5B488', 0, 0);
  if (code === 'S') {
    polygon(c, [
      -12,13, -20,25, -63,25, -63,36, -23,36, -12,47,
      -12,61, -23,73, -78,73, -69,60, -26,60, -26,48,
      -65,48, -76,37, -76,24, -65,13
    ], PURE);
  } else {
    label(c, code, -44, 43, 58, PURE, 68, 'center', 'heavy');
  }
  c.clearShadow();
  c.restore();
}

// T0 核心超宽车速数字（白炽双层发光 + 银灰斜杠前导零）
function speedometer(c, x, span, kmh, settings, drive, heat, batterySpec) {
  const scale = resolveScalePercent(settings.speedFontScale, 0.8, 1.15);
  const badge = Math.min(212, span * 0.255);
  const unitW = Math.min(104, span * 0.125);
  const available = span - badge - unitW - 28;
  const value = Number.isFinite(kmh) ? String(Math.round(Math.abs(kmh))) : '--';
  const showZero = value.length === 1 && settings.showLeadingZero !== false;
  const totalCols = value.length > 2 ? 3 : 2;
  const fullUnits = totalCols * 154 - 16; // 2位=292, 3位=446

  // 基准高度 146，全画幅无侧栏后车速视觉更具压迫感
  const h = Math.min(146 * scale, available / (fullUnits / 100) * 1.04);
  const digitsW = Math.min(available, (fullUnits / 100) * h);
  const y = 166 - h / 2;
  const end = x + digitsW;
  const slotW = (138 / fullUnits) * digitsW;
  const glowTint = heat > 0.45 ? '#FF9A5C88' : '#E8FFF26E';

  if (showZero) {
    c.setShadow(6, '#000000AA', 0, 2);
    lettering(c, '0', x, y, h, 'rgba(182, 192, 208, 0.76)', slotW, false, 15.5);
    c.clearShadow();
  }

  const activeMaxW = showZero ? slotW : digitsW;
  const activeSpec = Number.isFinite(kmh) ? (batterySpec || null) : null;
  const unfilledOuter = activeSpec ? resolveSpeedUnfilledColor('#F4FFE8', activeSpec.fillColor) : '#F4FFE8';
  const unfilledCore = activeSpec ? resolveSpeedUnfilledColor(PURE, activeSpec.fillColor) : PURE;

  paintSpeedBatterySplit(
    c,
    {
      x: end - activeMaxW,
      y: y,
      w: activeMaxW,
      h: h,
      padX: Math.max(24, h * 0.35),
      padY: Math.max(12, h * 0.16)
    },
    activeSpec,
    function () {
      c.setShadow(24, glowTint, 0, 0);
      lettering(c, value, end, y, h, unfilledOuter, activeMaxW, true, 18.5, unfilledCore);
      c.clearShadow();
    },
    function (fillColor) {
      c.setShadow(24, glowTint, 0, 0);
      lettering(c, value, end, y, h, fillColor, activeMaxW, true, 18.5, fillColor);
      c.clearShadow();
    }
  );

  c.setShadow(8, '#000000BB', 0, 1);
  lettering(c, 'KMH', end + 14, y + h - 30, 28, PURE, unitW, false, 10.5);
  c.clearShadow();

  modeBadge(c, x + span, badge, drive, heat);
}

// 四排透明底矩阵速度带（超频时呈现白炽金 <-> 熔橙 <-> 炽红能量涌浪；未亮格透出公路光轨）
function matrix(c, x, width, state, regen) {
  const y = 316, h = 84;
  const mainW = width * 0.82;
  const cells = Math.max(20, Math.round(mainW / 18.4));
  const pitch = mainW / cells;
  const cellW = Math.max(4, pitch - 3.2);
  const tail = x + cells * pitch;
  const tailW = width - cells * pitch;
  const edge = state.ratio * width / pitch;

  const white = [252, 255, 236];
  const molten = [255, 118, 22];
  const fiery = [255, 24, 5];
  const mintHot = [212, 255, 238];
  const mintBase = [56, 255, 180];

  // 矩阵背后投射一层与当前车速区匹配的柔和自发光辉（不放不透明黑框！）
  const litSpan = Math.max(24, width * state.ratio);
  if (state.ratio > 0.04) {
    const auraRgb = regen ? [42, 235, 168] : mixRgb([210, 218, 255], [255, 36, 8], state.heat);
    flare(c, x + litSpan * 0.5, y + h * 0.5, litSpan * 0.58, h * 0.95, auraRgb, 0.24 + state.heat * 0.24);
  }

  // 超频高对比能量涌浪：炽烈猩红基底 + 左侧/行进波峰的白炽金->熔橙高反差渐变（还原实拍 49 KMH 冲击感）
  const breath = 0.5 + 0.5 * Math.sin(state.phase * 1.85 + 0.7);
  const waveCenter = ((state.phase * 0.36) % 1.50) - 0.30;

  for (let col = 0; col < cells; col++) {
    const u = cells > 1 ? col / (cells - 1) : 0;
    const p = ZeewhoUtils.clamp((edge - col) / 2.6, 0, 1);
    const left = x + col * pitch;

    let litColor;
    if (regen) {
      const rWave = Math.pow(0.5 + 0.5 * Math.cos((u * 1.6 + state.phase * 1.8) * Math.PI), 3);
      litColor = rgbStr(mixRgb(mintBase, mintHot, rWave * 0.72));
    } else if (state.heat > 0.01) {
      // 大面积保持深沉刺眼的猩红（#FF1805），仅波峰与左端起势区冲上熔橙与白炽金
      const distWave = Math.abs(u - waveCenter);
      const crest = Math.exp(-Math.pow(distWave / 0.22, 2)) * (0.28 + 0.72 * breath);
      const leftFlare = Math.pow(Math.max(0, 1 - u * 2.15), 1.9) * (0.45 + 0.55 * breath);
      const centerHeat = Math.exp(-Math.pow((u - 0.50) / 0.16, 2)) * 0.14;
      const heatLift = ZeewhoUtils.clamp(Math.max(crest, leftFlare) + centerHeat, 0, 1);

      const overRgb = heatLift < 0.58
        ? mixRgb(fiery, molten, heatLift / 0.58)
        : mixRgb(molten, white, (heatLift - 0.58) / 0.42);
      litColor = rgbStr(mixRgb(white, overRgb, state.heat));
    } else {
      litColor = '#F8FFEC';
    }

    for (let row = 0; row < 4; row++) {
      const top = y + row * 21.5;
      const cellH = 18;
      if (p < 1) {
        // 半透明烟熏玻璃未亮格，透出后方光轨公路
        c.fillRect(left, top, cellW, cellH, 'rgba(18, 22, 36, 0.50)', 1.2);
        c.fillRect(left + 1, top + 1, cellW - 2, cellH - 2, 'rgba(190, 200, 225, 0.16)', 0.8);
      }
      if (p > 0) {
        const wNow = cellW * p;
        const hNow = cellH * p;
        c.fillRect(left + (cellW - wNow) * 0.5, top + (cellH - hNow) * 0.5, wNow, hNow, litColor, 1.2);
      }
    }
  }

  // 右端高转红线精细水平扫光线（12 条细线 + 上下双角红括号）
  const tailLitW = Math.max(0, width * state.ratio - cells * pitch);
  const tailPulse = Math.exp(-Math.pow((1 - waveCenter) / 0.34, 2)) * breath;
  const tailRgb = regen
    ? mintBase
    : mixRgb(white, mixRgb(fiery, molten, tailPulse * 0.55), state.heat);
  const tailColor = rgbStr(tailRgb);

  for (let i = 0; i < 12; i++) {
    const sy = y + 5.5 + i * 6.4;
    c.fillRect(tail + 1, sy, tailW - 1, 2.2, regen ? 'rgba(60, 240, 175, 0.28)' : 'rgba(255, 52, 42, 0.44)', 0);
    if (tailLitW > 0) {
      c.fillRect(tail + 1, sy, Math.min(tailW - 1, tailLitW), 2.4, tailColor, 0);
    }
  }
  const bracketCol = regen ? MINT : '#FF3830';
  for (const bx of [tail + 1, tail + tailW * 0.76]) {
    for (const by of [y, y + h - 2]) {
      c.fillRect(bx, by, tailW * 0.24 - 1, 2.2, bracketCol, 0);
    }
  }
}

function energy(c, x, width, battery, unit, state) {
  const regen = battery.powerW < 0;
  const power = formatPowerParts(battery.powerW, unit, { autoKwThresholdW: 1000 });
  const color = regen ? MINT : PURE;
  const right = x + width;

  // 功率栏文案（仅用锐利暗投影保证可读性，不再用黑团糊住公路光束）
  c.setShadow(8, '#000000EE', 0, 1);
  if (regen) {
    c.setShadow(10, '#2AFFB088', 0, 0);
    label(c, '< REGEN', x, 297, 25, MINT, width * 0.34, 'left', 'heavy');
  } else {
    lettering(c, 'Power', x, 286, 22, PURE, 124, false, 11.5);
  }

  const unitW = lettering(c, power.unit, right, 286, 20, color, 58, true, 12);
  if (regen) c.setShadow(12, '#34FFB888', 0, 0);
  else c.setShadow(10, '#000000EE', 0, 1);
  lettering(c, power.num, right - unitW - 6, 274, 32, color, width * 0.48, true, 16.5);
  c.clearShadow();

  matrix(c, x, width, state, regen);

  // 三排高饱和电光紫-洋红微点阵 SOC 能量条（还原实拍紫蓝渐变点阵与右端发光端盖）
  const barY = 414, barH = 17;
  const soc = battery.soc, low = soc != null && soc <= 15;
  const frac = ZeewhoUtils.clamp((soc || 0) / 100, 0, 1);
  const charged = frac * width;

  // 细长深色玻璃底槽
  c.fillRect(x, barY, width, barH, 'rgba(8, 6, 22, 0.64)', 2);

  // 未充点阵底轨
  c.beginPath();
  for (let row = 0; row < 3; row++) {
    c.moveTo(x + 2, barY + 3.8 + row * 4.7);
    c.lineTo(right - 2, barY + 3.8 + row * 4.7);
  }
  c.strokePath('rgba(135, 130, 172, 0.34)', 2.4, 'butt', 'round', [2.5, 3]);

  if (charged > 2) {
    // 发光紫蓝-品红渐变底层光带
    c.save();
    c.clipRect(x, barY, charged, barH, 2);
    const barCols = low
      ? ['#FF242466', '#FF5656AA']
      : regen
        ? ['#00D49255', '#54FFBEAA']
        : ['#3E2CFF66', '#884CFF99', '#D678FFCC'];
    c.fillLinearGradient(x, barY, width, barH, x, barY, right, barY, barCols, null, 0);

    // 三排无缝平滑渐变高亮点阵（12段连续插值，杜绝色阶断层）
    const segs = 12;
    const cStart = low ? [255, 78, 78] : regen ? [52, 255, 178] : [118, 114, 255];
    const cMid = low ? [255, 126, 126] : regen ? [136, 255, 214] : [178, 146, 255];
    const cEnd = low ? [255, 192, 192] : regen ? [232, 255, 246] : [244, 212, 255];
    for (let sIdx = 0; sIdx < segs; sIdx++) {
      const tSeg = (sIdx + 0.5) / segs;
      const segRgb = tSeg < 0.5
        ? mixRgb(cStart, cMid, tSeg * 2)
        : mixRgb(cMid, cEnd, (tSeg - 0.5) * 2);
      const sx1 = x + (width / segs) * sIdx;
      const sx2 = Math.min(x + charged, x + (width / segs) * (sIdx + 1));
      if (sx2 <= sx1) break;
      c.beginPath();
      for (let row = 0; row < 3; row++) {
        c.moveTo(sx1, barY + 3.8 + row * 4.7);
        c.lineTo(sx2, barY + 3.8 + row * 4.7);
      }
      c.strokePath(rgbStr(segRgb), 2.5, 'butt', 'round', [2.5, 3]);
    }
    c.restore();

    // 右端高光端盖
    const tipColor = low ? '#FF6A6A' : regen ? '#9AFFDA' : '#E2A0FF';
    flare(c, x + charged, barY + barH * 0.5, 22, 14, low ? [255, 64, 64] : regen ? [64, 255, 185] : [196, 114, 255], 0.65);
    c.fillRect(x + charged - 5, barY + 1, 5, barH - 2, tipColor, 1);

    // 回充时高光脉冲向左疾驰
    if (regen && charged > 14) {
      const pPhase = (state.phase * 1.15) % 1;
      const px = x + (charged - 14) * (1 - (pPhase < 0 ? pPhase + 1 : pPhase));
      c.fillRect(px, barY + 1, 12, barH - 2, PURE, 1.5);
    }
  }

  // SOC / 电压 / 峰值功率（含 BMS SOH 或 IMU 倾角紧凑副显）
  const small = Math.min(21, width / 32);
  const textColor = low ? ALERT : PURE;
  c.setShadow(8, '#000000EE', 0, 1);
  const socW = lettering(c, 'SOC', x, 446, small, textColor, width * 0.13, false, 13);
  const numW = lettering(c, fixed(soc), x + socW + 12, 446, small, textColor, width * 0.13, false, 15);
  label(c, '%', x + socW + numW + 15, 448 + small * 0.60, small * 0.78, textColor, 22);
  const hw = state.hw;
  const voltMain = fixed(battery.voltage, 1) + ' V';
  const extraMid = hw && hw.imuActive && hw.leanDeg != null
    ? voltMain + '  ·  ' + formatHardwareImuSummary(hw).leanDirText
    : (hw && hw.soh != null ? voltMain + '  ·  SOH ' + Math.round(hw.soh) + '%' : voltMain);
  label(c, extraMid, x + width * 0.45, 456, 20, PURE, width * 0.34, 'center');

  const peak = regen ? battery.peakRegenW : battery.peakPowerW;
  const peakValue = battery.powerW == null || !Number.isFinite(peak) ? null :
    (regen ? Math.min : Math.max)(peak, battery.powerW);
  label(c, '峰值  ' + formatPowerParts(peakValue, unit, { autoKwThresholdW: 1000 }).full, right, 456, 21, color, width * 0.40, 'right');
  c.clearShadow();
}

// 底部半透明烟熏玻璃车况通栏（允许 3D 公路光轨透底穿透，保留全部 T1/T3 遥测与高对比投影）
function footer(c, w, data) {
  const tires = data.tire || {}, trip = data.trip || {}, drive = data.drive || {}, bat = data.battery || {};
  const fy = 516, fh = 76;
  c.fillLinearGradient(
    18, fy, w - 36, fh,
    0, fy, 0, fy + fh,
    ['rgba(4, 5, 14, 0.22)', 'rgba(3, 4, 12, 0.56)', 'rgba(2, 3, 10, 0.74)'],
    [0, 0.55, 1],
    3
  );
  c.fillRect(18, fy, w - 36, 1, 'rgba(255, 255, 255, 0.10)', 0);

  const start = 34, area = w - 68;
  const cols = [0, 0.26, 0.45, 0.64, 0.82, 1];
  const titles = ['胎压  bar', '总里程  km', '剩余里程  km', '本次里程  km', '电机 / 电池  °C'];
  const values = ['', fixed(trip.odometerKm), fixed(trip.rangeKm), fixed(trip.distanceKm, 1)];

  c.setShadow(7, '#000000F0', 0, 1);
  for (let i = 0; i < 5; i++) {
    const x = start + cols[i] * area;
    const space = (cols[i + 1] - cols[i]) * area;
    if (i) c.drawLine(x - 16, fy + 16, x - 16, fy + 60, 'rgba(235, 240, 255, 0.42)', 1.2);
    label(c, titles[i], x, fy + 20, 16.5, MUTED, space - 24);
    if (i === 0) {
      [tires.frontBar, tires.rearBar].forEach((v, index) => {
        const bad = v != null && (v < 1.8 || v > 3.2);
        const pos = x + index * space * 0.46;
        label(c, (index ? '后' : '前') + (bad ? '!' : ''), pos, fy + 53, 15.5, bad ? ALERT : PURE, 24);
        lettering(c, fixed(v, 1), pos + 26, fy + 40, 22, bad ? ALERT : PURE, space * 0.44 - 32, false, 16);
      });
    } else if (i === 4) {
      const hw = data._hw;
      const tempTxt = hw && hw.mosTempC != null
        ? (fixed(drive.motorTempC) + '/' + fixed(bat.tempC) + '/' + Math.round(hw.mosTempC))
        : (fixed(drive.motorTempC) + ' / ' + fixed(bat.tempC));
      label(c, tempTxt, x, fy + 52, hw && hw.mosTempC != null ? 21 : 25, PURE, space - 4);
    } else {
      lettering(c, values[i], x, fy + 39, 24, PURE, space - 30, false, 16);
    }
  }
  c.clearShadow();
}

ZeewhoTheme.register({
  onInit(env, state) {
    state.env = env;
    state.phase = 0;
    state.wasHot = false;
    state.shiftBurst = 0;
  },
  onRender(c, data, state) {
    const hw = resolveHardwareTelemetry(data);
    data = enrichTelemetryFrame(data, hw);
    state.hw = hw;

    const layout = resolveLayoutAPI(), m = layout.metrics(data, state);
    const settings = data.settings || {}, drive = data.drive || {}, battery = data.battery || {};
    const kmh = (data.speed || {}).kmh, speed = Math.abs(kmh || 0);
    const shift = ZeewhoUtils.clamp(Number(settings.shiftKmh) || 35, 20, 120);
    const nav = Boolean(data.nav && data.nav.active);
    const dt = (data.time || {}).dt || 0;
    const isRegen = battery.powerW < 0;

    const ratio = ZeewhoUtils.clamp(speed / shift, 0, 1);
    const isHot = speed >= shift && !isRegen;
    if (isHot && state.wasHot === false && dt > 0) state.shiftBurst = 1;
    state.wasHot = isHot;

    state.heat = ZeewhoUtils.damp(state.heat == null ? (isHot ? 1 : 0) : state.heat, isHot ? 1 : 0, 10, dt);
    state.regen = ZeewhoUtils.damp(state.regen == null ? (isRegen ? 1 : 0) : state.regen, isRegen ? 1 : 0, 9, dt);
    state.ratio = ZeewhoUtils.damp(state.ratio == null ? ratio : state.ratio, ratio, 14, dt);
    state.lean = ZeewhoUtils.damp(state.lean == null ? (hw.leanDeg || 0) : state.lean, hw.leanDeg || 0, 8, dt);
    state.motion = ZeewhoUtils.damp(state.motion == null ? Math.min(1.85, 0.24 + speed / 38) : state.motion, Math.min(1.85, 0.24 + speed / 38), 7, dt);
    state.shiftBurst = ZeewhoUtils.damp(state.shiftBurst || 0, 0, 4.5, dt);
    state.nav = ZeewhoUtils.damp(state.nav || 0, nav ? 1 : 0, 12, dt);

    // 静止与低速保持柔和前行流动，加速后极速冲刺，回充时平滑逆向回收
    if (settings.showTrails !== false) {
      const dir = 1 - state.regen * 1.75;
      state.phase += state.motion * dt * 1.05 * dir;
    }

    c.clear(BG);
    const u = Math.min(m.safe.h / 600, m.safe.w / 960);
    if (u <= 0) return;
    const w = m.safe.w / u;
    const body = w - state.nav * (Math.min(w * 0.40, w - 548) + 12);
    const pad = Math.min(44, Math.max(26, body * 0.038));
    const x = pad;
    const right = body - pad;
    const left = m.safe.x;
    const top = m.safe.y + (m.safe.h - 600 * u) / 2;

    // 导航视口采用宿主像素坐标；只收窄主舞台，顶底栏与外框保持全宽。
    if (nav && w - body > 42) {
      c.drawNavViewport(left + (body + 5) * u, top + 62 * u, (w - body - 24) * u, 444 * u, {
        style: 'seamless', bgColor: '#0A0F1A', accentColor: '#47DEFF', radius: 10 * u, alpha: state.nav
      });
    }

    c.save();
    c.translate(left, top);
    c.scale(u, u);

    c.save();
    c.clipRect(0, 0, body, 600, 0);
    highway(c, body, state);
    energy(c, x, right - x, battery, settings.powerUnit || 'kW', state);
    c.restore();

    frame(c, w, state.heat);
    header(c, w, data, hw);
    const speedBatterySpec = resolveSpeedBatteryFill(data, MINT);
    speedometer(c, x, right - x, kmh, settings, drive, state.heat, speedBatterySpec);
    footer(c, w, data);
    c.restore();

    layout.drawScreenInfo(c, m, {
      align: 'top-left', margin: 58 * u, bg: '#0E1324', border: '#84EDFF', color: INK
    });
  }
});
