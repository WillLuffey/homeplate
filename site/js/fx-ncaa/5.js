/* UAB's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hills, tower, embers, pyro, forge, line, chant } = K;
  K.college('5', {
    glow: '#1e6b52', eyebrow: 'Forged here', icon: 'dragon-face', neon: ['#ffd24d', 'anvil'],
    // Sloss Furnaces' stacks and stoves, and Vulcan's tower up on Red Mountain.
    town: ['#0a1a14', '#ffe0a8', () => hills([[560, 560], [760, 490], [960, 460]], '#23402f') + tower(846, 34, 330, { c: '#b8b2a2', d: '#8a8476', t: '#d8d2c2', top: 'flat', slits: 3 }) + P('M854 324V290L848 268L856 246L863 236L870 246L878 268L872 290V324Z', '#5a5f6a') + line('M872 262L890 226V204', '#5a5f6a', 7) + P('M886 210l4 -24l4 24Z', '#e8b838') + [[30, 40, 300], [90, 30, 340], [136, 56, 400], [206, 30, 330], [250, 44, 420]].map(([x, w, y], i) => R(x, y, w, 600 - y, ['#6a4a3e', '#5a5f6a', '#7a5444', '#5a5f6a', '#6a4a3e'][i]) + R(x + w - 8, y, 8, 600 - y, '#000', 'opacity=".25"') + P(`M${x} ${y}Q${x + w / 2} ${y - 26} ${x + w} ${y}Z`, '#8a6a58')).join('') + line('M50 420H270M70 480L230 380M50 520H290', '#8a6a58', 8), false],
    scene(S) {
      // Iron on the anvil, sparks to the rafters, and the furnaces breathing like a dragon.
      S.wash('#ff7a1f', 1.1);
      forge(S); pyro(S, [50, 105, 220], ['#ff6a1f', '#ffd23f', '#fff6c8'], 160);
      embers(S, 480, 440, ['#ffb02e', '#ff6a1f'], 24, 300);
      S.peek('dragon-face', 90, 170, 0.6); S.peek('dragon-face', 720, 170, 1);
      chant(S, ['GO', 'BLAZERS!'], { y: 40, size: 82, colors: ['#ffd24d', '#fff'], step: 12 });
      S.confetti(['#1e6b52', '#ffd24d'], 14);
    },
  });
})(window.HP.fxKit);
