# FaceReader UI Refinement V4

本包用于 FaceReader 已有 Jekyll 站点的局部 UI 精修。解压后，用浏览器打开 `index.html` 即可访问四类页面；或在目录下运行 `python -m http.server 8000` 并浏览本地 `http://localhost:8000/`。搜索按钮可打开交互弹框，输入「企业」或「LCER」查看示例结果；标题层级页可切换示意暖色/深色主题和大字号。所有正式内容、链接、主题和 Logo 应从现有项目读取。

## 交付内容

- `CODEX-IMPLEMENTATION.md`：强制实施与验收合同
- `archive.html`：搜索弹框、文章归档右侧栏
- `topics.html`：双列对齐专题卡及封面缩略图
- `about.html`：三个阅读入口及正文标题层级
- `typography.html`：H2–H6 层级交互样例
- `assets/refinement.css`、`assets/refinement.js`：目标组件样式与示例交互
- `assets/base.css`：旧版原型的上下文样式，不应整体移植
- `assets/teasers/`：用户历史截图的裁切参考，不能作为正式生产资源
- `previews/`：真实 Chromium 截图，桌面、移动及局部组件
- `qa/`：验证脚本与结果

本原型的文章摘要、部分标签、链接、计数、色值和封面是用于展示的参考或示例。生产应使用真实数据和原始资产。浏览器受环境限制使用内联渲染，未完成真实页面跳转、Algolia、CDN 和 Jekyll 集成测试。不要将原型的图片体积当作生产性能结果。
