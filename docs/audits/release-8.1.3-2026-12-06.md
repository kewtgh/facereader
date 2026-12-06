# FaceReader 8.1.3 · UI Refinement V3 验收

## 实施基线

以 `345ebc9` 的 8.1.2 为基线。生产首页及版本化样式表均返回 HTTP 200，实际引用 `/assets/css/main.css?v=8.1.2`，响应内容的 SHA-256 与本地基线构建一致。核对 V3 压缩包中的 23 个文件，逐页阅读三个 HTML 原型、CSS、JavaScript、实施合同及 QA，逐张查看 12 张原始设计图。[V3 合同](../design/facereader-ui-v3/CODEX-IMPLEMENTATION.md) · [原包核对](../../tmp/facereader-8.1.3/design-integrity.json) · [生产只读检查](../../tmp/facereader-8.1.3/production-readonly.json)

## 三项实施结果

| 范围 | 实施与回归 | 主要文件及对照 |
| --- | --- | --- |
| 阅读地图 | 顶部重复板块改为带序号的页内锚点。六个主题沿用真实简介、精选文章、推荐及分类入口。分类索引使用现有文章数据，支持按名称搜索、按名称和文章数排序、分类历史锚点、真实文章列表和前进后退。空结果、重试、初始语言、键盘导航及无脚本回退纳入回归。分类范围使用站点的当前语言，实测中文 19 项、英文 2 项，由数据计算。 | [布局](../../_layouts/categories.html) · [主题组件](../../_includes/pillar-articles.html) · [分类脚本](../../assets/js/category-map.js) · [桌面对照](../../tmp/facereader-8.1.3/reference-pairs/reading-map-desktop.png) · [手机对照](../../tmp/facereader-8.1.3/reference-pairs/reading-map-mobile.png) |
| 阅读设置 | 弹窗内即时预览。应用后才更新正文和原存储键 `facereader.readingPreferences.v1`，显示保存结果。取消、关闭及 Esc 放弃草稿，恢复默认先预览再应用。关闭后焦点回到触发器。验证旧偏好继承、三档字号、刷新、跨文章、存储受限及矮屏操作。 | [弹窗](../../_includes/reading-preferences.html) · [交互](../../assets/js/reader-tools.js) · [样式](../../assets/css/reading-settings.scss) · [桌面对照](../../tmp/facereader-8.1.3/reference-pairs/reading-settings.png) · [手机对照](../../tmp/facereader-8.1.3/reference-pairs/reading-settings-mobile.png) · [保存反馈](../../tmp/facereader-8.1.3/reference-pairs/settings-saved.png) |
| 文章语言 | 标题与署名下方使用双段式组件。当前语言为带勾选和 `aria-current` 的文本，另一段按现有对译关系生成同窗链接和 `hreflang`。手机分行保留收藏、阅读列表和阅读设置的操作空间。以日本 LCER 中英篇实测双向跳转，以蔚来历史文章验证没有对译组件、仍有浮动专题入口和四张相关推荐。 | [对译组件](../../_includes/language-switcher.html) · [工具栏](../../_includes/article-context.html) · [中文](../../tmp/facereader-8.1.3/reference-pairs/article-language-desktop.png) · [英文](../../tmp/facereader-8.1.3/reference-pairs/article-language-en.png) · [手机](../../tmp/facereader-8.1.3/reference-pairs/article-language-mobile.png) |

## 视觉核对

用 Chromium `156.0.8078.4` 在 1440×1000、1280×900、768×1024、390×844、360×800 拍摄本地 8.1.2、原始 Demo 和 8.1.3 候选版。保存 12 组原始参考图并排对照、35 组三版本对照和 5 组保存反馈对照。修正旧归档样式叠加的分类行距、文章工具栏分隔和 Chromium 原生弹窗的手机宽度限制后重新拍摄。保留原站纸色、品牌深蓝、原始 LOGO、文章封面及实发文章文案，长标题和主题说明按实际长度换行。[截图索引](../../tmp/facereader-8.1.3/evidence-index.html) · [基线计算样式](../../tmp/facereader-8.1.3/baseline/computed.json) · [原型计算样式](../../tmp/facereader-8.1.3/demo/computed.json) · [候选版计算样式](../../tmp/facereader-8.1.3/candidate/computed.json)

| 项目 | 8.1.2 | 8.1.3 实测 |
| --- | --- | --- |
| 阅读地图顶部 | 六张概要卡 | 轻量锚点，1440px 时占约 69px，手机换行 |
| 主题面板和分类索引 | 两段主题内容及旧分类列表 | 主题桌面双列，手机单列。分类在五种视口依次为 4、4、3、2、2 列 |
| 设置容器 | 原工具栏内展开面板 | 桌面 640px，390px 视口为 366px，360px 为 336px。另在 360×480 验证内容可滚动且操作区保留可见 |
| 正文和三档预览 | 桌面标准 21px，手机 19px | 桌面 21／23／26px，手机 19／21／24px。保留 1.85 行高、780px 桌面版心和中文首行 2em 缩进 |

Chromium 字形记录确认宋体用 Noto Serif SC、黑体用 Noto Sans SC、楷体样本和正文用 KaiTi。英文正文沿用 Georgia 渲染拉丁字母。楷体随设备字体可用性显示，缺失时提供本地化说明。原版只有 Sunrise 阅读主题，弹窗显示该主题。浏览器回归也模拟了楷体缺失和 `localStorage` 写入受限。[字形、尺寸和交互记录](../../tmp/facereader-8.1.3/interaction/report.json)

## 门禁与保全

- `site:check` 通过。HTML 检查覆盖 259 页和 1,892 处图片引用。主 CSS gzip 为 36,771 字节，现有预算为 36,864 字节。文章页按需加载的设置样式 gzip 为 1,388 字节。[构建和门禁日志](../../tmp/facereader-8.1.3/site-check.log)
- `site:browser` 通过。覆盖出版、语言、搜索、分类、阅读列表、键盘、目录、公式、评论配置、分享及专题。另跑 V3 专项流程，覆盖实际分类文章跳转、两种语言正文、各种设置状态与五个视口的 15 个字号组合。[全站回归日志](../../tmp/facereader-8.1.3/browser.log) · [V3 专项日志](../../tmp/facereader-8.1.3/interaction.log)
- 保全对照覆盖 259 条路由、99 个重定向、160 页共享 Header 和 Footer、121 篇正文、119 份署名和相关推荐、77 个专题面板、266 个图片文件、3 份研究数据、119 条私有搜索记录、140 条 Sitemap URL 及 16 个研究案例入口。保留原有 SEO 元数据。两个历史特殊页面的动态时间字段记录了各自构建时间。[保全记录](../../tmp/facereader-8.1.3/preservation.json) · [相关推荐](../../tmp/facereader-8.1.3/candidate/1440-related.png) · [浮动专题](../../tmp/facereader-8.1.3/candidate/390-floating.png)

本地证据包包含截图、对照、浏览器日志及可复核数据，338 个文件通过 CRC 校验。生产仅执行只读检查，候选版留待作者验收。[8.1.3 验收证据 ZIP](../../tmp/facereader-8.1.3/FaceReader-8.1.3-V3-acceptance.zip)
