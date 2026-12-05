# FaceReader 8.1.0 内容治理预览

## 品牌文案

现行公开名称为「FaceReader-企业观察」和「FaceReader Enterprise Review」。版头简称、出版属性、首页标题与中英文平台简介集中在 `_config.yml` 的 `brand`。首页和 About 使用同一份平台简介。SEO 和 RSS 沿用配置中的正式站名与副标题，About 的中英文长篇自述保留原文和历史标题锚点。

| 界面位置 | 本轮使用 | 作者确认稿 |
| --- | --- | --- |
| 站点名及版头 | FaceReader · 企业观察 / Enterprise Review | FaceReader |
| 出版属性 | Independent Writing & Research | Independent Writing & Research |
| 中文副标题 | 解读人性，分析企业，洞悉社会，掌握趋势。 | 人性、结构与时代 |
| 首页定位 | 从「人」出发看企业与世界 | 从人性理解个体，从结构理解组织，从制度理解社会，从历史理解时代。 |
| 英文定位 | Reading Companies and the World Through People | Human Nature, Structures, and the Times |
| 英文介绍 | 使用现有 About 简介 | Understand individuals through human nature, organizations through structure, society through institutions, and the times through history. |

确认范围包括中英文正式站名、副标题、首页介绍，以及 SEO、Open Graph、Atom 和跨站联署中采用这些文案的范围。六个阅读主题继续服务首页、归档和阅读地图。独立 About 页面保留作者原有的写作、自述和方法说明。

## 分类、主题与标签

公开目录有 119 篇文章，其中中文 108 篇、英文 11 篇。分类按逐字名称呈现，主题计数取当前语言下的唯一文章 URL，文章可同时归入多个主题。专题按已发表正文及其排序统计，翻译是独立可阅读版本。标记为不公开的文章不计入目录。当前原始标签 783 个，其中 189 个没有分配已配置的展示组。完整映射记录每个标签的 URL、中英文文章数、既有展示分组和实际关联主题。[标签映射与覆盖审计](../../tmp/facereader-8.1.0/taxonomy.json)

| 阅读地图条目 | 中文 | 英文 | 口径 |
| --- | --- | --- | --- |
| 社会杂论 | 24 | 0 | 逐字分类 |
| Social Commentary | 0 | 9 | 英文逐字分类，包含已发表的 LCER 译文 |
| Society and Politics | 0 | 2 | 英文逐字分类，两篇为制度与政治评论 |
| 社会 · 机制 | 26 | 11 | 对归属该主题的文章按 URL 去重，英文两个分类的交集为零 |

| 原始标签 | 建议规范键或关系 | 可回溯入口 |
| --- | --- | --- |
| Russia、russia | `russia`，大小写变体 | `/tags/?tag=Russia`、`/tags/?tag=russia` |
| Cronyism、cronyism | `cronyism`，大小写变体 | 两个原查询值分别可用 |
| LCER、生命周期综合汲取率 | 建议跨语言别名，归入社会 · 机制中的 LCER 阅读入口 | 两个原标签各自保留具体文章结果 |
| Institutional Costs、制度成本 | 建议逐篇复核语义范围后建立跨语言检索别名 | 逐字标签与原文章关联 |
| Household Wealth、居民财富 | 同主题候选，核对家庭与居民统计口径 | 逐字标签与原文章关联 |
| Wealth Distribution、财富分配 | 候选跨语言别名，保留原语种主题介绍 | 逐字标签与原文章关联 |
| Social Commentary、Society and Politics | 两个可独立检索的分类，同时进入社会 · 机制 | `/categories/#social-commentary`、`/categories/#society-and-politics` |

规范键预览采用 Unicode NFKC、去除两侧空白、折叠连续空白及大小写归一。它用于发现候选冲突。当前页面继续使用原标签、现有 URL、既有分组和真实计数。作者确认映射后，可在展示层增加别名与主题入口，每项用原 URL、标签查询结果、分页和语种过滤复核。具有不同语义范围的原始标签继续独立。

## 独立研究方法页的内容架构

| 栏目 | 可引用的已发表材料 | 作者需要确认的资料 |
| --- | --- | --- |
| 定义与适用范围 | LCER 正文的家庭模型、口径说明和估算限制 | 正式通用定义、有效版本及适用边界 |
| 数据、计算与可比性 | 日本篇 2021 基准年、城市比较的发表原表及来源索引 | 其他国家的同口径工作底稿、可比性复核及参数版本 |
| 结果复核 | 日本篇的东京 23.8% 与名古屋 21.2%，附中英文原表锚点 | 下载范围、引用规则和复算材料 |
| 版本及修订 | 当前比较采用 2026-10-26 的日本篇，研究中心提供原表入口 | 独立修订历史、正式发布标识和数据复核流程 |
| 研究规范 | About 中作者已发表的写作说明 | 独立研究规范正文和作者署名方式 |

当前研究中心以同一篇日本研究作为图表证据。已发表国家和城市案例各自保留模型和版本链接。独立方法页的栏目用于作者审阅，正式正文与其入口以已确认的资料为发布依据。[研究中心原始数据](../../_data/lcer.yml)
