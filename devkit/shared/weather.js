// ZEEWHO Shared Weather System (build-time inlined via `// @include shared/weather.js`)
// 离线优先的物理气象演化与渲染模块：
// - 零网络、零定时器、零 DOM 依赖，严格满足 JavaScriptCore 沙箱红线。
// - 以连续气象场（云量/降水/雾/霾/风速/阵风/对流/气温/湿度/雨后湿润度）驱动 13 种语义天气。
// - 支持昼夜太阳高度角、季节气温曲线、合法物理转移链路、雨后余韵、骑行车速与压弯倾角联动。
// - 预留可选宿主实时字段 `data.weather`，有真实气象数据时无缝接管目标向量并复用同一套阻尼与渲染。
// - 自包含无强制外部依赖；可与 `shared/color.js` / `shared/telemetry.js` 并存无命名冲突。

const WEATHER_LABELS = {
  clear: "晴",
  partly_cloudy: "少云",
  cloudy: "多云",
  overcast: "阴",
  mist: "薄雾",
  fog: "浓雾",
  haze: "霾",
  drizzle: "毛毛雨",
  rain: "中雨",
  heavy_rain: "大雨",
  thunderstorm: "雷阵雨",
  sleet: "雨夹雪",
  snow: "雪"
};

const _WX_STATE_PRESETS = {
  clear:         { cloud: 0.06, precip: 0.00, fog: 0.00, haze: 0.03, wind: 0.14, conv: 0.00, hum: 0.42, minSec: 900,  maxSec: 2400 },
  partly_cloudy: { cloud: 0.34, precip: 0.00, fog: 0.02, haze: 0.05, wind: 0.22, conv: 0.08, hum: 0.50, minSec: 600,  maxSec: 1500 },
  cloudy:        { cloud: 0.66, precip: 0.00, fog: 0.04, haze: 0.08, wind: 0.30, conv: 0.16, hum: 0.60, minSec: 480,  maxSec: 1200 },
  overcast:      { cloud: 0.90, precip: 0.04, fog: 0.10, haze: 0.06, wind: 0.34, conv: 0.24, hum: 0.72, minSec: 420,  maxSec: 900  },
  mist:          { cloud: 0.52, precip: 0.00, fog: 0.42, haze: 0.12, wind: 0.10, conv: 0.00, hum: 0.88, minSec: 600,  maxSec: 1400 },
  fog:           { cloud: 0.82, precip: 0.02, fog: 0.84, haze: 0.10, wind: 0.07, conv: 0.00, hum: 0.96, minSec: 480,  maxSec: 1200 },
  haze:          { cloud: 0.28, precip: 0.00, fog: 0.14, haze: 0.68, wind: 0.18, conv: 0.02, hum: 0.38, minSec: 720,  maxSec: 1800 },
  drizzle:       { cloud: 0.88, precip: 0.26, fog: 0.20, haze: 0.04, wind: 0.28, conv: 0.12, hum: 0.86, minSec: 360,  maxSec: 900  },
  rain:          { cloud: 0.95, precip: 0.58, fog: 0.22, haze: 0.02, wind: 0.48, conv: 0.30, hum: 0.92, minSec: 360,  maxSec: 1000 },
  heavy_rain:    { cloud: 1.00, precip: 0.86, fog: 0.30, haze: 0.00, wind: 0.68, conv: 0.58, hum: 0.96, minSec: 240,  maxSec: 600  },
  thunderstorm:  { cloud: 1.00, precip: 1.00, fog: 0.34, haze: 0.00, wind: 0.86, conv: 1.00, hum: 0.98, minSec: 180,  maxSec: 480  },
  sleet:         { cloud: 0.94, precip: 0.52, fog: 0.28, haze: 0.02, wind: 0.42, conv: 0.04, hum: 0.90, minSec: 300,  maxSec: 720  },
  snow:          { cloud: 0.90, precip: 0.56, fog: 0.24, haze: 0.02, wind: 0.26, conv: 0.00, hum: 0.82, minSec: 600,  maxSec: 1500 }
};

// 严格物理合法相邻转移图（禁止晴直跳暴雨或暴雨直跳晴/雪）
const _WX_TRANSITIONS = {
  clear:         ["partly_cloudy"],
  partly_cloudy: ["clear", "cloudy", "mist", "haze"],
  cloudy:        ["partly_cloudy", "overcast", "haze"],
  overcast:      ["cloudy", "mist", "drizzle", "rain", "sleet", "snow"],
  mist:          ["partly_cloudy", "cloudy", "fog", "drizzle"],
  fog:           ["mist", "overcast", "drizzle"],
  haze:          ["partly_cloudy", "cloudy", "mist"],
  drizzle:       ["overcast", "mist", "rain", "sleet", "snow"],
  rain:          ["drizzle", "heavy_rain", "thunderstorm", "sleet"],
  heavy_rain:    ["rain", "thunderstorm", "sleet"],
  thunderstorm:  ["heavy_rain", "rain"],
  sleet:         ["overcast", "drizzle", "rain", "snow"],
  snow:          ["overcast", "mist", "sleet"]
};

const _WX_DEFAULT_PARTICLE_CAP = 136;
const _WX_CLOUD_CAP = 7;
const _WX_MIST_CAP = 5;
const _WX_DROPLET_CAP = 18;
const _WX_DUST_CAP = 24;
const _WX_STAR_CAP = 28;
const _WX_TWO_PI = Math.PI * 2;
const _WX_DEG_TO_RAD = Math.PI / 180;

function _wxClamp(v, lo, hi) {
  if (typeof ZeewhoUtils !== "undefined" && ZeewhoUtils && typeof ZeewhoUtils.clamp === "function") {
    return ZeewhoUtils.clamp(v, lo, hi);
  }
  return v < lo ? lo : (v > hi ? hi : v);
}

function _wxLerp(a, b, t) {
  return a + (b - a) * t;
}

function _wxSmoothstep(t) {
  const k = _wxClamp(t, 0, 1);
  return k * k * (3 - 2 * k);
}

function _wxDamp(current, target, lambda, dt) {
  if (typeof ZeewhoUtils !== "undefined" && ZeewhoUtils && typeof ZeewhoUtils.damp === "function") {
    return ZeewhoUtils.damp(current, target, lambda, dt);
  }
  const safeDt = Math.max(0, Number(dt) || 0);
  const k = 1 - Math.exp(-Math.max(0, lambda) * safeDt);
  return current + (target - current) * k;
}

function _wxIsNum(v) {
  return v !== null && v !== undefined && v !== "" && typeof v !== "boolean" && isFinite(Number(v));
}

function _wxMixRgb(a, b, t) {
  const k = _wxClamp(t, 0, 1);
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k)
  ];
}

function _wxRgba(rgb, alpha) {
  const a = _wxClamp(alpha, 0, 1);
  return "rgba(" + rgb[0] + ", " + rgb[1] + ", " + rgb[2] + ", " + a.toFixed(3) + ")";
}

function _wxHashSeed(n) {
  let x = (Number(n) | 0) ^ 0x9E3779B9;
  x = Math.imul(x ^ (x >>> 16), 0x85EBCA6B);
  x = Math.imul(x ^ (x >>> 13), 0xC2B2AE35);
  return (x ^ (x >>> 16)) >>> 0;
}

