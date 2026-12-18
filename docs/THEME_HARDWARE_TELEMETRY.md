# ZeewhoApp 主题硬件遥测透传规范

本文档说明 ZeewhoApp 如何将整车 OBD、外接控制器、保护板（BMS / 蚂蚁板 / 极空 / 嘉佰达等）、手机陀螺仪（IMU）以及统一遥测变量表透传给第三方脚本主题（`theme.js`）、声明式布局主题（`layout.json`）与自定义仪表。

所有新增字段均采用向后兼容设计：未连接硬件或未开启对应传感器时，对应对象为 `null`（`data.telemetry` 为 `{}`），旧版主题无需修改即可正常运行。

---

## 1. 脚本主题（`theme.js`）输入数据 `data`

宿主每帧调用 `onRender(ctx, data, state)` 时，除既有的 `time`、`speed`、`drive`、`battery`、`trip`、`tire`、`gps`、`nav`、`device`、`settings`、`screen` 字段外，额外提供以下透传数据：

### 1.1 既有分组增量字段

- `data.drive.faultText`: `string | null` — 控制器故障中文描述（无故障时为 `null`）。
- `data.drive.leanDeg`: `number | null` — 骑行倾角（优先使用行车记录实时倾角，其次自动回落至 `data.imu.leanDeg`）。
- `data.battery`:
  - `mosTempC`: `number | null` — 保护板 MOS 温度（摄氏度）
  - `soh`: `number | null` — 电池健康度 SOH（%）
  - `cellMaxV`: `number | null` — 最高单体电压（V）
  - `cellMinV`: `number | null` — 最低单体电压（V）
  - `cellCount`: `number | null` — 有效电池串数
  - `remainingAh`: `number | null` — 剩余容量（Ah）
  - `capacityAh`: `number | null` — 满充标称容量（Ah）
  - `cycleCount`: `number | null` — 循环次数
  - `hasAlarm`: `boolean` — 是否存在保护或告警位
  - `brandId`: `string | null` — 保护板品牌标识（如 `ant`、`jikong`、`jbd`）

### 1.2 `data.obd`（整车 OBD 原始状态，未连接时为 `null`）

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `online` | `boolean` | 任一 OBD 矩阵分组在线 |
| `motorOnline` / `batteryOnline` / `dashOnline` / `rangeOnline` | `boolean` | 各矩阵分组 3 秒内新鲜在线态 |
| `speedKmh` / `dashSpeedKmh` | `number \| null` | 0x59 实速 / 0x81 表显车速（km/h） |
| `rpm` / `throttle` | `number \| null` | 电机转速（rpm）/ 转把开度（0..100 %） |
| `motorTempC` / `subTempC` | `number \| null` | 电机温度 / 控制器副温度（摄氏度） |
| `busVoltageV` / `busCurrentA` / `busPowerW` | `number \| null` | 电机侧母线电压（V）/ 电流（A）/ 功率（W） |
| `driveMode` / `driveGear` / `rawGearByte` | `string \| number \| null` | 模式键（`eco` / `street` / `sport`）/ 档位（`P` / `D` / `R`）/ 原始档位字节 |
| `runState` / `assistGear` / `isCruise` | `number \| boolean \| null` | 运行态（2 脚撑 / 3 待机 / 5 就绪）/ 助力档 / 定速巡航 |
| `dtcHex` | `string \| null` | 4 字节故障码十六进制串（无故障为 `"00000000"`） |
| `soc` / `availableSoc` | `number \| null` | 0x49 电池电量 / 可用电量（%） |
| `batteryVoltageV` / `batteryCurrentA` / `batteryTempC` | `number \| null` | 0x49 电压（V）/ 电流（A）/ 温度（摄氏度） |
| `isCharging` / `eba` / `eae` / `soeWh` | `boolean \| number \| null` | 充电态 / EBA / EAE 状态位 / 剩余能量（Wh） |
| `rangeKm` / `totalDistanceKm` / `tripRaw` | `number \| null` | 原厂预估续航（km）/ 总里程（km）/ 小计原始值 |
| `faultByte` / `lightDriveByte` | `number \| null` | 仪表故障位 / 灯光驱动字节 |
| `steeringLock` / `vehicleLock` / `seatLock` | `boolean` | 龙头锁 / 整车锁 / 座桶锁状态 |

