# Depth Effect × 角色数据融合主题设计规范与模板指南

本指南将 `com.zeewho.style.angewomon`（天女兽 · 光明景深圣域）验证通过的「人物 × 数据 × 光影 × 音效合二为一」方法论沉淀为标准化开发模板与可复用公共模块，适用于动漫/游戏 IP 角色、机甲/虚拟偶像及高定杂志风骑行仪表。

## 一、一键创建脚手架

```bash
python3 devkit/theme_cli.py init themes/com.author.my-hero \
  --template depth-character \
  --id com.author.my-hero \
  --name "角色名 · 主题副标题"

python3 devkit/theme_cli.py dev themes/com.author.my-hero --all-themes --port 18088
```

脚手架位于 `devkit/templates/depth-character-starter/`，直接复用公共模块：
- `// @include shared/layout-fallback.js`
- `// @include shared/telemetry.js`
- `// @include shared/color.js`
- `// @include shared/speed-battery-fill.js`
- `// @include shared/depth-parallax.js`（新增：2.5D 六轴陀螺仪视差、文字前后穿插与 10 态音效调度）

## 二、8 层 Depth Effect 与 2.5D 陀螺仪视差表

严格按照由远及近的 Z 轴分层绘制，并由 `updateGyroParallax(state, data, longG, dt)` 统一输出双轴弹簧视差 `(paraX, paraY)`：

| 层级 | 内容 | `zDepth` 建议值 | 视差与透视行为 |
| --- | --- | --- | --- |
| `Z0` | 远景深空渐变、远景焦外光斑、背景光柱 | `-1.25` | 随倾角/俯仰大幅反向平移，拉开纵深 |
| `Z1` | 后景 3D 倾斜数据光环后半弧、后景功率丝带 | `-0.65` | 椭圆纵横比 `scaleY = clamp(0.27 + paraY * 0.085, 0.16, 0.40)` 随俯仰动态透视压缩 |
| `Z1.5` | 急加速后景爆发特效（如弧形光翼/法阵/星环） | `-0.55` | 位于巨幅车速之后，确保极速状态下数字 100% 锐利且完全避让左右遥测区 |
| `Z1.8` | 超宽镂空杂志大字（`drawInterwovenEditorialWord`） | `-1.18` | 横向贯穿人物肩背之后，倾斜时可「探头」露出被遮挡字母 |
| `Z2` | Text-Behind-Subject 巨幅电量填充车速（`drawInterwovenSpeedBack`） | `-1.00` | 反向平移 + 轻微动态斜切 `skew = -paraX * 0.055`，下缘约 20–25% 藏于人物头冠/肩翼之后 |
| `Z3` | 人物精抠主体 + Light-Wrap 光包边 + 底部融雾 | `+0.90` | **正向**前景位移 + `subjectTransform` 2.5D 透视微缩与横滚倾斜；严禁用纯黑重投影 |
| `Z3.4` | Typography Interweaving 前景镂空车速轮廓（`drawInterwovenSpeedFrontContour`） | `-0.86` | 仅裁剪在人物头冠与上翼交叠带内，形成「实体在后、金线轮廓穿插在前」的立体交织 |
| `Z3.5` | 急加速前景动态特效（双螺旋丝带、飞羽/粒子、武器眩光） | `+0.95` | 跟随人物锚点发射，严格裁剪在安全舞台内 |
| `Z4` | 前景 3D 数据光环前半弧、前景功率丝带、暗曜石挡位扣、浮光遥测 | `+0.46 ~ +1.00` | 数据直接附着在前景光环与无框星轨上，不画矩形卡片 |
| `Z5` | 镜头前景 f/1.4 光学虚化光斑（含亮边圆环） | `+2.20` | 最快前景视差掠过镜头边缘；导航模式下强制 `bx <= navSplitX`，绝不遮挡地图 |

## 三、人物 × 数据融合红线（消除「贴纸漂浮感」）

1. **弃用四卡片网格，让数据长在光场里**：
   - 车速进度与红区映射到环绕人物的 3D 倾斜外环，SOC 映射到贴身内环，24 点双向实时功率直接驱动横穿腰际的发光丝带波形。
   - 人物身前的挡位/工况铭文（如 `km/h · D · 极速 64`）必须加装暗曜石半透胶囊底衬（`rgba(8, 5, 20, 0.82)` + 细金边），避免亮白服饰导致文字对比度塌陷。
   - 四周遥测（电量/续航、实时功率、双轮胎压、本次里程）只用极淡径向暗雾 + 细丝连线 + 外缘弧线锚定进人物力场。
