/* ============================================================================
 * cpp-daily 机器可读索引 (index.js)
 * ----------------------------------------------------------------------------
 * 位置约定：本文件是「哪一期讲义覆盖哪个考纲考点」的唯一事实源。
 *   topics 使用第二轮题库的考点 id（csp-s-2026-round2-v5/js/data/syllabus.js，
 *   共 90 条，形如 ds.bit / str.kmp）。两边 id 不一致时以第二轮为准。
 *
 * 已发布：0001–0019（数据结构主线 0001–0017，搜索与二分 0018–0019）。
 * 新增一期：在此追加一条，并在 syllabus.md 里把对应行从「未完成待排」移到「已完成」。
 * ==========================================================================*/
(function () {
  'use strict';
  (typeof window !== 'undefined' ? window : globalThis).DAILY = [
    { no: 1, slug: 'fenwick_tree', title: '树状数组 Fenwick Tree', level: 'S', topics: ['ds.bit'] },
    { no: 2, slug: 'segment_tree_lazy', title: '线段树 + 懒标记', level: 'S', topics: ['ds.segtree', 'ds.lazy'] },
    { no: 3, slug: 'sparse_table', title: '稀疏表 Sparse Table', level: 'S', topics: ['ds.st'] },
    { no: 4, slug: 'dsu', title: '并查集 DSU', level: 'S', topics: ['ds.dsu'] },
    { no: 5, slug: 'monotonic_stack_queue', title: '单调栈 / 单调队列', level: 'J/S', topics: ['ds.monostack', 'ds.monoqueue'] },
    { no: 6, slug: 'binary_heap', title: '二叉堆与优先队列', level: 'J/S', topics: ['ds.heap'] },
    { no: 7, slug: 'open_addressing_hash_map', title: '哈希表（开放寻址）', level: 'S', topics: ['ds.hash'] },
    { no: 8, slug: 'treap_fhq', title: 'Treap / FHQ-Treap', level: 'S/N', topics: ['ds.balanced'] },
    { no: 9, slug: 'splay', title: 'Splay（伸展树）', level: 'N', topics: ['ds.balanced'] },
    { no: 10, slug: 'sqrt_mo', title: '分块 / 莫队算法', level: 'N', topics: ['ds.blocksqrt', 'ds.mo'] },
    { no: 11, slug: 'hld', title: '树链剖分', level: 'N', topics: ['graph.hld'] },
    { no: 12, slug: 'persistent_segtree', title: '可持久化线段树（主席树）', level: 'N', topics: ['ds.segtree'] },
    { no: 13, slug: 'leftist_heap', title: '左偏树 / 可并堆', level: 'N', topics: ['ds.heap'] },
    { no: 14, slug: 'string_hash_kmp', title: '字符串哈希 + KMP + Z 函数', level: 'S', topics: ['str.hash', 'str.kmp', 'str.z'] },
    { no: 15, slug: 'suffix_array', title: '后缀数组 SA', level: 'N', topics: ['str.sa'] },
    { no: 16, slug: 'ac_automaton', title: 'AC 自动机', level: 'N', topics: ['str.ac'] },
    { no: 17, slug: 'suffix_automaton', title: '后缀自动机 SAM', level: 'N', topics: ['str.sa'] },
    { no: 18, slug: 'dfs_bfs', title: 'DFS / BFS 全解', level: 'J/S', topics: ['graph.dfs', 'graph.bfs', 'search.dfs', 'search.bfs'] },
    { no: 19, slug: 'binary_ternary', title: '二分答案与三分', level: 'J/S', topics: ['basic.binary'] }
  ];
})();
