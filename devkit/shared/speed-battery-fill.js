// ZEEWHO Shared Speed Battery Fill Helpers (build-time inlined via `// @include shared/speed-battery-fill.js`)
// 为所有 JS 主题提供统一的「速度数字电量色差」解析、对比度保护与水平水位线裁剪能力，
// 优先联动 ZeewhoApp 透传的 `data.speedBatteryFill`，同时兼容 devkit/studio.html 与旧版 App。

const _SBF_CRITICAL_COLOR = "#FF3B30";
const _SBF_LOW_WARN_COLOR = "#FF8A00";
const _SBF_DEFAULT_FALLBACK_COLOR = "#34C759";

function _sbfClamp(v, lo, hi) {
  if (typeof ZeewhoUtils !== "undefined" && ZeewhoUtils && typeof ZeewhoUtils.clamp === "function") {
    return ZeewhoUtils.clamp(v, lo, hi);
  }
  return v < lo ? lo : (v > hi ? hi : v);
}

function _sbfParseColor(color) {
  if (typeof color !== "string") return null;
  const s = color.trim();
  if (!s) return null;

  if (s[0] === "#") {
    const hex = s.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      const a = hex.length === 4 ? parseInt(hex[3] + hex[3], 16) / 255 : 1;
      if (isFinite(r) && isFinite(g) && isFinite(b) && isFinite(a)) return [r, g, b, a];
      return null;
    }
    if (hex.length === 6 || hex.length === 8) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
      if (isFinite(r) && isFinite(g) && isFinite(b) && isFinite(a)) return [r, g, b, a];
      return null;
    }
    return null;
  }

  const m = /^rgba?\(\s*([0-9.+-]+)\s*,\s*([0-9.+-]+)\s*,\s*([0-9.+-]+)(?:\s*,\s*([0-9.+-]+))?\s*\)$/i.exec(s);
  if (m) {
    const r = _sbfClamp(Math.round(Number(m[1])), 0, 255);
    const g = _sbfClamp(Math.round(Number(m[2])), 0, 255);
    const b = _sbfClamp(Math.round(Number(m[3])), 0, 255);
    const a = m[4] != null ? _sbfClamp(Number(m[4]), 0, 1) : 1;
    if (isFinite(r) && isFinite(g) && isFinite(b) && isFinite(a)) return [r, g, b, a];
  }
  return null;
}

function _sbfNormalizeFillColor(raw, fallback) {
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (_sbfParseColor(trimmed)) return trimmed;
  }
  if (typeof fallback === "string") {
    const trimmedFb = fallback.trim();
    if (_sbfParseColor(trimmedFb)) return trimmedFb;
  }
  return _SBF_DEFAULT_FALLBACK_COLOR;
}

function resolveSpeedBatteryFill(data, fallbackBaseColor, opts) {
  const o = opts || {};
  const hostCfg = data && data.speedBatteryFill;

  if (hostCfg !== undefined && hostCfg !== null) {
    if (hostCfg.enabled === false) return null;
    if (hostCfg.enabled === true) {
      const rawSoc = hostCfg.soc != null ? Number(hostCfg.soc) : NaN;
      const rawFrac = hostCfg.fraction != null ? Number(hostCfg.fraction) : NaN;
      let soc = NaN;
      let fraction = NaN;

      if (isFinite(rawSoc)) {
        soc = _sbfClamp(rawSoc, 0, 100);
        fraction = isFinite(rawFrac) ? _sbfClamp(rawFrac, 0, 1) : (soc / 100);
      } else if (isFinite(rawFrac)) {
        fraction = _sbfClamp(rawFrac, 0, 1);
        soc = fraction * 100;
      } else {
        return null;
      }

      const isCritical = soc <= 15;
      const isLowWarn = soc <= 30;
      const thresholdFallback = isCritical
        ? _SBF_CRITICAL_COLOR
        : (isLowWarn ? _SBF_LOW_WARN_COLOR : fallbackBaseColor);
      const fillColor = _sbfNormalizeFillColor(hostCfg.fillColor, thresholdFallback);
      return {
        soc: soc,
        fraction: fraction,
        fillColor: fillColor,
        isLowWarn: isLowWarn,
        isCritical: isCritical
      };
    }
  }

  const rawSoc = o.soc !== undefined
    ? o.soc
    : (data && data.battery ? data.battery.soc : null);
  if (rawSoc === null || rawSoc === undefined || rawSoc === "") return null;
  const numSoc = Number(rawSoc);
  if (!isFinite(numSoc)) return null;

  const soc = _sbfClamp(numSoc, 0, 100);
  const fraction = soc / 100;
  const isCritical = soc <= 15;
  const isLowWarn = soc <= 30;
  const fillColor = isCritical
    ? _SBF_CRITICAL_COLOR
    : (isLowWarn
      ? _SBF_LOW_WARN_COLOR
      : _sbfNormalizeFillColor(fallbackBaseColor, _SBF_DEFAULT_FALLBACK_COLOR));

  return {
    soc: soc,
    fraction: fraction,
    fillColor: fillColor,
    isLowWarn: isLowWarn,
    isCritical: isCritical
  };
}

