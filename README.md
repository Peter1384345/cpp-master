# C++master · 10 仓库整合站

把 hzh 团队面向 CCF 信息学奥赛（CSP-J / CSP-S / NOIP）的 **10 个纯静态仓库**整合成一条可跑通的全链路：
**内容生产 → 知识库 / 题库 → 站点呈现 → 在线评测 → 发布验证 → 归档与资料治理**。

零框架、零构建、零依赖、无后端、无数据库，`git push` 到 GitHub Pages 即发布。

> **仓库名说明**：本地目录为 `C++master`，但 GitHub 仓库名不允许 `+`，发布时使用等价名
> **`cpp-master`**（Pages 地址形如 `https://<user>.github.io/cpp-master/`）。
> 站内所有路径均为相对路径，放在任何子路径下都能直接打开。

---

## 1. 这份整合结果包含什么

| 板块 | 内容 | 数据来源（唯一一份） |
|---|---|---|
| 整合总览 | 全链路七层、数据体检、六个入口 | 运行时实算 |
| 站点矩阵 | 12 项资产的「内嵌 / 正文已原生化 / 清单索引已整合 / 外链只读」台账 | `assets/hub.js` 台账 |
| 去重清单 | D1–D12：证据 + 处理方式 | `docs/DEDUP.md` 同源 |
| OI 路线图 | 4 阶段 × 28 专题（定位 / 验收 / 要点 / 演示代码 / 荐书）+ 赛历 + 24 项资源 + 10 条 FAQ | `roadmap/data/*.js` |
| CodeQuest | 28 天课程正文 + 每天 2 道随堂题（答案解析）+ 实战任务（视频走外链） | `data/codequest/days.js` |
| 第一轮复习 | 13 页正文 + 30 道真题单选（含解析与错因） | `data/first-round/*.js` |
| 真题索引 | 10 个文件：年份 / 类型 / 字节数 / sha256 / 源站地址（PDF 不内置） | `data/first-round/papers.js` |
| 资料库索引 | 1133 件 / 770 MB 清单，可按路径 / 扩展名 / 类别检索（文件不内置） | `data/noi/files-manifest.js` |
| 考点图谱 | 90 条可命题考点 ↔ 198 条 NOI 大纲（映射 79/90） | `round2/js/data/syllabus.js`、`syllabus-map.js`、`data/noi/syllabus.js` |
| 题库 | 75 题 × 5 测试点（共 375 点）：题面 / 样例 / 测试点 / 参考实现就地渲染 | `round2/js/data/problems-A..J.js` |
| 知识卡 | 90 张：定义 / 要点 / 复杂度 / 常见坑 / 模板 + 题目与讲义反查 | `round2/js/data/cards-A..C.js` |
| 模板库 | 66 个模板（大纲等级 / 复杂度 / 易错点） | `data/noi/templates.js` |
| 书库 | 41 本精选（官方 6 / 经典 13 / 在线 12 / 本地 10）+ 543 条全书目索引（v3.33 / 8 章），可按关键词、章节与等级过滤 | `data/noi/books.js`、`data/noi/book-index.js` |
| 赛事体系 | 8 段晋级链路 + 11 个赛历节点 + 6 条规则问答 | `data/noi/contests.js` |
| 知识库 | 73 篇 / 304,493 字符（66 篇含正文；「文集」8 章为第三方博客，站内只做出处索引：作者 / 日期 / 原文链接） | `data/kb/*.js` |
| 56 周计划 | 6 阶段 × 56 周 | `data/noi/weeks.js` |
| 每日讲义 | 19 期正文（Markdown 转静态页）+ 配套 `.cpp` 内嵌 + 考点反查 | `data/daily/index.js`、`data/daily/lessons.js` |

内嵌的成品站点：

- `round2/` —— 第二轮备考控制台（题库 / 双通道在线评测 / 算法逐步可视化 / 知识星图）
- `roadmap/` —— OI 路线图主站（S0–S3 四阶段、28 专题、赛历、FAQ）；本站另有 `#/roadmap` 原生视图
- `roadmap/codequest/` —— CodeQuest 课程站（**唯一副本**，原 `codequest-cpp` 仓库与 `cpp-oi-roadmap/codequest/` 逐字节相同）；本站另有 `#/codequest` 原生视图

> 原生化原则：能读到正文的（专题、课程、第一轮 13 页、题面、知识卡、讲义）一律进站就地渲染；
> 二进制与版权素材（`papers/` 真题 PDF、`files/` 资料实体）只做**可检索索引**并注明原因，不编造替代正文。

---

## 2. 目录结构

