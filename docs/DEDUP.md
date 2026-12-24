# 去重清单：10 项重复实现与整合处置

> 本文件与站内「去重清单」页（`#/dedup`）同源同内容。
> 判定方法：逐仓库遍历真实文件，用文件数、逐文件 md5、聚合哈希、数组长度实算与关键字检索取证；
> 所有数字均可在源仓库与本仓库内直接复核，不引用 README 的转述。

---

## 总表

| 编号 | 重复项 | 结论 | 整合结果 |
|---|---|---|---|
| D1 | CodeQuest 课程站两处全量副本 | 逐字节相同，保留 1 份 | 保留 `roadmap/codequest/` |
| D2 | 第一轮真题 PDF 两份副本 | 同 md5，保留 1 份 | 两份都不复制，仅外链 |
| D3 | 三套第二轮 UI（pro / review / second-round） | 能力已被 round2 覆盖 | 不复制 `docs/legacy/` |
| D4 | 第一轮三代实现 | 现行 13 页最强 | 只外链现行版本 |
| D5 | 模板库两套（43 条 / 56 条） | 合并为一套 | `data/noi/templates.js` 66 条 |
| D6 | 考纲坐标系四套 | 保留双 ID + 映射表 | 考点图谱并列展示 |
| D7 | 判题器两套实现 | 保留双通道那套 | `round2/js/core/judge.js` |
| D8 | 模板数量文档口径不一致（48 / 56 / 66） | 以数据为准 | 页面运行时实算 |
| D9 | 知识卡 `related` 字段 90 张全空 | 不改源数据 | 用前置边 + 讲义深链反查 |
| D10 | 字体与 vendor 库多份副本 | 不进整合站 | 留在各站点，本仓库用系统字体 |

---

## D1 · CodeQuest 课程站两处全量副本

**证据**

```
codequest-cpp/cpp-olympiad-site                 134 个文件
cpp-oi-roadmap/codequest/cpp-olympiad-site      134 个文件
逐文件 md5 后按路径排序，再取聚合 md5：
  两处均为 17efe4f8d5c2a0065027edc7a82005cd
```

两处还各自带一套 `_shared/fonts`（字体集合不同，非同一份字体子树，但站点文件本体完全一致）。

**处置**：整合结果只保留 `roadmap/codequest/`（路线图站内已有入口卡片指向它），
`codequest-cpp` 仓库整体转为外链。本仓库不含第二份。

---

## D2 · 第一轮真题 PDF 两份副本

**证据**：`csp-s-preparation` 根 `papers/` 与 `docs/papers/` 曾各有 10 个文件、md5 完全一致
（9 份 PDF + `CSP-S_2025_第一轮试题及答案_社区整理版.md`）。源仓库已删除根 `papers/`，只留 `docs/papers/`（18 MB）。

**处置**：本仓库**不复制任何 PDF**（版权归 CCF，属第三方素材），只在「站点矩阵」外链
`https://github.com/Peter1384345/csp-s-preparation/tree/main/docs/papers`。

---

## D3 · 三套第二轮 UI 已被 round2 覆盖

**证据**

| 归档仓库 | 体积 | 形态 | 被覆盖的能力 |
|---|---:|---|---|
| `csp-s-2026-pro` | 532 KB | SPA（`app.js` 4362 行 + 43 条模板） | 模板速查、知识星图、考场策略 |
| `csp-s-2026-review` | 288 KB | 单文件 `index.html` 119 KB（样式/数据/逻辑全内联） | 考点作战页 |
| `csp-s-second-round` | 420 KB | 16 题 + 单通道 Wandbox 判题 | 刷题与评测 |

round2 已有题库 75 题、双通道判题、知识卡 90 张、知识星图与逐步可视化，是这三者的超集。

**处置**：源仓库 `round2/docs/legacy/`（692 KB）是只读存档，**整合结果不复制**；
三个归档仓库在矩阵中外链，标注「已归档，只读」。

---

## D4 · 第一轮三代实现并存

**证据**：`csp-s-first-round` 单页（`index.html` 92 KB + `papers/`）、
`csp-s-preparation/legacy/first-round/index.html`（92 KB 旧版）、
`csp-s-preparation/docs/` 13 个页面（按题型拆分 + 30 道真题单选 + 75 道频次表）。

**处置**：只外链现行 13 页（`https://peter1384345.github.io/csp-s-preparation/docs/`）；
前两代不复制、不再维护。

---

## D5 / D8 · 模板库两套并存，且数量口径漂移

**证据**

- `csp-s-2026-pro/js/data/templates.js`：43 个带 id 的模板条目，8 大类。
- `noi-2027-plan/assets/js/data/templates.js`：文件头注释写「48 个竞赛模板」，README 写 56，
  本轮已把 pro 独有的 10 条（BFS、DFS、Floyd、Prim、差分约束、二分图染色、莫队、分块、树上差分、万能头+主函数）
  并入，数组长度实算为 **66**。

**处置**：唯一事实源 = `data/noi/templates.js`（66 条，带 `lv` 大纲等级、`cx` 复杂度、`note` 易错点）；
整合站的模板页直接渲染这一份，并用 `TEMPLATES.length` 实算显示数量，避免再出现注释与数据不一致。

---

## D6 · 考纲坐标系四套并存