// 确定性 Mulberry32 PRNG，状态保存在 wx.rngState，不污染全局
function _wxNextRand(wx) {
  let t = (wx.rngState = (wx.rngState + 0x6D2B79F5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function _wxRandRange(wx, lo, hi) {
  return lo + (hi - lo) * _wxNextRand(wx);
}

function _wxParseClock(data, simOffsetSec) {
  const t = (data && data.time) || {};
  let epochMs = _wxIsNum(t.epochMs) ? Number(t.epochMs) : NaN;
  let month = 6;
  let day = 15;
  let secOfDay = 12 * 3600;
  let parsedClock = false;

  if (typeof t.hhmmss === "string") {
    const m = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/.exec(t.hhmmss.trim());
    if (m) {
      secOfDay = (parseInt(m[1], 10) % 24) * 3600 + (parseInt(m[2], 10) % 60) * 60 + (m[3] ? parseInt(m[3], 10) % 60 : 0);
      parsedClock = true;
    }
  } else if (typeof t.hhmm === "string") {
    const m = /^(\d{1,2}):(\d{1,2})/.exec(t.hhmm.trim());
    if (m) {
      secOfDay = (parseInt(m[1], 10) % 24) * 3600 + (parseInt(m[2], 10) % 60) * 60;
      parsedClock = true;
    }
  }

  let parsedDate = false;
  if (typeof t.dateText === "string") {
    const dm = /(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(t.dateText);
    if (dm) {
      month = _wxClamp(parseInt(dm[2], 10), 1, 12);
      day = _wxClamp(parseInt(dm[3], 10), 1, 31);
      parsedDate = true;
    } else {
      const sm = /(\d{1,2})[-/.](\d{1,2})/.exec(t.dateText);
      if (sm) {
        month = _wxClamp(parseInt(sm[1], 10), 1, 12);
        day = _wxClamp(parseInt(sm[2], 10), 1, 31);
        parsedDate = true;
      }
    }
  }

  if (isFinite(epochMs)) {
    const dtObj = new Date(epochMs);
    if (!parsedClock) {
      secOfDay = dtObj.getHours() * 3600 + dtObj.getMinutes() * 60 + dtObj.getSeconds();
    }
    if (!parsedDate) {
      month = dtObj.getMonth() + 1;
      day = dtObj.getDate();
    }
  } else {
    epochMs = 0;
  }

  const totalSec = secOfDay + (Number(simOffsetSec) || 0);
  const wrappedSec = ((totalSec % 86400) + 86400) % 86400;
  const extraDays = Math.floor(totalSec / 86400);
  const monthDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let dayOfYear = day;
  for (let i = 0; i < month - 1; i++) dayOfYear += monthDays[i];
  dayOfYear = (((dayOfYear - 1 + extraDays) % 365) + 365) % 365 + 1;

  return {
    epochMs: epochMs,
    month: month,
    day: day,
    dayOfYear: dayOfYear,
    secOfDay: wrappedSec,
    hour: wrappedSec / 3600
  };
}

function _wxComputeSolar(clock, hostWeather, opts) {
  let sinElev;
  if (hostWeather && _wxIsNum(hostWeather.sunriseSec) && _wxIsNum(hostWeather.sunsetSec)) {
    const sr = Number(hostWeather.sunriseSec);
    const ss = Number(hostWeather.sunsetSec);
    if (ss > sr + 1800) {
      if (clock.secOfDay >= sr && clock.secOfDay <= ss) {
        const p = (clock.secOfDay - sr) / (ss - sr);
        sinElev = Math.sin(p * Math.PI) * 0.85;
      } else {
        const nightLen = 86400 - (ss - sr);
        const sinceSet = clock.secOfDay > ss ? (clock.secOfDay - ss) : (clock.secOfDay + 86400 - ss);
        const pn = _wxClamp(sinceSet / Math.max(1800, nightLen), 0, 1);
        sinElev = -Math.sin(pn * Math.PI) * 0.72;
      }
    }
  }

  if (sinElev === undefined) {
    const latDeg = (opts && _wxIsNum(opts.latitudeDeg)) ? Number(opts.latitudeDeg) : 32;
    const latRad = _wxClamp(latDeg, -65, 65) * _WX_DEG_TO_RAD;
    const declRad = -23.44 * Math.cos((_WX_TWO_PI * (clock.dayOfYear + 10)) / 365) * _WX_DEG_TO_RAD;
    const haRad = (clock.hour - 12) * 15 * _WX_DEG_TO_RAD;
    sinElev = Math.sin(latRad) * Math.sin(declRad) + Math.cos(latRad) * Math.cos(declRad) * Math.cos(haRad);
  }

  sinElev = _wxClamp(sinElev, -1, 1);
  const daylight = _wxSmoothstep((sinElev + 0.12) / 0.30);
  const tw = (sinElev + 0.02) / 0.14;
  const twilight = Math.exp(-tw * tw);
  return {
    sunElevation: sinElev,
    daylight: daylight,
    twilight: twilight
  };
}

function _wxComputeAmbientTempC(clock, cloudCover, opts) {
  const baseTemp = (opts && _wxIsNum(opts.baseTempC)) ? Number(opts.baseTempC) : 14.5;
  const seasonAmp = (opts && _wxIsNum(opts.seasonAmpC)) ? Number(opts.seasonAmpC) : 13.0;
  // 季节极值滞后约至 1 月下旬最低、7 月下旬最高
  const seasonal = -Math.cos((_WX_TWO_PI * (clock.dayOfYear - 22)) / 365) * seasonAmp;
  // 昼夜极值约 05:00 最低、14:30 最高，阴天削弱昼夜温差
  const diurnalAmp = _wxLerp(5.5, 2.2, _wxClamp(cloudCover, 0, 1));
  const diurnal = -Math.cos((_WX_TWO_PI * (clock.hour - 5.0)) / 24) * diurnalAmp;
  return baseTemp + seasonal + diurnal;
}

function _wxSnowMixFromTemp(tempC) {
  // 3.5°C 以上全雨，-1.0°C 以下全雪，中间经雨夹雪平滑过渡
  return _wxSmoothstep((3.5 - tempC) / 4.5);
}

function normalizeWeatherKey(raw) {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).trim();
  if (!s) return null;
  const l = s.toLowerCase().replace(/[\s-]+/g, "_");

  if (l === "auto" || l === "dynamic" || l === "sim" || s === "动态模拟" || s === "气象演变" || s === "动态" || s === "默认") {
    return null;
  }
  if (WEATHER_LABELS[l]) return l;

  if (l === "sunny" || l === "fair" || l === "sun" || s === "晴" || s === "晴天" || s === "晴朗") return "clear";
  if (l === "mostly_clear" || l === "few_clouds" || s === "少云" || s === "晴间多云") return "partly_cloudy";
  if (l === "broken_clouds" || s === "多云") return "cloudy";
  if (l === "gloomy" || s === "阴" || s === "阴天") return "overcast";
  if (l === "light_fog" || s === "薄雾" || s === "轻雾") return "mist";
  if (l === "dense_fog" || s === "雾" || s === "浓雾" || s === "大雾") return "fog";
  if (l === "smog" || l === "dust" || l === "sand" || s === "霾" || s === "雾霾" || s === "浮尘" || s === "沙尘") return "haze";
  if (l === "light_rain" || s === "毛毛雨" || s === "小雨" || s === "细雨") return "drizzle";
  if (l === "moderate_rain" || l === "showers" || s === "雨" || s === "中雨" || s === "阵雨") return "rain";
  if (l === "downpour" || l === "rainstorm" || s === "大雨" || s === "暴雨") return "heavy_rain";
  if (l === "thunder" || l === "storm" || l === "tstorm" || s === "雷雨" || s === "雷阵雨" || s === "雷暴") return "thunderstorm";
  if (l === "rain_snow" || l === "freezing_rain" || l === "wintry_mix" || s === "雨夹雪" || s === "冻雨") return "sleet";
  if (l === "light_snow" || l === "heavy_snow" || l === "blizzard" || s === "雪" || s === "小雪" || s === "中雪" || s === "大雪" || s === "暴雪") return "snow";

  // 宽松子串匹配（适配第三方天气描述文案）
  if (s.indexOf("雷") >= 0) return "thunderstorm";
  if (s.indexOf("夹雪") >= 0) return "sleet";
  if (s.indexOf("雪") >= 0) return "snow";
  if (s.indexOf("暴雨") >= 0 || s.indexOf("大雨") >= 0) return "heavy_rain";
  if (s.indexOf("毛毛雨") >= 0 || s.indexOf("小雨") >= 0) return "drizzle";
  if (s.indexOf("雨") >= 0) return "rain";
  if (s.indexOf("浓雾") >= 0 || s.indexOf("大雾") >= 0 || s.indexOf("雾") >= 0) return "fog";
  if (s.indexOf("霾") >= 0 || s.indexOf("沙") >= 0 || s.indexOf("尘") >= 0) return "haze";
  if (s.indexOf("阴") >= 0) return "overcast";
  if (s.indexOf("少云") >= 0) return "partly_cloudy";
  if (s.indexOf("多云") >= 0 || s.indexOf("云") >= 0) return "cloudy";
  if (s.indexOf("晴") >= 0) return "clear";
  return null;
}

function resolveWeatherLabel(key) {
  const k = normalizeWeatherKey(key) || (WEATHER_LABELS[key] ? key : "clear");
  return WEATHER_LABELS[k] || WEATHER_LABELS.clear;
}

function _wxPresetToTarget(key, clock, wx, opts, addNoise) {
  const k = _WX_STATE_PRESETS[key] ? key : "partly_cloudy";
  const p = _WX_STATE_PRESETS[k];
  const jitter = addNoise ? (wx ? _wxRandRange(wx, -0.05, 0.05) : 0) : 0;
  let tempC = _wxComputeAmbientTempC(clock, p.cloud, opts);
  if (addNoise && wx) tempC += _wxRandRange(wx, -1.8, 1.8);
  // 若被显式切到雪/雨夹雪且当前温度偏高，将目标温度收束至合理冰点附近，保证粒子形态一致
  if (k === "snow" && tempC > -0.5) tempC = -2.2;
  if (k === "sleet" && (tempC < -0.2 || tempC > 2.6)) tempC = 1.1;
  if ((k === "rain" || k === "heavy_rain" || k === "thunderstorm") && tempC < 4.0) {
    tempC = k === "thunderstorm" ? 18.0 : 8.5;
  }

  return {
    key: k,
    cloudCover: _wxClamp(p.cloud + jitter, 0, 1),
    precipRate: _wxClamp(p.precip + (p.precip > 0 ? jitter * 0.8 : 0), 0, 1),
    fogDensity: _wxClamp(p.fog + jitter * 0.6, 0, 1),
    hazeDensity: _wxClamp(p.haze + jitter * 0.6, 0, 1),
    windSpeed: _wxClamp(p.wind + jitter, 0.03, 1),
    convection: _wxClamp(p.conv + (p.conv > 0 ? jitter * 0.5 : 0), 0, 1),
    humidity: _wxClamp(p.hum + jitter * 0.5, 0.15, 1),
    tempC: tempC
  };
}

function _wxHostToTarget(host, clock, opts) {
  if (!host || typeof host !== "object") return null;
  const parsedKey = normalizeWeatherKey(host.code || host.condition || host.state || host.label);
  const hasNumeric = _wxIsNum(host.precipMmH) || _wxIsNum(host.cloudPct) || _wxIsNum(host.windKmh) || _wxIsNum(host.visibilityM);
  if (!parsedKey && !hasNumeric) return null;

  const baseKey = parsedKey || "partly_cloudy";
  const p = _WX_STATE_PRESETS[baseKey] || _WX_STATE_PRESETS.partly_cloudy;

  let cloudCover = _wxIsNum(host.cloudPct) ? _wxClamp(Number(host.cloudPct) / 100, 0, 1) : p.cloud;
  let precipRate = p.precip;
  if (_wxIsNum(host.precipMmH)) {
    const mm = Math.max(0, Number(host.precipMmH));
    precipRate = mm <= 0.05 ? 0 : _wxClamp(Math.pow(mm / 18, 0.58), 0, 1);
  }
  let fogDensity = p.fog;
  if (_wxIsNum(host.visibilityM)) {
    const vis = Math.max(50, Number(host.visibilityM));
    fogDensity = _wxClamp((9500 - vis) / 9000, 0, 1);
  }
  let windSpeed = _wxIsNum(host.windKmh) ? _wxClamp(Number(host.windKmh) / 52, 0.02, 1) : p.wind;
  let humidity = _wxIsNum(host.humidityPct) ? _wxClamp(Number(host.humidityPct) / 100, 0.1, 1) : p.hum;
  let tempC = _wxIsNum(host.tempC) ? Number(host.tempC) : _wxComputeAmbientTempC(clock, cloudCover, opts);
  let convection = p.conv;
  if (host.lightning === true) convection = Math.max(convection, 0.92);

  let resolvedKey = parsedKey;
  if (!resolvedKey) {
    if (precipRate > 0.05) {
      const snowMix = _wxSnowMixFromTemp(tempC);
      if (snowMix >= 0.72) resolvedKey = "snow";
      else if (snowMix >= 0.28) resolvedKey = "sleet";
      else if (precipRate >= 0.85 && convection >= 0.75) resolvedKey = "thunderstorm";
      else if (precipRate >= 0.72) resolvedKey = "heavy_rain";
      else if (precipRate >= 0.36) resolvedKey = "rain";
      else resolvedKey = "drizzle";
    } else if (fogDensity >= 0.62) resolvedKey = "fog";
    else if (fogDensity >= 0.30) resolvedKey = "mist";
    else if (cloudCover >= 0.82) resolvedKey = "overcast";
    else if (cloudCover >= 0.52) resolvedKey = "cloudy";
    else if (cloudCover >= 0.22) resolvedKey = "partly_cloudy";
    else resolvedKey = "clear";
  }

  return {
    key: resolvedKey,
    cloudCover: cloudCover,
    precipRate: precipRate,
    fogDensity: fogDensity,
    hazeDensity: p.haze,
    windSpeed: windSpeed,
    convection: convection,
    humidity: humidity,
    tempC: tempC
  };
}

function _wxInferSemanticKey(cur, hintKey) {
  if (cur.precipRate >= 0.09) {
    const snowMix = _wxSnowMixFromTemp(cur.tempC);
    if (snowMix >= 0.74) return "snow";
    if (snowMix >= 0.28) return "sleet";
    if (cur.convection >= 0.72 && cur.precipRate >= 0.74) return "thunderstorm";
    if (cur.precipRate >= 0.72) return "heavy_rain";
    if (cur.precipRate >= 0.38) return "rain";
    return "drizzle";
  }
  if (cur.fogDensity >= 0.60) return "fog";
  if (cur.fogDensity >= 0.28) return "mist";
  if (cur.hazeDensity >= 0.42 && cur.cloudCover < 0.78) return "haze";
  if (cur.cloudCover >= 0.80) return "overcast";
  if (cur.cloudCover >= 0.50) return "cloudy";
  if (cur.cloudCover >= 0.20) return "partly_cloudy";
  return WEATHER_LABELS[hintKey] && _WX_STATE_PRESETS[hintKey].precip === 0 ? hintKey : "clear";
}

function _wxPickNextState(wx, clock, opts) {
  const curKey = wx.macroKey;
  const candidates = _WX_TRANSITIONS[curKey] || ["partly_cloudy"];
  const curCloud = wx.current
    ? wx.current.cloudCover
    : ((_WX_STATE_PRESETS[curKey] && _WX_STATE_PRESETS[curKey].cloud) || 0.34);
  const estTemp = _wxComputeAmbientTempC(clock, curCloud, opts);
  const hour = clock.hour;
  const isAfternoon = hour >= 13 && hour <= 19;
  const isDawnNight = hour >= 1.5 && hour <= 8.5;
  const isWinter = clock.month === 12 || clock.month === 1 || clock.month === 2;
  const isSummer = clock.month >= 6 && clock.month <= 8;

  const weights = [];
  let totalW = 0;

  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    let w = 1.0;

    // 防止在刚进入的状态上立刻回头抖动
    if (c === wx.prevMacroKey) w *= 0.45;

    if (c === "clear") {
      w *= isSummer ? 1.5 : 1.15;
    } else if (c === "partly_cloudy") {
      w *= 1.45;
    } else if (c === "cloudy") {
      w *= 1.25;
    } else if (c === "overcast") {
      w *= 1.0;
    } else if (c === "mist") {
      w *= isDawnNight ? 2.1 : (wx.wetness > 0.25 ? 1.8 : 0.35);
    } else if (c === "fog") {
      w *= isDawnNight ? 1.65 : 0.28;
    } else if (c === "haze") {
      w *= (isWinter && !isDawnNight) ? 1.15 : (isSummer ? 0.28 : 0.55);
    } else if (c === "drizzle") {
      w *= estTemp < 1.0 ? 0.30 : 1.05;
    } else if (c === "rain") {
      w *= estTemp < 0.0 ? 0.12 : (isSummer ? 1.25 : 0.90);
    } else if (c === "heavy_rain") {
      w *= estTemp < 2.0 ? 0.05 : (isSummer && isAfternoon ? 1.55 : 0.72);
    } else if (c === "thunderstorm") {
      w *= (estTemp >= 14 && (isSummer || isAfternoon)) ? 1.35 : 0.08;
    } else if (c === "sleet") {
      w *= (estTemp >= -2.5 && estTemp <= 4.0) ? 1.40 : 0.02;
    } else if (c === "snow") {
      w *= estTemp <= 1.5 ? 2.0 : 0.01;
    }

    w = Math.max(0.01, w);
    weights.push(w);
    totalW += w;
  }

  let r = _wxNextRand(wx) * totalW;
  let picked = candidates[candidates.length - 1];
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r <= 0) {
      picked = candidates[i];
      break;
    }
  }
  return picked;
}

