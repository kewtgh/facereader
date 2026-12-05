# FaceReader 8.1.1 界面精修与历史设计恢复

## 实施基线

从 `ab45930` 与 `77e8e1d` 独立导出并重新构建。`ab45930` 是 8.0.0 重构前最后一个提交，包版本为 7.8.2。将其作为 About、文章专题与阅读地图的视觉参考。`77e8e1d` 是 Sunrise 色彩恢复后的 8.1.0。生产首页与指定蔚来文章直接返回 HTTP 200，线上 8.1.0 CSS 的 SHA-256 与本地 B 完全一致。候选 C 在 8.1.0 上实现界面调整。[V1 实施合同](../design/facereader-v1/CODEX-IMPLEMENTATION.md) · [8.1.0 实施记录](facereader-8.1.0-brand-restoration.md) · [生产只读证据](../../tmp/facereader-8.1.1/production-readonly.json)

## 七项调整

| 项目 | 实施结果 | 主要文件与视觉证据 |
| --- | --- | --- |
| About | 桌面左侧正文 780px、右侧目录 216px、间距 36px，目录在阅读区域内 sticky，顶部留 24px，至文章结尾随容器自然停止。恢复历史章节分隔和文章式段落，延续桌面 21px、移动 19px 的正文。1050px 及以下采用同一套可折叠目录。目录随界面语言、锚点和滚动更新，原始介绍及章节锚点保全。 | `_layouts/about.html`、`_editorial-publication.scss`、`_editorial-reading.scss`、`site-ui.js`。[桌面全页](../../tmp/facereader-8.1.1/comparisons/about-full-1440x1050.png) · [桌面滚动](../../tmp/facereader-8.1.1/comparisons/about-scroll-1440x1050.png) · [移动目录](../../tmp/facereader-8.1.1/comparisons/about-mobile-toc-390x844.png) |
| 专题、评论与相关推荐 | 蔚来文章的「制造业企业观察」恢复为封面之后、正文之前的专题模块。显示当前位置、最多四条邻近文章、完整专题入口及原有前后篇链接。文末保留评论、分类、标签、更新时间、分享和四张相关推荐。原有浮动专题和返回顶部自然可达。卡片采用等比封面与随内容伸展的标题摘要，桌面四列、平板两列、手机单列。历史上共用的真实封面继续使用原地址。 | `editorial-article.html`、`article-context.html`、`article-series-rail.html`、`single.html`、`_editorial-reading.scss`、`_custom-editorial.scss`。[三版专题位置](../../tmp/facereader-8.1.1/comparisons/nio-series-context-1440x1050.png) · [评论附近](../../tmp/facereader-8.1.1/comparisons/nio-tail-1440x1050.png) · [四张卡片](../../tmp/facereader-8.1.1/comparisons/nio-related-1440x1050.png) · [移动浮动专题](../../tmp/facereader-8.1.1/comparisons/nio-floating-390x844.png) · [返回顶部](../../tmp/facereader-8.1.1/comparisons/nio-controls-390x844.png) |
| Footer | 共享页脚按品牌与订阅、内容导航、关于与研究分为三栏。使用原始 LOGO、既有品牌简介和 Sunrise 浅底。版权、版本及技术来源置于独立底行。手机按组堆叠，现有 Feed、联系方式与有效链接直接可用。 | `_includes/footer.html`、`_footer.scss`、`_sunrise.scss`、`_config.yml`。[桌面页脚](../../tmp/facereader-8.1.1/comparisons/footer-1440x1050.png) · [移动页脚](../../tmp/facereader-8.1.1/comparisons/footer-390x844.png) · [英文页脚](../../tmp/facereader-8.1.1/comparisons/footer-en-390x844.png) |
| 阅读地图 | 使用重构前六组主题色和原先的 16% 背景混色、26% 边框混色。主题标识沿用对应历史色调和当前字号体系，较深的标识文字便于阅读。恢复板块区分，沿用两列与移动单列、精选封面、相关条目及分类入口。现有语言过滤、主题归属与去重计数继续生效。 | `_design-tokens.scss`、`_custom-editorial.scss`。[桌面六板块三版对照](../../tmp/facereader-8.1.1/comparisons/map-topics-1440x1050.png) · [移动六板块三版对照](../../tmp/facereader-8.1.1/comparisons/map-topics-390x844.png) |
| 研究中心 | 按介绍、LCER、已发表案例、数据与版本资源、企业研究工具组织页面。采用区块间距和标题字号区分层级，保留研究导航、案例分隔及图表坐标等结构线。LEADERS 与 Darwin 采用两张等权重工具卡，说明来自各工具现行元数据。既有 LCER 口径、数值、发表版本和来源锚点均经保全。 | `docs/_pages/research.html`、`_editorial-research.scss`。[研究中心全页](../../tmp/facereader-8.1.1/comparisons/research-full-1440x1050.png) · [工具区域](../../tmp/facereader-8.1.1/comparisons/research-tools-1440x1050.png) · [移动工具](../../tmp/facereader-8.1.1/comparisons/research-tools-390x844.png) |
| Header | 点击范围与加载前后几何保持稳定。键盘在导航文字周围获得 2px Sunrise 蓝色焦点提示，点击及等待状态使用文本下划线。选中路由使用原有蓝色识别。 | `_includes/masthead.html`、`_masthead.scss`。[慢速网络连续帧](../../tmp/facereader-8.1.1/header-comparisons/slow-network-1440.png) · [CPU 降速连续帧](../../tmp/facereader-8.1.1/header-comparisons/cpu-4x-1440.png) · [手机冷缓存](../../tmp/facereader-8.1.1/header-comparisons/cold-cache-390.png) |
| 首页下半部分 | 「最近更新」「关于 FaceReader」「从这里开始读」依次独立输出。保留中英文各八篇最近文章，桌面按行从左到右、从上到下按时间阅读，手机单列。关于区使用现有简介和作者入口。阅读引导复用主题网格与浅底，分别链接阅读地图、系列和研究中心。 | `index.html`、`_editorial-publication.scss`。[最近更新](../../tmp/facereader-8.1.1/comparisons/home-recent-1440x1050.png) · [关于区](../../tmp/facereader-8.1.1/comparisons/home-about-1440x1050.png) · [阅读引导](../../tmp/facereader-8.1.1/comparisons/home-guide-390x844.png) · [首页全页](../../tmp/facereader-8.1.1/comparisons/home-full-1440x1050.png) |

