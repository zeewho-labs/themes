# ZEEWHO Themes 项目开发与设计规范

## 骑行仪表设计首要原则

制作任何仪表主题（包括动漫/IP 联名与视觉风格主题）时，必须以**骑行可读性、字段重要性分级、基于传统仪表布局发散、兼顾昼夜骑行观感**为最高优先级，禁止为了追求大幅插画或海报感而挤压核心骑行数据。

1. **可读性与防眩光优先**：优先采用低反射暗色座舱底色与高对比度数字排版，保障强光清晰与夜间不刺眼；所有动态数值开启 `monoDigits: true` 防止跳动；装饰与 IP 形象须克制融入表环缺口、表冠、游标或微标，绝不遮挡刻度与读数。
2. **基于传统仪表架构发散**：以「中央主速度环表 + 左右对称核心翼舱 + 顶眉状态栏 + 底栏车况带」为骨架进行视觉发散，避免把全部遥测挤在屏幕一角窄边栏。
3. **字段重要性分级（T0 → T3）**：
   - **T0 核心焦点**：实时车速（最大字号 + 直观刻度弧/红区）、档位与骑行模式、定速巡航、故障告警。
   - **T1 一级生命线**：剩余电量 SOC + 预计续航（同框放大突出）+ 电压；实时功率（正向输出与负向回充明显区分）+ 峰值；本次里程；独立双轮胎压监测（异常气压标红预警）。
   - **T2 顶部状态眉栏**：居中大时钟、BLE/GPS 连接与测速源状态、手机电量。
   - **T3 底部车况通栏**：总里程 ODO、电机/电池温度、电芯压差、实时航向。
4. **导航分屏无损切换**：`data.nav && data.nav.active` 时主表盘与左翼平滑左移收窄、右侧展开 `drawNavViewport`，并将被地图替代的胎压、本次里程等关键字段自动兜底到左翼或底栏。

## 技术与仓库提交规范

- 严格遵守 [AI_PROMPT.md](AI_PROMPT.md) 的离线 `JavaScriptCore` 沙箱红线：禁用 `window`/`document`/`fetch`/`XMLHttpRequest`/`setTimeout`/`setInterval`，禁止任何 emoji，`manifest.json` 不写 `engine`/`entry`，所有可能为 `null` 的传感器优雅降级为 `--`，平滑动效统一使用 `EasyConnUtils.damp`。
- 主题统一采用 `layoutMode: "responsive"` 并优先基于内置标准响应式布局框架 `EasyConnLayout`（`EasyConnLayout.metrics`、`threeZone`、`inset`、`fitRect`、`coverRect`、`drawScreenInfo`，兼容旧版 App 时可配轻量 `typeof EasyConnLayout !== "undefined"` 兜底）全画幅铺满适配多分辨率车机屏（无黑边，以极核全屏 `1024×600` / 对齐帧 `1024×592` 为主基准，同时兼顾极核窗口 `1024×480`、AE3 `1600×770`、16:9 `848×480` 及超宽屏），并在 `manifest.settings` 中统一提供 `showScreenInfo`（「显示屏幕信息」）开关，开启后通过 `EasyConnLayout.drawScreenInfo` 清晰展示当前屏幕分辨率与比例。
- 主题目录名必须与 `manifest.json` 的 `id` 完全一致，放在 `themes/<id>/` 下，并提供通过 `devkit/studio.html` 实渲染导出的 `1024x600` `preview.png`。
- 提交 PR 前必须运行 `python devkit/build_feed.py --check-only` 全量校验，并在浏览器预览工作台验证标准骑行、纯 GPS 缺省、低电/回充与导航分屏工况。
- 贡献主题 PR 时**只提交 `themes/<id>/` 源码与资源，不要手动修改 `dist/` 或 `feed.json`**（合入 `main` 后由 `.github/workflows/build-feed.yml` 自动打包并更新订阅源）。
