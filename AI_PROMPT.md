# ZEEWHO Themes 仪表主题 AI 创作提示词

把本文件内容粘贴给任意 AI（ChatGPT / Claude / Cursor），再附上你想要的视觉风格描述（例如“帮我做一个极简机械指针风格的极核仪表”），即可直接生成可导入 ZEEWHO 的主题源码。

## 硬性规则

1. 输出两个核心文件：`manifest.json` 和 `theme.js`（如需纯声明式拖拽布局则输出 `manifest.json` + `layout.json`）。
2. `manifest.json` **不要写 `engine` 或 `entry` 字段**，App 按根目录是否存在 `theme.js` / `layout.json` 自动识别。
3. 禁止使用任何 emoji（包括文案与图表标签），图标用矢量几何或简短中文/英文。
4. `theme.js` 运行在离线 `JavaScriptCore` 沙箱，**严禁调用** `window`、`document`、`fetch`、`XMLHttpRequest`、`setTimeout`、`setInterval`。
5. 每帧纯同步绘制，动画平滑使用 `EasyConnUtils.damp(current, target, lambda, data.time.dt)`。
6. 所有可能缺失的传感器字段（`soc`、`powerW`、`voltage`、`gear`、`tire.frontBar`、`nav` 等）都可能为 `null`，必须优雅降级显示 `--`。

## 骑行观感与可读性设计规范（首要原则）

制作任何风格或 IP 联名仪表主题时，**必须优先保障骑行时的瞬时可读性（0.2–0.3 秒余光扫视）与字段重要性分级，基于传统仪表布局发散，而非一味追求大幅插画画面**：

1. **可读性优先于画面装饰**：
   - 优先采用防眩光暗色或高对比度仪表座舱底色，确保白天强光清晰可读、夜间骑行不刺眼；避免用大面积亮白底或高饱和插画挤压遥测数据到窄边栏。
   - 实时变动的数字统一启用 `monoDigits: true` 等宽数字，杜绝加速/减速时数字左右抖动。
   - 装饰图形与 IP 角色元素须克制融入表盘结构（如 270° 环表底部 90° 自然缺口徽章、表冠微标、指针游标、边框切角与主题配色），**严禁遮挡或干扰任何刻度与读数**。
2. **基于传统仪表架构发散**：
   - 推荐以传统两轮车/电摩三区对称仪表为骨架（中央主速度表盘 + 左右对称核心遥测翼舱 + 顶部状态眉栏 + 底部车况通栏），再结合主题风格在表圈形态、边框语言、能量弧与点缀动效上做差异化演进。
   - 避免「背景大图 + 角落挤字」的海报式排版，让屏幕主体空间服务于驾驶信息本身。
3. **字段重要性分级（T0 → T3）**：
   - **T0 核心主焦点（黄金视区中心、最大字号）**：实时车速（配直观刻度弧或线性标尺便于余光感知速度区间）、档位/骑行模式、定速巡航、故障告警。
   - **T1 一级生命线（左右主翼大字号）**：剩余电量 `SOC` 与预计续航 `rangeKm`（电动车核心关切，建议同框突出展示）及电压；实时功率 `powerW`（正向输出与负向回充 `REGEN` 颜色/方向明确区分）及峰值；本次里程 `distanceKm`；前后双轮胎压 `frontBar / rearBar`（异常气压高亮告警）。
   - **T2 顶部状态眉栏**：居中或醒目位置展示通勤大时钟 `hhmm`，两侧排布蓝牙/GPS 测速源状态与手机电量 `phoneBatteryPct`。
   - **T3 底部车况通栏**：稳重收纳总里程 `odometerKm`、电机/电池温度、电芯压差 `vdiffV` 与实时航向 `headingDeg`。
4. **导航分屏无损切换**：
   - 开启高德导航（`data.nav && data.nav.active`）时，主速度表盘与左翼核心模块平滑左移收窄，右侧让出宽敞清晰的 `drawNavViewport` 地图视口；非导航态右翼原本展示的胎压、本次里程等关键信息须自动兜底显示到左翼或底栏，确保导航中行车安全信息零丢失。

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
  "layoutMode": "responsive",
  "referenceSize": { "width": 1024, "height": 600 },
  "capabilities": {
    "supportsNavigation": true,
    "usesMapBackdrop": true,
    "continuousDynamic": true,
    "preferredFps": 15
  },
  "settings": [
    { "key": "accentColor", "type": "color", "label": "主题主色", "default": "#34C759" },
    { "key": "showScreenInfo", "type": "bool", "label": "显示屏幕信息", "default": false }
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

- 坐标系：左上角 `(0, 0)`，推荐使用 `layoutMode: "responsive"` 搭配内置全局布局框架 `EasyConnLayout` 全画幅铺满（无黑边；默认参考基准为极核全屏 `1024×600` / 编码对齐帧 `1024×592`，同时自适应极核窗口 `1024×480`、极核 AE3 `1600×770`、16:9 `848×480`、`800×480` 与超宽屏 `1920×720`）；角度 `0` 在 3 点钟方向、顺时针增加。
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
  - `data.screen`: `width`, `height`, `pixelWidth`, `pixelHeight`, `aspectRatio`, `aspectText`, `screenId`, `isPreview`, `showInfo`, `overlayHandledByHost`
  - `data.settings`: 用户在 App 中调节的参数字典
- 工具 `EasyConnUtils`：`clamp`, `lerp`, `smoothstep`, `damp`, `formatDistance`, `formatDuration`, `formatPower`, `formatAspectRatio`。
- 响应式布局框架 `EasyConnLayout`（优先使用，避免手写 `resolveScreen` / `drawScreenInfoBadge` / `gcd` 样板代码）：
  - `EasyConnLayout.metrics(data, state, { refW = 1024, refH = 600 })`：返回 `{ w, h, pw, ph, sx, sy, u, aspect, logicalAspect, aspectText, insets, safe, isNarrow, isUltraWide, showScreenInfo, hostHandled, px(v), py(v), sp(v) }`。
  - `EasyConnLayout.inset(rect, top, right, bottom, left)`：支持 CSS 1/2/3/4 参简写，返回非负宽高的 `{ x, y, w, h, right, bottom }`。
  - `EasyConnLayout.fitRect(container, targetAspect)` / `EasyConnLayout.coverRect(container, targetAspect)`：居中计算等比适配 / 铺满矩形 `{ x, y, w, h, right, bottom, scale }`。
  - `EasyConnLayout.threeZone(m, { navMix, topH, botH, padX, gap, leftRatio, rightRatio, navRatio })`：一键生成标准三区骑行座舱布局 `{ topBar, botBar, body, left, center, right, nav, dial: { cx, cy, r }, wingAlpha }`，自动随 `navMix` 平滑过渡导航分屏。
  - `EasyConnLayout.drawScreenInfo(ctx, m, { bg, border, color, margin, align })`：当 `m.showScreenInfo && !m.hostHandled` 时在 `m.safe` 内绘制高对比度分辨率/比例角标（若需隐藏可能冲突的角落装饰字，可判断 `m.showScreenInfo`）。
  - 向后兼容提示：如需兼容尚未内置 `EasyConnLayout` 的旧版 App，可通过 `typeof EasyConnLayout !== "undefined"` 提供精简降级实现。
