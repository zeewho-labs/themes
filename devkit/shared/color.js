// ZEEWHO Shared Color Helpers (build-time inlined via `// @include shared/color.js`)

function sanitizeHexColor(raw, fallback) {
  const s = String(raw || "").trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toUpperCase();
  return fallback;
}

function hexToRgb(hex, fallback) {
  const h = sanitizeHexColor(hex, fallback || "#FF5500").slice(1);
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16)
  ];
}

function mixRgb(a, b, t) {
  const k = ZeewhoUtils.clamp(t, 0, 1);
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k)
  ];
}

function rgbStr(rgb) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 1)`;
}

function rgba(rgb, alpha) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${ZeewhoUtils.clamp(alpha, 0, 1).toFixed(3)})`;
}