function _wxAllocPools(wx) {
  const particles = [];
  for (let i = 0; i < _WX_DEFAULT_PARTICLE_CAP; i++) {
    const depth = _wxNextRand(wx);
    particles.push({
      x: _wxNextRand(wx),
      y: _wxNextRand(wx),
      depth: depth,
      speed: 0.72 + depth * 0.65 + _wxNextRand(wx) * 0.25,
      phase: _wxNextRand(wx) * _WX_TWO_PI,
      size: 0.7 + depth * 1.15 + _wxNextRand(wx) * 0.35,
      sway: 0.5 + _wxNextRand(wx) * 1.1,
      roll: _wxNextRand(wx)
    });
  }

  const clouds = [];
  for (let i = 0; i < _WX_CLOUD_CAP; i++) {
    clouds.push({
      x: (i / _WX_CLOUD_CAP) + _wxRandRange(wx, -0.06, 0.06),
      y: _wxRandRange(wx, 0.04, 0.28),
      w: _wxRandRange(wx, 0.24, 0.44),
      h: _wxRandRange(wx, 0.09, 0.19),
      speed: _wxRandRange(wx, 0.005, 0.016),
      alpha: _wxRandRange(wx, 0.45, 0.92),
      lobe: _wxRandRange(wx, 0.22, 0.40)
    });
  }

  const mistBands = [];
  for (let i = 0; i < _WX_MIST_CAP; i++) {
    mistBands.push({
      x: _wxNextRand(wx),
      y: 0.52 + (i / _WX_MIST_CAP) * 0.42 + _wxRandRange(wx, -0.04, 0.04),
      w: _wxRandRange(wx, 0.38, 0.66),
      h: _wxRandRange(wx, 0.14, 0.24),
      speed: _wxRandRange(wx, 0.008, 0.022) * (i % 2 === 0 ? 1 : -0.7),
      alpha: _wxRandRange(wx, 0.35, 0.75)
    });
  }

  const droplets = [];
  for (let i = 0; i < _WX_DROPLET_CAP; i++) {
    const side = i % 2 === 0 ? 0 : 1;
    droplets.push({
      x: side === 0 ? _wxRandRange(wx, 0.015, 0.135) : _wxRandRange(wx, 0.865, 0.985),
      y: _wxNextRand(wx),
      r: _wxRandRange(wx, 1.4, 3.2),
      vy: 0,
      hold: _wxRandRange(wx, 0.3, 3.5),
      tail: _wxRandRange(wx, 4, 14),
      side: side,
      active: false
    });
  }

  const dust = [];
  for (let i = 0; i < _WX_DUST_CAP; i++) {
    dust.push({
      x: _wxNextRand(wx),
      y: _wxNextRand(wx),
      len: _wxRandRange(wx, 12, 34),
      speed: _wxRandRange(wx, 0.25, 0.62),
      alpha: _wxRandRange(wx, 0.18, 0.55),
      phase: _wxNextRand(wx) * _WX_TWO_PI
    });
  }

  const stars = [];
  for (let i = 0; i < _WX_STAR_CAP; i++) {
    stars.push({
      x: _wxNextRand(wx),
      y: _wxRandRange(wx, 0.03, 0.44),
      r: _wxRandRange(wx, 0.7, 1.65),
      phase: _wxNextRand(wx) * _WX_TWO_PI,
      twinkle: _wxRandRange(wx, 0.7, 1.9),
      bright: _wxRandRange(wx, 0.35, 0.95)
    });
  }

  wx.particles = particles;
  wx.clouds = clouds;
  wx.mistBands = mistBands;
  wx.droplets = droplets;
  wx.dust = dust;
  wx.stars = stars;
}

