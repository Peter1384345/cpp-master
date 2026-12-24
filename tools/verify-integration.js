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
  daily.length + ' 期讲义 / ' + kbArts + ' 篇知识库');