function resolveSpeedUnfilledColor(baseColor, fillColor) {
  const baseRgba = _sbfParseColor(baseColor);
  const fillRgba = _sbfParseColor(fillColor);
  if (!baseRgba || !fillRgba) return baseColor || "#FFFFFF";

  const diff = (
    Math.abs(baseRgba[0] - fillRgba[0]) +
    Math.abs(baseRgba[1] - fillRgba[1]) +
    Math.abs(baseRgba[2] - fillRgba[2])
  ) / 255;

  if (diff >= 0.42) return baseColor;

  const targetAlpha = _sbfClamp(baseRgba[3] * 0.30, 0.25, 0.35);
  const r = Math.round(baseRgba[0] * 0.82);
  const g = Math.round(baseRgba[1] * 0.82);
  const b = Math.round(baseRgba[2] * 0.82);
  return "rgba(" + r + ", " + g + ", " + b + ", " + targetAlpha.toFixed(3) + ")";
}

function paintSpeedBatterySplit(ctx, bounds, spec, drawUnfilled, drawFilled) {
  if (!spec || !isFinite(spec.fraction) || spec.fraction <= 0.001) {
    if (typeof drawUnfilled === "function") drawUnfilled();
    return;
  }
  if (spec.fraction >= 0.999) {
    if (typeof drawFilled === "function") drawFilled(spec.fillColor);
    return;
  }
  if (!bounds || !isFinite(bounds.x) || !isFinite(bounds.y) || !isFinite(bounds.w) || !isFinite(bounds.h) || bounds.h <= 0) {
    if (typeof drawUnfilled === "function") drawUnfilled();
    return;
  }

  const padX = bounds.padX != null && isFinite(bounds.padX)
    ? Math.max(0, bounds.padX)
    : Math.max(24, bounds.h * 0.45);
  const padY = bounds.padY != null && isFinite(bounds.padY)
    ? Math.max(0, bounds.padY)
    : Math.max(8, bounds.h * 0.16);

  const frac = _sbfClamp(spec.fraction, 0, 1);
  const splitY = bounds.y + bounds.h * (1 - frac);
  const clipX = bounds.x - padX;
  const clipW = bounds.w + padX * 2;
  const topY = bounds.y - padY;
  const botY = bounds.y + bounds.h + padY;

  if (typeof drawUnfilled === "function" && splitY > topY) {
    ctx.save();
    ctx.clipRect(clipX, topY, clipW, splitY - topY);
    drawUnfilled();
    ctx.restore();
  }

  if (typeof drawFilled === "function" && botY > splitY) {
    ctx.save();
    ctx.clipRect(clipX, splitY, clipW, botY - splitY);
    drawFilled(spec.fillColor);
    ctx.restore();
  }
}