function initWeatherState(data, opts) {
  const o = opts || {};
  const clock = _wxParseClock(data, 0);
  // 按 6 小时锚点生成确定性种子，重开仪表保持相近天气阶段
  const bucketSeed = o.seed != null
    ? _wxHashSeed(o.seed)
    : _wxHashSeed(clock.epochMs > 0
      ? Math.floor(clock.epochMs / (6 * 3600 * 1000))
      : (clock.dayOfYear * 17 + Math.floor(clock.hour / 6)));

  const wx = {
    rngState: bucketSeed || 0x13579BDF,
    inited: true,
    macroKey: "partly_cloudy",
    prevMacroKey: "clear",
    dwellRemainSec: 600,
    simElapsedSec: 0,
    kinematicTime: 0,
    windPhase: 0,
    wetness: 0,
    gustVal: 0,
    lightningFlash: 0,
    lightningBackGlow: 0,
    lightningTimer: 7.5,
    lightningPulses: [],
    boltAlpha: 0,
    boltX: 0.5,
    boltSeed: 1,
    pendingThunder: [],
    source: "simulated",
    lastOverrideKey: null,
    overrideActive: false,
    speedKmh: 0,
    leanDeg: 0,
    rainAngleRad: 0.08,
    daylight: 1,
    twilight: 0,
    sunElevation: 0.4,
    key: "partly_cloudy",
    current: null,
    target: null,
    particles: [],
    clouds: [],
    mistBands: [],
    droplets: [],
    dust: [],
    stars: []
  };

  // 先做 10 步轻量预热，使初始天气符合季节与时段分布
  for (let i = 0; i < 10; i++) {
    const next = _wxPickNextState(wx, clock, o);
    wx.prevMacroKey = wx.macroKey;
    wx.macroKey = next;
  }

  const forced = normalizeWeatherKey(o.overrideMode || (data && data.settings && data.settings.weatherMode));
  if (forced) {
    wx.macroKey = forced;
    wx.lastOverrideKey = forced;
    wx.overrideActive = true;
  }

  const preset = _WX_STATE_PRESETS[wx.macroKey] || _WX_STATE_PRESETS.partly_cloudy;
  wx.dwellRemainSec = _wxRandRange(wx, preset.minSec, preset.maxSec);

  const hostTarget = (o.useHostWeather !== false) ? _wxHostToTarget(data && data.weather, clock, o) : null;
  if (hostTarget && !forced) {
    wx.source = "host";
    wx.target = hostTarget;
    wx.macroKey = hostTarget.key;
  } else {
    wx.source = "simulated";
    wx.target = _wxPresetToTarget(wx.macroKey, clock, wx, o, !forced);
  }

  wx.current = {
    cloudCover: wx.target.cloudCover,
    precipRate: wx.target.precipRate,
    fogDensity: wx.target.fogDensity,
    hazeDensity: wx.target.hazeDensity,
    windSpeed: wx.target.windSpeed,
    convection: wx.target.convection,
    humidity: wx.target.humidity,
    tempC: wx.target.tempC
  };

  if (wx.current.precipRate > 0.25 && _wxSnowMixFromTemp(wx.current.tempC) < 0.7) {
    wx.wetness = _wxClamp(wx.current.precipRate * 0.85, 0, 1);
  }

  const solar = _wxComputeSolar(clock, data && data.weather, o);
  wx.sunElevation = solar.sunElevation;
  wx.daylight = solar.daylight;
  wx.twilight = solar.twilight;
  wx.key = _wxInferSemanticKey(wx.current, wx.macroKey);
  wx.lightningTimer = _wxRandRange(wx, 4.5, 11.0);

  _wxAllocPools(wx);
  return wx;
}

