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