2. **电影级光影融合（禁止重黑贴纸阴影）**：
   - 不要给发光或浅色角色套 `rgba(0,0,0,0.8)` 重黑外投影，改用随骑行工况联动的柔和主色/回充色背光辉光（`setShadow(24*u, rimGlowCol, 0, 0)`）。
   - 在人物绘制后紧接 **Light-Wrap 光包边**（头冠与肩翼边缘低透明度径向溢光）、**前景光环腰腹反射光**，以及底栏上方的 **大气融雾渐变**（约舞台高度 20%），让人物自然沉入场景。
3. **急加速特效设计原则**：
   - 首帧直接将 `smoothSpeed` 锚定到 `rawSpeed`，并将常速 IMU 抗抖阈值设在合理区间（如 `longG > 0.30`），保证匀速巡航纯净静谧、猛拧电门瞬间爆发强烈反差。
   - 羽翼/能量特效优先采用「S 弧主骨 + 沿弧垂挂的层叠羽片/流带」，避免生硬的 360° 放射尖刺；外延范围精准避让左右四组遥测读数。
   - 若包含双姿态切换（常态 + 加速爆发态），首帧必须对隐藏态素材做离屏 `alpha: 0.01` 轻触预热，保证首次急加速切态零闪烁。

## 四、零黑边素材生成与精抠流程

1. **生成提示词要求**：
   - 全身失重浮空或完整动态构图（避免生硬的半身水平裁切），四周留足纯黑 `#000000` 边距，所有羽翼/飘带/武器不得裁边。
   - 明确要求 `pure flat #000000 background, ZERO dark outer smoke/glow smudge`，并在角色边缘直接带入与仪表底色呼应的暖金/主色边缘高光（Rim Lighting）。
2. **Edge Color Decontamination 精抠要点**：
   - 外部四边 Flood-Fill + 内部封闭暗区 Pocket 检测（清除弓弦三角形、丝带环内与羽缝黑洞，同时通过中心包围盒保护头盔面罩暗缝不被误抠）。
   - 对紧贴透明边界的 1–3px 暗边执行 **Edge Color Bleed**（用邻近内部高亮像素均色替换暗边 RGB，而非简单提亮黑边），并在 `0.75px` 柔化后再做一次 1px 外溢补色。
   - **强制视觉验收**：将透明 PNG 叠加在纯高亮荧光粉 `#FF72B6` 背景上检查，肉眼确认零黑边、零暗红/暗褐脏晕后再入库（建议尺寸 `640×640` RGBA PNG，单图控制在 `350–500 KB`）。

## 五、全工况状态音效配置规范

1. 在 `manifest.json` 声明 `sounds` 映射（已纳入 `manifest.schema.json` 与 `theme_cli.py check` 路径安全校验）：
   - 推荐 10 个标准语义键：`startup`、`park`、`gear_drive`、`mode_shift`、`boost_wings`（或自定义爆发键）、`regen`、`brake`、`low_battery`、`fault_alert`、`nav_turn`。
   - 配套设置项统一命名为 `soundVolume`（`label: "音效音量 (%)"`，`0..100`，`0` 即静音）。
2. 音频后处理标准（以 `ELEVENLABS_API_KEY` + `ffmpeg` 为例）：
   - `silenceremove` 去除片头静音保证 0ms 起音；
   - `afade` 柔和淡出尾音避免爆音；
   - `loudnorm=I=-16:TP=-1.5:LRA=11` 统一响度，导出 `44.1 kHz / 128 kbps` 立体声 MP3（单轨 `0.6–1.8s`，全套 10 轨约 `150–250 KB`）。
3. 在 `theme.js` 中统一调用 `dispatchThemeStateSounds(ctx, state, snap, volume, keyMap)`：
   - 自动处理首帧静默初始化（仅播 `startup`，不误触切挡/切模式音）、边沿触发与冷却防抖，并对不支持 `ctx.playSound` 的旧宿主静默降级。

## 六、提交前验收清单

- 在 `devkit/studio.html` 中使用 **倾角 ° / 俯仰 ° 滑杆或画布鼠标悬停** 实测 8 层 2.5D 视差、文字穿插和 60fps 单帧耗时（目标 `< 2 ms`）。
- 逐一点击 **驻车待机 / 城市巡航 / 暴力加速 / 能量回充 / 低电告警 / 纯 GPS 无蓝牙 / 导航 + 红灯倒计时 / 故障 + BMS 告警** 核验视觉可读性与音效触发。
- 运行 `python3 devkit/theme_cli.py check themes/<id>` 与 `python3 devkit/build_feed.py --check-only` 确保零报错。
