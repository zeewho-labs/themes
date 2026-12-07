## 主题信息

- 主题 ID（与 `themes/<id>/` 目录名一致）：
- 主题名称：
- 主题类型：`theme.js` 脚本 / `layout.json` 声明式 / 两者皆有
- 简介与亮点：

## 提交前自检

- [ ] 仅在 `themes/<id>/` 目录下新增或修改文件，**未手动修改 `dist/` 或 `feed.json`**（合入 `main` 后会自动打包发布）
- [ ] 已在本地运行 `python3 devkit/theme_cli.py check themes/<id>` 并全部通过
- [ ] 已在 `devkit/studio.html` 或真机实测确认显示正常（含无蓝牙 GPS 降级态与导航态）
- [ ] 已遵循 `AI_PROMPT.md` 骑行可读性与字段分级规范：车速/档位/电量续航/功率/胎压清晰直读、防眩光高对比、画面装饰不遮挡数据
- [ ] 确认未包含违规/侵权付费素材、隐私信息或禁用 Web API
