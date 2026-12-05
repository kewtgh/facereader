# FaceReader 8.1.0 本地验收与生产审计

8.0.0 的比较基线来自提交 `5e395c6` 的独立构建。生产首页与 `/index.html` 实际返回 `v8.0.0`，线上 8.0.0 样式文件与本地基线 SHA-256 相同。V1 原型用于核对纸色、墨绿、组件形态与视口，历史报告用于保留之前的实施记录。[V1 设计合同](../design/facereader-v1/CODEX-IMPLEMENTATION.md) · [8.0.0 验收报告](facereader-v1-verification.md)

## 问题与修复

| 发现 | 8.1.0 实施 |
| --- | --- |
| 长文、目录、表格和元数据字号偏小。英语旧样式在桌面将正文覆盖为 20px、1.68 行高 | 统一字号、行高和阅读宽度 token。清理旧英语正文覆盖，拓宽正文、目录和间距，窄屏采用折叠目录和表格独立滚动。 |
| 深色封面英雄区、旧归档、条款和 404 的标题样式来源各异 | 频道复用同一标题字号。LEADERS、Darwin 和历史首页的深色封面沿用高对比度标题颜色，功能组件继续使用共享版头和页脚。 |
| 阅读字号与字体只能跟随主题默认 | 在文章工具栏中提供标准、舒适、大字及宋体、黑体。首选项跨文章保存。恢复默认会清除保存值。目录、表格、注释和界面字号各自使用独立样式。 |
| 中文文章的可见日期使用英文月份，英文文章会出现中文稍后阅读和评论按钮 | 日期按文章语言呈现，保留原 `datetime`、SEO 日期及发表记录。阅读工具、收藏、专题和评论按文章语言呈现，页面界面语言可独立切换。 |
| 界面语言较晚应用，隐藏语言内容和 About 目录链接可能不同步 | 在浏览器首次应用样式时读取语言偏好，匹配后显示本地化块。隐藏语言块同时从焦点与可访问树移除。About 目录保留原锚点，无脚本可阅读中英文自述和分类条目的正文链接。 |
| 主题统计与分类归属可能重复同一 URL，归档和研究频道缺少清晰空状态 | 阅读地图与归档共用文章归属和去重口径。分类保持逐字统计，研究频道按语言报告已发表案例数并按现有数据处理空状态。[计数与标签映射](facereader-8.1.0-content-governance.md) |
| 自动 excerpt 以及正文开头重复的提要会在文章头部重现 | 长文头部优先使用真实副标题或独立作者提要，文章列表、搜索、摘要和 Atom 保持原有内容实体。日本篇的研究摘要与比较证据单独呈现。 |
| 文末作者卡带来额外分隔线和空白 | 从共享文末模板移除模块及专用样式和文案。压紧专题导航与评论区的分隔。文章头部署名、作者元数据、继续阅读、独立 About 入口均经核对。 |
| Disqus 加载脚本成功时，评论框仍可能缺失。统计脚本的连接延迟影响整页加载事件 | 评论框出现后完成加载状态，错误或超时提供重试。访问统计在页面加载后启动，沿用现有隐私信号与页面路径处理。主脚本也使用版本缓存键。 |
| 研究中心的说明、案例数量和发表版本的入口距离较远 | 缩短重复介绍，按语种呈现案例数，在版本区提供原表直达，保留现有公开来源与限制。 |

## Chromium 排版实测

数值来自浏览器计算样式。桌面标准以 1440×1050、移动以 390×844 测量，补测 1280×900、768×1024、360×800。正文默认字重 400，主要标题 700。中文和英文标准阅读均使用同一宋体堆栈，导航、日期、表格和研究注释使用黑体堆栈。字号与行高单位为像素。[8.0.0 计算样式](../../tmp/facereader-8.1.0/baseline/capture.json) · [8.1.0 计算样式](../../tmp/facereader-8.1.0/candidate/capture.json)