### 1.3 `data.controller`（外接控制器原始状态，未连接时为 `null`）

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `online` / `brandId` | `boolean` / `string` | 在线态 / 控制器品牌 ID（如 `fardriver`、`vesc`） |
| `speedKmh` / `rpm` / `erpm` | `number \| null` | 标定后车速（km/h）/ 机械转速（rpm）/ 电角转速（erpm） |
| `voltageV` / `batteryCurrentA` / `phaseCurrentA` / `powerW` | `number \| null` | 母线电压（V）/ 母线电流（A）/ 相电流（A）/ 母线功率（W） |
| `controllerTempC` / `motorTempC` | `number \| null` | 控制器温度 / 电机温度（摄氏度） |
| `throttle` / `dutyCycle` | `number \| null` | 转把开度（%）/ PWM 占空比（%） |
| `isBraking` / `isCruise` | `boolean \| null` | 刹车状态 / 巡航状态 |
| `driveGear` / `modeLabel` / `modeKey` / `runState` | `string \| number \| null` | 档位 / 原始模式文案 / 标准模式键 / 归一化运行态 |
| `soc` / `rangeKm` / `odometerKm` / `tripDistanceKm` | `number \| null` | 控制器上报电量 / 续航 / 总里程 / 小计里程 |
| `faultBits` / `faultCode` / `faultDescription` / `hasFault` | `number \| string \| boolean \| null` | 故障位图 / 故障码 / 故障说明 / 是否存在故障 |
| `detectedPolePairs` / `detectedWheelCircumferenceMm` / `detectedGearRatio` | `number \| null` | 控制器自动读取的极对数 / 胎周（mm）/ 传动速比 |

### 1.4 `data.bms`（智能保护板 / 蚂蚁板原始状态，未连接时为 `null`）

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `online` / `brandId` | `boolean` / `string` | 在线态 / 保护板品牌 ID（`ant`、`jikong`、`yanyang`、`jbd`、`xiaoha`、`lanbao`、`luxing`、`dl`） |
| `soc` / `soh` | `number \| null` | 电量（%）/ 健康度 SOH（%） |
| `voltageV` / `currentA` / `powerW` | `number \| null` | 总压（V）/ 电流（A，正放电负充电）/ 功率（W） |
| `tempC` / `minTempC` / `mosTempC` | `number \| null` | 最高温 / 最低温 / MOS 温度（摄氏度） |
| `vdiffV` / `cellMaxV` / `cellMinV` / `cellCount` | `number \| null` | 单体压差（V）/ 最高单体（V）/ 最低单体（V）/ 有效串数 |
| `cells` / `temperatures` | `(number \| null)[]` | 逐串单体电压数组（V）/ 温度探头数组（摄氏度） |
| `capacityAh` / `remainingAh` / `cycleCount` | `number \| null` | 标称容量（Ah）/ 剩余容量（Ah）/ 循环次数 |
| `protectionBits` / `warningBits` / `alarmBits` / `hasAlarm` | `number \| boolean` | 保护位 / 原始告警位 / 过滤运行态后的告警位 / 告警布尔态 |
| `stateCode` / `stateLabel` | `number` / `string` | 状态码（0 未知 / 1 待机 / 2 充电 / 4 放电）与中文标签 |

