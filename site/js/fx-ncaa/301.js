/* San Diego's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, hall, tower, dome, palmRow, gallop, beast, line, act, svg, chant } = K;
  K.college('301', {
    glow: '#002868', eyebrow: 'Olé', icon: 'rose', neon: ['#9fd4ff', 'surf'],
    // The Immaculata's blue tiled dome and white tower above Mission Bay.
    town: ['#061430', '#ffe0a8', () => {
      const o = { c: '#f6f0e2', d: '#cfc4a8', t: '#fff', r: '#b0482c' };
      return hall(30, 220, 510, { ...o, rt: 'hip', rh: 24, win: 'a', fl: 1, n: 6 }) + R(120, 440, 110, 70, o.c) + dome(175, 446, 54, { c: '#2f86d0', t: '#f6f0e2', drum: 24 }) + tower(40, 56, 330, { ...o, bel: 3, bh: 60, win: 'a', slits: 2, top: 'dome', th: 34 }) + hall(740, 230, 520, { ...o, rt: 'hip', rh: 26, win: 'a', fl: 2, n: 7 }) + palmRow([[290, 180], [690, 200]]);
    }, false],
    scene(S) {
      // One sweep of a great blue cape, a shower of roses, and half a ton of bull goes past on the wrong side.
      S.wash('#2f99d4', 1.3);
      gallop(S, (k) => beast(k, { kind: 'bull', f: '#1c1c26', fd: '#0c0c14', hi: '#4a4a5c' }), { w: 400, y: 372, dust: '#e8d0a8', t: 0.4, back: false });
      const wave = S.kf('0%,100%{d:path("M0 0Q90 30 180 0T360 10Q380 120 340 220Q260 190 200 230T20 220Q-20 110 0 0Z")}50%{d:path("M0 0Q90 -24 180 10T360 -10Q350 110 380 230Q280 240 200 200T0 236Q10 120 0 0Z")}');
      act(S, svg(`<path fill="#1f6ac0" style="animation:${wave} .9s ease-in-out infinite" d="M0 0Q90 30 180 0T360 10Q380 120 340 220Q260 190 200 230T20 220Q-20 110 0 0Z"/>${line('M50 20Q60 110 40 200M130 24Q150 120 120 210M220 14Q240 110 220 204M300 10Q320 110 300 204', '#0a3a80', 7)}${line('M2 4Q90 30 180 4T358 10', '#ffd23f', 9)}`, 380, 240), 380, 240, [[0, 1100, 350, 30], [8, 1100, 350, 30], [26, 300, 364, -6], [36, 260, 372, 8], [46, 420, 350, -24], [54, 320, 366, 4], [78, 320, 366, 0], [92, -500, 300, -30], [100, -500, 300, -30]], { ease: 'ease-in-out' });
      S.fall('rose', 16, 26, 48);
      chant(S, ['GO', 'TOREROS!'], { y: 40, size: 84, colors: ['#9fd4ff', '#fff'], step: 12 });
      S.confetti(['#002868', '#2f99d4', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