| 元素 | 8.0.0 桌面 / 移动 | 8.1.0 桌面 / 移动 |
| --- | --- | --- |
| 中文长文正文字号 | 18 / 17 | 21 / 19 |
| 中文长文行高 | 36.9 / 33.66 | 38.85 / 35.15 |
| 英文长文正文及行高 | 20、33.6 / 17、28.56 | 21、38.85 / 19、35.15 |
| 首页标题 | 43 / 32 | 54 / 35 |
| 文章主标题 | 44 / 30 | 46 / 31 |
| 频道标题 | 43 / 32，部分历史页约 23 / 21 | 44 / 32 |
| 正文 H2、H3 | 28、22 / 24、20 | 30、24 / 26、22 |
| 归档列表标题 | 21 / 18 | 24 / 21 |
| 选文摘要 | 13 / 13 | 17 / 16 |
| 主导航 | 14 / 14 | 16 / 16 |
| 目录 | 12 / 13 | 15 / 15 |
| 表格、研究摘要 | 13、15 / 13、14 | 16、16 / 15、15 |
| 文章日期 | 12 / 12 | 14 / 13 |
| 正文宽度 | 720 / 354 | 780 / 354 |
| 桌面目录与正文间距 | 170 宽、30 间距 | 200 宽、40 间距 |

768px 紧凑视口共享页面内宽，目录和正文随容器收缩。360px 移动页仍留 18px 两侧内边距。紧凑首页标题随宽度过渡，首页最近更新保留 22px 的桌面小型列表层级，手机使用 21px。三档阅读字号桌面为 21／23／26，手机为 19／21／24。对照保留渲染字体和 CSS 字体堆栈。Windows 的系统回退验证通过 Chrome DevTools 记录 SimSun、Microsoft YaHei。150% 与 200% 使用浏览器原生缩放，分别形成 960 与 720 CSS 像素的视口。[桌面正文](../../tmp/facereader-8.1.0/comparisons/research-article-1440x1050-body.png) · [移动英文正文](../../tmp/facereader-8.1.0/comparisons/research-en-390x844-body.png) · [200% 原生缩放](../../tmp/facereader-8.1.0/candidate/screenshots/english-research-zoom-200.png)

## 对照与回归证据

真实 Chromium 156.0.8078.4 截取五种视口。26 个重点入口全部覆盖，其余 20 个公开频道及分页补齐桌面与移动，共 170 组首屏及 22 组正文和文末对照。每端同时核对普通文章、有嵌入内容而无封面的文章、中英文研究长文、历史文章和公式文。文末对齐评论区域比较作者模块移除前后的内容与间距。离线截图中嵌入的视频保留原播放器框，浏览器验证会阻断外部视频播放请求。[1440×1050](../../tmp/facereader-8.1.0/comparisons/overview-1440x1050.png) · [1280×900](../../tmp/facereader-8.1.0/comparisons/overview-1280x900.png) · [768×1024](../../tmp/facereader-8.1.0/comparisons/overview-768x1024.png) · [390×844](../../tmp/facereader-8.1.0/comparisons/overview-390x844.png) · [360×800](../../tmp/facereader-8.1.0/comparisons/overview-360x800.png)

| 专项 | 证据 |
| --- | --- |
| 文末作者模块 | [桌面普通文章](../../tmp/facereader-8.1.0/comparisons/article-1440x1050-tail.png) · [移动英文研究文章](../../tmp/facereader-8.1.0/comparisons/research-en-390x844-tail.png) · [移动历史文章](../../tmp/facereader-8.1.0/comparisons/article-old-390x844-tail.png) |
| 阅读设置 | [手机舒适黑体](../../tmp/facereader-8.1.0/candidate/screenshots/reading-sans-comfortable-360-controls.png) · [桌面大字宋体](../../tmp/facereader-8.1.0/candidate/screenshots/reading-serif-large-1440-body.png) · [中文公式 200%](../../tmp/facereader-8.1.0/candidate/screenshots/chinese-formulas-zoom-200.png) |
| 无脚本 | [About 英文锚点](../../tmp/facereader-8.1.0/candidate/screenshots/no-js-about-english.png) · [分类正文入口](../../tmp/facereader-8.1.0/candidate/screenshots/no-js-category.png) |
| 构建与回归 | [Jekyll 构建](../../tmp/facereader-8.1.0/candidate-build.log) · [site:check](../../tmp/facereader-8.1.0/site-check.log) · [Chromium 测试](../../tmp/facereader-8.1.0/browser.log) |
| 内容保全 | [路由、正文、作者元数据、资源与搜索记录](../../tmp/facereader-8.1.0/preservation.json) · [变更清单](../../tmp/facereader-8.1.0/change-list.txt) |

