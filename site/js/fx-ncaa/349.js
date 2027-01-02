/* Army's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hills, hall, tower, drift, helm, guns, line, svg, rear, chant } = K;
  K.college('349', {
    glow: '#b8a06a', eyebrow: 'Go Army', icon: 'parachute', neon: ['#ffe0a0', 'swords'],
    // The Cadet Chapel, granite and battlemented, high over the barracks and the Hudson.
    town: ['#0e0e12', '#ffe0a8', () => {
      const o = { c: '#a8a69c', d: '#7c7a72', t: '#c9c6ba', r: '#5a5a60' };
      return hills([[40, 440], [200, 400], [330, 540], [620, 560], [760, 480], [960, 430]], '#23382c') + hall(30, 210, 440, { ...o, rt: 'battle', win: 'l', fl: 2, n: 8 }) + tower(96, 74, 300, { ...o, bel: 2, bh: 70, win: 'l', top: 'crown', slits: 1 }) + hall(10, 290, 540, { ...o, rt: 'battle', win: 'l', fl: 1, n: 14 }) + hall(680, 270, 520, { ...o, rt: 'battle', win: 'l', fl: 1, n: 12 });
    }, false],
    scene(S) {
      // Canopies open over the Plain, the guns salute, and a black knight's helm comes up through the smoke.
      S.wash('#b8a06a', 1.5);
      const chute = `${P('M4 50Q10 0 60 0Q110 0 116 50Q100 40 88 50Q74 40 60 50Q46 40 32 50Q20 40 4 50Z', '#1d1d22')}${P('M60 0Q84 6 88 50Q74 40 60 50Q46 40 32 50Q36 6 60 0Z', '#d3bc8d')}${line('M4 50L56 118M32 50L58 118M88 50L62 118M116 50L64 118', '#e9eef5', 2)}${R(52, 116, 16, 18, '#5a5a3a')}`;
      drift(S, chute, 120, 140, 13, { lo: 54, hi: 104, tilt: 10, dur: [5, 8] });
      guns(S, { c: '#2a2e38', d: '#14161c', w: '#8a7440', xs: [60, 660] });
      rear(S, svg(helm({ kind: 'knight', c: '#2c2f38', d: '#14161c', crest: '#d3bc8d', slit: '#ffcf5a' }), 240, 240), 376, 210, 210, { at: 12, top: 384 });
      chant(S, ['GO', 'ARMY'], { y: 38, size: 92, colors: ['#ffe0a0', '#fff'], step: 12 });
      S.confetti(['#d3bc8d', '#111'], 14);
    },
  });
})(window.HP.fxKit);
