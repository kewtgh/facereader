# FaceReader · Editorial & Research — 视觉重构原型 V1

这是一份 **设计与实施交接包**，不是现有生产站点的源码，也不是可直接覆盖上线的应用。目标是为 FaceReader 的重构提供高保真视觉基准与可复用的 HTML/CSS 组件，减少 Codex 对文字描述的自由解释。

## 使用方式

1. 解压完整压缩包，保留各文件的相对路径。
2. 用浏览器打开 `index.html`，即可查看首页；其他页面通过顶部导航访问。若需要通过本地 HTTP 访问，可在该目录运行 `python -m http.server 8080`，然后在浏览器打开 `http://localhost:8080/`。
3. 查看 `previews/overview.png` 和各页面的完整截图，确认视觉方向。
4. 将整个目录作为设计参考提供给 Codex，要求它先阅读 `CODEX-IMPLEMENTATION.md`，再阅读 `assets/style.css` 与对应 HTML 模板。不要将原型直接部署到生产环境。

## 文件清单

| 原型文件 | 页面角色 | 对应截图 |
|---|---|---|
| index.html | 编辑出版式首页 | previews/index-desktop.png, index-mobile.png |
| research.html | LCER 研究中心 | previews/research-desktop.png, research-mobile.png |
| topics.html | 专题、思想索引、阅读地图 | previews/topics-desktop.png |
| article.html | 研究长文阅读模板 | previews/article-desktop.png, article-mobile.png |
| archive.html | 文章归档、筛选、搜索 | previews/archive-desktop.png |
| about.html | 关于、研究规范 | previews/about-desktop.png |
| assets/style.css | 统一设计变量、组件和断点 | 所有页面共用 |
| assets/site.js | 原型交互（本地搜索、筛选、移动菜单、阅读进度） | 非生产数据接入 |
| assets/*.svg | 原创抽象占位插画 | 正式上线优先沿用原文章封面 |
| previews/overview.png | 全套视觉总览 | 桌面 1440px，移动 390px |
| CODEX-IMPLEMENTATION.md | Codex 实施合同与验收要求 | 执行重构前必读 |

## 边界与验证结果

- 所有图表样本 A–E 都是虚构数据，仅用来说明组件布局，不代表国家研究结果。文案、摘要、列表条目和专题描述均属于设计示例，不能当成已发表文章或真实研究结论。
- 国家档案、专题及部分文章链接目前指向演示模板。正式实施必须替换为真实内容实体与正确路由，不能照搬演示链接。语言标记只示意位置，尚未实现英文内容。订阅、收藏、研究下载及模型计算器等依赖真实服务或数据的功能未在本原型中实现。
- 这套设计决定了默认浅色主题、字体、布局与信息架构，但没有替用户作出永久品牌变更、旧功能删除、内容迁移或正式研究口径决策。
- 已通过 Chromium 渲染 6 个桌面页面和 3 个移动页面，检查指定宽度无全局横向溢出。验证了本地搜索、分类筛选、无结果状态、移动菜单和文章目录。受当前环境的浏览器导航限制，渲染测试采用内联同一套 CSS/JS/SVG 内容，没有进行真实生产页面、完整路由、SEO、性能或后端集成测试。
- 字体使用系统可用的思源/Noto 系列及宋体、黑体回退；未打包字体文件。最终字体取决于生产端的字体加载策略和访问设备。
