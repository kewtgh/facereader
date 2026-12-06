# FaceReader UI Refinement V2

针对 8.1.1 作者反馈的六项 UI 问题的可执行 HTML/CSS 设计交接包。非生产源码，不是新网站，不替代 Jekyll 现有模板。

## 直接查看

解压后打开 `index.html`，顶部导航可以进入 `research.html`、`topics.html`、`reading-map.html`、`about.html`。建议使用 Chromium 或本地静态 HTTP 服务。五个页面共用 `assets/style.css` 和 `assets/site.js`；手机导航、About 折叠目录与目录高亮可交互。真实搜索、语言切换及文章链接必须在 Jekyll 项目里使用既有服务，Demo 中部分链接指向对应频道而非具体文章。请勿直接发布原型。

`previews/` 提供桌面 1440×1000、移动 390×844 的完整页截图、关键组件裁图和总览。`CODEX-IMPLEMENTATION.md` 是实施合同。将整个目录放入 `docs/design/facereader-ui-v2/`，让 Codex 阅读所有原型与截图，按合同迁移至共享组件，并确保 Demo 被排除于站点发布与搜索索引之外。

## 原始 LOGO 与色彩

已确认原站 `https://facereader.witbacon.com/assets/img/logo-facereader.png`。受网络下载限制，未获得文件原始字节；截图采用文字占位，绝非新 LOGO。可从你的仓库复制**真实原图**到本包 `assets/logo-facereader.png`，Demo 会在本地浏览时使用它。生产端使用现有品牌组件和原始资产，不能采用替代标志。原型蓝色是参考现行文章蓝色的近似设计色，纸色参考此前用户截图；正式使用当前已恢复的历史 Design Tokens。不要覆盖阅读主题。

首页/专题 LCER 的字样图是视觉占位，生产端保留现有原封面。About 正文、主题简介等是展示布局的示例，不能覆盖作者正式文案。国家档案和专题的 URL 由现有数据映射。研究图表只展示报告确认的日本同模型数据（东京 23.8%，名古屋 21.2%），其余跨国统一版本、公开底稿和完整修订记录待确认。

## 验证边界

使用真实 Chromium + Playwright 对五页在 1440×1000、1280×900、768×1024、390×844、360×800 做了 25 次布局检查，均无全页横向溢出或 JS pageerror。1440 下 About 实测正文 856px、TOC 288px、sticky 滚动后顶部 26px。手机菜单与 About 折叠及锚点测试通过。`qa/browser-results.json` 为实测记录，`qa/render.py` 为截图测试脚本（需要 Python、Playwright、Chromium）。环境阻止本地 HTTP 导航，故实际验证采用内联同一 HTML/CSS/JS 的浏览器渲染，未验证完整网络加载、生产第三方服务和真实跨页导航。原型不包含现行生产仓库的完整内容、全部语言版本或真实原始 LOGO。当前研究页网络读取失败，设计根据用户反馈和既有验收资料制作；本次补充的三张图片未能在文件接口中获取，未逐像素比较。请以实际仓库内容、历史色值及作者确认后的视觉结果验收。