function _wxStepLightning(wx, evoDt, simDt, isDay, hostLightning) {
  const conv = wx.current.convection;
  const precip = wx.current.precipRate;
  const snowMix = _wxSnowMixFromTemp(wx.current.tempC);
  const stormStrength = _wxClamp((conv - 0.56) / 0.44, 0, 1) * _wxClamp((precip - 0.28) / 0.5, 0, 1) * (1 - snowMix * 0.85);

  if (stormStrength > 0.08 || hostLightning) {
    // 使用 simDt 而非 evoDt，防止时间加速预览时闪电频闪
    wx.lightningTimer -= simDt;
    if (wx.lightningTimer <= 0) {
      const dist = _wxRandRange(wx, 0.25, 1.0); // 0 近 1 远
      const farOnly = dist > 0.68;
      const peak = _wxClamp((1.0 - dist * 0.55) * (0.62 + stormStrength * 0.45), 0.28, 1.0);
      // 主闪 + 偶发二次回闪
      wx.lightningPulses.push({ age: 0, dur: 0.14, peak: peak, farOnly: farOnly });
      if (!farOnly && _wxNextRand(wx) < 0.65) {
        wx.lightningPulses.push({ age: -0.17, dur: 0.18, peak: peak * 0.68, farOnly: false });
      }
      wx.boltX = _wxRandRange(wx, 0.14, 0.86);
      wx.boltSeed = (Math.floor(_wxNextRand(wx) * 99991) + 1) | 0;
      wx.boltAlpha = farOnly ? peak * 0.35 : peak * 0.85;
      // 声速延迟模拟：距离 0.25~1.0 -> 0.8~4.0 秒后打雷
      if (wx.pendingThunder.length < 4) {
        wx.pendingThunder.push({
          delaySec: 0.8 + dist * 3.2,
          distance: dist,
          intensity: peak
        });
      }
      const minGap = _wxLerp(11.0, 3.6, stormStrength);
      const maxGap = _wxLerp(24.0, 9.5, stormStrength);
      wx.lightningTimer = _wxRandRange(wx, minGap, maxGap);
    }
  } else {
    wx.lightningTimer = Math.min(wx.lightningTimer, 6.0);
  }

  let rawFlash = 0;
  let rawBack = 0;
  for (let i = wx.lightningPulses.length - 1; i >= 0; i--) {
    const p = wx.lightningPulses[i];
    p.age += simDt;
    if (p.age >= p.dur) {
      wx.lightningPulses.splice(i, 1);
      continue;
    }
    if (p.age < 0) continue;
    const u = p.age / p.dur;
    const env = Math.sin(u * Math.PI) * (1 - u * 0.45);
    rawBack = Math.max(rawBack, env * p.peak);
    if (!p.farOnly) rawFlash = Math.max(rawFlash, env * p.peak);
  }

  // 防眩光硬上限：夜间压得更低，避免闪瞎骑行视野
  const flashCap = isDay ? 0.24 : 0.15;
  wx.lightningFlash = _wxDamp(wx.lightningFlash, rawFlash * flashCap, 28, simDt);
  wx.lightningBackGlow = _wxDamp(wx.lightningBackGlow, rawBack * (isDay ? 0.42 : 0.34), 18, simDt);
  wx.boltAlpha = _wxDamp(wx.boltAlpha, 0, 7.5, simDt);

  for (let i = 0; i < wx.pendingThunder.length; i++) {
    wx.pendingThunder[i].delaySec -= simDt;
  }
}

function stepWeather(state, data, dt, opts) {
  const hostState = state && typeof state === "object" ? state : {};
  const o = opts || {};
  if (!hostState.weather || !hostState.weather.inited) {
    hostState.weather = initWeatherState(data, o);
  }
  const wx = hostState.weather;

  const rawDt = _wxClamp(
    _wxIsNum(dt) ? Number(dt) : (data && data.time && _wxIsNum(data.time.dt) ? Number(data.time.dt) : 0.016),
    0.001,
    0.25
  );
  const timeScale = _wxClamp(_wxIsNum(o.timeScale) ? Number(o.timeScale) : 1, 0, 1000);
  // 粒子运动永远保持平滑小步长；宏观演化与时间推进吃 timeScale
  const simDt = rawDt;
  const evoDt = rawDt * timeScale;
  wx.kinematicTime += simDt;

  const advanceClock = o.advanceClock != null ? Boolean(o.advanceClock) : timeScale > 1.05;
  if (advanceClock) {
    wx.simElapsedSec += evoDt;
  }

  const clock = _wxParseClock(data, wx.simElapsedSec);
  const hostWeather = (o.useHostWeather !== false && data && data.weather) ? data.weather : null;
  const solar = _wxComputeSolar(clock, hostWeather, o);
  wx.sunElevation = solar.sunElevation;
  wx.daylight = _wxDamp(wx.daylight, solar.daylight, advanceClock ? 6.0 : 0.5, simDt);
  wx.twilight = _wxDamp(wx.twilight, solar.twilight, advanceClock ? 6.0 : 0.5, simDt);

  const overrideSetting = o.overrideMode !== undefined
    ? o.overrideMode
    : (data && data.settings ? data.settings.weatherMode : null);
  const forcedKey = normalizeWeatherKey(overrideSetting);
  const overrideChanged = forcedKey !== wx.lastOverrideKey;
  wx.lastOverrideKey = forcedKey;

  let fastConverge = false;
  if (forcedKey) {
    wx.source = "manual";
    wx.overrideActive = true;
    wx.macroKey = forcedKey;
    if (overrideChanged || !wx.target || wx.target.key !== forcedKey) {
      wx.target = _wxPresetToTarget(forcedKey, clock, wx, o, false);
    }
    fastConverge = true;
  } else {
    wx.overrideActive = false;
    const hostTarget = hostWeather ? _wxHostToTarget(hostWeather, clock, o) : null;
    if (hostTarget) {
      wx.source = "host";
      wx.macroKey = hostTarget.key;
      wx.target = hostTarget;
    } else {
      wx.source = "simulated";
      wx.dwellRemainSec -= evoDt;
      if (wx.dwellRemainSec <= 0 || overrideChanged) {
        if (overrideChanged) {
          wx.target = _wxPresetToTarget(wx.macroKey, clock, wx, o, true);
          fastConverge = true;
        } else {
          const next = _wxPickNextState(wx, clock, o);
          wx.prevMacroKey = wx.macroKey;
          wx.macroKey = next;
          const preset = _WX_STATE_PRESETS[next] || _WX_STATE_PRESETS.partly_cloudy;
          wx.dwellRemainSec = _wxRandRange(wx, preset.minSec, preset.maxSec);
          wx.target = _wxPresetToTarget(next, clock, wx, o, true);
        }
      } else if (wx.target) {
        // 气温随昼夜曲线持续缓动
        const ambient = _wxComputeAmbientTempC(clock, wx.current.cloudCover, o);
        if (wx.macroKey === "snow") wx.target.tempC = Math.min(-0.8, ambient);
        else if (wx.macroKey === "sleet") wx.target.tempC = _wxClamp(ambient, -0.2, 2.4);
        else wx.target.tempC = ambient;
      }
    }
  }

  // 分通道惯性：云慢、雾/湿度次慢、雨中速、风最活
  const cur = wx.current;
  const tgt = wx.target;
  const dampDt = fastConverge ? simDt : evoDt;
  const fastLambda = _wxIsNum(o.overrideLambda) ? Number(o.overrideLambda) : 1.15;

  if (fastConverge && o.instant === true) {
    cur.cloudCover = tgt.cloudCover;
    cur.precipRate = tgt.precipRate;
    cur.fogDensity = tgt.fogDensity;
    cur.hazeDensity = tgt.hazeDensity;
    cur.windSpeed = tgt.windSpeed;
    cur.convection = tgt.convection;
    cur.humidity = tgt.humidity;
    cur.tempC = tgt.tempC;
  } else {
    cur.cloudCover  = _wxDamp(cur.cloudCover,  tgt.cloudCover,  fastConverge ? fastLambda : 0.036, dampDt);
    cur.fogDensity  = _wxDamp(cur.fogDensity,  tgt.fogDensity,  fastConverge ? fastLambda : 0.048, dampDt);
    cur.hazeDensity = _wxDamp(cur.hazeDensity, tgt.hazeDensity, fastConverge ? fastLambda : 0.042, dampDt);
    cur.humidity    = _wxDamp(cur.humidity,    tgt.humidity,    fastConverge ? fastLambda : 0.045, dampDt);
    cur.tempC       = _wxDamp(cur.tempC,       tgt.tempC,       fastConverge ? fastLambda : 0.032, dampDt);
    cur.precipRate  = _wxDamp(cur.precipRate,  tgt.precipRate,  fastConverge ? fastLambda * 1.25 : 0.095, dampDt);
    cur.windSpeed   = _wxDamp(cur.windSpeed,   tgt.windSpeed,   fastConverge ? fastLambda * 1.25 : 0.140, dampDt);
    cur.convection  = _wxDamp(cur.convection,  tgt.convection,  fastConverge ? fastLambda : 0.065, dampDt);
  }

  // 低频双正弦阵风湍流
  wx.windPhase += simDt * (0.45 + cur.windSpeed * 1.1);
  const gustWave = Math.sin(wx.windPhase) * 0.55 + Math.sin(wx.windPhase * 2.37 + 1.4) * 0.45;
  wx.gustVal = _wxClamp(cur.windSpeed * (0.72 + 0.34 * gustWave), 0.02, 1.18);

  // 雨后路面湿润度与余韵：降水时快速浸润，雨停后按湿度慢退约 2~3 分钟
  const snowMix = _wxSnowMixFromTemp(cur.tempC);
  const rainPower = cur.precipRate * (1 - snowMix * 0.85);
  if (rainPower > 0.08) {
    wx.wetness = _wxClamp(wx.wetness + (rainPower * 0.045 + 0.008) * Math.max(simDt, evoDt * 0.25), 0, 1);
  } else {
    const dryRate = 0.0065 * (1.2 - cur.humidity * 0.55);
    wx.wetness = _wxClamp(wx.wetness - dryRate * Math.max(simDt, evoDt * 0.25), 0, 1);
  }

  // 骑行车速与压弯倾角联动
  const rawSpd = data && data.speed && _wxIsNum(data.speed.kmh) ? Math.max(0, Number(data.speed.kmh)) : 0;
  const rawLean = data && data.drive && _wxIsNum(data.drive.leanDeg)
    ? Number(data.drive.leanDeg)
    : (data && data.imu && data.imu.active && _wxIsNum(data.imu.leanDeg) ? Number(data.imu.leanDeg) : 0);
  wx.speedKmh = _wxDamp(wx.speedKmh, rawSpd, 4.0, simDt);
  wx.leanDeg = _wxDamp(wx.leanDeg, _wxClamp(rawLean, -32, 32), 6.0, simDt);

  const speedFactor = _wxClamp(wx.speedKmh / 95, 0, 1.15);
  wx.rainAngleRad = _wxClamp(0.06 + wx.gustVal * 0.24 + speedFactor * 0.26 - wx.leanDeg * 0.008, -0.35, 0.62);

  wx.key = _wxInferSemanticKey(cur, wx.macroKey);
  _wxStepLightning(wx, evoDt, simDt, wx.daylight > 0.45, Boolean(hostWeather && hostWeather.lightning));

  // 更新固定粒子池（归一化坐标 0..1）
  const windVx = 0.045 + wx.gustVal * 0.22 + speedFactor * 0.24;
  const snowActive = cur.precipRate * snowMix;
  const rainActive = cur.precipRate * (1 - snowMix);
  const pCount = wx.particles.length;

  for (let i = 0; i < pCount; i++) {
    const p = wx.particles[i];
    const isSnow = p.roll < snowMix;
    if (isSnow && snowActive > 0.01) {
      const fallVy = (0.06 + cur.precipRate * 0.11) * p.speed * (0.72 + speedFactor * 0.20);
      const swayVx = Math.sin(wx.kinematicTime * p.sway + p.phase) * 0.028 * (0.6 + p.depth * 0.7);
      p.x += (windVx * 0.34 + swayVx - wx.leanDeg * 0.0025) * simDt;
      p.y += fallVy * simDt;
    } else if (rainActive > 0.01 || cur.precipRate > 0.01) {
      const fallVy = (0.72 + cur.precipRate * 1.15) * p.speed * (0.9 + speedFactor * 0.28);
      p.x += Math.tan(wx.rainAngleRad) * fallVy * 0.65 * simDt;
      p.y += fallVy * simDt;
    } else {
      continue;
    }

    if (p.y > 1.12) {
      p.y -= 1.24;
      p.x = _wxNextRand(wx);
    } else if (p.y < -0.12) {
      p.y += 1.24;
      p.x = _wxNextRand(wx);
    }
    if (p.x > 1.16) p.x -= 1.32;
    else if (p.x < -0.16) p.x += 1.32;
  }

  // 云层与雾带缓慢漂移
  const cloudDrift = 0.65 + wx.gustVal * 1.45;
  for (let i = 0; i < wx.clouds.length; i++) {
    const c = wx.clouds[i];
    c.x += c.speed * cloudDrift * simDt;
    if (c.x - c.w * 0.6 > 1.12) c.x = -c.w * 0.65;
  }

  const mistDrift = 0.55 + wx.gustVal * 0.9;
  for (let i = 0; i < wx.mistBands.length; i++) {
    const b = wx.mistBands[i];
    b.x += b.speed * mistDrift * simDt;
    if (b.speed >= 0 && b.x - b.w * 0.6 > 1.12) b.x = -b.w * 0.65;
    if (b.speed < 0 && b.x + b.w * 0.6 < -0.12) b.x = 1.0 + b.w * 0.65;
  }

  // 尘丝（大风或霾天气出现）
  if (cur.hazeDensity > 0.14 || wx.gustVal > 0.45) {
    const dustMul = 0.8 + wx.gustVal * 1.8 + speedFactor * 0.9;
    for (let i = 0; i < wx.dust.length; i++) {
      const ds = wx.dust[i];
      ds.x += ds.speed * dustMul * simDt;
      ds.y += Math.sin(wx.kinematicTime * 1.7 + ds.phase) * 0.014 * simDt;
      if (ds.x > 1.15) {
        ds.x = -0.12;
        ds.y = _wxNextRand(wx);
      }
    }
  }

  // 屏幕两侧边缘滑动水滴（仅在雨势明显时激活）
  const dropTarget = _wxClamp((rainActive - 0.18) / 0.72, 0, 1);
  for (let i = 0; i < wx.droplets.length; i++) {
    const dr = wx.droplets[i];
    if (!dr.active) {
      if (dropTarget > 0.05 && _wxNextRand(wx) < dropTarget * simDt * 0.95) {
        dr.active = true;
        dr.x = dr.side === 0 ? _wxRandRange(wx, 0.016, 0.13) : _wxRandRange(wx, 0.87, 0.984);
        dr.y = _wxRandRange(wx, 0.06, 0.55);
        dr.vy = 0;
        dr.hold = _wxRandRange(wx, 0.4, 2.8);
      }
      continue;
    }
    if (dr.hold > 0) {
      dr.hold -= simDt;
      continue;
    }
    dr.vy = _wxClamp(dr.vy + (0.045 + rainActive * 0.09 + speedFactor * 0.06) * simDt, 0.01, 0.24);
    dr.y += dr.vy * simDt;
    dr.x += Math.sin(dr.y * 26 + i * 1.9) * 0.002 * simDt;
    if (dr.y > 1.06 || dropTarget <= 0.02) {
      dr.active = false;
    }
  }

  return wx;
}

