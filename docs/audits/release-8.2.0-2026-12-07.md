# FaceReader 8.2.0 双主题实施与验收

以本地 `d40ec3f` 的 8.1.12 重建产物为基线。实施前工作树干净，仓库及上级目录中未发现适用的 `AGENTS.md`。将作者提供的压缩包解至设计目录，逐项核对实施合同、独立及分离式 Demo、全部 13 张预览和原型 QA。归档 SHA-256 为 `001e7c65dec0dd7f2ac7c814987df555b8a666ef49225e215b85e1e05f44a636`。[设计合同](../design/facereader-theme-v1/CODEX-IMPLEMENTATION.md) · [设计预览汇总](../../tmp/facereader-8.2.0/design-previews.png)

## 实施

- 使用共享 SCSS 设计变量提供 Classic 与 Pine 两套语义色值。Classic 默认沿用实际 8.1.12 色值。Pine 引入浅灰绿纸面、深松绿导航和棕金细节，并使用相同的布局、字体、图片、LOGO 与图标资产。[设计变量](../../_sass/minimal-mistakes/_design-tokens.scss)
- 桌面选择器位于搜索与语言之间，中等宽度收为图标，窄屏位于既有移动菜单。可按键盘操作或在外部点击关闭，保存后有本地化反馈。使用 `facereader.siteTheme.v1` 读取合法值并在样式表绘制前应用。存储不可用时仍可在当前页面切换。[选择器模板](../../_includes/masthead-theme-switcher.html) · [首屏与切换逻辑](../../assets/js/site-ui.js)
- 8.1.12 的阅读设置使用 Sunrise，存储里只有字号和字体。新增「跟随网站」与「Sunrise」两个选择，旧偏好仍按原格式恢复。只有明确选择 Sunrise 时才追加阅读主题字段，正文、目录和阅读预览独立取色。全站切换仅写入全站主题键。[阅读设置](../../_includes/reading-preferences.html) · [阅读偏好逻辑](../../assets/js/reader-tools.js)
- 将企业研究工具的既有专用样式按现有 `data-page` 标记加载。覆盖 LEADERS、Darwin 和历史企业评析总表，按公共基础、工具、公共组件的原有级联顺序加载。CSS 预算门禁统计两份共享文件的总量。[加载位置](../../_includes/head.html) · [工具样式入口](../../assets/css/research-tools.scss) · [预算检查](../../assets/scripts/check-css-budget.mjs)

## 色彩来源与验收口径

Pine 的纸面、页脚、导航、文字与强调色来自设计参考。交互控件边缘采用 `#738372`，以提高在纸面及选中背景上的识别度。第二组图表颜色采用 `#456d5b`，两柱仍使用原有文字标签、长度及研究来源。H4 与加粗分别使用 `#775126` 和 `#563a23`，保留标题浅底与行内强调的视觉区别。工具中的评级状态、公司比较曲线以及图像保留原有数据色和编码。

## 视觉与功能证据

