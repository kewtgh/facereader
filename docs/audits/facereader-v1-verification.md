# FaceReader V1 重构与验收

本地交付版本为 **8.0.0**。基线为 `ab45930`。本次沿用 Jekyll、原始内容文件、永久链接和既有内容目录。视觉依据来自 [实施合同](../design/facereader-v1/CODEX-IMPLEMENTATION.md) 和 [参考截图](../design/facereader-v1/previews/overview.png)。交付范围为本地代码、构建、真实 Chromium 验收及证据。

## 变更记录

| 阶段 | 完成内容 | 主要文件 |
| --- | --- | --- |
| 0 · 基线 | 映射六类页面，保存改动前的桌面与移动截图、原站路由响应及完整浏览器基线 | [实施基线](facereader-v1-baseline.md) |
| 1 · 视觉与信息架构 | 统一纸色、墨绿、字体回退、容器与断点。首页按品牌简介、LCER、真实选文、六主题、最近更新及关于、阅读引导排列。归档支持全量同语种主题与关键词筛选，专题整合系列、已有标签及阅读地图 | `index.html`、`_layouts/home.html`、`_layouts/about.html`、`_layouts/series.html`、`_includes/editorial-*.html`、`_data/editorial.yml`、`_data/navigation.yml`、`assets/js/archive-filter.mjs` |
| 2 · 阅读 | 长文头部、原封面、左侧目录、独立滚动表格、继续阅读与元数据统一。移动端同时保留可折叠目录和浮动导航，收藏、文章对译、脚注、灯箱、公式和评论同意沿用现有服务 | `_includes/editorial-article.html`、`_layouts/single.html`、`assets/js/reader-tools.js`、`_editorial-reading.scss` |
| 3 · 研究 | 新增 `/research/` 及八组双语案例入口，连接已发表的方法、原表与来源。日本篇比较以同一模型的原始结果和版本为依据。原系列以及 LEADERS、Darwin 入口继续可用 | `docs/_pages/research.html`、`_plugins/lcer_index.rb`、`_data/lcer.yml`、`_includes/lcer-*.html`、`_editorial-research.scss` |
| 4 · 验收 | 建立页面几何、双语筛选、研究来源和键盘操作回归。保留原门禁并增加原型排除、研究发布边界及独立构建目录支持。同步本地版本和静态资源缓存键 | `assets/scripts/test-editorial-features.mjs`、`assets/scripts/test-site-browser.mjs`、`scripts/audit_generated_html.rb`、`package.json`、`package-lock.json` |

全站设计变量位于 [`_design-tokens.scss`](../../_sass/minimal-mistakes/_design-tokens.scss)，由现有单一 Sass 入口编译。共用版头、页脚、章节标题、封面、阅读主题、文章行和原生搜索对话框。文章正文、研究原稿和既有资产的路径及文件内容均经回归核对。逐文件状态见 [变更清单](../../tmp/redesign-v1/change-list.txt)。

## 视觉验收

使用 Playwright 1.64.1 和真实 Chromium 156.0.8078.4，通过回环 HTTP 浏览实际 Jekyll 产物。六类核心页面分别验证 **1440×1050、1280×900、768×1024、390×844、360×800**，各有首屏和完整页。超长完整页按连续高度分段保存。额外保留英文长标题、无封面、历史随笔、分类、标签、系列、英文归档、阅读列表及研究工具的桌面和移动截图。截图中两张外部插图使用原文章 URL 获取的原图作为本地回放资源。

