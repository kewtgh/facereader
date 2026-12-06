# FaceReader 8.1.5 · UI Refinement V4 验收

以 `97bad47` 的 8.1.4 构建为改动前基线。生产归档页返回 200，载入 `main.css?v=8.1.4`，样式表 SHA-256 与本地基线一致。V4 的 53 份设计文件按原压缩包字节核对，页面对照采用原型布局与当前站点的历史品牌色、原始 LOGO 和真实内容。[生产归档](https://facereader.witbacon.com/posts/) · [V4 实施合同](../design/facereader-ui-v4/CODEX-IMPLEMENTATION.md) · [基线凭据](../../tmp/facereader-8.1.5/production-page.json)

| 项目 | 复现问题和实施结果 | 主要文件与证据 |
| --- | --- | --- |
| 站内搜索 | 基线隐藏已有 teaser，点击遮罩无法关闭。候选改为视口固定的模态框，搜索栏与关闭按钮固定，仅结果区滚动。结果使用可点击的图片、关联永久链接、关键词高亮和独立标签。缺图与坏图显示文档占位。点击遮罩、按 Esc 或点击关闭按钮均恢复原滚动位置与触发器焦点。 | [搜索模板](../../_includes/search/search_form.html) · [Algolia 集成](../../_includes/search/algolia-search-scripts.html) · [关闭与焦点](../../assets/js/masthead-nav.js) · [桌面对照](../../tmp/facereader-8.1.5/comparisons/1440-search-page.png) · [手机对照](../../tmp/facereader-8.1.5/comparisons/390-search-page.png) |
| 归档右栏 | 扩大右栏及链接字号。九个专题计数右对齐，主题入口轻量分列。长标题换行，窄屏排在主列表之后。专题、主题、稍后阅读和英文版入口均保留真实去向。 | [侧栏模板](../../_includes/archive-context-rail.html) · [共享样式](../../assets/css/reading-discovery.scss) · [桌面对照](../../tmp/facereader-8.1.5/comparisons/1440-rail.png) · [窄屏对照](../../tmp/facereader-8.1.5/comparisons/360-rail.png) |
| 专题 | 基线复用了首页宽窄列，专题同时下载九张原图。候选专题改用等宽双列，在平板改为图片在上，在手机采用单列图文横排。每对卡片的上下缘、图像、标题和入口实测对齐。搜索与专题按显示宽度下载真实封面的 WebP 派生图，保留原图与专题去向。 | [专题组件](../../_includes/editorial-topics.html) · [缩略图构建](../../_plugins/responsive_thumbnails.rb) · [桌面对照](../../tmp/facereader-8.1.5/comparisons/1440-topic-grid.png) · [平板对照](../../tmp/facereader-8.1.5/comparisons/768-topic-grid.png) · [性能报告](facereader-8.1.5-image-performance.md) |
| About | 三个阅读入口改为同一浅色面板中的等宽图标链接，手机自然单列。中文和英文都指向现有归档、热门和标签页面。原自述、章节锚点、正文宽度与桌面固定目录沿用原实现。 | [入口组件](../../_includes/about-reading-links.html) · [About 原稿位置](../_pages/about.md) · [桌面对照](../../tmp/facereader-8.1.5/comparisons/1440-about-links.png) · [手机对照](../../tmp/facereader-8.1.5/comparisons/360-about-links.png) |
| H2–H6 | 正文各级标题按当前阅读字号等比缩放。H2 为深蓝并配短竖线，H3 为品牌蓝，H4 用历史暖棕，H5 与 H6 逐级减弱。适用于发布文章、About 和旧 RSS 教程的正文，内嵌工具界面保持原样。 | [排版样式](../../assets/css/reading-headings.scss) · [色彩变量](../../_sass/minimal-mistakes/_design-tokens.scss) · [桌面对照](../../tmp/facereader-8.1.5/comparisons/1440-headings.png) · [手机对照](../../tmp/facereader-8.1.5/comparisons/390-headings.png) |

## 布局和字号

| 检查项 | 8.1.4 实测 | 8.1.5 实测 |
| --- | --- | --- |
| 搜索 | 弹框 620px，390px 视口为 358px。结果标题均为 18px。 | 宽 820px，手机宽为视口减去两侧各 10px。桌面 teaser 126×94.5px，手机 78×58.5px。标题 20/17px，摘要 14/13px。 |
| 归档 | 宽屏右栏 260px，标题 22px，链接 13px。 | 宽屏右栏 304px，与主列间隔 48px。中等宽度为 280px 与 28px，900px 及以下随正文之后排列。区块、分组、链接、计数、说明依次为 24/19/16/13/14px，主题入口 15px。 |
| 专题 | 1440px 下首卡宽 635px，覆盖全宽封面。768px 已单列。 | 桌面等宽列间隔 18px，图像 180×135px。紧凑桌面图宽 140px，平板双列、图比例 2∶1，手机图 104×78px。平板图片与文字分配独立网格行，摘要的长度差只伸展文字区。 |
| About | 三个入口使用连续的短文字链接，桌面字号约 15.75px。 | 三个入口标题 17px、说明 13px。桌面等宽三列，680px 及以下单列。 |
| H2–H6 | 桌面 21px 正文下的样本分别为 30、24、21、21.56、19.8px。 | 桌面为正文字号的 1.52、1.24、1.10、1.00、0.88 倍。手机 H2 和 H3 为 1.46、1.23 倍。21px 正文对应约 31.9、26.0、23.1、21.0、18.5px，19px 正文对应约 27.7、23.4、20.9、19.0、16.7px。 |

搜索、阅读发现和正文标题的规则按使用位置载入三份组件样式表。主 CSS 的 gzip 大小为 36,746 字节，沿用 36,864 字节预算。[构建门禁](../../tmp/facereader-8.1.5/site-check.log) · [改动前 computed styles](../../tmp/facereader-8.1.5/baseline/computed.json) · [候选版 computed styles](../../tmp/facereader-8.1.5/candidate/computed.json)

搜索保留站点原 LOGO 和真实标签文案，候选 390px 视口的输入区域宽 224px，Demo 为 238px。正式文章保持既有 780px 桌面阅读宽度，Demo 的排版样本容器为 838px。手机沿用文章的 18px 页面外边距。[搜索对照](../../tmp/facereader-8.1.5/comparisons/390-search.png) · [标题对照](../../tmp/facereader-8.1.5/comparisons/1440-headings.png)

## 浏览器和内容保全

- Chromium `156.0.8078.4` 实拍覆盖 1440×1050、1280×900、768×1024、390×844、360×800。验收包含 50 组同视口对照、19 张设计包原图对照，以及 8.1.4 基线和 8.1.5 的原始全页、区块与交互截图。[实拍索引](../../tmp/facereader-8.1.5/evidence-index.html)
- 真实 Algolia SDK 和 InstantSearch 用本地构建的正式记录模拟成功、空结果、迟到响应、失败重试和图片错误。专项检查桌面和触控窄视口的收起、焦点与滚动，软键盘以 390×420 缩短可视区模拟。实际生产索引只读查询返回原有 `teaser` 和永久链接。候选索引在 119 条原有记录中为 118 条增补派生图字段。[交互报告](../../tmp/facereader-8.1.5/interaction/report.json) · [生产索引凭据](../../tmp/facereader-8.1.5/production-index.json)
- 真实站点的阅读主题为 Sunrise。V4 附带的深色图作为层级参考。中英文字体和三档字号在桌面与手机共核对 30 组，标题最低对比度为 4.86∶1。Chromium 实际使用 Noto Serif SC、Noto Sans SC、KaiTi、Georgia、Arial，英文样本内的汉字使用相应回退字体。专题通过相当于桌面 200% 缩放的 720px 重排检查。[交互报告](../../tmp/facereader-8.1.5/interaction/report.json)
- `site:check` 和 `site:browser` 通过。比对 259 条产出路由、99 条重定向、121 篇正文与锚点、119 组相关推荐、77 个浮动专题、266 张原图、140 个站点地图 URL、16 个研究案例链接和三份正式研究数据。原 SEO、RSS 和搜索字段通过保全核对。两篇旧资源的 `article:published_time` 延续以构建时间生成的历史行为，并单独记录。[浏览器回归](../../tmp/facereader-8.1.5/browser.log) · [保全报告](../../tmp/facereader-8.1.5/preservation.json)

历史「企业评析总表」在两个版本、两种尺寸都复现内嵌 LEADERS 脚本初始化错误，脚本尝试写入该旧页面没有的比较输出节点。工具标题的字号、文字色及边框与基线一致，独立 LEADERS 页面通过现有浏览器回归。[历史页面复现](../../tmp/facereader-8.1.5/interaction/report.json) · [脚本位置](../../assets/js/leaders-scorecard.js#L1267)

生产检查为只读。图片 CDN 的缓存响应及增补后的 Algolia 索引属于后续获准发布时的验收范围。[下载实拍与测试证据](../../tmp/facereader-8.1.5/FaceReader-8.1.5-V4-acceptance.zip)
