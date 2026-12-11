// ZEEWHO Shared Layout Fallback Helpers (build-time inlined via `// @include shared/layout-fallback.js`)

function makeRect(x, y, w, h) {
  const rw = Math.max(0, Number(w) || 0);
  const rh = Math.max(0, Number(h) || 0);
  return { x: x, y: y, w: rw, h: rh, right: x + rw, bottom: y + rh };
}

function copyMetricsWithSafe(m, safeRect) {
  return {
    w: m.w, h: m.h, pw: m.pw, ph: m.ph, sx: m.sx, sy: m.sy, u: m.u,
    aspect: m.aspect, logicalAspect: m.logicalAspect, aspectText: m.aspectText,
    insets: m.insets, safe: safeRect,
    isNarrow: m.isNarrow, isUltraWide: m.isUltraWide,
    showScreenInfo: m.showScreenInfo, hostHandled: m.hostHandled,
    px: m.px, py: m.py, sp: m.sp
  };
}

function resolveLayoutAPI() {
  if (typeof ZeewhoLayout !== "undefined") return ZeewhoLayout;
  const U = ZeewhoUtils;
  return {
    metrics(d, state, opts) {
      const refW = (opts && opts.refW) || 1024;
      const refH = (opts && opts.refH) || 600;
      const s = (d && d.screen) || (state && state.env) || {};
      const w = Math.max(160, Number(s.width) || refW);
      const h = Math.max(120, Number(s.height) || refH);
      const pw = Math.max(1, Math.round(Number(s.pixelWidth) || w));
      const ph = Math.max(1, Math.round(Number(s.pixelHeight) || h));
      const sx = w / refW;
      const sy = h / refH;
      const u = Math.min(sx, sy);
      const aspectText = s.aspectText || (typeof U.formatAspectRatio === "function"
        ? U.formatAspectRatio(pw, ph)
        : (pw / ph).toFixed(2) + ":1");
      const rawIn = (s && s.insets) || (state && state.env && state.env.insets) || {};
      const insets = {
        top: Math.max(0, Number(rawIn.top) || 0),
        right: Math.max(0, Number(rawIn.right) || 0),
        bottom: Math.max(0, Number(rawIn.bottom) || 0),
        left: Math.max(0, Number(rawIn.left) || 0)
      };
      const safe = makeRect(insets.left, insets.top, w - insets.left - insets.right, h - insets.top - insets.bottom);
      return {
        w: w, h: h, pw: pw, ph: ph, sx: sx, sy: sy, u: u,
        aspect: pw / ph, logicalAspect: w / h, aspectText: aspectText,
        insets: insets, safe: safe,
        isNarrow: (w / h) < 1.85, isUltraWide: (w / h) >= 2.3,
        showScreenInfo: Boolean((d && d.settings && d.settings.showScreenInfo) || (s && s.showInfo)),
        hostHandled: Boolean(s && s.overlayHandledByHost),
        px: v => v * sx, py: v => v * sy, sp: v => v * u
      };
    },
    inset(r, top, right, bottom, left) {
      const t = Number(top) || 0;
      const ri = right === undefined ? t : (Number(right) || 0);
      const b = bottom === undefined ? t : (Number(bottom) || 0);
      const l = left === undefined ? ri : (Number(left) || 0);
      return makeRect(r.x + l, r.y + t, r.w - l - ri, r.h - t - b);
    },
    threeZone(m, opts) {
      const o = opts || {};
      const navMix = U.clamp(o.navMix || 0, 0, 1);
      const u = m.u;
      const sf = m.safe;
      const topH = o.topH != null ? o.topH : Math.round(U.clamp(sf.h * 0.108, 36 * u, 64 * u));
      const botH = o.botH != null ? o.botH : Math.round(U.clamp(sf.h * 0.088, 30 * u, 52 * u));
      const padX = o.padX != null ? o.padX : Math.round(U.clamp(sf.w * 0.025, 16 * u, 36 * u));
      const gap = o.gap != null ? o.gap : Math.round(U.clamp(sf.w * 0.018, 12 * u, 26 * u));
      const bx = sf.x + padX;
      const by = sf.y + topH;
      const bw = Math.max(1, sf.w - padX * 2);
      const bh = Math.max(120, sf.h - topH - botH);
      const lr = o.leftRatio != null ? o.leftRatio : 0.255;
      const rr = o.rightRatio != null ? o.rightRatio : 0.255;
      const nr = o.navRatio != null ? o.navRatio : 0.42;
      const lw = Math.round(U.clamp(bw * U.lerp(lr, lr * 0.86, navMix), 150 * u, 340 * u));
      const rw = Math.round(U.clamp(bw * rr, 150 * u, 340 * u));
      const nw = Math.round(U.clamp(bw * nr, Math.min(240 * u, bw * 0.48), bw * 0.48));
      const rx = bx + bw - rw;
      const nx = bx + bw - nw;
      const cx1 = bx + lw + gap;
      const cx2 = U.lerp(rx - gap, nx - gap, navMix);
      const cw = Math.max(80, cx2 - cx1);
      return {
        topBar: makeRect(bx, sf.y, bw, topH),
        botBar: makeRect(bx, sf.bottom - botH, bw, botH),
        body: makeRect(bx, by, bw, bh),
        left: makeRect(bx, by, lw, bh),
        center: makeRect(cx1, by, cw, bh),
        right: makeRect(rx, by, rw, bh),
        nav: makeRect(nx, by, nw, bh),
        dial: { cx: cx1 + cw * 0.5, cy: by + bh * 0.5, r: Math.max(40, Math.min(cw * 0.47, bh * 0.47)) },
        wingAlpha: U.clamp(1 - navMix * 2.2, 0, 1)
      };
    },
    drawScreenInfo(ctx, m, opts) {
      if (!m || !m.showScreenInfo || m.hostHandled) return;
      const o = opts || {};
      const label = `${m.pw}×${m.ph} · ${m.aspectText}`;
      const fs = Math.max(10, Math.min(15, 12 * Math.max(0.8, m.u)));
      const style = { size: fs, font: "din", weight: "bold", align: "center", baseline: "middle", color: o.color || "#F1F5F9", monoDigits: true };
      const tw = ctx.measureText(label, style).width;
      const padX = Math.max(8, 10 * m.u);
      const margin = o.margin != null ? o.margin : Math.max(8, 12 * m.u);
      const pillW = Math.min(m.safe.w - margin * 2, tw + padX * 2);
      const pillH = Math.max(20, fs + 10 * Math.max(0.8, m.u));
      const align = o.align || "bottom-right";
      const isLeft = align.indexOf("left") >= 0;
      const isTop = align.indexOf("top") >= 0;
      const px = isLeft ? (m.safe.x + margin) : (m.safe.right - margin - pillW);
      const py = isTop ? (m.safe.y + margin) : (m.safe.bottom - margin - pillH);
      ctx.fillRect(px, py, pillW, pillH, o.bg || "rgba(12, 16, 24, 0.86)", pillH / 2);
      ctx.strokeRect(px, py, pillW, pillH, o.border || "rgba(255, 255, 255, 0.24)", 1, pillH / 2);
      ctx.drawText(label, px + pillW / 2, py + pillH / 2, style);
    }
  };
}
