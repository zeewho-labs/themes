# ZEEWHO Themes 开发规范与 AI 创作指南

本文件既是本仓库的主题开发、设计与提交规范，也可完整粘贴给任意 AI（ChatGPT / Claude / Cursor 等）并附上视觉风格描述（例如「帮我做一个极简机械指针风格的极核仪表」），直接生成可导入 ZEEWHO 的合规主题源码。

## 一、硬性沙箱与包结构红线

1. 输出两个核心文件：`manifest.json` 和 `theme.js`（如需纯声明式拖拽布局则输出 `manifest.json` + `layout.json`）。
2. `manifest.json` **不要写 `engine` 或 `entry` 字段**，App 按根目录是否存在 `theme.js` / `layout.json` 自动识别。
3. 禁止使用任何 emoji（包括文案、设置项与图表标签），图标用矢量几何或简短中文/英文。
4. `theme.js` 运行在离线 `JavaScriptCore` 沙箱，**严禁调用** `window`、`document`、`fetch`、`XMLHttpRequest`、`setTimeout`、`setInterval`。
5. 每帧纯同步绘制，动画平滑统一使用 `ZeewhoUtils.damp(current, target, lambda, data.time.dt)`。
6. 所有可能缺失的传感器字段（`soc`、`powerW`、`voltage`、`gear`、`tire.frontBar`、`nav` 等）都可能为 `null`，必须优雅降级显示 `--`。

## 二、骑行仪表设计首要原则

制作任何仪表主题（包括车机复刻、动漫/IP 联名与原创视觉风格主题）时，必须以**骑行瞬时可读性（0.2–0.3 秒余光扫视）、字段重要性分级、版式骨架多样化与风格忠实还原、兼顾昼夜骑行观感**为最高优先级，禁止为了追求大幅插画或海报感而挤压核心骑行数据。

1. **可读性与防眩光优先**：
   - 优先采用低反射暗色座舱底色与高对比度数字排版，保障强光清晰与夜间不刺眼；避免用大面积亮白底或高饱和插画挤压遥测数据到窄边栏。
   - 所有动态数值统一启用 `monoDigits: true` 等宽数字，杜绝加减速时数字左右抖动。
   - 装饰图形与 IP 形象须克制融入仪表结构（如表环缺口、HUD 支架、表冠微标、指针游标、边框切角与主题配色），**绝不遮挡或干扰刻度与读数**。
2. **版式骨架多样化与风格忠实还原（严禁套用单一公版）**：
   - **严禁将所有主题锁定在单一固定的「中央 270° 圆环表 + 左右四卡片」（`ZeewhoLayout.threeZone`）模板中！**
   - 当复刻特定车机系统、参考实拍视频或鲜明工业设计 UI（如小米 SU7 无边框翻转仪表、澎湃座舱舞台、MotoGP/F1 横向速度/转速带、双圆机械指针表、极简战斗机 HUD 等）时，必须忠实还原目标原型的原生空间拓扑、无边框留白比例与视觉层级，绝不将其强行塞入通用四卡片网格。
   - 对于原创或 IP 主题，鼓励探索多元座舱拓扑（无边框 HUD 括号舞台、线性/弧形速度带、偏心/双表盘、非对称分栏舞台、经典三区座舱等），只需避免「全屏高亮海报把车速挤到不可读角落」即可。
3. **字段重要性分级（T0 → T3）**：
   - **T0 核心焦点（黄金视区核心、最大字号）**：实时车速（配直观刻度弧、滚动速度梯或线性标尺/红区）、档位与骑行模式、定速巡航、故障告警。
   - **T1 一级生命线（核心副视区醒目字号）**：剩余电量 `SOC` + 预计续航 `rangeKm`（突出展示）+ 电压；实时功率 `powerW`（正向输出与负向回充 `REGEN` 颜色/方向明显区分）+ 峰值；本次里程 `distanceKm`；独立双轮胎压 `frontBar / rearBar`（异常气压标红预警）。
   - **T2 顶部状态眉栏**：时钟 `hhmm`、BLE/GPS 连接与测速源状态、手机电量 `phoneBatteryPct`（复刻特定车机时可遵循其原生顶栏状态排布）。
   - **T3 底部车况通栏**：总里程 `odometerKm`、电机/电池温度、电芯压差 `vdiffV`、实时航向 `headingDeg`。
