# ZEEWHO Themes（官方与社区仪表主题仓库）

本仓库是 **ZEEWHO** 车机投屏仪表的官方默认主题订阅源与主题开发套件仓库。

- ZEEWHO App 发布仓库（iOS 下载 / AltStore 源）：[https://github.com/zeewho-labs/zeewho-release](https://github.com/zeewho-labs/zeewho-release)（[最新版下载](https://github.com/zeewho-labs/zeewho-release/releases/latest)）
- 在线实时试驾（GitHub Pages）：[https://zeewho-labs.github.io/themes/](https://zeewho-labs.github.io/themes/)
- 主题预览画廊：[查看全部主题实机渲染预览（preview.md）](preview.md)
- 默认订阅源地址：`https://raw.githubusercontent.com/zeewho-labs/themes/main/feed.json`

## 一、快速导入到 App

1. 打开 App 进入「主题」画廊，滑到主题列表最底部，点击带加号的 **「导入主题」** 卡片。
2. 选择导入方式：
   - **本地 ZIP 文件**：选择 `.zip` 或 `.zhtheme` 压缩包（也支持从微信、文件 App 直接用本应用打开）。
   - **网络链接下载**：输入 `.zip` 直链或单主题索引 `.json`，支持实时字节进度与暂停/断点续传。
   - **主题订阅源**：默认已内置本仓库订阅源，可直接刷新、下载、续传或更新主题。
3. 所有已导入主题均支持在主题列表**长按卡片**执行「参数设置 / 载入自定义工坊编辑 / 导出 ZIP / 删除」。

## 二、主题包结构与自动识别规则

一个标准主题包为未加密的 `.zip`（Store 或 Deflate 压缩），无需填写 `engine` 或 `entry` 字段，App 按根目录文件自动识别：

```text
my-theme.zip
├── manifest.json          # 必填：元数据、布局模式、能力声明、字体与可调参数
├── preview.png            # 可选：画廊封面（建议 1024x600，极核全屏基准）
├── theme.js               # 脚本主题入口（自动走 JavaScriptCore 原生画布渲染）
├── layout.json            # 声明式主题入口（自动走自定义仪表引擎，可载入工坊拖拽编辑）
├── assets/                # 可选：PNG/JPG/WebP/GIF/APNG 图片动图、MP4/MOV 循环视频
└── fonts/                 # 可选：自定义 .ttf / .otf 字体
```

- 根目录有 `theme.js`：走 `JavaScriptCore` 沙箱同进程同步绘制到 `CVPixelBuffer`（锁屏后台持续出帧）。
- 根目录只有 `layout.json`：走声明式自定义仪表渲染，并支持载入「自定义工坊」继续拖拽编辑。
- 两者同时存在：优先使用 `theme.js` 渲染，同时保留 `layout.json` 供工坊二次编辑。
- 压缩包安全限额：下载上限 `50 MB`，解压总计上限 `100 MB`，单文件上限 `40 MB`，文件数上限 `200`；禁止符号链接、加密包与路径穿越。

## 三、主题创建方式

### 方式 1：使用本仓库自带的 DevKit（零 Node/npm 依赖）

只需本机有 Python 3：

```sh
git clone https://github.com/zeewho-labs/themes.git
cd themes

# 1. 创建脚本主题或声明式主题模板
python3 devkit/theme_cli.py init ./themes/com.yourname.mytheme --template script
# 或声明式模板：
python3 devkit/theme_cli.py init ./themes/com.yourname.mylayout --template declarative

# 2. 启动浏览器实时预览工作台（含多车机分辨率、8 组场景模拟、热重载与局域网真机导入链接）
python3 devkit/theme_cli.py dev ./themes/com.yourname.mytheme
# 可选：允许电脑和手机在页面顶部切换主题。此模式会将同级主题及安装包开放给局域网。
python3 devkit/theme_cli.py dev ./themes/com.yourname.mytheme --all-themes

# 3. 离线校验与打包发布
python3 devkit/theme_cli.py check ./themes/com.yourname.mytheme
python3 devkit/theme_cli.py pack ./themes/com.yourname.mytheme -o ./dist/com.yourname.mytheme.zip
```

### 方式 2：让 AI 直接生成

把本仓库根目录的 [AGENTS.md](AGENTS.md) 完整复制给 ChatGPT / Claude / Cursor，附上你想要的仪表风格描述即可产出合规的 `manifest.json` 和 `theme.js`。

### 方式 3：在 App 内零代码创作并导出

在 App 内打开「自定义仪表工坊」选好背景图/GIF/循环视频与自由拖拽字段，点击右上角「导出 ZIP」按钮，即可直接生成标准 `manifest.json` + `layout.json` 主题包分享给车友。

## 四、`manifest.json` 支持的字段

| 字段 | 类型 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- | --- |
| `schemaVersion` | `int` | 是 | - | 固定为 `1` |
| `id` | `string` | 是 | - | 唯一标识，匹配 `^[a-z0-9][a-z0-9._-]{2,63}$` |
| `name` | `string` | 是 | - | 显示名称（1–32 字符） |
| `version` | `string` | 是 | - | 版本号，如 `"1.0.0"` |
| `minApiVersion` | `int` | 否 | `1` | 所需最低脚本 API 版本 |
| `shortTag` | `string` | 否 | 按标签推导 | 画廊短标签（最多 12 字符） |
| `author` | `string` | 否 | `"第三方作者"` | 作者署名 |
| `authorUrl` | `string` | 否 | `null` | 作者主页链接 |
| `description` | `string` | 否 | `""` | 主题简介 |
| `preview` | `string` | 否 | `null` | 包内封面图相对路径（如 `"preview.png"`） |
| `appearance` | `string` | 否 | `"dark"` | `"dark"` 或 `"light"` |
| `tags` | `string[]` | 否 | `["minimal"]` | 可选：`racing` / `mechanical` / `scifi` / `minimal` / `pixel` / `navigation` |
| `layoutMode` | `string` | 否 | `"fixed"` | `"fixed"`（按 `referenceSize` 等比居中缩放）或 `"responsive"`（按实际像素自适配） |
| `referenceSize` | `object` | 否 | `{"width":1024,"height":480}` | `fixed` 模式逻辑画布宽高 |
| `capabilities` | `object` | 否 | 见下 | `supportsNavigation` / `usesMapBackdrop` / `continuousDynamic` / `usesImu` / `preferredFps`（整数，2–120 FPS；实际帧率取决于宿主和设备） |
| `fonts` | `array` | 否 | `[]` | 每项 `{"family": "字体名", "file": "fonts/xxx.ttf"}`（仅主题私有加载） |
| `settings` | `array` | 否 | `[]` | 最多 12 项可调参数，支持 `color` / `bool` / `number`（在 App 中自动渲染为滑杆，可用于独立声明车速/功率/里程/顶底栏等字段字号缩放百分比，含 `min`/`max`/`step`）/ `text` / `select` |

## 五、脚本主题 `theme.js` 支持的数据与绘图接口

通过 `ZeewhoTheme.register({ onInit(env, state), onRender(ctx, data, state), onSettingsChange(settings, state) })` 注册生命周期。沙箱禁用 `window`、`document`、`fetch`、`XMLHttpRequest`、`setTimeout`、`setInterval`；连续 5 帧异常触发自动熔断保护。

### `data` 实时遥测字段（缺失传感器统一为 `null`）

| 分组 | 字段 |
| --- | --- |
| `data.time` | `nowSec`, `dt`, `epochMs`, `hhmm`, `hhmmss`, `dateText`, `weekday` |
| `data.speed` | `kmh`, `source` (`"vehicle"\|"gps"\|"none"`), `vehicleKmh`, `gpsKmh`, `maxKmh`, `avgKmh`, `maxScaleKmh`, `history` |
| `data.drive` | `gear` (`"P"\|"D"\|"R"`), `mode` (`"eco"\|"street"\|"sport"`), `modeLabel` (`"经济"\|"街道"\|"运动"`), `runState`, `isCruise`, `isFault`, `faultText`, `longitudinalG`, `leanDeg`, `throttlePct`, `rpm`, `motorTempC`, `controllerTempC` |
| `data.battery` | `soc`, `voltage`, `current`, `powerW`, `busPowerW`, `peakPowerW`, `peakRegenW`, `tempC`, `mosTempC`, `vdiffV`, `cellMaxV`, `cellMinV`, `cellCount`, `soh`, `remainingAh`, `capacityAh`, `cycleCount`, `hasAlarm`, `brandId`, `nominalV`, `isCharging`, `source` (`"smart_bms"\|"vehicle_ble"\|"none"`), `energyWh` |
| `data.trip` | `rangeKm`, `odometerKm`, `distanceKm`, `durationSec` |
| `data.tire` | `frontBar`, `rearBar`, `frontTempC`, `rearTempC` |
| `data.gps` | `hasFix`, `accuracyM`, `headingDeg`, `altitudeM` |
| `data.nav` | `active`, `simpleMode`, `status`, `maneuver`, `turnDistanceM`, `remainDistanceM`, `remainTimeSec`, `roadName`, `nextRoadName`, `instruction`, `destination`, `redLightSec`, `greenLight`, `trafficLightDir`（非导航时为 `null`） |
| `data.device` | `phoneBatteryPct`, `phoneCharging`, `bleConnected`, `vehicleName` |
| `data.obd` / `data.controller` / `data.bms` / `data.imu` / `data.telemetry` | 硬件遥测原始透传与 61 项统一遥测变量表，详见 [THEME_HARDWARE_TELEMETRY.md](docs/THEME_HARDWARE_TELEMETRY.md) |
| `data.screen` | `width`, `height`, `pixelWidth`, `pixelHeight`, `aspectRatio`, `aspectText`, `screenId`, `isPreview`, `showInfo`, `overlayHandledByHost` |
| `data.settings` | 用户在 App 中调节的 `manifest.settings` 键值对 |

> 行驶挡位 `data.drive.gear` 仅包含 `P`（驻车）、`D`（行驶）、`R`（倒档）；骑行状态 `data.drive.mode` 是稳定的机器键，按 0x59 `01AA` 模式档解析，仅有三种：`eco`（经济）、`street`（街道）、`sport`（运动），无法判定或无蓝牙时为 `null`。中文展示请使用 `data.drive.modeLabel`（`"经济"` / `"街道"` / `"运动"`）或 `shared/telemetry.js` 的 `formatRideModeLabel`。

### `ctx` 绘图接口、`ZeewhoUtils` 与 `ZeewhoLayout`

- 状态与变换：`save`、`restore`、`translate`、`scale`、`rotate`、`setAlpha`、`setShadow`、`clearShadow`、`clipRect`
- 基础绘制：`clear`、`fillRect`、`strokeRect`、`fillCircle`、`strokeCircle`、`drawLine`、`drawArc`、`fillLinearGradient`、`drawRadialGlow`
- 矢量路径：`beginPath`、`moveTo`、`lineTo`、`quadTo`、`pathArc`、`pathRect`、`closePath`、`fillPath`、`strokePath`、`clipPath`
- 文字与测量：`drawText`、`drawGradientText`、`measureText`
- 媒体与原生直通：`drawImage`、`drawMedia`（图/GIF/WebP/APNG/MP4 循环视频）、`drawNavViewport`（原生高德小地图+红绿灯倒计时）、`drawBaseTheme`（叠在内置仪表上二次创作）
- `ZeewhoUtils`：`clamp`、`lerp`、`smoothstep`、`damp`、`formatDistance`、`formatDuration`、`formatPower`、`formatAspectRatio`
- `ZeewhoLayout`（官方标准响应式布局框架，推荐替代手写分辨率与角标样板代码）：
  - `ZeewhoLayout.metrics(data, state, { refW = 1024, refH = 600 })`：统一解析画布逻辑/物理尺寸、缩放系数（`sx`/`sy`/`u` + `px`/`py`/`sp`）、安全区 `safe`、屏幕形态（`isNarrow`/`isUltraWide`）与屏幕信息开关状态
  - `ZeewhoLayout.inset(rect, top, right?, bottom?, left?)`：CSS 1/2/3/4 参内缩矩形
  - `ZeewhoLayout.fitRect(container, targetAspect)` / `ZeewhoLayout.coverRect(container, targetAspect)`：居中按目标比例等比适配 / 铺满矩形
  - `ZeewhoLayout.threeZone(m, { navMix, topH, botH, padX, gap, leftRatio, rightRatio, navRatio })`：一键生成标准三区骑行座舱骨架（`topBar`、`botBar`、`body`、`left`、`center`、`right`、`nav`、`dial`、`wingAlpha`），自动完成导航分屏平滑过渡
  - `ZeewhoLayout.drawScreenInfo(ctx, m, { bg, border, color, margin, align })`：按 `m.safe` 自动钳制并绘制标准屏幕分辨率/比例胶囊角标

完整 TypeScript 定义见 [devkit/types/zeewho-theme.d.ts](devkit/types/zeewho-theme.d.ts)。

## 六、声明式 `layout.json` 支持的 60 项实时字段

`layout.json` 中 `items[].field` 可选以下 60 项字段标识：

- **速度与驾驶（11）**：`speed`、`vehicle_speed`、`gps_speed`、`max_speed`、`avg_speed`、`speed_source`、`gear_mode`、`drive_gear`、`ride_mode`、`run_state`、`cruise_state`
- **电机与电控（11）**：`power`、`power_watts`、`bus_power`、`peak_power`、`peak_regen`、`motor_temp`、`sub_temp`、`rpm`、`throttle`、`longitudinal_g`、`lean_angle`
- **电池与能耗（13）**：`soc`、`voltage`、`current`、`bus_current`、`battery_temp`、`vdiff`、`vdiff_mv`、`charging_state`、`nominal_voltage`、`battery_source`、`energy_wh`、`wh_per_km`、`instant_wh_per_km`
- **里程与胎压（9）**：`range`、`odometer`、`trip_distance`、`trip_duration`、`tire_pressure`、`front_tire_pressure`、`rear_tire_pressure`、`front_tire_temp`、`rear_tire_temp`
- **导航与定位（9）**：`nav_remain_distance`、`nav_remain_time`、`nav_eta`、`nav_next_turn_dist`、`nav_road_name`、`nav_next_road_name`、`nav_traffic_light`、`gps_accuracy`、`heading`
- **时间与设备（8）**：`clock`、`clock_seconds`、`date_text`、`weekday`、`phone_battery`、`vehicle_name`、`ble_status`、`custom_text`

## 七、订阅源 `feed.json` 格式说明

如果你要搭建自己的主题源，提供一个包含以下 JSON 的 HTTPS 链接即可（同时兼容纯 `themes` 数组）：

```json
{
  "schemaVersion": 1,
  "name": "我的主题源",
  "description": "个人或车队共享主题合集",
  "themes": [
    {
      "id": "com.zeewho.demo.pulse",
      "name": "极光脉冲 Demo",
      "version": "1.0.0",
      "author": "zeewho-labs",
      "shortTag": "脚本示例",
      "description": "官方脚本主题示例",
      "previewUrl": "https://raw.githubusercontent.com/zeewho-labs/themes/main/themes/com.zeewho.demo.pulse/preview.png",
      "downloadUrl": "https://raw.githubusercontent.com/zeewho-labs/themes/main/dist/com.zeewho.demo.pulse.zip",
      "sha256": "<zip sha256>",
      "sizeBytes": 12345
    }
  ]
}
```

## 八、外部人员贡献主题指南（PR 合并即自动上架）

欢迎任何开发者或车友向本仓库投稿主题。整个流程已通过 GitHub Actions 自动化，**你只需要提交主题源码，不需要手动打包 ZIP 或修改 `feed.json`**：

1. **Fork 本仓库并克隆到本地**。
2. **创建独立主题目录**：在 `themes/` 下新建目录，**目录名必须与 `manifest.json` 里的 `id` 完全一致**（建议使用反向域名风格，如 `themes/com.yourname.cyber-dial/`，避免与其他作者撞名）。
   ```sh
   python3 devkit/theme_cli.py init ./themes/com.yourname.cyber-dial --template script \
     --id com.yourname.cyber-dial --name "赛博表盘"
   ```
3. **本地预览与校验**：
   - 运行 `python3 devkit/theme_cli.py dev ./themes/com.yourname.cyber-dial` 在浏览器工作台实时调试，建议导出清晰的 `preview.png` 放在主题根目录并在 `manifest.json` 中声明 `"preview": "preview.png"`。
   - 运行全量校验确保通过：
     ```sh
     python3 devkit/build_feed.py --check-only
     ```
4. **提交 Pull Request 到 `main`**：
   - 编写脚本主题时优先通过 `// @include shared/<name>.js` 复用 `devkit/shared/` 中的公共模块（校验、预览与打包会自动展开为单文件）；若抽离出新的跨主题通用函数，欢迎同步沉淀至 `devkit/shared/` 一并提交 PR（详见 [AGENTS.md](AGENTS.md)）。
   - 只提交 `themes/<your-theme-id>/` 源码与资源（以及可选的 `devkit/shared/` 公共模块），**不要修改 `dist/`、`feed.json`、`previews/` 或 `preview.md`**（PR 校验会自动拦截对自动生成产物的手动改动，防止多人 PR 冲突）。
   - GitHub Actions（`Validate Theme PR`）会自动校验主题清单、目录名匹配、脚本沙箱规则与体积上限。
5. **合并即自动发布与渲染预览**：
   - 维护者合并 PR 到 `main` 后，GitHub Actions（`Build Theme Packages, Feed & Previews`）会自动打包 `dist/<id>.zip`、计算精确 `sha256` 和 `sizeBytes`、更新 `feed.json`，通过无头 Chromium 自动渲染多工况预览图到 `previews/` 并刷新 [preview.md](preview.md)，同时自动发布到 [GitHub Pages 在线预览站点](https://zeewho-labs.github.io/themes/)。
   - 所有 App 用户在「导入主题 → 主题订阅源」刷新官方源即可立刻看到并下载你的主题。

### 骑行观感与可读性设计规范

所有面向实际骑行的主题均应以**可读性、字段重要性分级与骑行观感**为第一原则，基于传统仪表布局发散，避免一味追求大幅画面挤压数据：

- **可读性与防眩光优先**：优先使用高对比度暗色或防眩光座舱底色，确保强光不发虚、夜骑不刺眼；变动数字建议开启 `monoDigits: true` 避免跳动。
- **基于传统仪表架构发散**：以中央主速度区 + 左右对称翼舱 + 顶部状态眉栏 + 底部车况通栏为骨架，通过表圈、指针、切角边框、配色与克制的联名徽章表达风格，装饰与角色绝不遮挡刻度与读数。
- **字段优先级分层**：
  - **T0 核心（视觉中心）**：实时车速与速度刻度弧、档位/模式、巡航与故障告警。
  - **T1 主翼（大字号直读）**：剩余电量 SOC + 预计续航 + 电压、实时功率（明确区分输出与回充）+ 峰值、本次里程、前后双轮胎压（低/高压高亮预警）。
  - **T2 顶眉**：居中大时钟、BLE/GPS 测速源状态、手机电量。
  - **T3 底栏**：总里程 ODO、电机/电池温度、电芯压差、实时航向。
- **导航态无损适配**：开启导航时主表平滑左移让出高德地图视口，被替换的胎压或本次里程等关键信息自动兜底至底栏或左翼。

### 审核与更新约定

- **更新已有主题**：直接修改 `themes/<id>/` 下的文件并递增 `manifest.json` 中的 `version`（例如 `1.0.0` → `1.0.1`），提交 PR 合并后 App 会自动提示用户「更新」。
- **素材与版权**：请确保图片、字体和音视频素材具备可公开分发许可或已注明非商业同人声明；禁止硬编码任何个人令牌、密钥或隐私数据。
