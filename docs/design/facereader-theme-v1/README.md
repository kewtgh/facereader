# FaceReader 双主题设计参考

打开 `demo-standalone.html`（单文件离线版）或 `demo.html`（需保留 assets 目录）。在顶端预览控制条切换首页、研究中心、文章排版，在实际 Header 示意中的主题按钮切换经典与松墨。文章内可测试跟随网站和两个独立阅读配色的覆盖关系；这不是对真实站点阅读主题数量的规定。搜索只筛选演示条目，不连接 Algolia。

本包用于色彩和主题切换机制参考，不是完整网站复刻。正式实施必须使用最新仓库、现有模板、原始 LOGO、真实文章及现有阅读设置。经典色为近似参考，松墨为候选配色。`assets/theme-tokens.css` 为主题 token 参考；`assets/demo.css` 仅用于原型，不整体移植。先阅读 `CODEX-IMPLEMENTATION.md`。

`previews/` 包含实际 Chromium 渲染；`qa/` 记录 30 个视口/页面/主题组合和交互测试。环境阻止 file:// 导航，故以相同单文件内联资源渲染、模拟 localStorage 检查重初始化与覆盖关系。未验证真实部署、生产字体、真实存储和所有 Jekyll 页面。图片由此前用户截图裁切而来。未包含任何字体文件。
