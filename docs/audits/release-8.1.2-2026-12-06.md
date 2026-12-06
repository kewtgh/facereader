# FaceReader 8.1.2 界面精修与阅读验收

## 基线

以 Git 提交 732a4e0 的 8.1.1 为布局与功能基线。生产首页和版本化 CSS 均返回 HTTP 200，首页标明 v8.1.1，生产 CSS 的 SHA-256 与本地基线构建一致。只读检查时间为 2026-12-06 10:37（UTC+8）。文章样式另取重构前提交 ab45930 的独立构建。该提交的包版本为 7.8.2。[生产只读记录](../../tmp/facereader-8.1.2/production-readonly.json) · [8.1.1 验收](release-8.1.1-2026-12-06.md) · [历史品牌色记录](facereader-8.1.0-brand-restoration.md)

核对 V2 压缩包的 34 个文件，工作区文件的 SHA-256 均一致。逐页检查五个 HTML 原型、共享 CSS、QA 以及 22 张原始截图。验收截图来自 Jekyll 生产构建和原始 Demo 的真实 Chromium 渲染。[V2 实施合同](../design/facereader-ui-v2/CODEX-IMPLEMENTATION.md) · [压缩包核对](../../tmp/facereader-8.1.2/design-integrity.json) · [截图索引](../../tmp/facereader-8.1.2/evidence-index.html)

## 六项界面调整

| 范围 | 结果 | 主要文件及视觉证据 |
| --- | --- | --- |
| 首页下半部 | 六主题使用圆形线图标、辅助英文名、宋体标题、摘要和方向箭头。按 3、2、1 列响应。最近更新仍按语种和发表时间展示八篇。品牌介绍与三个阅读入口置于同一暖色容器。 | [首页](../../index.html) · [主题组件](../../_includes/editorial-topic-grid.html) · [主题对照](../../tmp/facereader-8.1.2/previews-vs-candidate/home-themes.png) · [欢迎区对照](../../tmp/facereader-8.1.2/previews-vs-candidate/home-welcome.png) |
| Header | 纸色品牌层与 Sunrise 深蓝导航带。保留原始 LOGO、真实搜索、语言选择和活动页面提示。内缩 2px 键盘焦点环和固定尺寸的点击态替代浏览器瞬态外框。手机展开为三列，语言按钮在菜单内保有 44px 触控尺寸。 | [模板](../../_includes/masthead.html) · [样式](../../_sass/minimal-mistakes/_masthead.scss) · [桌面](../../tmp/facereader-8.1.2/previews-vs-candidate/header.png) · [手机菜单](../../tmp/facereader-8.1.2/previews-vs-candidate/mobile-menu.png) |
| Footer | 使用原始 LOGO 和现有品牌说明，右侧为发现、站点信息和订阅。手机两列信息链接及独立 RSS 行。底行保留版本、版权、WitBacon、技术框架和返回顶部。 | [模板](../../_includes/footer.html) · [样式](../../_sass/minimal-mistakes/_footer.scss) · [页脚对照](../../tmp/facereader-8.1.2/previews-vs-candidate/footer.png) |
| 研究中心 | LCER 介绍、案例统计、同模型图表及研究边界共用外框。档案由实际案例和序号生成，桌面四列，较窄两列。LEADERS、Darwin 使用真实的功能摘要及入口，桌面按钮底线对齐。 | [研究页](../../docs/_pages/research.html) · [图表](../../_includes/lcer-chart.html) · [LCER 对照](../../tmp/facereader-8.1.2/previews-vs-candidate/research-lcer.png) · [工具区对照](../../tmp/facereader-8.1.2/previews-vs-candidate/research-tools.png) |
| 专题与阅读地图 | 思想索引使用一个暖色面板和真实标签链接。专题页尾、首页和阅读地图复用主题卡片。保留八个长期专题的封面、顺序及阅读地图的精选文章、分类、统计。英文界面只显示有英文文章的主题，本次为 Society · Systems。 | [专题模板](../../_includes/editorial-topics.html) · [阅读地图](../../_layouts/categories.html) · [思想索引对照](../../tmp/facereader-8.1.2/previews-vs-candidate/concepts.png) · [阅读地图对照](../../tmp/facereader-8.1.2/previews-vs-candidate/reading-map-desktop.png) |
| About | 版心扩大到 1200px，正文左置、目录右置。滚动时目录距视口顶 26px 并在页脚前停止，当前语种章节高亮。900px 以下使用折叠目录，键盘激活锚点后目录收起并把焦点交给对应章节。 | [About 布局](../../_layouts/about.html) · [目录交互](../../assets/js/site-ui.js) · [首屏](../../tmp/facereader-8.1.2/previews-vs-candidate/about-first-screen.png) · [滚动状态](../../tmp/facereader-8.1.2/previews-vs-candidate/about-sticky-toc.png) |