| 核心页 | 对照图及完整页 | 逐页结果 |
| --- | --- | --- |
| 首页 | [桌面对照](../../tmp/redesign-v1/comparisons/index-desktop.png) · [移动对照](../../tmp/redesign-v1/comparisons/index-mobile.png) · [桌面完整页](../../tmp/redesign-v1/final/screenshots/index-1440x1050-full.png) | PASS。品牌、重点图文、三列选文、六主题和阅读引导按参考顺序呈现。手机封面在重点文案之前。现有站点标题在 390px 折为两行，最近更新保留原八篇。 |
| 文章归档 | [桌面对照](../../tmp/redesign-v1/comparisons/archive-desktop.png) · [移动完整页](../../tmp/redesign-v1/final/screenshots/archive-390x844-full.png) | PASS。保留时间线与年份，筛选栏、左侧文章行与右侧专题按参考对齐，手机改为单列，日期仍可读。修正了旧主题在搜索框外叠加的背景和内边距。 |
| 专题与思想索引 | [桌面对照](../../tmp/redesign-v1/comparisons/topics-desktop.png) · [移动完整页](../../tmp/redesign-v1/final/screenshots/topics-390x844-full.png) | PASS。重点项目、三列系列、标签索引、阅读地图分区与参考一致。现有八个长期子专题保留入口，完整页较原型长。 |
| 关于 | [桌面对照](../../tmp/redesign-v1/comparisons/about-desktop.png) · [移动完整页](../../tmp/redesign-v1/final/screenshots/about-390x844-full.png) | PASS。频道标题与正文采用纸面单栏。保留作者的中英文长文、原小节锚点、联系方式与方法入口。实际正文长于参考文案。 |
| 研究中心 | [桌面对照](../../tmp/redesign-v1/comparisons/research-desktop.png) · [移动对照](../../tmp/redesign-v1/comparisons/research-mobile.png) · [桌面完整页](../../tmp/redesign-v1/final/screenshots/research-1440x1050-full.png) | PASS。保留双栏简介、子导航、比较图与方法并列、国家与城市档案、版本资源。图表两条来自同文可比估算，国家档案多于原型。 |
| 研究长文 | [桌面对照](../../tmp/redesign-v1/comparisons/article-desktop.png) · [移动对照](../../tmp/redesign-v1/comparisons/article-mobile.png) · [完整页截图清单](../../tmp/redesign-v1/final/capture.json) | PASS。标题区宽 970px，正文桌面上限 720px，目录实测宽 170px，与正文间隔 30px。修正了旧目录宽度侵入正文的问题。长标题、真实封面和两组阅读控件增加首屏高度。研究摘要按真实来源出现。 |

1440px 和 1280px 的主体均为 1200px。页眉在桌面、紧凑布局及移动布局实测为 92px、82px、68px，390px 和 360px 两侧各 18px。频道标题桌面为 43px，长文为 44px，手机长文为 30px，正文为 18px／17px。字体使用本机 Noto Serif SC、Noto Sans SC 及系统回退，实渲染字体记录在截图清单。墨绿主操作、纸白背景、柔色摘要和细分隔线保留参考层级。次级文本从参考值 `#737871` 加深为 `#666C64`。次级文本在纸色和柔色背景上的对比度分别为 5.03:1 和 4.55:1，主按钮文字为 9.82:1。使用现有封面并保留图中主体，同时保留收藏、双语、评论和阅读导航所需的控件。 [对比度计算](../../tmp/redesign-v1/contrast.json)

## 功能与数据回归

