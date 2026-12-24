/* ============================================================================
 * C++master 整合站入口脚本 (assets/hub.js)
 * ----------------------------------------------------------------------------
 * 零构建、零依赖：所有数据以 <script> 注入的 window.* 普通脚本形式提供，
 * 与 round2 / noi / cpp-daily 原有的「零构建数据层」约定完全一致。
 *
 * 数据只读不复制：题库、知识卡、考纲、映射表直接读取 round2/js/data/*.js；
 * 大纲 / 周计划 / 模板 / 知识库读取 data/noi/*.js 与 data/kb/*.js。
 * 视图：概览 / 题库 / 考点图谱 / 模板库 / 知识库 / 56 周计划 / 每日讲义 /
 *       站点矩阵 / 去重清单
 * ==========================================================================*/
(function () {
  'use strict';

  /* ======================= 1. 台账：站点与去重 ======================== */

  var SITES = [
    {
      name: '第二轮备考控制台', repo: 'csp-s-2026-round2-v5', kind: '内嵌（本仓库 round2/）',
      role: '75 题 × 5 测试点、双通道在线评测、知识卡、算法逐步可视化、知识星图',
      href: 'round2/index.html', live: 'https://peter1384345.github.io/csp-s-2026-round2-v5/'
    },
    {
      name: '路线图主站', repo: 'cpp-oi-roadmap', kind: '内嵌（本仓库 roadmap/）',
      role: '四阶段路线 S0–S3、36 个专题、资源清单、年度赛历、FAQ',
      href: 'roadmap/index.html', live: 'https://peter1384345.github.io/cpp-oi-roadmap/'
    },
    {
      name: 'CodeQuest 课程站', repo: 'codequest-cpp（已归档，副本在 roadmap/codequest）',
      kind: '内嵌（唯一副本）', role: '28 天学习路径、练习中心、学习仪表盘、可视化路线图',
      href: 'roadmap/codequest/cpp-olympiad-site/index.html', live: 'https://peter1384345.github.io/codequest-cpp/'
    },
    {
      name: '第一轮备考站', repo: 'csp-s-preparation', kind: '外链（不复制）',
      role: '13 个页面：计划、方法、路线、频次、三大题型、30 道真题单选',
      href: 'https://peter1384345.github.io/csp-s-preparation/docs/'
    },
    {
      name: 'NOI 2027 一年计划工作台', repo: 'noi-2027-plan', kind: '外链 + 数据层已整合',
      role: '56 周计划、68 篇知识库、真题判分、1133 件资料库在线预览',
      href: 'https://peter1384345.github.io/noi-2027-plan/'
    },
    {
      name: '每日算法讲义', repo: 'cpp-daily', kind: '只按链接引用',
      role: '19 期「讲义 + 可编译实现」成对内容源，WorkBuddy 日更',
      href: 'https://github.com/Peter1384345/cpp-daily'
    },
    {
      name: '第一轮第一代单页', repo: 'csp-s-first-round', kind: '外链只读（归档）',
      role: '已被 csp-s-preparation 的 13 页取代',
      href: 'https://peter1384345.github.io/csp-s-first-round/'
    },
    {
      name: 'PRO 模板速查站', repo: 'csp-s-2026-pro', kind: '外链只读（归档）',
      role: '43 个模板条目，已并入 round2',
      href: 'https://github.com/Peter1384345/csp-s-2026-pro'
    },
    {
      name: '第二轮考点作战页', repo: 'csp-s-2026-review', kind: '外链只读（归档）',
      role: '单文件 119 KB 内联站点，已并入 round2',
      href: 'https://github.com/Peter1384345/csp-s-2026-review'
    },
    {
      name: '16 题单文件判题站', repo: 'csp-s-second-round', kind: '外链只读（归档）',
      role: '单通道 Wandbox 判题，已被 round2 双通道判题器取代',
      href: 'https://peter1384345.github.io/csp-s-second-round/'
    },
    {
      name: '第一轮真题 PDF', repo: 'csp-s-preparation · docs/papers', kind: '只按链接引用（CCF 版权）',
      role: '10 个文件：2021–2025 试题/答案 + 备考指南 + 社区整理版',
      href: 'https://github.com/Peter1384345/csp-s-preparation/tree/main/docs/papers'
    },
    {
      name: '资料实体库 files/', repo: 'noi-2027-plan · files/', kind: '只按链接引用（只增不改）',
      role: '1133 个文件 / 807 MB，文科理科资料与真题扫描件',
      href: 'https://peter1384345.github.io/noi-2027-plan/archive.html'
    }
  ];

  var DEDUP = [
    {
      id: 'D1', title: 'CodeQuest 课程站两处逐字节相同',
      evidence: 'codequest-cpp/cpp-olympiad-site 与 cpp-oi-roadmap/codequest/cpp-olympiad-site 均为 134 个文件，逐文件 md5 排序后的聚合哈希同为 17efe4f8d5c2a0065027edc7a82005cd。',
      action: '只保留 roadmap 内的一份，整合进本仓库 roadmap/codequest/；codequest-cpp 仓库只外链，不再复制页面与字体。'
    },
    {
      id: 'D2', title: '第一轮真题 PDF 两份同 md5 副本',
      evidence: 'csp-s-preparation 根 papers/ 与 docs/papers/ 曾各有 10 个同 md5 文件；源仓库已删除根 papers/，只留 docs/papers/。',
      action: '本仓库不复制任何 PDF（CCF 版权素材），只在「站点矩阵」外链 GitHub 目录。'
    },
    {
      id: 'D3', title: '三套第二轮 UI 已被 round2 覆盖',
      evidence: 'csp-s-2026-pro（43 模板 + 星图）、csp-s-2026-review（单文件 119 KB）、csp-s-second-round（16 题 + 单通道判题）的全部能力已由 round2 的题库 / 判题 / 星图 / 可视化实现。',
      action: '不复制 round2/docs/legacy/ 下的三份只读存档；归档仓库只在「站点矩阵」外链。'
    },
    {
      id: 'D4', title: '第一轮三代实现并存',
      evidence: 'csp-s-first-round 单页（92 KB）+ csp-s-preparation/legacy/first-round/index.html + csp-s-preparation/docs/ 13 页；第三代按题型拆分且带 30 道真题单选。',
      action: '只外链现行 13 页；前两代不复制、不再维护。'
    },
    {
      id: 'D5', title: '模板库两套并存（pro 43 条 / noi 56 条）',
      evidence: 'pro 的模板是单站速查卡片，noi 的模板带大纲等级、复杂度与易错点；本次已把 pro 独有的 10 条（BFS、DFS、Floyd、Prim、差分约束、二分图染色、莫队、分块、树上差分、万能头+主函数）并入 noi，templates.js 由 56 → 66 条。',
      action: '唯一事实源 = data/noi/templates.js（66 条）；本仓库「模板库」页直接渲染这一份，pro 不再贡献数据。'
    },
    {
      id: 'D6', title: '考纲坐标系四套并存',
      evidence: 'noi 大纲 198 条（1–10 级）、round2 考点 90 条（8 大类）、round2 卡片键 90 条、题目 knowledge 引用的 83 条；ID 体系完全不同。',
      action: '保留两套 ID，只加一张映射表 round2/js/data/syllabus-map.js（90 键，79 条有对应、11 条确认无对应）；本仓库「考点图谱」把两套并列展示。'
    },
    {
      id: 'D7', title: '判题器两套实现靠手抄同步',
      evidence: 'second-round 是单通道 Wandbox + 26 s 超时；round2 是 Wandbox 主 + Compiler Explorer 备的双通道，并有 tools/verify-cpp.js 与 docs/SHARED-SHA256 锁定内核哈希。',
      action: '判题唯一实现 = round2/js/core/judge.js；本仓库只保留这一份（round2/），不再复制第二套。'
    },
    {
      id: 'D8', title: '模板总量与文档口径不一致',
      evidence: 'templates.js 文件头注释写「48 个」，README 写 56，实测补入 10 条后 66；本仓库模板页以数组长度实算，不写死数字。',
      action: '页面数字全部运行时计算，避免文档与数据再次漂移。'
    },
    {
      id: 'D9', title: '知识卡 related 字段 90 张全为空',
      evidence: 'cards-A/B/C.js 中 90 张卡的 related 数组均为空；已有的真实关系来自 relations.js（114 条前置边）与 daily-links.js（23 个考点 / 19 期讲义）。',
      action: '本仓库用「前置边 + 讲义深链」反查呈现关联，不改源数据。'
    },
    {
      id: 'D10', title: '字体与 vendor 库的多份副本',
      evidence: 'codequest 站点自带两套 _shared/fonts；noi 另带 MiniSearch / docx-preview / SheetJS / Prism 本地化副本。',
      action: '整合站自身使用系统字体栈、不引入 CDN；vendor 化库只留在需要它的 noi 工作台，不复制进本仓库。'
    }
  ];

  /* ======================= 2. 数据加载 ======================== */

  var STORE = { loaded: {}, pending: {} };

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (STORE.loaded[src]) return resolve();
      var s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = function () { STORE.loaded[src] = true; resolve(); };
      s.onerror = function () { reject(new Error('数据文件加载失败：' + src)); };
      document.head.appendChild(s);
    });
  }

  function loadSeq(list) {
    return list.reduce(function (p, src) {
      return p.then(function () { return loadScript(src); });
    }, Promise.resolve());
  }

  var GROUPS = {
    meta: [
      'round2/js/data/syllabus.js',
      'round2/js/data/syllabus-map.js',
      'round2/js/data/daily-links.js',
      'round2/js/data/relations.js',
      'data/noi/syllabus.js',
      'data/noi/weeks.js',
      'data/noi/templates.js',
      'data/daily/index.js'
    ],
    problems: [
      'round2/js/data/problems-A.js', 'round2/js/data/problems-B.js',
      'round2/js/data/problems-C.js', 'round2/js/data/problems-D.js',
      'round2/js/data/problems-E.js', 'round2/js/data/problems-F.js',
      'round2/js/data/problems-G.js', 'round2/js/data/problems-H.js',
      'round2/js/data/problems-I.js', 'round2/js/data/problems-J.js',
      'round2/js/data/cards-A.js', 'round2/js/data/cards-B.js',
      'round2/js/data/cards-C.js'
    ],
    kb: [
      'data/kb/catalog.js', 'data/kb/guide.js', 'data/kb/guide2.js',
      'data/kb/math.js', 'data/kb/search.js', 'data/kb/dp.js',
      'data/kb/ds.js', 'data/kb/graph.js', 'data/kb/str.js',
      'data/kb/misc.js', 'data/kb/essays.js', 'data/kb/prelim.js',
      'data/kb/paper2025.js', 'data/kb/papers.js'
    ]
  };

  function ensure(group) {
    if (!STORE.pending[group]) {
      STORE.pending[group] = loadSeq(GROUPS[group]).then(function () {
        refreshCounts();
        renderNav(state.view);
      });
    }
    return STORE.pending[group];
  }

  /* ======================= 3. 工具函数 ======================== */

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function nf(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  function byId(id) { return document.getElementById(id); }

  function CSP() { return window.CSP || {}; }
  function problems() { return (CSP().problems || []); }
  function syllabus() { return (CSP().syllabus || []); }
  function cards() { return (CSP().cards || {}); }
  function outline() { return (window.SYLLABUS && window.SYLLABUS.points) || []; }
  function weeks() { return window.WEEKS || []; }
  function phases() { return window.PHASES || []; }
  function templates() { return window.TEMPLATES || []; }
  function lessons() { return window.DAILY || []; }
  function kb() { return window.KB || {}; }

  function sylName(id) {
    var s = syllabus().filter(function (x) { return x.id === id; })[0];
    return s ? s.name : id;
  }

  function totalChars() {
    var t = 0;
    Object.keys(kb()).forEach(function (cat) {
      kb()[cat].forEach(function (a) {
        (a.blocks || []).forEach(function (b) { t += (b.x || '').length; });
      });
    });
    return t;
  }

  function tpCount() {
    return problems().reduce(function (s, p) { return s + (p.tests || []).length; }, 0);
  }

  var COUNTS = {};
  function refreshCounts() {
    COUNTS = {
      problems: problems().length,
      tests: tpCount(),
      points: syllabus().length,
      cards: Object.keys(cards()).length,
      outline: outline().length,
      templates: templates().length,
      weeks: weeks().length,
      phases: phases().length,
      lessons: lessons().length,
      kb: Object.keys(kb()).reduce(function (s, c) { return s + kb()[c].length; }, 0),
      kbReadable: kbFlat().filter(function (a) { return a.blocks.length > 0; }).length
    };
  }

  function kbFlat() {
    var out = [];
    Object.keys(kb()).forEach(function (cat) {
      kb()[cat].forEach(function (a) {
        out.push({ id: a.id, title: a.title, cat: a.cat || cat, blocks: a.blocks || [] });
      });
    });
    return out;
  }

  function kbById(id) {
    var all = kbFlat();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  /* ======================= 4. 导航 ======================== */

  var NAV = [
    { grp: '总览' },
    { v: 'overview', ic: '◈', t: '整合总览' },
    { v: 'sites', ic: '◇', t: '站点矩阵' },
    { v: 'dedup', ic: '⊘', t: '去重清单' },
    { grp: '知识底座' },
    { v: 'syllabus', ic: '◎', t: '考点图谱', n: 'points' },
    { v: 'templates', ic: '⌗', t: '模板库', n: 'templates' },
    { v: 'kb', ic: '❑', t: '知识库', n: 'kb' },
    { v: 'plan', ic: '▤', t: '56 周计划', n: 'weeks' },
    { grp: '练与讲' },
    { v: 'problems', ic: '⌘', t: '题库', n: 'problems' },
    { v: 'daily', ic: '✎', t: '每日讲义', n: 'lessons' }
  ];

  function renderNav(active) {
    var h = '';
    NAV.forEach(function (it) {
      if (it.grp) { h += '<div class="grp">' + esc(it.grp) + '</div>'; return; }
      var n = it.n && COUNTS[it.n] ? '<span class="n">' + COUNTS[it.n] + '</span>' : '';
      h += '<a href="#/' + it.v + '"' + (it.v === active ? ' class="active"' : '') + '>' +
        '<span class="ic">' + it.ic + '</span><span>' + esc(it.t) + '</span>' + n + '</a>';
    });
    byId('nav').innerHTML = h;
  }

  /* ======================= 5. 各视图 ======================== */

  function pageHead(crumb, title, lead) {
    return '<div class="page-hd"><div class="crumbs">' + esc(crumb) + '</div>' +
      '<h1>' + esc(title) + '</h1><p>' + lead + '</p></div>';
  }

  /* ---------------------------- 5.1 总览 ---------------------------- */
  function viewOverview() {
    var P = problems(), S = syllabus();
    var mapped = (CSP().syllabusMapMeta || {}).mapped || 0;
    var h = '';

    h += '<section class="hero">' +
      '<div class="tagline">C++MASTER · 10 REPOS → 1 STATIC DIST</div>' +
      '<h1>一个入口，串起 <span>内容生产 → 知识库 → 题库 → 站点 → 评测 → 发布 → 归档</span></h1>' +
      '<p>本仓库把 10 个仓库里各自唯一的那一份内容收在一处：第二轮 ' + P.length +
      ' 道题（每题 5 个测试点）、' + S.length + ' 条可命题考点与 ' + Object.keys(cards()).length +
      ' 张知识卡、NOI 大纲 ' + outline().length + ' 条、' + templates().length + ' 个模板、' +
      weeks().length + ' 周计划、' + COUNTS.kb + ' 篇知识库、' + lessons().length +
      ' 期每日讲义。题库与判题仍是 round2 的同一份实现；第一轮站、真题 PDF、资料实体库与归档站只按链接引用，不复制。</p>' +
      '<div class="stats">' +
      vstat(P.length, '题库（题）', 'cyan') +
      vstat(tpCount(), '测试点', 'cyan') +
      vstat(S.length, '可命题考点', 'violet') +
      vstat(Object.keys(cards()).length, '知识卡', 'violet') +
      vstat(outline().length, '大纲条目', 'green') +
      vstat(templates().length, '代码模板', 'green') +
      vstat(weeks().length, '周计划', 'amber') +
      vstat(COUNTS.kb, '知识库文章', 'amber') +
      vstat(lessons().length, '每日讲义', 'pink') +
      '</div></section>';

    /* 链路 */
    var chain = [
      { no: 'L1 内容生产', t: '讲义 + 可编译实现成对生产', p: '每期一篇七段式讲义配一份多实现 .cpp，唯一「讲义与代码强绑定」的形态。', src: 'cpp-daily · 19 期', href: '#/daily' },
      { no: 'L2 知识沉淀', t: '大纲字典 + 考点字典 + 知识卡', p: '198 条大纲、90 条可命题考点、90 张卡片、114 条前置边，两套 ID 用映射表打通。', src: 'data/noi + round2/js/data', href: '#/syllabus' },
      { no: 'L3 题库成型', t: '75 题 × 5 测试点，字段受契约约束', p: '题目 schema、测试点、参考实现、可视化脚本全部写在数据文件里。', src: 'round2/js/data/problems-*', href: '#/problems' },
      { no: 'L4 站点呈现', t: '零构建 SPA + 多页静态站', p: '第二轮是 hash 路由 SPA；路线图是单页锚点站；第一轮是 13 页多页站。', src: 'round2 / roadmap', href: '#/sites' },
      { no: 'L5 在线评测', t: 'Wandbox 主 + Compiler Explorer 备', p: '浏览器直连公共 API，按测试点给分；Worker 隔离运行，超时 terminate。', src: 'round2/js/core/judge.js', href: 'round2/index.html#/problems' },
      { no: 'L6 发布验证', t: 'GitHub Pages 直出 + 5 个校验脚本', p: 'verify / verify-cpp / verify-render / verify-starmap / verify-shared 在提交前跑通。', src: 'round2/tools', href: 'round2/tools/verify.js' },
      { no: 'L7 归档治理', t: '5 个冻结仓库 + 只增不改资料库', p: '归档站、docs/legacy/、papers/ 与 files/ 不进重构；本仓库只链接。', src: 'sites 台账', href: '#/sites' }
    ];
    h += '<div class="panel"><div class="panel-hd"><span class="dot"></span>全链路七层 · 每层的唯一事实源' +
      '<span class="more muted">点击进入对应板块</span></div><div class="chain">';
    chain.forEach(function (c) {
      h += '<a class="step" href="' + c.href + '" style="color:inherit">' +
        '<div class="no">' + esc(c.no) + '</div><h4>' + esc(c.t) + '</h4>' +
        '<p>' + esc(c.p) + '</p><div class="src">' + esc(c.src) + '</div></a>';
    });
    h += '</div></div>';

    /* 入口 */
    h += '<div class="panel"><div class="panel-hd"><span class="dot"></span>四个成品入口' +
      '<span class="more"><a href="#/sites">全部 12 项台账 →</a></span></div><div class="grid c2">';
    [
      { t: '第二轮备考控制台', d: '刷题 → 评测 → 知识点卡片 → 算法逐步可视化对比，一条闭环。', m: 'round2/ · 75 题 · 双通道判题', href: 'round2/index.html' },
      { t: 'OI 路线图', d: 'S0 语言基础 → S1 CSP-J → S2 CSP-S → S3 NOIP，四阶段专题与资源。', m: 'roadmap/ · 4 阶段 36 专题', href: 'roadmap/index.html' },
      { t: 'CodeQuest 课程', d: '28 天学习路径、练习中心、学习仪表盘与可视化路线图。', m: 'roadmap/codequest/ · 唯一副本', href: 'roadmap/codequest/cpp-olympiad-site/index.html' },
      { t: '知识底座（本站）', d: '考点图谱、模板库、知识库、周计划、讲义索引，全部就地可读。', m: '本站 · 数据层整合', href: '#/syllabus' }
    ].forEach(function (c) {
      h += '<a class="card" href="' + c.href + '" style="color:inherit"><h3>' + esc(c.t) +
        '</h3><p>' + esc(c.d) + '</p><div class="meta">' + esc(c.m) + ' →</div></a>';
    });
    h += '</div></div>';

    /* 本次整合做了什么 */
    h += '<div class="panel"><div class="panel-hd"><span class="dot"></span>本次整合的四个动作</div>' +
      '<div class="grid c2">' +
      '<div class="card"><h3>① 只留一份</h3><p>题库、判题内核、知识卡、模板、大纲、周计划、知识库各保留唯一一份；' +
      'CodeQuest 课程站两处逐字节相同的副本只留 roadmap 内那份（134 个文件，聚合 md5 一致）。</p>' +
      '<div class="meta">详见 <a href="#/dedup">去重清单 D1–D10</a></div></div>' +
      '<div class="card"><h3>② 数据打通</h3><p>考点与大纲用映射表并列呈现（' + mapped + '/' + S.length +
      ' 条有对应），考点页直接显示引用题目数、知识卡与讲义深链，不再各站各说一套。</p>' +
      '<div class="meta">考点图谱 / 模板库 / 知识库</div></div>' +
      '<div class="card"><h3>③ 只链接不复制</h3><p>第一轮 13 页站、10 份真题 PDF、1133 件资料库、5 个归档仓库全部外链；' +
      '本仓库不含 PDF、不含 files/、不含 docs/legacy/ 存档。</p>' +
      '<div class="meta">站点矩阵标注「内嵌 / 外链 / 只引用」</div></div>' +
      '<div class="card"><h3>④ 数字实算</h3><p>页面所有计数在运行时从数据文件读出，不写死。' +
      '这次就是靠实算发现了「模板注释 48 / README 56 / 实际 ' + templates().length + '」的口径漂移。</p>' +
      '<div class="meta">数据体检表见下</div></div>' +
      '</div></div>';

    /* 数据体检 */
    h += '<div class="panel"><div class="panel-hd"><span class="dot"></span>数据体检（本页实算）</div>' +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>资产</th><th>实测</th><th>唯一来源</th><th>校验方式</th></tr></thead><tbody>' +
      drow('题目', P.length + ' 题 / ' + tpCount() + ' 测试点', 'round2/js/data/problems-A..J.js', 'round2/tools/verify.js（逐测试点跑参考实现）') +
      drow('考纲考点', S.length + ' 条', 'round2/js/data/syllabus.js', 'verify.js 校验 id 合法与被引用') +
      drow('知识卡', Object.keys(cards()).length + ' 张（键 = 考点 id）', 'round2/js/data/cards-A..C.js', 'verify.js 校验覆盖率') +
      drow('依赖边', (CSP().prereq || []).length + ' 条', 'round2/js/data/relations.js', 'verify-starmap.js（星图布局）') +
      drow('大纲条目', outline().length + ' 条（1–10 级）', 'data/noi/syllabus.js', 'check-map-outline.js（映射表与大纲对账）') +
      drow('考点↔大纲映射', Object.keys(CSP().syllabusMap || {}).length + ' 键（' + mapped + ' 有对应）', 'round2/js/data/syllabus-map.js', 'check-map-outline.js') +
      drow('代码模板', templates().length + ' 个', 'data/noi/templates.js', '页面实算数组长度') +
      drow('周计划', weeks().length + ' 周 / ' + phases().length + ' 阶段', 'data/noi/weeks.js', '页面实算') +
      drow('知识库', COUNTS.kb + ' 篇 / ' + nf(totalChars()) + ' 字符', 'data/kb/*.js', '页面实算') +
      drow('每日讲义', lessons().length + ' 期', 'data/daily/index.js', 'round2/tools/verify.js 校验考点 id') +
      '</tbody></table></div></div>';

    return h;
  }

  function vstat(n, l, cls) {
    return '<div class="stat ' + (cls || '') + '"><b>' + nf(n) + '</b><span>' + esc(l) + '</span></div>';
  }

  function drow(a, b, c, d) {
    return '<tr><td class="t">' + esc(a) + '</td><td>' + esc(b) + '</td>' +
      '<td class="id">' + esc(c) + '</td><td class="dim">' + esc(d) + '</td></tr>';
  }

  /* ---------------------------- 5.2 站点矩阵 ---------------------------- */
  function viewSites() {
    var h = pageHead('SITES', '站点矩阵：12 项资产的真实处理方式',
      '每一项都标注了它是「内嵌在本仓库」「外链到线上」还是「只按链接引用」。归档仓库、paper 与资料实体库不复制——这是仓库治理边界，不是遗漏。');

    h += '<div class="panel"><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>资产</th><th>来源仓库</th><th>处理方式</th><th>角色</th><th>地址</th></tr></thead><tbody>';
    SITES.forEach(function (s) {
      h += '<tr><td class="t">' + esc(s.name) + '</td>' +
        '<td class="id">' + esc(s.repo) + '</td>' +
        '<td><span class="badge ' + (s.kind.indexOf('内嵌') === 0 ? 'ok' : (s.kind.indexOf('外链') === 0 ? 'd2' : 'no')) + '">' + esc(s.kind) + '</span></td>' +
        '<td class="dim">' + esc(s.role) + '</td>' +
        '<td><a href="' + esc(s.href) + '"' + (s.href.indexOf('http') === 0 ? ' target="_blank" rel="noopener"' : ' target="_blank" rel="noopener"') + '>打开 ↗</a>' +
        (s.live ? '<br><span class="muted" style="font-size:10.5px">' + esc(s.live) + '</span>' : '') +
        '</td></tr>';
    });
    h += '</tbody></table></div></div>';

    h += '<div class="panel"><div class="panel-hd"><span class="dot"></span>为什么这样切边界</div>' +
      '<div class="grid c3">' +
      '<div class="card"><h3>归档站不改功能</h3><p>5 个归档仓库（codequest-cpp、csp-s-first-round、pro、review、second-round）保留页面供溯源，功能一律回到 round2 / preparation / roadmap 主线。</p></div>' +
      '<div class="card"><h3>papers/ 不复制</h3><p>真题 PDF 版权归 CCF，属第三方素材；本仓库只给出 GitHub 目录外链，不做二次分发。</p></div>' +
      '<div class="card"><h3>files/ 只增不改</h3><p>774 MB 资料实体库仍在 noi-2027-plan 内，通过 archive.html 的在线预览访问；整合站不镜像、不索引文件内容。</p></div>' +
      '</div></div>';
    return h;
  }

  /* ---------------------------- 5.3 去重清单 ---------------------------- */
  function viewDedup() {
    var h = pageHead('DEDUP', '去重清单：10 项重复实现与本次处理',
      '每一条都给出可核对的证据与处置方式。整合结果里被剔除的东西不再出现在本仓库，只在「站点矩阵」留外链。');

    h += '<div class="panel">';
    DEDUP.forEach(function (d) {
      h += '<div style="padding:12px 0;border-bottom:1px solid var(--line)">' +
        '<div style="display:flex;gap:8px;align-items:center;margin-bottom:5px">' +
        '<span class="badge d3">' + esc(d.id) + '</span><h3 style="margin:0;font-size:14px">' + esc(d.title) + '</h3></div>' +
        '<div class="muted" style="margin-bottom:5px"><b style="color:var(--dim)">证据</b> · ' + esc(d.evidence) + '</div>' +
        '<div class="muted"><b style="color:var(--green)">处理</b> · ' + esc(d.action) + '</div></div>';
    });
    h += '</div>';

    h += '<div class="panel"><div class="panel-hd"><span class="dot"></span>本仓库明确不含的目录</div>' +
      '<div class="grid c2">' +
      '<div class="card"><h3>round2/docs/legacy/</h3><p>pro / review / second-round 三份只读存档（源仓库保留，本仓库不复制）。</p><div class="meta">约 692 KB</div></div>' +
      '<div class="card"><h3>papers/ 与 docs/papers/</h3><p>10 份真题 PDF 与指南（CCF 版权），只外链。</p><div class="meta">约 18 MB</div></div>' +
      '<div class="card"><h3>noi-2027-plan/files/</h3><p>1133 件资料实体，只增不改，不进本仓库。</p><div class="meta">807 MB</div></div>' +
      '<div class="card"><h3>vendor/ 与字体副本</h3><p>MiniSearch / docx-preview / SheetJS / Prism 与两套 _shared/fonts 留在各自站点；整合站用系统字体。</p><div class="meta">约 1.2 MB + 字体</div></div>' +
      '</div></div>';
    return h;
  }

  /* ---------------------------- 5.4 题库 ---------------------------- */
  function viewProblems() {
    var P = problems();
    if (!P.length) return '<div class="empty">题库数据尚未加载</div>';

    var tiers = [];
    P.forEach(function (p) { if (tiers.indexOf(p.tier) < 0) tiers.push(p.tier); });

    var q = state.q.trim().toLowerCase();
    var list = P.filter(function (p) {
      if (state.tier && p.tier !== state.tier) return false;
      if (!q) return true;
      var hay = (p.id + ' ' + p.title + ' ' + p.tier + ' ' +
        (p.knowledge || []).map(sylName).join(' ')).toLowerCase();
      return hay.indexOf(q) >= 0;
    });

    var h = pageHead('PROBLEMS · ' + P.length, '题库：' + P.length + ' 题 × 每题 5 个测试点',
      '题目本体、测试点与参考实现都在 <a href="round2/js/data/problems-A.js" target="_blank" rel="noopener">round2/js/data/problems-A..J.js</a> 里，本页只做索引；点「打开」跳到第二轮控制台的真实做题界面（带评测与可视化）。');

    h += '<div class="toolbar"><div class="chips">' +
      chip('全部', !state.tier, 'data-tier=""') +
      tiers.map(function (t) { return chip(t, state.tier === t, 'data-tier="' + esc(t) + '"'); }).join('') +
      '</div><span class="count">' + list.length + ' / ' + P.length + ' 题 · 共 ' + tpCount() + ' 个测试点</span></div>';

    h += '<div class="panel" style="padding:6px 8px"><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>编号</th><th>题目</th><th>难度</th><th>考点</th><th>测试点</th><th></th></tr></thead><tbody>';
    list.forEach(function (p) {
      var ks = (p.knowledge || []);
      h += '<tr><td class="id">' + esc(p.id.toUpperCase()) + '</td>' +
        '<td class="t">' + esc(p.title) + '</td>' +
        '<td><span class="badge ' + dcls(p.diff) + '">' + esc(p.tier) + '</span></td>' +
        '<td>' + ks.slice(0, 3).map(function (k) {
          return '<a class="tag" href="#/syllabus" title="' + esc(sylName(k)) + '">' + esc(sylName(k)) + '</a>';
        }).join('') + (ks.length > 3 ? '<span class="muted">+' + (ks.length - 3) + '</span>' : '') + '</td>' +
        '<td class="id">' + (p.tests || []).length + '</td>' +
        '<td><a href="round2/index.html#/problem/' + esc(p.id) + '" target="_blank" rel="noopener">打开 ↗</a></td></tr>';
    });
    h += '</tbody></table></div></div>';
    return h;
  }

  function chip(label, on, attr) {
    return '<button class="chip' + (on ? ' on' : '') + '" ' + attr + '>' + esc(label) + '</button>';
  }

  function dcls(d) {
    return d <= 1 ? 'd1' : d <= 3 ? 'd2' : d <= 4 ? 'd3' : 'd4';
  }

  /* ---------------------------- 5.5 考点图谱 ---------------------------- */
  function viewSyllabus() {
    if (state.sylMode === 'outline') return viewOutline();
    var S = syllabus();
    if (!S.length) return '<div class="empty">考纲数据尚未加载</div>';

    var cats = [];
    S.forEach(function (s) { if (cats.indexOf(s.cat) < 0) cats.push(s.cat); });

    /* 反查：每个考点被哪些题引用 */
    var refBy = {};
    problems().forEach(function (p) {
      (p.knowledge || []).forEach(function (k) {
        (refBy[k] = refBy[k] || []).push(p);
      });
    });

    var q = state.q.trim().toLowerCase();
    var map = CSP().syllabusMap || {};
    var meta = CSP().syllabusMapMeta || {};

    var list = S.filter(function (s) {
      if (state.sylCat && s.cat !== state.sylCat) return false;
      if (!q) return true;
      var names = (map[s.id] || []).map(function (m) { return m.name; }).join(' ');
      return (s.id + ' ' + s.name + ' ' + names).toLowerCase().indexOf(q) >= 0;
    });

    var h = pageHead('SYLLABUS · ' + S.length, '考点图谱：' + S.length + ' 条可命题考点 ↔ ' + outline().length + ' 条 NOI 大纲',
      '两套字典粒度不同、ID 体系不同：第二轮用 <code>' + esc('basic.prefix') + '</code> 这类稳定 id（被 ' + problems().length +
      ' 道题、' + Object.keys(cards()).length + ' 张卡、' + (CSP().prereq || []).length + ' 条依赖边引用），大纲按 1–10 级排列。映射表 ' +
      esc((meta.mapped || 0) + '/' + (meta.total || S.length)) + ' 条有对应，其余是确认无对应。');

    h += '<div class="toolbar"><div class="chips">' +
      chip('第二轮 ' + S.length + ' 考点', true, 'data-mode="points"') +
      chip('NOI 大纲 ' + outline().length + ' 条', false, 'data-mode="outline"') +
      '</div></div>';

    h += '<div class="toolbar"><div class="chips">' +
      chip('全部', !state.sylCat, 'data-cat=""') +
      cats.map(function (c) { return chip(c, state.sylCat === c, 'data-cat="' + esc(c) + '"'); }).join('') +
      '</div><span class="count">' + list.length + ' 条</span></div>';

    h += '<div class="grid c3">';
    list.forEach(function (s) {
      var ps = refBy[s.id] || [];
      var card = cards()[s.id];
      var ol = map[s.id] || [];
      var dl = (CSP().dailyLinks || {})[s.id] || [];
      h += '<div class="card">' +
        '<h3>' + esc(s.name) + ' <span class="badge ' + (s.level === 1 ? 'd1' : s.level === 2 ? 'd2' : 'd3') + '">L' + s.level + '</span></h3>' +
        '<div class="meta" style="padding:0;margin:0;font-size:11px">' + esc(s.id) + '</div>' +
        '<p>题目 <b style="color:var(--cyan)">' + ps.length + '</b> 道 · 知识卡 ' + (card ? '<b style="color:var(--green)">✓</b>' : '<span class="muted">—</span>') +
        ' · 讲义 ' + dl.length + ' 期</p>' +
        (ol.length ? '<div>' + ol.map(function (m) { return '<span class="tag v">' + esc(m.name) + '</span>'; }).join('') + '</div>'
          : '<div class="muted" style="font-size:11.5px">大纲无对应条目（已确认）</div>') +
        '<div class="meta">' +
        '<a href="round2/index.html#/knowledge/' + esc(s.id) + '" target="_blank" rel="noopener">知识卡 ↗</a>' +
        (ps.length ? ' · <a href="round2/index.html#/problem/' + esc(ps[0].id) + '" target="_blank" rel="noopener">首题 ' + esc(ps[0].id.toUpperCase()) + ' ↗</a>' : '') +
        (dl.length ? ' · <a href="' + esc(dl[0].url) + '" target="_blank" rel="noopener">讲义 ' + dl[0].no + ' ↗</a>' : '') +
        '</div></div>';
    });
    h += '</div>';
    return h;
  }

  function viewOutline() {
    var pts = outline();
    var bands = (window.SYLLABUS && window.SYLLABUS.meta && window.SYLLABUS.meta.bands) || [];
    var q = state.q.trim().toLowerCase();
    var list = pts.filter(function (p) {
      if (!q) return true;
      return (p[0] + ' ' + p[1] + ' L' + p[2]).toLowerCase().indexOf(q) >= 0;
    });

    var h = pageHead('OUTLINE · ' + pts.length, 'NOI 大纲（2025 年修订版）：' + pts.length + ' 条知识点',
      '按难度 1–10 级排列，是 csp-s-2026-round2-v5 的 90 条考点向上归属的坐标系。本页数据来自 <a href="data/noi/syllabus.js" target="_blank" rel="noopener">data/noi/syllabus.js</a>，与源仓库同一份。');

    h += '<div class="toolbar"><div class="chips">' +
      chip('第二轮 ' + syllabus().length + ' 考点', false, 'data-mode="points"') +
      chip('NOI 大纲 ' + pts.length + ' 条', true, 'data-mode="outline"') +
      '</div><span class="count">' + list.length + ' 条</span></div>';

    if (bands.length) {
      h += '<div class="grid c3" style="margin-bottom:14px">';
      bands.forEach(function (b) {
        h += '<div class="card"><h3>' + esc(b.name) + ' <span class="badge">' + b.range[0] + '–' + b.range[1] + ' 级</span></h3>' +
          '<p>' + esc(b.desc) + '</p></div>';
      });
      h += '</div>';
    }

    var levels = {};
    list.forEach(function (p) { (levels[p[2]] = levels[p[2]] || []).push(p); });

    h += '<div class="panel">';
    Object.keys(levels).sort(function (a, b) { return a - b; }).forEach(function (lv) {
      var arr = levels[lv];
      var band = bands.filter(function (b) { return lv >= b.range[0] && lv <= b.range[1]; })
        .map(function (b) { return b.name; }).join(' / ');
      h += '<div style="margin-bottom:14px">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">' +
        '<span class="badge d2">' + lv + ' 级</span>' +
        '<span class="muted">' + esc(band) + ' · ' + arr.length + ' 条</span></div>' +
        '<div>' + arr.map(function (p) {
          return '<span class="tag">' + esc(p[0]) + '<span class="muted"> · ' + esc(p[1]) + '</span></span>';
        }).join('') + '</div></div>';
    });
    h += '</div>';
    return h;
  }

  /* ---------------------------- 5.6 模板库 ---------------------------- */
  function viewTemplates() {
    var T = templates();
    if (!T.length) return '<div class="empty">模板数据尚未加载</div>';
    var cats = [];
    T.forEach(function (t) { if (cats.indexOf(t.c) < 0) cats.push(t.c); });

    var q = state.q.trim().toLowerCase();
    var list = T.filter(function (t) {
      if (state.tplCat && t.c !== state.tplCat) return false;
      if (!q) return true;
      return (t.n + ' ' + t.c + ' ' + (t.note || '') + ' ' + (t.code || '')).toLowerCase().indexOf(q) >= 0;
    });

    var h = pageHead('TEMPLATES · ' + T.length, '模板库：' + T.length + ' 个竞赛模板（唯一事实源）',
      '这一份合并了原 pro 站 43 条速查卡与 noi 的 56 条，补入 pro 独有 10 条后为 ' + T.length +
      ' 条。每条带大纲等级（lv）、复杂度（cx）与易错点，数据在 <a href="data/noi/templates.js" target="_blank" rel="noopener">data/noi/templates.js</a>。');

    h += '<div class="toolbar"><div class="chips">' +
      chip('全部', !state.tplCat, 'data-tcat=""') +
      cats.map(function (c) {
        var n = T.filter(function (t) { return t.c === c; }).length;
        return chip(c + ' ' + n, state.tplCat === c, 'data-tcat="' + esc(c) + '"');
      }).join('') +
      '</div><span class="count">' + list.length + ' / ' + T.length + ' 条</span></div>';

    h += '<div class="rows" style="gap:6px">';
    list.forEach(function (t, i) {
      h += '<details class="tpl"><summary>' +
        '<b>' + esc(t.n) + '</b>' +
        '<span class="badge" style="margin-left:auto">' + esc(t.c) + ' · L' + t.lv + ' · ' + esc(t.cx) + '</span>' +
        '</summary><div class="body"><pre class="code">' + esc(t.code) + '</pre>' +
        (t.note ? '<p class="note"><b>易错</b> · ' + esc(t.note) + '</p>' : '') +
        '</div></details>';
    });
    h += '</div>';
    return h;
  }

  /* ---------------------------- 5.7 知识库 ---------------------------- */
  function viewKb() {
    if (state.kbId) return viewKbArticle(state.kbId);
    var cats = Object.keys(kb());
    if (!cats.length) return '<div class="empty">知识库尚未加载</div>';

    var q = state.q.trim().toLowerCase();
    var all = kbFlat().filter(function (a) {
      if (state.kbCat && a.cat !== state.kbCat) return false;
      if (!q) return true;
      if (a.title.toLowerCase().indexOf(q) >= 0) return true;
      return a.blocks.some(function (b) { return (b.x || '').toLowerCase().indexOf(q) >= 0; });
    });

    var h = pageHead('KB · ' + COUNTS.kb, '知识库：' + COUNTS.kb + ' 篇（' + COUNTS.kbReadable + ' 篇含正文）/ ' + nf(totalChars()) + ' 字符',
      '来自 noi-2027-plan 的 assets/data/kb/*.js，按主题分 ' + cats.length +
      ' 组。正文块（h4 / p / li / code）就地渲染，不再跳转到源站；「文集」7 篇在源仓库只有标题，另给源站入口。');

    h += '<div class="toolbar"><div class="chips">' +
      chip('全部 ' + COUNTS.kb, !state.kbCat, 'data-kcat=""') +
      cats.map(function (c) { return chip(c + ' ' + kb()[c].length, state.kbCat === c, 'data-kcat="' + esc(c) + '"'); }).join('') +
      '</div><span class="count">' + all.length + ' 篇</span></div>';

    if (!all.length) return h + '<div class="empty">没有匹配的文章</div>';

    var groups = {};
    all.forEach(function (a) { (groups[a.cat] = groups[a.cat] || []).push(a); });

    Object.keys(groups).forEach(function (cat) {
      h += '<div class="panel"><div class="panel-hd"><span class="dot"></span>' + esc(cat) +
        '<span class="more muted">' + groups[cat].length + ' 篇</span></div><div class="kb-list">';
      groups[cat].forEach(function (a) {
        var ch = a.blocks.reduce(function (s, b) { return s + (b.x || '').length; }, 0);
        if (!ch) {
          h += '<a class="row" href="https://peter1384345.github.io/noi-2027-plan/kb.html" target="_blank" rel="noopener">' +
            '<span class="r-t">' + esc(a.title) + '</span><span class="r-x">正文在源站 ↗</span></a>';
          return;
        }
        h += '<a class="row" href="#/kb/' + esc(a.id) + '"><span class="r-t">' + esc(a.title) + '</span>' +
          '<span class="r-x">' + nf(ch) + ' 字</span></a>';
      });
      h += '</div></div>';
    });
    return h;
  }

  function viewKbArticle(id) {
    var a = kbById(id);
    if (!a) return '<div class="err">找不到文章：' + esc(id) + '</div>';
    var ch = a.blocks.reduce(function (s, b) { return s + (b.x || '').length; }, 0);

    var h = '<div class="toolbar"><a class="btn" href="#/kb">← 返回知识库</a>' +
      '<span class="count">' + esc(a.cat) + ' · ' + nf(ch) + ' 字 · ' + esc(a.id) + '</span></div>';
    h += '<div class="panel"><div class="reader"><h1>' + esc(a.title) + '</h1>' +
      '<div class="rmeta">' + esc(a.cat) + ' / ' + esc(a.id) + ' · 来源 noi-2027-plan/assets/data/kb</div>' +
      (ch ? renderBlocks(a.blocks)
        : '<p class="muted">该篇在源仓库的数据层中只有标题、没有正文块（「文集」类目）。' +
        '请到 <a href="https://peter1384345.github.io/noi-2027-plan/kb.html" target="_blank" rel="noopener">noi-2027-plan 知识库 ↗</a> 阅读。</p>') +
      '</div></div>';
    return h;
  }

  function renderBlocks(blocks) {
    var h = '', ulOpen = false;
    blocks.forEach(function (b) {
      var x = b.x || '';
      if (b.k === 'li') {
        if (!ulOpen) { h += '<ul>'; ulOpen = true; }
        h += '<li>' + esc(x) + '</li>';
        return;
      }
      if (ulOpen) { h += '</ul>'; ulOpen = false; }
      if (b.k === 'code') h += '<pre>' + esc(x) + '</pre>';
      else if (b.k === 'h4') h += '<h4>' + esc(x) + '</h4>';
      else if (b.k === 'h') h += '<h3>' + esc(x) + '</h3>';
      else h += '<p>' + esc(x) + '</p>';
    });
    if (ulOpen) h += '</ul>';
    return h;
  }

  /* ---------------------------- 5.8 56 周计划 ---------------------------- */
  function viewPlan() {
    var W = weeks();
    if (!W.length) return '<div class="empty">周计划尚未加载</div>';

    var h = pageHead('PLAN · ' + W.length, '56 周作战计划：' + phases().length + ' 个阶段',
      '2026.11.02 → 2027.11.28，与 CCF 赛历对齐（CSP-S 2027 第一轮 9/18、第二轮 10/30、NOIP 2027 11/27）。数据来自 <a href="data/noi/weeks.js" target="_blank" rel="noopener">data/noi/weeks.js</a>。');

    h += '<div class="grid c3" style="margin-bottom:16px">';
    phases().forEach(function (p) {
      h += '<div class="card"><h3>' + esc(p.id) + ' ' + esc(p.name) +
        ' <span class="badge">W' + p.range[0] + '–' + p.range[1] + '</span></h3>' +
        '<p>' + esc(p.goal) + '</p><div class="meta">验收 · ' + esc(p.out) + '</div></div>';
    });
    h += '</div>';

    h += '<div class="panel" style="padding:6px 8px"><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>周</th><th>起始</th><th>阶段</th><th>主题</th><th>知识点</th><th>任务</th><th>验收</th></tr></thead><tbody>';
    W.forEach(function (w) {
      h += '<tr><td class="id">W' + w.w + '</td><td class="id">' + esc(w.d) + '</td>' +
        '<td><span class="badge d2">' + esc(w.p) + '</span></td>' +
        '<td class="t">' + esc(w.t) + '</td>' +
        '<td class="dim">' + esc(w.kg) + '</td>' +
        '<td class="dim">' + esc(w.task) + '</td>' +
        '<td class="dim">' + esc(w.c) + '</td></tr>';
    });
    h += '</tbody></table></div></div>';
    return h;
  }

  /* ---------------------------- 5.9 每日讲义 ---------------------------- */
  function viewDaily() {
    var L = lessons();
    if (!L.length) return '<div class="empty">讲义索引尚未加载</div>';

    var urlByNo = {};
    var dl = CSP().dailyLinks || {};
    Object.keys(dl).forEach(function (k) {
      dl[k].forEach(function (e) { if (!urlByNo[e.no]) urlByNo[e.no] = e.url; });
    });

    var covered = {};
    L.forEach(function (l) { (l.topics || []).forEach(function (t) { covered[t] = (covered[t] || 0) + 1; }); });

    var h = pageHead('DAILY · ' + L.length, '每日讲义：' + L.length + ' 期「讲义 + 可编译实现」成对内容',
      '正文本体在 cpp-daily 仓库（不复制），这里只做索引与考点反向关联：<a href="data/daily/index.js" target="_blank" rel="noopener">data/daily/index.js</a> 与 ' +
      'round2 的 daily-links.js 是同一份映射的两个方向。共覆盖 ' + Object.keys(covered).length + ' 个考点。');

    h += '<div class="panel" style="padding:6px 8px"><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>期</th><th>主题</th><th>等级</th><th>覆盖考点</th><th>正文</th></tr></thead><tbody>';
    L.forEach(function (l) {
      var url = urlByNo[l.no] || ('https://github.com/Peter1384345/cpp-daily/blob/main/' +
        String(l.no).padStart(4, '0') + '_' + l.slug + '.md');
      h += '<tr><td class="id">' + String(l.no).padStart(4, '0') + '</td>' +
        '<td class="t">' + esc(l.title) + '</td>' +
        '<td><span class="badge">' + esc(l.level) + '</span></td>' +
        '<td>' + (l.topics || []).map(function (t) {
          return '<span class="tag">' + esc(sylName(t)) + '</span>';
        }).join('') + '</td>' +
        '<td><a href="' + esc(url) + '" target="_blank" rel="noopener">讲义 ↗</a> · ' +
        '<a href="' + esc(url.replace(/\.md$/, '.cpp')) + '" target="_blank" rel="noopener">源码 ↗</a></td></tr>';
    });
    h += '</tbody></table></div></div>';
    return h;
  }

  /* ======================= 6. 路由 ======================== */

  var state = { view: 'overview', arg: null, q: '', tier: '', sylMode: 'points', sylCat: '', tplCat: '', kbCat: '', kbId: null };

  var NEEDS = {
    overview: ['meta', 'problems', 'kb'],
    sites: [],
    dedup: [],
    problems: ['meta', 'problems'],
    syllabus: ['meta', 'problems'],
    templates: ['meta'],
    kb: ['meta', 'kb'],
    plan: ['meta'],
    daily: ['meta']
  };

  function parseHash() {
    var raw = (location.hash || '#/overview').replace(/^#\/?/, '');
    var parts = raw.split('/').filter(function (x) { return x !== ''; });
    var v = parts[0] || 'overview';
    var arg = parts[1] || null;
    if (v.indexOf('?') >= 0) v = v.split('?')[0];
    return { view: v, arg: arg ? decodeURIComponent(arg) : null };
  }

  function render() {
    var r = parseHash();
    if (!NEEDS[r.view]) r.view = 'overview';
    state.view = r.view;
    state.kbId = (r.view === 'kb' && r.arg) ? r.arg : null;
    renderNav(r.view);

    var box = byId('view');
    var needs = NEEDS[r.view] || [];
    if (needs.length && !needs.every(function (g) { return STORE.loaded[GROUPS[g][0]]; })) {
      box.innerHTML = '<div class="loading">正在装配数据层 · ' + esc(needs.join(' + ')) + ' …</div>';
    }

    var p = Promise.all(needs.map(ensure));
    p.then(function () {
      refreshCounts();
      renderNav(r.view);
      box.innerHTML = views[r.view]();
      byId('view').scrollTop = 0;
      window.scrollTo({ top: 0 });
    }).catch(function (e) {
      box.innerHTML = '<div class="err"><b>数据加载失败</b>：' + esc(e.message) +
        '<br>请确认通过静态服务器访问（node server.mjs），而不是直接双击 file:// 打开。</div>';
    });
  }

  var views = {
    overview: viewOverview,
    sites: viewSites,
    dedup: viewDedup,
    problems: viewProblems,
    syllabus: viewSyllabus,
    templates: viewTemplates,
    kb: viewKb,
    plan: viewPlan,
    daily: viewDaily
  };

  /* ======================= 7. 交互 ======================== */

  function bind() {
    window.addEventListener('hashchange', render);

    var q = byId('q');
    var timer = null;
    q.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        state.q = q.value;
        if (['problems', 'syllabus', 'templates', 'kb'].indexOf(state.view) >= 0) render();
      }, 140);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
      if (e.key === 'Escape' && document.activeElement === q) { q.value = ''; state.q = ''; q.blur(); render(); }
    });

    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-tier],[data-cat],[data-tcat],[data-kcat],[data-mode]') : null;
      if (!t) return;
      if (t.hasAttribute('data-tier')) { state.tier = t.getAttribute('data-tier'); render(); }
      else if (t.hasAttribute('data-cat')) { state.sylCat = t.getAttribute('data-cat'); render(); }
      else if (t.hasAttribute('data-tcat')) { state.tplCat = t.getAttribute('data-tcat'); render(); }
      else if (t.hasAttribute('data-kcat')) { state.kbCat = t.getAttribute('data-kcat'); render(); }
      else if (t.hasAttribute('data-mode')) { state.sylMode = t.getAttribute('data-mode'); render(); }
    });
  }

  bind();
  render();
})();