function _wxResolveRect(m, opts) {
  if (opts && opts.rect) {
    return opts.rect;
  }
  const w = (m && _wxIsNum(m.w)) ? Number(m.w) : 1024;
  const h = (m && _wxIsNum(m.h)) ? Number(m.h) : 600;
  return { x: 0, y: 0, w: Math.max(1, w), h: Math.max(1, h), right: Math.max(1, w), bottom: Math.max(1, h) };
}

function _wxInRect(x, y, r, pad) {
  if (!r || r.w <= 0 || r.h <= 0) return false;
  const p = pad || 0;
  return x >= r.x - p && x <= r.x + r.w + p && y >= r.y - p && y <= r.y + r.h + p;
}

function _wxCenterReadoutFactor(x, y, rect, protect) {
  if (!protect) return 1.0;
  const cx = rect.x + rect.w * 0.5;
  const cy = rect.y + rect.h * 0.48;
  const nx = Math.abs(x - cx) / Math.max(1, rect.w * 0.24);
  const ny = Math.abs(y - cy) / Math.max(1, rect.h * 0.30);
  const d = Math.sqrt(nx * nx + ny * ny);
  return _wxLerp(0.24, 1.0, _wxSmoothstep((d - 0.55) / 0.85));
}

function _wxDrawBolt(ctx, rect, xNorm, seed, alpha, u) {
  if (alpha <= 0.015) return;
  let x = rect.x + xNorm * rect.w;
  let y = rect.y;
  const segs = 7;
  const stepY = (rect.h * 0.54) / segs;
  let h = seed | 0;

  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let i = 1; i <= segs; i++) {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    const jitter = ((h / 4294967296) - 0.5) * 44 * u;
    x += jitter;
    y += stepY;
    ctx.lineTo(x, y);
  }
  ctx.strokePath(_wxRgba([196, 224, 255], alpha * 0.35), 5.2 * u, "round", "round");
  ctx.strokePath(_wxRgba([244, 250, 255], alpha * 0.85), 1.6 * u, "round", "round");
}