### 1.5 `data.imu`（手机陀螺仪 / 压弯 / 侧翻，未开启或无读数时为 `null`）

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `active` / `hasReading` | `boolean` | 传感器采样开关态 / 是否已收到有效采样 |
| `accelX` / `accelY` / `accelZ` | `number` | 扣除重力后的三轴线性加速度（m/s^2） |
| `accelG` / `accelPeakG` | `number` | 合线性加速度（G）/ 最近 3 秒峰值（G） |
| `gyroX` / `gyroY` / `gyroZ` | `number` | 三轴角速度（deg/s） |
| `gyroDps` / `gyroPeakDps` | `number` | 合成角速度（deg/s）/ 最近 3 秒峰值（deg/s） |
| `leanDeg` / `leanAbsDeg` | `number` | 实时压弯角（右正左负，度，车速 < 10 km/h 归零）/ 绝对倾角（度） |
| `rollDeg` / `pitchDeg` | `number` | 相对安装基线的重力横滚角（右倾正/左倾负，静止有效）/ 俯仰角（抬头正/低头负，度） |
| `tiltDeltaDeg` / `tiltPeakDeg` / `tiltHoldSec` | `number` | 相对直立基线的侧倾偏移（度）/ 3 秒峰值 / 持续大倾角时长（秒） |

### 1.6 `data.telemetry`（统一 61 项遥测变量表）

与自动化规则引擎 `TelemetryFieldCatalog` 完全对齐的扁平键值表（`Record<string, number>`），仅包含当前可用且新鲜的数值键，未连接设备字段自动省略（无可用数据时为 `{}`）：

- 综合类：`speed`、`peakSpeed`、`speedDrop`、`power`、`soc`、`voltage`、`current`、`range`
- OBD 类：`obd.speed`、`obd.rpm`、`obd.motorTemp`、`obd.subTemp`、`obd.voltage`、`obd.current`、`obd.power`、`obd.throttle`、`obd.soc`、`obd.batteryTemp`、`obd.range`、`obd.frontTireBar`、`obd.rearTireBar`、`obd.frontTireTemp`、`obd.rearTireTemp`
- 控制器类：`ctrl.speed`、`ctrl.rpm`、`ctrl.voltage`、`ctrl.current`、`ctrl.phaseCurrent`、`ctrl.power`、`ctrl.temp`、`ctrl.motorTemp`、`ctrl.throttle`、`ctrl.duty`、`ctrl.soc`、`ctrl.braking`、`ctrl.hasFault`
- 保护板类：`bms.soc`、`bms.voltage`、`bms.current`、`bms.power`、`bms.temp`、`bms.mosTemp`、`bms.vdiff`、`bms.cellMax`、`bms.cellMin`、`bms.soh`、`bms.hasAlarm`
- 陀螺仪类：`imu.accelG`、`imu.accelPeakG`、`imu.gyroDps`、`imu.gyroPeakDps`、`imu.leanDeg`、`imu.leanAbsDeg`、`imu.rollDeg`、`imu.pitchDeg`、`imu.tiltDeltaDeg`、`imu.tiltPeakDeg`、`imu.tiltHoldSec`、`imu.gyroX`、`imu.gyroY`、`imu.gyroZ`、`imu.accelX`、`imu.accelY`、`imu.accelZ`

---

## 2. 按需声明 IMU 能力（`manifest.json`）

为保持零后台功耗与静止缓存命中率，手机陀螺仪默认关闭。若脚本主题需要读取 `data.imu` 或 `data.telemetry["imu.*"]`，请在 `manifest.json` 的 `capabilities` 中显式声明：

```json
{
  "capabilities": {
    "supportsNavigation": false,
    "usesMapBackdrop": false,
    "continuousDynamic": false,
    "usesImu": true,
    "preferredFps": 30
  }
}
```

当 `usesImu: true` 且该主题处于活跃投屏或前台预览时，宿主自动协调开启 `ImuTelemetryService`，并在切走主题或进入非投屏后台时自动关闭（除非自动化碰撞监控等规则仍在运行）。

---

## 3. 声明式主题（`layout.json`）与自定义仪表字段

### 3.1 新增内置字段键（`item.field`）

