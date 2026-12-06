# FaceReader 8.1.7 · 正文排版 V4.2

以 `d200a06` 的 8.1.6 构建为基线。V4.2 的分离式与离线 Demo 内容核对一致，压缩包中的 12 份文件按原字节保存。本轮版本号用于刷新共享正文样式的缓存。[实施合同](../design/facereader-typography-v4.2/IMPLEMENTATION.md) · [实拍索引](../../tmp/facereader-typography-v4.2/index.html)

## 实际文章对照与调整

在汇顶科技一文的真实列表上核对了混合嵌套、长内容的悬挂缩进和第 10 项编号。在《只看一眼留言，我就知道一个人是不是生活在中国大陆》中核对连续加粗段落，在领创集团一文中核对 H4 和深层列表。英文 LCER 与 About 也使用实际页面验证。灰度截图由 Chromium 的全色盲模拟直接渲染。[手机双位编号](../../tmp/facereader-typography-v4.2/comparisons/360-double-gray.png) · [H4 与普通强调](../../tmp/facereader-typography-v4.2/comparisons/390-specimen-gray.png)

| 项目 | 候选版 |
| --- | --- |
| 加粗 | 正文字号、字体和行高照常继承，字重目标由 700 调整为 800。强调色由现有正文与暖棕色变量衍生，Sunrise 约为 `#56381b`。加粗链接继承链接色，行内代码、键帽、功能按钮和标题原有排版继续生效。 |
| 无序标记 | 一级为 1.13em 实心圆，二级为短横，三级及更深层为 0.64em 小菱形。在实际文章和三层样本的灰度渲染中比较了圆圈／方点、短横／尖括号、短横／菱形三组标记。小菱形缩小后仍清楚可辨，视觉重量低于一级圆点。作者显式设置的 `type` 继续交给浏览器渲染。 |
| 有序标记 | 继续使用品牌蓝与原生编号，改为 700 字重、`.98em` 的无衬线等宽数字。`type`、`start`、`reversed`、`li[value]` 均可正常解释。列表文字使用正文色和 400 字重，作者加粗单独应用强调样式。 |
| 间距 | 桌面顶层缩进由 `1.65em` 增至 `2.15em`，手机由 `1.4em` 增至 `1.75em`。嵌套缩进为桌面 `1.65em`、手机 `1.30em`，相邻项目按层级使用 `.48em`／`.27em` 间距。长句换行与本条文字开头对齐。 |

H2–H6 的计算样式与基线一致。H4 继续使用整行浅底和独立边距，独立加粗段落保留正文起始位置。Sunrise 下正文、加粗、H4、有序和无序标记的实测对比度分别为 13.66∶1、9.56∶1、5.42∶1、5.82∶1 和 8.21∶1。只在本地使用 Demo 的深色变量做适配测试，最小对比度为 6.76∶1。站点主 CSS gzip 仍为 36,524 字节。[共享正文样式](../../assets/css/reading-headings.scss) · [嵌套标记试验](../../tmp/facereader-typography-v4.2/comparisons/options-390-third-level.png)

## 浏览器与内容保全

- Chromium `156.0.8078.4` 覆盖 1440×1050、1280×900、768×1024、390×844、360×800，共 30 组实际页面彩色对照、15 组实际页面灰度对照，另有同文样本与原设计图对照。[截图索引](../../tmp/facereader-typography-v4.2/index.html)
- 75 组字号与字体组合、10 组双语 About 状态通过。Chromium 实际使用 Noto Serif SC Black、Noto Sans SC Black、Georgia Bold、Arial Black 及系统 KaiTi，并保存了大字实拍。已发表正文中未发现无序列表内嵌有序列表或显式倒序和编号覆盖，这些组合使用独立样本通过 Chromium 无障碍树核验。[字体与原生编号](../../tmp/facereader-typography-v4.2/interaction/report.json)
- `site:check`、`site:browser`、标题与组件样式对照、内容保全均通过。核对 259 条路由、99 条重定向、122 份正文或 About 页面及 119 条搜索记录。脚注、目录、任务列表、提示、表格和 About 入口沿用原样式。两个历史资源的构建时间元数据继续作为已知例外单列。[站点检查](../../tmp/facereader-typography-v4.2/site-check.log) · [浏览器回归](../../tmp/facereader-typography-v4.2/site-browser.log) · [样式范围](../../tmp/facereader-typography-v4.2/interaction/scope.json) · [内容保全](../../tmp/facereader-typography-v4.2/preservation.json)

[下载截图与测试证据](../../tmp/facereader-typography-v4.2/FaceReader-8.1.7-Typography-V4.2-evidence.zip)
