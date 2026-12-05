# FaceReader 8.1.0 历史色彩与品牌资产恢复

## 基线与来源

| 版本 | 构建来源 | 对照用途 |
| --- | --- | --- |
| A · 7.8.2 | `ab45930` 的完整 Git 快照 | 重构前的实际品牌、颜色、LOGO 和阅读体验 |
| B · 8.0.0 | `5e395c6` 的冻结构建产物 | Editorial & Research 的页面结构、入口和功能 |
| C · 8.1.0 | `2a3d7a8` 上完成本次恢复的本地构建 | Sunrise 配色、8.1 排版和新版组件 |

`ab45930` 是 8.0.0 重构的直接父提交。该提交的 `package.json` 记录 7.8.2，与 `470bf17` 相比只改动两篇文章，样式与品牌资产一致。本轮采用这一快照作为最后成熟的历史视觉基准。`e07a618`（7.0.1）记录了阅读与交互样式的模块化。历史源码路径以下均以 `ab45930:_sass/minimal-mistakes/` 为起点。[7.8.2 历史验收](release-7.8.2-2026-10-27.md) · [8.0.0 重构验收](facereader-v1-verification.md)

从 `_variables.scss` 的 `skins/_sunrise.scss`、`_fr-tokens.scss` 追踪到组件覆盖与 Chromium 计算值。A 的暖米色底定义在 `html`。页脚和版头的实际颜色源于组件覆盖，分别是 `#F8F6F1` 和 `#F6F3EC`。Sunrise 源文件同时定义了早期的 `#F0E0A3` 页脚和 `#FAF4DD` 版头变量。对照图以实际生效的颜色为准。[A 计算样式](../../tmp/facereader-8.1.0-brand/A/capture.json)

Git 历史确认 A 启用的是单一 Sunrise 阅读配色。早期提交 `55c2359`、`f00ab7a` 使用 `default` 构建皮肤，`8cc38f5`、`b9ce0ba` 使用 Sunrise。仓库也保留上游深色等皮肤源文件。A 的构建入口、阅读脚本、偏好存储及 Git 历史均未发现读者可切换的深色、护眼或其他已发布阅读主题。代码高亮的深底属于 Sunrise 内的代码样式。C 保留已有字号、字体和跨文章保存设置。

## 品牌色彩映射

色值是历史 Sass 定义或按原混色规则得到的 8 位 sRGB。A 的具体组件实际值和 B、C 都可在计算样式中追溯。C 由 `_design-tokens.scss` 提供语义值，现有皮肤和 `_fr-tokens.scss` 转发给旧组件。新版归档、研究、专题、导航、搜索和表单使用同一来源。色彩迁移沿用当前的组件结构、断点、图表语义及交互状态。[A／B／C 实测色值](../../tmp/facereader-8.1.0-brand/color-map.json) · [现行 Design Tokens](../../_sass/minimal-mistakes/_design-tokens.scss)

