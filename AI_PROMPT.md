# ZEEWHO Themes 仪表主题 AI 创作提示词

把本文件内容粘贴给任意 AI（ChatGPT / Claude / Cursor），再附上你想要的视觉风格描述（例如“帮我做一个极简机械指针风格的极核仪表”），即可直接生成可导入 ZEEWHO 的主题源码。

## 硬性规则

1. 输出两个核心文件：`manifest.json` 和 `theme.js`（如需纯声明式拖拽布局则输出 `manifest.json` + `layout.json`）。
2. `manifest.json` **不要写 `engine` 或 `entry` 字段**，App 按根目录是否存在 `theme.js` / `layout.json` 自动识别。
3. 禁止使用任何 emoji（包括文案与图表标签），图标用矢量几何或简短中文/英文。
4. `theme.js` 运行在离线 `JavaScriptCore` 沙箱，**严禁调用** `window`、`document`、`fetch`、`XMLHttpRequest`、`setTimeout`、`setInterval`。
5. 每帧纯同步绘制，动画平滑使用 `EasyConnUtils.damp(current, target, lambda, data.time.dt)`。
6. 所有可能缺失的传感器字段（`soc`、`powerW`、`voltage`、`gear`、`tire.frontBar`、`nav` 等）都可能为 `null`，必须优雅降级显示 `--`。

## `manifest.json` 模板

```json
{
  "schemaVersion": 1,
  "id": "com.author.my-theme",
  "name": "主题名称",
  "shortTag": "短标签",
  "version": "1.0.0",
  "minApiVersion": 1,
  "author": "作者名",
  "description": "一句话介绍",
  "appearance": "dark",
  "tags": ["scifi", "racing"],
  "layoutMode": "fixed",
  "referenceSize": { "width": 1024, "height": 480 },
  "capabilities": {
    "supportsNavigation": true,
    "usesMapBackdrop": true,
    "continuousDynamic": true,
    "preferredFps": 15
  },
  "settings": [
    { "key": "accentColor", "type": "color", "label": "主题主色", "default": "#34C759" }
  ]
}
```

## `theme.js` 接口速查

入口注册：

```js
EasyConnTheme.register({
  onInit(env, state) { state.speed = 0; },
  onRender(ctx, data, state) { /* 绘图 */ }
});
```

- 坐标系：左上角 `(0, 0)`，`1024 x 480`（`fixed` 模式自动等比适配所有车机屏）；角度 `0` 在 3 点钟方向、顺时针增加。
- 颜色：支持 `#RRGGBB`、`#RRGGBBAA`、`rgba(r,g,b,a)`。
- 绘图 `ctx`：
  - `save()`, `restore()`, `translate(dx, dy)`, `scale(sx, sy)`, `rotate(deg)`, `setAlpha(a)`, `setShadow(blur, color, ox, oy)`, `clearShadow()`, `clipRect(x, y, w, h, radius)`
  - `clear(color)`, `fillRect(x, y, w, h, color, radius)`, `strokeRect(x, y, w, h, color, lw, radius)`
  - `fillCircle(cx, cy, r, color)`, `strokeCircle(cx, cy, r, color, lw)`
  - `drawLine(x1, y1, x2, y2, color, lw, cap)`, `drawArc(cx, cy, r, startDeg, endDeg, color, lw, cap)`
  - `fillLinearGradient(x, y, w, h, x1, y1, x2, y2, colors, locations, radius)`, `drawRadialGlow(cx, cy, r, inner, outer)`
  - `beginPath()`, `moveTo(x, y)`, `lineTo(x, y)`, `quadTo(cpx, cpy, x, y)`, `pathArc(cx, cy, r, s, e, ccw)`, `pathRect(x, y, w, h, r)`, `closePath()`, `fillPath(color, evenOdd)`, `strokePath(color, lw, cap, join, dash)`, `clipPath(evenOdd)`
  - `drawText(text, x, y, { size, color, font, weight, align, baseline, monoDigits, skew, kern, glowColor, maxWidth })`
  - `drawGradientText(text, x, y, colors, style)`, `measureText(text, style)`
  - `drawImage(path, cx, cy, w, h, opts)`, `drawMedia(path, x, y, w, h, opts)`
  - `drawNavViewport(x, y, w, h, { style: "seamless" | "bezel", accentColor, bgColor, radius, alpha })`（仅在 `data.nav && data.nav.active` 时调用）
- 常用数据 `data`：
  - `data.speed`: `kmh`, `maxScaleKmh`, `maxKmh`, `avgKmh`, `source`, `history`
  - `data.battery`: `soc`, `voltage`, `current`, `powerW`, `peakPowerW`, `peakRegenW`, `tempC`, `vdiffV`, `isCharging`
  - `data.drive`: `gear`, `mode`, `isCruise`, `isFault`, `longitudinalG`, `leanDeg`, `rpm`, `motorTempC`, `controllerTempC`
  - `data.trip`: `rangeKm`, `odometerKm`, `distanceKm`, `durationSec`
  - `data.tire`: `frontBar`, `rearBar`, `frontTempC`, `rearTempC`
  - `data.nav`: `active`, `maneuver`, `turnDistanceM`, `remainDistanceM`, `remainTimeSec`, `roadName`, `nextRoadName`, `redLightSec`, `greenLight`
  - `data.time`: `nowSec`, `dt`, `hhmm`, `hhmmss`, `dateText`, `weekday`
  - `data.device`: `phoneBatteryPct`, `phoneCharging`, `bleConnected`, `vehicleName`
  - `data.settings`: 用户在 App 中调节的参数字典
- 工具 `EasyConnUtils`：`clamp`, `lerp`, `smoothstep`, `damp`, `formatDistance`, `formatDuration`, `formatPower`。
