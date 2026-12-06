# FaceReader 8.1.4 · V3 补充验收

以 `bf2a602` 的 8.1.3 为实拍基线。此次补充升级了 CSS 和 JavaScript 的资源版本，便于后续发布时刷新缓存。验收和提交均在本地完成。[8.1.3 验收](release-8.1.3-2026-12-06.md) · [8.1.4 实拍索引](../../tmp/facereader-8.1.4/evidence-index.html)

| 范围 | 实施结果 | 主要文件与证据 |
| --- | --- | --- |
| 阅读地图 | 每个可见主题只在代表文章处显示一张原有缩略图，与文章标题共用一个可点击入口。其余推荐、顶部导航和全部分类继续使用文字及已有图标。桌面 96×72px，实测手机和平板窄列 64×48px。窄列中的长标题可在图下用整行宽度继续排版。 | [主题组件](../../_includes/pillar-articles.html) · [桌面六主题](../../tmp/facereader-8.1.4/comparisons/1440-zh-map-themes.png) · [手机长标题](../../tmp/facereader-8.1.4/comparisons/360-en-map-themes.png) |
| 首页编辑推荐 | 中文为一篇主推和三篇次级，覆盖社会、经典、人生与企业观察。英文为一篇主推和两篇次级。现有英文文章都归在「社会 · 机制」，三篇分别切入文明叙事、网络行为及权力制度。主推使用原封面 2∶1，次级使用紧凑的文字和摘要，850px 以下按顺序单列。固定入口指向现有专题页 `/series/`。 | [策展配置](../../_data/editorial.yml) · [桌面中文](../../tmp/facereader-8.1.4/comparisons/1440-zh-home-picks.png) · [手机英文](../../tmp/facereader-8.1.4/comparisons/390-en-home-picks.png) |
| Footer 标语 | 根据共享品牌间距与实际 LOGO 宽度计算左起点。实测桌面和平板 78px、手机 73px，标语与字标左缘差值为 0。标语字体、15px 字号、颜色、行高和起始高度保持一致。原 LOGO 和各链接列的横向位置一致。390px 的中英文及 360px 的中文标语自然多换一行，下方链接随文流下移 24.75px。 | [共享样式](../../_sass/minimal-mistakes/_footer.scss) · [桌面对照](../../tmp/facereader-8.1.4/comparisons/1440-zh-footer.png) · [手机对照](../../tmp/facereader-8.1.4/comparisons/360-zh-footer.png) |
| 阅读字体 | 中文保留宋体、黑体和本机可用的楷体，宋体、黑体支持本机 Source Han 和 Noto 两种家族名。英文提供衬线和无衬线，优先使用 Georgia、Arial。字体随文章语言分别保存，字号共用原设置。旧黑体偏好保留为中文黑体和英文无衬线，随后可以分别调整。 | [字体 CSS](../../assets/css/reading-settings.scss) · [设置逻辑](../../assets/js/reader-tools.js) · [字体渲染证据](../../tmp/facereader-8.1.4/interaction/report.json) |

轮换首页推荐时，在 `_data/editorial.yml` 的 `home_picks.zh` 或 `home_picks.en` 修改 `lead` 与 `secondary` 中的已发表文章 slug。次级按配置顺序显示，适合每两周或每月人工调整。在同一构建中，刷新首页的选文和顺序一致。「最近更新」继续展示现有列表。[配置](../../_data/editorial.yml) · [发布文章与刷新验证](../../tmp/facereader-8.1.4/interaction/report.json)

思源宋体与 Noto Serif CJK 使用同一字形设计。Chromium 在本机实测中文为 Noto Serif SC、Noto Sans SC 和 KaiTi，英文为 Georgia 和 Arial。设置样式使用本地字体和系统回退，保留现有 Sunrise 主题及中文 2em 首行缩进。[Noto 官方说明](https://github.com/notofonts/noto-docs/blob/main/docs/website/use.md#is-noto-based-on-existing-fonts) · [中文设置](../../tmp/facereader-8.1.4/interaction/360-zh-reading-settings.png) · [英文设置](../../tmp/facereader-8.1.4/interaction/360-en-reading-settings.png)

## 验收记录

- 用真实 Chromium `156.0.8078.4` 检查 1440×1000、1280×900、768×1024、390×844、360×800，共 30 组界面对照。检查缩略图源、标题换行、覆盖主题、封面比例、移动溢出和标语实际坐标。[截图索引](../../tmp/facereader-8.1.4/evidence-index.html) · [布局对照参数](../../tmp/facereader-8.1.4/layout-results.json)
- 阅读设置实测使用旧偏好启动、应用前预览、取消和重置、切换对译、跨标签页写入、三档字号、楷体缺失和浏览器存储受限。[专项验证](../../tmp/facereader-8.1.4/interaction/report.json)
- `site:check` 和 `site:browser` 通过。主 CSS gzip 为 36,769 字节，沿用 36,864 字节的预算。保全检查比对了 259 条路由、99 条重定向、121 篇正文、266 张原图、研究数据、SEO、RSS 和搜索记录。既有专题与四张文章相关推荐通过回归。[构建日志](../../tmp/facereader-8.1.4/site-check.log) · [浏览器日志](../../tmp/facereader-8.1.4/browser.log) · [保全结果](../../tmp/facereader-8.1.4/preservation.json)

[下载完整截图与测试证据](../../tmp/facereader-8.1.4/FaceReader-8.1.4-V3-acceptance.zip)
