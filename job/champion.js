// CHRONICLE ARENA — Champion / 勇闘士
// 外部職業モジュール。全体JSONに保存済みの装備組み合わせがあれば、そちらを優先します。
(function () {
  'use strict';
  window.CHRONICLE_JOBS = window.CHRONICLE_JOBS || {};
  window.CHRONICLE_JOBS.champion = {
    id: 'champion',
    name: 'Champion',
    japaneseName: '勇闘士（チャンピオン）',
    categoryId: 'warrior',
    loadouts: []
  };
})();