| 用途 | A 的定义或实测 | C 对应值 | A 的源码来源 |
| --- | --- | --- | --- |
| 品牌主色、深墨色、品牌金 | `#243447`、`#1E2329`、`#B86B1B` | 原值。品牌金用于强调色和既有混色规则 | `skins/_sunrise.scss` |
| 次级暖色、暖色文字 | `#A8642A`、`#8A4C10` | 分隔装饰与文字分别沿用对应值。脚注列表序号采用 `#8A4C10` | `_fr-tokens.scss` |
| 页面、内容与版头 | `#F6F3EC`。常规文章与封面周边透出同一纸色 | `#F6F3EC`，文章独立设作用域 | `skins/_sunrise.scss`、`_custom-core.scss` |
| 卡片、托盘与弹层 | 卡片 `#FEFEFD`，面板为 45% 白，边框为 8% 标题色 | 卡片 `#FEFEFD`，一般工具面板同一白色叠加，阅读目录和偏好使用纸色合成值 `#FAF8F5` | `_fr-tokens.scss`、`_custom-tools.scss` |
| 正文、标题、辅助字 | `#262626`、`#223042`、`#64615C`／`#646B74` | 原值。头部署名、图注、页脚和研究注释沿用各自语义色 | `skins/_sunrise.scss`、`_fr-tokens.scss`、`_custom-reading.scss` |
| 正文链接、悬停、已访问 | `#49423C`、`#75522F`、`#86582A` | 原值与正文下划线。专题、目录、脚注、焦点沿用历史操作蓝 `#2F5F9F` | `skins/_sunrise.scss`、`_custom-reading.scss` |
| 导航与语言选择 | 常规导航 `#262626`。选中底 `#E2E9F2`、字 `#2D5589` | `#262626`，导航选中项和下划线 `#2F5F9F`，语言状态沿用原色对。悬停文字 `#8A4C10` | `_custom-core.scss`、`_custom-interface.scss` |
| 主操作与按钮 | `#2F5F9F`、白色前景，悬停将蓝色亮度减 8 个百分点。A 首页旧封面主按钮实际为白底 | C 首页主按钮采用历史操作色 `#2F5F9F`、`#FFFFFF`，统一主操作和分页选中样式 | `_fr-tokens.scss`、`_custom-editorial.scss` |
| 页脚、普通分隔 | 底 `#F8F6F1`、字 `#64615C`、线 `#CAC7C2`，页脚链接悬停 `#2F5F9F` | 原值。卡片边缘沿用 `#BCB9B4` | `_footer.scss`、`skins/_sunrise.scss`、`_fr-tokens.scss` |
| 搜索、筛选、表单 | 搜索沿用纸色和控件边界。历史来源包括面板 `#FEFEFD`、辅助字 `#646B74` 和 55% 黑色遮罩 | 纸色容器、近白输入框，`#646B74` 控件边界、`#2F5F9F` 焦点、`#FFF3C4` 命中高亮 | `_fr-tokens.scss`、`_custom-core.scss`、`_custom-interface.scss`、`_search.scss` |
| 研究比较 | A 的 LCER 公开专题与研究原表。比较图于 8.0 新增 | 首条 `#243447`、第二条 `#2F5F9F`，图面板 `#FEFEFD`，使用公开文章既有数据 | `skins/_sunrise.scss`、`_fr-tokens.scss`、日本篇已发表原表 |

## Sunrise 阅读 Design Tokens

文章启用 `--fr-reading-background`、`--fr-reading-text`、`--fr-reading-heading`、`--fr-reading-muted`、`--fr-reading-rule`、`--fr-reading-action`、`--fr-reading-selected`、`--fr-reading-panel` 和 `--fr-reading-note`。界面字号和正文偏好独立。表格、脚注、公式、代码、图片、评论与继续阅读均保留原有布局和内容入口。

| 组件 | 历史来源与值 | 候选呈现 |
| --- | --- | --- |
| 纸色、正文、标题、辅助字 | Sunrise 页面 `#F6F3EC`，正文 `#262626`，标题 `#223042`，辅助层 `#646B74` | 通过文章作用域应用。宋体和黑体、三档字号使用同样的色对 |
| 正文强调与行内链接 | `_custom-interface.scss` 的粗体 `#74420F`、斜体 `#2F6F68`，Sunrise 的棕灰链接 | 原值，继承锚点、下划线及状态处理 |
| 引用 | `_custom-reading.scss` 定义浅灰绿 `#EAEDEA`、文字 `#2F4352`、左线 `#4E433E` | 原色，沿用新版段落间距与引用轮廓 |
| 目录、进度、浮动按钮 | 目录链接 `#2F5F9F`，选中 `#E2E9F2`。`_custom-tools.scss` 为按钮设 `rgba(34,48,66,.88)` 与白图标 | 原色。面板使用历史白色叠加纸色的 `#FAF8F5`，浮动按钮闲置不透明度 `.60` |
| 表格 | `_custom-reading.scss` 近白 `#FFFFFE`、浅金表头 `#FFF3C4`、表头字 `#223042`、表边 `#B8B5B0`、行线 `#BCB9B4` | 原值。隔行 `rgba(34,48,66,.03)`，悬停 `rgba(255,210,90,.22)`，表头线 `rgba(138,104,60,.20)` |
| 脚注、研究摘要 | `_custom-reading.scss` 的脚注底 `#F5F0E6`、灰字 `#646B74`、预览底 `#ECEFF2`。蓝色标记叠加 `.08`，边缘 `.24` | 沿用原值。脚注列表序号用历史深暖色 `#8A4C10`，原 `#A8642A` 留用于装饰。摘要复用脚注底色 |
| 行内代码、代码块 | `_custom-tools.scss` 定义 `#EDEEEB`／`#254B61`、`#0F172A`／`#E5E7EB`。`skins/_sunrise.scss` 的 Rouge 关键字 `#B294BB`、字符串 `#B5BD68` | 同组色值。公式使用正文色与当前纸色，超宽表格和公式保留区域滚动 |
| 通知与状态框 | `_notices.scss` 以页面底色 75% 与状态色混合。普通、主要、信息、警告、成功、错误的实际底色依次为 `#E8E6E2`、`#C2C3C3`、`#C7DDE0`、`#EED6B2`、`#C8E0C1`、`#F4CEC8`，字 `#262626` | 底色和状态语义沿用原值。链接采用历史正文链接 `#49423C`，悬停用 `#262626`。各状态及 A／B／C 色对见对比度报告 |
| 图片、评论、相关文章与专题 | A 使用纸色和既有细线、操作色 | 透明的封面周边与继续阅读区呈现文章纸色，评论及专题分隔 `#CAC7C2`，原有评论提供方保留自己的呈现方式 |

