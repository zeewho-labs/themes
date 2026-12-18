// ZEEWHO Themes Script API v1 Type Definitions
// 在 theme.js 首行加入 `/// <reference path="./zeewho-theme.d.ts" />` 即可获得完整智能补全。

declare interface ThemeEnv {
  readonly apiVersion: number;
  readonly width: number;
  readonly height: number;
  readonly pixelWidth: number;
  readonly pixelHeight: number;
  readonly aspectRatio?: number;
  readonly aspectText?: string;
  readonly screenId: string;
  readonly insets: {
    readonly top: number;
    readonly bottom: number;
    readonly left: number;
    readonly right: number;
  };
  readonly isPreview: boolean;
}

declare interface ThemeScreenInfo {
  readonly width: number;
  readonly height: number;
  readonly pixelWidth: number;
  readonly pixelHeight: number;
  readonly aspectRatio: number;
  readonly aspectText: string;
  readonly screenId: string;
  readonly isPreview: boolean;
  readonly showInfo?: boolean;
  readonly overlayHandledByHost?: boolean;
  readonly insets?: {
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
    readonly left: number;
  };
}

declare type ThemeNavManeuver =
  | "straight"
  | "left"
  | "right"
  | "slight_left"
  | "slight_right"
  | "sharp_left"
  | "sharp_right"
  | "u_turn"
  | "roundabout"
  | "arrive"
  | "unknown";

declare interface ThemeNavData {
  readonly active: boolean;
  readonly simpleMode: boolean;
  readonly status: "idle" | "planning" | "navigating" | "rerouting" | "arrived";
  readonly maneuver: ThemeNavManeuver;
  readonly turnDistanceM: number;
  readonly remainDistanceM: number;
  readonly remainTimeSec: number;
  readonly roadName: string;
  readonly nextRoadName: string;
  readonly instruction: string;
  readonly destination: string;
  readonly redLightSec: number;
  readonly greenLight: boolean;
  readonly trafficLightDir: number;
}

declare interface ThemeObdData {
  readonly online: boolean;
  readonly motorOnline: boolean;
  readonly batteryOnline: boolean;
  readonly dashOnline: boolean;
  readonly rangeOnline: boolean;
  readonly speedKmh: number | null;
  readonly dashSpeedKmh: number | null;
  readonly rpm: number | null;
  readonly throttle: number | null;
  readonly motorTempC: number | null;
  readonly subTempC: number | null;
  readonly busVoltageV: number | null;
  readonly busCurrentA: number | null;
  readonly busPowerW: number | null;
  readonly driveMode: "eco" | "street" | "sport" | null;
  readonly driveGear: "P" | "D" | "R" | null;
  readonly rawGearByte: number | null;
  readonly runState: number | null;
  readonly assistGear: number | null;
  readonly isCruise: boolean | null;
  readonly dtcHex: string | null;
  readonly soc: number | null;
  readonly availableSoc: number | null;
  readonly batteryVoltageV: number | null;
  readonly batteryCurrentA: number | null;
  readonly batteryTempC: number | null;
  readonly isCharging: boolean | null;
  readonly eba: number | null;
  readonly eae: number | null;
  readonly soeWh: number | null;
  readonly rangeKm: number | null;
  readonly totalDistanceKm: number | null;
  readonly tripRaw: number | null;
  readonly faultByte: number | null;
  readonly lightDriveByte: number | null;
  readonly steeringLock: boolean;
  readonly vehicleLock: boolean;
  readonly seatLock: boolean;
}

declare interface ThemeControllerData {
  readonly online: boolean;
  readonly brandId: string;
  readonly speedKmh: number | null;
  readonly rpm: number | null;
  readonly erpm: number | null;
  readonly voltageV: number | null;
  readonly batteryCurrentA: number | null;
  readonly phaseCurrentA: number | null;
  readonly powerW: number | null;
  readonly controllerTempC: number | null;
  readonly motorTempC: number | null;
  readonly throttle: number | null;
  readonly dutyCycle: number | null;
  readonly isBraking: boolean | null;
  readonly isCruise: boolean | null;
  readonly driveGear: "P" | "D" | "R" | string | null;
  readonly modeLabel: string | null;
  readonly modeKey: "eco" | "street" | "sport" | null;
  readonly runState: number | null;
  readonly soc: number | null;
  readonly rangeKm: number | null;
  readonly odometerKm: number | null;
  readonly tripDistanceKm: number | null;
  readonly faultBits: number | null;
  readonly faultCode: string | null;
  readonly faultDescription: string | null;
  readonly hasFault: boolean | null;
  readonly detectedPolePairs: number | null;
  readonly detectedWheelCircumferenceMm: number | null;
  readonly detectedGearRatio: number | null;
}

