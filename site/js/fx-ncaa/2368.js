/* Marist's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, LIT, hall, loom, wolf, line, chant } = K;
  K.college('2368', {
    glow: '#a01a1a', eyebrow: 'Running red', icon: 'fox', neon: ['#ffb0a0', 'oars'],
    // The Rotunda's glass cone, and the old railroad bridge over the Hudson that is now the longest footbridge there is.
    town: ['#140806', '#ffe0a8', () => hall(20, 110, 510, { c: '#9a9488', d: '#6c675c', t: '#e6e0d0', rt: 'flat', win: 'a', fl: 2, n: 4 }) + P('M130 500L190 420L250 500Z', '#8fc0e0') + line('M130 500L190 420L250 500M190 420V500M160 460H220', '#e6e0d0', 4) + R(130, 500, 120, 100, '#9a9488') + row(5, 138, 22, (x) => arch(x, 520, 15, 80, LIT)) + R(600, 440, 380, 10, '#6a4a3a') + row(8, 600, 48, (x) => line(`M${x} 450L${x + 24} 490L${x + 48} 450M${x + 24} 490H${x + 72}`, '#6a4a3a', 5)) + [650, 770, 890].map((x) => line(`M${x} 490L${x - 14} 600M${x + 30} 490L${x + 44} 600M${x - 6} 545H${x + 36}`, '#5a3a2c', 7)).join(''), false],
    scene(S) {
      // Quick, quiet, and already across the river before anyone has finished pointing.
      S.wash('#d8302a', 1.2);
      loom(S, (a) => wolf(a, { f: '#e0662a', fd: '#a83e14', m: '#fff6ea', k: '#2a1410', iris: '#ffc23a', ear: '#3a1a14' }), { scale: 0.46 });
      S.fall('fallen-leaf', 14, 20, 38);
      chant(S, ['GO', 'RED', 'FOXES!'], { y: 42, size: 80, colors: ['#ffb0a0', '#fff'], step: 10 });
      S.confetti(['#c8102e', '#15151a', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