### 实测排版

日本篇以 Chromium 1440×1050 与 390×844 测量，正文字重为 400。B、C 使用相同内容和语种。A 长文桌面较宽、偏紧，移动正文字号较小。C 保存 8.1 的版式，并将新表格、标题和目录字号与 Sunrise 结合。[B 完整计算样式](../../tmp/facereader-8.1.0-brand/B/capture.json) · [C 完整计算样式](../../tmp/facereader-8.1.0-brand/C/capture.json)

| 项目 | A 桌面／移动 | B 桌面／移动 | C 桌面／移动 |
| --- | --- | --- | --- |
| 中文正文 | 22／16px | 18／17px | 21／19px |
| 中文正文行高 | 37.4／27.2px | 36.9／33.66px | 38.85／35.15px（1.85） |
| 正文内容宽度 | 820／350px | 720／354px | 780／354px |
| 桌面目录与正文布局 | 288px，位于正文右侧 | 170px，左侧间距 30px | 200px，左侧间距 40px |
| 共享页面边距（390px） | 20px | 18px | 18px |
| 头部署名、阅读目录、表格字号 | 见 A 各组件样式 | 12／12px、12／13px、13／13px | 14／13px、15／15px、16／15px |

C 桌面三档为 21／23／26px，手机三档为 19／21／24px。中英文切换文章后继承设置，恢复默认清除 `facereader.readingPreferences.v1`。Chromium 原生 150% 与 200% 形成 960px 和 720px 的 CSS 视口，英文带表格长文与中文含公式长文均通过对应版式、字色、行高和宽度检查。字号任务原有系统字体回退证据与页面级基线在 8.1 验收记录中。[阅读设置与缩放](../../tmp/facereader-8.1.0-brand/native-reading/report.json) · [8.1 排版与系统字体](release-8.1.0-2026-12-06.md#chromium-排版实测)

## LOGO 和图标清单

| 资产 | 审计及实施 |
| --- | --- |
| `assets/img/logo-facereader.png`（500×300） | A 的 `site.logo`。C 复用同一文件，版头 72px、紧凑与移动 52px、页脚 56px、搜索 50px 并等比显示。移动导航复用版头标识。相邻的品牌文字或搜索标题提供可访问名称。 |
| 原图色彩与完整性 | SHA-256 `C11231B08B8A95AD2C3A5650FB856F5AF63AEFF9F767FFA1E366A620008666FE`。原始像素包含米色 `#EBEAD6`、`#EBEBD6`，金色 `#E6B100`、`#E6B000`，深线 `#2B322F`。品牌图与 CSS 各自沿用真实历史资产。 |
| `logo-facereader-350x250.png`、`logo-witbacon.png` | 备选尺寸及另一品牌现有标识，各自保留原文件。未找到另行启用的桌面与移动标识或专用暗底 FaceReader 标识。 |
| `assets/img/favicon.png`（32×32） | A 与 C 使用同一已启用的品牌图标及既有 head 引用。SHA-256 `184CA2396C0B4EA8D1403BD02BB85B89D1FD7E9AC2FD446F995F45CC38403E0C`。其他 ICO 和 PNG 尺寸列于清单。 |
| `assets/img/page-header-og-image.png`（1600×800） | A 与 C 的默认 OG 图片一致，且保全门禁包括既有页面级 OG 覆盖。SHA-256 `7D57AF384006530B5EBCD93FE87590D9A4F0D3264698772F961039B01C02ACD0`。 |
| `site-logo.png`、11 个 Apple Touch PNG | A 存在上游示例图案，未找到历史正式 Apple Touch 品牌图标。总览中展示原始 LOGO 等比置于 `#EBEAD6` 方形底的预览，供作者决定是否提供专用图标。候选没有引入预览资源。 |

21 项历史图片的路径、像素尺寸、SHA-256 与资产来源已记录。候选版头在 768px 英文模式出现过 LOGO 与导航重叠，现通过 761–860px 区间的列宽与链接间距修正，沿用 16px 主导航和原有菜单断点。[完整资产清单](../../tmp/facereader-8.1.0-brand/assets.json) · [768px 英文对照](../../tmp/facereader-8.1.0-brand/comparisons/japan-en-768x1024.png) · [搜索 LOGO](../../tmp/facereader-8.1.0-brand/comparisons/home-1440x1050-search.png)

## 对比度、回归与内容保全

42 项对比度检查通过。依据 Chromium 实际颜色与透明度，按文字 4.5∶1、必要非文字控件及图形 3∶1 的阈值检查。对比度报告按角色记录 A、B、C 和前后色对，包含桌面与移动的导航、正文、引用、目录、表格、脚注、搜索、控件、图表及代码。代码与通知框使用计算样式探针，样例仅存在于本地测试 DOM。LOGO 使用正式图片原色。键盘回归覆盖移动菜单、搜索、目录、脚注和专题浮层的焦点、退出与焦点返回。[WCAG 2.2 文字对比度](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [WCAG 2.2 非文字对比度](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) · [实测结果](../../tmp/facereader-8.1.0-brand/contrast.json)

| 调整 | 前后结果 |
| --- | --- |
| 暖色脚注列表序号 | A `#A8642A`／`#F5F0E6` 为 4.09∶1。C 使用同系既有深暖色 `#8A4C10`，达到 5.92∶1。 |
| 浮动阅读工具闲置时的图标 | A 不透明度 `.55` 为 2.90∶1。C `.60` 为 3.26∶1。 |
| 搜索与归档输入边界 | B 归档边界 `#D9DCD2` 为 1.29∶1。C 采用历史辅助色 `#646B74`，达到 4.86∶1。搜索键盘焦点蓝 `#2F5F9F` 达到 5.82∶1。 |
| 历史通知框中的链接 | 旧英文入口 `/en/` 使用默认通知框。A 普通通知的 `#AAADB0` 链接对底色为 1.81∶1。C 改用既有 `#49423C` 达到 7.92∶1，六种通知框的链接均达到 4.5∶1。 |
| 关键阅读色对 | 正文 13.66∶1，正文标题 12.07∶1，引用 8.70∶1，表头 12.02∶1，脚注正文 4.74∶1。研究图两条数据达 10.36∶1 与 5.27∶1，保留直接数据标注。 |

`site:check`、真实 Chromium 回归与产物保全门禁通过。候选 CSS gzip 为 36,562 字节，沿用 36,864 字节预算和既有测试条件。门禁对照本次补充工作前的 8.1.0 归档产物，覆盖 259 个 HTML 路由、99 条历史重定向、160 处共享版头和页脚、121 篇正文与标题、119 处头部署名、119 条搜索记录、266 项图片、3 个研究数据文件及 140 个站点地图 URL。三份 Atom 条目、canonical、hreflang、作者信息、Article JSON-LD、Open Graph 和 Favicon 均核对通过。两条历史资料页的构建时间戳例外记录在报告内。[静态门禁](../../tmp/facereader-8.1.0-brand/site-check.log) · [Chromium 回归](../../tmp/facereader-8.1.0-brand/browser.log) · [内容保全](../../tmp/facereader-8.1.0-brand/preservation.json)

研究中心的日本案例图沿用日本篇已发表原表中的东京 23.8% 与名古屋 21.2%。回归验证来源入口、原表内容与数据一致性。文末保持作者模块已移除，继续阅读、专题、文章收藏、评论及独立 About 从共享模板正常输出。

本轮直接读取生产 `/`、`/index.html` 与版本化样式。三个请求均为 HTTP 200，首页仍报告 `v8.0.0`，canonical 一致，生产 CSS 的 SHA-256 与 B 完全相同。真实 Algolia、评论与统计的证据及限制沿用 8.1 生产专项。本地候选回放公开资源验证外部依赖，生产索引与访问统计没有收到测试写入。[本轮只读复核](../../tmp/facereader-8.1.0-brand/production-readonly.json) · [生产首页](https://facereader.witbacon.com/) · [8.1 生产专项](release-8.1.0-2026-12-06.md#生产专项)

## 三版本证据与作者确认

A、B、C 使用真实 Chromium 156.0.8078.4，按 1440×1050、1280×900、768×1024、390×844、360×800 对照。每版 64 张首屏附对应的全页、文章细部和交互状态，共 93 组三联图。A 的研究频道证据使用当时的 LCER 专题入口 `/series/lcer/`，B 与 C 使用研究中心 `/research/`。各版日本篇正文和原表使用同一路由。同语言用同一设备尺寸和默认阅读设置。搜索和外部图片、Font Awesome 使用已取证的公开资源本地回放。真实索引调用在上一轮生产专项的独立证据中。

| 证据 | 路径 |
| --- | --- |
| 品牌与视觉总览 | [Color System & Brand Identity](../../tmp/facereader-8.1.0-brand/Color-System-and-Brand-Identity.png) |
| 首页、归档、专题 | [首页首屏](../../tmp/facereader-8.1.0-brand/comparisons/home-1440x1050.png) · [首页完整页](../../tmp/facereader-8.1.0-brand/comparisons/home-1440x1050-full.png) · [归档](../../tmp/facereader-8.1.0-brand/comparisons/archive-1440x1050.png) · [专题总览](../../tmp/facereader-8.1.0-brand/comparisons/topics-1440x1050.png) |
| 研究、About、长文 | [研究入口](../../tmp/facereader-8.1.0-brand/comparisons/research-1440x1050.png) · [About](../../tmp/facereader-8.1.0-brand/comparisons/about-1440x1050.png) · [普通长文](../../tmp/facereader-8.1.0-brand/comparisons/essay-1440x1050-body.png) · [LCER 原表](../../tmp/facereader-8.1.0-brand/comparisons/japan-1440x1050-table.png) |
| 移动端 | [首页完整页](../../tmp/facereader-8.1.0-brand/comparisons/home-390x844-full.png) · [英文研究文章](../../tmp/facereader-8.1.0-brand/comparisons/japan-en-390x844-body.png) · [文章目录](../../tmp/facereader-8.1.0-brand/comparisons/article-mobile-toc.png) · [脚注浮层](../../tmp/facereader-8.1.0-brand/comparisons/article-mobile-footnote.png) |
| 候选交互与完整证据 | [移动阅读设置](../../tmp/facereader-8.1.0-brand/C/article-mobile-preferences.png) · [200% 原生缩放](../../tmp/facereader-8.1.0-brand/native-reading/chinese-formulas-zoom-200.png) · [证据 ZIP](../../tmp/facereader-8.1.0-brand/FaceReader-8.1.0-Brand-Verification.zip) |

- 由作者确认 Sunrise 视觉结果以及原始 LOGO 在新版三处位置的呈现。缺少历史正式 Apple Touch 资产，方形预览待确认。
- 正式中文副标题、英文定位、标签的语义别名及独立研究方法的正式资料继续以内容治理记录为确认边界。[作者确认事项](facereader-8.1.0-content-governance.md)
- 真实评论内容仍需在提供方可达的网络上验证。生产统计入库及报表需要单独渠道，先前只读检查确认脚本请求意图。[生产依赖证据](release-8.1.0-2026-12-06.md#生产专项)

本轮交付为供作者审阅的本地候选。前后快照按项目锁定的 Ruby 4.0.9、Bundler 4.0.23、Node 24.22.1、npm 12.2.1 与依赖构建，使用本地占位搜索键。