蔚来文章的历史评分表在 768px 视口出现 781px 的整页宽度。原因是评分表与注解各有 280px 的最小列宽，而正文列约为 543px。评分组件现在按所在栏宽决定并排或堆叠，原表、说明和链接继续显示。[修复前计算样式](../../tmp/facereader-8.1.1/overflow.log) · [评分表样式](../../_sass/minimal-mistakes/_custom-tools.scss)

## Header 复现过程

B 的桌面文章入口为 32×92px。鼠标悬停期间，`_base.scss` 的 `a:hover` 将外框宽度降为零。点击使链接持有焦点，移开指针后，旧 `%tab-focus` 通过 `a:focus` 恢复 `5px auto #243447` 和 `-2px` 外框偏移。全属性 0.2 秒过渡使外框在等待阶段逐渐显现。同一真实页面的 Chromium 计算样式与匹配规则都记录了这一过程。截图还捕捉到透明 `auto` 外框留下的白色细线，因此链接使用透明实线覆盖原生外框，键盘焦点环绘制在文字周围。

连续帧用实际鼠标或触摸输入，第一轮仅延迟链接的默认导航，以便观测离页前的焦点和悬停。随即访问所选的真实 `href`，另用原生点击执行一次完整导航作为独立核对。测试在 1440px 与 390px 上分别进行正常网络、180ms 延迟的慢速网络、4 倍 CPU 降速和禁用缓存。移动菜单在激活链接后按原行为收起。候选版的鼠标焦点外框透明，键盘焦点环围绕文字，指针点击区域尺寸保持稳定。[B 帧和 CSS 来源](../../tmp/facereader-8.1.1/header/B/report.json) · [C 帧、键盘焦点与原生导航](../../tmp/facereader-8.1.1/header/C/report.json)

## 验收与保全

- 使用真实 Chromium 156.0.8078.4，以 1440×1050、1280×900、768×1024、390×844 和 360×800 重拍基线和候选，共 105 组页面及局部对照、8 组 Header 连续帧。About、蔚来专题与阅读地图提供三版对照，新增样式提供 8.1.0 和 8.1.1 对照。重点局部包含原始构建页面与真实公开图片。
- `site:check`、浏览器全套回归、键盘导航与内容保全通过。候选 CSS gzip 为 36,822 字节，预算仍为 36,864 字节。浏览器验证包含 About 中英文目录、浮动专题和相邻文章、返回顶部、评论同意入口、搜索、语言分档归档、阅读设置、公式、研究来源与模型展示。[静态门禁](../../tmp/facereader-8.1.1/site-check.log) · [浏览器回归](../../tmp/facereader-8.1.1/browser.log)
- 对照覆盖 259 个 HTML 路由、99 个历史重定向、160 个共享版头与页脚、121 篇文章、119 处作者署名、77 个专题模块及 119 组推荐卡片。既有搜索记录、订阅条目、站点地图、canonical、hreflang、Article JSON-LD、Open Graph、分类计数和研究数据通过比较。四个公开 JSON 检测到 Git 导出与本地工作树的换行格式差异，逐文件以统一换行符比较并记录哈希。两条历史热门资料页面沿用已记录的构建时钟日期例外。[保全明细](../../tmp/facereader-8.1.1/preservation.json)

本地证据包包含逐页截图、测量值、Header 帧与 Playwright trace、原始浏览器及构建日志。生产确认限于当前站点的 GET 响应。评论服务的正式内容与统计入库仍属于生产验收范围。[完整证据 ZIP](../../tmp/facereader-8.1.1/FaceReader-8.1.1-Verification.zip)