4. **导航分屏无损切换**：
   - 开启高德导航（`data.nav && data.nav.active`）时，应顺应主题原生空间拓扑平滑集成 `drawNavViewport`（如主舞台左移右侧分屏、无边框中央舞台无缝嵌入或分栏让位），并将被地图区域覆盖的胎压、本次里程等关键行车字段自动兜底保留在常驻区域，确保关键骑行数据零丢失。

## 三、设置项与界面文案命名规范

1. **禁止多余修饰语、状语与括号解释**：
   - 设置项 `label` 与 `options` 统一使用简洁、直接的名词短语，禁止附加「主题」「风格」「样式」「驱动源」「自定义」「预警」「专卡」「外侧流光」等冗余后缀或装饰词（例如一律写 `骑行模式`，禁止写 `骑行模式主题` / `驾驶模式风格`；一律写 `主色`，禁止写 `自定义主色` / `主题主色`）。
   - 选项文案禁止使用「自动」「始终」「跟随」等状语式表述，改用清晰的名词化状态表达（例如 `车辆同步`、`模式联动`、`自适应`、`W`、`kW`）。
   - 除数值滑杆保留必要单位（如 `(%)`、`(km/h)`）外，禁止在标签与选项里附加括号举例或解释（例如写 `显示前导零` 而非 `显示前导零 (085)`，写 `车速` / `功率` / `转速` 而非 `车速 (×10 km/h)`）。
2. **跨主题同类设置项统一命名**：
   - 布尔开关（`type: "bool"`）统一保留 `显示` 前缀：`显示屏幕信息`、`显示顶底状态栏`、`显示胎压`、`显示氛围灯柱`、`显示前导零`。
   - 通用设置项统一名称与选项格式：`骑行模式`（默认同步项写 `车辆同步`，手动挡位选项仅允许三档标准骑行状态：`eco` 经济 / `street` 街道 / `sport` 运动，禁止虚构 `舒适`、`标准`、`雨地`、`赛道`、`自定义` 等不存在的车辆状态）、`功率单位`（选项顺序统一为 `["自适应", "W", "kW"]`）、`主色` / `辅色`、`车速字号 (%)`、`顶底栏字号 (%)`。
3. **屏内遥测文案一致且克制**：
   - 同一主题及跨主题的核心指标使用统一字段名（如统一使用 `实时功率`，不混用 `当前功率` / `瞬时功率`），避免不必要的次级说明标签，让版式与层级本身传达信息。
   - 骑行状态与行驶挡位严格区分：行驶挡位 `data.drive.gear` 仅 `P`（驻车）/ `D`（行驶）/ `R`（倒档）；骑行状态 `data.drive.mode` 仅 `"eco"`（经济）/ `"street"`（街道）/ `"sport"`（运动）三档，屏内中文展示统一用 `经济` / `街道` / `运动`（英文展示用 `ECO` / `STREET` / `SPORT`）。

## 四、响应式适配、公共模块复用与仓库提交规范

