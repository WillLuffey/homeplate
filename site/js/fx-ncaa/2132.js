/* Cincinnati's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, hall, portico, loom, bear, rake, line, chant, fill } = K;
  K.college('2132', {
    glow: '#e00122', eyebrow: 'Down the Drive', icon: 'bear', neon: ['#ff5a6a', 'claw'],
    // McMicken Hall with its white cupola, and Cincinnati's tiara-topped tower by the blue suspension bridge.
    town: ['#1a0508', '#ffe0a8', () => {
      const o = { c: '#a5502f', d: '#7c371f', t: '#f3ead6', r: '#3b4152' };
      return hall(10, 270, 500, { ...o, rt: 'hip', rh: 26, fl: 3, n: 11, gap: [100, 190] }) + portico(98, 94, 490, { c: o.t, d: o.d, cols: 4, h: 30 }) + R(124, 420, 42, 48, o.t) + row(3, 128, 12, (x) => arch(x, 428, 9, 36, '#3a2018')) + P('M118 420Q122 388 145 384Q168 388 172 420Z', o.t) + line('M145 384V356', '#e8b838', 3) + R(700, 340, 56, 260, '#4a5a86') + `<path d="M700 340Q704 300 728 296Q752 300 756 340M714 340Q716 312 728 308Q740 312 742 340" fill="none" stroke="#c9d2de" stroke-width="5"/>` + row(4, 706, 13, (x) => R(x, 352, 6, 240, '#ffe0a8', 'opacity=".5"')) + K.suspension(770, 960, 430, 560, '#3a7ad0');
    }, false],
    scene(S) {
      // A bearcat, black as the tunnel, and red claws down both sides.
      S.wash('#e00122', 1); rake(S, '#15151a', '#e00122');
      loom(S, (a) => bear(a, { f: '#22242c', fd: '#101116', m: '#8d949e', hi: '#33363f', k: '#0a0a0c', iris: '#ff3a4a' }), { scale: 0.5 });
      chant(S, ['GO', 'BEARCATS!'], { y: 40, size: 78, colors: ['#fff', '#ff5a6a'], step: 12 });
      S.confetti(['#e00122', '#111', '#fff'], 22);
    },
  });
})(window.HP.fxKit);