共享样式由 [_design-tokens.scss](../../_sass/minimal-mistakes/_design-tokens.scss) 定义。纸色 #F6F3EC、导航深蓝 #243447、标题 #223042、操作蓝 #2F5F9F 来自原站 Sunrise。版块纸面 #FAF8F4、欢迎区 #EDEAE3、浅蓝 #E9EDF0、页脚 #E9E6DF 均从原色混合。LOGO 沿用 500×300 的原始文件，页眉、页脚与搜索共用该资源。[原始 LOGO](../../assets/img/logo-facereader.png)

## 中文阅读样式补充

恢复历史 CSS 的中文正文段落首行 2em。默认桌面 21px 正文对应 42px 缩进，手机 19px 正文对应 38px 缩进。字号放大后缩进随正文等比变化，界面切成英文时中文原文仍保有缩进。英文正文、引用内段落、图片独立段落，以及原文声明的 no-indent 和 no-indent-block 沿用原意。中英文阅读偏好、目录、公式、表格、脚注、收藏、评论、浮动专题、四张相关推荐和头部署名均纳入回归或保全检查。

恢复引用浅底 #EAEDEA、文字 #2F4352、5px 左侧边线 #4E433E、1px 外边、圆角、500 字重和 1.82 行高。引用采用当前选定阅读字体。表格沿用历史圆角容器与当前可横向滚动的排版。原文及研究数据逐字节或按结构校验。[阅读样式](../../_sass/minimal-mistakes/_editorial-reading.scss) · [桌面对照](../../tmp/facereader-8.1.2/three-way/article-history-1440.png) · [手机对照](../../tmp/facereader-8.1.2/three-way/article-history-390.png) · [阅读实测](../../tmp/facereader-8.1.2/article-history/report.json)

## Chromium 实测

在 1440×1000、1280×900、768×1024、390×844、360×800 分别拍摄五页首屏、完整页及关键组件。保留 8.1.1、原始 Demo、候选版三联全页共 25 组，以及 22 张原图各自的候选版对照。实际截图保留真实封面、文章标题和作者全文，因此首页、专题、阅读地图与 About 的完整页高度随内容扩展。原型缺少 LOGO 原图的本地请求按其自带逻辑回退。三组截图均无溢出和页面 JavaScript 错误，候选版本地资源请求及图片检查通过。证据压缩包的 614 个文件通过 CRC 检查。[对照索引](../../tmp/facereader-8.1.2/evidence-index.html) · [证据压缩包](../../tmp/facereader-8.1.2/FaceReader-8.1.2-V2-acceptance.zip)

| 几何或排版 | 8.1.1 | V2 Demo | 8.1.2 |
| --- | --- | --- | --- |
| 桌面品牌层 / 导航层 | 同层 92px | 86 / 54px | 86 / 54px |
| 手机品牌层 / 闭合导航带 | 68px 品牌层 | 70 / 5px | 70 / 5px |
| 主题卡图标 / 标题 / 摘要 | 无图标 / 19 / 17px | 46 / 22 / 15px | 46 / 22 / 15px |
| 1440px 首页主题卡宽 × 首行高 | 400 × 131px | 391 × 166px | 391 × 182px，随现有摘要自然增高 |
| 1440px 欢迎区 | 两个独立区块 | 1200px，两列各 538px | 1200px，两列各 538px |
| About 宽屏正文 / 目录 / 间距 | 780 / 216 / 36px | 856 / 288 / 56px | 856 / 288 / 56px |
| About 768px 正文宽 / 字号 / 行高 | 720 / 21 / 38.85px | 724 / 20 / 37px | 724 / 20 / 37px |
| About 手机正文 / 行高 | 19 / 35.15px | 19 / 35.15px | 19 / 35.15px |
| 桌面目录吸顶位置 | 24px | 26px | 26px |
| 研究工具区列数 | 桌面 2 / 手机 1 | 桌面 2 / 手机 1 | 桌面 2 / 手机 1 |

