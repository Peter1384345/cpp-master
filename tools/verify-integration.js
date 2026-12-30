/* ============================================================================
 * 整合仓库一致性校验 (tools/verify-integration.js)
 * ----------------------------------------------------------------------------
 * 校验对象：本仓库内的「唯一一份」数据与目录边界，不重复 round2 的逐题评测。
 *   1. 数量断言（题/测试点/考点/卡片/依赖边/大纲/映射/模板/周/讲义/知识库）
 *   2. 引用完整性：题目 knowledge、卡片键、讲义 topics 都必须能在考点表里解析
 *   3. 映射表：key 合法、下标在范围内、名称与大纲逐条一致
 *   4. 模板字段完整（n / c / lv / cx / code）
 *   5. 知识库文章 id 唯一、blocks 类型合法、空正文仅限「文集」已知缺口
 *   6. 目录边界：不得出现 papers/、docs/legacy/、files/、vendor/ 的复制
 *   7. 不得引用本机绝对路径
 *   8. 原生化正文：路线图专题、CodeQuest 28 天、第一轮 13 页 + 30 题、19 期讲义、真题与资料索引
 *   9. hub.js 引用的每个数据文件都必须真实存在（防线上 404）
 *
 * 用法：node tools/verify-integration.js [--verbose]
 * ==========================================================================*/
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const verbose = process.argv.includes('--verbose');

var fails = [];
var notes = [];

function ok(cond, msg) {
  if (cond) { if (verbose) notes.push('PASS  ' + msg); }
  else fails.push(msg);
}

/* ---------------------------- 载入数据 ---------------------------- */
const win = {};
win.window = win;
win.console = console;
const ctx = vm.createContext(win);

function load(rel) {
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) { fails.push('缺少数据文件：' + rel); return; }
  try {
    vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: rel });
  } catch (e) {
    fails.push(rel + ' 执行失败：' + e.message.split('\n')[0]);
  }
}

['round2/js/data/syllabus.js', 'round2/js/data/syllabus-map.js', 'round2/js/data/daily-links.js',
  'round2/js/data/relations.js'
].forEach(load);

