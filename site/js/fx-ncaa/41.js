/* UConn's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, hall, tower, portico, dome, pines, loom, wolf, orb, W, H, chant } = K;
  K.college('41', {
    glow: '#1f3f7a', eyebrow: 'Bleed blue', icon: 'dog-face', neon: ['#bcd4ff', 'oak'],
    // The Wilbur Cross Building's gold dome over the Great Lawn.
    town: ['#07122a', '#ffe0a8', () => {
      const o = { c: '#a04a32', d: '#76331f', t: '#f6f0e2', r: '#3b4152' };
      return hall(20, 270, 500, { ...o, rt: 'hip', rh: 26, win: 'a', fl: 2, n: 10, gap: [104, 206] }) + portico(104, 102, 484, { c: o.t, d: o.d, cols: 6, h: 32 }) + R(122, 420, 66, 34, o.t) + dome(155, 430, 34, { c: '#e8b71e', t: o.t, drum: 20 }) + hall(720, 90, 510, { ...o, rt: 'gable', rh: 40, win: 'l', fl: 1, n: 3 }) + tower(820, 44, 420, { c: o.t, d: '#cfc8b4', t: o.t, r: '#8d98ad', bel: 2, clk: 1, top: 'spire', th: 130 }) + pines([[680, 110], [900, 130], [940, 100]], '#16324a');
    }, false],
    scene(S) {
      // A white husky in a Storrs snowfall, and a long low howl across the Great Lawn.
      orb(S, 480, 410, 200, '#dfe9ff'); S.wash('#1f3f7a', 1.4);
      loom(S, (a) => wolf(a, { f: '#eef3fa', fd: '#b8c4d8', k: '#7d8ca8', m: '#fff', iris: '#4f9fff', ear: '#e8c9c0' }), { scale: 0.48 });
      S.fall('snowflake', 26, 12, 30);
      const sled = S.kf('from{translate:0 0}to{translate:-240px 0}');
      S.svg(`<path d="M-20 586q60 -24 120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0V640H-20Z" fill="#dfe9f6" style="animation:${sled} 4s linear infinite"/>`, 0, 0, W, H, '', true);
      chant(S, ['U-C-O-N-N', 'HUSKIES!'], { y: 42, size: 62, colors: ['#bcd4ff', '#fff'], step: 13 });
      S.confetti(['#0c2340', '#bcd4ff', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