- 使用真实 Chromium 156.0.8078.4 在 1440×1050、1280×900、768×1024、390×844、360×800 对照 21 个页面。包含首页、归档、阅读地图、专题与详情、关于、研究中心、普通文章、英文研究长文、阅读列表、标签、热门文章、条款、404、LEADERS、Darwin 及历史页面。另有搜索弹框、移动选择器、阅读设置、独立 Sunrise 与完整首页和研究中心。[证据索引](../../tmp/facereader-8.2.0/evidence.html)
- 保存 105 个基线和 210 个候选页面及视口状态。候选状态的文档均无横向溢出。页眉和页脚以截图单独核对，其他受测主内容元素的定位和尺寸偏差均在 2px 以内。三个研究工具或历史数据入口在 390px 的正文位置、宽度和总高度与基线一致。[布局实测](../../tmp/facereader-8.2.0/visual-geometry.json) · [H4、列表及独立 Sunrise 对照](../../tmp/facereader-8.2.0/comparisons/390-reading-palette.png)
- Chrome 浏览器验证了主题应用、冷缓存首屏、刷新、跨页、界面语言切换、键盘焦点、Esc、点外关闭、禁用存储、无效值，以及 Sunrise 与原有字号、字体、阅读位置的独立性。[主题回归代码](../../assets/scripts/test-site-theme.mjs) · [对比度实测](../../tmp/facereader-8.2.0/theme-regression/site-theme-contrast.json)
- 历史路由共 259 个，文章及数据页正文片段共 124 个，内容、标题锚点与列表保全。`category-index.json`、`sitemap.xml`、`robots.txt`、原始 LOGO 与 Favicon 逐字节比对一致。规范链接、社交元数据及 JSON-LD 核对通过。两个旧 `most_popular` 页面沿用 Jekyll 构建时间作为缺省发表时间，报告记录了该既有差异。[内容与 SEO 比对](../../tmp/facereader-8.2.0/preservation.json)
- Pine 实测正文 11.57:1，标题 10.45:1，导航选中项文字 6.85:1，主题按钮边界 3.87:1，候选按钮焦点 12.56:1，图表两柱对轨道分别为 7.78:1 和 4.47:1。局部选择器和既有主要功能都做了键盘浏览器验证。[对比度与交互证据](../../tmp/facereader-8.2.0/theme-regression/site-theme-contrast.json)
- 共享 CSS 从 36,571 降到 34,641 字节 gzip，其中 `main.css` 为 16,493 字节，`site-components.css` 为 18,148 字节。合计低于原有 36,864 字节门槛。工具样式为 5,379 字节 gzip，仅由三个工具或历史数据入口加载。首屏共用 `site-ui.js` 从 3,717 增至 4,649 字节 gzip。生成的 HTML 内联脚本仍为 31,637 字节。[资源实测](../../tmp/facereader-8.2.0/preservation.json) · [站点门禁记录](../../tmp/facereader-8.2.0/site-check.log) · [全站浏览器记录](../../tmp/facereader-8.2.0/browser.log)

## 验收边界

- 本地搜索回归使用项目锁定的 Algolia 客户端及本地响应夹具。生产索引、线上评论服务及缓存未在本轮调用或修改。第三方嵌入保持自身配色。
- 对照保留工具页原有封面。Classic 在窄屏英文入口的页脚行因版本字符数变化而重新换行。部分边缘像素受浏览器文字栅格化影响。[像素比对](../../tmp/facereader-8.2.0/classic-pixel-diff.json)

## 完整语义变量映射

