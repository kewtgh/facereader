# FaceReader UI Refinement V3

解压整个目录，用浏览器打开 `reading-map.html` 或 `article.html`（英文对译原型为 `article-en.html`）。建议从本地静态 HTTP 服务访问，以验证同源 localStorage。无需构建、安装前端依赖或连接网络即可阅读和操作主要原型。原站链接仅用于定位上下文；部分示例文章链接指向原站阅读地图，并非完整生产分类/文章索引。正式实施请接入真实文章路由。

- `previews/`：实际 Chromium 截图，包括阅读地图、分类索引、阅读设置各状态和文章语言选择。
- `assets/refinement.css`、`assets/refinement.js`：本轮局部组件视觉及交互代码。`v2-base.*` 只是提供上一轮公共布局的参考，不要求替换当前正式 Header/Footer。
- `CODEX-IMPLEMENTATION.md`：实施边界、视觉验收与正式数据接入要求。
- `qa/render.py`、`qa/results.json`：实际 Chromium 内联渲染验证；环境禁止 HTTP 与 file 顶层导航，因此测试使用模拟 localStorage，不能证明生产站点跨页持久化或真实导航正常。生成图时系统本地字体实际可用的为 Noto Serif CJK SC、Noto Sans CJK SC、文鼎宋/楷字形等；没有打包任何字体文件。

本原型不更改网站品牌配色、Logo、阅读主题注册表或正式内容。截图中的品牌文字是 V2 的占位标记；使用仓库中的原始 Logo。色值仅为近似参考，现行站点 Design Tokens 优先。文章内容和分类计数使用少量布局示例或公开页面快照，正式站点不得硬编码。中文和英文原型演示文章版本控件及阅读设置局部本地化，不是全站语言重构。请在真实 Jekyll 候选版进行全部集成测试。