function _wxDrawParticles(ctx, rect, wx, opts, isFront) {
  const cur = wx.current;
  const precip = cur.precipRate;
  if (precip <= 0.015) return;

  const intensity = _wxClamp(_wxIsNum(opts.intensity) ? Number(opts.intensity) : 1, 0, 2);
  const isLight = opts.appearance === "light";
  const u = Math.max(0.65, Math.min(rect.w / 1024, rect.h / 600));
  const navRect = opts.navRect || null;
  const lowFps = Boolean(opts.lowFps);
  const protect = isFront && (opts.protectCenter !== false);

  const snowMix = _wxSnowMixFromTemp(cur.tempC);
  const maxActive = Math.round(wx.particles.length * _wxClamp(precip * 1.12, 0.10, 1.0) * (lowFps ? 0.52 : (navRect ? 0.72 : 1.0)));
  const rainColor = isLight ? [58, 86, 118] : [188, 218, 245];
  const snowColor = isLight ? [130, 152, 180] : [226, 236, 250];
  const angle = wx.rainAngleRad;
  const sinA = Math.sin(angle);
  const cosA = Math.cos(angle);
  const speedBonus = _wxClamp(wx.speedKmh / 100, 0, 1);

  for (let i = 0; i < maxActive; i++) {
    const p = wx.particles[i];
    const inFrontBand = p.depth >= 0.68;
    if (inFrontBand !== isFront) continue;

    const px = rect.x + p.x * rect.w;
    const py = rect.y + p.y * rect.h;
    if (navRect && _wxInRect(px, py, navRect, 4 * u)) continue;

    const safeAlpha = _wxCenterReadoutFactor(px, py, rect, protect);
    const isSnow = p.roll < snowMix;

    if (isSnow) {
      const r = (1.1 + p.size * 1.25) * u * (isFront ? 1.18 : 0.85);
      const a = (0.14 + p.depth * 0.28) * (isFront ? 0.72 : 0.95) * _wxClamp(precip * 1.3, 0, 1) * intensity * safeAlpha;
      if (a > 0.015) {
        ctx.fillCircle(px, py, r, _wxRgba(snowColor, a));
      }
    } else {
      const len = (8 + p.depth * 14 + precip * 14 + speedBonus * 14) * u * (isFront ? 1.16 : 0.82);
      const lw = (0.75 + p.depth * 0.75) * u;
      const baseA = isFront
        ? (0.11 + p.depth * 0.14)
        : (0.09 + p.depth * 0.15);
      const a = baseA * _wxClamp(0.45 + precip * 0.75, 0, 1) * intensity * safeAlpha;
      if (a > 0.012) {
        const dx = sinA * len;
        const dy = cosA * len;
        ctx.drawLine(px, py, px - dx, py - dy, _wxRgba(rainColor, a), lw, "round");
      }
    }
  }
}

function drawWeatherBack(ctx, m, state, opts) {
  const wx = state && state.weather;
  if (!ctx || !wx || !wx.inited) return;
  const o = opts || {};
  const rect = _wxResolveRect(m, o);
  const u = Math.max(0.65, Math.min(rect.w / 1024, rect.h / 600));
  const intensity = _wxClamp(_wxIsNum(o.intensity) ? Number(o.intensity) : 1, 0, 2);
  const tintMul = _wxClamp(_wxIsNum(o.tintAlpha) ? Number(o.tintAlpha) : 1, 0, 2);
  const isLight = o.appearance === "light";
  const cur = wx.current;
  const navRect = o.navRect || null;

  ctx.save();
  ctx.clipRect(rect.x, rect.y, rect.w, rect.h, o.radius || 0);

  // 1. 低反射大气色温遮罩（保留骑行暗色座舱对比度）
  const overcastAmt = _wxClamp(cur.cloudCover * 0.7 + cur.precipRate * 0.35, 0, 1);
  const nightAmt = 1 - wx.daylight;
  const skyTop = isLight
    ? _wxMixRgb([214, 232, 248], [136, 152, 170], overcastAmt)
    : _wxMixRgb(_wxMixRgb([26, 48, 82], [12, 18, 30], nightAmt), [26, 33, 44], overcastAmt);
  const skyBot = isLight
    ? _wxMixRgb([238, 242, 246], [176, 186, 198], overcastAmt)
    : _wxMixRgb(_wxMixRgb([14, 22, 34], [8, 12, 18], nightAmt), [16, 22, 30], overcastAmt);
  const tintStrength = _wxClamp((0.06 + overcastAmt * 0.22 + cur.fogDensity * 0.16 + cur.hazeDensity * 0.14) * tintMul, 0, 0.50);

  if (tintStrength > 0.008) {
    ctx.fillLinearGradient(
      rect.x, rect.y, rect.w, rect.h,
      rect.x, rect.y, rect.x, rect.y + rect.h,
      [_wxRgba(skyTop, tintStrength), _wxRgba(skyBot, tintStrength * 0.55)],
      [0, 1]
    );
  }

  // 霾的琥珀灰远景层
  if (cur.hazeDensity > 0.06) {
    const hazeColor = isLight ? [196, 176, 146] : [142, 122, 92];
    ctx.fillLinearGradient(
      rect.x, rect.y, rect.w, rect.h,
      rect.x, rect.y, rect.x, rect.y + rect.h,
      [_wxRgba(hazeColor, 0.04 * cur.hazeDensity * tintMul), _wxRgba(hazeColor, 0.22 * cur.hazeDensity * tintMul)],
      [0, 1]
    );
  }

  // 2. 夜间微星（仅晴朗/少云夜空显示）
  if (o.enableStars !== false && wx.daylight < 0.42 && cur.cloudCover < 0.65 && !isLight) {
    const starVis = _wxClamp((0.42 - wx.daylight) / 0.42, 0, 1) * _wxClamp((0.65 - cur.cloudCover) / 0.65, 0, 1);
    for (let i = 0; i < wx.stars.length; i++) {
      const s = wx.stars[i];
      const sx = rect.x + s.x * rect.w;
      const sy = rect.y + s.y * rect.h;
      if (navRect && _wxInRect(sx, sy, navRect, 6 * u)) continue;
      const tw = 0.55 + 0.45 * Math.sin(wx.kinematicTime * s.twinkle + s.phase);
      ctx.fillCircle(sx, sy, s.r * u, _wxRgba([226, 236, 255], starVis * s.bright * tw * 0.58));
    }
  }

  // 3. 黎明/黄昏地平线余晖与柔和日晕
  if (o.enableSunGlow !== false) {
    const clearFactor = _wxClamp(1 - cur.cloudCover * 0.82 - cur.fogDensity * 0.72, 0, 1);
    if (wx.twilight > 0.08 && clearFactor > 0.06) {
      const glowA = wx.twilight * clearFactor * (isLight ? 0.16 : 0.22) * tintMul;
      ctx.drawRadialGlow(
        rect.x + rect.w * 0.5, rect.y + rect.h * 0.64, rect.w * 0.42,
        _wxRgba([255, 146, 74], glowA),
        "rgba(255, 120, 60, 0)"
      );
    }
    if (wx.daylight > 0.35 && clearFactor > 0.18) {
      const sunA = wx.daylight * clearFactor * (isLight ? 0.18 : 0.12) * tintMul;
      const sunY = rect.y + rect.h * _wxLerp(0.46, 0.16, _wxClamp(wx.sunElevation, 0, 1));
      ctx.drawRadialGlow(
        rect.x + rect.w * 0.78, sunY, rect.h * 0.38,
        _wxRgba([255, 232, 186], sunA),
        "rgba(255, 224, 160, 0)"
      );
    }
  }

  // 4. 上部软云带
  if (cur.cloudCover > 0.12) {
    const cloudRgb = isLight
      ? _wxMixRgb([210, 220, 232], [116, 126, 142], cur.precipRate * 0.85)
      : _wxMixRgb(_wxMixRgb([120, 140, 170], [64, 76, 98], nightAmt), [46, 56, 72], cur.precipRate * 0.75);
    const cloudBaseA = _wxClamp((cur.cloudCover - 0.10) / 0.90, 0, 1) * (isLight ? 0.24 : 0.20) * intensity;
    for (let i = 0; i < wx.clouds.length; i++) {
      const c = wx.clouds[i];
      const cx = rect.x + c.x * rect.w;
      const cy = rect.y + c.y * rect.h;
      const rw = c.w * rect.w;
      const a = cloudBaseA * c.alpha;
      if (a <= 0.01) continue;
      ctx.drawRadialGlow(cx, cy, rw * 0.56, _wxRgba(cloudRgb, a), _wxRgba(cloudRgb, 0));
      ctx.drawRadialGlow(cx - rw * c.lobe * 0.65, cy + rw * 0.05, rw * 0.36, _wxRgba(cloudRgb, a * 0.75), _wxRgba(cloudRgb, 0));
      ctx.drawRadialGlow(cx + rw * c.lobe * 0.72, cy + rw * 0.04, rw * 0.34, _wxRgba(cloudRgb, a * 0.70), _wxRgba(cloudRgb, 0));
    }
  }

  // 5. 雷暴云底回闪与远景闪电剪影
  if (wx.lightningBackGlow > 0.015) {
    ctx.drawRadialGlow(
      rect.x + wx.boltX * rect.w, rect.y + rect.h * 0.14, rect.w * 0.46,
      _wxRgba([196, 224, 255], wx.lightningBackGlow * 0.62),
      "rgba(160, 200, 255, 0)"
    );
  }
  if (wx.boltAlpha > 0.02) {
    _wxDrawBolt(ctx, rect, wx.boltX, wx.boltSeed, wx.boltAlpha, u);
  }

  // 6. 大风/霾尘丝
  if (cur.hazeDensity > 0.14 || wx.gustVal > 0.45) {
    const dustStrength = _wxClamp(Math.max(cur.hazeDensity * 0.7, (wx.gustVal - 0.42) * 0.9), 0, 1);
    const dustRgb = isLight ? [146, 128, 102] : [188, 174, 152];
    for (let i = 0; i < wx.dust.length; i++) {
      const ds = wx.dust[i];
      const dx = rect.x + ds.x * rect.w;
      const dy = rect.y + ds.y * rect.h;
      if (navRect && _wxInRect(dx, dy, navRect, 4 * u)) continue;
      const safeA = _wxCenterReadoutFactor(dx, dy, rect, true);
      const len = ds.len * u * (0.7 + wx.gustVal * 0.9);
      ctx.drawLine(dx, dy, dx - len, dy + len * 0.06, _wxRgba(dustRgb, dustStrength * ds.alpha * safeA * 0.22), 1.0 * u, "round");
    }
  }

  // 7. 远景雨/雪/雨夹雪
  _wxDrawParticles(ctx, rect, wx, o, false);

  // 8. 低层薄雾/浓雾带（外侧偏重，避免糊住中央读数）
  const fogVis = _wxClamp(cur.fogDensity + wx.wetness * 0.10, 0, 1);
  if (fogVis > 0.06) {
    const fogRgb = isLight ? [220, 228, 236] : _wxMixRgb([138, 158, 182], [178, 192, 208], wx.daylight);
    const baseA = fogVis * (isLight ? 0.24 : 0.16) * intensity;
    for (let i = 0; i < wx.mistBands.length; i++) {
      const b = wx.mistBands[i];
      const bx = rect.x + b.x * rect.w;
      const by = rect.y + b.y * rect.h;
      const safeA = _wxCenterReadoutFactor(bx, by, rect, true);
      ctx.drawRadialGlow(
        bx, by, b.w * rect.w * 0.52,
        _wxRgba(fogRgb, baseA * b.alpha * _wxLerp(0.45, 1.0, safeA)),
        _wxRgba(fogRgb, 0)
      );
    }
  }

  // 9. 雨后湿润路面微反光余韵
  if (wx.wetness > 0.05) {
    const wetRgb = isLight ? [120, 150, 185] : [118, 168, 214];
    ctx.fillLinearGradient(
      rect.x, rect.y + rect.h * 0.80, rect.w, rect.h * 0.20,
      rect.x, rect.y + rect.h * 0.80, rect.x, rect.y + rect.h,
      [_wxRgba(wetRgb, 0), _wxRgba(wetRgb, wx.wetness * 0.11 * intensity)],
      [0, 1]
    );
  }

  ctx.restore();
}

