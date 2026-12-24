/* ============================================================================
 * C++master · 运行时状态 (assets/status.js)
 * ----------------------------------------------------------------------------
 * 只展示「能验证的真实状态」，不写死任何数字：
 *   1. 构建信息：GitHub REST API 读取 cpp-master/main 最新提交（sha / 时间 / 标题）
 *   2. 评测可用性：探测判题器实际使用的两条通道（Wandbox / Compiler Explorer）
 *   3. 最近更新：提交时间 + 本页文件时间（document.lastModified）
 *   4. 本机进度：只读 round2 控制台写入 localStorage 的提交记录
 * 全部请求带超时、失败降级为「未知/离线」，不伪造成功状态。
 * ==========================================================================*/
(function (global) {
  'use strict';

  var REPO = 'Peter1384345/cpp-master';
  var BUILD_CACHE_KEY = 'cpmaster.buildinfo.v1';
  var BUILD_TTL = 6 * 3600 * 1000;
  var PROBE_TIMEOUT = 8000;

  var listeners = [];
  var state = {
    online: (typeof navigator !== 'undefined' && 'onLine' in navigator) ? !!navigator.onLine : true,
    pageTime: parseTime(document.lastModified),
    build: { state: 'loading' },
    judge: { state: 'loading', channels: { wandbox: { state: 'loading' }, godbolt: { state: 'loading' } }, checkedAt: 0 }
  };

  /* ----------------------------- 工具 ----------------------------- */
  function parseTime(v) {
    if (!v) return 0;
    var t = (v instanceof Date) ? v.getTime() : Date.parse(v);
    return isNaN(t) ? 0 : t;
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function fmtDate(ts) {
    var t = typeof ts === 'number' ? ts : parseTime(ts);
    if (!t) return '—';
    var d = new Date(t);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function rel(ts) {
    var t = typeof ts === 'number' ? ts : parseTime(ts);
    if (!t) return '—';
    var s = Math.round((Date.now() - t) / 1000);
    if (s < 0) s = 0;
    if (s < 60) return s + ' 秒前';
    if (s < 3600) return Math.floor(s / 60) + ' 分钟前';
    if (s < 86400) return Math.floor(s / 3600) + ' 小时前';
    if (s < 86400 * 30) return Math.floor(s / 86400) + ' 天前';
    return fmtDate(t).slice(0, 10);
  }

  function emit() {
    listeners.forEach(function (fn) { try { fn(state); } catch (e) { /* 单个订阅者异常不影响其它渲染 */ } });
  }

  function on(fn) {
    listeners.push(fn);
    try { fn(state); } catch (e) { /* noop */ }
    return function () {
      var i = listeners.indexOf(fn);
      if (i >= 0) listeners.splice(i, 1);
    };
  }

  function withTimeout(url, opts, ms) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = null;
    var o = Object.assign({}, opts || {});
    if (ctrl) {
      o.signal = ctrl.signal;
      timer = setTimeout(function () { try { ctrl.abort(); } catch (e) { /* noop */ } }, ms || PROBE_TIMEOUT);
    }
    return fetch(url, o).then(function (r) {
      if (timer) clearTimeout(timer);
      return r;
    }, function (e) {
      if (timer) clearTimeout(timer);
      throw e;
    });
  }

  function discardBody(res) {
    try {
      if (res.body && typeof res.body.cancel === 'function') res.body.cancel();
    } catch (e) { /* noop */ }
  }

  /* ----------------------------- 构建信息 ----------------------------- */
  function readBuildCache() {
    try {
      var raw = localStorage.getItem(BUILD_CACHE_KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !o.t || Date.now() - o.t > BUILD_TTL || !o.data) return null;
      return o.data;
    } catch (e) { return null; }
  }

  function writeBuildCache(data) {
    try {
      localStorage.setItem(BUILD_CACHE_KEY, JSON.stringify({ t: Date.now(), data: data }));
    } catch (e) { /* 隐私模式 / 配额不足时静默 */ }
  }

  function applyBuild(data, cached) {
    state.build = {
      state: 'ok',
      cached: !!cached,
      sha: data.sha,
      short: String(data.sha || '').slice(0, 7),
      date: data.date,
      ts: parseTime(data.date),
      msg: data.msg,
      url: data.url
    };
    emit();
  }

  function fetchBuild() {
    var cached = readBuildCache();
    if (cached) { applyBuild(cached, true); return; }

    state.build = { state: 'loading' };
    emit();

    withTimeout('https://api.github.com/repos/' + REPO + '/commits/main', {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store'
    }).then(function (r) {
      if (!r.ok) throw new Error('GitHub API HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      var commit = (j && j.commit) || {};
      var data = {
        sha: j && j.sha,
        date: (commit.committer && commit.committer.date) || (commit.author && commit.author.date) || '',
        msg: String((commit.message || '').split('\n')[0]).slice(0, 96),
        url: (j && j.html_url) || ('https://github.com/' + REPO + '/commit/' + (j && j.sha))
      };
      writeBuildCache(data);
      applyBuild(data, false);
    }).catch(function (e) {
      state.build = { state: 'error', error: (e && e.message) || '未知错误' };
      emit();
    });
  }

  /* ----------------------------- 评测探测 ----------------------------- */
  function judgeEndpointOverride() {
    try {
      var raw = localStorage.getItem('csp-s-v5-store');
      if (!raw) return '';
      var o = JSON.parse(raw);
      return (o && o.settings && o.settings.judgeEndpoint) || '';
    } catch (e) { return ''; }
  }

  function probe(name, url, opts) {
    var t0 = (global.performance && performance.now) ? performance.now() : Date.now();
    return withTimeout(url, opts, PROBE_TIMEOUT).then(function (r) {
      var ms = Math.round(((global.performance && performance.now) ? performance.now() : Date.now()) - t0);
      discardBody(r);
      return { state: r.ok ? 'ok' : 'fail', code: r.status, ms: ms };
    }).catch(function (e) {
      var ms = Math.round(((global.performance && performance.now) ? performance.now() : Date.now()) - t0);
      var msg = (e && e.name === 'AbortError') ? '超时' : ((e && e.message) || '网络错误');
      return { state: 'fail', ms: ms, error: msg };
    });
  }

  function runJudgeProbe() {
    if (!state.online) {
      state.judge = {
        state: 'offline', checkedAt: Date.now(),
        channels: { wandbox: { state: 'unknown' }, godbolt: { state: 'unknown' } }
      };
      emit();
      return;
    }

    state.judge = {
      state: 'loading', checkedAt: 0,
      channels: { wandbox: { state: 'loading' }, godbolt: { state: 'loading' } }
    };
    emit();

    var wandboxUrl = judgeEndpointOverride() || 'https://wandbox.org/api/compile.json';
    // Wandbox 的编译接口是 POST，探测用同源 API 列表（CORS 全开），拿不到正文即取消。
    var wandboxProbeUrl = /^https:\/\/wandbox\.org\//.test(wandboxUrl)
      ? 'https://wandbox.org/api/list.json'
      : wandboxUrl;

    Promise.all([
      probe('wandbox', wandboxProbeUrl, { method: 'GET', mode: 'cors', cache: 'no-store' }),
      probe('godbolt', 'https://godbolt.org/api/compilers/c++', {
        method: 'GET', mode: 'cors', cache: 'no-store', headers: { Accept: 'application/json' }
      })
    ]).then(function (res) {
      var w = res[0], g = res[1];
      var okCount = (w.state === 'ok' ? 1 : 0) + (g.state === 'ok' ? 1 : 0);
      state.judge = {
        state: okCount === 2 ? 'ok' : (okCount === 1 ? 'partial' : 'fail'),
        checkedAt: Date.now(),
        channels: { wandbox: w, godbolt: g }
      };
      emit();
    });
  }

  /* ----------------------------- 本机进度 ----------------------------- */
  function localProgress() {
    try {
      var raw = localStorage.getItem('csp-s-v5-store');
      if (!raw) return null;
      var s = JSON.parse(raw);
      var subs = (s && s.subs) || [];
      if (!subs.length) return { subs: 0, solved: 0, attempted: 0, last: 0 };
      var solved = {}, attempted = {}, last = 0;
      subs.forEach(function (x) {
        if (!x || !x.pid) return;
        attempted[x.pid] = 1;
        if ((x.score || 0) >= 100) solved[x.pid] = 1;
        if ((x.ts || 0) > last) last = x.ts;
      });
      return {
        subs: subs.length,
        solved: Object.keys(solved).length,
        attempted: Object.keys(attempted).length,
        last: last
      };
    } catch (e) { return null; }
  }

  /* ----------------------------- 启动 ----------------------------- */
  if (typeof window !== 'undefined') {
    window.addEventListener('online', function () {
      state.online = true; emit(); runJudgeProbe();
    });
    window.addEventListener('offline', function () {
      state.online = false; emit();
    });
  }

  global.STATUS = {
    state: state,
    on: on,
    refreshBuild: fetchBuild,
    refreshJudge: runJudgeProbe,
    local: localProgress,
    rel: rel,
    fmtDate: fmtDate,
    repo: REPO
  };

  /* ----------------------------- 渲染 ----------------------------- */
  function $(sel) { return document.querySelector(sel); }
  function setAll(sel, text) {
    var nodes = document.querySelectorAll(sel);
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = text;
  }
  function setDot(node, cls) {
    if (!node) return;
    node.className = 'dot ' + cls;
  }

  function judgeText(j) {
    if (j.state === 'ok') return '双通道可用';
    if (j.state === 'partial') return '单通道可用';
    if (j.state === 'fail') return '暂不可用';
    if (j.state === 'offline') return '离线';
    return '探测中';
  }
  function judgeShort(j) {
    if (j.state === 'ok') return '双通道';
    if (j.state === 'partial') return '单通道';
    if (j.state === 'fail') return '不可用';
    if (j.state === 'offline') return '离线';
    return '探测中';
  }
  function judgeDot(j) {
    if (j.state === 'ok') return 'ok';
    if (j.state === 'partial') return 'warn';
    if (j.state === 'fail') return 'bad';
    if (j.state === 'offline') return 'mute';
    return 'load';
  }
  function judgeBar(j) {
    if (j.state === 'ok') return 100;
    if (j.state === 'partial') return 55;
    if (j.state === 'fail') return 8;
    if (j.state === 'offline') return 0;
    return 18;
  }
  function channelText(c) {
    if (!c) return '未探测';
    var t = c.ms ? (c.ms >= 1000 ? (c.ms / 1000).toFixed(1) + 's' : c.ms + 'ms') : '';
    if (c.state === 'ok') return '✓' + t;
    if (c.state === 'fail') return '✕' + t;
    if (c.state === 'loading') return '…';
    return '—';
  }

  function render() {
    var b = state.build, j = state.judge, lp = localProgress();

    /* 顶栏状态胶囊 */
    var pillDot = $('[data-sys="judge-dot"]') || document.getElementById('judge-dot');
    if (document.getElementById('judge-dot')) setDot(document.getElementById('judge-dot'), judgeDot(j));
    if (document.getElementById('judge-text')) document.getElementById('judge-text').textContent = '评测 · ' + judgeText(j);
    if (document.getElementById('version-text')) {
      document.getElementById('version-text').textContent =
        b.state === 'ok' ? 'main@' + b.short : 'main';
    }
    var vp = document.getElementById('version-pill');
    if (vp) vp.title = b.state === 'ok' ? b.msg : '当前部署版本（GitHub 最新提交）';

    /* Hero 系统状态卡 */
    setDot(pillDot, judgeDot(j));
    setAll('[data-sys="build-short"]', b.state === 'ok' ? 'main@' + b.short : (b.state === 'error' ? 'main' : '…'));
    setAll('[data-sys="build-msg"]', b.state === 'ok' ? b.msg : (b.state === 'error' ? '按 Pages 构建' : '正在读取最新提交'));
    setAll('[data-sys="build-date"]', b.state === 'ok' ? fmtDate(b.ts) : (state.pageTime ? fmtDate(state.pageTime) : '—'));
    setAll('[data-sys="judge"]', judgeText(j));
    var bar = $('[data-sys="judge-bar"]');
    if (bar) bar.style.width = judgeBar(j) + '%';
    var sub = 'WB ' + channelText(j.channels.wandbox) + ' · CE ' + channelText(j.channels.godbolt);
    setAll('[data-sys="judge-sub"]', j.state === 'offline' ? '当前离线，评测需联网' : sub);

    if (lp) {
      setAll('[data-sys="local"]', lp.attempted ? lp.solved + ' / ' + lp.attempted + ' 题' : '暂无记录');
      setAll('[data-sys="local-sub"]', lp.subs
        ? lp.subs + ' 次提交 · 最近 ' + rel(lp.last)
        : '在第二轮控制台提交后出现');
    }

    /* 侧栏与页脚 */
    setAll('[data-live="version-short"]', b.state === 'ok' ? 'main@' + b.short : (b.state === 'error' ? 'main' : '…'));
    setAll('[data-live="judge-short"]', judgeShort(j));
    setAll('[data-live="local-short"]', lp ? (lp.attempted ? lp.solved + '/' + lp.attempted : '—') : '—');
    var meta = 'main';
    if (b.state === 'ok') meta = 'main@' + b.short + ' · 提交 ' + fmtDate(b.ts);
    else if (b.state === 'error') meta = 'main · 按 Pages 构建';
    meta += ' · 本页 ' + fmtDate(state.pageTime);
    setAll('[data-live="footer-meta"]', meta);
  }

  /* 滚动进度：1px，仅在可滚动时显示 */
  function bindProgress() {
    var bar = document.getElementById('progress');
    if (!bar) return;
    var raf = 0;
    function update() {
      raf = 0;
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.pageYOffset / max)) : 0;
      bar.style.width = (p * 100).toFixed(2) + '%';
    }
    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  function bindActions() {
    var pill = document.getElementById('judge-pill');
    if (pill) pill.addEventListener('click', function () {
      if (!state.online) return;
      runJudgeProbe();
    });
  }

  if (typeof document !== 'undefined') {
    STATUS.on(render);
    document.addEventListener('hub:rendered', render);
    document.addEventListener('DOMContentLoaded', render);
    bindProgress();
    bindActions();
    render();
  }

  fetchBuild();
  runJudgeProbe();
})(typeof window !== 'undefined' ? window : globalThis);