```
C++master/
├── index.html              整合入口（本仓库唯一新增的页面）
├── assets/hub.css          整合站样式（系统字体，无 CDN）
├── assets/hub.js           数据装配 + 17 个视图 + hash 路由
├── server.mjs              零依赖本地静态服务器（默认 8123）
├── .nojekyll               关闭 GitHub Pages 的 Jekyll 处理
├── docs/
│   └── DEDUP.md            去重清单（D1–D12，含证据）
├── tools/
│   └── verify-integration.js  跨仓库数据层、原生化正文与目录边界校验
├── round2/                 第二轮主线（index.html / js / css / tools / docs，不含 docs/legacy）
│                           内容契约见 round2/docs/CONTENT-SCHEMA.md
├── roadmap/                路线图主站（index.html / js / css / data / codequest / server.mjs）
└── data/
    ├── noi/                syllabus.js(198) weeks.js(56) templates.js(66) files-manifest.js(1133)
    │                       books.js(41) book-index.js(543/8 章) contests.js(LADDER 8 / CALENDAR 11 / RULES 6)
    ├── kb/                 知识库 13 个数据文件（73 篇 / 304,493 字符，66 篇含正文；文集 8 章只做出处索引）
    ├── codequest/days.js   28 天课程正文（正文 + 要点 + 随堂题 + 实战任务）
    ├── first-round/        第一轮 13 页 pages.js + 30 题 quiz.js + 真题索引 papers.js
    └── daily/              index.js（19 期索引）+ lessons.js（19 期正文与 .cpp）
```

视图一览（`assets/hub.js` 的 hash 路由）：

```
#/overview  #/sites  #/dedup
#/roadmap   #/contests  #/codequest[/<1-28>]
#/syllabus  #/cards[/<考点 id>]  #/templates  #/books[/<1-543>]  #/kb[/<文章 id>]  #/plan
#/first[/<index|route|...|sites>]  #/papers  #/files
#/problems  #/problem/<p01..p75>  #/daily[/<1-19>]
```

---

## 3. 本地预览

```bash
node server.mjs          # 默认 8123
node server.mjs 8080     # 指定端口
```

打开 **http://localhost:8123/**

必须经由静态服务器访问：数据文件是 `<script>` 注入的，`file://` 直开会被浏览器的跨源策略挡住。

内嵌站点各自也能独立访问：

- http://localhost:8123/round2/index.html
- http://localhost:8123/roadmap/index.html
- http://localhost:8123/roadmap/codequest/cpp-olympiad-site/index.html

---

## 4. 校验

整合站本身没有构建步骤，校验分两层：

```bash
# 第二轮内容与判题内核（75 题 × 5 测试点，逐点跑参考实现）
node round2/tools/verify.js
node round2/tools/verify-render.js
node round2/tools/verify-starmap.js
node round2/tools/verify-shared.js        # 与 docs/SHARED-SHA256 对账
node round2/tools/check-map-outline.js data/noi/syllabus.js   # 90 考点 ↔ 198 大纲映射对账

# 跨仓库数据层一致性（新增，见 tools/verify-integration.js）
node tools/verify-integration.js
```

`tools/verify-integration.js` 检查三块：

1. **数据层**：题库/考点/卡片/模板/大纲/周计划/知识库/讲义的数量；`knowledge` 与 `daily topics` 引用是否都能在考点表里解析；映射表下标与名称是否与大纲一致。
2. **原生化正文**：4 阶段 28 专题、28 天课程（每天 2 道随堂题）、第一轮 13 页 + 30 题（页序、无脚本/内联样式残留、`*.html` 链接已改写为站内路由）、19 期讲义（正文与 `.cpp` 一一对应）、10 条真题索引、1133 件资料清单（字节数与汇总一致）。
3. **边界**：不得出现 `papers/`、`docs/legacy/`、`files/`、`vendor/` 的复制；不得引用本机绝对路径；`hub.js` 的每个数据组引用都必须真实存在（防线上 404）。

> 在线评测依赖 Wandbox / Compiler Explorer 公共 API，离线或沙箱内 `verify-cpp.js` 会因 `fetch failed` 跳过网络部分。

---

## 5. 发布到 GitHub Pages

```bash
git remote add origin https://github.com/<user>/cpp-master.git
git push -u origin main
```

仓库 Settings → Pages → Source 选 `main` / `(root)` 即可。站点为纯静态，无需 Actions。

发布后地址：`https://<user>.github.io/cpp-master/`

---

## 6. 边界（刻意不包含）

| 不包含 | 原因 | 站内替代 |
|---|---|---|
| `papers/`、`docs/papers/` 真题 PDF（10 个 / 17.7 MB） | 版权归 CCF 的第三方素材，不做二次分发 | `#/papers` 可检索索引（年份/类型/字节数/sha256 + 源站地址） |
| `noi-2027-plan/files/`（1133 件 / 770 MB） | 资料实体库，只增不改，超出 Pages 体积承载 | `#/files` 可检索清单（路径/大小/扩展名/类别） |
| `round2/docs/legacy/` | pro / review / second-round 三份只读存档 | 归档仓库外链（矩阵中标注） |
| `vendor/` 与字体副本 | 只有 NOI 工作台的预览/搜索需要，整合站用系统字体 | 保留在源仓库 |
| 5 个归档仓库的页面 | 已合并，只保留溯源价值 | 矩阵外链，不在本仓库演进 |

> 资料实体库的正文阅读仍在 `noi-2027-plan/archive.html`（PDF 用浏览器原生阅读器，Word/Excel 用 vendor 化的 docx-preview / SheetJS）；
> 真题 PDF 的打印与做题也仍在 `csp-s-preparation/docs/papers`。整合站只保证「能找到、能定位」，不镜像文件本体。

详见 [docs/DEDUP.md](docs/DEDUP.md)。