for (const f of ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J']) load('round2/js/data/problems-' + f + '.js');
for (const f of ['A', 'B', 'C']) load('round2/js/data/cards-' + f + '.js');
load('data/noi/syllabus.js');
load('data/noi/weeks.js');
load('data/noi/templates.js');
load('data/daily/index.js');
fs.readdirSync(path.join(ROOT, 'data/kb')).filter(f => f.endsWith('.js'))
  .forEach(f => load('data/kb/' + f));

/* ---------------------------- 数量断言 ---------------------------- */
const CSP = win.CSP || {};
const problems = CSP.problems || [];
const syllabus = CSP.syllabus || [];
const cards = CSP.cards || {};
const prereq = CSP.prereq || [];
const map = CSP.syllabusMap || {};
const outline = (win.SYLLABUS && win.SYLLABUS.points) || [];
const weeks = win.WEEKS || [];
const phases = win.PHASES || [];
const tpl = win.TEMPLATES || [];
const daily = win.DAILY || [];
const KB = win.KB || {};

const tests = problems.reduce((s, p) => s + (p.tests || []).length, 0);

ok(problems.length === 75, '题目数应为 75，实际 ' + problems.length);
ok(tests === 375, '测试点总数应为 375，实际 ' + tests);
ok(problems.every(p => (p.tests || []).length === 5), '每题应恰好 5 个测试点');
ok(syllabus.length === 90, '考纲考点应为 90，实际 ' + syllabus.length);
ok(Object.keys(cards).length === 90, '知识卡应为 90，实际 ' + Object.keys(cards).length);
ok(prereq.length === 114, '依赖边应为 114，实际 ' + prereq.length);
ok(outline.length === 198, 'NOI 大纲应为 198，实际 ' + outline.length);
ok(Object.keys(map).length === 90, '映射表应为 90 键，实际 ' + Object.keys(map).length);
ok(tpl.length === 66, '模板应为 66，实际 ' + tpl.length);
ok(weeks.length === 56, '周计划应为 56 周，实际 ' + weeks.length);
ok(phases.length === 6, '阶段应为 6，实际 ' + phases.length);
ok(daily.length === 19, '讲义应为 19 期，实际 ' + daily.length);

const kbArts = Object.keys(KB).reduce((s, c) => s + KB[c].length, 0);
ok(kbArts === 73, '知识库文章应为 73 篇，实际 ' + kbArts);

/* ---------------------------- 引用完整性 ---------------------------- */
const ids = new Set(syllabus.map(s => s.id));
const badKnow = [];
problems.forEach(p => (p.knowledge || []).forEach(k => { if (!ids.has(k)) badKnow.push(p.id + '→' + k); }));
ok(badKnow.length === 0, '题目引用了不存在的考点：' + badKnow.slice(0, 5).join(', '));

const missingCards = syllabus.filter(s => !cards[s.id]).map(s => s.id);
ok(missingCards.length === 0, '考点缺知识卡：' + missingCards.slice(0, 5).join(', '));

const badDaily = [];
daily.forEach(l => (l.topics || []).forEach(t => { if (!ids.has(t)) badDaily.push(l.no + '→' + t); }));
ok(badDaily.length === 0, '讲义引用了不存在的考点：' + badDaily.slice(0, 5).join(', '));

const badEdge = [];
prereq.forEach(e => { if (!ids.has(e[0]) || !ids.has(e[1])) badEdge.push(e[0] + '→' + e[1]); });
ok(badEdge.length === 0, '依赖边端点不存在：' + badEdge.slice(0, 5).join(', '));

/* ---------------------------- 映射表 ---------------------------- */
const badMap = [];
Object.keys(map).forEach(k => {
  if (!ids.has(k)) badMap.push('key ' + k + ' 不是考点');
  (map[k] || []).forEach(m => {
    if (typeof m.i !== 'number' || m.i < 0 || m.i >= outline.length) badMap.push('key ' + k + ' 下标越界 ' + m.i);
    else if (outline[m.i][0] !== m.name) badMap.push('key ' + k + ' 名称不符：' + m.name + ' ≠ ' + outline[m.i][0]);
  });
});
ok(badMap.length === 0, '映射表异常：' + badMap.slice(0, 5).join('；'));

const mappedKeys = Object.keys(map).filter(k => (map[k] || []).length > 0).length;
ok(mappedKeys === 79, '有对应条目的考点应为 79，实际 ' + mappedKeys);

/* ---------------------------- 模板 / 知识库 ---------------------------- */
const badTpl = tpl.filter(t => !t.n || !t.c || !t.lv || !t.cx || !t.code);
ok(badTpl.length === 0, '模板字段不完整：' + badTpl.slice(0, 3).map(t => t.n).join(','));

const seen = new Set();
const dupIds = [];
const kinds = new Set(['h4', 'h', 'p', 'li', 'code']);
const badBlock = [];
const emptyBlocks = [];
Object.keys(KB).forEach(cat => KB[cat].forEach(a => {
  if (seen.has(a.id)) dupIds.push(a.id);
  seen.add(a.id);
  // 文集 7 篇在源仓库就只有标题、正文为空（内容本身不在 kb 数据层），属已知缺口，只统计不判错
  if (!a.blocks || !a.blocks.length) emptyBlocks.push(a.id);
  (a.blocks || []).forEach(b => { if (!kinds.has(b.k)) badBlock.push(a.id + ':' + b.k); });
}));
ok(dupIds.length === 0, '知识库文章 id 重复：' + dupIds.slice(0, 5).join(','));
ok(badBlock.length === 0, '知识库 block 类型非法：' + badBlock.slice(0, 5).join(','));
ok(emptyBlocks.length <= 7, '空正文文章数超出已知的 7 篇（文集）：' + emptyBlocks.length);
ok(emptyBlocks.every(id => id.indexOf('essay-') === 0), '空正文文章应仅出现在 文集：' + emptyBlocks.slice(0, 5).join(','));

/* ---------------------------- 原生化正文数据 ---------------------------- */
load('roadmap/data/stages.js');
load('roadmap/data/calendar.js');
load('roadmap/data/resources.js');
load('roadmap/data/faq.js');
load('data/codequest/days.js');
load('data/first-round/pages.js');
load('data/first-round/quiz.js');
load('data/first-round/papers.js');
load('data/daily/lessons.js');
load('data/noi/files-manifest.js');
load('data/noi/books.js');
load('data/noi/book-index.js');
load('data/noi/contests.js');

const STAGES = win.STAGES || [];
const topics = STAGES.reduce((s, x) => s + (x.topics || []).length, 0);
const CQ = win.CODEQUEST || { days: [], meta: {} };
const FR = win.FIRST_ROUND || { pages: [] };
const FQ = win.FIRST_QUIZ || { questions: [], meta: {} };
const PAPERS = win.PAPER_INDEX || { files: [], meta: {} };
const LESSON_BODIES = win.DAILY_LESSONS || { lessons: [] };
const MANIFEST = win.FILE_MANIFEST || { files: [], count: 0, bytes: 0 };

ok(STAGES.length === 4, '路线图阶段应为 4，实际 ' + STAGES.length);
ok(topics === 28, '路线图专题应为 28，实际 ' + topics);
ok(STAGES.every(s => s.name && s.desc && (s.goals || []).length && (s.topics || []).length),
  '路线图每个阶段应包含名称/描述/目标/专题');
ok(STAGES.every(s => (s.topics || []).every(t => t.title && (t.items || []).length)),
  '路线图专题应包含标题与要点');

ok(CQ.days.length === 28, 'CodeQuest 应为 28 天，实际 ' + CQ.days.length);
ok(CQ.days.every((d, i) => d.day === i + 1), 'CodeQuest 天序号应连续 1–28');
ok(CQ.days.every(d => d.title && d.conceptHtml && d.conceptHtml.length > 200),
  'CodeQuest 每天应有标题与正文');
ok(CQ.days.every(d => (d.keyPoints || []).length >= 3), 'CodeQuest 每天应至少有 3 条要点');
ok(CQ.days.every(d => (d.quizzes || []).length === 2), 'CodeQuest 每天应恰好 2 道随堂题');
ok(CQ.days.every(d => d.quizzes.every(q => q.question && q.explanation)),
  '随堂题应包含题干与解析');
ok(CQ.days.every(d => d.quizzes.every(q => q.type !== 'choice' ||
  (typeof q.answer === 'number' && q.answer >= 0 && q.answer < q.options.length))),
  '选择题答案下标应落在选项范围内');

const FR_IDS = ['index', 'route', 'rounds', 'freq', 'choice', 'read', 'complete', 'method',
  'plan', 'battle', 'quiz', 'papers', 'sites'];
ok(FR.pages.length === 13, '第一轮页面应为 13，实际 ' + FR.pages.length);
ok(FR_IDS.every((id, i) => FR.pages[i] && FR.pages[i].id === id), '第一轮页序应与原站一致');
ok(FR.pages.every(p => p.html && p.html.length > 500), '第一轮每页应有正文');
ok(FR.pages.every(p => !/<script|<nav|data-page-node-id|style=/.test(p.html)),
  '第一轮正文不应残留脚本 / 导航 / 内联样式');
ok(FR.pages.every(p => !/href="[a-z0-9_-]+\.html/.test(p.html)),
  '第一轮正文内的 *.html 链接应改写为站内路由');
ok(FR.pages.every(p => !/href="papers\//.test(p.html)),
  '第一轮正文内的 papers/ 链接应改写为源站绝对地址');

ok(FQ.questions.length === 30, '第一轮真题单选应为 30 道，实际 ' + FQ.questions.length);
ok(FQ.questions.every(q => q.stem && q.opts.length === 4 && q.ans >= 0 && q.ans < 4),
  '第一轮每道单选应有 4 个选项且答案合法');

ok(PAPERS.files.length === 10, '真题索引应为 10 个文件，实际 ' + PAPERS.files.length);
ok(PAPERS.files.every(f => f.file && f.bytes > 0 && /^[0-9a-f]{16}$/.test(f.sha256)),
  '真题索引每条应有文件名/字节数/sha256');
ok(PAPERS.files.every(f => /^https:\/\//.test(f.live) && /papers\//.test(f.live)),
  '真题索引应给出源站绝对地址');
ok(PAPERS.meta.reason && PAPERS.meta.reason.indexOf('CCF') >= 0, '真题索引应注明不内置的原因');

ok(LESSON_BODIES.lessons.length === 19, '讲义正文应为 19 期，实际 ' + LESSON_BODIES.lessons.length);
ok(LESSON_BODIES.lessons.every((l, i) => l.no === daily[i].no && l.slug === daily[i].slug),
  '讲义正文期号应与索引一一对应');
ok(LESSON_BODIES.lessons.every(l => l.html && l.html.length > 1500), '每期讲义应有正文');
ok(LESSON_BODIES.lessons.every(l => !/```/.test(l.html)), '讲义正文不应残留 Markdown 代码围栏');
ok(LESSON_BODIES.lessons.every(l => l.code && l.code.length > 200), '每期讲义应内嵌配套 .cpp');

ok(MANIFEST.count === 1133 && MANIFEST.files.length === 1133,
  '资料库清单应为 1133 件，实际 ' + MANIFEST.files.length);
ok(MANIFEST.files.every(f => Array.isArray(f) && f.length === 6 && typeof f[0] === 'string'),
  '资料库清单每条应为 [路径, 字节数, mtime, 扩展名, 类别, hash]');
ok(MANIFEST.files.reduce((s, f) => s + f[1], 0) === MANIFEST.bytes,
  '资料库清单字节数应与汇总一致');

/* ---------------------------- 书库与赛事 ---------------------------- */
const BOOKS = win.BOOKS || {};
const BI = win.BOOK_INDEX || { items: [], chapters: [] };
const LADDER = win.LADDER || [];
const C_CAL = win.CONTEST_CALENDAR || [];
const RULES = win.RULES || [];

const bookGroups = ['official', 'classic', 'online', 'local'];
const bookCount = bookGroups.reduce((s, k) => s + (BOOKS[k] || []).length, 0);
ok(bookCount === 41, '精选书单应为 41 本，实际 ' + bookCount);
ok((BOOKS.official || []).length === 6, 'official 应为 6 本，实际 ' + (BOOKS.official || []).length);
ok((BOOKS.classic || []).length === 13, 'classic 应为 13 本，实际 ' + (BOOKS.classic || []).length);
ok((BOOKS.online || []).length === 12, 'online 应为 12 本，实际 ' + (BOOKS.online || []).length);
ok((BOOKS.local || []).length === 10, 'local 应为 10 本，实际 ' + (BOOKS.local || []).length);
ok(['official', 'classic'].every(k => (BOOKS[k] || []).every(b => b.t && b.a && b.pub && b.use)),
  '官方 / 经典书应含书名、作者、出版与用途');
ok((BOOKS.online || []).every(b => b.n && b.u), '在线平台应含名称与地址');
ok((BOOKS.local || []).every(b => b.f && b.use), '本地资料应含文件名与用途');

ok(BI.total === 543, '书目索引应为 543 条，实际 ' + BI.total);
ok((BI.items || []).length === 543, '书目索引 items 应为 543 条，实际 ' + (BI.items || []).length);
ok((BI.chapters || []).length === 8, '书目索引应为 8 章，实际 ' + (BI.chapters || []).length);
ok((BI.chapters || []).reduce((s, c) => s + c.count, 0) === BI.total,
  '8 章条目数合计应等于总数 ' + BI.total + '，实际 ' + (BI.chapters || []).reduce((s, c) => s + c.count, 0));
ok([107, 72, 62, 91, 104, 39, 50, 18].every((n, i) => (BI.chapters || [])[i] && BI.chapters[i].count === n),
  '各章条目数应为 107/72/62/91/104/39/50/18');
const chSeen = {};
(BI.items || []).forEach(it => { chSeen[it.ch] = (chSeen[it.ch] || 0) + 1; });
ok((BI.chapters || []).every(c => chSeen[c.no] === c.count), '每章实际条目数应与 chapter.count 一致');
ok((BI.items || []).every((it, i) => it.no === i + 1 && it.t && it.ch), '书目条目应连续编号且含名称与章号');
ok(!!BI.version && /^\d{4}-\d{2}-\d{2}$/.test(BI.updated || ''), '书目索引应带版本号与更新日期');

ok(LADDER.length === 8, '晋级链路应为 8 段，实际 ' + LADDER.length);
ok(LADDER.every(l => l.s && l.t && l.f && l.g && l.k), '每段链路应含名称/时间/形式/说明/关键');
ok(C_CAL.length === 11, '赛事赛历应为 11 条，实际 ' + C_CAL.length);
ok(C_CAL.every(c => /^\d{4}-\d{2}-\d{2}$/.test(c.d) && c.t && c.k), '赛历每条应含 ISO 日期/标题/说明');
ok(C_CAL.map(c => c.d).join() === C_CAL.map(c => c.d).slice().sort().join(), '赛历应按日期升序');
ok(RULES.length === 6, '规则问答应为 6 条，实际 ' + RULES.length);
ok(RULES.every(r => r.q && r.a), '规则问答应含问题与回答');
ok((win.CALENDAR || []).length === 12, 'roadmap 的 window.CALENDAR 不应被 contests.js 覆盖');

/* ---------------------------- hub.js 引用的数据文件 ---------------------------- */
const hubSrc = fs.readFileSync(path.join(ROOT, 'assets/hub.js'), 'utf8');
const gFrom = hubSrc.indexOf('var GROUPS = {');
const gTo = hubSrc.indexOf('function ensure', gFrom);
ok(gFrom > 0 && gTo > gFrom, 'hub.js 里找不到 GROUPS 数据组定义');
const refs = new Set();
hubSrc.slice(gFrom, gTo).replace(/'((?:round2|data|roadmap)\/[^']+\.js)'/g, (m, p) => { refs.add(p); return m; });
ok(refs.size >= 20, 'hub.js 数据组引用过少，可能解析失败：' + refs.size);
const missingRefs = Array.from(refs).filter(p => !exists(p));
ok(missingRefs.length === 0, 'hub.js 引用了不存在的数据文件：' + missingRefs.join(', '));

/* ---------------------------- 目录边界 ---------------------------- */
function exists(rel) { return fs.existsSync(path.join(ROOT, rel)); }
ok(!exists('papers'), '不应包含 papers/');
ok(!exists('round2/docs/legacy'), '不应包含 round2/docs/legacy/');
ok(!exists('files'), '不应包含 files/');
ok(!exists('vendor'), '不应包含 vendor/');
ok(exists('.nojekyll'), '缺少 .nojekyll（GitHub Pages 需要）');
ok(exists('index.html') && exists('server.mjs'), '缺少入口页或本地服务器');

/* ---------------------------- 绝对路径扫描 ---------------------------- */
const SCAN_EXT = new Set(['.html', '.js', '.css', '.mjs', '.md']);
// 用拼接构造，避免脚本自身命中规则
const ABS = [new RegExp('/work' + 'space/'), new RegExp('/home/' + 'trae/'), new RegExp('[A-Z]:\\\\' + 'Users\\\\')];
const hits = [];
function walk(dir) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(d => {
    const abs = path.join(dir, d.name);
    if (d.isDirectory()) {
      if (d.name === '.git' || d.name === 'codequest') return; // codequest 为第三方课程站，单独豁免
      walk(abs);
      return;
    }
    if (!SCAN_EXT.has(path.extname(d.name))) return;
    const rel = path.relative(ROOT, abs);
    if (rel === path.join('tools', 'verify-integration.js')) return;
    if (rel.startsWith('round2/README') || rel.startsWith('roadmap/README')) return;
    // 书库数据里 local 分组的 p 字段记录的是资料在制作机上的存放位置（源仓库原值），
    // 属于「被索引的内容」而不是本仓库的路径引用，单独豁免绝对路径扫描。
    if (rel === path.join('data', 'noi', 'books.js')) return;
    const txt = fs.readFileSync(abs, 'utf8');
    ABS.forEach(re => { if (re.test(txt)) hits.push(rel); });
  });
}
walk(ROOT);
ok(hits.length === 0, '发现本机绝对路径引用：' + Array.from(new Set(hits)).slice(0, 5).join(', '));

/* ---------------------------- 输出 ---------------------------- */
notes.forEach(n => console.log(n));
if (fails.length) {
  console.error('\n整合校验失败 ' + fails.length + ' 项：');
  fails.forEach(f => console.error('  ✗ ' + f));
  process.exit(1);
}
console.log('\n整合校验通过：' +
  problems.length + ' 题 / ' + tests + ' 测试点 / ' +
  syllabus.length + ' 考点 / ' + Object.keys(cards).length + ' 卡 / ' +
  prereq.length + ' 依赖边 / ' + outline.length + ' 大纲 / ' +
  Object.keys(map).length + ' 映射（' + mappedKeys + ' 有对应）/ ' +
  tpl.length + ' 模板 / ' + weeks.length + ' 周 / ' +
  daily.length + ' 期讲义 / ' + kbArts + ' 篇知识库\n' +
  '原生化正文：' + STAGES.length + ' 阶段 ' + topics + ' 专题 / ' +
  CQ.days.length + ' 天课程 / ' + FR.pages.length + ' 页第一轮 + ' + FQ.questions.length + ' 题 / ' +
  LESSON_BODIES.lessons.length + ' 期讲义正文 / ' +
  PAPERS.files.length + ' 个真题索引 / ' + MANIFEST.count + ' 件资料索引\n' +
  '书库与赛事：' + bookCount + ' 本精选 / ' + BI.total + ' 条书目索引（' + (BI.chapters || []).length + ' 章）/ ' +
  LADDER.length + ' 段晋级链路 / ' + C_CAL.length + ' 个赛历节点 / ' + RULES.length + ' 条规则');