function drawWeatherFront(ctx, m, state, opts) {
  const wx = state && state.weather;
  if (!ctx || !wx || !wx.inited) return;
  const o = opts || {};
  const rect = _wxResolveRect(m, o);
  const u = Math.max(0.65, Math.min(rect.w / 1024, rect.h / 600));
  const intensity = _wxClamp(_wxIsNum(o.intensity) ? Number(o.intensity) : 1, 0, 2);
  const navRect = o.navRect || null;

  ctx.save();
  ctx.clipRect(rect.x, rect.y, rect.w, rect.h, o.radius || 0);

  // 1. 近景少量降水（中心读数区自动衰减）
  _wxDrawParticles(ctx, rect, wx, o, true);

  // 2. 两侧边缘滑落水滴（低帧率或禁用时自动跳过）
  const allowDrops = (o.enableDroplets !== false) && !o.lowFps;
  if (allowDrops && wx.current.precipRate > 0.18 && _wxSnowMixFromTemp(wx.current.tempC) < 0.72) {
    const isLight = o.appearance === "light";
    const bodyRgb = isLight ? [92, 126, 164] : [188, 218, 248];
    for (let i = 0; i < wx.droplets.length; i++) {
      const dr = wx.droplets[i];
      if (!dr.active) continue;
      const dx = rect.x + dr.x * rect.w;
      const dy = rect.y + dr.y * rect.h;
      if (navRect && _wxInRect(dx, dy, navRect, 8 * u)) continue;
      const r = dr.r * u;
      if (dr.vy > 0.025) {
        ctx.drawLine(dx, dy, dx, dy - dr.tail * u * _wxClamp(dr.vy * 5.2, 0.2, 1.0), _wxRgba(bodyRgb, 0.14 * intensity), Math.max(1, r * 0.55), "round");
      }
      ctx.fillCircle(dx, dy, r, _wxRgba(bodyRgb, 0.22 * intensity));
      ctx.fillCircle(dx - r * 0.28, dy - r * 0.30, Math.max(0.6, r * 0.32), _wxRgba([244, 250, 255], 0.42 * intensity));
    }
  }

  // 3. 防眩光限亮闪电脉冲（夜间已在上游压至 <= 0.15）
  if (wx.lightningFlash > 0.008) {
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h, _wxRgba([224, 238, 255], wx.lightningFlash * _wxClamp(intensity, 0.4, 1.15)));
  }

  ctx.restore();
}

function dispatchWeatherSounds(ctx, state, opts) {
  const wx = state && state.weather;
  if (!ctx || typeof ctx.playSound !== "function" || !wx || !wx.inited) return;
  const o = opts || {};
  const vol = _wxClamp(_wxIsNum(o.volume) ? Number(o.volume) : 0.7, 0, 1);
  if (vol <= 0.01) {
    wx.pendingThunder.length = 0;
    return;
  }
  const keys = o.keys || {};

  // 1. 延迟到达的雷声事件
  for (let i = wx.pendingThunder.length - 1; i >= 0; i--) {
    const evt = wx.pendingThunder[i];
    if (evt.delaySec <= 0) {
      wx.pendingThunder.splice(i, 1);
      if (keys.thunder) {
        const thVol = vol * _wxClamp(evt.intensity * (1 - evt.distance * 0.45), 0.25, 1.0);
        ctx.playSound(keys.thunder, { volume: thVol, cooldownMs: 2800, interrupt: false });
      }
    }
  }

  // 2. 低频环境雨/风提示音（依赖宿主的 cooldownMs 防刷屏）
  const rainRate = wx.current.precipRate * (1 - _wxSnowMixFromTemp(wx.current.tempC));
  if (keys.rain && rainRate >= 0.34) {
    ctx.playSound(keys.rain, { volume: vol * _wxClamp(rainRate * 0.55, 0.15, 0.55), cooldownMs: 12000, interrupt: false });
  } else if (keys.wind && wx.gustVal >= 0.62) {
    ctx.playSound(keys.wind, { volume: vol * _wxClamp((wx.gustVal - 0.5) * 0.7, 0.12, 0.45), cooldownMs: 14000, interrupt: false });
  }
}

function getWeatherSummary(state) {
  const wx = state && state.weather;
  if (!wx || !wx.inited) {
    return {
      key: "clear",
      label: WEATHER_LABELS.clear,
      tempC: null,
      windMs: 0,
      precipMmH: 0,
      cloudPct: 0,
      fogPct: 0,
      humidityPct: 0,
      wetnessPct: 0,
      isDay: true,
      isWet: false,
      isStorm: false,
      source: "simulated"
    };
  }
  const cur = wx.current;
  return {
    key: wx.key,
    label: WEATHER_LABELS[wx.key] || WEATHER_LABELS.clear,
    tempC: Math.round(cur.tempC * 10) / 10,
    windMs: Math.round(wx.gustVal * 140) / 10,
    precipMmH: cur.precipRate <= 0.05 ? 0 : Math.round(Math.pow(cur.precipRate, 1 / 0.58) * 180) / 10,
    cloudPct: Math.round(cur.cloudCover * 100),
    fogPct: Math.round(cur.fogDensity * 100),
    humidityPct: Math.round(cur.humidity * 100),
    wetnessPct: Math.round(wx.wetness * 100),
    isDay: wx.daylight >= 0.42,
    isWet: cur.precipRate >= 0.12 || wx.wetness >= 0.18,
    isStorm: wx.key === "thunderstorm",
    source: wx.source
  };
}
