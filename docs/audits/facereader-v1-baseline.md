# FaceReader V1 · 实施基线

基线为 `facereader-newstructure` 的 `ab45930`。设计包原样解压到 `docs/design/facereader-v1/`。已阅读合同、六个页面的 HTML、共享 CSS、原型交互、六个 SVG、九张页面截图及总览。生产构建会排除此目录。站点为 Jekyll 4.4、Liquid、Dart Sass 和静态 JavaScript，保留现有 GitHub Pages 主站、Vercel 分站和 canonical 策略。

| 设计页面 | 既有路径和实现 | 实施映射 |
| --- | --- | --- |
| 首页 | `/`，splash、六主题和双语最新八篇 | 原路由采用编辑出版布局，编辑推荐绑定已发表文章 |
| 文章归档 | `/posts/`、`/posts/page/:num/`、`/en/posts/`、`/year-archive/` | 保留分页和语言逻辑，默认保留服务端文章，增加主题和关键词筛选 |
| 专题及阅读地图 | `/series/`，九个系列详情，`/categories/` 及分类片段，`/tags/?tag=…` | 在 `/series/` 汇合专题、既有标签与阅读地图，分类与专题详情路径继续有效 |
| 关于 | `/about/`，已有双语正文及方法原则 | 简洁长文频道，保留内容和锚点 |
| 文章 | `docs/_posts/` 的原始中文和显式英文永久链接 | 在同一阅读框架内按真实元数据展示专题、研究资料和已有阅读工具 |
| 研究 | LCER 已有 `/series/lcer/` 与八组双语国家案例 | 新增 `/research/`，档案指向原论文。已核对的同文比较可展示，跨国统一版本、底稿及公开下载范围需作者确认 |
| 其他入口 | `/most_popular/`、`/reading-list/`、`/leaders-scorecard/`、`/darwin-leaders-benchmark/`、`/terms/`、历史导流和 Feed | 保留相同 URL 与功能。研究与页脚提供原工具入口 |

`ContentCatalog` 输出 119 篇可见文章及语言目录。`LanguageArchives` 先按语言过滤再分页，`series_index` 维护同语种顺序。实际语言选择使用时区、浏览器回退和本地偏好，以及文章对译链接与 hreflang。搜索为按需加载的 Algolia。收藏、稍后阅读、备份、目录、阅读进度、脚注、图片灯箱、数学、评论同意和错误重试已有实现。基线站点使用单一浅色皮肤。

基线使用生产环境形态构建到 `tmp/redesign-v1/baseline/site/`。运行了完整 `node assets/scripts/test-site-browser.mjs`，成功覆盖分页、类别和标签、双语、脚注、公式、系列、阅读列表、LEADERS、评论入口及搜索依赖异常回退。`tmp/redesign-v1/baseline-browser.log` 保存结果，`baseline/regression/` 与 `baseline/screenshots/` 保存 Chromium 证据，`baseline/capture.json` 记录路由响应和几何尺寸。浏览器外部服务请求受到阻断或模拟。构建用独立 Gemfile 适配本机 Ruby 4.0.10 与本地 gem，保留仓库锁定文件。

未确认的编辑决策包括新品牌副标题、作者正式研究规范、推荐名单、概念词典和跨站业务边界。实施以现有标题、作者说明、系列、真实封面和标签作为本地预览素材。