- 保护板（BMS）：`bms_mos_temp`、`bms_cell_max`、`bms_cell_min`、`bms_cell_count`、`bms_soh`、`bms_remaining_ah`、`bms_cycle_count`、`bms_alarm_state`
- 陀螺仪（IMU）：`imu_accel_g`、`imu_gyro_dps`、`imu_tilt_delta`（既有 `lean_angle` 亦自动回落至 `imu.leanDeg`）
- 整车 OBD：`obd_soe_wh`、`obd_dtc`、`obd_lock_state`
- 外接控制器：`ctrl_erpm`、`ctrl_fault_text`

### 3.2 通用硬件变量绑定（`field: "telemetry_var"`）

声明式主题可通过 `telemetryKey` 直接绑定 `TelemetryFieldCatalog` 中的任意变量，并自动匹配中文标签、单位和布尔状态文案：

```json
{
  "id": "cell-max-pill",
  "field": "telemetry_var",
  "telemetryKey": "bms.cellMax",
  "posX": 0.82,
  "posY": 0.16,
  "fontSize": 15
}
```

当声明式主题或自定义仪表包含任意 IMU 字段（或 `telemetryKey` 以 `imu.` 开头）时，宿主同样会自动按需开启 IMU 采样。

---

## 4. 内置主题与经典码表接入说明

所有 18 款内置仪表主题（12 款官方主题 + 6 款社区主题）及经典码表 / 座舱导航均已直接接入 `HUDHardwareTelemetry` 硬件透传数据，同时严格保持 120fps 渲染预算与静态帧缓存命中率：

### 4.1 18 款内置仪表主题

- **统一硬件快照桥接（`ThemeTelemetryBridge` -> `TelemetrySnapshot.hardware`）**：将整车 OBD、外接控制器、保护板 BMS 与 IMU 聚合为轻量不可变的 `HardwareTelemetrySummary`，并在旧版合并字段缺失或过期时自动回落车速、功率、电量、电压、续航、里程与电源品牌标签。
- **状态指示增强（12 款官方主题 `sourceIndicator`）**：实时连接硬件时优先呈现档位与模式（如 `D · 运动`、`定速巡航`）、控制器/保护板品牌或 `OBD 实时`，并在电控故障、保护板告警或高温时自动切换红/琥珀状态灯。
- **全局硬件摘要浮层与告警胶囊（覆盖全部 18 款内置主题）**：通过 `drawThemeHardwareStatusOverlay` 在安全区与手机电量徽标协同排布，有实时硬件数据时最多展示 3 项高价值摘要（档位/模式/制动、电机温度/控温/相电流、单体压差/MOS 温度/电池健康度/倾角），存在电控故障、保护板告警或车锁状态时额外弹出高对比告警胶囊；无硬件数据时零开销跳过。
- **负载副标题与实时倾角联动**：共享功率/G 值读数卡副标题自动补充相电流、电机温度或压弯倾角；流萤（`firefly`）、曲速穿梭（`warpTunnel`）与战机导航（`navHud`）直接接入真实 `leanAngleDeg` 驱动姿态倾角与地平线刻度。

### 4.2 经典码表与分屏座舱（`HUDField`）

- 底栏 5 格与座舱读数卡 4 格新增 10 项可选硬件字段（在「码表格子配置」自动可见）：`phaseCurrent`（相电流）、`dutyCycle`（占空比）、`mosTemp`（MOS 温）、`bmsSoh`（健康度）、`cellMaxV`（最高单压）、`cellMinV`（最低单压）、`leanAngle`（压弯角）、`accelG`（合加速度）、`obdSoeWh`（剩余能量）、`faultState`（故障状态）。
- 既有字段（档位、电机温度、控温、转速、转把、压差、电池温度、电压、电流、功率、电量、续航、总里程）均支持直接回落至 `HUDHardwareTelemetry`。
- 按需 IMU 启停：仅当经典码表或座舱格子选中 `leanAngle` / `accelG` 时自动协调开启 `ImuTelemetryService`，未选用时零后台耗电且静态指纹缓存跳过原始 IMU 与单体数组抖动。