| 变量 | Classic 实际值 | Pine 实施值 |
|---|---|---|
| `--fr-canvas` | ` #f6f3ec` | ` #f0f2ea` |
| `--fr-ink` | ` #262626` | ` #29332e` |
| `--fr-heading` | ` #223042` | ` #203d34` |
| `--fr-dark-ink` | ` #1e2329` | ` #26312c` |
| `--fr-primary` | ` #243447` | ` #23483d` |
| `--fr-action` | ` #2f5f9f` | ` #315d4b` |
| `--fr-action-hover` | ` rgb(38, 76, 128)` | ` #244536` |
| `--fr-brand-accent` | ` #b86b1b` | ` #805726` |
| `--fr-warm-accent` | ` #a8642a` | ` #996b35` |
| `--fr-accent-text` | ` #8a4c10` | ` #563a23` |
| `--fr-muted` | ` #64615c` | ` #4f5f55` |
| `--fr-panel-muted` | ` #646b74` | ` #4f5f55` |
| `--fr-surface` | ` rgb(254, 254, 253)` | ` #fff` |
| `--fr-line` | ` rgb(202, 199, 194)` | ` #ccd5c8` |
| `--fr-card-border` | ` rgb(188, 185, 180)` | ` #aebcac` |
| `--fr-footer` | ` rgb(248, 246, 241)` | ` #e3e8dd` |
| `--fr-selection` | ` rgb(226, 233, 242)` | ` #dbe8db` |
| `--fr-selected-ink` | ` rgb(45, 85, 137)` | ` #244536` |
| `--fr-control-border` | ` #646b74` | ` #738372` |
| `--fr-filter-border` | ` rgb(202, 199, 194)` | ` #738372` |
| `--fr-link` | ` rgb(73, 66, 60)` | ` #315d4b` |
| `--fr-link-hover` | ` rgb(117, 82, 47)` | ` #244536` |
| `--fr-link-visited` | ` rgb(134, 88, 42)` | ` #6c4d35` |
| `--fr-panel-background` | ` rgba(255, 255, 255, 0.45)` | ` rgba(250, 251, 246, 0.76)` |
| `--fr-panel-border` | ` rgba(34, 48, 66, 0.08)` | ` rgba(32, 61, 52, 0.12)` |
| `--fr-panel-text` | ` rgba(34, 48, 66, 0.86)` | ` rgba(32, 61, 52, 0.9)` |
| `--fr-quote-background` | ` rgb(234, 237, 234)` | ` #e3ebdf` |
| `--fr-quote-text` | ` #2f4352` | ` #344f42` |
| `--fr-quote-mark` | ` rgb(78, 67, 62)` | ` #486652` |
| `--fr-table-surface` | ` rgb(255, 255, 254)` | ` #fafbf6` |
| `--fr-table-heading` | ` #fff3c4` | ` #e7ebdf` |
| `--fr-table-rule` | ` rgb(188, 185, 180)` | ` #b6c3b3` |
| `--fr-table-frame` | ` rgb(184, 181, 176)` | ` #aab8a7` |
| `--fr-table-stripe` | ` rgba(34, 48, 66, 0.03)` | ` rgba(32, 61, 52, 0.035)` |
| `--fr-table-hover` | ` rgba(255, 210, 90, 0.22)` | ` rgba(121, 150, 129, 0.18)` |
| `--fr-note-surface` | ` rgb(245, 240, 230)` | ` #eaece0` |
| `--fr-note-popup` | ` rgb(236, 239, 242)` | ` #e5ece1` |
| `--fr-reader-panel` | ` rgb(250, 248, 245)` | ` #fafbf6` |
| `--fr-reader-control` | ` rgba(34, 48, 66, 0.88)` | ` rgba(32, 61, 52, 0.88)` |
| `--fr-reader-control-hover` | ` rgb(34, 49, 67)` | ` #23483d` |
| `--fr-reader-emphasis` | ` #2f6f68` | ` #775126` |
| `--fr-h4-surface` | ` color-mix(in srgb, #8a4c10 8%, #f6f3ec)` | ` #ede7d9` |
| `--fr-bullet` | ` #2f6f68` | ` #40564b` |
| `--fr-reader-strong` | ` #74420f` | ` #563a23` |
| `--fr-inline-code-surface` | ` rgb(237, 238, 235)` | ` #e1e9e0` |
| `--fr-inline-code-text` | ` #254b61` | ` #23483d` |
| `--fr-code-surface` | ` #0f172a` | ` #222e29` |
| `--fr-publication-surface` | ` rgb(250, 248, 244)` | ` #fafbf6` |
| `--fr-publication-panel` | ` rgb(237, 234, 227)` | ` #e4e9dd` |
| `--fr-publication-footer` | ` rgb(233, 230, 223)` | ` #e3e8dd` |
| `--fr-publication-border` | ` rgb(223, 220, 214)` | ` #ccd5c8` |
| `--fr-publication-blue` | ` rgb(233, 237, 240)` | ` #dbe8db` |
| `--fr-nav-band` | ` #243447` | ` #23483d` |
| `--fr-nav-selected` | ` rgb(61, 76, 93)` | ` #3c6253` |
| `--fr-nav-accent` | ` rgb(238, 214, 165)` | ` #dbc28e` |
| `--fr-nav-ink` | ` rgb(250, 248, 244)` | ` #fff` |
| `--fr-nav-note` | ` rgb(226, 233, 242)` | ` #e0ebe0` |
| `--fr-chart-secondary` | ` rgb(92, 130, 180)` | ` #456d5b` |
| `--fr-chart-track` | ` rgb(233, 237, 240)` | ` #dae4d8` |
| `--fr-shade` | ` rgba(0, 0, 0, 0.55)` | ` rgba(20, 35, 31, 0.55)` |
| `--fr-legacy-muted` | ` rgb(105, 104, 101)` | ` #4f5f55` |
| `--fr-form` | ` rgb(247, 244, 238)` | ` #fafbf6` |
| `--fr-soft-code` | ` rgb(248, 245, 239)` | ` #e1e9e0` |
| `--fr-dark-code` | ` rgb(221, 219, 212)` | ` #d3e0d3` |
| `--fr-active` | ` rgb(82.8235294118%, 84.0784313725%, 85.568627451%)` | ` #dbe8db` |
| `--fr-tool-accent` | ` #205e75` | ` #315d4b` |
| `--fr-tool-gold` | ` #b27736` | ` #996b35` |
| `--fr-tool-paper` | ` #faf8f1` | ` #fafbf6` |
| `--fr-tool-control` | ` rgba(34, 48, 66, 0.18)` | ` #738372` |
| `--fr-tool-focus` | `rgba(32, 94, 117, 0.35)` | `#315d4b` |