比较校验 259 个 HTML 路由、99 个历史重定向、160 个共享版头及页脚、121 篇标题和正文、119 处既有头部署名、119 条私有搜索记录、266 个存量图片和 3 个研究数据文件。核对三份 Atom 的文章条目、140 个 sitemap URL、canonical、hreflang、发表日期和文章 JSON-LD。候选 CSS gzip 为 36,385 字节，沿用 36,864 字节预算。

## 生产专项

| 只读检查 | 实际结果 |
| --- | --- |
| HTML、历史路由与 SEO | Chromium 抽查的 11 个入口均返回 200 和 `v8.0.0`。九条历史入口含八个 HTTP 301 和一个历史 meta refresh。不存在的路径返回真实 HTTP 404，canonical 指向 `/404.html`。Sitemap、robots 和三份 Feed 均返回 200。[浏览器报告](../../tmp/facereader-8.1.0/production-recheck/report.json) · [canonical 与 404](../../tmp/facereader-8.1.0/production-recheck/canonical-and-404.json) |
| 搜索抓取与 CDN | 搜索结果仍可见旧首页布局的抓取摘要。直接请求 `/` 与 `/index.html` 均返回同一 canonical 和 8.0.0。CSS 响应 `max-age=14400`，线上主体样式与本地 8.0.0 字节一致。[直接读取签名](../../tmp/facereader-8.1.0/production-recheck/direct-readonly.json) · [生产首页](https://facereader.witbacon.com/) |
| Algolia | 真实 `facereader_prod` 对「东京」返回 HTTP 200 和一条日本篇命中。Chromium 使用实际搜索组件渲染结果。校验将原浏览器查询经 Playwright HTTP 发出，关闭查询分析与点击分析。首轮 XHR 传输中断可复现回退状态。[真实索引请求与响应](../../tmp/facereader-8.1.0/production-index-confirmed/report.json) · [搜索截图](../../tmp/facereader-8.1.0/production-index-confirmed/search.png) |
| Disqus 评论 | 同意前没有评论框。生产提供方脚本在审计网络连接超时，界面显示失败和重试。候选使用本地可控脚本验证错误、重试和评论框出现的状态转换。评论内容在生产端待另一网络复核。[连接与界面状态](../../tmp/facereader-8.1.0/production-recheck/report.json) |
| 访问统计 | Google Tag 脚本可加载，Chromium 记录到统计请求意图。审计拦截所有统计上报。候选验证脚本加载、查询参数剥离及隐私开关。访问统计后台入库和报表未纳入本轮只读证据。[资源与拦截记录](../../tmp/facereader-8.1.0/production-recheck/report.json) |
| 字体和控制台 | Font Awesome 的 CDN 字体、KaTeX 本地字体及主 CSS/JS 均取得 HTTP 200。记录外部连接及主动拦截产生的控制台消息。11 个生产样本没有页面 JS 未捕获异常。[生产资源和控制台](../../tmp/facereader-8.1.0/production-recheck/report.json) |

## 剩余事项

- 作者确认中文正式副标题、英文品牌与定位文案，以及 SEO、RSS 和跨站呈现范围。[品牌文案预览](facereader-8.1.0-content-governance.md)
- 作者确认标签别名、语义范围及专题归属，以及独立研究方法正文、跨国同口径复核、底稿公开范围和完整修订历史。[内容治理与研究架构](facereader-8.1.0-content-governance.md)
- 两个历史热门资料页的发表时间由 Jekyll 构建时钟生成。原始更新时间、canonical、作者和内容均已核对。生产 Disqus 需可达网络验证，Google Analytics 后台入库属于独立验收范围。[保全例外](../../tmp/facereader-8.1.0/preservation.json)

本地验收采用 Ruby 4.0.9、Bundler 4.0.23、Node 24.22.1、npm 12.2.1 和锁定的项目依赖。构建使用生产模式及本地占位搜索键。候选与生产审计的证据保存在 `tmp/facereader-8.1.0/`。

```text
bundle exec ruby -EUTF-8 -S jekyll build --strict_front_matter --destination tmp/facereader-8.1.0/candidate-site
npm run site:check
node assets/scripts/test-site-browser.mjs
node tmp/facereader-8.1.0/capture.mjs candidate
bundle exec ruby -EUTF-8 tmp/facereader-8.1.0/preserve.rb
```