declare interface ThemeBmsData {
  readonly online: boolean;
  readonly brandId: string;
  readonly soc: number | null;
  readonly soh: number | null;
  readonly voltageV: number | null;
  readonly currentA: number | null;
  readonly powerW: number | null;
  readonly tempC: number | null;
  readonly minTempC: number | null;
  readonly mosTempC: number | null;
  readonly vdiffV: number | null;
  readonly cellMaxV: number | null;
  readonly cellMinV: number | null;
  readonly cellCount: number | null;
  readonly cells: readonly (number | null)[];
  readonly temperatures: readonly (number | null)[];
  readonly capacityAh: number | null;
  readonly remainingAh: number | null;
  readonly cycleCount: number | null;
  readonly protectionBits: number;
  readonly warningBits: number;
  readonly alarmBits: number;
  readonly hasAlarm: boolean;
  readonly stateCode: number;
  readonly stateLabel: string;
}

declare interface ThemeImuData {
  readonly active: boolean;
  readonly hasReading: boolean;
  readonly accelX: number;
  readonly accelY: number;
  readonly accelZ: number;
  readonly accelG: number;
  readonly accelPeakG: number;
  readonly gyroX: number;
  readonly gyroY: number;
  readonly gyroZ: number;
  readonly gyroDps: number;
  readonly gyroPeakDps: number;
  readonly leanDeg: number;
  readonly leanAbsDeg: number;
  readonly rollDeg?: number;
  readonly pitchDeg?: number;
  readonly tiltDeltaDeg: number;
  readonly tiltPeakDeg: number;
  readonly tiltHoldSec: number;
}

declare interface ThemeSpeedBatteryFill {
  readonly enabled: boolean;
  readonly soc?: number | null;
  readonly fraction?: number | null;
  readonly fillColor?: string | null;
}

declare interface ThemeFrameData {
  readonly time: {
    readonly nowSec: number;
    readonly dt: number;
    readonly epochMs: number;
    readonly hhmm: string;
    readonly hhmmss: string;
    readonly dateText: string;
    readonly weekday: string;
  };
  readonly speed: {
    readonly kmh: number;
    readonly source: "vehicle" | "gps" | "none";
    readonly vehicleKmh: number | null;
    readonly gpsKmh: number | null;
    readonly maxKmh: number;
    readonly avgKmh: number;
    readonly maxScaleKmh: number;
    readonly history: readonly number[];
  };
  readonly drive: {
    /** 行驶挡位：P 驻车 / D 行驶 / R 倒档；无蓝牙或未知为 null。 */
    readonly gear: "P" | "D" | "R" | null;
    /** 标准骑行状态键（与 0x59 01AA 模式档一致），仅允许 eco / street / sport；未知为 null。 */
    readonly mode: "eco" | "street" | "sport" | null;
    /** 标准骑行状态中文名，仅允许 经济 / 街道 / 运动；未知为 null。 */
    readonly modeLabel: "经济" | "街道" | "运动" | null;
    readonly runState: string | null;
    readonly isCruise: boolean;
    readonly isFault: boolean;
    readonly faultText?: string | null;
    readonly longitudinalG: number;
    readonly leanDeg: number | null;
    readonly throttlePct: number | null;
    readonly rpm: number | null;
    readonly motorTempC: number | null;
    readonly controllerTempC: number | null;
  };
  readonly battery: {
    readonly soc: number | null;
    readonly voltage: number | null;
    readonly current: number | null;
    readonly powerW: number | null;
    readonly busPowerW: number | null;
    readonly peakPowerW: number;
    readonly peakRegenW: number;
    readonly tempC: number | null;
    readonly mosTempC?: number | null;
    readonly vdiffV: number | null;
    readonly cellMaxV?: number | null;
    readonly cellMinV?: number | null;
    readonly cellCount?: number | null;
    readonly soh?: number | null;
    readonly remainingAh?: number | null;
    readonly capacityAh?: number | null;
    readonly cycleCount?: number | null;
    readonly hasAlarm?: boolean;
    readonly brandId?: string | null;
    readonly nominalV: number | null;
    readonly isCharging: boolean;
    readonly source: "smart_bms" | "vehicle_ble" | "none";
    readonly energyWh: number | null;
  };
  readonly trip: {
    readonly rangeKm: number | null;
    readonly odometerKm: number | null;
    readonly distanceKm: number;
    readonly durationSec: number;
  };
  readonly tire: {
    readonly frontBar: number | null;
    readonly rearBar: number | null;
    readonly frontTempC: number | null;
    readonly rearTempC: number | null;
  };
  readonly gps: {
    readonly hasFix: boolean;
    readonly accuracyM: number | null;
    readonly headingDeg: number | null;
    readonly altitudeM: number | null;
  };
  readonly nav: ThemeNavData | null;
  readonly device: {
    readonly phoneBatteryPct: number | null;
    readonly phoneCharging: boolean;
    readonly bleConnected: boolean;
    readonly vehicleName: string;
  };
  readonly obd?: ThemeObdData | null;
  readonly controller?: ThemeControllerData | null;
  readonly bms?: ThemeBmsData | null;
  readonly imu?: ThemeImuData | null;
  readonly telemetry?: Record<string, number>;
  readonly speedBatteryFill?: ThemeSpeedBatteryFill | null;
  readonly screen?: ThemeScreenInfo;
  readonly settings: Record<string, string | number | boolean>;
}