**证据**

| 坐标系 | 条目数 | 位置 |
|---|---:|---|
| NOI 大纲（2025 修订） | 198（1–10 级） | `noi-2027-plan/assets/js/data/syllabus.js` |
| 第二轮可命题考点 | 90（8 大类，id 形如 `basic.prefix`） | `round2/js/data/syllabus.js` |
| 知识卡键 | 90（= 考纲 id） | `round2/js/data/cards-A..C.js` |
| 题目 `knowledge` 实际引用 | 83 | `round2/js/data/problems-A..J.js` |

两套 ID 体系不同、粒度不同，直接合并会改动 90 个被题目 / 卡片 / 依赖边引用的稳定 id。

**处置**：保留双 ID，加一张只增不改的映射表 `round2/js/data/syllabus-map.js`
（90 键，其中 79 条有对应、11 条确认无对应）。整合站「考点图谱」把两套并列呈现，
每条考点直接显示大纲归属、引用题目数、知识卡与讲义深链。

---

## D7 · 判题器两套实现靠手抄同步

**证据**：`csp-s-second-round` 是单通道 Wandbox + 26 s 超时 + `Map` 内存缓存；
`round2/js/core/judge.js` 是 Wandbox 主 + Compiler Explorer 备的双通道，按测试点给分，
并有 `tools/verify-cpp.js` 与 `docs/SHARED-SHA256`（`verify-shared.js` 校验 5 个内核文件的哈希）锁定版本。

**处置**：判题唯一实现 = `round2/js/core/judge.js`；整合站只保留 `round2/` 这一份，
不再引入第二套判题逻辑。

---

## D9 · 知识卡 `related` 字段 90 张全为空

**证据**：`cards-A.js` / `cards-B.js` / `cards-C.js` 中 90 张卡的 `related` 数组全部为空；
真实可用的关系在别处：`relations.js` 有 114 条前置边，`daily-links.js` 覆盖 23 个考点 / 19 期讲义。

**处置**：不改源数据（卡片 schema 已冻结在 `docs/CONTENT-SCHEMA.md`），
整合站用「前置边 + 讲义深链」做反查呈现（考点卡上直接给「首题」「讲义」跳转）。

---

## D10 · 字体与 vendor 库的多份副本

**证据**：`codequest` 站点自带两套 `_shared/fonts`；`noi-2027-plan/vendor/`（1.2 MB）
本地化了 MiniSearch 6.3、docx-preview + JSZip、SheetJS 0.18.5、Prism 1.29，只服务该站的搜索与在线预览。

**处置**：整合站自身零外部资源——使用系统字体栈、不引入 CDN、不复制 vendor；
需要这些库的页面仍留在 `noi-2027-plan` 内，按外链访问。

---

## D11 · 「36 个专题」是手写数字，数据里实为 28

**证据**：`roadmap/data/stages.js` 只有 4 个阶段——S0 6 个专题、S1 8 个、S2 8 个、S3 6 个，
合计 **28**；而旧版站点矩阵与总览卡片两处写着「36 个专题」。数字与数据源不一致，属于文档漂移。

**处置**：路线图页改成运行时实算（`stages` 的 `topics` 求和），台账同步改为 28；
`tools/verify-integration.js` 增加 `topics === 28` 断言，以后再漂移会被 CI/本地校验拦下。

---

## D12 · 第一轮 13 页与 cpp-daily 19 期此前只有跳转，没有可读正文

**证据**：旧版 `assets/hub.js` 中 `csp-s-preparation/docs` 只是台账里的一条外链；
每日讲义表格的「讲义 / 源码」都指向 `github.com` 的 blob 地址。站内读不到正文。

**处置**：只读提取为站内数据——`data/first-round/pages.js`（13 页）、
`data/first-round/quiz.js`（30 题）、`data/daily/lessons.js`（19 期正文 + 配套 `.cpp`）。
源仓库一行未改；页内 `*.html` 链接改写为站内 `#/first/<id>`，`papers/` 链接改写为源站绝对地址。

---

## 附：整合结果明确不含的目录

| 目录 | 体积 | 原因 |
|---|---:|---|
| `round2/docs/legacy/` | 692 KB | 三份只读存档，D3 |
| `csp-s-preparation/docs/papers/` | 17.7 MB（10 文件） | CCF 版权素材，D2；站内只给 `#/papers` 索引 |
| `noi-2027-plan/files/` | 770 MB（1133 件） | 资料实体库，只增不改；站内只给 `#/files` 清单 |
| `noi-2027-plan/vendor/` | 1.2 MB | 仅该站预览/搜索需要，D10 |
| 5 个归档仓库整站 | 约 28 MB | 已合并，只保留溯源外链 |
| 各仓库 `.git/` | — | 历史留在源仓库，本仓库为新的初始提交 |

**新增原生化正文**：`data/codequest/days.js`（74 KB）、`data/first-round/*`（68 KB）、
`data/daily/lessons.js`（775 KB）、`data/noi/files-manifest.js`（191 KB 清单，非文件本体）。

**回收量**：相比"把 10 个仓库原样堆在一起"（约 1.5 GB），整合结果为约 30 MB，
其中 27 MB 是 CodeQuest 课程站的唯一副本（含字体与图表库）。