function _sbfCloneStyle(style, overrides) {
  const out = {};
  if (style) {
    const keys = Object.keys(style);
    for (let i = 0; i < keys.length; i++) {
      out[keys[i]] = style[keys[i]];
    }
  }
  if (overrides) {
    const oKeys = Object.keys(overrides);
    for (let i = 0; i < oKeys.length; i++) {
      const k = oKeys[i];
      if (overrides[k] === undefined) {
        delete out[k];
      } else {
        out[k] = overrides[k];
      }
    }
  }
  out.skipBatteryFill = true;
  return out;
}

function drawSpeedBatteryText(ctx, text, x, y, style, spec, opts) {
  const str = String(text);
  const s = style || {};
  const o = opts || {};
  const size = Number(s.size) || 20;
  const gradColors = Array.isArray(o.gradientColors) && o.gradientColors.length >= 2
    ? o.gradientColors
    : null;
  const baseColor = s.color || (gradColors ? gradColors[0] : "#FFFFFF");
  const baseStyle = _sbfCloneStyle(s, null);

  if (!spec || !isFinite(spec.fraction)) {
    if (gradColors) {
      ctx.drawGradientText(str, x, y, gradColors, baseStyle);
    } else {
      ctx.drawText(str, x, y, baseStyle);
    }
    return;
  }

  const measured = typeof ctx.measureText === "function" ? ctx.measureText(str, baseStyle) : null;
  let w = measured && isFinite(measured.width) && measured.width > 0
    ? measured.width
    : str.length * size * 0.62;
  if (s.maxWidth && isFinite(s.maxWidth) && s.maxWidth > 0) {
    w = Math.min(w, s.maxWidth);
  }

  const align = s.align || "left";
  const leftX = align === "center"
    ? (x - w * 0.5)
    : (align === "right" ? (x - w) : x);

  const glyphRatio = o.glyphHeightRatio && isFinite(o.glyphHeightRatio) ? o.glyphHeightRatio : 0.72;
  const glyphH = size * glyphRatio;
  const baseline = s.baseline || "top";
  let glyphTop = y;
  if (baseline === "middle") {
    glyphTop = y - glyphH * 0.5;
  } else if (baseline === "bottom") {
    glyphTop = y - glyphH;
  } else {
    glyphTop = y + size * ((1 - glyphRatio) * 0.5);
  }
  if (o.yOffset && isFinite(o.yOffset)) {
    glyphTop += o.yOffset;
  }

  const skewAbs = Math.abs(Number(s.skew) || 0);
  const padX = Math.max(24, size * 0.48) + (skewAbs > 0 ? skewAbs * (Math.abs(y) + size) : 0);
  const padY = Math.max(8, size * 0.22);

  if (s.strokeColor && s.strokeWidth) {
    ctx.drawText(str, x, y, _sbfCloneStyle(s, {
      color: "rgba(0, 0, 0, 0)",
      glowColor: undefined
    }));
  }

  const unfilledColor = o.unfilledColor || resolveSpeedUnfilledColor(baseColor, spec.fillColor);
  const useGradientForUnfilled = gradColors && unfilledColor === baseColor;
  const unfilledStyle = _sbfCloneStyle(s, {
    color: unfilledColor,
    strokeColor: undefined,
    strokeWidth: undefined,
    glowColor: o.keepUnfilledGlow ? s.glowColor : undefined
  });
  const filledStyle = _sbfCloneStyle(s, {
    color: spec.fillColor,
    strokeColor: undefined,
    strokeWidth: undefined
  });

  paintSpeedBatterySplit(
    ctx,
    { x: leftX, y: glyphTop, w: w, h: glyphH, padX: padX, padY: padY },
    spec,
    function () {
      if (useGradientForUnfilled) {
        ctx.drawGradientText(str, x, y, gradColors, unfilledStyle);
      } else {
        ctx.drawText(str, x, y, unfilledStyle);
      }
    },
    function (fillColor) {
      filledStyle.color = fillColor;
      ctx.drawText(str, x, y, filledStyle);
    }
  );
}
