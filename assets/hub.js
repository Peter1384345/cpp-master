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
      name: '路线图主站', repo: 'cpp-oi-roadmap', kind: '内嵌 + 4 阶段 28 专题已原生化',
      role: '四阶段路线 S0–S3、28 个专题、资源清单、年度赛历、FAQ',
      href: '#/roadmap', live: 'https://peter1384345.github.io/cpp-oi-roadmap/'
    },
    {
      name: 'CodeQuest 课程站', repo: 'codequest-cpp（已归档，副本在 roadmap/codequest）',
      kind: '内嵌（唯一副本）+ 28 天正文已原生化',
      role: '28 天学习路径、每天正文 + 2 道随堂题 + 实战任务、练习中心、仪表盘',
      href: '#/codequest', live: 'https://peter1384345.github.io/codequest-cpp/'
    },
    {
      name: '第一轮备考站', repo: 'csp-s-preparation', kind: '正文已原生化（13 页 + 30 题）',
      role: '13 个页面全文：计划、方法、路线、频次、三大题型、30 道真题单选',
      href: '#/first', live: 'https://peter1384345.github.io/csp-s-preparation/docs/'
    },
    {
      name: 'NOI 2027 一年计划工作台', repo: 'noi-2027-plan', kind: '数据层 / 书库 / 赛事已整合（工作台外链）',
      role: '56 周计划、73 篇知识库、41 本精选书 + 543 条书目索引、8 段晋级链路与 11 个赛历节点、1133 件资料库在线预览',
      href: 'https://peter1384345.github.io/noi-2027-plan/'
    },
    {
      name: '每日算法讲义', repo: 'cpp-daily', kind: '正文已原生化（19 期 + 配套 .cpp）',
      role: '19 期「讲义 + 可编译实现」成对内容源，WorkBuddy 日更',
      href: '#/daily', live: 'https://github.com/Peter1384345/cpp-daily'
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
      name: '第一轮真题 PDF', repo: 'csp-s-preparation · docs/papers', kind: '索引已整合（文件外链，CCF 版权）',
      role: '10 个文件：2021–2025 试题/答案 + 备考指南 + 社区整理版',
      href: '#/papers', live: 'https://github.com/Peter1384345/csp-s-preparation/tree/main/docs/papers'
    },
    {
      name: '资料实体库 files/', repo: 'noi-2027-plan · files/', kind: '清单索引已整合（实体外链，只增不改）',
      role: '1133 个文件 / 770 MB，文科理科资料与真题扫描件',
      href: '#/files', live: 'https://peter1384345.github.io/noi-2027-plan/archive.html'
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
    },
    {
      id: 'D11', title: '「36 个专题」是两个页面的手写数字，数据实为 28',
      evidence: 'roadmap/data/stages.js 只有 4 个阶段：S0 6 专题、S1 8 专题、S2 8 专题、S3 6 专题，合计 28；旧版站点矩阵与总览卡片却写着「36 个专题」。',
      action: '路线图页改为运行时实算（stages 的 topics 求和），台账里的数字同步改成 28；以后加专题不需要再改文案。'
    },
    {
      id: 'D12', title: '第一轮 13 页与 cpp-daily 19 期此前只有跳转，没有可读正文',
      evidence: '旧版 hub.js 里 csp-s-preparation/docs 只作为一条外链；每日讲义表格的「讲义/源码」都指向 github.com 的 blob 地址。',
      action: '只读提取为站内数据：data/first-round/pages.js（13 页）、data/first-round/quiz.js（30 题）、data/daily/lessons.js（19 期正文 + .cpp）。源仓库不改。'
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

  /* 数据文件彼此独立（各自挂到 window.* 命名空间），可并行下载；
     async=false 保证动态脚本按插入顺序执行，组内语义不变。 */
  function loadAll(list) {
    return Promise.all(list.map(loadScript));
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
    ],
    roadmap: [
      'roadmap/data/stages.js', 'roadmap/data/calendar.js',
      'roadmap/data/resources.js', 'roadmap/data/faq.js'
    ],
    codequest: ['data/codequest/days.js'],
    first: [
      'data/first-round/pages.js', 'data/first-round/quiz.js',
      'data/first-round/papers.js'
    ],
    lessons: ['data/daily/index.js', 'data/daily/lessons.js'],
    files: ['data/noi/files-manifest.js'],
    books: ['data/noi/books.js', 'data/noi/book-index.js'],
    bookmeta: ['data/noi/books.js'],
    contests: ['data/noi/books.js', 'data/noi/contests.js']
  };

  function ensure(group) {
    if (!STORE.pending[group]) {
      STORE.pending[group] = loadAll(GROUPS[group]).then(function () {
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
  function stages() { return window.STAGES || []; }
  function calendar() { return window.CALENDAR || []; }
  function resources() { return window.RESOURCES || []; }
  function faq() { return window.FAQ || []; }
  function cq() { return window.CODEQUEST || { days: [], meta: {} }; }
  function fr() { return window.FIRST_ROUND || { pages: [], meta: {} }; }
  function frQuiz() { return window.FIRST_QUIZ || { questions: [], meta: {} }; }
  function papers() { return window.PAPER_INDEX || { files: [], meta: {} }; }
  function dailyLessons() { return window.DAILY_LESSONS || { lessons: [], meta: {} }; }
  function fileManifest() { return window.FILE_MANIFEST || { files: [], count: 0, bytes: 0, byKind: {} }; }
  function books() { return window.BOOKS || { official: [], classic: [], online: [], local: [] }; }
  function bookIndex() { return window.BOOK_INDEX || { items: [], chapters: [], version: '', updated: '', total: 0 }; }
  function ladder() { return window.LADDER || []; }
  function contestCalendar() { return window.CONTEST_CALENDAR || []; }
  function contestRules() { return window.RULES || []; }
  function bookTotal() {
    var B = books();
    return ['official', 'classic', 'online', 'local'].reduce(function (s, k) { return s + (B[k] || []).length; }, 0);
  }

  function roadmapTopics() {
    return stages().reduce(function (a, s) { return a + (s.topics || []).length; }, 0);
  }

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
      kbReadable: kbFlat().filter(function (a) { return a.blocks.length > 0; }).length,
      topics: roadmapTopics(),
      courseDays: cq().days.length,
      frPages: fr().pages.length,
      frQuiz: frQuiz().questions.length,
      papers: papers().files.length,
      files: fileManifest().count || 0,
      lessonBodies: dailyLessons().lessons.length,
      books: bookTotal(),
      bookIndex: bookIndex().items.length,
      ladder: ladder().length,
      contestDays: contestCalendar().length,
      contestRules: contestRules().length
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
    { grp: '路线与课程' },
    { v: 'roadmap', ic: '⇢', t: 'OI 路线图', n: 'topics' },
    { v: 'contests', ic: '⌁', t: '赛事体系', n: 'ladder' },
    { v: 'codequest', ic: '▷', t: 'CodeQuest 28 天', n: 'courseDays' },
    { grp: '知识底座' },
    { v: 'syllabus', ic: '◎', t: '考点图谱', n: 'points' },
    { v: 'cards', ic: '❐', t: '知识卡', n: 'cards' },
    { v: 'templates', ic: '⌗', t: '模板库', n: 'templates' },
    { v: 'books', ic: '❏', t: '书库', n: 'books' },
    { v: 'kb', ic: '❑', t: '知识库', n: 'kb' },
    { v: 'plan', ic: '▤', t: '56 周计划', n: 'weeks' },
    { grp: '第一轮' },
    { v: 'first', ic: '◇', t: '第一轮复习', n: 'frPages' },
    { v: 'papers', ic: '⌸', t: '真题索引', n: 'papers' },
    { v: 'files', ic: '⌹', t: '资料库索引', n: 'files' },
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

  function pageHead(crumb, title, lead, actions) {
    return '<div class="page-hd' + (actions ? ' has-act' : '') + '">' +
      '<div class="ph-main"><div class="crumbs">' + esc(crumb) + '</div>' +
      '<h1>' + esc(title) + '</h1><p class="lead">' + lead + '</p></div>' +
      (actions ? '<div class="ph-act">' + actions + '</div>' : '') + '</div>';
  }

  /* ---------------------------- 5.1 总览 ---------------------------- */
  function viewOverview() {
    var P = problems(), S = syllabus();
    var C = Object.keys(cards()).length;
    var O = outline().length, T = templates().length;
    var W = weeks().length, L = lessons().length;
    var R = roadmapTopics(), Q = cq().days.length, F = fr().pages.length;
    var PA = papers().files.length, FM = fileManifest();
    var mapped = (CSP().syllabusMapMeta || {}).mapped || 0;
    var h = '';

    /* ---------- Hero：左文案 / 右运行时状态 ---------- */
    h += '<section class="hero"><div class="hero-grid">' +
      '<div class="hero-copy">' +
      '<div class="eyebrow">C++MASTER <span class="sep">/</span> 10 REPOSITORIES · 1 STATIC DIST</div>' +
      '<h1>十个仓库，<br>收成<em>一条</em>备考主线。</h1>' +
      '<p class="lead">CSP-J / CSP-S / NOIP 全链路静态站：<strong>可读正文全部进站</strong>，二进制与版权素材只做可检索索引。' +
      '第二轮 ' + P.length + ' 道题与参考实现、' + S.length + ' 条考点、' + C + ' 张知识卡、' +
      L + ' 期讲义、' + R + ' 个路线图专题——一个入口，全部到位。</p>' +
      '<div class="cta-row">' +
      '<a class="btn primary lg" href="#/problems">进入题库 <span class="ar">→</span></a>' +
      '<a class="btn lg" href="#/sites">站点矩阵</a>' +
      '<a class="btn ghost lg" href="round2/index.html" target="_blank" rel="noopener">第二轮控制台 ↗</a>' +
      '</div>' +
      '<div class="hero-foot">' +
      '<span><b>0</b> 构建步骤</span>' +
      '<span><b>0</b> 第三方依赖</span>' +
      '<span><b>GitHub Pages</b> 直出</span>' +
      '<span>数据以 <b>window.*</b> 注入</span>' +
      '</div></div>' +

      '<aside class="syscard" aria-label="运行时状态">' +
      '<div class="syscard-hd"><span class="dot load" data-sys="judge-dot" aria-hidden="true"></span>' +
      'System status<span class="live">LIVE</span></div>' +
      '<div class="syslist">' +
      '<div class="sysrow"><span class="k">当前版本</span><span class="v" data-sys="build-short">…</span>' +
      '<span class="sub" data-sys="build-msg">正在读取最新提交</span></div>' +
      '<div class="sysrow"><span class="k">构建时间</span><span class="v" data-sys="build-date">…</span></div>' +
      '<div class="sysrow"><span class="k">评测通道</span><span class="v" data-sys="judge">探测中</span>' +
      '<div class="bar"><i data-sys="judge-bar" style="width:0%"></i></div>' +
      '<span class="sub" data-sys="judge-sub">Wandbox · Compiler Explorer</span></div>' +
      '<div class="sysrow"><span class="k">本机进度</span><span class="v" data-sys="local">—</span>' +
      '<span class="sub" data-sys="local-sub">第二轮控制台提交记录</span></div>' +
      '<div class="sysrow"><span class="k">页面口径</span><span class="v">静态 · 实算</span>' +
      '<span class="sub">无后端 / 无数据库 / 无 CDN</span></div>' +
      '</div></aside>' +
      '</div></section>';

    /* ---------- 指标带：四个主指标 ---------- */
    h += '<div class="metrics">' +
      '<div class="metric acc"><div class="m-k">题库 / Problems</div><b>' + P.length + '<small>题</small></b>' +
      '<div class="m-sub">' + nf(tpCount()) + ' 个测试点 · 每题 5 点</div></div>' +
      '<div class="metric"><div class="m-k">知识底座 / Knowledge</div><b>' + S.length + '<small>考点</small></b>' +
      '<div class="m-sub">' + C + ' 张知识卡 · ' + O + ' 条大纲</div></div>' +
      '<div class="metric"><div class="m-k">内容生产 / Content</div><b>' + L + '<small>期讲义</small></b>' +
      '<div class="m-sub">' + COUNTS.kb + ' 篇知识库 · ' + T + ' 个模板</div></div>' +
      '<div class="metric"><div class="m-k">路线与课程 / Path</div><b>' + R + '<small>专题</small></b>' +
      '<div class="m-sub">' + Q + ' 天 CodeQuest · ' + F + ' 页第一轮</div></div>' +
      '</div>';

    /* ---------- 次级台账 ---------- */
    h += '<div class="ledger">' +
      '<div><span class="l-k">NOI 大纲</span><b>' + O + '<small>条</small></b><span class="l-src">data/noi</span></div>' +
      '<div><span class="l-k">代码模板</span><b>' + T + '<small>个</small></b><span class="l-src">data/noi</span></div>' +
      '<div><span class="l-k">周计划</span><b>' + W + '<small>周</small></b><span class="l-src">' + phases().length + ' 个阶段</span></div>' +
      '<div><span class="l-k">第一轮正文</span><b>' + F + '<small>页</small></b><span class="l-src">' + frQuiz().questions.length + ' 道真题</span></div>' +
      '<div><span class="l-k">真题索引</span><b>' + PA + '<small>份</small></b><span class="l-src">' + (papers().meta.bytes / 1048576).toFixed(1) + ' MB</span></div>' +
      '<div><span class="l-k">资料实体</span><b>' + nf(FM.count) + '<small>件</small></b><span class="l-src">' + (FM.bytes / 1048576).toFixed(0) + ' MB</span></div>' +
      '<div><span class="l-k">精选书库</span><b>' + bookTotal() + '<small>本</small></b><span class="l-src">官方 ' +
      (books().official || []).length + ' / 经典 ' + (books().classic || []).length + '</span></div>' +
      '<div><span class="l-k">赛事体系</span><b>' + ladder().length + '<small>段</small></b><span class="l-src">' +
      contestCalendar().length + ' 赛历 · ' + contestRules().length + ' 规则</span></div>' +
      '</div>';

    /* ---------- 01 链路 ---------- */
    var chain = [
      { no: 'L1 内容生产', t: '讲义 + 可编译实现成对生产', p: '每期一篇七段式讲义配一份多实现 .cpp，唯一「讲义与代码强绑定」的形态。', src: 'cpp-daily · ' + L + ' 期', href: '#/daily' },
      { no: 'L2 知识沉淀', t: '大纲字典 + 考点字典 + 知识卡', p: O + ' 条大纲、' + S.length + ' 条可命题考点、' + C + ' 张卡片、' + (CSP().prereq || []).length + ' 条前置边，两套 ID 用映射表打通。', src: 'data/noi + round2/js/data', href: '#/syllabus' },
      { no: 'L3 题库成型', t: P.length + ' 题 × 5 测试点，字段受契约约束', p: '题目 schema、测试点、参考实现、可视化脚本全部写在数据文件里。', src: 'round2/js/data/problems-*', href: '#/problems' },
      { no: 'L4 站点呈现', t: '零构建 SPA + 视图即正文', p: '第二轮是 hash 路由 SPA；路线图 / CodeQuest / 第一轮 / 讲义 / 题库 / 知识卡在本站 hash 路由里就地读。', src: 'round2 + assets/hub.js', href: '#/sites' },
      { no: 'L5 在线评测', t: 'Wandbox 主 + Compiler Explorer 备', p: '浏览器直连公共 API，按测试点给分；Worker 隔离运行，超时 terminate。', src: 'round2/js/core/judge.js', href: 'round2/index.html#/problems' },
      { no: 'L6 发布验证', t: 'GitHub Pages 直出 + 6 个校验脚本', p: 'verify / verify-cpp / verify-render / verify-starmap / verify-shared / verify-integration 在提交前跑通。', src: 'round2/tools + tools', href: 'round2/tools/verify.js' },
      { no: 'L7 归档治理', t: '5 个冻结仓库 + 只增不改资料库', p: '归档站、docs/legacy/ 不进重构；papers/ 与 files/ 只做可检索索引，不镜像二进制。', src: 'sites 台账', href: '#/sites' }
    ];
    h += '<div class="sec"><div class="sec-hd"><span class="sec-idx">01</span>' +
      '<h2 class="sec-title">全链路七层 · 每层的唯一事实源</h2>' +
      '<p class="sec-sub">内容生产 → 知识沉淀 → 题库成型 → 站点呈现 → 在线评测 → 发布验证 → 归档治理，点击任意一层进入对应板块。</p>' +
      '</div><div class="chain">';
    chain.forEach(function (c) {
      h += '<a class="step" href="' + c.href + '">' +
        '<div class="no">' + esc(c.no) + '</div><h4>' + esc(c.t) + '</h4>' +
        '<p>' + esc(c.p) + '</p><div class="src">' + esc(c.src) + '</div>' +
        '<span class="go" aria-hidden="true">→</span></a>';
    });
    h += '<a class="step more" href="#/sites"><div class="no">08 · 台账</div>' +
      '<h4>站点矩阵 · ' + SITES.length + ' 项资产</h4>' +
      '<p>每项资产的处理方式与边界：内嵌 / 原生化 / 清单索引 / 外链只读。</p>' +
      '<div class="src">打开台账 →</div></a>';
    h += '</div></div>';

    /* ---------- 02 入口 ---------- */
    h += '<div class="sec"><div class="sec-hd"><span class="sec-idx">02</span>' +
      '<h2 class="sec-title">八个成品入口</h2>' +
      '<p class="sec-sub">从刷题、路线、课程、书库到赛事与第一轮复习，每条路径都能直接落到可读正文。</p>' +
      '</div><div class="grid c2">';
    [
      { t: '第二轮备考控制台', d: '刷题 → 评测 → 知识点卡片 → 算法逐步可视化对比，一条闭环。', m: 'round2/ · ' + P.length + ' 题 · 双通道判题', href: 'round2/index.html' },
      { t: 'OI 路线图', d: 'S0 语言基础 → S1 CSP-J → S2 CSP-S → S3 NOIP，四阶段 ' + R + ' 个专题就地展开。', m: 'stages.js · ' + stages().length + ' 阶段', href: '#/roadmap' },
      { t: 'CodeQuest ' + Q + ' 天', d: '每天正文 + 要点 + 2 道随堂题（答案解析）+ 实战任务，视频走外链。', m: 'course-data-ext.js · ' + Q + ' 天', href: '#/codequest' },
      { t: '赛事体系', d: 'CSP 第一轮 → IOI 共 ' + ladder().length + ' 段晋级链路，配 ' + contestCalendar().length + ' 个赛历节点与 ' + contestRules().length + ' 条规则答疑。', m: 'contests.js · LADDER / CALENDAR / RULES', href: '#/contests' },
      { t: '书库（' + bookTotal() + ' 本精选）', d: '官方 / 经典 / 在线 / 本地四类精选，附作者、出版、年份、用途与备注；全书目索引可检索、可按章与等级过滤。', m: 'books.js · book_index', href: '#/books' },
      { t: '第一轮复习（' + F + ' 页）', d: '路线、频次、重点清单、阅读程序、完善程序、冲刺计划、考场守则 + ' + frQuiz().questions.length + ' 道真题单选。', m: 'csp-s-preparation/docs', href: '#/first' },
      { t: '题库与知识卡', d: P.length + ' 题题面 / 样例 / 测试点 / 参考实现，' + C + ' 张知识卡按考点 id 双向跳转。', m: 'round2/js/data', href: '#/problems' },
      { t: '真题与资料索引', d: PA + ' 份真题 PDF、' + nf(FM.count) + ' 件资料实体：可检索，文件不复制（版权与体积原因已注明）。', m: 'papers · files 清单', href: '#/papers' }
    ].forEach(function (c) {
      h += '<a class="card" href="' + c.href + '"><h3>' + esc(c.t) +
        '</h3><p>' + esc(c.d) + '</p><div class="meta">' + esc(c.m) + ' →</div>' +
        '<span class="go" aria-hidden="true">↗</span></a>';
    });
    h += '</div></div>';

    /* ---------- 03 动作 ---------- */
    h += '<div class="sec"><div class="sec-hd"><span class="sec-idx">03</span>' +
      '<h2 class="sec-title">本次整合的五个动作</h2>' +
      '<p class="sec-sub">只留一份、正文进站、数据打通、二进制只索引、数字实算——每条都能在站内核对。</p>' +
      '</div><div class="acts">' +
      '<div class="act"><span class="a-no">01</span><h4>只留一份</h4>' +
      '<p>题库、判题内核、知识卡、模板、大纲、周计划、知识库各保留唯一一份；CodeQuest 两处逐字节相同的副本（134 个文件，聚合 md5 一致）只留 roadmap 内那份。</p>' +
      '<div class="a-meta">证据与处置 · <a href="#/dedup">去重清单 D1–D12</a></div></div>' +
      '<div class="act"><span class="a-no">02</span><h4>正文进站</h4>' +
      '<p>第一轮 ' + F + ' 页、CodeQuest ' + Q + ' 天、cpp-daily ' + L + ' 期、路线图 ' + R +
      ' 个专题、' + C + ' 张知识卡、' + P.length + ' 道题的题面与参考实现，全部就地渲染，不再靠跳转充数。</p>' +
      '<div class="a-meta">第一轮 / CodeQuest / 讲义 / 路线图 / 题库 / 知识卡</div></div>' +
      '<div class="act"><span class="a-no">03</span><h4>数据打通</h4>' +
      '<p>考点与大纲用映射表并列呈现（' + mapped + '/' + S.length +
      ' 条有对应），考点页直接显示引用题目数、知识卡与讲义深链，不再各站各说一套。</p>' +
      '<div class="a-meta">考点图谱 / 知识卡 / 讲义互链</div></div>' +
      '<div class="act"><span class="a-no">04</span><h4>二进制只索引</h4>' +
      '<p>' + PA + ' 份真题 PDF（CCF 版权）与 ' + nf(FM.count) + ' 件资料实体（' + (FM.bytes / 1048576).toFixed(0) +
      ' MB）只做可检索索引：登记元数据 + 链接源站，不复制本体，不编造替代正文。</p>' +
      '<div class="a-meta"><a href="#/papers">真题索引</a> · <a href="#/files">资料库索引</a></div></div>' +
      '<div class="act"><span class="a-no">05</span><h4>数字实算</h4>' +
      '<p>页面所有计数在运行时从数据文件读出，不写死。靠实算修掉了「36 个专题（实为 ' + R +
      '）」与「模板 48 / 56 / ' + T + '」两处口径漂移。</p>' +
      '<div class="a-meta">数据体检表见下</div></div>' +
      '</div></div>';

    /* ---------- 04 数据体检 ---------- */
    h += '<div class="sec"><div class="sec-hd"><span class="sec-idx">04</span>' +
      '<h2 class="sec-title">数据体检（本页实算）</h2>' +
      '<p class="sec-sub">每项资产的实测值、唯一来源与校验方式；数字随数据文件变化，不在模板里写死。</p>' +
      '</div><div class="panel edge"><div class="panel-hd"><span class="dot"></span>资产台账' +
      '<span class="more muted">运行时读取</span></div>' +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>资产</th><th>实测</th><th>唯一来源</th><th>校验方式</th></tr></thead><tbody>' +
      drow('题目', P.length + ' 题 / ' + tpCount() + ' 测试点', 'round2/js/data/problems-A..J.js', 'round2/tools/verify.js（逐测试点跑参考实现）') +
      drow('考纲考点', S.length + ' 条', 'round2/js/data/syllabus.js', 'verify.js 校验 id 合法与被引用') +
      drow('知识卡', C + ' 张（键 = 考点 id）', 'round2/js/data/cards-A..C.js', 'verify.js 校验覆盖率') +
      drow('依赖边', (CSP().prereq || []).length + ' 条', 'round2/js/data/relations.js', 'verify-starmap.js（星图布局）') +
      drow('大纲条目', O + ' 条（1–10 级）', 'data/noi/syllabus.js', 'check-map-outline.js（映射表与大纲对账）') +
      drow('考点↔大纲映射', Object.keys(CSP().syllabusMap || {}).length + ' 键（' + mapped + ' 有对应）', 'round2/js/data/syllabus-map.js', 'check-map-outline.js') +
      drow('代码模板', T + ' 个', 'data/noi/templates.js', '页面实算数组长度') +
      drow('周计划', W + ' 周 / ' + phases().length + ' 阶段', 'data/noi/weeks.js', '页面实算') +
      drow('知识库', COUNTS.kb + ' 篇 / ' + nf(totalChars()) + ' 字符', 'data/kb/*.js', '页面实算') +
      drow('每日讲义', L + ' 期（正文已进站）', 'data/daily/index.js + lessons.js', 'tools/verify-integration.js 对账') +
      drow('路线图专题', R + ' 个 / ' + stages().length + ' 阶段', 'roadmap/data/stages.js', '页面实算（旧文案写 36，已纠正）') +
      drow('CodeQuest', Q + ' 天 / ' + cq().days.reduce(function (a, d) { return a + d.quizzes.length; }, 0) + ' 道随堂题', 'data/codequest/days.js', 'tools/verify-integration.js 对账') +
      drow('第一轮', F + ' 页 / ' + frQuiz().questions.length + ' 道真题', 'data/first-round/*.js', 'tools/verify-integration.js 对账') +
      drow('真题索引', PA + ' 个文件 / ' + (papers().meta.bytes / 1048576).toFixed(1) + ' MB', 'data/first-round/papers.js', 'sha256 前 16 位可核对') +
      drow('资料库索引', nf(FM.count) + ' 件 / ' + (FM.bytes / 1048576).toFixed(0) + ' MB', 'data/noi/files-manifest.js', '清单原样复制，不含文件本体') +
      '</tbody></table></div></div></div>';

    return h;
  }

  function drow(a, b, c, d) {
    return '<tr><td class="t">' + esc(a) + '</td><td>' + esc(b) + '</td>' +
      '<td class="id">' + esc(c) + '</td><td class="dim">' + esc(d) + '</td></tr>';
  }

  /* ---------------------------- 5.0 视图通用件 ---------------------------- */

  /* 一级视图头：面包屑 + 标题 + 导语 + 右侧动作 */
  function statline(items) {
    return '<div class="statline">' + items.map(function (it) {
      return '<div><span class="s-k">' + esc(it.k) + '</span>' +
        '<span class="s-v">' + it.v + (it.u ? '<small>' + esc(it.u) + '</small>' : '') + '</span>' +
        (it.s ? '<span class="s-s">' + esc(it.s) + '</span>' : '') + '</div>';
    }).join('') + '</div>';
  }

  /* 统一过滤条：维度标签 + chips + 实算计数 */
  function filters(groups, count) {
    return '<div class="filters">' + groups.map(function (g, i) {
      return (i ? '<span class="f-sep" aria-hidden="true"></span>' : '') +
        '<span class="f-label">' + esc(g.label) + '</span>' +
        '<div class="chips">' + g.chips + '</div>';
    }).join('') + (count ? '<span class="count">' + count + '</span>' : '') + '</div>';
  }

  function emptyBox(title, sub, action) {
    return '<div class="empty"><span class="e-ic" aria-hidden="true">◌</span>' +
      '<b>' + esc(title) + '</b>' +
      (sub ? '<span class="e-sub">' + sub + '</span>' : '') +
      (action || '') + '</div>';
  }

  function skelList(n) {
    var h = '<div class="skel" aria-hidden="true">';
    for (var i = 0; i < (n || 7); i++) h += '<div class="skel-row"></div>';
    return h + '</div>';
  }

  function readerHead(kicker, title, sub, meta) {
    return '<div class="reader-hd">' +
      '<div class="rh-k">' + esc(kicker) + '</div>' +
      '<h1>' + esc(title) + '</h1>' +
      (sub ? '<p class="rh-sub">' + sub + '</p>' : '') +
      (meta ? '<div class="rh-meta">' + meta + '</div>' : '') +
      '</div>';
  }

  function ktag(id) {
    return '<a class="tag" href="#/cards/' + esc(id) + '" title="' + esc(id) + '">' + esc(sylName(id)) + '</a>';
  }

  function chip(label, on, attr) {
    return '<button class="chip' + (on ? ' on' : '') + '" ' + attr + '>' + esc(label) + '</button>';
  }

  function dcls(d) {
    return d <= 1 ? 'd1' : d <= 2 ? 'd2' : d <= 4 ? 'd3' : 'd4';
  }

  function knowledgeCoverage() {
    var seen = {};
    problems().forEach(function (p) {
      (p.knowledge || []).forEach(function (k) { seen[k] = 1; });
    });
    return Object.keys(seen).length;
  }

  /* ---------------------------- 5.0b 文集索引 ---------------------------- */
  /* 「文集」8 章在源数据里只有第八章带正文块；该数据块按「第一章…第八章」
     顺序收录全部八章，并在每章开头标注「来源：作者《原文》，发布于 日期。原文：URL」。
     这里从同一份数据解析出处，不新建、不手写来源表。 */
  var ESSAY_SRC = null;
  function essaySources() {
    if (ESSAY_SRC) return ESSAY_SRC;
    var blocks = [];
    (kb()['文集'] || []).forEach(function (a) {
      if ((a.blocks || []).length) blocks = a.blocks;
    });
    var re = /^来源：(.+?)《(.+?)》，发布于\s*([0-9-]+)。原文：(\S+)$/;
    var out = [];
    blocks.forEach(function (b) {
      var m = re.exec(b.x || '');
      if (m) out.push({ author: m[1], orig: m[2], date: m[3], url: m[4] });
    });
    ESSAY_SRC = out;
    return out;
  }

  function essayIndex() {
    var list = kb()['文集'] || [];
    var src = essaySources();
    return list.map(function (a, i) {
      return { art: a, src: src[i] || null, no: i + 1 };
    });
  }

  function essayIndexHtml(only) {
    var rows = essayIndex().filter(function (e) { return !only || only.indexOf(e.art.id) >= 0; });
    var h = '<div class="notebox"><span class="nb-k">来源</span><span>' +
      '八章均来自博客园（cnblogs.com）的公开文章，<b>第三方博客，仅索引不转载</b>：' +
      '站内只登记作者、发布日期与原文链接，正文不复制、不改写、不二次分发。' +
      '正文块在源数据里并入第八章合集，因此第 1–7 章在下方标为「正文并入合集」，不是缺页。</span></div>';
    h += '<div class="essay-list">';
    rows.forEach(function (e) {
      var s = e.src;
      h += '<div class="essay-row">' +
        '<span class="e-no">' + String(e.no).padStart(2, '0') + '</span>' +
        '<div><a class="e-t" href="#/kb/' + esc(e.art.id) + '">' + esc(e.art.title) + '</a>' +
        '<div class="e-o">' + (s ? '原文《' + esc(s.orig) + '》 · 正文并入合集' : '源数据未记录出处') + '</div></div>' +
        '<span class="e-a">' + (s ? esc(s.author) + '<br>' + esc(s.date) : '—') + '</span>' +
        '<span class="e-l">' + (s ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">原文 ↗</a>' : '') + '</span>' +
        '</div>';
    });
    return h + '</div>';
  }

  function essayArticle(a, ch) {
    var list = kb()['文集'] || [];
    var idx = -1;
    list.forEach(function (x, i) { if (x.id === a.id) idx = i; });
    var e = essayIndex()[idx];
    var s = e && e.src;

    if (ch) {
      return '<div class="panel"><div class="reader">' +
        readerHead('ESSAY · 文集合集', a.title,
          '八章正文在源数据里集中在第八章这一篇，本页整篇就地渲染；每章开头的「来源」行即原文出处。',
          (s ? '<span>作者 ' + esc(s.author) + '</span><span>' + esc(s.date) + '</span>' +
            '<a class="tag" href="' + esc(s.url) + '" target="_blank" rel="noopener">原文 ↗</a>' : '') +
          '<span>' + nf(ch) + ' 字符</span><span>' + a.blocks.length + ' 个正文块</span>') +
        '<div class="notebox"><span class="nb-k">声明</span><span>' +
        '<b>第三方博客，仅索引不转载</b>：正文由 noi-2027-plan 数据层转存，本站不改写；引用与转载请回原文。' +
        '第 1–7 章的出处索引见 <a href="#/kb">知识库 · 文集</a>。</span></div>' +
        renderBlocks(a.blocks) +
        '</div></div>';
    }

    return '<div class="panel"><div class="reader">' +
      readerHead('ESSAY · 文集索引', a.title,
        '本章在源数据里只有标题、没有独立正文块。本页是可核对的出处索引，不是转载正文。',
        (s ? '<span>作者 ' + esc(s.author) + '</span><span>' + esc(s.date) + '</span>' +
          '<span>第 ' + (idx + 1) + ' / 8 章</span>' : '<span>源数据未记录出处</span>')) +
      '<div class="kv">' +
      '<div><dt>作者</dt><dd>' + (s ? esc(s.author) : '—') + '</dd></div>' +
      '<div><dt>发布日期</dt><dd>' + (s ? esc(s.date) : '—') + '</dd></div>' +
      '<div><dt>原文标题</dt><dd>' + (s ? esc(s.orig) : '—') + '</dd></div>' +
      '<div><dt>正文位置</dt><dd>第八章合集</dd></div>' +
      '</div>' +
      '<div class="notebox"><span class="nb-k">声明</span><span>' +
      '<b>第三方博客，仅索引不转载</b>：本站没有该章的独立正文，也不会用摘要或改写冒充正文；' +
      '原文在博客园，正文可在第八章合集里就地阅读。</span></div>' +
      '<div class="cta-row">' +
      '<a class="btn primary" href="#/kb/essay-07">读第八章合集正文</a>' +
      (s ? '<a class="btn" href="' + esc(s.url) + '" target="_blank" rel="noopener">去博客园读原文 ↗</a>' : '') +
      '<a class="btn ghost" href="#/kb">返回知识库</a></div>' +
      '<p class="muted">为什么第 1–7 章没有独立正文：源数据把八章合并进了第八章的 blocks，' +
      '每章以「来源：…」行分隔；整合站不在展示层重新切分正文，避免制造第二份事实源。</p>' +
      '</div></div>';
  }

  /* ---------------------------- 5.2 站点矩阵 ---------------------------- */
  function siteKind(kind) {
    if (/^外链/.test(kind)) return 'ext';
    if (/^(索引|清单索引)/.test(kind)) return 'index';
    if (/^内嵌/.test(kind)) return 'inline';
    return 'native';
  }

  var SITE_GROUPS = {
    inline: { name: '内嵌 · 随本站一起发布', desc: '整站或整段页面直接进本仓库，离线可开，改动随主线同步。' },
    native: { name: '原生化 · 正文已进站', desc: '正文被提取成站内数据，在 hash 路由里就地渲染，不再靠跳转充数。' },
    index: { name: '索引 · 只登记元数据', desc: '二进制与版权素材只登记年份 / 字节数 / 哈希并外链源站，不做二次分发。' },
    ext: { name: '外链 · 归档只读', desc: '已合并归档的仓库保留页面供溯源，不再演进；功能改动一律回主线。' }
  };

  function viewSites() {
    var by = { inline: [], native: [], index: [], ext: [] };
    SITES.forEach(function (s) { by[siteKind(s.kind)].push(s); });

    var h = pageHead('SITES', '站点矩阵：' + SITES.length + ' 项资产的真实处理方式',
      '每一项都标注了它是「内嵌」「正文已原生化」「清单索引已整合」还是「外链只读」。可读的正文都进了站；' +
      '二进制与版权素材（真题 PDF、资料实体库）只做索引并外链——这是仓库治理边界，不是遗漏。',
      '<a class="btn" href="#/dedup">看去重证据 D1–D' + DEDUP.length + '</a>' +
      '<a class="btn" href="#/files">资料库清单</a>');

    h += statline([
      { k: '资产', v: SITES.length, u: '项', s: '覆盖 10 个仓库' },
      { k: '内嵌', v: by.inline.length, u: '项', s: '本仓库直接发布' },
      { k: '原生化', v: by.native.length, u: '项', s: '正文已进站' },
      { k: '索引', v: by.index.length, u: '项', s: '二进制只登记' },
      { k: '外链归档', v: by.ext.length, u: '项', s: '只读溯源' }
    ]);

    ['inline', 'native', 'index', 'ext'].forEach(function (k) {
      var g = SITE_GROUPS[k], arr = by[k];
      if (!arr.length) return;
      h += '<div class="grp-hd"><b>' + esc(g.name) + '</b>' +
        '<span class="g-s">' + esc(g.desc) + '</span>' +
        '<span class="g-n">' + arr.length + ' 项</span></div>';
      h += '<div class="grid c3">';
      arr.forEach(function (s) {
        var inner = s.href.charAt(0) === '#';
        h += '<div class="card">' +
          '<h3>' + esc(s.name) +
          '<span class="badge ' + (k === 'ext' ? 'no' : k === 'index' ? 'd3' : 'ok') + '" style="margin-left:auto">' +
          (k === 'inline' ? '内嵌' : k === 'native' ? '原生化' : k === 'index' ? '索引' : '外链') + '</span></h3>' +
          '<div class="c-stats"><span>' + esc(s.repo) + '</span></div>' +
          '<p>' + esc(s.role) + '</p>' +
          '<div class="meta">' +
          (inner ? '<a href="' + esc(s.href) + '">站内打开 →</a>'
            : '<a href="' + esc(s.href) + '" target="_blank" rel="noopener">打开 ↗</a>') +
          (s.live ? '<br><span class="muted" style="font-size:10px;word-break:break-all">' + esc(s.live) + '</span>' : '') +
          '</div></div>';
      });
      h += '</div>';
    });

    h += '<div class="panel" style="margin-top:16px"><div class="panel-hd"><span class="dot"></span>为什么这样切边界</div>' +
      '<div class="grid c3">' +
      '<div class="card"><h3>归档站不改功能</h3><p>codequest-cpp、csp-s-first-round、csp-s-2026-pro、csp-s-2026-review、csp-s-second-round 保留页面供溯源，功能一律回到 round2 / preparation / roadmap 主线。</p></div>' +
      '<div class="card"><h3>papers/ 只索引</h3><p>真题 PDF 版权归 CCF，属第三方素材；本仓库只登记 ' + papers().files.length +
      ' 个文件的年份 / 类型 / 字节数 / sha256，链接源站，不做二次分发。</p></div>' +
      '<div class="card"><h3>files/ 只索引</h3><p>' + nf(fileManifest().count) +
      ' 件资料实体仍在 noi-2027-plan 内，本仓库只复制清单（可检索），正文阅读回 archive.html。</p></div>' +
      '</div></div>';
    return h;
  }

  /* ---------------------------- 5.3 去重清单 ---------------------------- */
  function viewDedup() {
    var h = pageHead('DEDUP', '去重清单：' + DEDUP.length + ' 项重复实现与处置',
      '每一条都给出可核对的证据与处置方式。被剔除的东西不再出现在本仓库，只在「站点矩阵」留外链；' +
      '只看处置、不看证据的话，等于把治理结论当成了事实。',
      '<a class="btn" href="#/sites">对照站点矩阵</a>');

    h += statline([
      { k: '重复项', v: DEDUP.length, u: '条', s: 'D1–D' + DEDUP.length },
      { k: '证据形式', v: '3', u: '类', s: 'md5 / sha256 / 实算计数' },
      { k: '归档仓库', v: '5', u: '个', s: '只保留页面' },
      { k: '不含目录', v: '4', u: '类', s: 'papers · files · legacy · vendor' }
    ]);

    h += '<div class="panel">';
    DEDUP.forEach(function (d) {
      h += '<div class="dd"><div class="dd-hd"><span class="badge d3">' + esc(d.id) + '</span>' +
        '<h3>' + esc(d.title) + '</h3></div>' +
        '<div class="ev"><span class="lbl">证据</span><span>' + esc(d.evidence) + '</span></div>' +
        '<div class="ac"><span class="lbl">处置</span><span>' + esc(d.action) + '</span></div></div>';
    });
    h += '</div>';

    h += '<div class="panel"><div class="panel-hd"><span class="dot"></span>本仓库明确不含的目录</div>' +
      '<div class="grid c2">' +
      '<div class="card"><h3>round2/docs/legacy/</h3><p>pro / review / second-round 三份只读存档（源仓库保留，本仓库不复制）。</p><div class="meta">约 692 KB</div></div>' +
      '<div class="card"><h3>papers/ 与 docs/papers/</h3><p>' + papers().files.length + ' 份真题 PDF 与指南（CCF 版权），只外链。</p><div class="meta">约 ' + (papers().meta.bytes / 1048576).toFixed(1) + ' MB</div></div>' +
      '<div class="card"><h3>noi-2027-plan/files/</h3><p>' + nf(fileManifest().count) + ' 件资料实体，只增不改，不进本仓库。</p><div class="meta">' + (fileManifest().bytes / 1048576).toFixed(0) + ' MB</div></div>' +
      '<div class="card"><h3>vendor/ 与字体副本</h3><p>MiniSearch / docx-preview / SheetJS / Prism 与两套 _shared/fonts 留在各自站点；整合站用系统字体。</p><div class="meta">约 1.2 MB + 字体</div></div>' +
      '</div></div>';
    return h;
  }

  /* ---------------------------- 5.4 题库 ---------------------------- */
  function viewProblems() {
    var P = problems();
    if (!P.length) return skelList(8);

    var tiers = [], dist = {};
    P.forEach(function (p) {
      if (tiers.indexOf(p.tier) < 0) tiers.push(p.tier);
      dist[p.tier] = (dist[p.tier] || 0) + 1;
    });

    var q = state.q.trim().toLowerCase();
    var list = P.filter(function (p) {
      if (state.tier && p.tier !== state.tier) return false;
      if (!q) return true;
      var hay = (p.id + ' ' + p.title + ' ' + p.tier + ' ' + (p.statement || '') + ' ' +
        (p.knowledge || []).map(sylName).join(' ')).toLowerCase();
      return hay.indexOf(q) >= 0;
    });

    var h = pageHead('PROBLEMS · ' + P.length, '题库：' + P.length + ' 题 / ' + nf(tpCount()) + ' 个测试点',
      '题面、输入输出、样例、测试点与参考实现都就地渲染，数据仍是 round2 的 ' +
      '<a href="round2/js/data/problems-A.js" target="_blank" rel="noopener">problems-A..J.js</a> 那一份。' +
      '在站内读题，需要真正提交运行时再去第二轮控制台。',
      '<a class="btn" href="#/syllabus">按考点找题</a>' +
      '<a class="btn primary" href="round2/index.html#/problems" target="_blank" rel="noopener">第二轮控制台 ↗</a>');

    h += statline([
      { k: '题目', v: P.length, u: '题' },
      { k: '测试点', v: nf(tpCount()), u: '个', s: '每题 5 点' },
      { k: '难度档', v: tiers.length, u: '档', s: tiers.join(' / ') },
      { k: '被引用考点', v: knowledgeCoverage(), u: '条', s: '考点表共 ' + syllabus().length + ' 条' },
      { k: '参考实现', v: P.filter(function (p) { return p.std && p.std.code; }).length, u: '题', s: 'C++17' }
    ]);

    h += filters([
      {
        label: '难度', chips: chip('全部 ' + P.length, !state.tier, 'data-tier=""') +
          tiers.map(function (t) { return chip(t + ' ' + dist[t], state.tier === t, 'data-tier="' + esc(t) + '"'); }).join('')
      }
    ], list.length + ' / ' + P.length + ' 题');

    if (!list.length) {
      return h + emptyBox('没有匹配的题目',
        '当前筛选：难度 ' + esc(state.tier || '全部') + ' · 关键词「' + esc(state.q) + '」。换一个考点名或清空筛选。',
        '<button class="btn" data-reset>清空筛选</button>');
    }

    h += '<div class="plist">';
    list.forEach(function (p) {
      var ks = p.knowledge || [];
      h += '<div class="prow">' +
        '<span class="p-id">' + esc(p.id.toUpperCase()) + '</span>' +
        '<div class="p-main"><a class="p-t" href="#/problem/' + esc(p.id) + '">' + esc(p.title) + '</a>' +
        '<div class="p-tags">' + ks.slice(0, 3).map(ktag).join('') +
        (ks.length > 3 ? '<span class="tag">+' + (ks.length - 3) + '</span>' : '') + '</div></div>' +
        '<div class="p-diff"><span class="badge ' + dcls(p.diff) + '">' + esc(p.tier) + '</span>' +
        '<span class="dbar"><i style="width:' + (p.diff * 20) + '%"></i></span></div>' +
        '<span class="p-n">' + (p.tests || []).length + ' 点</span>' +
        '<div class="p-act"><a href="#/problem/' + esc(p.id) + '">题解</a>' +
        '<a href="round2/index.html#/problem/' + esc(p.id) + '" target="_blank" rel="noopener">评测 ↗</a></div>' +
        '</div>';
    });
    h += '</div>';
    h += '<p class="muted" style="margin-top:12px">难度同时给出 <code>tier</code> 与 <code>diff</code>（1–5）两列，' +
      '判题器读的也是这一份数据；题面里的样例即测试点 1。</p>';
    return h;
  }

  function viewProblem(id) {
    var P = problems();
    var p = P.filter(function (x) { return x.id === id; })[0];
    if (!p) {
      return '<div class="err"><b>找不到题目：' + esc(id) + '</b>' +
        '<a class="btn" href="#/problems">返回题库</a></div>';
    }

    var idx = P.indexOf(p), prev = P[idx - 1], next = P[idx + 1];
    var ks = p.knowledge || [];
    var lim = p.limits || {};

    var h = '<div class="toolbar"><a class="btn" href="#/problems">← 题库</a>' +
      (prev ? '<a class="btn" href="#/problem/' + esc(prev.id) + '">← ' + esc(prev.id.toUpperCase()) + '</a>' : '') +
      (next ? '<a class="btn" href="#/problem/' + esc(next.id) + '">' + esc(next.id.toUpperCase()) + ' →</a>' : '') +
      '<a class="btn primary" href="round2/index.html#/problem/' + esc(p.id) + '" target="_blank" rel="noopener">去评测 ↗</a>' +
      '<span class="count">' + (idx + 1) + ' / ' + P.length + ' · ' + esc(p.id.toUpperCase()) + '</span></div>';

    h += '<article class="panel"><div class="reader">' +
      readerHead('PROBLEM · 第二轮题库 · ' + esc(p.tier), p.title, '',
        '<span class="badge ' + dcls(p.diff) + '">' + esc(p.tier) + '</span>' +
        '<span class="dbar" style="width:52px;flex:none"><i style="width:' + (p.diff * 20) + '%"></i></span>' +
        '<span>难度 ' + p.diff + '/5</span>' +
        '<span>时间 ' + esc(lim.time || '—') + '</span>' +
        '<span>内存 ' + esc(lim.memory || '—') + '</span>' +
        '<span>测试点 ' + (p.tests || []).length + '</span>' +
        ks.map(ktag).join('')) +

      '<h4>题目描述</h4><div class="stmt">' + esc(p.statement || '') + '</div>' +
      '<h4>输入格式</h4><div class="stmt">' + esc(p.inputFormat || '') + '</div>' +
      '<h4>输出格式</h4><div class="stmt">' + esc(p.outputFormat || '') + '</div>' +
      '<h4>样例</h4>';

    (p.samples || []).forEach(function (s, i) {
      h += '<div class="sample"><div><b>输入 ' + (i + 1) + '</b><pre>' + esc(s.input || '') + '</pre></div>' +
        '<div><b>输出 ' + (i + 1) + '</b><pre>' + esc(s.output || '') + '</pre></div></div>' +
        (s.explain ? '<p class="note"><b>说明</b> · ' + esc(s.explain) + '</p>' : '');
    });

    h += '<h4>测试点（' + (p.tests || []).length + ' 个）</h4>' +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>#</th><th>输入</th><th>期望输出</th><th>分值</th></tr></thead><tbody>';
    (p.tests || []).forEach(function (t, i) {
      h += '<tr><td class="id">' + (i + 1) + '</td><td><code>' + esc(t.input) + '</code></td>' +
        '<td><code>' + esc(t.output) + '</code></td><td class="id">' + t.score + '</td></tr>';
    });
    h += '</tbody></table></div>';

    if (p.algo && p.algo.title) {
      h += '<h4>算法思路</h4><p>' + esc(p.algo.title) + '</p>' +
        (p.algo.viz && p.algo.viz.input
          ? '<p class="muted">可视化样例输入 <code>' + esc(p.algo.viz.input) + '</code>，' +
          '可在第二轮控制台按步播放（逐步可视化脚本在数据层的 <code>algo.viz</code> 字段）。</p>'
          : '<p class="muted">逐步可视化脚本在数据层的 <code>algo.viz</code> 字段，可在第二轮控制台按步播放。</p>');
    }

    if (p.std && p.std.code) {
      h += '<details class="tpl" style="margin-top:16px"><summary><b>参考实现（std）</b>' +
        '<span class="t-badges"><span class="badge">C++17</span>' +
        '<span class="badge solid">' + p.std.code.split('\n').length + ' 行</span></span></summary>' +
        '<div class="body"><pre class="code">' + esc(p.std.code) + '</pre></div></details>';
    }

    h += '<div class="cta-row" style="margin-top:18px">' +
      '<a class="btn primary" href="round2/index.html#/problem/' + esc(p.id) + '" target="_blank" rel="noopener">在第二轮控制台提交 ↗</a>' +
      (prev ? '<a class="btn" href="#/problem/' + esc(prev.id) + '">← ' + esc(prev.title) + '</a>' : '') +
      (next ? '<a class="btn" href="#/problem/' + esc(next.id) + '">' + esc(next.title) + ' →</a>' : '') +
      '</div></div></article>';
    return h;
  }

  /* ---------------------------- 5.5 考点图谱 ---------------------------- */
  function viewSyllabus() {
    if (state.sylMode === 'outline') return viewOutline();
    var S = syllabus();
    if (!S.length) return skelList(6);

    var cats = [];
    S.forEach(function (s) { if (cats.indexOf(s.cat) < 0) cats.push(s.cat); });

    var refBy = {};
    problems().forEach(function (p) {
      (p.knowledge || []).forEach(function (k) { (refBy[k] = refBy[k] || []).push(p); });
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

    var withQ = S.filter(function (s) { return (refBy[s.id] || []).length > 0; }).length;

    var h = pageHead('SYLLABUS · ' + S.length, '考点图谱：' + S.length + ' 条可命题考点 ↔ ' + outline().length + ' 条 NOI 大纲',
      '两套字典粒度不同、ID 体系不同：第二轮用 <code>basic.prefix</code> 这类稳定 id（被 ' + problems().length +
      ' 道题、' + Object.keys(cards()).length + ' 张卡、' + (CSP().prereq || []).length + ' 条依赖边引用），大纲按 1–10 级排列。' +
      '映射表 ' + esc((meta.mapped || 0) + '/' + (meta.total || S.length)) + ' 条有对应，其余是确认无对应。',
      '<a class="btn" href="#/cards">知识卡视图</a>' +
      '<a class="btn" href="#/problems">回到题库</a>');

    h += statline([
      { k: '考点', v: S.length, u: '条' },
      { k: '分类', v: cats.length, u: '组' },
      { k: '被题目引用', v: withQ, u: '条', s: '其余为纯考点' },
      { k: '大纲映射', v: (meta.mapped || 0) + '/' + (meta.total || S.length), s: '有对应条目' },
      { k: '知识卡', v: Object.keys(cards()).length, u: '张', s: '一键一卡' }
    ]);

    h += filters([
      {
        label: '视角', chips: chip('第二轮 ' + S.length + ' 考点', true, 'data-mode="points"') +
          chip('NOI 大纲 ' + outline().length + ' 条', false, 'data-mode="outline"')
      },
      {
        label: '分类', chips: chip('全部', !state.sylCat, 'data-cat=""') +
          cats.map(function (c) {
            var n = S.filter(function (s) { return s.cat === c; }).length;
            return chip(c + ' ' + n, state.sylCat === c, 'data-cat="' + esc(c) + '"');
          }).join('')
      }
    ], list.length + ' 条');

    if (!list.length) {
      return h + emptyBox('没有匹配的考点', '关键词「' + esc(state.q) + '」在考点名与大纲映射名里都没有命中。',
        '<button class="btn" data-reset>清空筛选</button>');
    }

    h += '<div class="grid c3">';
    list.forEach(function (s) {
      var ps = refBy[s.id] || [];
      var card = cards()[s.id];
      var ol = map[s.id] || [];
      var dl = (CSP().dailyLinks || {})[s.id] || [];
      h += '<div class="card">' +
        '<h3>' + esc(s.name) +
        '<span class="badge ' + (s.level === 1 ? 'd1' : s.level === 2 ? 'd2' : 'd3') + '" style="margin-left:auto">L' + s.level + '</span></h3>' +
        '<div class="c-stats"><span>' + esc(s.id) + '</span><span>' + esc(s.cat) + '</span></div>' +
        '<p>' + (card ? esc((card.definition || '').slice(0, 78)) + ((card.definition || '').length > 78 ? '…' : '') : '暂无定义') + '</p>' +
        '<div class="c-stats"><span>题目 <b>' + ps.length + '</b></span><span>讲义 <b>' + dl.length + '</b></span>' +
        '<span>知识卡 <b>' + (card ? '✓' : '—') + '</b></span></div>' +
        (ol.length
          ? '<div>' + ol.map(function (m) { return '<span class="tag v">' + esc(m.name) + '</span>'; }).join('') + '</div>'
          : '<div class="muted" style="font-size:11px">大纲无对应条目（已确认）</div>') +
        '<div class="meta">' +
        '<a href="#/cards/' + esc(s.id) + '">知识卡</a>' +
        (ps.length ? ' · <a href="#/problem/' + esc(ps[0].id) + '">首题 ' + esc(ps[0].id.toUpperCase()) + '</a>' : '') +
        (dl.length ? ' · <a href="#/daily/' + esc(dl[0].no) + '">讲义 ' + esc(dl[0].no) + '</a>' : '') +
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
      '按难度 1–10 级排列，是第二轮 ' + syllabus().length + ' 条考点向上归属的坐标系。' +
      '数据来自 <a href="data/noi/syllabus.js" target="_blank" rel="noopener">data/noi/syllabus.js</a>，与源仓库同一份。',
      '<a class="btn" href="#/syllabus">回到考点</a>');

    h += filters([
      {
        label: '视角', chips: chip('第二轮 ' + syllabus().length + ' 考点', false, 'data-mode="points"') +
          chip('NOI 大纲 ' + pts.length + ' 条', true, 'data-mode="outline"')
      }
    ], list.length + ' / ' + pts.length + ' 条');

    if (bands.length) {
      h += '<div class="grid c3" style="margin-bottom:14px">';
      bands.forEach(function (b) {
        h += '<div class="card"><h3>' + esc(b.name) +
          '<span class="badge" style="margin-left:auto">' + b.range[0] + '–' + b.range[1] + ' 级</span></h3>' +
          '<p>' + esc(b.desc) + '</p></div>';
      });
      h += '</div>';
    }

    if (!list.length) {
      return h + emptyBox('没有匹配的大纲条目', '关键词「' + esc(state.q) + '」在大纲名称里没有命中。',
        '<button class="btn" data-reset>清空筛选</button>');
    }

    var levels = {};
    list.forEach(function (p) { (levels[p[2]] = levels[p[2]] || []).push(p); });

    h += '<div class="panel">';
    Object.keys(levels).sort(function (a, b) { return a - b; }).forEach(function (lv) {
      var arr = levels[lv];
      var band = bands.filter(function (b) { return lv >= b.range[0] && lv <= b.range[1]; })
        .map(function (b) { return b.name; }).join(' / ');
      h += '<div class="lv-block"><div class="lv-hd">' +
        '<span class="lv-n">' + lv + '</span><span class="lv-b">级 · ' + esc(band) + '</span>' +
        '<span class="lv-c">' + arr.length + ' 条</span></div>' +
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
    if (!T.length) return skelList(6);
    var cats = [];
    T.forEach(function (t) { if (cats.indexOf(t.c) < 0) cats.push(t.c); });

    var q = state.q.trim().toLowerCase();
    var list = T.filter(function (t) {
      if (state.tplCat && t.c !== state.tplCat) return false;
      if (!q) return true;
      return (t.n + ' ' + t.c + ' ' + (t.note || '') + ' ' + (t.code || '')).toLowerCase().indexOf(q) >= 0;
    });

    var lines = T.reduce(function (s, t) { return s + (t.code || '').split('\n').length; }, 0);
    var noted = T.filter(function (t) { return t.note; }).length;

    var h = pageHead('TEMPLATES · ' + T.length, '模板库：' + T.length + ' 个竞赛模板（唯一事实源）',
      '这一份合并了原 pro 站 43 条速查卡与 noi 的 56 条，补入 pro 独有 10 条后为 ' + T.length +
      ' 条。每条带大纲等级（lv）、复杂度（cx）与易错点，数据在 ' +
      '<a href="data/noi/templates.js" target="_blank" rel="noopener">data/noi/templates.js</a>，页面不写死数量。',
      '<a class="btn" href="data/noi/templates.js" target="_blank" rel="noopener">查看源数据</a>');

    h += statline([
      { k: '模板', v: T.length, u: '个' },
      { k: '分类', v: cats.length, u: '组', s: cats.join(' / ') },
      { k: '代码总量', v: nf(lines), u: '行', s: '按源码实算' },
      { k: '带易错点', v: noted, u: '条', s: 'note 字段非空' }
    ]);

    h += filters([
      {
        label: '分类', chips: chip('全部 ' + T.length, !state.tplCat, 'data-tcat=""') +
          cats.map(function (c) {
            var n = T.filter(function (t) { return t.c === c; }).length;
            return chip(c + ' ' + n, state.tplCat === c, 'data-tcat="' + esc(c) + '"');
          }).join('')
      }
    ], list.length + ' / ' + T.length + ' 条');

    if (!list.length) {
      return h + emptyBox('没有匹配的模板', '模板名、分类、易错点与源码都在检索范围内，关键词「' + esc(state.q) + '」没有命中。',
        '<button class="btn" data-reset>清空筛选</button>');
    }

    h += '<div class="rows" style="gap:6px">';
    list.forEach(function (t) {
      h += '<details class="tpl"><summary>' +
        '<span class="t-no">' + String(T.indexOf(t) + 1).padStart(2, '0') + '</span>' +
        '<b>' + esc(t.n) + '</b>' +
        '<span class="t-badges"><span class="badge solid">' + esc(t.c) + '</span>' +
        '<span class="badge">L' + t.lv + '</span>' +
        '<span class="badge d3">' + esc(t.cx) + '</span></span>' +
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
    if (!cats.length) return skelList(6);

    var q = state.q.trim().toLowerCase();
    var all = kbFlat().filter(function (a) {
      if (state.kbCat && a.cat !== state.kbCat) return false;
      if (!q) return true;
      if (a.title.toLowerCase().indexOf(q) >= 0) return true;
      return a.blocks.some(function (b) { return (b.x || '').toLowerCase().indexOf(q) >= 0; });
    });

    var h = pageHead('KB · ' + COUNTS.kb, '知识库：' + COUNTS.kb + ' 篇 / ' + nf(totalChars()) + ' 字符',
      '来自 noi-2027-plan 的 assets/data/kb/*.js，按主题分 ' + cats.length +
      ' 组。正文块（h4 / p / li / code）就地渲染，不再跳源站；「文集」8 章是第三方博客，只做出处索引。',
      '<a class="btn" href="https://peter1384345.github.io/noi-2027-plan/kb.html" target="_blank" rel="noopener">源站知识库 ↗</a>');

    h += statline([
      { k: '文章', v: COUNTS.kb, u: '篇' },
      { k: '含正文', v: COUNTS.kbReadable, u: '篇', s: '其余 7 篇为文集索引' },
      { k: '总字符', v: nf(totalChars()), s: '按 blocks 实算' },
      { k: '分类', v: cats.length, u: '组' }
    ]);

    h += filters([
      {
        label: '分类', chips: chip('全部 ' + COUNTS.kb, !state.kbCat, 'data-kcat=""') +
          cats.map(function (c) { return chip(c + ' ' + kb()[c].length, state.kbCat === c, 'data-kcat="' + esc(c) + '"'); }).join('')
      }
    ], all.length + ' 篇');

    if (!all.length) {
      return h + emptyBox('没有匹配的文章', '标题与正文块都检索过了，关键词「' + esc(state.q) + '」没有命中。',
        '<button class="btn" data-reset>清空筛选</button>');
    }

    var groups = {};
    all.forEach(function (a) { (groups[a.cat] = groups[a.cat] || []).push(a); });

    Object.keys(groups).forEach(function (cat) {
      var arr = groups[cat];
      var chars = arr.reduce(function (s, a) {
        return s + a.blocks.reduce(function (x, b) { return x + (b.x || '').length; }, 0);
      }, 0);
      h += '<div class="panel"><div class="panel-hd"><span class="dot"></span>' + esc(cat) +
        '<span class="more muted">' + arr.length + ' 篇 · ' + nf(chars) + ' 字</span></div>';
      if (cat === '文集') {
        h += essayIndexHtml(arr.map(function (a) { return a.id; }));
      } else {
        h += '<div class="kb-list">';
        arr.forEach(function (a) {
          var ch = a.blocks.reduce(function (s, b) { return s + (b.x || '').length; }, 0);
          h += '<a class="row" href="#/kb/' + esc(a.id) + '"><span class="r-t">' + esc(a.title) + '</span>' +
            '<span class="r-x">' + (ch ? nf(ch) + ' 字' : '索引') + '</span></a>';
        });
        h += '</div>';
      }
      h += '</div>';
    });
    return h;
  }

  function viewKbArticle(id) {
    var a = kbById(id);
    if (!a) {
      return '<div class="err"><b>找不到文章：' + esc(id) + '</b><a class="btn" href="#/kb">返回知识库</a></div>';
    }
    var ch = a.blocks.reduce(function (s, b) { return s + (b.x || '').length; }, 0);

    var h = '<div class="toolbar"><a class="btn" href="#/kb">← 知识库</a>' +
      '<span class="count">' + esc(a.cat) + ' · ' + esc(a.id) + (ch ? ' · ' + nf(ch) + ' 字' : ' · 索引') + '</span></div>';

    if (a.cat === '文集') return h + essayArticle(a, ch);

    h += '<article class="panel"><div class="reader">' +
      readerHead('KB · ' + a.cat, a.title, '',
        '<span>来源 noi-2027-plan/assets/data/kb</span>' +
        '<span>' + nf(ch) + ' 字符</span>' +
        '<span>' + a.blocks.length + ' 个正文块</span>') +
      renderBlocks(a.blocks) +
      '</div></article>';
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
  function currentWeek() {
    var W = weeks();
    if (!W.length) return 0;
    var start = Date.parse(W[0].d + 'T00:00:00');
    if (isNaN(start)) return 0;
    var n = Math.floor((Date.now() - start) / 604800000) + 1;
    return (n >= 1 && n <= W.length) ? n : 0;
  }

  function viewPlan() {
    var W = weeks();
    if (!W.length) return skelList(8);

    var cw = currentWeek();
    var last = W[W.length - 1];
    var lastEnd = (function () {
      var t = Date.parse(last.d + 'T00:00:00');
      if (isNaN(t)) return last.d;
      var e = new Date(t + 6 * 86400000);
      return e.getFullYear() + '-' + String(e.getMonth() + 1).padStart(2, '0') + '-' + String(e.getDate()).padStart(2, '0');
    })();

    var h = pageHead('PLAN · ' + W.length, W.length + ' 周作战计划：' + phases().length + ' 个阶段',
      '与 CCF 赛历对齐（CSP-S 2027 第一轮 9/18、第二轮 10/30、NOIP 2027 11/27）。' +
      '数据来自 <a href="data/noi/weeks.js" target="_blank" rel="noopener">data/noi/weeks.js</a>，本周高亮按当前日期实算。',
      '<a class="btn" href="#/roadmap">看路线图</a>');

    h += statline([
      { k: '周数', v: W.length, u: '周' },
      { k: '阶段', v: phases().length, u: '个' },
      { k: '起始', v: esc(W[0].d), s: 'W' + W[0].w },
      { k: '结束', v: esc(lastEnd), s: 'W' + last.w + ' 末' },
      { k: '本周', v: cw ? 'W' + cw : '—', s: cw ? '按系统日期实算' : '不在计划区间内' }
    ]);

    h += '<div class="phases">';
    phases().forEach(function (p) {
      var isNow = cw >= p.range[0] && cw <= p.range[1];
      h += '<div class="phase-cell' + (isNow ? ' now' : '') + '" title="' + esc(p.goal) + '">' +
        '<div class="pc-k">' + esc(p.id) + (isNow ? ' · 本周' : '') + '</div>' +
        '<div class="pc-t">' + esc(p.name) + '</div>' +
        '<div class="pc-s">W' + p.range[0] + '–' + p.range[1] + ' · ' + (p.range[1] - p.range[0] + 1) + ' 周</div>' +
        '</div>';
    });
    h += '</div>';

    h += '<div class="panel" style="padding:6px 8px"><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>周</th><th>起始</th><th>阶段</th><th>主题</th><th>知识点</th><th>任务</th><th>验收</th></tr></thead><tbody>';
    W.forEach(function (w) {
      h += '<tr' + (cw === w.w ? ' class="now"' : '') + '><td class="id">W' + w.w + '</td>' +
        '<td class="id">' + esc(w.d) + '</td>' +
        '<td><span class="badge d2">' + esc(w.p) + '</span></td>' +
        '<td class="t">' + esc(w.t) + (cw === w.w ? ' <span class="badge d3">本周</span>' : '') + '</td>' +
        '<td class="dim">' + esc(w.kg) + '</td>' +
        '<td class="dim">' + esc(w.task) + '</td>' +
        '<td class="dim">' + esc(w.c) + '</td></tr>';
    });
    h += '</tbody></table></div></div>';

    h += '<div class="grid c3" style="margin-top:12px">';
    phases().forEach(function (p) {
      h += '<div class="card"><h3>' + esc(p.id) + ' ' + esc(p.name) +
        '<span class="badge" style="margin-left:auto">W' + p.range[0] + '–' + p.range[1] + '</span></h3>' +
        '<p>' + esc(p.goal) + '</p>' +
        '<div class="c-stats"><span>验收 <b>' + esc(p.out) + '</b></span></div></div>';
    });
    h += '</div>';
    return h;
  }

  /* ---------------------------- 5.9 每日讲义 ---------------------------- */
  function viewDaily() {
    var L = lessons();
    if (!L.length) return skelList(6);

    var bodies = dailyLessons().lessons;
    var bodyByNo = {};
    bodies.forEach(function (b) { bodyByNo[b.no] = b; });

    var covered = {};
    L.forEach(function (l) { (l.topics || []).forEach(function (t) { covered[t] = 1; }); });
    var mdChars = bodies.reduce(function (s, b) { return s + (b.mdChars || 0); }, 0);

    var h = pageHead('DAILY · ' + L.length, '每日讲义：' + L.length + ' 期「讲义 + 可编译实现」',
      '讲义正文（七段式 Markdown）已转成站内静态页，配套 <code>.cpp</code> 整份内嵌可折叠；索引数据仍是 ' +
      '<a href="data/daily/index.js" target="_blank" rel="noopener">data/daily/index.js</a>，与 round2 的 daily-links.js 互为反向映射。',
      '<a class="btn" href="https://github.com/Peter1384345/cpp-daily" target="_blank" rel="noopener">cpp-daily 仓库 ↗</a>');

    h += statline([
      { k: '期数', v: L.length, u: '期' },
      { k: '讲义正文', v: nf(mdChars), u: '字符', s: 'Markdown 转静态页' },
      { k: '配套源码', v: bodies.length, u: '份', s: '.cpp 整份内嵌' },
      { k: '覆盖考点', v: Object.keys(covered).length, u: '个' }
    ]);

    h += '<div class="toolbar"><span class="muted">正文按七段式结构渲染，配套 <code>.cpp</code> 折在每期页脚</span>' +
      '<span class="count">' + L.length + ' 期 · ' + nf(mdChars) + ' 字</span></div>';

    h += '<div class="plist">';
    L.forEach(function (l) {
      var b = bodyByNo[l.no];
      h += '<div class="prow">' +
        '<span class="p-id">' + String(l.no).padStart(4, '0') + '</span>' +
        '<div class="p-main"><a class="p-t" href="#/daily/' + l.no + '">' + esc(l.title) + '</a>' +
        '<div class="p-tags">' + (l.topics || []).map(ktag).join('') + '</div></div>' +
        '<span class="badge">' + esc(l.level) + '</span>' +
        '<span class="p-n">' + (b ? nf(b.mdChars) + ' 字' : '—') + '</span>' +
        '<div class="p-act"><a href="#/daily/' + l.no + '">阅读</a>' +
        '<a href="' + esc(b ? b.src : 'https://github.com/Peter1384345/cpp-daily') + '" target="_blank" rel="noopener">原文 ↗</a></div>' +
        '</div>';
    });
    h += '</div>';
    return h;
  }

  function viewDailyLesson(no) {
    var all = dailyLessons().lessons;
    var b = all.filter(function (x) { return String(x.no) === String(no); })[0];
    if (!b) {
      return '<div class="err"><b>找不到该期讲义：' + esc(no) + '</b><a class="btn" href="#/daily">返回讲义目录</a></div>';
    }
    var i = all.indexOf(b), prev = all[i - 1], next = all[i + 1];

    var h = '<div class="toolbar"><a class="btn" href="#/daily">← 讲义目录</a>' +
      (prev ? '<a class="btn" href="#/daily/' + prev.no + '">← 第 ' + prev.no + ' 期</a>' : '') +
      (next ? '<a class="btn" href="#/daily/' + next.no + '">第 ' + next.no + ' 期 →</a>' : '') +
      '<a class="btn" href="' + esc(b.src) + '" target="_blank" rel="noopener">GitHub 原文 ↗</a>' +
      '<span class="count">' + nf(b.mdChars) + ' 字符 · 源码 ' + nf(b.cppChars) + ' 字符</span></div>';

    h += '<article class="panel"><div class="reader">' +
      readerHead('DAILY · 第 ' + String(b.no).padStart(4, '0') + ' 期', '第 ' + b.no + ' 期 · ' + b.slug,
        '',
        (b.topics || []).map(ktag).join('') +
        '<span>' + nf(b.mdChars) + ' 字符</span><span>源码 ' + nf(b.cppChars) + ' 字符</span>') +
      b.html +
      (b.code ? '<details class="tpl" style="margin-top:18px"><summary><b>配套可编译实现</b>' +
        '<span class="t-badges"><span class="badge">C++17</span>' +
        '<span class="badge solid">' + String(b.no).padStart(4, '0') + '_' + esc(b.slug) + '.cpp</span></span></summary>' +
        '<div class="body"><pre class="code">' + esc(b.code) + '</pre></div></details>' : '') +
      '</div></article>';
    return h;
  }

  /* ---------------------------- 5.10 知识卡 ---------------------------- */
  function viewCards() {
    if (state.arg) return viewCard(state.arg);
    var C = cards(), S = syllabus();
    if (!Object.keys(C).length) return skelList(6);

    var cats = [];
    S.forEach(function (s) { if (cats.indexOf(s.cat) < 0) cats.push(s.cat); });

    var refBy = {};
    problems().forEach(function (p) {
      (p.knowledge || []).forEach(function (k) { (refBy[k] = refBy[k] || []).push(p); });
    });

    var q = state.q.trim().toLowerCase();
    var list = S.filter(function (s) {
      if (state.cardCat && s.cat !== state.cardCat) return false;
      var c = C[s.id];
      if (!c) return false;
      if (!q) return true;
      return (s.id + ' ' + s.name + ' ' + c.definition + ' ' + (c.keyPoints || []).join(' ')).toLowerCase().indexOf(q) >= 0;
    });

    var keyTotal = Object.keys(C).reduce(function (s, k) { return s + ((C[k].keyPoints || []).length); }, 0);
    var used = Object.keys(refBy).filter(function (k) { return refBy[k].length; }).length;

    var h = pageHead('CARDS · ' + Object.keys(C).length, '知识卡：' + Object.keys(C).length + ' 张（一张对应一条考点）',
      '定义、要点、复杂度、易错点、模板与适用题型全部来自 ' +
      '<a href="round2/js/data/cards-A.js" target="_blank" rel="noopener">round2/js/data/cards-A..C.js</a>，' +
      '本站直接渲染正文，并按考点 id 与题库、讲义、大纲映射互相跳转。',
      '<a class="btn" href="#/syllabus">考点图谱</a>' +
      '<a class="btn" href="#/problems">题库</a>');

    h += statline([
      { k: '知识卡', v: Object.keys(C).length, u: '张' },
      { k: '覆盖考点', v: Object.keys(C).length + ' / ' + S.length, s: '一键一卡' },
      { k: '关键要点', v: nf(keyTotal), u: '条', s: '平均 ' + (keyTotal / Object.keys(C).length).toFixed(1) + ' 条' },
      { k: '被题目引用', v: used, u: '张', s: '按 knowledge 反查' }
    ]);

    h += filters([
      {
        label: '分类', chips: chip('全部 ' + list.length, !state.cardCat, 'data-ccat=""') +
          cats.map(function (c) {
            var n = S.filter(function (s) { return s.cat === c && C[s.id]; }).length;
            return chip(c + ' ' + n, state.cardCat === c, 'data-ccat="' + esc(c) + '"');
          }).join('')
      }
    ], list.length + ' 张');

    if (!list.length) {
      return h + emptyBox('没有匹配的知识卡', '关键词「' + esc(state.q) + '」在定义与要点里没有命中。',
        '<button class="btn" data-reset>清空筛选</button>');
    }

    h += '<div class="grid c3">';
    list.forEach(function (s) {
      var c = C[s.id];
      var ps = refBy[s.id] || [];
      var dl = (CSP().dailyLinks || {})[s.id] || [];
      h += '<a class="card" href="#/cards/' + esc(s.id) + '" style="color:inherit">' +
        '<h3>' + esc(s.name) + '<span class="badge" style="margin-left:auto">L' + s.level + '</span></h3>' +
        '<div class="c-stats"><span>' + esc(s.id) + '</span><span>' + esc(s.cat) + '</span></div>' +
        '<p>' + esc((c.definition || '').slice(0, 86)) + ((c.definition || '').length > 86 ? '…' : '') + '</p>' +
        '<div class="c-stats"><span>题目 <b>' + ps.length + '</b></span><span>要点 <b>' + (c.keyPoints || []).length + '</b></span>' +
        '<span>讲义 <b>' + dl.length + '</b></span></div>' +
        '<div class="meta">打开卡片 →</div></a>';
    });
    h += '</div>';
    return h;
  }

  function viewCard(id) {
    var c = cards()[id];
    if (!c) {
      return '<div class="err"><b>找不到知识卡：' + esc(id) + '</b><a class="btn" href="#/cards">返回知识卡</a></div>';
    }
    var s = syllabus().filter(function (x) { return x.id === id; })[0] || { name: id, cat: '', level: 0 };
    var ps = problems().filter(function (p) { return (p.knowledge || []).indexOf(id) >= 0; });
    var dl = (CSP().dailyLinks || {})[id] || [];
    var ol = (CSP().syllabusMap || {})[id] || [];
    var pre = (CSP().prereq || []).filter(function (e) { return e[1] === id; });
    var post = (CSP().prereq || []).filter(function (e) { return e[0] === id; });

    var h = '<div class="toolbar"><a class="btn" href="#/cards">← 知识卡</a>' +
      '<a class="btn" href="#/syllabus">考点图谱</a>' +
      '<span class="count">' + esc(id) + ' · ' + esc(s.cat) + ' · L' + s.level + '</span></div>';

    h += '<article class="panel"><div class="reader">' +
      readerHead('CARD · 考点 ' + esc(id), s.name, '',
        '<span class="badge">L' + s.level + '</span>' +
        '<span>' + esc(s.cat) + '</span>' +
        '<span>引用题目 ' + ps.length + ' 道</span>' +
        '<span>讲义 ' + dl.length + ' 期</span>') +

      '<h4>定义</h4><p>' + esc(c.definition || '') + '</p>' +
      '<h4>关键要点</h4><ul>' + (c.keyPoints || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      (c.complexity ? '<h4>复杂度</h4><p>' + esc(c.complexity) + '</p>' : '') +
      (c.pattern ? '<h4>适用题型</h4><p>' + esc(c.pattern) + '</p>' : '') +
      ((c.pitfalls || []).length ? '<h4>常见坑</h4><ul>' +
        c.pitfalls.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
      (c.template ? '<h4>模板</h4><pre class="code">' + esc(c.template) + '</pre>' : '') +
      '<h4>关联</h4>' +
      '<p>大纲对应：' + (ol.length ? ol.map(function (m) { return '<span class="tag v">' + esc(m.name) + '</span>'; }).join('')
        : '<span class="muted">无对应条目（已确认）</span>') + '</p>' +
      '<p>前置考点：' + (pre.length ? pre.map(function (e) {
        return '<a class="tag" href="#/cards/' + esc(e[0]) + '">' + esc(sylName(e[0])) + '</a>';
      }).join('') : '<span class="muted">无</span>') + '</p>' +
      '<p>后继考点：' + (post.length ? post.map(function (e) {
        return '<a class="tag" href="#/cards/' + esc(e[1]) + '">' + esc(sylName(e[1])) + '</a>';
      }).join('') : '<span class="muted">无</span>') + '</p>' +
      '<p>相关题目：' + (ps.length ? ps.map(function (p) {
        return '<a class="tag" href="#/problem/' + esc(p.id) + '">' + esc(p.id.toUpperCase()) + ' ' + esc(p.title) + '</a>';
      }).join('') : '<span class="muted">暂无</span>') + '</p>' +
      '<p>相关讲义：' + (dl.length ? dl.map(function (d) {
        return '<a class="tag g" href="#/daily/' + esc(d.no) + '">第 ' + d.no + ' 期 · ' + esc(d.title) + '</a>';
      }).join('') : '<span class="muted">暂无</span>') + '</p>' +
      '</div></article>';
    return h;
  }

  /* ---------------------------- 5.11 路线图 ---------------------------- */
  function viewRoadmap() {
    var S = stages();
    if (!S.length) return skelList(6);

    var q = state.q.trim().toLowerCase();
    var R = roadmapTopics();

    var h = pageHead('ROADMAP · ' + S.length + ' 阶段 / ' + R + ' 专题',
      'S0 语言基础 → S1 CSP-J → S2 CSP-S → S3 NOIP：' + R + ' 个专题就地展开',
      '每个阶段的定位、验收标准、专题清单、演示代码与荐书都在本页。数据来自 ' +
      '<a href="roadmap/data/stages.js" target="_blank" rel="noopener">roadmap/data/stages.js</a>，与路线图站同一份，这里不再跳外站。',
      '<a class="btn" href="roadmap/index.html" target="_blank" rel="noopener">路线图主站 ↗</a>');

    h += statline([
      { k: '阶段', v: S.length, u: '个' },
      { k: '专题', v: R, u: '个', s: 'stages 求和' },
      { k: '赛历', v: calendar().length, u: '个节点' },
      { k: '资源', v: resources().length, u: '项' },
      { k: 'FAQ', v: faq().length, u: '条' }
    ]);

    h += filters([
      {
        label: '阶段', chips: chip('全部 ' + S.length, !state.stage, 'data-stage=""') +
          S.map(function (s) {
            return chip(s.badge + ' ' + s.name.split(' · ')[0], state.stage === s.id, 'data-stage="' + esc(s.id) + '"');
          }).join('')
      }
    ], R + ' 专题 · ' + S.length + ' 阶段');

    S.forEach(function (st) {
      if (state.stage && st.id !== state.stage) return;
      var topics = (st.topics || []).filter(function (t) {
        if (!q) return true;
        return (t.title + ' ' + (t.items || []).join(' ') + ' ' + (t.tag || '')).toLowerCase().indexOf(q) >= 0;
      });
      if (q && !topics.length && (st.name + st.desc).toLowerCase().indexOf(q) < 0) return;

      h += '<div class="panel"><div class="panel-hd"><span class="dot"></span>' +
        '<span class="badge d2">' + esc(st.badge) + '</span>' + esc(st.name) +
        '<span class="more muted">' + (st.topics || []).length + ' 专题 · 荐书 ' + (st.books || []).length + ' 本</span></div>' +
        '<p>' + esc(st.desc) + '</p>' +
        '<div class="kv wide" style="margin-top:12px">' +
        (st.goals || []).map(function (g) {
          return '<div><dt>' + esc(g.k) + '</dt><dd>' + esc(g.v) + '</dd></div>';
        }).join('') + '</div>' +
        '<div style="margin:6px 0 10px">' + (st.books || []).map(function (b) {
          return '<span class="tag g">' + esc(b.emoji || '') + ' ' + esc(b.name) + ' · ' + esc(b.note) + '</span>';
        }).join('') + '</div>' +
        '<div class="rows" style="gap:6px">';
      topics.forEach(function (t) {
        h += '<details class="tpl"><summary><b>' + esc(t.icon || '') + ' ' + esc(t.title) + '</b>' +
          '<span class="t-badges">' + (t.tag ? '<span class="badge">' + esc(t.tag) + '</span>' : '') +
          '<span class="badge solid">' + (t.items || []).length + ' 条要点</span></span></summary>' +
          '<div class="body"><ul>' + (t.items || []).map(function (it) { return '<li>' + esc(it) + '</li>'; }).join('') +
          '</ul>' + (t.demo ? '<pre class="code">' + esc(t.demo) + '</pre>' : '') + '</div></details>';
      });
      h += '</div></div>';
    });

    h += '<div class="panel"><div class="panel-hd"><span class="dot"></span>年度赛历' +
      '<span class="more muted">' + calendar().length + ' 个节点</span></div><div class="tl">' +
      calendar().map(function (c) {
        return '<div class="tl-row"><div class="tl-d">' + esc(c.date) + '</div>' +
          '<div><div class="tl-t">' + esc(c.title) +
          (c.hot ? ' <span class="badge d4">重点</span>' : '') + '</div>' +
          '<div class="tl-s">' + esc(c.desc) + '</div></div></div>';
      }).join('') + '</div></div>';

    h += '<div class="panel"><div class="panel-hd"><span class="dot"></span>资源清单' +
      '<span class="more muted">' + resources().length + ' 项</span></div><div class="grid c3">' +
      resources().map(function (r) {
        return '<div class="card"><h3>' + esc(r.name) +
          '<span class="badge" style="margin-left:auto">' + esc(r.type) + '</span></h3>' +
          '<p>' + esc(r.desc) + '</p>' +
          (r.link ? '<div class="meta"><a href="' + esc(r.link) + '" target="_blank" rel="noopener">打开资源 ↗</a></div>' : '') +
          '</div>';
      }).join('') + '</div></div>';

    h += '<div class="panel"><div class="panel-hd"><span class="dot"></span>常见问题' +
      '<span class="more muted">' + faq().length + ' 条</span></div><div class="rows" style="gap:6px">' +
      faq().map(function (f) {
        return '<details class="tpl"><summary><b>' + esc(f.q) + '</b></summary>' +
          '<div class="body"><p>' + esc(f.a) + '</p></div></details>';
      }).join('') + '</div></div>';
    return h;
  }

  /* ---------------------------- 5.12 CodeQuest 28 天 ---------------------------- */
  function viewCodequest() {
    var C = cq();
    if (!C.days.length) return skelList(6);
    if (state.arg) return viewCodequestDay(state.arg);

    var q = state.q.trim().toLowerCase();
    var list = C.days.filter(function (d) {
      if (!q) return true;
      return (d.title + ' ' + stripTags(d.conceptHtml) + ' ' + (d.keyPoints || []).join(' ')).toLowerCase().indexOf(q) >= 0;
    });

    var quizzes = C.days.reduce(function (a, d) { return a + d.quizzes.length; }, 0);
    var chars = C.days.reduce(function (a, d) { return a + d.conceptHtml.length; }, 0);
    var withVideo = C.days.filter(function (d) { return d.video; }).length;

    var h = pageHead('CODEQUEST · ' + C.days.length + ' 天', 'CodeQuest：' + C.days.length + ' 天 C++ 入门路径（站内正文）',
      '每天的正文段落、要点、2 道随堂题（含答案解析）与实战任务都在站内渲染，数据由 <code>course.html</code> 与 ' +
      '<code>assets/course-data-ext.js</code> 只读提取。配套视频是哔哩哔哩托管媒体，只给外链（不下载、不镜像）。',
      '<a class="btn" href="roadmap/codequest/cpp-olympiad-site/index.html" target="_blank" rel="noopener">课程站原件 ↗</a>');

    h += statline([
      { k: '天数', v: C.days.length, u: '天' },
      { k: '随堂题', v: quizzes, u: '道', s: '每天 2 道' },
      { k: '正文', v: nf(chars), u: '字符', s: 'HTML 段落' },
      { k: '配套视频', v: withVideo, u: '天', s: '哔哩哔哩外链' }
    ]);

    h += '<div class="toolbar"><span class="muted">每天 = 正文 + 要点 + 2 道随堂题 + 实战任务</span>' +
      '<span class="count">' + list.length + ' 天 · ' + quizzes + ' 道随堂题</span></div>';

    if (!list.length) {
      return h + emptyBox('没有匹配的课程日', '关键词「' + esc(state.q) + '」在标题、正文与要点里都没有命中。',
        '<button class="btn" data-reset>清空筛选</button>');
    }

    h += '<div class="plist r4">';
    list.forEach(function (d) {
      h += '<div class="prow">' +
        '<span class="p-id">D' + String(d.day).padStart(2, '0') + '</span>' +
        '<div class="p-main"><a class="p-t" href="#/codequest/' + d.day + '">' + esc(d.title) + '</a>' +
        '<div class="p-sub">' + esc(stripTags(d.conceptHtml).slice(0, 68)) + '…</div></div>' +
        '<span class="p-n">要点 ' + d.keyPoints.length + ' · 随堂 ' + d.quizzes.length + '</span>' +
        '<div class="p-act"><a href="#/codequest/' + d.day + '">阅读</a>' +
        (d.video ? '<a href="https://www.bilibili.com/video/' + esc(d.video.bvid) + '?p=' + d.video.page +
          '" target="_blank" rel="noopener">视频 ↗</a>' : '') + '</div></div>';
    });
    h += '</div>';
    return h;
  }

  function viewCodequestDay(day) {
    var C = cq();
    var i = -1;
    C.days.forEach(function (d, k) { if (String(d.day) === String(day)) i = k; });
    if (i < 0) {
      return '<div class="err"><b>找不到第 ' + esc(day) + ' 天</b><a class="btn" href="#/codequest">返回 28 天目录</a></div>';
    }
    var d = C.days[i], prev = C.days[i - 1], next = C.days[i + 1];

    var h = '<div class="toolbar"><a class="btn" href="#/codequest">← 28 天目录</a>' +
      (prev ? '<a class="btn" href="#/codequest/' + prev.day + '">← D' + prev.day + '</a>' : '') +
      (next ? '<a class="btn" href="#/codequest/' + next.day + '">D' + next.day + ' →</a>' : '') +
      (d.video ? '<a class="btn primary" href="https://www.bilibili.com/video/' + esc(d.video.bvid) +
        '?p=' + d.video.page + '" target="_blank" rel="noopener">配套视频 ↗</a>' : '') +
      '<span class="count">第 ' + d.day + ' 天 / ' + C.days.length + '</span></div>';

    h += '<article class="panel"><div class="reader">' +
      readerHead('CODEQUEST · DAY ' + String(d.day).padStart(2, '0'), d.title,
        '正文来源 codequest-cpp · course.html / course-data-ext.js，已原生化进站。',
        '<span>要点 ' + d.keyPoints.length + '</span>' +
        '<span>随堂题 ' + d.quizzes.length + '</span>' +
        (d.challenge ? '<span>实战任务 1</span>' : '')) +
      '<div class="course-text">' + d.conceptHtml + '</div>' +
      '<h4>今日要点</h4><ul>' + d.keyPoints.map(function (k) { return '<li>' + esc(k) + '</li>'; }).join('') + '</ul>' +
      '<h4>随堂题（' + d.quizzes.length + ' 道）</h4>';

    d.quizzes.forEach(function (qz, n) {
      h += '<div class="quiz"><div class="q-hd">Q' + (n + 1) + ' · ' + esc(qz.question) + '</div>';
      if (qz.code) h += '<pre class="code">' + esc(qz.code) + '</pre>';
      if (qz.type === 'choice' && qz.options.length) {
        h += '<ol class="opts">' + qz.options.map(function (o, k) {
          return '<li' + (k === qz.answer ? ' class="ok"' : '') + '>' + String.fromCharCode(65 + k) + '. ' + esc(o) + '</li>';
        }).join('') + '</ol>';
      }
      if (qz.type === 'fill' && qz.answers.length) {
        h += '<div class="muted">可接受答案：' + qz.answers.map(function (a) { return '<code>' + esc(a) + '</code>'; }).join(' / ') + '</div>';
      }
      h += '<details class="tpl" style="margin-top:8px"><summary><b>答案与解析</b></summary><div class="body">' +
        (qz.type === 'choice' ? '<p><b>答案</b> · ' + String.fromCharCode(65 + qz.answer) + '. ' + esc(qz.options[qz.answer] || '') + '</p>' : '') +
        '<p>' + esc(qz.explanation) + '</p>' +
        ((qz.hints || []).length ? '<p class="muted"><b>提示阶梯</b> · ' + qz.hints.map(esc).join(' / ') + '</p>' : '') +
        '</div></details></div>';
    });

    if (d.challenge) {
      h += '<h4>实战任务 · ' + esc(d.challenge.title) + '</h4>' +
        '<div class="course-text">' + d.challenge.descriptionHtml + '</div>' +
        (d.challenge.link ? '<p style="margin-top:10px"><a class="btn" href="' + esc(d.challenge.link) +
          '" target="_blank" rel="noopener">' + esc(d.challenge.linkText || '去提交') + ' ↗</a></p>' : '') +
        (d.challenge.starterCode ? '<details class="tpl"><summary><b>起步代码</b></summary><div class="body">' +
          '<pre class="code">' + esc(d.challenge.starterCode) + '</pre></div></details>' : '');
    }
    h += '</div></article>';
    return h;
  }

  /* ---------------------------- 5.13 第一轮复习 ---------------------------- */
  function viewFirst() {
    var F = fr();
    if (!F.pages.length) return skelList(6);
    if (state.arg) return viewFirstPage(state.arg);

    var chars = F.pages.reduce(function (s, p) { return s + stripTags(p.html).length; }, 0);
    var Q = frQuiz();

    var h = pageHead('FIRST ROUND · ' + F.pages.length + ' 页',
      '第一轮备考：' + F.pages.length + ' 个页面的正文已全部搬进站内',
      '页序与原站一致：总览 → 路线 → 两轮对比 → 频次 → 重点清单 → 阅读程序 → 完善程序 → 方法论 → 冲刺计划 → 考场守则 → 在线刷题（' +
      Q.questions.length + ' 道真题单选）→ 真题 PDF → 资源导航。原站 ' +
      '<a href="https://peter1384345.github.io/csp-s-preparation/docs/" target="_blank" rel="noopener">csp-s-preparation/docs ↗</a> 保留不动。',
      '<a class="btn" href="#/first/quiz">直接刷 ' + Q.questions.length + ' 道真题</a>');

    h += statline([
      { k: '页面', v: F.pages.length, u: '页' },
      { k: '正文', v: nf(chars), u: '字符', s: 'HTML 转站内渲染' },
      { k: '真题单选', v: Q.questions.length, u: '道', s: (Q.meta.years || []).join(' / ') },
      { k: '真题 PDF', v: papers().files.length, u: '份', s: 'CCF 版权，只索引' }
    ]);

    h += '<div class="toolbar"><span class="muted">页序与原站一致，正文已去掉脚本与内联样式</span>' +
      '<span class="count">' + F.pages.length + ' 页 · ' + nf(chars) + ' 字</span></div>';

    h += '<div class="plist r4">';
    F.pages.forEach(function (p, i) {
      h += '<div class="prow">' +
        '<span class="p-id">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<div class="p-main"><a class="p-t" href="#/first/' + esc(p.id) + '">' + esc(p.title) + '</a>' +
        '<div class="p-sub">' + esc(gist(p.html, p.title).slice(0, 72)) + '…</div></div>' +
        '<span class="p-n">' + nf(stripTags(p.html).length) + ' 字</span>' +
        '<div class="p-act"><a href="#/first/' + esc(p.id) + '">阅读</a>' +
        '<a href="https://peter1384345.github.io/csp-s-preparation/docs/' + esc(p.id) + '.html" target="_blank" rel="noopener">原页 ↗</a></div>' +
        '</div>';
    });
    h += '</div>';
    return h;
  }

  function viewFirstPage(id) {
    var F = fr();
    var idx = -1;
    F.pages.forEach(function (p, k) { if (p.id === id) idx = k; });
    if (idx < 0) {
      return '<div class="err"><b>找不到第一轮页面：' + esc(id) + '</b><a class="btn" href="#/first">返回第一轮目录</a></div>';
    }
    var p = F.pages[idx], prev = F.pages[idx - 1], next = F.pages[idx + 1];

    var h = '<div class="toolbar"><a class="btn" href="#/first">← 第一轮目录</a>' +
      (prev ? '<a class="btn" href="#/first/' + esc(prev.id) + '">← ' + esc(prev.title) + '</a>' : '') +
      (next ? '<a class="btn" href="#/first/' + esc(next.id) + '">' + esc(next.title) + ' →</a>' : '') +
      '<a class="btn" href="https://peter1384345.github.io/csp-s-preparation/docs/' + esc(p.id) + '.html" target="_blank" rel="noopener">原页 ↗</a>' +
      '<span class="count">' + (idx + 1) + ' / ' + F.pages.length + ' · ' + nf(stripTags(p.html).length) + ' 字</span></div>';

    h += '<article class="panel"><div class="reader">' +
      (/<h1[\s>]/i.test(p.html) ? '' :
        readerHead('FIRST ROUND · 第 ' + (idx + 1) + ' / ' + F.pages.length + ' 页', p.title, p.desc || '',
          '<span>' + nf(stripTags(p.html).length) + ' 字符</span>' +
          '<span>源站 docs/' + esc(p.id) + '.html</span>')) +
      p.html;

    if (id === 'quiz') {
      var Q = frQuiz();
      h += '<h4>真题单选 ' + Q.meta.total + ' 道（' + Q.meta.years.join('/') + '）</h4>' +
        '<p class="muted">分档：' + Object.keys(Q.meta.byCat).map(function (k) {
          return k + ' ' + Q.meta.byCat[k] + ' 道';
        }).join(' · ') + '。先自己做，再展开「答案与解析」。</p>';
      Q.questions.forEach(function (qq) {
        h += '<div class="quiz"><div class="q-hd">' + esc(qq.y) + ' 第 ' + qq.n + ' 题 · ' + esc(qq.topic) +
          ' <span class="badge d3">' + esc(qq.cat) + '</span></div>' +
          '<p>' + esc(qq.stem) + '</p><ol class="opts">' + qq.opts.map(function (o, k) {
            return '<li>' + String.fromCharCode(65 + k) + '. ' + esc(o) + '</li>';
          }).join('') + '</ol>' +
          '<details class="tpl"><summary><b>答案与解析</b></summary><div class="body">' +
          '<p><b>答案</b> · ' + String.fromCharCode(65 + qq.ans) + '. ' + esc(qq.opts[qq.ans]) + '</p>' +
          '<p><b>考点</b> · ' + esc(qq.k) + '</p><p><b>解析</b> · ' + esc(qq.s) + '</p>' +
          '<p class="muted"><b>错因提醒</b> · ' + esc(qq.w) + '</p></div></details></div>';
      });
    }
    if (id === 'papers') {
      h += '<h4>文件索引</h4><p>' + esc(papers().meta.reason) +
        ' 本仓库不复制 PDF，完整索引（年份 / 类型 / 字节数 / sha256）见 <a href="#/papers">真题索引</a>。</p>';
    }
    h += '</div></article>';
    return h;
  }

  /* ---------------------------- 5.14 真题索引 ---------------------------- */
  function viewPapers() {
    var P = papers();
    if (!P.files.length) return skelList(6);

    var q = state.q.trim().toLowerCase();
    var kinds = [];
    P.files.forEach(function (f) { if (kinds.indexOf(f.kind) < 0) kinds.push(f.kind); });

    var list = P.files.filter(function (f) {
      if (state.pkind && f.kind !== state.pkind) return false;
      if (!q) return true;
      return (f.file + ' ' + f.year + ' ' + f.kind).toLowerCase().indexOf(q) >= 0;
    });

    var years = [];
    P.files.forEach(function (f) { if (f.year && years.indexOf(f.year) < 0) years.push(f.year); });

    var h = pageHead('PAPERS · ' + P.meta.files + ' 个文件 / ' + (P.meta.bytes / 1048576).toFixed(1) + ' MB',
      '真题索引：可检索，但二进制不进本仓库',
      esc(P.meta.reason) + ' 这里登记元数据与源站地址，做题与打印请去源站。',
      '<a class="btn" href="https://github.com/Peter1384345/csp-s-preparation/tree/main/docs/papers" target="_blank" rel="noopener">源站目录 ↗</a>');

    h += statline([
      { k: '文件', v: P.meta.files, u: '个' },
      { k: '体积', v: (P.meta.bytes / 1048576).toFixed(1), u: 'MB', s: '不镜像二进制' },
      { k: '年份', v: years.length ? years[0] + '–' + years[years.length - 1] : '—', s: '按文件名实算' },
      { k: '类型', v: kinds.length, u: '类', s: kinds.join(' / ') }
    ]);

    h += '<div class="notebox"><span class="nb-k">边界</span><span>' +
      '真题 PDF <b>版权归 CCF</b>，属第三方素材。团队约定「各仓库 papers/ 下真题不参与重构、不做二次分发」，' +
      '所以这里没有 PDF 正文，也没有替代正文；只有可核对的元数据与源站地址。</span></div>';

    h += filters([
      {
        label: '类型', chips: chip('全部 ' + P.files.length, !state.pkind, 'data-pkind=""') +
          kinds.map(function (k) {
            var n = P.files.filter(function (f) { return f.kind === k; }).length;
            return chip(k + ' ' + n, state.pkind === k, 'data-pkind="' + esc(k) + '"');
          }).join('')
      }
    ], list.length + ' 个文件');

    if (!list.length) {
      return h + emptyBox('没有匹配的文件', '关键词「' + esc(state.q) + '」在文件名、年份与类型里没有命中。',
        '<button class="btn" data-reset>清空筛选</button>');
    }

    h += '<div class="panel" style="padding:6px 8px"><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>年份</th><th>类型</th><th>文件</th><th>大小</th><th>sha256</th><th>打开</th></tr></thead><tbody>';
    list.forEach(function (f) {
      h += '<tr><td class="id">' + esc(f.year || '—') + '</td>' +
        '<td><span class="badge d2">' + esc(f.kind) + '</span></td>' +
        '<td class="t">' + esc(f.file) + '</td>' +
        '<td class="id">' + (f.bytes / 1024).toFixed(0) + ' KB</td>' +
        '<td class="id" title="' + esc(f.sha256) + '">' + esc(f.sha256.slice(0, 10)) + '…</td>' +
        '<td><a href="' + esc(f.live) + '" target="_blank" rel="noopener">源站 ↗</a> · ' +
        '<a href="' + esc(f.src) + '" target="_blank" rel="noopener">仓库 ↗</a></td></tr>';
    });
    h += '</tbody></table></div></div>';
    h += '<p class="muted" style="margin-top:10px">sha256 列显示前 10 位，悬停可看完整 64 位；' +
      '校验方式与 <code>docs/papers</code> 同源，可逐文件复核。</p>';
    return h;
  }

  /* ---------------------------- 5.15 资料库索引 ---------------------------- */
  function viewFiles() {
    var M = fileManifest();
    if (!M.files.length) return skelList(6);

    var q = state.q.trim().toLowerCase();
    var kinds = Object.keys(M.byKind || {});

    var list = M.files.filter(function (f) {
      if (state.kind && f[4] !== state.kind) return false;
      if (!q) return true;
      return (f[0] + ' ' + f[3] + ' ' + f[4]).toLowerCase().indexOf(q) >= 0;
    });
    var shown = list.slice(0, state.filesN);

    var h = pageHead('FILES · ' + nf(M.count) + ' 件 / ' + (M.bytes / 1048576).toFixed(0) + ' MB',
      '资料实体库：可检索清单，正文不进本仓库',
      'noi-2027-plan/files/ 是 ' + (M.bytes / 1048576).toFixed(0) + ' MB 的资料实体库（Word / PDF / PPT / 代码 / 文本），约定「只增不改」。' +
      '整合站只复制清单（路径 / 字节数 / 扩展名 / 类别），不复制任何文件本体；在线预览仍在 ' +
      '<a href="https://peter1384345.github.io/noi-2027-plan/archive.html" target="_blank" rel="noopener">archive.html ↗</a>（依赖 vendor 化的 docx-preview / SheetJS / Prism）。',
      '<a class="btn primary" href="https://peter1384345.github.io/noi-2027-plan/archive.html" target="_blank" rel="noopener">打开资料库 ↗</a>');

    h += statline([
      { k: '文件', v: nf(M.count), u: '件' },
      { k: '体积', v: (M.bytes / 1048576).toFixed(0), u: 'MB', s: '不进本仓库' },
      { k: '类别', v: kinds.length, u: '类', s: kinds.join(' / ') },
      { k: '清单字段', v: '6', u: '列', s: '路径/字节/mtime/扩展名/类别/哈希' }
    ]);

    h += filters([
      {
        label: '类别', chips: chip('全部 ' + nf(M.count), !state.kind, 'data-kind=""') +
          kinds.map(function (k) {
            return chip(k + ' ' + M.byKind[k][0] + ' 件 / ' + (M.byKind[k][1] / 1048576).toFixed(0) + ' MB',
              state.kind === k, 'data-kind="' + esc(k) + '"');
          }).join('')
      }
    ], nf(list.length) + ' 件命中 · 显示 ' + nf(shown.length));

    if (!list.length) {
      return h + emptyBox('没有匹配的文件', '路径、扩展名与类别都检索过了，关键词「' + esc(state.q) + '」没有命中。',
        '<button class="btn" data-reset>清空筛选</button>');
    }

    h += '<div class="panel" style="padding:6px 8px"><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>路径</th><th>大小</th><th>扩展名</th><th>类别</th></tr></thead><tbody>';
    shown.forEach(function (f) {
      h += '<tr><td class="t" style="word-break:break-all">' + esc(f[0]) + '</td>' +
        '<td class="id">' + (f[1] >= 1048576 ? (f[1] / 1048576).toFixed(1) + ' MB' : (f[1] / 1024).toFixed(0) + ' KB') + '</td>' +
        '<td class="id">' + esc(f[3]) + '</td>' +
        '<td><span class="badge">' + esc(f[4]) + '</span></td></tr>';
    });
    h += '</tbody></table></div></div>';

    if (shown.length < list.length) {
      h += '<div class="pager"><button class="btn" data-more>再加载 ' +
        Math.min(160, list.length - shown.length) + ' 条</button>' +
        '<span class="pg-n">' + nf(shown.length) + ' / ' + nf(list.length) + '</span></div>';
    } else {
      h += '<div class="pager"><span class="pg-n">已显示全部 ' + nf(shown.length) + ' 条</span></div>';
    }

    h += '<div class="panel" style="margin-top:14px"><div class="panel-hd"><span class="dot"></span>边界与理由</div>' +
      '<div class="grid c3">' +
      '<div class="card"><h3>为什么只索引</h3><p>' + nf(M.count) + ' 件 / ' + (M.bytes / 1048576).toFixed(0) +
      ' MB 的二进制与扫描件，镜像进整合站会让仓库体积翻几十倍，且 GitHub Pages 有 1 GB 站点上限。</p></div>' +
      '<div class="card"><h3>为什么只增不改</h3><p>files/ 是资料实体库，团队约定不进常规代码评审；整合站只读清单，任何文件变动回到 noi-2027-plan。</p></div>' +
      '<div class="card"><h3>怎么读正文</h3><p>在 archive.html 里按目录浏览或模糊搜索，PDF 交给浏览器原生阅读器，Word/Excel 由 vendor 库就地预览。</p>' +
      '<div class="meta"><a href="https://peter1384345.github.io/noi-2027-plan/archive.html" target="_blank" rel="noopener">打开资料库 ↗</a></div></div>' +
      '</div></div>';
    return h;
  }

  /* ---------------------------- 5.16 书库 ---------------------------- */
  var BOOK_GROUPS = [
    { k: 'official', t: '官方与纲领', d: 'CCF / 学会发布的文件与出版物，口径优先级最高。' },
    { k: 'classic', t: '经典教材', d: '体系完整、可当主线教材反复读的书。' },
    { k: 'online', t: '在线平台与题库', d: '日常刷题、自测与评测的主战场。' },
    { k: 'local', t: '本地资料资产', d: '团队自整理 / 自存的资料，离线可查。' }
  ];

  function bookName(b, k) {
    return k === 'online' ? (b.n || '') : k === 'local' ? (b.f || '') : (b.t || '');
  }

  function bookBadges(b, k) {
    var out = [];
    if (b.tag) out.push('<span class="badge d2">' + esc(b.tag) + '</span>');
    if (b.y) out.push('<span class="badge">' + esc(b.y) + '</span>');
    if (b.level) out.push('<span class="badge d3">' + esc(b.level) + '</span>');
    if (b.free) out.push('<span class="badge ok">免费</span>');
    if (k === 'local' && b.s) out.push('<span class="badge">' + esc(b.s) + '</span>');
    return out.join('');
  }

  function bookFacts(b, k) {
    var rows = [];
    function add(k2, v) { if (v) rows.push('<div><dt>' + esc(k2) + '</dt><dd>' + esc(v) + '</dd></div>'); }
    add('作者', b.a || b.auth || '');
    add('出版', b.pub || '');
    add('年份', b.y || b.year || '');
    add('标签', b.tag || '');
    add('等级', b.level || (b.lv || []).join(' / '));
    if (k === 'local') { add('存放位置', b.p); }
    add('性质', b.free ? '免费公开' : (k === 'official' ? '官方发布' : ''));
    return '<div class="kv wide">' + rows.join('') + '</div>';
  }

  function viewBooks() {
    if (state.arg) return viewBook(state.arg);
    var B = books(), I = bookIndex();
    if (!bookTotal()) return skelList(6);

    var total = bookTotal();
    var cnt = {};
    BOOK_GROUPS.forEach(function (g) { cnt[g.k] = (B[g.k] || []).length; });

    var h = pageHead('BOOKS · ' + total + ' 本 / ' + nf(I.total || I.items.length) + ' 条',
      '书库：' + total + ' 本精选 + ' + nf(I.total || I.items.length) + ' 条全书目索引',
      '精选书单按「官方 / 经典 / 在线 / 本地」四类给出作者、出版、年份、用途与备注；全书目索引是 noi-2027-plan 的 ' +
      '<code>book_index</code> ' + esc(I.version || '') + '（' + esc(I.updated || '') + '），共 ' + nf(I.total || I.items.length) +
      ' 条、' + (I.chapters || []).length + ' 章，可检索、可按章与等级过滤。',
      '<a class="btn" href="#/contests">看赛事体系</a>' +
      '<a class="btn" href="https://github.com/Peter1384345/noi-2027-plan/tree/main/assets/js/data" target="_blank" rel="noopener">源数据 ↗</a>');

    h += statline([
      { k: '精选', v: total, u: '本' },
      { k: '官方 / 经典', v: cnt.official + ' / ' + cnt.classic, s: '纲领与教材' },
      { k: '在线 / 本地', v: cnt.online + ' / ' + cnt.local, s: '平台与自存资料' },
      { k: '全书目', v: nf(I.total || I.items.length), u: '条', s: esc(I.version || '') + ' · ' + esc(I.updated || '') },
      { k: '分章', v: (I.chapters || []).length, u: '章', s: '合计 ' + nf((I.chapters || []).reduce(function (s, c) { return s + c.count; }, 0)) + ' 条' }
    ]);

    /* 精选书单：四组，组内按源顺序 */
    BOOK_GROUPS.forEach(function (g) {
      var arr = B[g.k] || [];
      if (!arr.length) return;
      h += '<div class="grp-hd"><b>' + esc(g.t) + '</b><span class="g-s">' + esc(g.d) + '</span>' +
        '<span class="g-n">' + arr.length + ' 本</span></div>' +
        '<div class="rows" style="gap:6px">';
      arr.forEach(function (b) {
        var name = bookName(b, g.k);
        h += '<details class="tpl"><summary><b>' + esc(name) + '</b>' +
          '<span class="t-badges">' + bookBadges(b, g.k) + '</span></summary>' +
          '<div class="body">' + bookFacts(b, g.k) +
          (b.use ? '<p class="note"><b>用途</b> · ' + esc(b.use) + '</p>' : '') +
          (b.note ? '<p>' + esc(b.note) + '</p>' : '') +
          (b.tip ? '<p class="note"><b>提醒</b> · ' + esc(b.tip) + '</p>' : '') +
          (b.c ? '<p class="muted">内容：' + esc(b.c) + '</p>' : '') +
          ((b.url || b.u) ? '<div class="meta"><a href="' + esc(b.url || b.u) + '" target="_blank" rel="noopener">打开 ↗</a></div>' : '') +
          '</div></details>';
      });
      h += '</div>';
    });

    /* 全书目索引 */
    var chapters = I.chapters || [];
    var levels = I.levels || [];
    var q = state.q.trim().toLowerCase();
    var list = (I.items || []).filter(function (it) {
      if (state.bookCh && String(it.ch) !== String(state.bookCh)) return false;
      if (state.bookLv && (it.lv || []).indexOf(state.bookLv) < 0) return false;
      if (!q) return true;
      return (it.t + ' ' + (it.sub || '') + ' ' + (it.auth || '') + ' ' + (it.pub || '') + ' ' +
        (it.kind || '') + ' ' + (it.note || '')).toLowerCase().indexOf(q) >= 0;
    });
    var shown = list.slice(0, state.indexN);
    var chName = {};
    chapters.forEach(function (c) { chName[c.no] = c.name; });

    h += '<div class="sec-hd" style="margin-top:var(--s7)"><span class="sec-idx">02</span>' +
      '<h2 class="sec-title">全书目索引 · ' + nf(I.total || (I.items || []).length) + ' 条</h2>' +
      '<p class="sec-sub">' + esc(I.version || '') + '（' + esc(I.updated || '') + '）· 每章条目数与源数据一致；点击名称进入单条阅读器。</p></div>';

    h += filters([
      {
        label: '章节', chips: chip('全部 ' + nf((I.items || []).length), !state.bookCh, 'data-bch=""') +
          chapters.map(function (c) {
            return chip('第 ' + c.no + ' 章 ' + c.name + ' ' + c.count, String(state.bookCh) === String(c.no),
              'data-bch="' + c.no + '"');
          }).join('')
      },
      {
        label: '等级', chips: chip('全部', !state.bookLv, 'data-blv=""') +
          levels.map(function (lv) { return chip(lv, state.bookLv === lv, 'data-blv="' + esc(lv) + '"'); }).join('')
      }
    ], nf(list.length) + ' 条 · 显示 ' + nf(shown.length));

    if (!list.length) {
      return h + emptyBox('没有匹配的条目',
        '关键词「' + esc(state.q) + '」在名称、作者、出版与说明里没有命中，或当前章节 / 等级过滤排除了全部结果。',
        '<button class="btn" data-reset>清空筛选</button>');
    }

    h += '<div class="panel" style="padding:6px 8px"><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>#</th><th>名称</th><th>类型</th><th>年份</th><th>等级</th><th>章节</th></tr></thead><tbody>';
    shown.forEach(function (it) {
      h += '<tr><td class="id">' + String(it.no).padStart(3, '0') + '</td>' +
        '<td class="t"><a href="#/books/' + it.no + '">' + esc(it.t) + '</a>' +
        (it.sub ? '<div class="t-sub">' + esc(it.sub) + '</div>' : '') +
        (it.auth || it.pub ? '<div class="t-sub">' + esc([it.auth, it.pub].filter(Boolean).join(' · ')) + '</div>' : '') +
        '</td>' +
        '<td>' + (it.kind ? '<span class="badge">' + esc(it.kind) + '</span>' : '—') + '</td>' +
        '<td class="id">' + esc(it.year || '—') + '</td>' +
        '<td>' + (it.lv || []).map(function (x) { return '<span class="tag">' + esc(x) + '</span>'; }).join('') + '</td>' +
        '<td class="dim">' + esc(chName[it.ch] || '第 ' + it.ch + ' 章') + '</td></tr>';
    });
    h += '</tbody></table></div></div>';

    if (shown.length < list.length) {
      h += '<div class="pager"><button class="btn" data-bkmore>再加载 ' + Math.min(80, list.length - shown.length) +
        ' 条</button><span class="pg-n">' + nf(shown.length) + ' / ' + nf(list.length) + '</span></div>';
    } else {
      h += '<div class="pager"><span class="pg-n">已显示全部 ' + nf(shown.length) + ' 条</span></div>';
    }
    return h;
  }

  function viewBook(no) {
    var I = bookIndex();
    var items = I.items || [];
    var idx = -1;
    items.forEach(function (it, i) { if (String(it.no) === String(no)) idx = i; });
    if (idx < 0) {
      return '<div class="err"><b>找不到书目条目：' + esc(no) + '</b><a class="btn" href="#/books">返回书库</a></div>';
    }
    var it = items[idx], prev = items[idx - 1], next = items[idx + 1];
    var ch = (I.chapters || []).filter(function (c) { return String(c.no) === String(it.ch); })[0];

    var h = '<div class="toolbar"><a class="btn" href="#/books">← 书库</a>' +
      (prev ? '<a class="btn" href="#/books/' + prev.no + '">← ' + String(prev.no).padStart(3, '0') + '</a>' : '') +
      (next ? '<a class="btn" href="#/books/' + next.no + '">' + String(next.no).padStart(3, '0') + ' →</a>' : '') +
      (it.url ? '<a class="btn" href="' + esc(it.url) + '" target="_blank" rel="noopener">打开来源 ↗</a>' : '') +
      '<span class="count">' + (idx + 1) + ' / ' + items.length + ' · ' + esc(I.version || '') + '</span></div>';

    h += '<article class="panel"><div class="reader">' +
      readerHead('BOOK · NO.' + String(it.no).padStart(3, '0') + (ch ? ' · 第 ' + ch.no + ' 章 ' + ch.name : ''),
        it.t, it.sub || '',
        (it.kind ? '<span class="badge solid">' + esc(it.kind) + '</span>' : '') +
        (it.year ? '<span>' + esc(it.year) + '</span>' : '') +
        (it.lv || []).map(function (x) { return '<span class="tag">' + esc(x) + '</span>'; }).join('') +
        (it.fx || []).map(function (x) { return '<span class="tag g">' + esc(x) + '</span>'; }).join('')) +
      '<div class="kv">' +
      '<div><dt>作者 / 机构</dt><dd>' + esc(it.auth || '—') + '</dd></div>' +
      '<div><dt>出版</dt><dd>' + esc(it.pub || '—') + '</dd></div>' +
      '<div><dt>年份</dt><dd>' + esc(it.year || '—') + '</dd></div>' +
      '<div><dt>适用等级</dt><dd>' + esc((it.lv || []).join(' / ') || '—') + '</dd></div>' +
      '<div><dt>用途</dt><dd>' + esc((it.use || []).join(' / ') || '—') + '</dd></div>' +
      '<div><dt>章节</dt><dd>' + esc(ch ? '第 ' + ch.no + ' 章 ' + ch.name : '—') + '</dd></div>' +
      '</div>' +
      (it.how ? '<h4>获取方式</h4><p>' + esc(it.how) + '</p>' : '') +
      (it.note ? '<h4>说明</h4><p>' + esc(it.note) + '</p>' : '') +
      (it.url ? '<p class="muted" style="margin-top:14px">来源：<a href="' + esc(it.url) + '" target="_blank" rel="noopener">' +
        esc(it.url) + '</a></p>' : '') +
      '</div></article>';
    return h;
  }

  /* ---------------------------- 5.17 赛事体系 ---------------------------- */
  function viewContests() {
    var L = ladder(), C = contestCalendar(), R = contestRules();
    if (!L.length && !C.length) return skelList(6);

    var start = C[0] ? C[0].d : '';

    var h = pageHead('CONTESTS · ' + L.length + ' 段',
      '赛事体系：' + L.length + ' 段晋级链路 / ' + C.length + ' 个赛历节点 / ' + R.length + ' 条规则',
      '晋级链路回答「要过哪几关」，赛历回答「什么时候」，规则回答「一年到底够不够」。数据来自 ' +
      '<a href="data/noi/contests.js" target="_blank" rel="noopener">data/noi/contests.js</a>（noi-2027-plan 原文件转存），只读取值、不改内容。',
      '<a class="btn" href="#/plan">对照 56 周计划</a>' +
      '<a class="btn" href="#/books">书库</a>');

    h += statline([
      { k: '晋级段', v: L.length, u: '段', s: '第一轮 → IOI' },
      { k: '赛历节点', v: C.length, u: '个', s: '含已错过与观察赛' },
      { k: '规则问答', v: R.length, u: '条', s: '含「一年够不够」' },
      { k: '计划起点', v: esc(start || '—'), s: '首节点基准' }
    ]);

    h += '<div class="panel"><div class="panel-hd"><span class="dot"></span>晋级链路' +
      '<span class="more muted">' + L.length + ' 段 · 难度按 NOI 大纲 1–10 级</span></div>';
    L.forEach(function (l, i) {
      h += '<div class="ld"><span class="ld-no">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<div class="ld-main"><h3>' + esc(l.s) + '</h3>' +
        '<div class="c-stats"><span>时间 <b>' + esc(l.t) + '</b></span>' +
        '<span>形式 <b>' + esc(l.f) + '</b></span>' +
        '<span>难度 <b>' + esc(l.d) + '</b></span></div>' +
        '<p>' + esc(l.g) + '</p>' +
        '<p class="note"><b>关键</b> · ' + esc(l.k) + '</p></div></div>';
    });
    h += '</div>';

    h += '<div class="panel"><div class="panel-hd"><span class="dot"></span>计划赛历' +
      '<span class="more muted">' + C.length + ' 个节点 · 按日期排序</span></div><div class="tl">' +
      C.map(function (c) {
        return '<div class="tl-row"><div class="tl-d">' + esc(c.d) + '</div>' +
          '<div><div class="tl-t">' + esc(c.t) + (c.now ? ' <span class="badge d3">当前</span>' : '') +
          '</div><div class="tl-s">' + esc(c.k) + '</div></div></div>';
      }).join('') + '</div></div>';

    h += '<div class="panel"><div class="panel-hd"><span class="dot"></span>规则与常见问题' +
      '<span class="more muted">' + R.length + ' 条</span></div><div class="rows" style="gap:6px">' +
      R.map(function (r) {
        return '<details class="tpl"><summary><b>' + esc(r.q) + '</b></summary>' +
          '<div class="body"><p>' + esc(r.a) + '</p></div></details>';
      }).join('') + '</div></div>';
    return h;
  }

  function stripTags(html) {
    return String(html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  }

  /* 正文首句：第一轮 13 页的 meta description 全站同一句，列表摘要改用页面正文本身 */
  function gist(html, title) {
    var t = stripTags(html);
    if (title && t.indexOf(title) === 0) t = t.slice(title.length).trim();
    return t;
  }


  /* ======================= 6. 路由 ======================== */

  var state = {
    view: 'overview', arg: null, q: '', tier: '', sylMode: 'points', sylCat: '', tplCat: '',
    kbCat: '', kbId: null, stage: '', cardCat: '', kind: '', pkind: '', filesN: 120,
    bookCh: '', bookLv: '', indexN: 80
  };

  var NEEDS = {
    overview: ['meta', 'problems', 'kb', 'roadmap', 'codequest', 'first', 'files', 'bookmeta', 'contests'],
    sites: ['first', 'files'],
    dedup: ['first', 'files'],
    roadmap: ['roadmap'],
    codequest: ['codequest'],
    contests: ['contests'],
    books: ['books'],
    problems: ['meta', 'problems'],
    problem: ['meta', 'problems'],
    syllabus: ['meta', 'problems'],
    cards: ['meta', 'problems'],
    templates: ['meta'],
    kb: ['meta', 'kb'],
    plan: ['meta'],
    daily: ['lessons'],
    first: ['first'],
    papers: ['first'],
    files: ['files']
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
    state.arg = r.arg;
    state.kbId = (r.view === 'kb' && r.arg) ? r.arg : null;
    renderNav(r.view === 'problem' ? 'problems' : r.view);

    var box = byId('view');
    var needs = NEEDS[r.view] || [];
    if (needs.length && !needs.every(function (g) { return STORE.loaded[GROUPS[g][0]]; })) {
      box.innerHTML = '<div class="loading">正在装配数据层 · ' + esc(needs.join(' + ')) + ' …</div>' + skelList(6);
    }

    var p = Promise.all(needs.map(ensure));
    p.then(function () {
      refreshCounts();
      renderNav(r.view === 'problem' ? 'problems' : r.view);
      box.innerHTML = views[r.view]();
      byId('view').scrollTop = 0;
      window.scrollTo({ top: 0 });
      document.dispatchEvent(new CustomEvent('hub:rendered', { detail: { view: r.view } }));
    }).catch(function (e) {
      box.innerHTML = '<div class="err"><b>数据加载失败</b>' +
        '<span>' + esc(e.message) + '</span>' +
        '<span>请确认通过静态服务器访问（node server.mjs），而不是直接双击 file:// 打开。</span>' +
        '<button class="btn" data-reload>重新加载</button></div>';
    });
  }

  var views = {
    overview: viewOverview,
    sites: viewSites,
    dedup: viewDedup,
    roadmap: viewRoadmap,
    codequest: viewCodequest,
    contests: viewContests,
    books: viewBooks,
    problems: viewProblems,
    problem: function () { return viewProblem(state.arg); },
    syllabus: viewSyllabus,
    cards: viewCards,
    templates: viewTemplates,
    kb: viewKb,
    plan: viewPlan,
    daily: function () {
      if (state.arg) return viewDailyLesson(state.arg);
      return viewDaily();
    },
    first: viewFirst,
    papers: viewPapers,
    files: viewFiles
  };

  /* ======================= 7. 交互 ======================== */

  var SEARCHABLE = ['problems', 'syllabus', 'templates', 'kb', 'cards', 'roadmap',
    'codequest', 'first', 'papers', 'files', 'daily', 'books'];

  function bind() {
    window.addEventListener('hashchange', render);

    var q = byId('q');
    var timer = null;
    q.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        state.q = q.value;
        if (SEARCHABLE.indexOf(state.view) >= 0) render();
      }, 140);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
      if (e.key === 'Escape' && document.activeElement === q) { q.value = ''; state.q = ''; q.blur(); render(); }
    });

    document.addEventListener('click', function (e) {
      var t = e.target.closest
        ? e.target.closest('[data-tier],[data-cat],[data-tcat],[data-kcat],[data-mode],[data-stage],[data-ccat],[data-kind],[data-pkind],[data-more],[data-reset],[data-reload],[data-bch],[data-blv],[data-bkmore]')
        : null;
      if (!t) return;
      if (t.hasAttribute('data-reload')) { location.reload(); return; }
      if (t.hasAttribute('data-tier')) { state.tier = t.getAttribute('data-tier'); render(); }
      else if (t.hasAttribute('data-cat')) { state.sylCat = t.getAttribute('data-cat'); render(); }
      else if (t.hasAttribute('data-tcat')) { state.tplCat = t.getAttribute('data-tcat'); render(); }
      else if (t.hasAttribute('data-kcat')) { state.kbCat = t.getAttribute('data-kcat'); render(); }
      else if (t.hasAttribute('data-mode')) { state.sylMode = t.getAttribute('data-mode'); render(); }
      else if (t.hasAttribute('data-stage')) { state.stage = t.getAttribute('data-stage'); render(); }
      else if (t.hasAttribute('data-ccat')) { state.cardCat = t.getAttribute('data-ccat'); render(); }
      else if (t.hasAttribute('data-kind')) { state.kind = t.getAttribute('data-kind'); render(); }
      else if (t.hasAttribute('data-pkind')) { state.pkind = t.getAttribute('data-pkind'); render(); }
      else if (t.hasAttribute('data-more')) { state.filesN += 160; render(); }
      else if (t.hasAttribute('data-bkmore')) { state.indexN += 80; render(); }
      else if (t.hasAttribute('data-bch')) { state.bookCh = t.getAttribute('data-bch'); state.indexN = 80; render(); }
      else if (t.hasAttribute('data-blv')) { state.bookLv = t.getAttribute('data-blv'); state.indexN = 80; render(); }
      else if (t.hasAttribute('data-reset')) {
        state.q = ''; q.value = '';
        state.tier = state.sylCat = state.tplCat = state.kbCat = '';
        state.stage = state.cardCat = state.kind = state.pkind = '';
        state.filesN = 120; state.bookCh = state.bookLv = ''; state.indexN = 80;
        render();
      }
    });
  }

  bind();
  render();
})();