第二轮视觉检查修正了旧 figure 规则对 LCER 绘图区的压缩，以及 About 目录继承的列表符号、链接下划线和章节装饰线。研究说明使用原有模型限制及来源，字数多于 Demo。手机展开菜单比 Demo 多一行语言按钮，以容纳原始 LOGO 并维持触控尺寸。桌面工具区保留真实产品说明，相比 Demo 文本换行略多。[计算样式](../../tmp/facereader-8.1.2/candidate/computed.json) · [组件测试](../../tmp/facereader-8.1.2/components/report.json)

Header 在桌面和手机各测正常网络、180ms 延迟的慢速网络、4 倍 CPU 降速和冷缓存。真实点击前后，文章入口维持桌面 82×54px、手机 118×44px。连续帧先延迟默认导航检测旧文档的按下与焦点状态，再执行正式 href，另外用原生点击验证实际导航。8 项前景与背景对比度通过，导航文字 11.95∶1，当前页文字 8.28∶1，两个图条 10.76∶1 与 3.36∶1。通过 Chrome 原生 200% 缩放验证了研究图、About、中英文研究长文与中文普通文章。[连续帧及追踪](../../tmp/facereader-8.1.2/header/C/report.json) · [原生缩放](../../tmp/facereader-8.1.2/zoom/report.json)

## Footer 入口迁移

| 8.1.1 入口 | 8.1.2 可达位置 |
| --- | --- |
| 首页、文章、专题、阅读地图、关于 | 共享 Header 的原路由 |
| 标签索引、热门文章、条款、中文与英文 RSS | 共享 Footer 的原路由 |
| 邮件、X、Facebook、LinkedIn | About 的 contact-author 联系区，邮件地址与配置中的外链保持原值 |
| 研究方法 | About 的 method 锚点和研究中心的估算边界 |
| LEADERS、Darwin | 研究中心企业研究工具区和原有 About 正文入口 |
| 英文文章 | 文章归档侧栏的 /en/posts/，同时保留 Header 的中英文切换 |
| 版权、技术框架、WitBacon、返回顶部 | Footer 底行及页面共享顶点 |

## 功能与内容保全

- 站点静态门禁通过。CSS 为 36,819 字节 gzip，仍使用 36,864 字节上限。清理了已替换的旧主导航、弹窗与标签控件样式，保留折叠侧栏、图片放大和活动标签索引。检查 259 个 HTML 与 1,913 张图片实例，链接、图片尺寸及加载策略均通过。[site:check](../../tmp/facereader-8.1.2/site-check.log)
- 完整 site:browser 通过。核对中英文归档、搜索依赖失败与回退、标签、分类、专题、键盘导航、阅读偏好、现场脚注、评论同意入口及企业工具。[浏览器回归](../../tmp/facereader-8.1.2/browser.log)
- 对照构建确认 259 个 HTML 路由、99 条历史重定向、121 篇正文及标题、119 处作者署名、77 个专题窗、119 组相关推荐、266 个图片文件、3 个研究数据文件、119 条搜索记录、140 个站点地图 URL。三份 RSS 的文章条目、canonical、hreflang、Open Graph、Article JSON-LD、作者和 Favicon 相同。两条历史资料页使用构建时钟生成发表时间，已记录基线及候选时间戳。[保全结果](../../tmp/facereader-8.1.2/preservation.json)
- 东京 23.8%、名古屋 21.2%、2021 基准、同一日本模型和 2026-10-26 发表版本仍链接到原表。档案保有中英文各八条真实链接、六个原锚点，首页中英文各八条最近更新，阅读地图分类和计数逐项相同。Demo、审计资料及私有内容排除于公开构建与搜索输入。
- 搜索与评论的候选版检查使用本地浏览器及测试数据。生产专项限于首页与 CSS 的只读响应取证。

## 作者验收事项

验收重点为原色深蓝导航与正式 LOGO、移动菜单语言行、以及历史引用和中文缩进恢复。研究底稿、跨国统一可比性复核和完整系列修订记录沿用待接入状态。About 联系区延续原配置中的社交服务首页，个人主页 URL 可由作者另行确认。