declare interface ThemeTextStyle {
  size: number;
  color?: string;
  font?: string;
  weight?: "medium" | "semibold" | "bold" | "heavy";
  align?: "left" | "center" | "right";
  baseline?: "top" | "middle" | "bottom";
  monoDigits?: boolean;
  skew?: number;
  kern?: number;
  glowColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  maxWidth?: number;
  horizontal?: boolean;
  /** 通知 ZeewhoApp 宿主引擎该文本已由主题自行处理电量色差，避免双重裁剪。 */
  skipBatteryFill?: boolean;
}

declare interface ThemeImageOptions {
  anchorX?: number;
  anchorY?: number;
  rotationDeg?: number;
  scaleX?: number;
  scaleY?: number;
  alpha?: number;
  additive?: boolean;
  radius?: number;
}

declare interface ThemeMediaOptions {
  scaleMode?: "fill" | "fit";
  blur?: number;
  speed?: number;
  scrimOpacity?: number;
  radius?: number;
  alpha?: number;
}

declare interface ThemeNavViewportOptions {
  style?: "seamless" | "bezel";
  accentColor?: string;
  bgColor?: string;
  radius?: number;
  alpha?: number;
}

declare interface ThemeBaseThemeOptions {
  transparent?: boolean;
}

declare interface ThemeSoundOptions {
  volume?: number;
  cooldownMs?: number;
  interrupt?: boolean;
}

declare type ThemeLineCap = "butt" | "round" | "square";
declare type ThemeLineJoin = "miter" | "round" | "bevel";

declare interface ThemeCanvasContext {
  save(): void;
  restore(): void;
  translate(dx: number, dy: number): void;
  scale(sx: number, sy?: number): void;
  rotate(deg: number): void;
  setAlpha(alpha: number): void;
  setShadow(blur: number, color: string, offsetX?: number, offsetY?: number): void;
  clearShadow(): void;
  clipRect(x: number, y: number, w: number, h: number, radius?: number): void;

  clear(color?: string): void;
  fillRect(x: number, y: number, w: number, h: number, color: string, radius?: number): void;
  strokeRect(x: number, y: number, w: number, h: number, color: string, lineWidth?: number, radius?: number): void;
  fillCircle(cx: number, cy: number, r: number, color: string): void;
  strokeCircle(cx: number, cy: number, r: number, color: string, lineWidth?: number): void;
  drawLine(x1: number, y1: number, x2: number, y2: number, color: string, lineWidth?: number, cap?: ThemeLineCap): void;
  drawArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number, color: string, lineWidth?: number, cap?: ThemeLineCap): void;
  fillLinearGradient(
    x: number, y: number, w: number, h: number,
    x1: number, y1: number, x2: number, y2: number,
    colors: string[], locations?: number[] | null, radius?: number
  ): void;
  drawRadialGlow(cx: number, cy: number, r: number, innerColor: string, outerColor: string): void;

  beginPath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  quadTo(cpx: number, cpy: number, x: number, y: number): void;
  pathArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number, anticlockwise?: boolean): void;
  pathRect(x: number, y: number, w: number, h: number, radius?: number): void;
  closePath(): void;
  fillPath(color: string, evenOdd?: boolean): void;
  strokePath(color: string, lineWidth?: number, cap?: ThemeLineCap, join?: ThemeLineJoin, dash?: number[] | null): void;
  clipPath(evenOdd?: boolean): void;

  drawText(text: string, x: number, y: number, style?: ThemeTextStyle): void;
  drawGradientText(text: string, x: number, y: number, colors: string[], style?: ThemeTextStyle): void;
  measureText(text: string, style?: ThemeTextStyle): { width: number; height: number };

  drawImage(assetPath: string, cx: number, cy: number, w: number, h: number, opts?: ThemeImageOptions): void;
  drawMedia(assetPath: string, x: number, y: number, w: number, h: number, opts?: ThemeMediaOptions): void;
  drawNavViewport(x: number, y: number, w: number, h: number, opts?: ThemeNavViewportOptions): void;
  drawBaseTheme(themeId: string, opts?: ThemeBaseThemeOptions): void;
  playSound?(keyOrPath: string, opts?: ThemeSoundOptions): void;
  stopSound?(keyOrPath?: string): void;
}