| 检查 | 结果 |
| --- | --- |
| 构建、样式和生成 HTML | PASS。生产模式 Jekyll 使用 Ruby 4.0.9、Bundler 4.0.23、Node 24.22.1、npm 12.2.1 和仓库原始 gem 锁。完整 `site:check` 通过。主 CSS gzip 35,946 字节，预算 36,864 字节。259 个 HTML 通过链接与 HTML 检查，1,434 处图片引用的尺寸和加载属性检查均无问题。 |
| 历史路由与文章 | PASS。258 个原有 HTML 路由和 99 个历史重定向目标均与基线一致，新增 `/research/` 后 259 个 HTML 路由均在本地返回 200。核对 121 份既有正文与标题、119 条私有搜索记录、266 个图片文件和 3 个研究数据文件。 |
| 语言、归档和发现 | PASS。11 组对译、默认语言及时区回退、切换、独立分页、无脚本回退、标签与专题链接、相关推荐、归档搜索和主题联合筛选均验证。验证筛选的浏览器历史、无结果和加载重试。 |
| 搜索 | PASS。Chromium 使用固定版本的实际 Algolia Lite、InstantSearch 和主题 CSS，验证结果渲染、失败重试、键盘打开关闭和焦点恢复，索引响应使用模拟数据。归档同语种筛选使用真实本地文章目录。 [桌面](../../tmp/redesign-v1/final/regression/editorial-search-1440.png) · [手机](../../tmp/redesign-v1/final/regression/editorial-archive-filter-mobile.png) |
| 阅读与评论 | PASS。收藏及跨页持久化、备份导入导出、文章语言入口、折叠目录、系列快速跳转、阅读进度、旧图文、KaTeX、脚注预览及返回、灯箱、评论同意和错误重试通过。评论及统计请求用本地模拟验证。 |
| SEO 和发布边界 | PASS。canonical、hreflang、文章结构化数据、日期、归档前后链、中文和英文 Atom、历史混合 Atom 均比对。Sitemap 只新增研究中心。参考包、审计文档、私有搜索记录和内部研究原稿排除在发布产物之外。两份无显式发表时间的旧资源仍由 Jekyll 填入构建时间，详见剩余事项。 |
| LCER、LEADERS、Darwin | PASS。东京 23.8%、名古屋 21.2% 来自日本篇两种语言的同一结果表。对照基准年 2021、发表版本 2026-10-26、数据来源锚点、估算口径及限制。中英文各八个国家或城市案例均连接真实文章。LEADERS 查询、消歧、对比、解释、打印、数据重试及 Darwin 数据契约通过。 |

构建及测试日志见 [构建](../../tmp/redesign-v1/final-build.log)、[站点检查](../../tmp/redesign-v1/site-check.log)、[Chromium 回归](../../tmp/redesign-v1/browser.log)、[截图记录](../../tmp/redesign-v1/final/capture.json) 和 [内容保全](../../tmp/redesign-v1/preservation.json)。视觉验收还保存了 [键盘菜单](../../tmp/redesign-v1/final/regression/editorial-mobile-menu.png) 和 [移动目录](../../tmp/redesign-v1/final/regression/editorial-mobile-article-contents.png)。

正式验收命令如下。环境配置和版本在 `final-runtime.log`，构建产物在 `tmp/redesign-v1/locked-site/`。

```text
bundle exec ruby -EUTF-8 -S jekyll build --strict_front_matter --destination tmp/redesign-v1/locked-site
npm run site:check
node assets/scripts/test-site-browser.mjs
node tmp/redesign-v1/capture.mjs
bundle exec ruby -EUTF-8 tmp/redesign-v1/verify-preservation.rb
git diff --exit-code ab45930 -- docs/_posts assets/img assets/data research
```

`JEKYLL_ENV=production` 使用本地占位搜索键构建。站点检查和浏览器以 `FR_SITE_ROOT=tmp/redesign-v1/locked-site` 读取验收产物。搜索文件通过 `FR_TEST_SEARCH_CDN=1` 与 `FR_SEARCH_FIXTURES` 回放，浏览器使用 `FR_BROWSER_OUTPUT` 保存交互证据。

## 剩余事项

| 状态 | 事项 |
| --- | --- |
| 待作者确认 | 新品牌副标题、正式关于文案、编辑选文、概念命名及跨站业务边界。目前使用站点已有定位、真实文章及已存在的标签。 |
| 待资料 | 跨国统一可比版本、可公开的底稿下载、完整版本历史。研究频道仅展示核对过的日本同文比较，并在页面标明其余资料状态。 |
| 已有问题 | `/most_popular/` 下的 RSS 教程和企业评析总表缺少明确的发表日期。历史构建一直以构建时间生成 `article:published_time`，现有修改日期和 canonical 已核对。LEADERS 数据审阅队列与评分差异提示见日志，事实复核属于编辑工作。 |
| 验证边界 | 远程 CI、生产、多设备字体差异及第三方服务在线联调待发布授权后的独立验证。 |
