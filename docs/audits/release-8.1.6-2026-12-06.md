# FaceReader 8.1.6 · 正文排版 V4.1

以 `7c70ef3` 的 8.1.5 为实拍基线。V4.1 原型和三张设计图按原压缩包保留。正文继续使用中文首行缩进、英文原排版以及现有阅读宽度。版本升至 8.1.6，供站点刷新样式资源缓存。[V4.1 实施合同](../design/facereader-typography-v4.1/IMPLEMENTATION.md) · [实拍索引](../../tmp/facereader-typography-v4.1/index.html)

| 项目 | 实施结果 |
| --- | --- |
| H4 | 保留暖棕 `#8a4c10`、`1.10em`、700 字重和 1.45 行高。用主题正文背景与标题色混合出浅暖底，Sunrise 约为 `#ede6da`。内边距为 `.28em .58em`，圆角 3px，上下边距为 `1.48em`、`.65em`。长标题随正文换行。 |
| 正文加粗 | 段首、独立加粗段和列表内的 `strong`、`b` 延续当前文字环境的大小、字体和颜色。字重为 700，移除了原来为普通加粗添加的棕色与下划线。字号切换时正文和强调同步变化。链接、引用、行内代码和标记保留自身格式。 |
| 无序列表 | 一级实心圆点、二级空心圆点、三级及更深层使用方点，层级按 `ul` 和 `ol` 的混合嵌套计算。项目符号使用阅读主题的中性色。 |
| 有序列表 | 原生十进制编号使用品牌蓝、600 字重和等宽数字。浏览器继续解释 `type`、`start`、`reversed`、`li[value]` 和作者的定制样式。列表正文保留正文色。 |
| 缩进与保护范围 | 桌面顶层与嵌套列表的缩进分别为 `1.65em`、`1.55em`，600px 及以下缩为 `1.4em`、`1.35em`。采用悬挂缩进，取消普通嵌套列表的辅助竖线。TOC、脚注、任务列表、表格和提示组件沿用各自规则。 |

普通正文和组件保留各自的范围，历史组件列表规则改由同一份阅读样式表载入。站点主 CSS gzip 为 36,524 字节，沿用 36,864 字节预算。[共享正文规则](../../assets/css/reading-headings.scss) · [正文范围](../../_sass/minimal-mistakes/_reading-prose.scss) · [组件样式](../../_sass/minimal-mistakes/_legacy-prose-lists.scss)

## Chromium 验收

- `156.0.8078.4` 实拍 1440×1050、1280×900、768×1024、390×844、360×800。每种视口有一张同文样本三方对照和五张实际页面对照，覆盖中文文章、英文 LCER、中文 LCER、About 和旧版 RSS 教程。另对照设计包的三张原图。示例文字仅在验收用浏览器会话载入。[实拍索引](../../tmp/facereader-typography-v4.1/index.html)
- 五个视口通过真实阅读设置检查 75 组字号与字体组合，以及中英文 About 的 10 组页面状态。CDP 记录实际使用的系统字体，在 Chromium 无障碍树核对双位数序号、倒序字母、显式项目编号、罗马数字与自定义样式。检查长标题、混合嵌套列表和多行对齐。另核对了 120 组其他标题等级的样式，以及目录、脚注、About 入口和工具页的 12 组样式。[阅读与无障碍测试](../../tmp/facereader-typography-v4.1/interaction/report.json) · [样式范围验证](../../tmp/facereader-typography-v4.1/interaction/scope.json)
- 现有站点提供 Sunrise 一种阅读主题。该主题下 H4、加粗、无序和有序标记的实测对比度分别为 5.42∶1、13.66∶1、4.86∶1、5.82∶1。深色使用 Demo 变量在本地作主题适配模拟，四项对比度分别为 6.76∶1、11.47∶1、7.78∶1、8.23∶1。[候选 computed styles](../../tmp/facereader-typography-v4.1/candidate/computed.json) · [深色变量对照](../../tmp/facereader-typography-v4.1/comparisons/reference-dark-desktop.png)
- `site:check`、`site:browser` 和内容保全通过。比对 259 条页面路由、99 条历史重定向、122 份包含文章正文或 About 的页面，以及 119 条 Algolia 记录。标题、锚点、TOC、RSS 与原文通过核对。RSS 教程和企业评析总表的日期元数据继续使用构建时间，保全记录单列了这两处历史行为。[站点检查](../../tmp/facereader-typography-v4.1/site-check.log) · [浏览器回归](../../tmp/facereader-typography-v4.1/site-browser.log) · [内容保全](../../tmp/facereader-typography-v4.1/preservation.json)

[下载本轮截图与证据](../../tmp/facereader-typography-v4.1/FaceReader-8.1.6-Typography-V4.1-evidence.zip)