declare interface ThemeLifecycle<S extends Record<string, any> = Record<string, any>> {
  onInit?(env: ThemeEnv, state: S): void;
  onRender(ctx: ThemeCanvasContext, data: ThemeFrameData, state: S): void;
  onSettingsChange?(settings: Record<string, string | number | boolean>, state: S): void;
}

declare const ZeewhoTheme: {
  readonly apiVersion: number;
  register<S extends Record<string, any> = Record<string, any>>(impl: ThemeLifecycle<S>): void;
};

declare const ZeewhoUtils: {
  clamp(v: number, lo: number, hi: number): number;
  lerp(a: number, b: number, t: number): number;
  smoothstep(t: number): number;
  damp(current: number, target: number, lambda: number, dt: number): number;
  formatDistance(meters: number): string;
  formatDuration(seconds: number): string;
  formatPower(watts: number | null | undefined): string;
  formatAspectRatio?(width: number, height: number): string;
};

declare interface ThemeRect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly right: number;
  readonly bottom: number;
}

declare interface ThemeFittedRect extends ThemeRect {
  readonly scale: number;
}

declare interface ThemeLayoutMetricsOptions {
  refW?: number;
  refH?: number;
}

declare interface ThemeLayoutMetrics {
  readonly w: number;
  readonly h: number;
  readonly pw: number;
  readonly ph: number;
  readonly sx: number;
  readonly sy: number;
  readonly u: number;
  readonly aspect: number;
  readonly logicalAspect: number;
  readonly aspectText: string;
  readonly insets: {
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
    readonly left: number;
  };
  readonly safe: ThemeRect;
  readonly isNarrow: boolean;
  readonly isUltraWide: boolean;
  readonly showScreenInfo: boolean;
  readonly hostHandled: boolean;
  px(v: number): number;
  py(v: number): number;
  sp(v: number): number;
}

declare interface ThemeThreeZoneOptions {
  navMix?: number;
  topH?: number;
  botH?: number;
  padX?: number;
  gap?: number;
  leftRatio?: number;
  rightRatio?: number;
  navRatio?: number;
}

declare interface ThemeThreeZoneLayout {
  readonly topBar: ThemeRect;
  readonly botBar: ThemeRect;
  readonly body: ThemeRect;
  readonly left: ThemeRect;
  readonly center: ThemeRect;
  readonly right: ThemeRect;
  readonly nav: ThemeRect;
  readonly dial: {
    readonly cx: number;
    readonly cy: number;
    readonly r: number;
  };
  readonly wingAlpha: number;
}

declare interface ThemeScreenInfoBadgeOptions {
  bg?: string;
  border?: string;
  color?: string;
  margin?: number;
  align?: "bottom-right" | "top-right" | "bottom-left" | "top-left";
}

declare const ZeewhoLayout: {
  metrics(data: ThemeFrameData, state?: Record<string, any>, opts?: ThemeLayoutMetricsOptions): ThemeLayoutMetrics;
  inset(rect: ThemeRect, top?: number, right?: number, bottom?: number, left?: number): ThemeRect;
  fitRect(container: ThemeRect, targetAspect: number): ThemeFittedRect;
  coverRect(container: ThemeRect, targetAspect: number): ThemeFittedRect;
  threeZone(metrics: ThemeLayoutMetrics, opts?: ThemeThreeZoneOptions): ThemeThreeZoneLayout;
  drawScreenInfo(ctx: ThemeCanvasContext, metrics: ThemeLayoutMetrics, opts?: ThemeScreenInfoBadgeOptions): void;
};