- **全画幅响应式适配**：主题统一采用 `layoutMode: "responsive"` 并优先基于内置标准响应式布局框架 `ZeewhoLayout` 全画幅铺满适配多分辨率车机屏（其中 `ZeewhoLayout.metrics`、`inset`、`fitRect`、`coverRect`、`drawScreenInfo` 为标准响应式底座，而 `ZeewhoLayout.threeZone` **严格仅作为选择经典三区布局主题的可选便捷辅助函数，绝非强制布局网格**；无黑边，以极核全屏 `1024×600` / 对齐帧 `1024×592` 为主基准，同时兼顾极核窗口 `1024×480`、AE3 `1600×770`、16:9 `848×480`、`800×480` 及超宽屏 `1920×720`），并在 `manifest.settings` 中统一提供 `showScreenInfo`（「显示屏幕信息」）开关，开启后通过 `ZeewhoLayout.drawScreenInfo` 清晰展示当前屏幕分辨率与比例。
- **优先复用 `devkit/shared/` 公共模块**：
  - 在 `theme.js` 顶部使用 `// @include shared/<name>.js` 引入仓库共享模块，**优先复用已有公共函数，避免在各主题中重复手写布局兜底、功率单位解析、压差分级、字号缩放、航向方位或颜色工具**。
  - `devkit/theme_cli.py`（`dev`/`check`/`pack`）、`devkit/build_feed.py`、`devkit/render_previews.py` 与 `devkit/build_pages.py` 已统一接入构建内联，会在校验、本地热重载预览、无头截图、在线站点构建与打 `.zip` 包时自动展开为独立单文件（含去重、路径校验与循环依赖检测），无需改动 App 端。
  - 当前内置模块与函数：
    - `shared/layout-fallback.js`：`resolveLayoutAPI`、`makeRect`、`copyMetricsWithSafe`
    - `shared/telemetry.js`：`RIDE_MODE_LABELS`、`normalizeRideMode`、`formatRideModeLabel`、`parsePowerUnitMode`、`resolvePowerUseKw`、`formatPowerParts`、`resolveVdiffStatus`、`resolveScalePercent`、`formatCompassDirection`、`isFiniteNumber`、`firstFiniteNumber`、`telemetryNumber`、`resolveHardwareTelemetry`、`enrichTelemetryFrame`、`formatHardwareSourceLabel`、`formatHardwareAlertText`、`formatHardwareBmsSummary`、`formatHardwareImuSummary`、`formatHardwareCtrlSummary`
    - `shared/color.js`：`sanitizeHexColor`、`hexToRgb`、`mixRgb`、`rgbStr`、`rgba`
    - `shared/speed-battery-fill.js`：`resolveSpeedBatteryFill`、`resolveSpeedUnfilledColor`、`paintSpeedBatterySplit`、`drawSpeedBatteryText`（统一联动 `data.speedBatteryFill` 与低电阈值色差，覆盖矢量多边形字形、逐位滚动数字与普通文本车速）
    - `shared/depth-parallax.js`：`stepParallaxSpring`、`updateGyroParallax`、`drawInterwovenEditorialWord`、`drawInterwovenSpeedBack`、`drawInterwovenSpeedFrontContour`、`dispatchThemeStateSounds`（统一支持 8 层 Depth Effect 角色主题的六轴陀螺仪 2.5D 双轴视差、Typography Interweaving 文字前后穿插与 10 态音效调度；对应脚手架 `python3 devkit/theme_cli.py init <dir> --template depth-character` 与完整规范见 `docs/DEPTH_CHARACTER_THEME_TEMPLATE.md`）
  - **沉淀新公共函数可提 PR**：若开发过程中抽出了具备跨主题复用价值的纯逻辑工具（满足离线 `JavaScriptCore` 沙箱红线、不绑定单个主题的特定视觉风格、保持已有接口向后兼容），欢迎补充到 `devkit/shared/` 并同步更新本节清单，单独或随主题一并提交 PR。
- **目录与预览图要求**：主题目录名必须与 `manifest.json` 的 `id` 完全一致，放在 `themes/<id>/` 下，并提供通过 `devkit/studio.html` 实渲染导出的 `1024x600` `preview.png`。
- **提交 PR 前自检**：必须运行 `python devkit/build_feed.py --check-only` 全量校验，并在浏览器预览工作台验证标准骑行、纯 GPS 缺省、低电/回充与导航分屏工况。
- **PR 提交边界**：贡献主题 PR 时只提交 `themes/<id>/` 源码与资源（如沉淀了跨主题公共函数，可一并提交 `devkit/shared/` 及文档更新），**不要手动修改 `dist/`、`feed.json`、`previews/` 或 `preview.md`**（合入 `main` 后由 `.github/workflows/build-feed.yml` 自动打包并更新订阅源与预览）。

