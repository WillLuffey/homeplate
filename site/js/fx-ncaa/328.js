/* Utah State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, glow, hall, tower, peaks, pines, loom, horned, chant, far } = K;
  K.college('328', {
    glow: '#1f4f8a', eyebrow: 'The A on Old Main', icon: 'ox', neon: ['#a8d4ff', 'hive'],
    // Old Main, its tower's A lit blue for a win, under the Wellsvilles.
    town: ['#0a1830', '#ffe0a8', () => {
      const o = { c: '#b0623e', d: '#844428', t: '#ece0c8', r: '#3b4152' };
      return hall(20, 260, 480, { ...o, rt: 'mansard', rh: 40, win: 'a', fl: 3, n: 10, dorm: 6, gap: [116, 186] }) + tower(112, 76, 330, { ...o, bel: 3, bh: 44, top: 'pyr', th: 90, slits: 1 }) + P('M130 236L146 196H154L170 236H160L157 226H143L140 236ZM146 218H154L150 206Z', '#8fd0ff') + glow(150, 216, 70, 50, '#5fb0ff', 0.8) + pines([[690, 100], [730, 130], [900, 120], [940, 90]], '#16324a');
    }, false],
    scene(S) {
      // Big Blue, a bull and actually blue, puts his head down in the snow.
      far(S, peaks([[140, 340, 1.2], [480, 290, 1.3], [820, 330, 1.3]], '#4a6a94', '#334e72', 0.44));
      S.wash('#1f4f8a', 1.4);
      loom(S, (a) => horned(a, { horn: 'bull', f: '#2a5aa8', fd: '#173a74', iris: '#ffe08a', ring: '#e9eef5' }), { scale: 0.46, y: 326, roar: false });
      S.fall('snowflake', 20, 12, 26);
      chant(S, ['GO', 'AGGIES!'], { y: 40, size: 86, colors: ['#a8d4ff', '#fff'], step: 12 });
      S.confetti(['#1f4f8a', '#a8d4ff', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
