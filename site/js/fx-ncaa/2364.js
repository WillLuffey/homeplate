/* Minnesota State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, tower, pines, loom, horned, smoke, chant } = K;
  K.college('2364', {
    glow: '#4a1a7a', eyebrow: 'Mavericks don\'t herd', icon: 'ferris-wheel', neon: ['#ffe08a', 'longhorn'],
    // Mankato's Old Main and its stone front on the hill, and the campus bell tower.
    town: ['#0c0620', '#ffe0a8', () => hall(20, 240, 490, { c: '#c9b890', d: '#96855c', t: '#f0e8d0', r: '#4a5060', rt: 'hip', rh: 34, win: 'a', fl: 3, n: 8 }) + tower(112, 52, 410, { c: '#c9b890', d: '#96855c', t: '#f0e8d0', r: '#4a5060', win: 'a', top: 'pyr', th: 50 }) + R(820, 360, 12, 240, '#c9b890') + R(868, 360, 12, 240, '#96855c') + R(814, 350, 72, 14, '#f0e8d0') + [400, 450, 500].map((y) => R(820, y, 60, 7, '#a89a74')).join('') + P('M838 396Q838 376 850 374Q862 376 862 396L868 400H832Z', '#e8b838') + pines([[750, 180], [930, 190]], '#12302a'), false],
    scene(S) {
      // A maverick is an animal nobody has branded. He is coming down this hill to explain why.
      S.wash('#6a2ac0', 1.2);
      loom(S, (a) => horned(a, { horn: 'bull', f: '#5a4a72', fd: '#33264a', iris: '#ffc23a', k: '#120a1e', ring: '#ffd23f' }), { scale: 0.47 });
      smoke(S, ['#e8dcff'], 10);
      S.fall('snowflake', 16, 16, 32);
      chant(S, ['HORNS', 'UP!'], { y: 38, size: 96, colors: ['#ffe08a', '#d8b8ff'], step: 12 });
      S.confetti(['#480059', '#f7e400', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