## 五、`manifest.json` 模板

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
    "usesImu": false,
    "preferredFps": 15
  },
  "settings": [
    { "key": "accentColor", "type": "color", "label": "主色", "default": "#34C759" },
    { "key": "speedFontScale", "type": "number", "label": "车速字号 (%)", "min": 75, "max": 135, "step": 5, "default": 100 },
    { "key": "showScreenInfo", "type": "bool", "label": "显示屏幕信息", "default": false }
  ]
}
```

## 六、`theme.js` 接口速查

入口注册：

```js
ZeewhoTheme.register({
  onInit(env, state) { state.speed = 0; },
  onRender(ctx, data, state) { /* 绘图 */ }
});
```

- 坐标系：左上角 `(0, 0)`，角度 `0` 在 3 点钟方向、顺时针增加。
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
  - `data.battery`: `soc`, `voltage`, `current`, `powerW`, `peakPowerW`, `peakRegenW`, `tempC`, `mosTempC`, `vdiffV`, `cellMaxV`, `cellMinV`, `cellCount`, `soh`, `remainingAh`, `capacityAh`, `cycleCount`, `hasAlarm`, `brandId`, `isCharging`
  - `data.drive`: `gear`（行驶挡位 `"P"|"D"|"R"|null`）, `mode`（标准骑行状态键 `"eco"|"street"|"sport"|null`，与 0x59 01AA 一致，仅此三档）, `modeLabel`（标准骑行状态中文名 `"经济"|"街道"|"运动"|null`，展示用）, `isCruise`, `isFault`, `faultText`, `longitudinalG`, `leanDeg`, `rpm`, `motorTempC`, `controllerTempC`
  - `data.obd` / `data.controller` / `data.bms` / `data.imu` / `data.telemetry`：硬件透传对象（未连接或未开启时对应对象为 `null`，`data.telemetry` 为 `{}`；读取 `data.imu` 或 `data.telemetry["imu.*"]` 需在 `manifest.json` 声明 `capabilities.usesImu: true`，完整字段见 `docs/THEME_HARDWARE_TELEMETRY.md`）
  - `data.trip`: `rangeKm`, `odometerKm`, `distanceKm`, `durationSec`
  - `data.tire`: `frontBar`, `rearBar`, `frontTempC`, `rearTempC`
  - `data.nav`: `active`, `maneuver`, `turnDistanceM`, `remainDistanceM`, `remainTimeSec`, `roadName`, `nextRoadName`, `redLightSec`, `greenLight`
  - `data.time`: `nowSec`, `dt`, `hhmm`, `hhmmss`, `dateText`, `weekday`
  - `data.device`: `phoneBatteryPct`, `phoneCharging`, `bleConnected`, `vehicleName`
  - `data.screen`: `width`, `height`, `pixelWidth`, `pixelHeight`, `aspectRatio`, `aspectText`, `screenId`, `isPreview`, `showInfo`, `overlayHandledByHost`
  - `data.settings`: 用户在 App 中调节的参数字典
- 工具 `ZeewhoUtils`：`clamp`, `lerp`, `smoothstep`, `damp`, `formatDistance`, `formatDuration`, `formatPower`, `formatAspectRatio`。
- 响应式布局框架 `ZeewhoLayout`（`metrics` / `inset` / `fitRect` / `coverRect` / `drawScreenInfo` 为标准响应式底座，优先使用以避免手写 `resolveScreen` / `drawScreenInfoBadge` / `gcd` 样板代码；`threeZone` 严格仅为可选辅助函数，绝非强制布局网格）：
  - `ZeewhoLayout.metrics(data, state, { refW = 1024, refH = 600 })`：标准响应式基础度量，返回 `{ w, h, pw, ph, sx, sy, u, aspect, logicalAspect, aspectText, insets, safe, isNarrow, isUltraWide, showScreenInfo, hostHandled, px(v), py(v), sp(v) }`。
  - `ZeewhoLayout.inset(rect, top, right, bottom, left)`：标准内缩裁剪工具，支持 CSS 1/2/3/4 参简写，返回非负宽高的 `{ x, y, w, h, right, bottom }`。
  - `ZeewhoLayout.fitRect(container, targetAspect)` / `ZeewhoLayout.coverRect(container, targetAspect)`：标准等比适配 / 铺满矩形计算 `{ x, y, w, h, right, bottom, scale }`。
  - `ZeewhoLayout.drawScreenInfo(ctx, m, { bg, border, color, margin, align })`：标准屏幕信息角标，当 `m.showScreenInfo && !m.hostHandled` 时在 `m.safe` 内绘制高对比度分辨率/比例角标（若需隐藏可能冲突的角落装饰字，可判断 `m.showScreenInfo`）。
  - `ZeewhoLayout.threeZone(m, { navMix, topH, botH, padX, gap, leftRatio, rightRatio, navRatio })`：**【严格可选便捷辅助，绝非强制布局网格】** 仅供选择经典三区布局的主题快速生成 `{ topBar, botBar, body, left, center, right, nav, dial: { cx, cy, r }, wingAlpha }` 及 `navMix` 分屏过渡；车机复刻、无边框 HUD、线性速度带、双圆表或非对称舞台主题应直接基于 `metrics` / `inset` 自由构建原生空间拓扑。
  - 向后兼容提示：仓库内主题优先通过 `// @include shared/layout-fallback.js` 复用 `resolveLayoutAPI()`，无需各主题手写 `typeof ZeewhoLayout !== "undefined"` 降级样板；详见第四节。
