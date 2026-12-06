# EasyConn Themes（官方与社区仪表主题仓库）

本仓库是 **EasyConnIPA** 车机投屏仪表的官方默认主题订阅源与主题开发套件仓库。

- 默认订阅源地址：`https://raw.githubusercontent.com/zeewho-labs/themes/main/feed.json`
- Demo 主题源码：`themes/com.easyconn.demo.pulse/`
- Demo 主题下载包：`dist/com.easyconn.demo.pulse.zip`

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
├── preview.png            # 可选：画廊封面（建议 1024x480）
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

# 3. 离线校验与打包发布
python3 devkit/theme_cli.py check ./themes/com.yourname.mytheme
python3 devkit/theme_cli.py pack ./themes/com.yourname.mytheme -o ./dist/com.yourname.mytheme.zip
```

### 方式 2：让 AI 直接生成

把本仓库根目录的 [AI_PROMPT.md](AI_PROMPT.md) 完整复制给 ChatGPT / Claude / Cursor，附上你想要的仪表风格描述即可产出合规的 `manifest.json` 和 `theme.js`。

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
| `capabilities` | `object` | 否 | 见下 | `supportsNavigation` / `usesMapBackdrop` / `continuousDynamic` / `preferredFps`（2–20） |
| `fonts` | `array` | 否 | `[]` | 每项 `{"family": "字体名", "file": "fonts/xxx.ttf"}`（仅主题私有加载） |
| `settings` | `array` | 否 | `[]` | 最多 12 项可调参数，支持 `color` / `bool` / `number` / `text` / `select` |

## 五、脚本主题 `theme.js` 支持的数据与绘图接口

通过 `EasyConnTheme.register({ onInit(env, state), onRender(ctx, data, state), onSettingsChange(settings, state) })` 注册生命周期。沙箱禁用 `window`、`document`、`fetch`、`XMLHttpRequest`、`setTimeout`、`setInterval`；连续 5 帧异常触发自动熔断保护。

### `data` 实时遥测字段（缺失传感器统一为 `null`）

| 分组 | 字段 |
| --- | --- |
| `data.time` | `nowSec`, `dt`, `epochMs`, `hhmm`, `hhmmss`, `dateText`, `weekday` |
| `data.speed` | `kmh`, `source` (`"vehicle"\|"gps"\|"none"`), `vehicleKmh`, `gpsKmh`, `maxKmh`, `avgKmh`, `maxScaleKmh`, `history` |
| `data.drive` | `gear`, `mode`, `runState`, `isCruise`, `isFault`, `longitudinalG`, `leanDeg`, `throttlePct`, `rpm`, `motorTempC`, `controllerTempC` |
| `data.battery` | `soc`, `voltage`, `current`, `powerW`, `busPowerW`, `peakPowerW`, `peakRegenW`, `tempC`, `vdiffV`, `nominalV`, `isCharging`, `source` (`"smart_bms"\|"vehicle_ble"\|"none"`), `energyWh` |
| `data.trip` | `rangeKm`, `odometerKm`, `distanceKm`, `durationSec` |
| `data.tire` | `frontBar`, `rearBar`, `frontTempC`, `rearTempC` |
| `data.gps` | `hasFix`, `accuracyM`, `headingDeg`, `altitudeM` |
| `data.nav` | `active`, `simpleMode`, `status`, `maneuver`, `turnDistanceM`, `remainDistanceM`, `remainTimeSec`, `roadName`, `nextRoadName`, `instruction`, `destination`, `redLightSec`, `greenLight`, `trafficLightDir`（非导航时为 `null`） |
| `data.device` | `phoneBatteryPct`, `phoneCharging`, `bleConnected`, `vehicleName` |
| `data.settings` | 用户在 App 中调节的 `manifest.settings` 键值对 |

### `ctx` 绘图接口与 `EasyConnUtils`

- 状态与变换：`save`、`restore`、`translate`、`scale`、`rotate`、`setAlpha`、`setShadow`、`clearShadow`、`clipRect`
- 基础绘制：`clear`、`fillRect`、`strokeRect`、`fillCircle`、`strokeCircle`、`drawLine`、`drawArc`、`fillLinearGradient`、`drawRadialGlow`
- 矢量路径：`beginPath`、`moveTo`、`lineTo`、`quadTo`、`pathArc`、`pathRect`、`closePath`、`fillPath`、`strokePath`、`clipPath`
- 文字与测量：`drawText`、`drawGradientText`、`measureText`
- 媒体与原生直通：`drawImage`、`drawMedia`（图/GIF/WebP/APNG/MP4 循环视频）、`drawNavViewport`（原生高德小地图+红绿灯倒计时）、`drawBaseTheme`（叠在内置仪表上二次创作）
- `EasyConnUtils`：`clamp`、`lerp`、`smoothstep`、`damp`、`formatDistance`、`formatDuration`、`formatPower`

完整 TypeScript 定义见 [devkit/types/easyconn-theme.d.ts](devkit/types/easyconn-theme.d.ts)。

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
      "id": "com.easyconn.demo.pulse",
      "name": "极光脉冲 Demo",
      "version": "1.0.0",
      "author": "zeewho-labs",
      "shortTag": "脚本示例",
      "description": "官方脚本主题示例",
      "previewUrl": "https://raw.githubusercontent.com/zeewho-labs/themes/main/themes/com.easyconn.demo.pulse/preview.png",
      "downloadUrl": "https://raw.githubusercontent.com/zeewho-labs/themes/main/dist/com.easyconn.demo.pulse.zip",
      "sha256": "<zip sha256>",
      "sizeBytes": 12345
    }
  ]
}
```
